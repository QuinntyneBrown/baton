# 017 — Resume interrupted event streams

**Status:** Completed · **Type:** Slice · **Journey:** J08 · **Effort:** 3 days

## Goal

Users can read missed events once after a connection breaks.

## Requirements

- [L2-030](../specs/L2.md#l2-030-stream-interruption-and-replay) — Stream interruption and replay
- [L2-042](../specs/L2.md#l2-042-sustained-streaming) — Sustained streaming
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Recover a connection](../detailed-designs/execution/recover-connection/README.md)

## Acceptance

Interrupt a real stream, resume with Tutti’s supported cursor and reconcile reset or expired positions. Test one duplicate plus two missed events, terminal during outage, backoff at 1/2/5/10 seconds, reset on success and cleanup on navigation or sign-out.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Reuse the existing design system styles and tokens.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [015](015-live-events.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.18. Missing reconnect state failed first. npm test, production build and 21 browser cases passed including delay sequence, deduplication, reset and departure. Destroyed the isolated gateway stream after Working and observed Last-Event-ID, one Working and terminal done. Roll back with prior wwwroot.
