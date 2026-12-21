# Configure a job

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A draft collects the instructions and execution settings for one job. A prerequisite is a job that has to succeed first. A deduplication key lets Tutti return existing unfinished work of the same kind.

## Description

- **`JobOptions`** — binds quick controls and expanded fields. Its entry point is `edit(change: Option): void`.
- **`DraftMapper`** — builds the Tutti submission payload. Its entry point is `map(draft: JobDraft): Payload`.
- **`JobDraft`** — holds the current execution choices. Its entry point is `title(): string`.

One draft drives both views. A missing override derives the title from the first line. An explicit empty string stays invalid. Implement, Spec, Design, Test, Review and Custom serialize in lowercase. Clearing the repository removes the ref and disables branch pushing. With a repository, `pushBranch` is boolean. A set removes duplicate capabilities and requires all selected capabilities.

The mapper multiplies whole minutes from 1 through 240 by 60 for `timeLimitSeconds`. It copies low, normal or high priority and 1–5 total attempts into the request. Tutti controls reassignment after computer loss. A failed attempt reported as terminal ends the job.

The follow-up builder includes the active thread ID for Running, Queued or Blocked work. Set union precedes the 32-ID limit. A terminal thread contributes no implicit ID. The mapper drops stale schema data for text output. JSON output requires a parseable schema. The mapper omits an unset key and preserves a supplied key exactly.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-012` | `L1-005` | Keep quick controls and expanded Options synchronized. |
| `L2-013` | `L1-005` | Allow a repository and ref or work without a repository, with required capabilities. |
| `L2-014` | `L1-005` | Configure priority, running time and recovery after computer loss. |
| `L2-015` | `L1-005` | Use full IDs of the current client’s prerequisite jobs. |
| `L2-016` | `L1-005` | Support Text and JSON with schema and an optional deduplication key. |

## Diagrams

### System context

Tutti schedules work and resolves matching keys. Baton presents the result to the baton user.

![System context — Configure a job](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Configure a job](diagrams/c4-container.png)

### Components

`JobOptions` binds quick controls and expanded fields. `DraftMapper` builds the Tutti submission payload.

![Components — Configure a job](diagrams/c4-component.png)

### Class structure

`DraftMapper` uses `JobDraft`, which holds the current execution choices.

![Class structure — Configure a job](diagrams/class-structure.png)

### Behaviour — Map execution settings

The mapper reads one consistent snapshot of the compact and expanded settings.

![Behaviour — Map execution settings — Configure a job](diagrams/sequence-map-execution-settings.png)

### Behaviour — Resolve prerequisites

The draft counts the active job once when building a follow-up.

![Behaviour — Resolve prerequisites — Configure a job](diagrams/sequence-resolve-prerequisites.png)

### Behaviour — Select output and key

The submission flow delegates duplicate detection to Tutti.

![Behaviour — Select output and key — Configure a job](diagrams/sequence-select-output-and-key.png)

## Editing kind and title

Use six pressed-state buttons in Options and a native compact select. Store both in the same draft. Keep the title editable beyond 200 characters with an inline correction and a live length hint.

## Repository input

Tutti ClientRoutes has no repository picker API. Accept HTTPS, SSH and git@ URLs directly. Keep branch push off by default. Omit an empty ref. Add lowercase capability names on Enter or Add and show removable tags. Include pending valid text on submission.

## Scheduling validation

Keep numeric input as draft text so an empty or fractional value stays editable. Check all limits together and link the summary to invalid controls. Compute elapsed time only for an executing or completed attempt. A reassignment refreshes execution metadata without another submission.

## Prerequisite selection

Normalize full IDs to lowercase before set union. Check manual entries against the current authenticated index. The active thread ID comes from the verified detail, independently of list refresh. Recompute the union when the thread finishes and omit empty dependencies.
