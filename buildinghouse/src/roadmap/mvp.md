---
name: PlanForge v1
description: The full first release — marketing site, auth, dashboard, AI generation, three-panel project view, PDF export, and public share links.
status: done
effort: large
---

PlanForge v1 is the complete end-to-end product: a user describes a lot and a program, and in under a minute has a labeled site plan, a regionally-adjusted cost estimate, and a zoning reference sidebar — all in one shot.

## What it looks like

**Marketing landing page** (`/`) — A polished public homepage with an animated site plan that draws itself on scroll, the three outputs shown in context, and a hero photo of an architect at work. Designed to convert visitors who have never heard of PlanForge.

**Auth** (`/signin`, `/signup`) — Email-code verification with a split-screen layout. A six-digit code box UI with auto-advance, paste-to-fill, and a success animation. No passwords.

**Project dashboard** (`/projects`) — A grid of project cards showing plan thumbnails, lot size, cost range, and zoning code at a glance. Shared-element transition from card to full project view. Empty state, generating state, and error state all handled.

**New project flow** (`/projects/new`) — A focused single-page form: project name, city autocomplete, lot dimensions (with live area calculation), project type selector (five types as selectable cards), and a plain-language description textarea.

**Generation pipeline** — A single AI call producing all three outputs as a validated structured object: `Zone[]` with polygon coordinates, `CostEstimate` with six categories and regional multiplier, `ZoningNotes` with verified-typical values for the city. Generation takes 30-60 seconds. Progress is streamed: "Analyzing lot constraints", "Drafting layout", "Calculating regional costs", "Compiling zoning notes." The canvas populates progressively on completion — boundary first, then setbacks, then zones, then labels.

**Three-panel project view** — Canvas (center), zoning sidebar (right), cost estimate panel (bottom, collapsible). Cross-panel illumination: hovering a cost line item highlights the corresponding zone on the canvas; hovering a setback note pulses the dashed lines. Layer toggles in the left sidebar show and hide zone types.

**Regenerate with changes** — Edit any input (description, lot size, project type) and run a new generation. The previous plan is archived in the generation history list.

**PDF export** — Four-page branded report: cover, site plan, cost estimate, zoning notes. Server-side generated using the same SVG renderer as the canvas — selectable text, crisp vector diagrams.

**Public share links** — Toggle sharing on any project, share a stable `/share/:slug` URL. Read-only, no auth required. Includes a "Built with PlanForge" footer — the viral growth loop.

**Free tier** — 3 active projects. At the limit, the new project button locks and surfaces an upgrade prompt. The Pro tier UI is mocked with a "coming soon, notify me" email capture.

## Key details

- Five project types: residential, commercial, mixed-use, industrial, educational
- 50+ US metro cost multipliers plus state-level fallbacks
- Soft validation: lot too small, vague description, program-type conflict all produce warnings + best-effort plans, never hard blocks
- Generation recovery: if the user navigates away mid-generation, the pipeline continues server-side; on return, the frontend polls and resumes
- Five test scenarios: populated pro user, free user at limit, free user empty, generating state, error state
- The disclaimer ("for planning purposes only") appears on every surface showing cost or zoning data

~~~
Stack: Vite + React + TypeScript, Wouter routing, Zustand for global state, Motion for layout animations and the card→canvas shared element transition, IBM Plex Mono for all numeric and code display, Bricolage Grotesque for display headings.

Three database tables: `users`, `projects`, `plan_generations`. The generation method (`generateProjectPlan`) is the only streaming method; all others are standard request/response.

Regional cost data lives in `dist/methods/src/common/regionalCostData.ts` as a static lookup table used by both the generation prompt and any future cost-related methods.
~~~

## History

### v1 shipped — May 3, 2026

The full PlanForge v1 build is complete and polished.

**Marketing:** Landing page with hero (animated site plan draws on scroll), How It Works section (four asymmetric alternating rows), Built For section (architects, students, contractors/developers), and final CTA. Full Ink hero with radial gradient and grid-paper dot overlay.

**Auth:** Email-code flow with custom six-digit input — auto-advance, paste-to-fill, cascade success animation (Signal flash left-to-right), shake-and-Ember error state, specific messages for expired/exceeded/rate-limited codes. Split-screen layout on desktop, stacked on mobile.

**Dashboard:** Project card grid with plan thumbnails, live status dots, lot/cost/zone meta row, hover lift with "Open" pill, shared-element card-to-canvas transition via Motion `layoutId`. Search, filter pills, empty state with ghost plan, generating-state skeleton card variant.

**New project flow:** City autocomplete from regional rates data, lot dimension inputs with live area calculation, five project-type cards with icons, auto-growing description textarea with project-type-specific placeholder.

**Generation pipeline:** Single Claude Sonnet 4.6 call producing `Zone[]`, `CostEstimate`, and `ZoningNotes` as validated structured JSON. Streamed progress events ("Analyzing lot constraints", "Drafting layout", "Calculating regional costs", "Compiling zoning notes"). Server-side execution continues if user navigates away; frontend polls on return. Thumbnail generated and stored on completion.

**Project view:** Three-panel desktop layout — SVG canvas with labeled, color-coded zones; cost estimate panel with six categories and regional multiplier callout; zoning sidebar with zone code, setback table, height/coverage, parking minimum, permitting notes. Cross-panel illumination: hovering a cost line highlights the corresponding zone; hovering setback notes pulses the dashed lines. Layer toggles, inline project name editing, generation history list, collapsible cost panel with spring animation.

**Share view:** Read-only canvas with "VIEW ONLY" badge, diagonal "SHARED" watermark at 4% opacity, no edit affordances, "Built with PlanForge" footer CTA.

**PDF export:** Four-page branded report — Ink cover with project name and generation date; full-bleed site plan page with title block; cost estimate page with regional context; zoning notes page. Disclaimer on every page. Server-side generation using same SVG renderer as canvas.

**Free tier:** 3-project cap enforced on `createProject` and `duplicateProject`. Locked "New Project" button at limit opens upgrade modal with "notify me" email capture.

**Mobile:** Project view tab bar (PLAN / COST / ZONING) with swipe between panels. Dashboard switches to single-column with top-bar header. Auth form stacks below compact branded hero.

**Polish:** Motion vocabulary applied throughout — layout animations on dashboard grid, crossfade transitions between states, animated reveals on first data load. Pressable feedback on all interactive elements. Layout stability enforced: thumbnails reserved at 4:3, buttons fixed-width with spinner swap, panels pre-dimensioned before content arrives.

**Scenarios:** Five test scenarios seeded — populated Pro user (5 projects, all types, multiple cities), free user at limit (3 active projects), free user empty, generating state, error state. Hand-crafted realistic zone polygons, cost estimates, and zoning notes in each populated scenario.
