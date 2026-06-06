---
name: Live Zoning Lookup
description: Replace AI-estimated zone codes with authoritative municipal data for major US cities, sourced directly from city GIS systems.
effort: large
---

Right now, when PlanForge says your lot is R-2 with a 20-foot front setback, that is an educated guess. For early-stage planning it is useful. For making a real decision about a real parcel, it needs to be verified. Live Zoning Lookup replaces the estimates with data sourced directly from municipal GIS systems and open zoning APIs.

## What it looks like

- After a project is created with a supported city, the zoning sidebar shows a "Verified" badge next to the zone code
- Setbacks, height limits, lot coverage maximums, and parking minimums come from the actual municipal record for that city's zone
- Special overlays are flagged prominently: historic district, flood zone, transit corridor, urban renewal area
- For cities not yet in the database, the experience is unchanged — AI estimates with a note: "Zoning data not available for this city. Using estimated values."
- A public "Coverage" page at `/coverage` lists supported cities by state, updated quarterly

## Key details

- Phase 1: 25 cities covering the highest-volume PlanForge markets
- Zoning records are cached and refreshed quarterly; a "last updated" date is shown in the sidebar
- When verified data is available, it is passed directly into the AI generation prompt — producing a more accurate and constrained plan from the start
- Special overlay flags are advisory only; they do not block generation
- This item is the foundation for Code Compliance and Permit Navigator

~~~
Source from municipal open GIS APIs where available (NYC, SF, Seattle, Denver, Austin, Chicago, LA, Boston all publish zoning layers publicly). Use a commercial aggregator (e.g., Regrid or Loveland) as a fallback for cities without public APIs. Store zoning records in a `zoning_data` table keyed by `(city, state, zoneCode)` with fields for setbacks, height, coverage, parking, overlays, and `lastRefreshedAt`. A new method `getZoningData({ city, state, address? })` queries the table. A cron job handles quarterly refresh. When verified data exists, the generation method injects the confirmed zone code and parameters into the AI prompt instead of asking the model to estimate them.
~~~
