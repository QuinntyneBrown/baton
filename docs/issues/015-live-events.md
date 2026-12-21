# 015 — Follow an authenticated job stream

**Status:** Completed · **Type:** Slice · **Journey:** J04 · **Effort:** 3 days

## Goal

The active thread shows ordered events and a running clock through completion.

## Requirements

- [L2-024](../specs/L2.md#l2-024-live-events-and-clock) — Live events and clock
- [L2-022](../specs/L2.md#l2-022-thread-identity-and-loading) — Thread identity and loading
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Use header-authenticated fetch with Accept text/event-stream on GET /api/jobs/{id}/events. Establish snapshot handoff, handle split frames and malformed data, show worker and attempts, test 4:12 of 45 minutes and capped usage. Freeze and release on terminal state or departure.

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

Depends on [014](014-submit.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.16. Failed on absent elapsed time before implementation. npm test including byte-split decoding, production build, 19 browser cases and a real authenticated Tutti stream with simulated agent passed. Verified terminal move, time cap and log. Replay follows in 017. Roll back with prior wwwroot.
