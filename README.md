# U.S. College Enrollment & Part-Time Support Targeting (IPEDS 2023)

## Dataset & Storage Choice (Option A: `docs/ipeds_2023.parquet`)

* **Name:** IPEDS Fall Enrollment 2023 (`ipeds_enrollment_2023`)
* **Sources:** [NCES IPEDS Data Center](https://nces.ed.gov/ipeds/datacenter) · [acassano/ipeds_enrollment_2023 on Hugging Face](https://huggingface.co/datasets/acassano/ipeds_enrollment_2023)
* **Grain:** One row per U.S. postsecondary institution in Fall 2023 (`5,762` rows total; `5,673` reporting enrollment, `89` null-enrollment rows).
* **Storage:** **Option A** (`docs/ipeds_2023.parquet`, `201,366` bytes) so DuckDB-WASM loads the entire dataset locally in the browser with zero external API latency.

## Semantic Model (`model_before.malloy` vs. `ipeds2023.malloy`)

* **`model_before.malloy`:** Original Assignment 5 semantic model with basic enrollment counts and shares.
* **`ipeds2023.malloy`:** Upgraded semantic model using `##! experimental { access_modifiers givens }`, `include { internal: ... }` to hide all 11 raw IPEDS columns, `##"` / `#"` / `#(agent)` documentation, and governed **Model A vs. Model B** prescriptive targeting metrics (`rule_a_pt_capture_rate`, `rule_b_pt_capture_rate`, `capture_rate_lift_b_vs_a`, `rule_b_pt_concentration`, `rule_b_pt_per_campus`).

## Dashboards (`dashboards/`)

1. **`model_evaluation`** (`dashboards/model_evaluation.malloy` + `model_evaluation.jsx`) — **Main Model Evaluation Dashboard:** React KPI strip (every card shows Model B vs. Model A benchmark/delta and sample size `n`), two Vega-Lite comparison charts (by sector segment and top 10 states), and an interactive Gained vs. Dropped campuses table.
2. **Three Visualization Layers (`eval_vega`, `eval_react`, `eval_plotly`):** Identical Malloy query (`segment_eval`) and `given:` menus rendered three ways—Vega-Lite (`<VegaChart>`), hand-built React (`useQuery`), and Plotly (`plotly.js-dist-min`)—each with rich hover tooltips showing share of all PT students, capture lift, campus counts, and next steps.
3. **`enrollment_overview`** (`dashboards/enrollment_overview.malloy`) — Assignment 5 exploratory enrollment dashboard.

## Running Locally & Bundling

```bash
malloyyo lint
malloyyo dashboard dev
node scripts/bundle.mjs
```

*(Note: `scripts/bundle.mjs` runs `malloyyo dashboard bundle --out docs --no-serve` and patches the Windows `entryFile` backslash bug in `docs/assets/model-files.js` and `docs/*.html`.)*

See [`REFLECTION.md`](REFLECTION.md) for the **Executive Decision Brief** and **Technical & Design Reflection**.
