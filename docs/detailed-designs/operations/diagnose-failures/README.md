# Diagnose failures

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A diagnostic entry summarizes a client operation without storing its content. A maintainer compares the running version and operation timing to distinguish a rejected request from a network interruption.

## Description

- **`DiagnosticView`** — displays local diagnostic entries. Its entry point is `inspect(): void`.
- **`OperationRecorder`** — measures requests and recovery periods. Its entry point is `finish(result: Outcome): void`.
- **`DiagnosticEntry`** — stores approved metadata only. Its entry point is `fields(): Metadata`.

A build constant supplies the version on Connect, on Connection and in each entry. The pre-commit hook advances the patch in frontend/package.json and synchronizes VERSION and the lockfile. Angular imports the package version at compile time. The local host serves only the selected production artifact. Preserve the last working artifact until a trusted HTTPS smoke test passes. The request adapter records start time and elapsed duration separately. A local in-memory buffer receives timestamp, version, operation category, duration, outcome, available HTTP status and retry count. Recovery adds elapsed outage time and reconciled update count.

The recorder constructs entries from a fixed field list. It excludes raw exceptions, URLs, headers, bodies and user content. Inspection stays local to the client. Inspect the last 100 entries locally in the browser console using `performance.getEntriesByName("baton.operation").map(entry => entry.detail)`. No content or destinations are recorded. Session cleanup discards records.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-043` | `L1-016` | Make failures diagnosable with local, privacy-preserving information. |
| `L2-037` | `L1-013` | Treat service output, drafts, routes and speech transcripts as untrusted. |

## Diagrams

### System context

Tutti returns operation outcomes. Baton presents the result to the maintainer.

![System context — Diagnose failures](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Diagnose failures](diagrams/c4-container.png)

### Components

`DiagnosticView` displays local diagnostic entries. `OperationRecorder` measures requests and recovery periods.

![Components — Diagnose failures](diagrams/c4-component.png)

### Class structure

`OperationRecorder` uses `DiagnosticEntry`, which stores approved metadata only.

![Class structure — Diagnose failures](diagrams/class-structure.png)

### Behaviour — Record a failure

Only approved fields reach local inspection.

![Behaviour — Record a failure — Diagnose failures](diagrams/sequence-record-a-failure.png)

### Behaviour — Measure recovery

An outage ends after reconciliation completes.

![Behaviour — Measure recovery — Diagnose failures](diagrams/sequence-measure-recovery.png)

## macOS release rehearsal

On an existing Mac installation, publish hashed assets before replacing index.html by rename on the same volume. Preserve the active index in a separate directory. The gateway reads wwwroot on each request. Keep both sets of hashed files for in-flight requests and rollback. Check the local version, asset paths and stylesheet policy before publishing, verify the bytes returned by the trusted HTTPS origin, and restore the previous index on a mismatch. Rehearse rollback and restart the shared gateway only while no work is running. Repeat fresh browser checks after restart.
