# 010 — Browse private job history

**Status:** Open · **Type:** Slice · **Journey:** J15 · **Effort:** 3 days

## Goal

People can distinguish loading, an empty history, a failed query and a populated list.

## Requirements

- [L2-019](../specs/L2.md#l2-019-history-and-totals) — History and totals
- [L2-021](../specs/L2.md#l2-021-history-availability) — History availability
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Verify GET /api/jobs paging and nextCursor with isolated fixtures. Index by full GUID newest first and show all required row fields and totals. Test seven reference jobs, empty and retry paths, Check connection, duplicate pages and two-client separation.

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

Depends on [009](009-navigation.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
