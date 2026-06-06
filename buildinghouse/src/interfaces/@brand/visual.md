---
name: Visual Identity
description: PlanForge's overall aesthetic direction. The site plan diagram is the brand identity made manifest. Surface treatments, spacing, density, and motion choices that make the product feel like a tool professionals would pay for.
---

# PlanForge Visual Identity

The most important visual decision for PlanForge: **the site plan diagram itself is the brand identity made manifest**. The same colors that label parking, buildings, and green space on the canvas appear on the marketing site, in auth screens, in the app icon. When a user sees a PlanForge plan, they're seeing the brand. When they see the brand, it echoes the diagrams. This cohesion is what separates "another SaaS tool" from "a tool with a point of view."

Reference vocabulary: Linear's restrained sophistication. Figma's canvas-as-stage with dark chrome around a bright work surface. Mapbox and Apple Maps for the cartographic feel of the diagram itself. Bjarke Ingels Group portfolio drawings for clean architectural diagram language. The aesthetic target is "looks like it could be printed on archival paper and pinned in a planning office, and also looks unmistakably digital and modern."

## App Icon and Logo

![PlanForge app icon](https://i.mscdn.ai/df384448-487b-4b39-866e-22f3e209d14f/generated-images/3ce2d925-c01d-4f90-b64b-7bac432bbddc.png?w=512)

The icon is a tiny architectural model floating on a navy gradient — building cube, amber site plate, green tree spheres on a dashed-perimeter base. Use as favicon, auth screen brand mark, and PWA icon.

The inline brand mark is built directly in SVG so it scales crisply and picks up `currentColor`:

~~~
```svg
<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Outer plot boundary -->
  <rect x="2" y="6" width="28" height="20" rx="1.5" stroke="currentColor" stroke-width="1.75"/>
  <!-- Building footprint -->
  <rect x="6" y="10" width="11" height="12" rx="0.5" fill="currentColor"/>
  <!-- Plot (parking) accent -->
  <rect x="20" y="17" width="6" height="5" rx="0.5" fill="#E8B339"/>
</svg>
```

Pair the SVG mark with the wordmark "PlanForge" set in Bricolage Grotesque 600, -0.02em tracking. Mark on the left, 10px gap, then the wordmark. On dark surfaces use `color: var(--paper)` for the mark; on light surfaces use `color: var(--ink)`. The Plot yellow accent square stays yellow in both modes — that's the brand signature.
~~~

## Surface Treatments

Two distinct visual modes, held apart firmly:

**Tool Mode** (project view, dashboard, sidebar): Ink/Graphite chrome with Paper canvas. Borders are 1px `var(--border-dark)`. Never use blurry drop shadows on dark surfaces — they look amateurish. Use inline highlight strokes for elevation instead.

~~~
```css
.elevated-dark {
  background: var(--graphite);
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--paper) 6%, transparent),
    0 1px 0 var(--ink);
}
```
~~~

**Marketing Mode** (landing, auth, share view): Paper background OR full Ink with the hero gradient. Cards on Paper use Bone fills with a hairline 1px Ink-tinted border, no shadow. Dark cards on the hero use the inner-highlight technique above.

## Border Radii

A strict scale: 6px for inputs and small buttons, 10px for cards, 14px for large cards and modals, 18px for the canvas frame. No 20px+ pill shapes anywhere. Pills feel consumer; this is professional software.

## Spacing

Strict 4-based scale: **4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96**. Never use any other value. Component padding usually 16px. Card padding 24px. Section padding 48 to 64px. Marketing hero vertical rhythm is 96px between major sections.

## Density

- **Tool surfaces** (project view, dashboard, sidebar): Medium-high density. Tight rows, small type, lots of metadata. Sidebar items 36px row height. Power users want information density, not luxury whitespace.
- **Marketing surfaces**: Spacious. Generous whitespace. Hero takes up real estate.
- **Auth surfaces**: Moderate. Centered content with breathing room above and below.

## Motion

The motion language is precise and snappy. Never bouncy, never playful, never slow. Architects and contractors are moving fast through their work — animation should never feel like it's wasting their time.

~~~
```css
:root {
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --duration-fast: 120ms;     /* button press, hover */
  --duration-base: 200ms;     /* most transitions */
  --duration-slow: 360ms;     /* layout/page changes */
}
```

Use Motion (`motion/react`) for:
- Layout animations on the dashboard grid when filtering or reordering — `layoutId` for project cards animating between grid positions
- Shared element transition when a project card opens into the project view (the thumbnail expands smoothly into the canvas frame). This is the showcase moment.
- Sheet and panel slides — the cost estimate panel sliding in/out. Spring config: `{ stiffness: 380, damping: 32 }`.

Use CSS transitions for everything else (hover, focus, button press).

Honor `prefers-reduced-motion`: pulse animations should disable but color and border state changes should remain.
~~~

## The Generation Animation

The generation animation (when AI is producing the site plan) is the single most important moment in the product. Spend disproportionate effort here — it's what users will screenshot and share. Do not use a generic spinner. The generation IS the experience.

The canvas should populate progressively:

1. The dashed property boundary appears first
2. Setbacks fade in (200ms each, staggered 80ms)
3. Zones fill in one at a time with a subtle scale-up from 0.96 to 1.0 and opacity 0 to 1
4. Dimension labels and zone labels type in last using a monospace cursor effect

It should feel like watching a planner sketch in real time, just faster.

## The Site Plan Diagram Aesthetic

This is the most important visual asset in the product. Reference exemplar:

![PlanForge site plan exemplar](https://i.mscdn.ai/df384448-487b-4b39-866e-22f3e209d14f/generated-images/9db3b919-c758-4e04-836f-63d95132d6a4.png?w=1200)

~~~
Detailed rendering specifications:

- **Canvas background:** `var(--paper)`. Add a subtle 1.5% noise SVG overlay so it feels like trace paper, not a flat fill.
- **Property boundary:** 2px solid `var(--ink)` line.
- **Setback lines:** 1.5px dashed `var(--slate)`, dash pattern `6 4`, sit inset from the boundary.
- **Building footprints:** Filled `var(--concrete)`, 1.25px stroke `var(--ink)` at 80% opacity.
- **Parking surfaces:** Filled `var(--plot)` at 70% opacity, with white parallel stripe markings (1px lines, 12px apart). Stripes run perpendicular to the access aisle.
- **Green / landscape:** Filled `var(--sage)` at 70% opacity. Trees rendered as simple 8-12px circles in a slightly deeper sage with a 1px outline. 3-7 per area, irregularly spaced, never gridded.
- **Walkways / pedestrian paths:** Filled `var(--mist)`, 1px stroke `var(--slate)` at 40%.
- **Dimension lines:** 0.75px `var(--ink)` at 60% opacity, with small perpendicular tick marks at endpoints. Dimension text in IBM Plex Mono 11px, set in feet-and-inches notation (`84' 0"`), positioned just above the line with a small white halo (text-shadow or background) for legibility when crossing zones.
- **Zone labels:** IBM Plex Mono 10px UPPERCASE, letter-spacing 0.08em, in `var(--ink)` at 75% opacity. Centered within the zone. For tight zones, place label outside with a thin 0.5px leader line.
- **Address pin:** A circular marker (10px) in `var(--signal)` with a thin white ring. The only place Signal Blue appears on the canvas — it marks the address.
- **North arrow:** Small (~32px) in the bottom-right corner. Triangle outline in `var(--ink)` with "N" in Plex Mono.
- **Scale bar:** Below the north arrow. Alternating filled/empty 10ft segments with mono numerals.
- **Hover/select state on zones:** Brighten fill +8% lightness, add a 1.5px Signal stroke, and surface a tooltip with area in sf and zone code.

The canvas should support pan and zoom. Zoom must use `transform: scale()` on a wrapper, not changing element widths. The SVG renders at full document size and the wrapper transforms — this keeps it 60fps.
~~~

## Hero Imagery

The design expert generated two hero images for use in marketing surfaces:

**Architect desk lifestyle photo** — for the landing hero. Frame inside a rounded card with a 1px border, never bleed to edges. Add a small floating UI artifact peeking over one corner (a fragment of a generated site plan card with a few stats).

![Architect desk with architectural model](https://i.mscdn.ai/df384448-487b-4b39-866e-22f3e209d14f/generated-images/ab282ea0-5a4c-429f-a654-d125df7e98cd.png?w=1600)

**Aerial plot of land** — for the "see it on your land" section. Full-bleed with the headline overlaid in upper-third negative space.

![Aerial plot of land](https://i.mscdn.ai/df384448-487b-4b39-866e-22f3e209d14f/generated-images/02f83c25-a222-4e2e-af7c-05936ee7de83.png?w=1800)

## Implementation Gotchas

~~~
The developer must honor these or the design visibly degrades:

1. **Layout stability is non-negotiable on the canvas.** Site plan thumbnails in dashboard cards MUST use `aspect-ratio: 4/3`. The canvas in project view MUST reserve its full size before SVG renders. Use a Mist-colored skeleton with the dashed boundary already drawn — no spinner.

2. **Streaming AI text must not shift layout.** When zoning notes are streaming, the panel needs a min-height. Cost line items appearing fade in opacity, not push other items down. Pre-render table structure with Bone-colored skeleton rows replaced one-by-one.

3. **Buttons must not resize during loading.** "Generate plan" → spinner using the `loader-2` Tabler icon at the same size, never "Generating..." text. Use `min-width` on all action buttons.

4. **Canvas zoom uses transform, not layout.** `transform: scale()` on a wrapper, SVG always rendered at full document size.

5. **Mono fonts need tabular numerals enabled.** `font-feature-settings: "tnum"` and `font-variant-numeric: tabular-nums`. Critical for cost columns aligning.

6. **Paper color is NEVER pure white (#FFF).** Always `#F7F4ED`. This includes canvases, modals, everywhere.

7. **PDF export uses the exact same SVG renderer as the canvas.** Don't rasterize and re-export. The PDF should be selectable text where it's text, crisp vector where it's diagram.

8. **Mobile project view uses tabs, not three squashed panels.** [PLAN | COST | ZONING] tab bar at the bottom (Ink, mono labels), single panel view at a time, swipe between them.

9. **First-load batch on project view.** Fetch site plan SVG, cost estimate, AND zoning notes in parallel before rendering. Don't render the canvas first then have side panels pop in.

10. **`defaultPreviewMode: "desktop"` in `web.json`.** This is desktop-first software.

11. **Color tokens reference CSS variables.** Never raw hex inline in components. Always `var(--signal)`.

12. **Hero gradients need grain overlay.** Without a 3% noise overlay (SVG feTurbulence), big dark gradients look cheap.
~~~
