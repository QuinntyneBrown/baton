# Cancel a job

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

Cancellation asks Tutti to stop unfinished work. A dependent job waits for the target to succeed. The confirmation explains the possible loss of unpushed work and identifies known dependants before any request leaves Baton.

## Description

- **`CancelDialog`** — names the target and consequences. Its entry point is `confirm(): void`.
- **`CancelAction`** — serializes cancellation and refresh. Its entry point is `execute(): Outcome`.
- **`JobState`** — reconciles the authoritative result. Its entry point is `terminal(): boolean`.

The dialog opens only for Running, Queued or Blocked work. It derives known dependants from authorized summaries and names the computer when running. Escape, Close and Keep running return focus to the trigger before confirmation. A terminal update removes the action immediately.

Confirmation checks the latest state and sets a busy flag before transport. POST to /api/jobs/{id}/cancel without a body. Check the 202 jobId, status and cancelRequested. Refresh detail on 409 or uncertain delivery and leave the event stream active while pending. A response and a concurrent event update the same indexed job. A late acknowledgement cannot replace an observed terminal outcome. Conflicting outcomes trigger a fresh read. A timeout retains the last known status and offers retry after rechecking.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-028` | `L1-010` | Offer cancellation only for unfinished jobs. |
| `L2-029` | `L1-010` | Wait for Tutti to establish the actual outcome. |

## Diagrams

### System context

Tutti decides the final job state. Baton presents the result to the baton user.

![System context — Cancel a job](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Cancel a job](diagrams/c4-container.png)

### Components

`CancelDialog` names the target and consequences. `CancelAction` serializes cancellation and refresh.

![Components — Cancel a job](diagrams/c4-component.png)

### Class structure

`CancelAction` uses `JobState`, which reconciles the authoritative result.

![Class structure — Cancel a job](diagrams/class-structure.png)

### Behaviour — Review consequences

Dismissal leaves the target running without a service request.

![Behaviour — Review consequences — Cancel a job](diagrams/sequence-review-consequences.png)

### Behaviour — Resolve cancellation

The latest authoritative status controls the thread and both job lists.

![Behaviour — Resolve cancellation — Cancel a job](diagrams/sequence-resolve-cancellation.png)
