# 036 — Verify isolation across all private surfaces

**Status:** Completed · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days

## Goal

A second client cannot access another user’s work or restore it from stale state.

## Requirements

- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Run two browser contexts and tabs with distinct real clients. Compare foreign and missing detail, events, output, dependency and cancellation. Test revocation, Back and delayed updates, hostile strings and marker absence in storage after logout, URLs, logs and notices.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — Verification and release tooling only.
- [x] 4. N/A — Verification and release tooling only.
- [x] 5. N/A — Verification and release tooling only.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [019](019-search.md), [035](035-change-address.md), [029](029-cancel.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.37. Raw dependency failure failed first. npm test, production build, all 46 browser cases and two-client worker passed. Foreign and missing detail, stream, output, cancel and dependency matched. Verified private marker cleanup, Back, delayed checks and live revocation. Restore prior wwwroot to roll back.
