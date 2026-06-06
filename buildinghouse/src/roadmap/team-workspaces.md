---
name: Team Workspaces
description: Create a shared workspace where multiple team members can view, generate, and comment on projects together under one account.
effort: large
---

Architecture is a team sport. A solo architect uses PlanForge to sketch concepts. A firm of five needs to share those sketches, comment on them, and track revisions together. Team Workspaces take PlanForge from a personal tool to a firm-wide platform — the kind of thing a practice manager signs a purchase order for.

## What it looks like

- A workspace layer sits above individual accounts: "Brightfield Architecture Workspace" instead of just a personal dashboard
- The sidebar shows a workspace switcher — personal account plus any workspaces you belong to
- Within a workspace, all projects are visible to all members
- Three roles:
  - **Owner** — full control, billing, member management
  - **Editor** — can generate plans, edit inputs, share, and export
  - **Viewer** — read-only access, cannot regenerate or export
- Invite flow: enter a team member's email, they receive an invitation, join and land in the workspace
- Comments on projects: a collapsible comment panel in the project view with threaded comments, @mentions, and resolved/unresolved states
- Workspace badge on shared plans: the PDF cover and share view show the workspace name instead of the individual's name

## Key details

- Personal projects and workspace projects are separate — moving a personal project to a workspace requires owner permission
- Workspace billing is tied to the owner's Pro subscription; seat count is included up to a limit
- Comment notifications sent by email for @mentions only (not every comment)
- Workspace owners can transfer ownership to another member
- A workspace can be dissolved: projects revert to the owner's personal account

~~~
New tables: `workspaces` (name, ownerId, createdAt), `workspace_members` (workspaceId, userId, role, joinedAt), `project_comments` (projectId, workspaceId, userId, body, parentCommentId, resolved, createdAt). The `projects` table gets an optional `workspaceId` column. New methods: `createWorkspace`, `inviteMember`, `acceptInvitation`, `removeMember`, `updateMemberRole`, `dissolveWorkspace`, `listWorkspaceProjects`, `addComment`, `resolveComment`, `deleteComment`. All existing project methods need workspace-aware permission checks: workspace members with Editor role can access workspace projects; Viewers get read-only responses. The sidebar workspace switcher reads `listWorkspaces` on the current user.
~~~
