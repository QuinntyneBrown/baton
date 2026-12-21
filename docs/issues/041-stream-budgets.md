# 041 — Bound long-running thread work

**Status:** Completed · **Type:** Slice · **Journey:** J08 · **Effort:** 3 days

## Goal

Readers can scroll back during a long run without lost events or leaked timers.

## Requirements

- [L2-042](../specs/L2.md#l2-042-sustained-streaming) — Sustained streaming
- [L2-030](../specs/L2.md#l2-030-stream-interruption-and-replay) — Stream interruption and replay
- [L2-024](../specs/L2.md#l2-024-live-events-and-clock) — Live events and clock

## Design

- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Recover a connection](../detailed-designs/execution/recover-connection/README.md)

## Acceptance

Measure 10,000 distinct 1 KiB events at 20 per second. Assert ordered count, p95 at most 500 ms, stable reading position and at most 500 rendered rows. After 50 thread switches and 20 drops verify one stream and no abandoned timers or clocks.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Reviewed the existing Job thread, event log and small buttons.
- [x] 4. N/A — The reference has nine events. Paging appears only above 250.
- [x] 5. N/A — Reuses existing buttons, groups and log styles.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [040](040-interaction-budgets.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Production 0.1.42, Ubuntu 24.04, Chromium 161, 4 vCPUs and 8 GiB. Red at 550 simultaneous rows. After paging, a test read stale rows before page two rendered. Waiting for the list offset fixed the read. A complete 20 Hz run of 10,000 distinct 1 KiB lines verified every line across 40 pages, 38 ms nearest-rank p95, stable scroll and at most 250 rows. After 50 switches and 20 drops one stream and one clock remained with no retry timers. All cleared on departure. npm test and build passed. Restore the prior index to roll back.
