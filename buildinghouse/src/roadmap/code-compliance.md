---
name: Compliance Check
description: Run the generated plan against real local code requirements and get a clear pass/fail breakdown with specific citations.
effort: large
---

A plan that looks good on screen but violates local code is a liability, not a deliverable. PlanForge surfaces zoning notes but does not currently verify whether the generated geometry actually complies with them. Compliance Check closes that gap — it reads the zone polygons, compares them to verified code, and returns a specific list of what passes and what does not.

## What it looks like

- A "Check compliance" button appears in the zoning sidebar after a plan is generated in a supported city
- Results render as a structured checklist, grouped by category: Setbacks, Lot Coverage, Building Height, Parking, Permitted Use
- Each item: a pass (Sage) or fail (Ember) indicator, the specific requirement, and the plan's actual value
  - "Front setback: required 20 ft. Plan: 18.4 ft. FAIL."
  - "Lot coverage: maximum 45%. Plan: 38.2%. PASS."
- Failing items: hovering the row highlights the corresponding zone on the canvas (cross-panel illumination, in reverse)
- Summary line at the top of the checklist: "2 issues found" or "Plan passes standard code checks"
- A prominent disclaimer: "This check does not constitute professional review or permit approval."

## Key details

- Requires Live Zoning Lookup — runs only in cities with verified zoning data
- The compliance check is stored on the plan generation row so results persist and appear in the PDF
- PDF export adds a Compliance Summary page when a check has been run, with the full pass/fail table
- Failing a check is advisory — it does not block sharing, export, or any other action
- The check can be re-run after plan edits (on-canvas editor or regeneration)

~~~
New backend method: `checkPlanCompliance({ projectId, planGenerationId })`. Reads zone polygons from the plan generation row and the verified zoning record for the project's city. Runs geometric checks client-side-calculable values: setback violations (does any building zone polygon encroach into the setback zone?), lot coverage (total building footprint area / lot area vs. max), building height advisory (stories × 11 ft vs. maxHeightFt), parking count (estimate from parking zone area / 270 sqft per space vs. parking minimum). Returns a structured `ComplianceResult[]` array, stored as JSON on the plan generation row. Requires the `zoning_data` table to be populated for the project's city.
~~~
