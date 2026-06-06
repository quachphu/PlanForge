---
name: Neighborhood Benchmarks
description: See how your plan's cost and lot coverage compare to similar projects in your city, drawn from real anonymized data.
effort: medium
---

Urban planning does not happen in a vacuum. Knowing that residential projects in Austin typically run $175/sqft and cover 42% of the lot grounds your numbers in reality — and gives clients the confidence that estimates are not invented. Neighborhood Benchmarks surfaces this comparison automatically from anonymized data that PlanForge accumulates over time.

## What it looks like

- A collapsible "Benchmarks" section at the bottom of the cost panel
- Shows 3-4 data points for this project type in this city:
  - Median cost per sqft (your project's value, vs. city median)
  - Typical lot coverage range (your plan's coverage, vs. the range seen in similar projects)
  - Common FAR for this project type and city
  - Typical number of generation iterations per project (how much refinement is normal)
- Each data point uses a small horizontal bar: your value marked with a dot, the city range shaded behind it
- Sample size shown in mono: "Based on 47 similar projects in Austin, TX"

## Key details

- Requires the Public Plan Gallery — benchmarks are derived from opt-in, anonymized gallery data only
- Minimum sample size of 10 projects before showing a benchmark for a given city/type pair; falls back to state-level if city volume is insufficient
- No individual project data is surfaced — only aggregated statistics
- Not included in PDF export at launch (shown in app only)
- Benchmarks update nightly as new gallery data accumulates

~~~
A nightly cron job aggregates plan generation data from projects with `galleryOptIn: true` into a `benchmark_stats` table keyed by `(city, state, projectType)`. Fields: `medianCostPerSqft`, `p25CostPerSqft`, `p75CostPerSqft`, `medianLotCoveragePct`, `medianFAR`, `medianGenerationCount`, `sampleSize`, `updatedAt`. If `sampleSize < 10`, fall back to the state-level row. New method: `getBenchmarks({ city, state, projectType })` returns the matching stats row or null if insufficient data. The benchmark section in the cost panel reads this method on project view load.
~~~
