import React, { useState } from "react";
import { fetchDemoData, fetchAnalyze } from "./api.js";
import Heatmap from "./components/Heatmap.jsx";
import Timeline from "./components/Timeline.jsx";
import RiskTable from "./components/RiskTable.jsx";

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [repoPath, setRepoPath] = useState("");

  async function handleLoadDemo() {
    setLoading(true);
    setError(null);
    setRepoPath("");
    try {
      const result = await fetchDemoData();
      setData(result);
    } catch (e) {
      setError("Could not reach the backend. Make sure the API server is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyzeRepo() {
    if (!repoPath) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAnalyze(repoPath);
      setData(result);
    } catch (e) {
      setError(
        "Analysis failed. Make sure the path is a valid git repository on the server."
      );
    } finally {
      setLoading(false);
    }
  }

  const topFiles = data
    ? [...data.files].sort((a, b) => b.ai_score - a.ai_score).slice(0, 5)
    : [];

  return (
    <div className="app">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="header">
        <div className="header-inner">
          <div className="header-title">
            <span className="header-icon">⏳</span>
            <div>
              <h1>Git-History Time Traveller</h1>
              <p className="tagline">
                Visualizing AI-generated code risk across git history
              </p>
            </div>
          </div>
          <div className="header-actions">
            <button
              className={`load-btn ${loading ? "loading" : ""}`}
              onClick={handleLoadDemo}
              disabled={loading}
            >
              {loading ? "Analyzing…" : "Load Demo Repository"}
            </button>
            <div className="repo-input-wrap">
              <input
                type="text"
                placeholder="/path/to/local/git/repo"
                value={repoPath}
                onChange={(e) => setRepoPath(e.target.value)}
              />
              <button
                className="load-btn small"
                onClick={handleAnalyzeRepo}
                disabled={loading || !repoPath}
              >
                {loading ? "Analyzing…" : "Analyze Repo"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Error ──────────────────────────────────────────────────── */}
      {error && <div className="error-banner">{error}</div>}

      {/* ── Explanation box ────────────────────────────────────────── */}
      <div className="explain-box">
        <p><strong>How this works:</strong></p>
        <ul>
          <li>Uses commit size, timing, and message patterns</li>
          <li>Detects AI tool signals (Copilot, GPT, etc.)</li>
          <li>Aggregates risk over time and per file</li>
          <li>Probabilistic, not absolute – intended as a guide</li>
        </ul>
      </div>

      {/* ── Landing state ──────────────────────────────────────────── */}
      {!data && !loading && (
        <div className="landing">
          <div className="landing-card">
            <div className="landing-icon">🔍</div>
            <h2>Detect AI-Generated Code Risk in Your Repository</h2>
            <p>
              This tool analyzes git history using heuristics to identify
              commits and files that show strong signals of AI-assisted
              generation. Explore the interactive heatmap and timeline to
              understand when and where AI tools may have been used.
            </p>
            <ul className="feature-list">
              <li>📊 File-level AI risk treemap</li>
              <li>📈 AI adoption timeline chart</li>
              <li>🚨 Top 5 highest-risk files ranked</li>
              <li>💡 Human-readable explanations per file</li>
            </ul>
            <button className="load-btn large" onClick={handleLoadDemo}>
              Load Demo Repository
            </button>
          </div>
        </div>
      )}

      {/* ── Dashboard ──────────────────────────────────────────────── */}
      {data && (
        <main className="dashboard">
          {/* Repo meta */}
          <div className="repo-meta">
            <span className="repo-name">📁 {data.repo}</span>
            <span className="commit-count">{data.total_commits} commits analyzed</span>
            <span className="analyzed-at">
              Analyzed: {new Date(data.analyzed_at).toLocaleDateString()}
            </span>
          </div>

          {/* ── Heatmap ── */}
          <section className="section">
            <h2 className="section-title">
              File-Level AI Risk Heatmap
              <span className="section-sub">
                Hover over a tile to see details
              </span>
            </h2>
            <div className="legend">
              <span className="legend-item low">Low risk</span>
              <span className="legend-item medium">Medium risk</span>
              <span className="legend-item high">High risk</span>
            </div>
            <Heatmap files={data.files} />
          </section>

          {/* ── Timeline ── */}
          <section className="section">
            <h2 className="section-title">
              AI Risk Over Time
              <span className="section-sub">Weekly average AI probability</span>
            </h2>
            <Timeline timeline={data.timeline} />
          </section>

          {/* ── Table ── */}
          <section className="section">
            <h2 className="section-title">
              Top 5 High-Risk Files
              <span className="section-sub">Files most likely containing AI-generated code</span>
            </h2>
            <RiskTable files={topFiles} />
          </section>
        </main>
      )}

      <footer className="footer">
        Built for Hackathon · Git-History Time Traveller · 2024
      </footer>
    </div>
  );
}
