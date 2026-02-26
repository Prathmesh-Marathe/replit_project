/**
 * RiskTable.jsx
 *
 * Renders a simple ranked table of the top 5 highest-risk files.
 */

import React from "react";

function riskLevel(score) {
  if (score >= 0.7) return { label: "High",   cls: "badge-high"   };
  if (score >= 0.4) return { label: "Medium", cls: "badge-medium" };
  return               { label: "Low",    cls: "badge-low"    };
}

function ScoreBar({ value }) {
  const pct = (value * 100).toFixed(0);
  const color =
    value >= 0.7 ? "#ef4444" : value >= 0.4 ? "#f59e0b" : "#3b82f6";
  return (
    <div className="score-bar-wrap">
      <div
        className="score-bar-fill"
        style={{ width: `${pct}%`, background: color }}
      />
      <span className="score-bar-label">{pct}%</span>
    </div>
  );
}

export default function RiskTable({ files }) {
  if (!files || files.length === 0) return null;

  return (
    <div className="table-wrapper">
      <table className="risk-table">
        <thead>
          <tr>
            <th>#</th>
            <th>File</th>
            <th>AI Score</th>
            <th>Risk Level</th>
            <th>Commits</th>
            <th>Why Flagged</th>
          </tr>
        </thead>
        <tbody>
          {files.map((f, i) => {
            const { label, cls } = riskLevel(f.ai_score);
            return (
              <tr key={f.file} className={i === 0 ? "top-row" : ""}>
                <td className="rank">{i + 1}</td>
                <td className="filename">
                  <code>{f.file}</code>
                </td>
                <td className="score-cell">
                  <ScoreBar value={f.ai_score} />
                </td>
                <td>
                  <span className={`badge ${cls}`}>{label}</span>
                </td>
                <td className="commit-count">{f.commit_count}</td>
                <td className="reason-cell">{f.reason}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
