# Submit a job

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

Submission turns an editable request into a Tutti job. A pending submission represents one deliberate send. Losing the response leaves acceptance uncertain because Tutti can already have the job.

## Description

- **`SendControl`** — unifies Enter and button activation. Its entry point is `activate(): void`.
- **`Submission`** — validates and posts one snapshot. Its entry point is `submit(draft: JobDraft): Outcome`.
- **`DraftSnapshot`** — retains submitted values for recovery. Its entry point is `errors(): FieldError[]`.

A synchronous pending flag excludes concurrent activations. The offline check precedes the request. The validator rejects blank text, titles outside 1–200 characters and prompts outside 1–65,536 characters. It checks minute and attempt bounds, integral values, schema and dependency count without truncation. A linked error summary opens Options and points to each invalid control.

A valid snapshot reaches `POST /api/jobs` through the authenticated adapter. The pending state paints within the proposed 150 ms budget at the 95th percentile. A returned ID selects one row and one thread. A newer known status takes precedence over initial Queued. Only the matching submitted revision clears. Validation errors preserve field values. An uncertain outcome offers history review before any deliberate resend.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-017` | `L1-006` | Validate the full draft before posting and preserve it on error. |
| `L2-018` | `L1-006` | Send each deliberate request directly to Tutti. |
| `L2-041` | `L1-015` | Measure client work separately from Tutti latency using the proposed benchmark below. |

## Diagrams

### System context

Tutti accepts a job or returns an existing one. Baton presents the result to the baton user.

![System context — Submit a job](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Submit a job](diagrams/c4-container.png)

### Components

`SendControl` unifies Enter and button activation. `Submission` validates and posts one snapshot.

![Components — Submit a job](diagrams/c4-component.png)

### Class structure

`Submission` uses `DraftSnapshot`, which retains submitted values for recovery.

![Class structure — Submit a job](diagrams/class-structure.png)

### Behaviour — Validate input

Collecting errors together preserves the entire draft for correction.

![Behaviour — Validate input — Submit a job](diagrams/sequence-validate-input.png)

### Behaviour — Handle acceptance

A lost response leaves the draft available without an automatic retry.

![Behaviour — Handle acceptance — Submit a job](diagrams/sequence-handle-acceptance.png)

## Submission ownership

The authenticated workspace owns one draft. Take an immutable snapshot at activation and lock only submission until completion. Compare revisions before clearing. Validate the accepted identifier before routing. A failed transport leaves a link to history and never triggers a replay. Invalidate outstanding actions on session teardown.

## Unfinished matches

Omit an empty key and retain exact nonblank text through 128 characters. Trust the returned jobId and deduplicated flag. Show a reuse notice even if the same thread is already active. Avoid inferring matches locally because Tutti also deduplicates equivalent unkeyed drafts.
