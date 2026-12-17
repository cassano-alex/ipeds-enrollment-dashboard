import React, { useState } from "react";
import { Controls, VegaChart, useQuery } from "@malloyyo/dashboard";

const fmtPct = (v) => (v == null || Number.isNaN(v) ? "—" : `${(v * 100).toFixed(1)}%`);
const fmtPtsDelta = (v) => {
  if (v == null || Number.isNaN(v)) return "—";
  const pts = v * 100;
  const abs = Math.abs(pts).toFixed(1);
  return pts >= 0 ? `+${abs} pts higher` : `${abs} pts lower`;
};
const fmtInt = (v) => (v == null || Number.isNaN(v) ? "0" : Math.round(v).toLocaleString());
const fmtCompact = (v) => {
  if (v == null || Number.isNaN(v)) return "0";
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
  return String(Math.round(v));
};

const stateSpec = {
  $schema: "https://vega.github.io/schema/vega-lite/v5.json",
  width: "container",
  height: 310,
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
      field: "state",
      type: "nominal",
      sort: { field: "total_pt_enrollment", order: "descending" },
      title: null,
      axis: { labelFontSize: 11 },
    },
    yOffset: {
      field: "model_label",
      sort: ["Model B (PT >= 4,350)", "Model A (Total >= 10k)"],
    },
    x: {
      field: "capture_rate",
      type: "quantitative",
      title: "Part-Time Student Capture Rate",
      scale: { domain: [0, 1] },
      axis: { format: ".0%" },
    },
    color: {
      field: "model_label",
      type: "nominal",
      title: null,
      scale: {
        domain: ["Model B (PT >= 4,350)", "Model A (Total >= 10k)"],
        range: ["#2563eb", "#94a3b8"],
      },
      legend: { orient: "top", labelLimit: 300 },
    },
    tooltip: [
      { field: "state", type: "nominal", title: "State" },
      { field: "total_pt_enrollment", type: "quantitative", title: "Total PT Students", format: "," },
      { field: "college_count", type: "quantitative", title: "Campuses (n)", format: "," },
      { field: "rule_b_pt_capture_rate", type: "quantitative", title: "Model B Capture", format: ".1%" },
      { field: "rule_a_pt_capture_rate", type: "quantitative", title: "Model A Capture", format: ".1%" },
      { field: "capture_rate_lift_b_vs_a", type: "quantitative", title: "Lift (B - A)", format: "+.1%" },
      { field: "rule_b_targeted_campuses", type: "quantitative", title: "Model B Campuses", format: "," },
      { field: "rule_a_targeted_campuses", type: "quantitative", title: "Model A Campuses", format: "," },
      { field: "rule_b_pt_concentration", type: "quantitative", title: "Model B PT Concentration", format: ".1%" },
    ],
  },
};

function KpiCard({ label, value, comparison, explanation, sampleSize, accent }) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderTop: accent ? "3px solid #2563eb" : "3px solid #64748b",
        borderRadius: 10,
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: accent ? "#1d4ed8" : "#0f172a", margin: "2px 0" }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: accent ? "#2563eb" : "#334155" }}>{comparison}</div>
      <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.4, marginTop: 2 }}>{explanation}</div>
      <div style={{ fontSize: 11, color: "#64748b", marginTop: "auto", paddingTop: 4 }}>{sampleSize}</div>
    </div>
  );
}

