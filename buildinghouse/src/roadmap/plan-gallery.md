---
name: Public Plan Gallery
description: A curated, searchable public feed of shared plans — organized by city, project type, and lot size.
effort: medium
---

PlanForge generates hundreds of site plans a week. The best ones are visually striking and genuinely useful as reference material — for students studying zoning, for developers scoping a new market, for architects looking at how others handled a tricky lot. The Public Plan Gallery makes those plans discoverable.

## What it looks like

- A new public route: `/gallery`
- A filterable grid: filter by project type, state, and lot size range
- Each card: plan thumbnail, project type tag, city, lot dimensions, and cost range in mono — no user identity
- Clicking a card opens the plan in the standard read-only share view
- Featured section at the top: 6-8 exceptional or interesting plans, editorially selected
- "Submit to gallery" toggle in project settings: opt-in only, users choose which plans to make discoverable
- Canonical URLs for each plan in the gallery — fully indexed by search engines, with Open Graph images for sharing

## Key details

- Privacy-first: opt-in only, user identity never exposed, no username shown anywhere
- Plans must have sharing enabled to appear in the gallery
- Featured plans are hand-curated (not algorithmic at launch)
- The gallery route is publicly accessible and search-engine indexed — this is organic growth fuel
- Gallery cards are paginated with a load-more pattern; infinite scroll on mobile

~~~
Add `galleryOptIn: boolean` (default false) and `featured: boolean` (default false) to the `projects` table. New public method: `listGalleryPlans({ projectType?, state?, lotSizeMinSqft?, lotSizeMaxSqft?, cursor? })` returns opt-in plans ordered by featured first, then recency. The `/gallery` route is a new public page, server-renderable for SEO. The `featured` flag is set manually via a lightweight admin method (`setFeatured`) accessible only to admin role (new role added to manifest). Generate Open Graph meta images using each plan's existing thumbnail URL.
~~~
