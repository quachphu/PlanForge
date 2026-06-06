---
name: CAD Export
description: Download the site plan as a DXF file, properly layered and ready to open in AutoCAD, Revit, or SketchUp.
effort: small
---

Architects and contractors don't live in PlanForge — they live in AutoCAD and Revit. A plan that can't leave the browser is a sketch. A plan that exports as a properly-structured DXF with correctly-labeled layers is a starting point for real work.

## What it looks like

- "Export DXF" appears alongside "Export PDF" in the project sidebar (Pro only)
- Click once — the file downloads immediately, no modal or wait state needed
- The DXF opens in CAD tools with each zone type on its own named layer: `BUILDING`, `PARKING`, `GREEN_SPACE`, `WALKWAY`, `SETBACK`, `DIMENSIONS`, `ANNOTATIONS`, `BOUNDARY`
- All geometry is in feet, with (0,0) at the bottom-left corner of the lot — consistent with the coordinate system the AI uses
- Dimension annotations are included as CAD text entities, not embedded images

## Key details

- DXF format: AutoCAD 2010 / R2010 (broadest compatibility across CAD tools)
- Layer names follow standard AIA CAD layer convention where applicable
- Polygons are exported as `LWPOLYLINE` entities (closed, with hatch references for zone fills)
- Coordinate system is preserved exactly from the plan data — no transformation needed when opening
- Pro-only feature; free-tier users see the button with an upgrade prompt

~~~
Generate the DXF server-side using a lightweight DXF library (e.g., `dxf-writer` on npm). Each zone's polygon becomes a closed `LWPOLYLINE` on the appropriate layer. Dimension lines and annotations are `DIMENSION` and `TEXT` entities. The DXF generation method takes the same `Zone[]` array used by the SVG renderer — no new data structures needed. Return the file content as a base64-encoded download.
~~~
