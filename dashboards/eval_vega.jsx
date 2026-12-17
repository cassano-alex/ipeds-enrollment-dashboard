import React from "react";
import { Controls, VegaChart } from "@malloyyo/dashboard";

const spec = {
  $schema: "https://vega.github.io/schema/vega-lite/v5.json",
  width: "container",
  height: 400,
  transform: [
    {
      fold: ["rule_a_pt_capture_rate", "rule_b_pt_capture_rate"],
      as: ["model_key", "capture_rate"],
    },
    {
      calculate:
        "datum.model_key === 'rule_b_pt_capture_rate' ? 'Model B (PT >= 4,350)' : 'Model A (Total >= 10k)'",
      as: "model_label",
    },
  ],
  mark: { type: "bar", cornerRadiusEnd: 3 },
  encoding: {
    y: {
      field: "sector_segment",
      type: "nominal",
      sort: { field: "total_pt_enrollment", order: "descending" },
      title: null,
      axis: { labelLimit: 360, labelFontSize: 12 },
    },
    yOffset: {
      field: "model_label",
      sort: ["Model B (PT >= 4,350)", "Model A (Total >= 10k)"],
    },
    x: {
      field: "capture_rate",
      type: "quantitative",
      title: "Part-Time Student Capture Rate (%)",
      scale: { domain: [0, 1] },
      axis: { format: ".0%" },
    },
    color: {
      field: "model_label",
      type: "nominal",
      title: "Targeting Rule",
      scale: {
        domain: ["Model B (PT >= 4,350)", "Model A (Total >= 10k)"],
        range: ["#2563eb", "#94a3b8"],
      },
      legend: { orient: "top", labelLimit: 300 },
    },
    tooltip: [
      { field: "sector_segment", type: "nominal", title: "Sector & Level" },
      { field: "share_of_total_pt", type: "quantitative", title: "Share of All PT Students", format: ".1%" },
      { field: "total_pt_enrollment", type: "quantitative", title: "Total PT Students", format: "," },
      { field: "college_count", type: "quantitative", title: "Campuses in Segment (n)", format: "," },
      { field: "rule_b_pt_capture_rate", type: "quantitative", title: "Model B Capture Rate", format: ".1%" },
      { field: "rule_a_pt_capture_rate", type: "quantitative", title: "Model A Capture Rate", format: ".1%" },
      { field: "capture_rate_lift_b_vs_a", type: "quantitative", title: "Capture Lift (B - A)", format: "+.1%" },
      { field: "rule_b_targeted_campuses", type: "quantitative", title: "Model B Campuses Funded", format: "," },
      { field: "rule_a_targeted_campuses", type: "quantitative", title: "Model A Campuses Funded", format: "," },
      { field: "rule_b_pt_concentration", type: "quantitative", title: "Model B PT Concentration", format: ".1%" },
    ],
  },
};

export default function Dashboard({ dashboard, givens }) {
  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: "0 0 6px", fontSize: 22 }}>
        Model B Boosts Community College Part-Time Capture by +19.1 pp
      </h1>
      <p style={{ margin: "0 0 16px", color: "#475569", fontSize: 14 }}>
        Vega-Lite layer · Same query and filters as React &amp; Plotly views · Hover any bar for segment share, lift, and sample size (n).
      </p>
      <div style={{ marginBottom: 18 }}>
        <Controls />
      </div>
      <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 18, background: "#ffffff" }}>
        <VegaChart spec={spec} query="segment_eval" givens={givens} />
      </div>
      <p style={{ marginTop: 10, color: "#64748b", fontSize: 12 }}>
        Tip: Use Institution Control or Level filters above to isolate Public 2-year vs. 4-year campuses.
      </p>
    </div>
  );
}
