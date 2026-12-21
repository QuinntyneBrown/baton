# 041 — Bound long-running thread work

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 3 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. N/A — Verification and release tooling only.
- [ ] 4. N/A — Verification and release tooling only.
- [ ] 5. N/A — Verification and release tooling only.
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [040](040-interaction-budgets.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
