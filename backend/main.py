"""
main.py

FastAPI backend for the GIT-HISTORY TIME TRAVELLER.
Serves pre-computed demo data and optionally analyzes a real local repo.
"""

import json
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from ai_detector import score_commit, generate_reason, try_llm_explanation
from git_parser import parse_repo
from aggregator import aggregate_files, aggregate_timeline

app = FastAPI(
    title="Git-History Time Traveller API",
    description="Detects AI-generated code risk from git history",
    version="1.0.0",
)

# Allow requests from the Vite dev server (any origin for the demo)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

DEMO_DATA_PATH = Path(__file__).parent / "demo_data.json"


def load_demo_data() -> dict:
    with open(DEMO_DATA_PATH, "r") as f:
        return json.load(f)


@app.get("/")
def root():
    return {"status": "ok", "project": "Git-History Time Traveller"}


@app.get("/demo-data")
def get_demo_data():
    """
    Returns the full pre-analyzed demo dataset.
    This is the primary endpoint used by the frontend demo button.
    """
    return load_demo_data()


@app.get("/files")
def get_files(repo_path: str = Query(None, description="Path to local git repo")):
    """
    Returns file-level AI risk scores.
    Uses demo data if repo_path is not provided.
    """
    if not repo_path:
        data = load_demo_data()
        return {"files": data["files"]}

    commits = parse_repo(repo_path)
    if not commits:
        raise HTTPException(status_code=404, detail="Could not parse repository")

    scored = _score_commits(commits)
    files = aggregate_files(scored)
    return {"files": files}


@app.get("/timeline")
def get_timeline(repo_path: str = Query(None, description="Path to local git repo")):
    """
    Returns AI risk aggregated over time (weekly buckets).
    Uses demo data if repo_path is not provided.
    """
    if not repo_path:
        data = load_demo_data()
        return {"timeline": data["timeline"]}

    commits = parse_repo(repo_path)
    if not commits:
        raise HTTPException(status_code=404, detail="Could not parse repository")

    scored = _score_commits(commits)
    timeline = aggregate_timeline(scored)
    return {"timeline": timeline}


@app.get("/analyze")
def analyze_repo(repo_path: str = Query(..., description="Absolute path to local git repo")):
    """
    Full analysis of a local git repository.
    Returns both file-level and timeline data.
    """
    commits = parse_repo(repo_path)
    if not commits:
        raise HTTPException(
            status_code=404,
            detail=f"No commits found or repository not accessible at: {repo_path}"
        )

    scored = _score_commits(commits)
    return {
        "repo": repo_path,
        "total_commits": len(scored),
        "files": aggregate_files(scored),
        "timeline": aggregate_timeline(scored),
    }


# ── Internal helpers ──────────────────────────────────────────────────────────

def _score_commits(commits: list[dict]) -> list[dict]:
    """Score each commit and attach ai_score + reason."""
    result = []
    for c in commits:
        score = score_commit(c)
        # Try LLM first for high-risk commits; fall back to heuristic reason
        reason = None
        if score > 0.6:
            reason = try_llm_explanation(c, score)
        if not reason:
            reason = generate_reason(c, score)
        result.append({**c, "ai_score": score, "reason": reason})
    return result
