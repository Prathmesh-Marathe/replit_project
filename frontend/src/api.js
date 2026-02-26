/**
 * api.js
 * Thin wrapper around the backend REST API.
 */

const BASE = "/api";

export async function fetchDemoData() {
  const res = await fetch(`${BASE}/demo-data`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchFiles(repoPath) {
  const url = repoPath
    ? `${BASE}/files?repo_path=${encodeURIComponent(repoPath)}`
    : `${BASE}/files`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchTimeline(repoPath) {
  const url = repoPath
    ? `${BASE}/timeline?repo_path=${encodeURIComponent(repoPath)}`
    : `${BASE}/timeline`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

// helper that calls /analyze and returns both files and timeline
export async function fetchAnalyze(repoPath) {
  const url = `${BASE}/analyze?repo_path=${encodeURIComponent(repoPath)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
