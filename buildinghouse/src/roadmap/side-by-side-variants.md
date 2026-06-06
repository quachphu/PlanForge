---
name: Layout Variants
description: Generate two layout options for the same lot simultaneously and compare them side-by-side before committing to one.
effort: medium
---

The best plan is rarely the first one. Architects sketch three rough options before choosing a direction — PlanForge should work the same way. Describe the program once, get two meaningfully different spatial arrangements, pick the one that works.

## What it looks like

- New checkbox on the project creation form: "Generate 2 layouts to compare" (Pro feature)
- On generation, the canvas enters Compare mode: the canvas splits into two panes with a resizable divider
- Both panes share zoom and pan controls — they stay synchronized so you're comparing the same region
- Each pane shows the full plan with its own zone labels and dimensions
- Below each pane: its cost total in mono, and a short description of the spatial logic (e.g., "Parking at rear, building at street edge" vs. "Split parking, central courtyard")
- "Use this layout" promotes one variant to the primary plan and archives the other in generation history
- Compare mode can be toggled off to focus on a single plan

## Key details

- The two variants share the same inputs but have meaningfully different spatial arrangements — the AI is explicitly prompted to maximize contrast between options
- Variant generation counts as two generations toward any usage limits
- Available on Pro tier; free users see the option but are prompted to upgrade
- PDF export in compare mode adds a side-by-side overview page before the full selected plan

~~~
`generateProjectPlan` gets a `variants: number` parameter (1 or 2). When variants=2, the AI produces an array of two `sitePlan` objects — each with a short spatial rationale field — sharing the same cost estimate and zoning notes, since those depend on program not layout. Each variant becomes a separate `plan_generation` row linked by a shared `variantGroupId`. The frontend reads the variant group and renders the split-canvas Compare mode. The shared element transition (card → canvas) lands in single mode; compare mode is entered after load.
~~~
