# Review an outcome

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

An outcome records how a job ended. Text output preserves line breaks. Structured output contains JSON data. A new draft lets a person revise failed or cancelled work while keeping the original event history intact.

## Description

- **`OutcomePanel`** — displays final details and copy actions. Its entry point is `copy(field: Field): void`.
- **`OutcomeReader`** — decodes the authorized result. Its entry point is `read(job: Job): Outcome`.
- **`Outcome`** — keeps the result separate from its request. Its entry point is `toDraft(): JobDraft`.

The panel shows computer, duration and finish time for success. The reader validates JSON before formatting it and displays schema success only when Tutti confirms it. Parse errors preserve the available summary and log. Text bindings prevent execution of output markup. The clipboard action copies the selected field alone. Denied access reveals manual selection guidance.

Failed work exposes attempt counts, failure reason, summary and known push outcome. Cancelled work shows the reported actor, time and push outcome. Both retain the log and replace cancellation controls with Send again. A failure toast uses the same operation. The reader copies the original prompt and options into a fresh draft for normal validation and deduplication.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-025` | `L1-009` | Present text and JSON according to the returned output type. |
| `L2-026` | `L1-009` | Describe the final outcome using Tutti’s reported facts. |
| `L2-027` | `L1-009` | Let users review failed or cancelled requests before resubmission. |
| `L2-037` | `L1-013` | Treat service output, drafts, routes and speech transcripts as untrusted. |

## Diagrams

### System context

Tutti provides the result and original request. Baton presents the result to the baton user.

![System context — Review an outcome](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Review an outcome](diagrams/c4-container.png)

### Components

`OutcomePanel` displays final details and copy actions. `OutcomeReader` decodes the authorized result.

![Components — Review an outcome](diagrams/c4-component.png)

### Class structure

`OutcomeReader` uses `Outcome`, which keeps the result separate from its request.

![Class structure — Review an outcome](diagrams/class-structure.png)

### Behaviour — Inspect a result

The reader preserves reported facts even when structured output fails to parse.

![Behaviour — Inspect a result — Review an outcome](diagrams/sequence-inspect-a-result.png)

### Behaviour — Copy a field

Clipboard failure leaves the selected content available.

![Behaviour — Copy a field — Review an outcome](diagrams/sequence-copy-a-field.png)

### Behaviour — Reuse a request

Send again stages an independent draft for review.

![Behaviour — Reuse a request — Review an outcome](diagrams/sequence-reuse-a-request.png)

## Completed text jobs

Read result.summary and result.output independently from the terminal snapshot or stream. Use preformatted text and native clipboard writes. Calculate duration from completedAt and startedAt. Retain the original string even if copying is denied.

## Structured results

Tutti JobWorker fails schema mismatches. Treat a successful job with a JSON schema and an output value without output errors as confirmation. Preserve the summary on absent output or contradictory shape. The output is a JSON value already decoded by the HTTP client. Format it once for both display and copying.

## Terminal history

Use the authenticated JSON events response for reopened terminal jobs. Match each ledger entry to the current ID and display only its type, timestamp, node and reason. A failed job counts consumed attempts. Prefer the reported cancelling client over a generic actor. Do not infer a successful push from a request.

## Send again

Copy the accepted draft into local editor signals. Clone arrays and serialize any schema as editable text. Keep the original request and ledger unchanged. Both thread and alert use the same draft loader. Do not use the owner retry endpoint.
