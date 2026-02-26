"""
git_parser.py

Parses a local git repository using GitPython and returns
a list of structured commit dictionaries ready for scoring.
"""

from pathlib import Path


def parse_repo(repo_path: str) -> list[dict]:
    """
    Walk through git history and extract commit metadata.

    Returns a list of dicts:
      {
        "sha": str,
        "message": str,
        "author": str,
        "timestamp": str (ISO 8601),
        "hour": int,
        "lines_added": int,
        "lines_deleted": int,
        "files_changed": int,
        "files": list[str]
      }
    """
    try:
        import git  # GitPython
    except ImportError:
        return []

    try:
        repo = git.Repo(repo_path, search_parent_directories=True)
    except Exception:
        return []

    commits = []
    for commit in repo.iter_commits(max_count=200):
        try:
            stats = commit.stats.total
            files = list(commit.stats.files.keys())

            dt = commit.authored_datetime
            commits.append({
                "sha": commit.hexsha[:8],
                "message": commit.message.strip(),
                "author": str(commit.author),
                "timestamp": dt.isoformat(),
                "hour": dt.hour,
                "lines_added": stats.get("insertions", 0),
                "lines_deleted": stats.get("deletions", 0),
                "files_changed": stats.get("files", 0),
                "files": files,
            })
        except Exception:
            continue

    return commits
