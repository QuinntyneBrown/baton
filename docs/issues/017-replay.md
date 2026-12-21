# 017 — Resume interrupted event streams

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 3 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [015](015-live-events.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
