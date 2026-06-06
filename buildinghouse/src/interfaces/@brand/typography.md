---
name: Typography
type: design/typography
description: PlanForge's three-family type system. Each family has a job. Together they say "we ship serious software but we have taste."
---

# PlanForge Typography

Three families, each with a distinct role. Bricolage Grotesque for display and headlines (architectural personality, structural feel). Inter for body and UI (the workhorse — invisible, neutral). IBM Plex Mono for technical content (dimensions, costs, codes — the engineering voice).

```typography
fonts:
  Bricolage Grotesque:
    src: https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap
  Inter:
    src: https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap
  IBM Plex Mono:
    src: https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap

styles:
  Display:
    font: Bricolage Grotesque
    size: 72px
    weight: 600
    letterSpacing: -0.03em
    lineHeight: 0.98
    description: Marketing hero, auth screen headlines, dashboard empty state. Use the variable opsz axis at the largest setting for a tight, architectural display feel. Letters should almost touch.
  Heading:
    font: Bricolage Grotesque
    size: 28px
    weight: 600
    letterSpacing: -0.02em
    lineHeight: 1.1
    description: Project view section titles, modal headers, marketing feature titles, dashboard page titles.
  Subheading:
    font: Bricolage Grotesque
    size: 18px
    weight: 500
    letterSpacing: -0.01em
    lineHeight: 1.3
    description: Card titles, project names, sidebar section labels.
  Body:
    font: Inter
    size: 15px
    weight: 400
    lineHeight: 1.55
    description: All paragraph text, descriptions, form labels, body content. 15px is more readable and professional than the typical 14px tech default.
  BodySmall:
    font: Inter
    size: 13px
    weight: 400
    lineHeight: 1.5
    description: Secondary text, captions, helper text, list metadata.
  UILabel:
    font: Inter
    size: 13px
    weight: 500
    description: Button labels, nav items, tab labels.
  Mono:
    font: IBM Plex Mono
    size: 12px
    weight: 400
    description: Site plan dimensions, coordinates, project IDs, cost line items, technical labels, zoning code references. Use everywhere a number or technical reference appears — this is what makes the product feel like a real tool.
  MonoLabel:
    font: IBM Plex Mono
    size: 11px
    weight: 500
    letterSpacing: 0.06em
    case: uppercase
    description: Diagram zone labels (BUILDING, PARKING, GREEN, WALKWAY), section overlines, status pills.
```

~~~
Critical typography rules to honor everywhere:

- **Never use Inter for headlines.** Always Bricolage Grotesque. Inter is for body and UI only. This is the single biggest brand consistency lever.
- **Always use IBM Plex Mono for numbers in technical contexts** — dimensions like `84' 0"`, costs like `$1,247,500`, areas like `12,400 sf`, zoning codes like `R-2`, coordinates, lot numbers. When numbers render in proportional Inter the product loses 50% of its credibility.
- **Display headlines use negative letter-spacing of -0.03em or -0.04em.** Bricolage at large sizes needs the letters to nearly touch — that's where the architectural feel comes from.
- **MonoLabel is always uppercase with positive tracking (0.06em or higher).** This is the engineering-drawing voice.
- **Mono fonts must enable tabular numerals:** `font-feature-settings: "tnum"` and `font-variant-numeric: tabular-nums`. This makes columns of numbers in cost tables align perfectly.
- **Marketing hero headline scales up to 96px** with `letter-spacing: -0.04em` and `line-height: 0.95`.
~~~
