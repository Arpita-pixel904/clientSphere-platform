# Assessment 04 — Sales Pipeline Analytics & Forecasting Service

## Analytics Engine Design (Python / FastAPI)
- **Stage Conversion Funnel (`/analytics/funnel`):** Computes cumulative progression across ordered deal stages (`PROSPECTING` -> `CLOSED_WON`) and automatically flags the stage with the sharpest drop-off as `bottleneck_stage`.
- **Weighted Revenue Forecasting (`/analytics/forecast`):** Separates closed-won actuals, probability-weighted open pipeline, committed deals (`probability >= 70%`), and best-case ceiling.
- **Sales Velocity (`/analytics/velocity`):** Computes `(Open Deals × Avg Won Deal Size × Win Rate) / Avg Sales Cycle Days` with safe zero-division guards for empty pipelines.
- **Rep & Team Leaderboard (`/analytics/leaderboard`):** Ranks sales reps by closed-won revenue with weighted open pipeline as tie-breaker.