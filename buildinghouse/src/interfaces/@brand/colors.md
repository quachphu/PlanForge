---
name: Colors
type: design/color
description: PlanForge brand color palette. The site plan zone colors and the brand colors are the same system — a deliberate choice that makes the diagrams an extension of the brand.
---

# PlanForge Color System

The palette has two layers that overlap intentionally. Brand colors appear across the entire product. Canvas zone colors appear in the site plan diagrams — and several of them double as brand accents. Parking yellow on a diagram is the same yellow that highlights the active filter pill in the sidebar. This cohesion is what makes PlanForge feel like a tool with a point of view rather than another generic SaaS product.

```colors
Ink:
  value: "#0E1726"
  description: Primary dark surface. Sidebar, project view chrome, marketing hero. A slightly warm-cool navy with depth, not flat blue-black. The "blueprint at midnight" tone.
Graphite:
  value: "#1A2436"
  description: Elevated dark surface. Cards on dark backgrounds, modals, panel headers. One step up from Ink.
Slate:
  value: "#2A3447"
  description: Borders, dividers, and stroke lines on dark surfaces. Also the color of dashed setback lines on the canvas.
Paper:
  value: "#F7F4ED"
  description: The canvas background. Warm off-white with a barely perceptible cream undertone, like trace paper or vellum. Used for the site plan canvas and marketing light surfaces. Never substitute pure white.
Bone:
  value: "#ECE7DB"
  description: Secondary paper tone. Card backgrounds on light surfaces, subtle alternating rows.
Signal:
  value: "#2E5BFF"
  description: The brand accent. A sharp electric cobalt with cyan lean. Used exclusively for primary CTAs, active states, links, focus rings, and brand moments. Never appears in the site plan diagram itself.
Plot:
  value: "#E8B339"
  description: Refined ochre yellow. Doubles as the parking zone color on the canvas and as a brand accent for highlighted moments — active filter pills, success toasts, the logo accent square.
Concrete:
  value: "#C8CCD1"
  description: Building footprint zone color. Cool warm-grey, the color of poured concrete in raking light.
Sage:
  value: "#A9C19A"
  description: Green space and landscape zone color. Muted and sophisticated, never kelly green or mint.
Mist:
  value: "#DEE3E8"
  description: Walkway and pedestrian path zone color. Light cool grey. Also used for empty state and skeleton backgrounds.
Ember:
  value: "#E8553A"
  description: Reserved exclusively for destructive and error states — delete confirmations, validation errors, zoning violations.
```

~~~
The frontend should generate derived implementation tokens from these named colors using `color-mix()` and relative color syntax. The full token set:

```css
:root {
  --ink: #0E1726;
  --graphite: #1A2436;
  --slate: #2A3447;
  --paper: #F7F4ED;
  --bone: #ECE7DB;
  --signal: #2E5BFF;
  --plot: #E8B339;
  --concrete: #C8CCD1;
  --sage: #A9C19A;
  --mist: #DEE3E8;
  --ember: #E8553A;

  /* Text on dark */
  --text-primary-dark: #F7F4ED;
  --text-secondary-dark: color-mix(in oklch, var(--paper) 65%, var(--ink));
  --text-tertiary-dark: color-mix(in oklch, var(--paper) 40%, var(--ink));

  /* Text on light */
  --text-primary-light: var(--ink);
  --text-secondary-light: color-mix(in oklch, var(--ink) 65%, var(--paper));
  --text-tertiary-light: color-mix(in oklch, var(--ink) 40%, var(--paper));

  /* Borders */
  --border-dark: color-mix(in oklch, var(--paper) 8%, transparent);
  --border-light: color-mix(in oklch, var(--ink) 8%, transparent);

  /* Hover/active surface tints */
  --surface-hover-dark: color-mix(in oklch, var(--paper) 4%, transparent);
  --surface-hover-light: color-mix(in oklch, var(--ink) 4%, transparent);

  /* Signal variants */
  --signal-hover: oklch(from var(--signal) calc(l * 0.92) c h);
  --signal-soft: color-mix(in oklch, var(--signal) 12%, transparent);
}
```

Hero gradient (used on the landing hero, the auth split background, and the project dashboard empty state):

```css
background:
  radial-gradient(ellipse 90% 60% at 20% 0%, color-mix(in oklch, var(--signal) 18%, transparent), transparent 60%),
  radial-gradient(ellipse 70% 50% at 85% 100%, color-mix(in oklch, var(--plot) 10%, transparent), transparent 55%),
  var(--ink);
```

Always overlay a subtle SVG `feTurbulence` grain at ~3% opacity over large dark gradients to defeat banding. Without grain, big dark gradients look cheap.

Always reference colors via CSS variables (`var(--signal)`), never raw hex inline in components. This keeps future palette adjustments surgical.
~~~
