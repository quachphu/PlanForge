---
name: On-Canvas Plan Editor
description: Drag and resize zones directly on the canvas to refine a generated plan without re-running the full AI generation.
effort: large
---

The AI gets you 80% of the way there in one shot. The other 20% is nudging the parking lot two bays wider, moving the building footprint toward the street, trimming the setback buffer. Right now that refinement requires re-describing the change in words and hoping the next generation honors it. The Plan Editor makes it tactile.

## What it looks like

- A new "Edit" mode in the canvas toolbar, alongside the existing pan and zoom tools
- In Edit mode, clicking a zone selects it — Signal-blue border, corner and edge handles appear
- Dragging an edge resizes the zone; dragging the interior moves it
- Adjacent zones adapt: expanding the building footprint into green space shrinks the green space accordingly
- Zone area labels update live in mono as you drag ("4,200 SF" replacing "3,600 SF")
- The cost panel recalculates in real time as building footprint changes
- "Apply edits" button — runs a lightweight backend recalculation of cost and zoning notes only (no full AI regeneration)
- "Recalculate with AI" — runs the full generation pipeline, using the edited layout as a strong constraint hint

## Key details

- Edits are non-destructive: "Undo edits" restores the original AI-generated plan at any time
- Zones cannot overlap; the editor enforces this with visual resistance and snapping
- Zones cannot extend beyond the lot boundary
- Only the current generation is editable — history entries are read-only
- The setback zones are locked by default (requires explicit unlock); moving a setback that violates code produces a warning

~~~
The canvas SVG needs to transition into an interactive mode. Zones become draggable/resizable SVG polygons when Edit mode is active, with client-side polygon manipulation and area recalculation via the shoelace formula. "Apply edits" sends the modified `Zone[]` to a new lighter backend method that recomputes the cost estimate and zoning coverage numbers from the new geometry — no AI call, just arithmetic against the regional rates. Full regeneration with AI remains the primary workflow for major program changes; edit mode is for spatial refinement only.
~~~
