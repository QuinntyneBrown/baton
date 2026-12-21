# Receive job updates

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A toast is a temporary message about another job. A device notification reports completion outside the visible tab while Baton remains open. Both channels use the active client’s authorized updates.

## Description

- **`NoticeStack`** — shows actionable messages. Its entry point is `dismiss(id: string): void`.
- **`NoticeRouter`** — selects the delivery channel. Its entry point is `route(change: Change): void`.
- **`Notice`** — tracks one transition and its lifetime. Its entry point is `pause(): void`.

The router compares fresh job summaries with the last accepted states. The initial snapshot seeds the comparison without historical alerts. Tutti ClientRoutes exposes per-job streams only. Refresh the authenticated list every 15 seconds with at most one request chain per session. Merge by full ID and retain confirmed terminal states over stale active rows. Compare status and attempt within a session for transition identity. A session-scoped record suppresses replay. Foreground alerts skip the open thread. Start, busy, success and failure messages include available computer, reason or duration. View opens the job. View output targets its result. Send again opens a failure draft.

Each toast owns its timer. Hover or focus suspends the remaining eight-second interval until both clear. Failure persists until dismissal or action. Independent close buttons preserve the current editing focus.

The information banner and settings switch share a browser permission adapter. The adapter requests access only after activation. Device opt-in and current permission both gate delivery. A hidden page sends one alert for success, failure or cancellation. The message excludes prompts and output. Opening it passes through the route guard.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-032` | `L1-012` | Route foreground alerts to the affected job. |
| `L2-033` | `L1-012` | Keep concurrent notices independently actionable. |
| `L2-034` | `L1-012` | Allow opt-in background completion notifications per device. |
| `L2-037` | `L1-013` | Treat service output, drafts, routes and speech transcripts as untrusted. |

## Diagrams

### System context

Tutti supplies changes for authorized jobs. Baton presents the result to the baton user.

![System context — Receive job updates](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Receive job updates](diagrams/c4-container.png)

### Components

`NoticeStack` shows actionable messages. `NoticeRouter` selects the delivery channel.

![Components — Receive job updates](diagrams/c4-component.png)

### Class structure

`NoticeRouter` uses `Notice`, which tracks one transition and its lifetime.

![Class structure — Receive job updates](diagrams/class-structure.png)

### Behaviour — Choose an alert

A transition reaches at most one channel in the current workspace.

![Behaviour — Choose an alert — Receive job updates](diagrams/sequence-choose-an-alert.png)

### Behaviour — Manage lifetime

Each timer pauses independently while a person examines the message.

![Behaviour — Manage lifetime — Receive job updates](diagrams/sequence-manage-lifetime.png)

### Behaviour — Enable device alerts

A denied permission keeps in-app updates available.

![Behaviour — Enable device alerts — Receive job updates](diagrams/sequence-enable-device-alerts.png)

## Foreground routing

Compare each full-ID summary to its prior snapshot and suppress unchanged or already handled transitions. A notice owns a remaining millisecond budget and a pair of hover and focus flags. Revalidate ownership and failure state before loading a draft from an alert.

## Device permission and privacy

Persist a boolean device preference independently of credentials. Check browser permission before delivery. Only send terminal status with an opaque job ID tag. On click compare the captured session generation with storage and the active binding. Close outstanding notifications at sign-out.