function SectorComparisonReact({ givens }) {
  const { rows, loading, error } = useQuery({ query: "segment_eval", givens });
  const [hovered, setHovered] = useState(null);
  const active = hovered || (rows && rows[0]) || null;

  if (loading) return <p style={{ color: "#64748b", fontSize: 13 }}>Loading segment comparison...</p>;
  if (error) return <p style={{ color: "#b91c1c", fontSize: 13 }}>{String(error)}</p>;
  if (!rows || rows.length === 0) return <p style={{ color: "#64748b", fontSize: 13 }}>No segments match active filters.</p>;

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 10, fontSize: 12, color: "#475569" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: "#2563eb", display: "inline-block" }} />
          Model B (Part-Time &ge; 4,350)
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: "#94a3b8", display: "inline-block" }} />
          Model A (Total &ge; 10k)
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {rows.map((r) => {
          const rateA = Number(r.rule_a_pt_capture_rate || 0);
          const rateB = Number(r.rule_b_pt_capture_rate || 0);
          const liftPts = Number(r.capture_rate_lift_b_vs_a || 0) * 100;
          const liftText = `${liftPts >= 0 ? "+" : ""}${liftPts.toFixed(1)} pts`;
          const isSelected = active && active.sector_segment === r.sector_segment;

          return (
            <div
              key={r.sector_segment}
              onMouseEnter={() => setHovered(r)}
              onMouseLeave={() => setHovered(null)}
              style={{
                display: "grid",
                gridTemplateColumns: "190px 1fr 68px",
                alignItems: "center",
                gap: 10,
                padding: "5px 8px",
                borderRadius: 6,
                background: isSelected ? "#f8fafc" : "transparent",
                border: isSelected ? "1px solid #cbd5e1" : "1px solid transparent",
                cursor: "pointer",
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", lineHeight: 1.25 }}>{r.sector_segment}</div>
                <div style={{ fontSize: 11, color: "#64748b" }}>
                  n = {fmtInt(r.college_count)} · {fmtPct(r.share_of_total_pt)} of PT
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ flex: 1, height: 8, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, rateB * 100)}%`, height: "100%", background: "#2563eb", borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 42, fontSize: 11, fontWeight: 700, color: "#1d4ed8", textAlign: "right" }}>
                    {fmtPct(rateB)}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ flex: 1, height: 6, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, rateA * 100)}%`, height: "100%", background: "#94a3b8", borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 42, fontSize: 10, color: "#475569", textAlign: "right" }}>
                    {fmtPct(rateA)}
                  </span>
                </div>
              </div>

              <div
                style={{
                  textAlign: "right",
                  fontSize: 11,
                  fontWeight: 700,
                  color: liftPts > 0.05 ? "#2563eb" : liftPts < -0.05 ? "#475569" : "#94a3b8",
                }}
              >
                {liftText}
              </div>
            </div>
          );
        })}
      </div>

      {active && (
        <div
          style={{
            marginTop: 10,
            padding: "8px 10px",
            borderRadius: 6,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            fontSize: 12,
            color: "#334155",
            lineHeight: 1.4,
          }}
        >
          <strong>{active.sector_segment}:</strong> Model B funds{" "}
          <strong>{fmtInt(active.rule_b_targeted_campuses)}</strong> colleges (reaching{" "}
          <strong>{fmtPct(active.rule_b_pt_capture_rate)}</strong> of part-time students;{" "}
          {fmtPct(active.rule_b_pt_concentration)} part-time share) vs. Model A{" "}
          <strong>{fmtInt(active.rule_a_targeted_campuses)}</strong> colleges (
          <strong>{fmtPct(active.rule_a_pt_capture_rate)}</strong>).
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ givens }) {
  const { rows: kpiRows, loading: kpiLoading } = useQuery({ query: "decision_kpis", givens });
  const { rows: gainedRows, loading: gainedLoading } = useQuery({ query: "gained_campuses", givens });
  const { rows: droppedRows, loading: droppedLoading } = useQuery({ query: "dropped_campuses", givens });
  const [shiftFilter, setShiftFilter] = useState("ALL");

  const k = (kpiRows && kpiRows[0]) || {};
  const shiftLoading = gainedLoading || droppedLoading;
  const shiftRows = [...(gainedRows || []), ...(droppedRows || [])];
  const perCampusDelta =
    k.rule_b_pt_per_campus != null && k.rule_a_pt_per_campus != null
      ? Number(k.rule_b_pt_per_campus) - Number(k.rule_a_pt_per_campus)
      : null;
  const concDelta =
    k.rule_b_pt_concentration != null && k.rule_a_pt_concentration != null
      ? Number(k.rule_b_pt_concentration) - Number(k.rule_a_pt_concentration)
      : null;
  const campusDelta = Number(k.campus_delta_b_vs_a || 0);
  const ptGain = Number(k.pt_students_gain_b_vs_a || 0);

  const filteredShifts = shiftRows.filter((r) => {
    if (shiftFilter === "GAINED") return r.targeting_shift === "Model B Only (Gained)";
    if (shiftFilter === "DROPPED") return r.targeting_shift === "Model A Only (Dropped)";
    return true;
  });

  return (
    <div style={{ maxWidth: 1220, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif", color: "#0f172a" }}>
      <div style={{ marginBottom: 14 }}>
        <h1 style={{ margin: "0 0 6px", fontSize: 24 }}>
          Funding Colleges by Part-Time Headcount Reaches +437k More Part-Time Students With 10 Fewer Grants
        </h1>
        <p style={{ margin: 0, color: "#475569", fontSize: 14 }}>
          Compares two grant rules across U.S. colleges (IPEDS Fall 2023): which rule reaches more part-time learners without increasing the number of funded campuses?
        </p>
      </div>

      <div style={{ marginBottom: 14 }}>
        <Controls />
      </div>

      {/* Plain-English Rule Key */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          padding: "10px 14px",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          marginBottom: 14,
          fontSize: 13,
          color: "#334155",
        }}
      >
        <span>
          <strong style={{ color: "#1d4ed8" }}>Model B (Proposed Rule):</strong> Fund colleges with{" "}
          <strong>&ge; 4,350 part-time students</strong>
        </span>
        <span style={{ color: "#cbd5e1" }}>|</span>
        <span>
          <strong style={{ color: "#475569" }}>Model A (Status Quo):</strong> Fund colleges with{" "}
          <strong>&ge; 10,000 total students</strong>
        </span>
      </div>

      {/* Top KPI Row: plain-English cards with Model A benchmark + sample size n */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
          marginBottom: 18,
        }}
      >
        <KpiCard
          label="Part-Time Students Reached"
          value={kpiLoading ? "…" : fmtPct(k.rule_b_pt_capture_rate)}
          comparison={`${fmtPtsDelta(k.capture_rate_lift_b_vs_a)} than Model A (${fmtPct(k.rule_a_pt_capture_rate)})`}
          explanation={`Model B covers ${fmtCompact(k.rule_b_pt_captured)} part-time students (${ptGain >= 0 ? "+" : ""}${fmtCompact(ptGain)} more than Model A).`}
          sampleSize={`Share of n = ${fmtCompact(k.total_pt_enrollment)} U.S. part-time students`}
          accent
        />
        <KpiCard
          label="Colleges Funded (Grant Count)"
          value={kpiLoading ? "…" : `${fmtInt(k.rule_b_targeted_campuses)} colleges`}
          comparison={
            campusDelta < 0
              ? `${fmtInt(Math.abs(campusDelta))} fewer colleges than Model A (${fmtInt(k.rule_a_targeted_campuses)})`
              : `${campusDelta > 0 ? "+" : ""}${fmtInt(campusDelta)} vs. Model A (${fmtInt(k.rule_a_targeted_campuses)})`
          }
          explanation="Measures program size: Model B reaches more part-time students while funding fewer campuses."
          sampleSize={`Out of n = ${fmtInt(k.college_count)} reporting U.S. colleges`}
        />
        <KpiCard
          label="Part-Time Share at Funded Colleges"
          value={kpiLoading ? "…" : fmtPct(k.rule_b_pt_concentration)}
          comparison={`${fmtPtsDelta(concDelta)} than Model A (${fmtPct(k.rule_a_pt_concentration)})`}
          explanation="About half of students at Model B colleges attend part-time—less money goes to full-time campuses."
          sampleSize="Part-time students ÷ total students at funded colleges"
          accent
        />
        <KpiCard
          label="Part-Time Students per Grant"
          value={kpiLoading ? "…" : fmtInt(k.rule_b_pt_per_campus)}
          comparison={`${perCampusDelta != null && perCampusDelta >= 0 ? "+" : ""}${fmtInt(perCampusDelta)} more per college than Model A (${fmtInt(k.rule_a_pt_per_campus)})`}
          explanation="Average number of part-time learners reached for each college awarded a grant."
          sampleSize={`Based on ${fmtInt(k.rule_b_targeted_campuses)} funded colleges under Model B`}
        />
      </div>

      {/* Middle 2 Primary Visuals */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))",
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, background: "#ffffff" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 16 }}>
            Model B Reaches +19.1 More Percentage Points in Public 2-Year Colleges
          </h2>
          <p style={{ margin: "0 0 10px", fontSize: 12, color: "#64748b" }}>
            Point at any college group to see exact Model B vs. Model A counts and part-time reach.
          </p>
          <SectorComparisonReact givens={givens} />
        </div>

        <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, background: "#ffffff" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 16 }}>
            Top 10 States by Part-Time Volume: Where Model B Improves Reach
          </h2>
          <p style={{ margin: "0 0 10px", fontSize: 12, color: "#64748b" }}>
            Sorted by total part-time students; hover any bar for campus counts and lift.
          </p>
          <VegaChart spec={stateSpec} query="state_eval" givens={givens} />
        </div>
      </div>

      {/* Bottom Flipped Campuses Table */}
      <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, background: "#ffffff" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: "0 0 2px", fontSize: 16 }}>
              Campuses Whose Funding Decision Flips Under Model B (Top 25 Gained &amp; Top 25 Dropped)
            </h2>
            <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
              Shows medium-size, high-PT community colleges gained vs. large residential 4-year campuses dropped.
            </p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { id: "ALL", label: "All Flipped" },
              { id: "GAINED", label: "Gained (Model B Only)" },
              { id: "DROPPED", label: "Dropped (Model A Only)" },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setShiftFilter(b.id)}
                style={{
                  padding: "6px 10px",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                  cursor: "pointer",
                  background: shiftFilter === b.id ? "#0f172a" : "#ffffff",
                  color: shiftFilter === b.id ? "#ffffff" : "#334155",
                }}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {shiftLoading ? (
          <p style={{ color: "#64748b", fontSize: 13 }}>Loading campuses...</p>
        ) : filteredShifts.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: 13 }}>No flipped campuses in this filter selection.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left", color: "#475569" }}>
                  <th style={{ padding: "8px 10px" }}>Institution</th>
                  <th style={{ padding: "8px 10px" }}>State</th>
                  <th style={{ padding: "8px 10px" }}>Sector &amp; Level</th>
                  <th style={{ padding: "8px 10px", textAlign: "right" }}>Total Enrollment</th>
                  <th style={{ padding: "8px 10px", textAlign: "right" }}>PT Enrollment</th>
                  <th style={{ padding: "8px 10px", textAlign: "right" }}>PT Share</th>
                  <th style={{ padding: "8px 10px" }}>Policy Decision</th>
                </tr>
              </thead>
              <tbody>
                {filteredShifts.map((r) => {
                  const gained = r.targeting_shift === "Model B Only (Gained)";
                  return (
                    <tr key={`${r.institution_name}-${r.state}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "8px 10px", fontWeight: 600 }}>{r.institution_name}</td>
                      <td style={{ padding: "8px 10px" }}>{r.state}</td>
                      <td style={{ padding: "8px 10px", color: "#475569" }}>{r.sector_segment}</td>
                      <td style={{ padding: "8px 10px", textAlign: "right" }}>{fmtInt(r.total_enrollment)}</td>
                      <td style={{ padding: "8px 10px", textAlign: "right", fontWeight: 600 }}>{fmtInt(r.total_pt_enrollment)}</td>
                      <td style={{ padding: "8px 10px", textAlign: "right" }}>{fmtPct(r.percent_PT)}</td>
                      <td style={{ padding: "8px 10px" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 600,
                            background: gained ? "#dbeafe" : "#f1f5f9",
                            color: gained ? "#1d4ed8" : "#475569",
                          }}
                        >
                          {r.targeting_shift}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
