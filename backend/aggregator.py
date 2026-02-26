"""
aggregator.py

Takes a list of scored commits and aggregates AI risk
scores per file and per time period.
"""

from collections import defaultdict
from datetime import datetime


def aggregate_files(scored_commits: list[dict]) -> list[dict]:
    """
    Roll up AI scores to the file level.

    scored_commits: list of dicts with keys:
      sha, message, timestamp, files (list[str]), ai_score, reason

    Returns list of dicts sorted by ai_score desc:
      {
        "file": str,
        "ai_score": float,      # average across commits touching this file
        "max_score": float,
        "commit_count": int,
        "reason": str           # reason from highest-scoring commit
      }
    """
    file_scores: dict[str, list] = defaultdict(list)
    file_reasons: dict[str, str] = {}

    for c in scored_commits:
        score = c.get("ai_score", 0.0)
        reason = c.get("reason", "")
        for f in c.get("files", []):
            file_scores[f].append(score)
            # Keep the reason from the highest-scoring commit
            if f not in file_reasons or score > max(file_scores[f][:-1] or [0]):
                file_reasons[f] = reason

    result = []
    for fname, scores in file_scores.items():
        avg = round(sum(scores) / len(scores), 3)
        mx = round(max(scores), 3)
        result.append({
            "file": fname,
            "ai_score": avg,
            "max_score": mx,
            "commit_count": len(scores),
            "reason": file_reasons.get(fname, ""),
        })

    result.sort(key=lambda x: x["ai_score"], reverse=True)
    return result


def aggregate_timeline(scored_commits: list[dict]) -> list[dict]:
    """
    Group commits by week and compute average AI risk per period.

    Returns list of dicts sorted chronologically:
      {
        "period": str,          # "YYYY-WNN"
        "date": str,            # ISO date of first commit in period
        "avg_score": float,
        "commit_count": int,
        "max_score": float
      }
    """
    period_data: dict[str, list] = defaultdict(list)
    period_dates: dict[str, str] = {}

    for c in scored_commits:
        try:
            dt = datetime.fromisoformat(c["timestamp"])
        except Exception:
            continue
        # ISO week key e.g. "2024-W03"
        key = f"{dt.isocalendar()[0]}-W{dt.isocalendar()[1]:02d}"
        period_data[key].append(c.get("ai_score", 0.0))
        if key not in period_dates:
            period_dates[key] = dt.date().isoformat()

    result = []
    for period, scores in period_data.items():
        result.append({
            "period": period,
            "date": period_dates[period],
            "avg_score": round(sum(scores) / len(scores), 3),
            "max_score": round(max(scores), 3),
            "commit_count": len(scores),
        })

    result.sort(key=lambda x: x["date"])
    return result
