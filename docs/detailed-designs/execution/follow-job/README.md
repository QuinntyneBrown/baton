# Follow a job

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A thread combines the original request with an ordered execution log. An attempt is one run on a computer. Waiting for a computer or a prerequisite consumes no execution time.

## Description

- **`ThreadPage`** — renders request and progress. Its entry point is `open(id: Guid): void`.
- **`ThreadSession`** — coordinates the snapshot and live stream. Its entry point is `apply(event: JobEvent): void`.
- **`EventLog`** — keeps ordered events and a visible range. Its entry point is `append(event: JobEvent): void`.

The router validates the full GUID before loading the authorized snapshot. GET /api/jobs/{id} returns jobId, client, draft, status and execution metadata. Match the ID and client before binding draft fields. Treat 403, 404 and mismatches identically. A route change clears the old view and aborts its requests. The header exposes the copyable ID, title and status. The immutable request shows prompt, kind, ref, repository, capabilities, limit and priority. Loading failure offers retry and history.

Queued work shows the reported shortage. Blocked work links accessible prerequisites and shows each computer and status. A failed or cancelled prerequisite prevents execution. Running work uses a one-second clock derived from the attempt start. The percentage rounds to the nearest integer and caps at 100. At 252 seconds of 2,700 the indicator reads 9 percent and exposes both durations.

An authenticated fetch reads server-sent events from `GET /api/jobs/{id}/events`. A streaming decoder buffers incomplete frames. Validated events enter the log in source order. Invalid frames trigger recovery from the last good position. Angular text bindings keep remote markup inert. Completion freezes the clock and releases the connection.

The log retains all entries and renders at most 500 rows around the current scroll anchor. Tests deliver 10,000 events at 20 per second with a proposed 500 ms receipt-to-paint limit at the 95th percentile. After 50 route changes and 20 disconnects only the active stream survives.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-022` | `L1-008` | Load one job by full ID and keep its immutable request separate from new drafts. |
| `L2-023` | `L1-008` | Explain what prevents a job from starting. |
| `L2-024` | `L1-008` | Follow the selected active job via GET /api/jobs/{id}/events using server-sent events. |
| `L2-037` | `L1-013` | Treat service output, drafts, routes and speech transcripts as untrusted. |
| `L2-042` | `L1-015` | Limit retained work as threads change and events accumulate. |

## Diagrams

### System context

Tutti streams job events and execution state. Baton presents the result to the baton user.

![System context — Follow a job](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Follow a job](diagrams/c4-container.png)

### Components

`ThreadPage` renders request and progress. `ThreadSession` coordinates the snapshot and live stream.

![Components — Follow a job](diagrams/c4-component.png)

### Class structure

`ThreadSession` uses `EventLog`, which keeps ordered events and a visible range.

![Class structure — Follow a job](diagrams/class-structure.png)

### Behaviour — Open a thread

The requested identity determines which snapshot can enter the view.

![Behaviour — Open a thread — Follow a job](diagrams/sequence-open-a-thread.png)

### Behaviour — Track execution

The log updates independently of the one-second running clock.

![Behaviour — Track execution — Follow a job](diagrams/sequence-track-execution.png)

## Snapshot handoff

After verifying ownership, subscribe with the same session and route abort signal. Tutti sends its current state on subscription. Use stream IDs to reject repeats and refresh authoritative timing on transitions. Clock calculations use the current attempt start. Cancel the reader after terminal status or route teardown.

## Waiting for prerequisites

Resolve dependsOn against authorized summaries. Keep unknown IDs unavailable. Detect dependency-failed from the final reason as well as failed and cancelled indexed prerequisites. Prefer the waiting message from a status event and preserve the event log across transitions.

## Long threads

Append to a per-thread array and signal its length. Render up to 250 records from the current offset. The page stays put as the count grows. Earlier, Newer and Latest controls let readers move explicitly without scrolling past thousands of records. Clear the offset and records together on replay reset or thread change. Count active timers and open streams at the browser boundary after actual route switches. Measure the first painted count covering each arrival and walk every page to verify its contents.
