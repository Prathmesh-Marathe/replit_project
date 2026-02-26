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
