---
name: Permit Navigator
description: Get a project-specific list of required permits, which agency issues each one, and what typical timelines look like for your city.
effort: medium
---

Every construction project needs permits. Which permits, from which agencies, on what timeline — that depends entirely on what you're building and where. Right now answering this question requires phone calls and research. PlanForge knows what you're building and where. It should answer immediately.

## What it looks like

- A new "Permits" tab in the zoning sidebar, below the existing zoning content
- The tab shows a structured checklist of permits required for this project type in this city:
  - Building permit (City Building Department, 8-12 weeks)
  - Grading and drainage permit (Public Works, 4-6 weeks)
  - Utility connection approvals (Utility District, 6-10 weeks)
  - Environmental review (if applicable — flagged for projects above certain thresholds)
  - Plus any city-specific requirements (e.g., Austin's tree ordinance review, NYC's landmark review)
- Each row: permit name, issuing agency, typical timeline range, and a direct link to the agency's website or online submission portal
- A "Download checklist" button at the bottom generates a clean one-page PDF — formatted for client presentations or team briefings

## Key details

- Permit types are driven by project type × city — the same lot generates a different checklist in Austin vs. NYC
- Timelines are ranges, not guarantees: "8-12 weeks" not "10 weeks"
- The disclaimer appears prominently: timelines vary, confirm with the relevant agencies
- Phase 1 coverage: the 25 cities in the Live Zoning Lookup database
- This is a Pro feature; free-tier users see one preview item and a soft upgrade prompt

~~~
Permit data is maintained as curated static content in a JSON file keyed by `(city, state, projectType)` — researched data, not AI-generated at runtime. A new method `getPermitChecklist({ city, state, projectType })` returns the structured list. Quarterly updates via PR as permit processes change. The "Download checklist" PDF uses `mindstudio.generateAsset` with a clean HTML template — separate from the main project PDF and lightweight enough to generate in seconds.
~~~
