# Recover a connection

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A lost event stream interrupts live updates. A failed identity check also prevents new submissions. A replay cursor marks the last event that Baton applied to one job.

## Description

- **`RecoveryBanner`** — presents retries and service state. Its entry point is `check(): void`.
- **`RecoveryLoop`** — schedules one retry for the active view. Its entry point is `resume(cursor: Cursor): void`.
- **`ReplayWindow`** — tracks accepted events for a job. Its entry point is `accept(event: JobEvent): boolean`.

A disconnect keeps the log visible. The loop owns one abort handle and one timer per active thread. Retry delays advance through 1, 2, 5 and 10 seconds and remain at 10 seconds. A route or session change invalidates pending work. Successful replay resets the delay.

The replay window advances only after applying a validated event. The session and job scope qualify each event identity. Repeated identities contribute no alerts or counts. Tutti accepts Last-Event-ID with ledger time, line count and waiting code separated by hyphens. An expired cursor produces reset followed by a fresh stream. Keep the existing log until a valid replacement arrives. Check the final status against the authorized job snapshot.

A failed network check pauses Send and Enter while preserving local editing. An active-token rejection instead locks the workspace. After a successful check the loop reconciles job changes, publishes the count for five seconds and restores explicit submission. Recovery never posts a draft.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-030` | `L1-011` | Recover a dropped stream independently of service authentication. |
| `L2-031` | `L1-011` | Pause submissions during a confirmed outage without creating an outbox. |
| `L2-042` | `L1-015` | Limit retained work as threads change and events accumulate. |

## Diagrams

### System context

Tutti replays missed work and verifies reachability. Baton presents the result to the baton user.

![System context — Recover a connection](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Recover a connection](diagrams/c4-container.png)

### Components

`RecoveryBanner` presents retries and service state. `RecoveryLoop` schedules one retry for the active view.

![Components — Recover a connection](diagrams/c4-component.png)

### Class structure

`RecoveryLoop` uses `ReplayWindow`, which tracks accepted events for a job.

![Class structure — Recover a connection](diagrams/class-structure.png)

### Behaviour — Replay events

The resume point excludes updates already applied to the thread.

![Behaviour — Replay events — Recover a connection](diagrams/sequence-replay-events.png)

### Behaviour — Recover service

Only a successful identity check and reconciliation restore sending.

![Behaviour — Recover service — Recover a connection](diagrams/sequence-recover-service.png)

## Confirmed outages

Verify identity after browser connectivity changes or a failed list transport. A failed stream alone leaves submission enabled. While unreachable, retain the current draft and prior summaries. Compare the refreshed job IDs, statuses and attempts after a successful check. Display the number changed for five seconds.

## Offline transport

A browser can report offline while keeping an idle event socket open. Abort only the current read on the offline event, preserving the thread, draft, event IDs and last accepted cursor for the ordinary retry loop. Remove the listener when the request ends.
