/**
 * Timeline.jsx
 *
 * D3 area + line chart showing average AI risk score per week.
 * X-axis: time, Y-axis: AI probability 0–1
 */

import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

export default function Timeline({ timeline }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    if (!timeline || !svgRef.current || !containerRef.current) return;

    const containerWidth = containerRef.current.getBoundingClientRect().width;
    const margin = { top: 20, right: 30, bottom: 50, left: 55 };
    const width = Math.max(containerWidth - margin.left - margin.right, 200);
    const height = 260 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom);

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const data = timeline.map((d) => ({
      ...d,
      dateObj: new Date(d.date),
    }));

    // Scales
    const x = d3
      .scaleTime()
      .domain(d3.extent(data, (d) => d.dateObj))
      .range([0, width]);

    const y = d3.scaleLinear().domain([0, 1]).range([height, 0]).nice();

    // Gradient fill
    const gradId = "timeline-gradient";
    const defs = svg.append("defs");
    const grad = defs
      .append("linearGradient")
      .attr("id", gradId)
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    grad.append("stop").attr("offset", "0%").attr("stop-color", "#ef4444").attr("stop-opacity", 0.35);
    grad.append("stop").attr("offset", "100%").attr("stop-color", "#ef4444").attr("stop-opacity", 0.02);

    // Area
    const area = d3
      .area()
      .x((d) => x(d.dateObj))
      .y0(height)
      .y1((d) => y(d.avg_score))
      .curve(d3.curveCatmullRom);

    g.append("path")
      .datum(data)
      .attr("fill", `url(#${gradId})`)
      .attr("d", area);

    // Line
    const line = d3
      .line()
      .x((d) => x(d.dateObj))
      .y((d) => y(d.avg_score))
      .curve(d3.curveCatmullRom);

    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2.5)
      .attr("d", line);

    // Grid lines
    g.append("g")
      .attr("class", "grid")
      .call(
        d3.axisLeft(y)
          .tickSize(-width)
          .tickFormat("")
          .ticks(5)
      )
      .select(".domain").remove();

    g.selectAll(".grid line")
      .attr("stroke", "rgba(148,163,184,0.2)")
      .attr("stroke-dasharray", "3,3");

    // Risk threshold line at 0.5
    g.append("line")
      .attr("x1", 0).attr("x2", width)
      .attr("y1", y(0.5)).attr("y2", y(0.5))
      .attr("stroke", "#f59e0b")
      .attr("stroke-width", 1)
      .attr("stroke-dasharray", "5,4")
      .attr("opacity", 0.6);

    g.append("text")
      .attr("x", width - 4)
      .attr("y", y(0.5) - 5)
      .attr("text-anchor", "end")
      .attr("font-size", "10px")
      .attr("fill", "#f59e0b")
      .text("threshold");

    // Axes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(d3.timeFormat("%b %Y")))
      .selectAll("text")
      .attr("fill", "#64748b")
      .attr("font-size", "11px");

    g.append("g")
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickFormat((v) => `${(v * 100).toFixed(0)}%`)
      )
      .selectAll("text")
      .attr("fill", "#64748b")
      .attr("font-size", "11px");

    g.select(".domain").attr("stroke", "rgba(148,163,184,0.3)");

    // Y-axis label
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -42)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("fill", "#94a3b8")
      .text("Avg AI Risk");

    // Dots + hover interaction
    const bisect = d3.bisector((d) => d.dateObj).left;

    const hoverLine = g.append("line")
      .attr("y1", 0).attr("y2", height)
      .attr("stroke", "rgba(148,163,184,0.4)")
      .attr("stroke-width", 1)
      .style("display", "none");

    const hoverDot = g.append("circle")
      .attr("r", 5)
      .attr("fill", "#ef4444")
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .style("display", "none");

    g.append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "none")
      .attr("pointer-events", "all")
      .on("mousemove", (event) => {
        const [mx] = d3.pointer(event);
        const x0 = x.invert(mx);
        const i = bisect(data, x0, 1);
        const d0 = data[i - 1];
        const d1 = data[i];
        if (!d0) return;
        const d = d1 && x0 - d0.dateObj > d1.dateObj - x0 ? d1 : d0;

        hoverLine
          .style("display", null)
          .attr("x1", x(d.dateObj))
          .attr("x2", x(d.dateObj));

        hoverDot
          .style("display", null)
          .attr("cx", x(d.dateObj))
          .attr("cy", y(d.avg_score));

        setTooltip({
          x: event.clientX,
          y: event.clientY,
          period: d.period,
          date: d.date,
          avg: d.avg_score,
          max: d.max_score,
          count: d.commit_count,
        });
      })
      .on("mouseleave", () => {
        hoverLine.style("display", "none");
        hoverDot.style("display", "none");
        setTooltip(null);
      });

    // Data points
    g.selectAll(".dot")
      .data(data)
      .join("circle")
      .attr("class", "dot")
      .attr("cx", (d) => x(d.dateObj))
      .attr("cy", (d) => y(d.avg_score))
      .attr("r", 4)
      .attr("fill", (d) => (d.avg_score >= 0.7 ? "#ef4444" : d.avg_score >= 0.4 ? "#f59e0b" : "#3b82f6"))
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .attr("pointer-events", "none");
  }, [timeline]);

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <svg ref={svgRef} style={{ display: "block", width: "100%", overflow: "visible" }} />

      {tooltip && (
        <div
          className="tooltip"
          style={{ left: tooltip.x + 14, top: tooltip.y - 10, position: "fixed" }}
        >
          <div className="tooltip-file">{tooltip.period}</div>
          <div className="tooltip-score">
            Avg AI risk: <strong>{(tooltip.avg * 100).toFixed(1)}%</strong>
          </div>
          <div className="tooltip-reason">
            Peak: {(tooltip.max * 100).toFixed(1)}% &middot; {tooltip.count} commits
          </div>
          <div className="tooltip-commits">{tooltip.date}</div>
        </div>
      )}
    </div>
  );
}
