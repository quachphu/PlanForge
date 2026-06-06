---
name: Plan Templates
description: Start a new project from a pre-filled template — a curated example for each project type and city that you customize before generating.
effort: small
---

A blank description field is intimidating. "I want to build something in Denver but I'm not sure how to describe it" is where a lot of first-time users stall. Templates give them a starting point: a well-described example they can customize rather than invent from scratch. Better descriptions produce better plans — templates raise the floor.

## What it looks like

- A "Start from a template" option appears prominently on the new project form
- Clicking it opens a grid of templates organized by project type, each with a small preview thumbnail of a typical generation
- Template names are specific and descriptive: "4-unit residential (Austin, TX)", "Neighborhood retail strip (Denver, CO)", "K-8 school campus (Atlanta, GA)"
- Selecting a template prefills the entire form: project type, city, state, lot dimensions, and a detailed description
- Every field remains editable — templates are starting points, not locked configurations
- The selected template is shown as a dismissible banner on the form: "Starting from: 4-unit residential"

## Key details

- Launch with 15 curated templates across all 5 project types and 8-10 cities
- Templates are a free-tier feature — they increase the quality of free users' first generations, which is the best argument for upgrading
- Future: featured gallery plans can become templates (a promoted path from gallery → template)
- Templates are not personalized or AI-selected — a static curated list is more trustworthy for first-generation quality

~~~
Templates are stored as a static JSON array in the codebase — no database table needed. The `getTemplates()` backend method returns the full list. Each template object: `{ id, displayName, projectType, city, state, lotWidthFt, lotDepthFt, description, thumbnailUrl, tags }`. Thumbnail URLs reference the curated scenario imagery. The templates grid UI reuses the project type card component from the new project form.
~~~
