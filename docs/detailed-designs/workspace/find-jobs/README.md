# Find jobs

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

History lists jobs sent by the active client. A status filter narrows the list to a stage of execution. A search further narrows that subset without changing the overall counts.

## Description

- **`HistoryPage`** — presents rows and filter counts. Its entry point is `filter(text: string): void`.
- **`HistoryQuery`** — combines status and substring predicates. Its entry point is `select(index: JobIndex): Row[]`.
- **`JobIndex`** — maintains the current client summaries. Its entry point is `merge(row: JobSummary): void`.

The page at `/jobs` distinguishes loading, failure, first use and zero matches. Retry preserves the query. Check connection opens settings. A verified empty response offers New job. Fetch GET /api/jobs?limit=200 with the active Bearer header, following nextCursor via the cursor parameter until absent. Reject cyclic cursors. Sort by createdAt, use completedAt or startedAt for relative updates and show the node ID when no computer name is available. Clear the index on invalidation and reject stale pages.

The index replaces a row by full ID and computes counts from all authorized rows. Running, Queued and Blocked form In progress. The seven-job fixture yields three active, two succeeded, one failed and one cancelled. Rows include title, short ID, kind, computer or dash, update time and available reason.

The query uses cached lowercase titles and full IDs in newest-first order. Clearing search retains the filter. A keyed row list limits repaint work. The proposed benchmark measures 100 changes over 1,000 rows with a 200 ms limit at the 95th percentile.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-019` | `L1-007` | Show only the verified client’s jobs, newest first. |
| `L2-020` | `L1-007` | Intersect status selection with a case-insensitive substring search of title or full ID. |
| `L2-021` | `L1-007` | Distinguish an incomplete request from a verified empty history. |
| `L2-041` | `L1-015` | Measure client work separately from Tutti latency using the proposed benchmark below. |

## Diagrams

### System context

Tutti returns authorized job summaries. Baton presents the result to the baton user.

![System context — Find jobs](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Find jobs](diagrams/c4-container.png)

### Components

`HistoryPage` presents rows and filter counts. `HistoryQuery` combines status and substring predicates.

![Components — Find jobs](diagrams/c4-component.png)

### Class structure

`HistoryQuery` uses `JobIndex`, which maintains the current client summaries.

![Class structure — Find jobs](diagrams/class-structure.png)

### Behaviour — Load history

The first successful response distinguishes an empty account from a retrieval failure.

![Behaviour — Load history — Find jobs](diagrams/sequence-load-history.png)

### Behaviour — Filter and update

Full-list totals remain independent of the visible subset.

![Behaviour — Filter and update — Find jobs](diagrams/sequence-filter-and-update.png)

## Filter state

Keep the selected status and search query on the history view across list updates. Use the selected status total as the denominator. Left, Right, Home and End move focus and selection together.

## Interaction measurement

Warm a production Chromium tab with five pages of 200 jobs. Alternate narrow and broad searches and navigate from a populated workspace between New job and Connection. Use a second animation frame after the input to include rendering, check the resulting content, and take sorted sample 95 of 100. Search and counts must always use the complete collection even when only a prefix of matches is displayed.
