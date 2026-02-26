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
            {data.analyzed_at && (
              <span className="analyzed-at">
                Analyzed: {new Date(data.analyzed_at).toLocaleDateString()}
              </span>
            )}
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
              <span className="section-sub">
                Files most likely containing AI-generated code
              </span>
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

/**
 * Heatmap.jsx
 *
 * D3 treemap showing file-level AI risk.
 * Color: blue (low) → yellow (medium) → red (high)
 * Tooltip on hover shows file, score, and reason.
 */

import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

// Color scale matching blue → yellow → red
const colorScale = d3
  .scaleLinear()
  .domain([0, 0.4, 0.7, 1.0])
  .range(["#3b82f6", "#facc15", "#f97316", "#ef4444"])
  .clamp(true);

function scoreLabel(score) {
  if (score >= 0.7) return "High";
  if (score >= 0.4) return "Medium";
  return "Low";
}

export default function Heatmap({ files }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);
  const [dims, setDims] = useState({ width: 900, height: 480 });

  // Observe container width for responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      setDims({ width: Math.max(w, 300), height: Math.max(w * 0.5, 300) });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!files || !svgRef.current) return;

    const { width, height } = dims;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", width).attr("height", height);

    // Build hierarchy
    const root = d3
      .hierarchy({ children: files })
      .sum((d) => Math.max(d.ai_score || 0.05, 0.05)) // min size for visibility
      .sort((a, b) => b.value - a.value);

    d3
      .treemap()
      .size([width, height])
      .paddingOuter(4)
      .paddingInner(2)
      .round(true)(root);

    const cell = svg
      .selectAll("g")
      .data(root.leaves())
      .join("g")
      .attr("transform", (d) => `translate(${d.x0},${d.y0})`);

    // Rectangle
    cell
      .append("rect")
      .attr("width", (d) => Math.max(d.x1 - d.x0, 0))
      .attr("height", (d) => Math.max(d.y1 - d.y0, 0))
      .attr("rx", 4)
      .attr("fill", (d) => colorScale(d.data.ai_score))
      .attr("stroke", "rgba(255,255,255,0.15)")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("mousemove", (event, d) => {
        setTooltip({
          x: event.clientX,
          y: event.clientY,
          file: d.data.file,
          score: d.data.ai_score,
          reason: d.data.reason,
          count: d.data.commit_count,
        });
      })
      .on("mouseleave", () => setTooltip(null));

    // Label (only when cell is big enough)
    cell
      .append("text")
      .attr("x", 6)
      .attr("y", 18)
      .attr("font-size", "11px")
      .attr("fill", (d) => (d.data.ai_score > 0.5 ? "#fff" : "#1e293b"))
      .attr("pointer-events", "none")
      .text((d) => {
        const w = d.x1 - d.x0;
        const h = d.y1 - d.y0;
        if (w < 50 || h < 22) return "";
        // Trim filename to fit
        const name = d.data.file.split("/").pop();
        const maxChars = Math.floor(w / 7);
        return name.length > maxChars ? name.slice(0, maxChars - 1) + "…" : name;
      });

    // Score badge
    cell
      .append("text")
      .attr("x", 6)
      .attr("y", 34)
      .attr("font-size", "10px")
      .attr("fill", (d) => (d.data.ai_score > 0.5 ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.5)"))
      .attr("pointer-events", "none")
      .text((d) => {
        const w = d.x1 - d.x0;
        const h = d.y1 - d.y0;
        if (w < 50 || h < 38) return "";
        return `${(d.data.ai_score * 100).toFixed(0)}% AI`;
      });
  }, [files, dims]);

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <svg ref={svgRef} style={{ display: "block", width: "100%" }} />

      {tooltip && (
        <div
          className="tooltip"
          style={{
            left: tooltip.x + 14,
            top: tooltip.y - 10,
            position: "fixed",
          }}
        >
          <div className="tooltip-file">{tooltip.file}</div>
          <div
            className="tooltip-score"
            style={{ color: colorScale(tooltip.score) }}
          >
            {scoreLabel(tooltip.score)} risk &mdash;{" "}
            {(tooltip.score * 100).toFixed(1)}% AI probability
          </div>
          <div className="tooltip-reason">{tooltip.reason}</div>
          <div className="tooltip-commits">{tooltip.count} commits</div>
        </div>
      )}
    </div>
  );
}
