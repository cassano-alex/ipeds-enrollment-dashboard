import React, { useEffect, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import { Controls, useQuery } from "@malloyyo/dashboard";

export default function Dashboard({ givens }) {
  const { rows, loading, error } = useQuery({ query: "segment_eval", givens });
  const ref = useRef(null);

  useEffect(() => {
    if (!rows || !ref.current) return;

    const segments = rows.map((r) => r.sector_segment);
    const custom = rows.map((r) => {
      const liftPts = Number(r.capture_rate_lift_b_vs_a || 0) * 100;
      const liftStr = `${liftPts >= 0 ? "+" : ""}${liftPts.toFixed(1)} pp`;
      return [
        Number(r.share_of_total_pt || 0),
        Number(r.total_pt_enrollment || 0),
        Number(r.college_count || 0),
        Number(r.rule_b_pt_capture_rate || 0),
        Number(r.rule_a_pt_capture_rate || 0),
        liftStr,
        Number(r.rule_b_targeted_campuses || 0),
        Number(r.rule_a_targeted_campuses || 0),
        Number(r.rule_b_pt_concentration || 0),
      ];
    });

    const traceA = {
      type: "bar",
      orientation: "h",
      name: "Model A (Total >= 10k)",
      y: segments,
      x: rows.map((r) => Number(r.rule_a_pt_capture_rate || 0)),
      marker: { color: "#94a3b8" },
      customdata: custom,
      hovertemplate:
        "<b>%{y}</b><br>" +
        "Share of All PT Students: %{customdata[0]:.1%} (%{customdata[1]:,} students · n = %{customdata[2]:,} campuses)<br>" +
        "Model A Capture: %{customdata[4]:.1%} (%{customdata[7]:,} campuses funded)<br>" +
        "Model B Capture: %{customdata[3]:.1%} (%{customdata[6]:,} campuses funded)<br>" +
        "Capture Lift (B - A): %{customdata[5]}<br>" +
        "<i>Next: Filter by State or Control above to inspect specific institutions.</i>" +
        "<extra></extra>",
    };

    const traceB = {
      type: "bar",
      orientation: "h",
      name: "Model B (PT >= 4,350)",
      y: segments,
      x: rows.map((r) => Number(r.rule_b_pt_capture_rate || 0)),
      marker: { color: "#2563eb" },
      customdata: custom,
      hovertemplate:
        "<b>%{y}</b><br>" +
        "Share of All PT Students: %{customdata[0]:.1%} (%{customdata[1]:,} students · n = %{customdata[2]:,} campuses)<br>" +
        "Model B Capture: %{customdata[3]:.1%} (%{customdata[6]:,} campuses funded · %{customdata[8]:.1%} PT share)<br>" +
        "Model A Capture: %{customdata[4]:.1%} (%{customdata[7]:,} campuses funded)<br>" +
        "Capture Lift (B - A): %{customdata[5]}<br>" +
        "<i>Next: Filter by State or Control above to inspect specific institutions.</i>" +
        "<extra></extra>",
    };

    Plotly.react(
      ref.current,
      [traceA, traceB],
      {
        barmode: "group",
        height: 450,
        margin: { l: 20, r: 24, t: 48, b: 48 },
        legend: { orientation: "h", y: 1.12, x: 0 },
        xaxis: { title: "Part-Time Student Capture Rate", tickformat: ".0%", range: [0, 1] },
        yaxis: { autorange: "reversed", automargin: true },
        plot_bgcolor: "#ffffff",
        paper_bgcolor: "#ffffff",
      },
      { displaylogo: false, responsive: true }
    );
  }, [rows]);

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: "0 0 6px", fontSize: 22 }}>
        Model B Boosts Community College Part-Time Capture by +19.1 pp
      </h1>
      <p style={{ margin: "0 0 16px", color: "#475569", fontSize: 14 }}>
        Plotly layer · Same query and filters as Vega-Lite &amp; React views · Hover any bar for segment share, lift, and sample size (n).
      </p>
      <div style={{ marginBottom: 18 }}>
        <Controls />
      </div>
      <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 14, background: "#ffffff" }}>
        {loading && <p style={{ color: "#64748b", fontSize: 14 }}>Running query...</p>}
        {error && <p style={{ color: "#b91c1c", fontSize: 14 }}>{String(error)}</p>}
        <div ref={ref} style={{ width: "100%", minHeight: 440 }} />
      </div>
    </div>
  );
}
