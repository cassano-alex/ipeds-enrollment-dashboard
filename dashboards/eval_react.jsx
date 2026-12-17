import React, { useState } from "react";
import { Controls, useQuery } from "@malloyyo/dashboard";

const fmtPct = (v) => (v == null || Number.isNaN(v) ? "—" : `${(v * 100).toFixed(1)}%`);
const fmtPp = (v) => {
  if (v == null || Number.isNaN(v)) return "—";
  const pts = v * 100;
  return `${pts >= 0 ? "+" : ""}${pts.toFixed(1)} pp`;
};
const fmtInt = (v) => (v == null || Number.isNaN(v) ? "0" : Math.round(v).toLocaleString());

export default function Dashboard({ givens }) {
  const { rows, loading, error } = useQuery({ query: "segment_eval", givens });
  const [hovered, setHovered] = useState(null);

  const active = hovered || (rows && rows[0]) || null;

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: "0 0 6px", fontSize: 22 }}>
        Model B Boosts Community College Part-Time Capture by +19.1 pp
      </h1>
      <p style={{ margin: "0 0 16px", color: "#475569", fontSize: 14 }}>
        React layer · Same query and filters as Vega-Lite &amp; Plotly views · Point at any segment row to inspect full model comparison metrics.
      </p>
      <div style={{ marginBottom: 18 }}>
        <Controls />
      </div>

      <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 18, background: "#ffffff" }}>
        <div style={{ display: "flex", gap: 20, marginBottom: 14, fontSize: 12, color: "#475569", alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: "#2563eb", display: "inline-block" }} />
            Model B: Proposed (PT &ge; 4,350)
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: "#94a3b8", display: "inline-block" }} />
            Model A: Status Quo (Total &ge; 10,000)
          </span>
        </div>

        {loading && <p style={{ color: "#64748b", fontSize: 14 }}>Running query...</p>}
        {error && <p style={{ color: "#b91c1c", fontSize: 14 }}>{String(error)}</p>}

        {!loading && rows && rows.length === 0 && (
          <p style={{ color: "#64748b", fontSize: 14 }}>No institutions match the active filters.</p>
        )}

        {!loading && rows && rows.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rows.map((r) => {
              const rateA = Number(r.rule_a_pt_capture_rate || 0);
              const rateB = Number(r.rule_b_pt_capture_rate || 0);
              const lift = Number(r.capture_rate_lift_b_vs_a || 0);
              const isSelected = active && active.sector_segment === r.sector_segment;

              return (
                <div
                  key={r.sector_segment}
                  onMouseEnter={() => setHovered(r)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "290px 1fr 90px",
                    alignItems: "center",
                    gap: 12,
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: isSelected ? "#f8fafc" : "transparent",
                    border: isSelected ? "1px solid #cbd5e1" : "1px solid transparent",
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{r.sector_segment}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>
                      n = {fmtInt(r.college_count)} campuses · {fmtPct(r.share_of_total_pt)} of all PT students
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 10, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ width: `${Math.min(100, rateB * 100)}%`, height: "100%", background: "#2563eb", borderRadius: 4 }} />
                      </div>
                      <span style={{ width: 46, fontSize: 12, fontWeight: 600, color: "#1e40af", textAlign: "right" }}>
                        {fmtPct(rateB)}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 8, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ width: `${Math.min(100, rateA * 100)}%`, height: "100%", background: "#94a3b8", borderRadius: 4 }} />
                      </div>
                      <span style={{ width: 46, fontSize: 11, color: "#475569", textAlign: "right" }}>
                        {fmtPct(rateA)}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      textAlign: "right",
                      fontSize: 12,
                      fontWeight: 700,
                      color: lift > 0.001 ? "#2563eb" : lift < -0.001 ? "#475569" : "#94a3b8",
                    }}
                  >
                    {fmtPp(lift)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {active && (
          <div
            style={{
              marginTop: 16,
              padding: "12px 14px",
              borderRadius: 8,
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              fontSize: 13,
              color: "#1e293b",
              lineHeight: 1.5,
            }}
          >
            <strong>{active.sector_segment}</strong> ({fmtPct(active.share_of_total_pt)} of U.S. part-time enrollment ·{" "}
            {fmtInt(active.total_pt_enrollment)} PT students across n = {fmtInt(active.college_count)} campuses):{" "}
            Model B captures <strong>{fmtPct(active.rule_b_pt_capture_rate)}</strong> ({fmtInt(active.rule_b_targeted_campuses)}{" "}
            campuses funded; {fmtPct(active.rule_b_pt_concentration)} PT concentration) vs. Model A{" "}
            <strong>{fmtPct(active.rule_a_pt_capture_rate)}</strong> ({fmtInt(active.rule_a_targeted_campuses)} campuses funded),
            a net lift of <strong>{fmtPp(active.capture_rate_lift_b_vs_a)}</strong>.{" "}
            <span style={{ color: "#64748b" }}>
              Next: filter by State or Control above to inspect local campuses.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
