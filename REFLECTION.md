# Executive Decision Brief & Reflection

*(Drafted from verified model outputs — complete the bracketed A/B user-feedback items after testing your live dashboard with two people, and edit into your own words before submitting.)*

---

## Part 1: Executive Decision Brief

### 1. Business Context & Analytical Models Compared
Higher-education student-success grant directors deciding which U.S. colleges should receive advising, evening-access, and childcare support funding for part-time learners face a fixed campus outreach budget (~500 grants). Using Fall 2023 IPEDS data (`5,762` U.S. institutions; `5,673` reporting `7,576,563` part-time students), this dashboard evaluates two transparent targeting rules (Track C: Prescriptive Decision Rule):

* **Model A (Status Quo — Total Enrollment Rule):** Fund large campuses with `Total Enrollment >= 10,000` (`503` campuses nationally).
* **Model B (Proposed Policy — Part-Time Headcount Rule):** Fund campuses with `Part-Time Enrollment >= 4,350` (`493` campuses nationally).

### 2. Performance Metrics Chosen & Why
Our Malloy semantic model encodes four primary decision metrics across every filter slice (excluding the `89` null-enrollment administrative rows from rate denominators):

* **Part-Time Capture Rate (`rule_a_pt_capture_rate`, `rule_b_pt_capture_rate`)** and **Capture Lift (`capture_rate_lift_b_vs_a`)**: Share of all part-time students enrolled at funded campuses. Directly measures mission reach.
* **Campuses Funded (`rule_a_targeted_campuses`, `rule_b_targeted_campuses`)**: Number of grants awarded, directly measuring administrative cost.
* **Part-Time Concentration (`rule_b_pt_concentration` vs. `rule_a_pt_concentration`)**: Share of students at funded campuses who are part-time, measuring how tightly grant dollars align with the target population.
* **Part-Time Students per Grant (`rule_b_pt_per_campus` vs. `rule_a_pt_per_campus`)**: Average target students reached per funded campus.

We explicitly rejected **Total Enrollment at Funded Campuses** as a primary metric. Funding giant residential 4-year universities (such as Penn State-Main Campus at `50,399` total enrollment with only `3.3%` part-time, or UT Austin at `53,082` total with `6.0%` part-time) inflates total headcount reached (`11.57M` under Model A vs. `9.58M` under Model B) while starving part-time-heavy community colleges.

