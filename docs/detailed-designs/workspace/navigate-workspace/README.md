# Navigate the workspace

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

The workspace links job creation, history and settings. A thread is the page for one job. The sidebar groups active and earlier jobs so a person can switch threads while work continues.

## Description

- **`WorkspaceShell`** — hosts navigation and the active route. Its entry point is `open(id: Guid): void`.
- **`WorkspaceRouter`** — resolves guarded routes and selection. Its entry point is `resolve(path: string): Route`.
- **`JobIndex`** — indexes client jobs by full identifier. Its entry point is `merge(row: JobSummary): void`.

Angular routes map New job to `/new`, All jobs to `/jobs`, identity to `/connection` and threads to `/jobs/:id`. The wildcard view links to both guarded job routes. The guard preserves a valid deep link for an existing verified session. A short ID is a display label only.

The shell paints selection or pending feedback before awaiting data. The proposed 95th percentile budget is 150 ms over 100 activations. A session-scoped `JobIndex` feeds both history and navigation. It sorts each group newest first and moves terminal entries by full ID. A sidebar retry leaves the active form mounted.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-007` | `L1-003` | Keep the active client and navigation available across authenticated pages. |
| `L2-008` | `L1-003` | Separate unfinished work from previous outcomes. |
| `L2-041` | `L1-015` | Measure client work separately from Tutti latency using the proposed benchmark below. |

## Diagrams

### System context

Tutti supplies the client job list. Baton presents the result to the baton user.

![System context — Navigate the workspace](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Navigate the workspace](diagrams/c4-container.png)

### Components

`WorkspaceShell` hosts navigation and the active route. `WorkspaceRouter` resolves guarded routes and selection.

![Components — Navigate the workspace](diagrams/c4-component.png)

### Class structure

`WorkspaceRouter` uses `JobIndex`, which indexes client jobs by full identifier.

![Class structure — Navigate the workspace](diagrams/class-structure.png)

### Behaviour — Resolve a link

Routing selects the full job identity even when visible prefixes collide.

![Behaviour — Resolve a link — Navigate the workspace](diagrams/sequence-resolve-a-link.png)

### Behaviour — Refresh sidebar

Loading and retry states stay inside the sidebar.

![Behaviour — Refresh sidebar — Navigate the workspace](diagrams/sequence-refresh-sidebar.png)

A single path signal follows initial load, internal links and popstate. Unknown paths render a public 404 with guarded destinations. Keep protected links out of the signed-out navigation. At 992 px the sidebar sits beside the workspace. Below it, the menu button toggles navigation, Escape returns focus and selecting a route closes the panel.

Render recent jobs from the same summary index as history. Compute both groups on each committed snapshot. Use full IDs to track rows and selected routes. In-flight loads are shared. A refresh replaces the snapshot atomically, with no duplicate rows or route changes. Retry operates on the index only.
