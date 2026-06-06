---
name: Client Portals
description: Give each client a single branded link showing all the plans prepared for them — no account required, no scattered share links.
effort: medium
---

Right now, sharing works one plan at a time. A firm working with a developer on three sites sends three separate links, the client loses track, and follow-up is a thread of email attachments. Client Portals flip this: create a portal for a client, add the relevant projects, share one link. The client sees everything in one place.

## What it looks like

- "New portal" button in the workspace dashboard
- A portal has a name (e.g., "Riverside Mixed-Use — Johnson Partners")
- Select which workspace projects to include — they appear in the portal immediately
- One shareable URL: `planforge.app/portal/[slug]`
- The portal page is clean and professional: client name at the top (workspace-branded), a thumbnail grid of included plans, each clicking into the full read-only plan view
- Optional PIN protection: a simple 4-6 digit code the client must enter before accessing
- Portal analytics in the workspace: total views, last viewed date — so the team knows if the client has looked at it

## Key details

- Portals are workspace-only, not available to personal accounts
- Projects can appear in multiple portals
- When a project is regenerated or updated, the portal shows the latest version automatically
- Portal pages carry workspace branding (logo and accent color) from workspace settings
- Deleted projects are removed from portals automatically (the portal card shows "Plan removed")

~~~
New tables: `client_portals` (workspaceId, name, slug, pinHash, createdAt), `portal_projects` (portalId, projectId, addedAt), `portal_views` (portalId, viewedAt, ipHash — for analytics without tracking individuals). New public method: `getClientPortal({ slug, pin? })` validates PIN if set, returns portal metadata and project summaries. New authed methods: `createPortal`, `updatePortal`, `deletePortal`, `addProjectToPortal`, `removeProjectFromPortal`, `getPortalAnalytics`. A new public route `/portal/:slug` renders the portal page using the same design system as the share view, with workspace branding applied. PIN entry is the same 4-6 digit box UI used in auth.
~~~