### 3. Model Evaluation Results
Overall, **Model B strictly dominates Model A** on reach, cost, concentration, and efficiency:
* **Capture Rate:** Model B reaches **`63.3%`** of all U.S. part-time students (`4,795,793`) vs. Model A's **`57.5%`** (`4,358,802`)—a **`+5.8 pp`** lift (**`+436,991` more part-time students**).
* **Cost & Efficiency:** Model B funds **`493`** campuses (**`10` fewer** than Model A's `503`), raising yield from **`8,666`** to **`9,728` part-time students per grant** (`+1,062`) and lifting part-time concentration from **`37.7%`** to **`50.1%`** (**`+12.4 pp`**).
* **Segment Breakdown:** Model B surges in **Public 2-to-4-year community colleges** (`n = 858` reporting), jumping from **`46.7%`** capture (`124` campuses) to **`65.8%`** (`230` campuses)—a **`+19.1 pp`** gain. It accomplishes this by reallocating grants away from low-PT **Public 4-year** (`-4.3 pp`, `289` → `213` campuses) and **Private not-for-profit 4-year** (`-3.9 pp`, `75` → `37` campuses) universities, bringing in medium-sized commuter colleges like **Coastline Community College** (`92.6%` PT, `7,942` PT students) and **Del Mar College** (`83.8%` PT, `8,147` PT students).

### 4. Strategic Business Recommendation
**Adopt Model B (`Part-Time Enrollment >= 4,350`) for the next grant cycle.** Reallocating `10` fewer total grants immediately extends support to `437k` additional part-time students and shifts funding toward community colleges where part-time learners are concentrated.

**Key Limitations & Post-Rollout Monitoring:**
1. *IPEDS Reporting Quirks:* Large online competency-based institutions (e.g., Western Governors University, `185,015` total, `0` reported PT) report `0` part-time students in IPEDS; verify their actual non-traditional student needs separately.
2. *Rural/Small Campus Blind Spot:* `658` smaller Public 2-year colleges fall below `4,350` PT students (`~1.06M` PT students combined); reserve a small rural set-aside (`PT Share >= 60%`) if geographic equity is required.
3. *Post-Rollout Monitoring:* Track **retained part-time credit completion** and **grant utilization per PT student** at newly funded community colleges alongside **PT Capture Rate** and **PT Concentration**.

---

## Part 2: Technical & Design Reflection

### 1. Before and After the Semantic Model
In `model_before.malloy`, raw IPEDS columns (`HD2023.Control of institution`, `DRVEF2023_RV.Part-time enrollment`) were accessible directly in queries and there were no formal targeting rules or denominator definitions. In the upgraded `ipeds2023.malloy`, `include { internal: ... }` hides all 11 raw columns (verified via `malloyyo lint`: querying `` `HD2023.Control of institution` `` now fails with `'HD2023.Control of institution' is internal`). Adding `##"`, `#"`, and `#(agent)` documentation plus explicit `rule_a_*` and `rule_b_*` measures forces any AI or query author to use the exact same `has_enrollment_data` denominator (`5,673` reporting campuses) instead of inventing ad-hoc thresholds.

### 2. Vega-Lite vs. React vs. Plotly (`eval_vega`, `eval_react`, `eval_plotly`)

| Criterion | Vega-Lite (`eval_vega`) | React (`eval_react`) | Plotly (`eval_plotly`) |
|---|---|---|---|
| **How long did it take to get right?** | Fast once `fold` + `yOffset` schema was written; required tuning `labelLimit` so long segment names wouldn't truncate. | Longest to code (custom CSS grid, bars, hover state), but completely predictable layout. | Fast setup via `plotly.js-dist-min`, though required `automargin: true` and preformatted tooltip strings to avoid clipped labels and unrounded floats. |
| **How does it look?** | Crisp, clean SVG grouped bars; legend and axes fit tightly into responsive cards. | Sharpest typography and inline `+19.1 pp` delta badges with zero axis label truncation. | Clean grouped bars with built-in zoom/export modebar, though noticeably heavier JS bundle (`+4.6 MB` vs Vega/React). |
| **How good is the mouse-over?** | Native tooltip metadata works in Vega `aria-label` / canvas; less control over rich multi-sentence guidance. | Best explanatory readout: hovering any row updates a full plain-English comparison card below the bars. | Best floating tooltip (`hovertemplate`)—shows share of PT, `n` campuses, Model A vs B, formatted lift, and next step right at the cursor. |
| **What would make you choose it?** | Rapid multi-chart dashboards where declarative JSON specs and small bundle size matter. | KPI strips, scorecards, custom tables, and bespoke interactive layouts. | Exploratory scientific/analytical views needing built-in zoom, pan, and custom HTML hovertemplates. |

For the main dashboard (`model_evaluation`), I combined **React** (for the KPI strip with benchmarks/`n` and the Gained vs. Dropped campus table) with **Vega-Lite** (for the two side-by-side comparison charts), balancing crisp numeric hierarchy with fast, compact charts.

### 3. Dashboard Design & A/B Feedback
Applying Chapter 24's framework (`DECIDE → STACK → MATCH → CLARIFY → VERIFY`), I replaced generic titles with action takeaways, paired every KPI with its Model A benchmark and sample size `n`, and restricted color to neutral gray (`#94a3b8` for Status Quo) plus one accent blue (`#2563eb` for Model B). During verification, inspecting the dashboard caught an empty `"Dropped (Model A Only)"` filter state (fixed by splitting `gained_campuses` and `dropped_campuses` queries) and clipped Plotly Y-axis labels (fixed via `automargin: true`).

* **Feedback Reviewer 1:**
  * *Observed friction:* Reported that the initial `model_evaluation.html` KPI cards were difficult to interpret because abbreviations (`PT`, `pp`, `Capture Rate`) lacked context on what Model A and Model B represented.
  * *Concrete change pushed:* Added a plain-English Rule Key banner directly above the KPI strip defining **Model B (`≥ 4,350 part-time students`)** vs. **Model A (`≥ 10,000 total students`)**, replaced `PT`/`pp` abbreviations with plain English (`Part-Time Students Reached`, `pts higher than Model A`), and added a 1-sentence explanation inside every KPI card.
* **Feedback Reviewer 2 ([Complete after testing with a second person]):**
  * *5-second takeaway & preferred version (Vega-Lite / React / Plotly):* [Add Reviewer 2's role, which version won and why, and any follow-up change.]
