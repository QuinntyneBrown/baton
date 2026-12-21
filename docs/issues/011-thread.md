# 011 — Open a job by full ID

**Status:** Open · **Type:** Slice · **Journey:** J04 · **Effort:** 2 days

## Goal

People can refresh a thread and read its original instructions and settings.

## Requirements

- [L2-022](../specs/L2.md#l2-022-thread-identity-and-loading) — Thread identity and loading
- [L2-007](../specs/L2.md#l2-007-workspace-navigation) — Workspace navigation
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Open an owned fixture via history and a fresh deep link. Verify copyable ID, pending and retry states, prefix collisions, no stale content and no request for malformed IDs. Unknown and foreign jobs must look identical.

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

Depends on [010](010-history.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
