# Protect a session

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A session binds an address and token to a verified client. A session generation identifies one period of access. A response from an earlier generation cannot populate a later workspace.

## Description

- **`SessionGuard`** — gates private routes and protected actions. Its entry point is `enter(route: URL): Decision`.
- **`SessionStore`** — invalidates credentials and active requests. Its entry point is `invalidate(): void`.
- **`SessionRecord`** — stores the verified pair on this device. Its entry point is `matches(epoch: number): boolean`.

An origin-scoped IndexedDB record holds the verified pair and generation. A transaction checks the generation before replacement. Sign-out removes the pair and advances the generation. A broadcast carries invalidation only. Tabs recheck the record on page restoration and before private rendering after suspension. The guard hides stale views during verification.

The fetch adapter binds each request to the verified origin and generation. It rejects redirects and discards obsolete responses. Tutti enforces ownership for detail, events, output, dependency and cancellation requests. Denial and unknown jobs share one unavailable view. An active-token rejection clears private state and offers sign-in. Candidate checks use separate error handling.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-006` | `L1-002` | Signing out must work even when Tutti is unavailable. |
| `L2-035` | `L1-013` | Enforce the current Tutti identity across requests, navigation and cached content. |
| `L2-036` | `L1-013` | Keep the token on this device and transmit it only to the explicitly selected Tutti origin. |

## Diagrams

### System context

Tutti authorizes private access. Baton presents the result to the baton user.

![System context — Protect a session](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Protect a session](diagrams/c4-container.png)

### Components

`SessionGuard` gates private routes and protected actions. `SessionStore` invalidates credentials and active requests.

![Components — Protect a session](diagrams/c4-component.png)

### Class structure

`SessionStore` uses `SessionRecord`, which stores the verified pair on this device.

![Class structure — Protect a session](diagrams/class-structure.png)

### Behaviour — Restore protected access

The guard waits for a verified client before exposing the requested route.

![Behaviour — Restore protected access — Protect a session](diagrams/sequence-restore-protected-access.png)

### Behaviour — Sign out locally

Local cleanup closes every private view even during a network outage.

![Behaviour — Sign out locally — Protect a session](diagrams/sequence-sign-out-locally.png)

### Behaviour — Reject stale data

The response guard checks both ownership and generation before rendering.

![Behaviour — Reject stale data — Protect a session](diagrams/sequence-reject-stale-data.png)

### Workspace entry

Start behind a neutral status while reading IndexedDB. Without a pair, replace the URL with /connect. A manual check commits origin, token and client ID together only after a valid response. Keep the form locked for the 600 ms confirmation. On reload, require the same ID and current generation before mounting /new. A failed check keeps the workspace closed. A 401 or mismatched identity removes the pair. Network failures leave the saved record available for a later explicit restart. Never use history state for credentials.

### Forget this device

A native modal names the host and defaults focus to Stay signed in. Confirm once, advance the generation and remove the pair atomically. Broadcast the generation alone. Receiving tabs abort pending work and clear the private view before showing Connect. Do not send a logout request. Hide private content on pagehide and check the record on a persisted pageshow. A storage failure keeps cleanup available for retry.

## Isolation matrix

Exercise two independent browser contexts on the disposable node. Compare denied and missing detail, output, events, dependencies and cancellation without logging bodies. After sign-out navigate Back and examine browser storage for residual client markers.
