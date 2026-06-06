---
name: Multi-Story Buildings
description: Add floor counts to buildings, compute total floor area, and track floor area ratio against local limits.
effort: large
---

A 3,600 sqft footprint could be a one-story ranch house or a six-story apartment tower — completely different projects in terms of cost, program, and code compliance. Multi-story support makes the distinction explicit, dramatically improves cost accuracy, and unlocks FAR tracking, which is often the binding constraint on density.

## What it looks like

- Each building zone on the canvas gets a floor count indicator in a small overlay, visible when the zone is selected (default: 1 floor)
- Incrementing floors updates the canvas label: "Building A — 3,600 SF footprint × 4 floors = 14,400 SF total"
- The cost estimate shifts from footprint-based to total-floor-area-based — the breakdown adjusts across all six categories
- The zoning sidebar adds a "Floor Area Ratio" row: calculated FAR vs. the local maximum, shown as a labeled progress bar
  - Green: comfortably under the limit
  - Amber: within 10% of the limit
  - Ember: over the limit, with a compliance warning
- Maximum building height is cross-checked against the floor count × typical story height (10-12 ft depending on project type), with a warning if the stack exceeds the zoning limit

## Key details

- Floor counts are per building zone — a mixed-use building can have commercial on floors 1-2 and residential above
- FAR = (sum of all building zone areas × their floor counts) / (lot width × lot depth)
- Cost estimate notes change from "based on X sqft footprint" to "based on X sqft total floor area"
- PDF export updates the site plan page to include a total floor area figure in the title block
- Projects created before this feature default to 1 story per building zone — no migration needed

~~~
The `Zone` interface needs a new optional field: `stories: number` (defaults to 1). The cost calculation in the generation prompt and in the "Apply edits" lightweight recalculation both need to use `areaSqft * stories` for building zones instead of raw footprint area. FAR computation is client-side arithmetic, displayed in the zoning sidebar. The height check compares `stories * 11` (ft, estimated) against `ZoningNotes.maxHeightFt` — a soft advisory warning, not a blocker.
~~~
