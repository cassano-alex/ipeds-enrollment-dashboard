# Executive Decision Brief & Reflection

## Part 1: Executive Decision Brief

### 1. Business Context & Analytical Models Compared
Higher-education grant directors deciding which U.S. colleges should receive advising, evening-access, and childcare grants for part-time learners operate within a fixed budget (~500 campuses). Using Fall 2023 IPEDS data (`5,762` institutions; `5,673` reporting `7,576,563` part-time students), this dashboard compares two transparent rules (Track C: Prescriptive Decision Rule):

* **Model A (Status Quo):** Fund campuses with `Total Enrollment >= 10,000` (`503` campuses).
* **Model B (Proposed Rule):** Fund campuses with `Part-Time Enrollment >= 4,350` (`493` campuses).

### 2. Performance Metrics Chosen & Why
Our Malloy model encodes four metrics across every filter slice (excluding `89` null-enrollment rows from rate denominators):
* **Part-Time Capture Rate** (`rule_a_pt_capture_rate`, `rule_b_pt_capture_rate`) and **Capture Lift** (`capture_rate_lift_b_vs_a`): share of all part-time students reached at funded campuses.
* **Campuses Funded** (`rule_a_targeted_campuses`, `rule_b_targeted_campuses`): outreach cost in grants awarded.
* **Part-Time Concentration** (`rule_b_pt_concentration` vs. `rule_a_pt_concentration`): part-time share of enrollment at funded campuses.
* **Part-Time Students per Grant** (`rule_b_pt_per_campus` vs. `rule_a_pt_per_campus`): yield per grant.

We rejected **Total Enrollment at Funded Campuses** as misleading: funding residential 4-year flagships like Penn State-Main Campus (`50,399` total, `3.3%` part-time) or UT Austin (`53,082` total, `6.0%` part-time) inflates total enrollment (`11.57M` under Model A vs. `9.58M` under Model B) while starving community colleges.

### 3. Model Evaluation Results
**Model B outperforms Model A across every decision metric:**
* **Overall Reach & Cost:** Model B reaches **`63.3%`** of U.S. part-time students (`4,795,793`) vs. Model A's **`57.5%`** (`4,358,802`)—a **`+5.8 pp`** gain (**`+436,991` students**) while funding **`493`** campuses (**`10` fewer** than `503`). Concentration jumps from **`37.7%`** to **`50.1%`** (**`+12.4 pp`**), and yield rises from **`8,666`** to **`9,728`** part-time students per grant.
* **Segment Breakdown:** In **Public 2-to-4-year community colleges** (`n = 858` reporting), capture surges from **`46.7%`** (`124` campuses) to **`65.8%`** (`230` campuses)—a **`+19.1 pp`** lift—adding high-part-time commuter colleges like Coastline Community College (`92.6%` part-time) and Del Mar College (`83.8%` part-time) while trimming low-part-time **Public 4-year** (`-4.3 pp`) and **Private not-for-profit 4-year** (`-3.9 pp`) grants.

### 4. Strategic Recommendation
**Adopt Model B (`Part-Time Enrollment >= 4,350`).** It delivers `+437k` more part-time students with `10` fewer grants. Key limitations: (1) online competency institutions like Western Governors University (`185,015` total, `0` reported part-time) classify all students full-time in IPEDS and require separate review; (2) `658` smaller Public 2-year colleges (`~1.06M` part-time students) fall below `4,350`, warranting a rural set-aside. Post-rollout, monitor **retained part-time credit completion** alongside **PT Capture Rate** and **PT Concentration**.

---

## Part 2: Technical & Design Reflection

### 1. Before and After the Semantic Model
`model_before.malloy` exposed raw IPEDS columns and lacked targeting rules or denominator definitions. In `ipeds2023.malloy`, `include { internal: ... }` hides all 11 raw columns (verified via `malloyyo lint`: querying `` `HD2023.Control of institution` `` fails with `'HD2023.Control of institution' is internal`). Adding `##"`, `#"`, and `#(agent)` documentation plus `rule_a_*` and `rule_b_*` measures locks the AI and every chart onto the `has_enrollment_data` denominator (`5,673` campuses).

### 2. Vega-Lite vs. React vs. Plotly (`eval_vega`, `eval_react`, `eval_plotly`)

| Criterion | Vega-Lite (`eval_vega`) | React (`eval_react`) | Plotly (`eval_plotly`) |
|---|---|---|---|
| **Build effort** | Fast once `fold` + `yOffset` and `labelLimit` were tuned. | Most code (custom grid + hover state), predictable layout. | Fast setup; needed `automargin: true` and rounded tooltip text. |
| **Visuals** | Clean grouped SVG bars; compact bundle. | Sharpest typography, inline `+pp` deltas, zero truncation. | Clean bars + zoom toolbar; larger bundle (`+4.6 MB`). |
| **Mouse-over** | Native bar metadata; minimal narrative text. | Live plain-English summary card on hover. | Rich multi-line `hovertemplate` right at cursor. |
| **When to pick** | Fast multi-chart declarative views. | KPI strips, scorecards, custom tables, clearest rankings. | Interactive exploration needing zoom/pan. |

For `model_evaluation`, I combined **React** (KPI strip, Sector & Level bars, and Gained vs. Dropped table) with **Vega-Lite** (Top 10 States chart).

### 3. Dashboard Design & A/B Feedback
Applying Chapter 24 (`DECIDE → STACK → MATCH → CLARIFY → VERIFY`), every KPI pairs a benchmark with sample size `n`, titles state takeaways, and color is restrained to gray (`#94a3b8`) plus blue (`#2563eb`).
* **Reviewer 1 (KPI feedback):** Noted the initial KPIs were hard to interpret due to abbreviations (`PT`, `pp`, `Capture Rate`). I added a plain-English Rule Key above the KPIs, replaced abbreviations with plain wording, and added a 1-sentence explanation inside each card.
* **Reviewer 2 (A/B layer feedback):** Preferred the **React layer (`eval_react`)** as easiest to read because percentages, `n`, and deltas sit cleanly on each row. Based on this, I replaced the Vega-Lite Sector & Level chart on `model_evaluation` with the React comparison bar view (`SectorComparisonReact`).
