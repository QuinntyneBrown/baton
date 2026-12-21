# 010 — Browse private job history

**Status:** Completed · **Type:** Slice · **Journey:** J15 · **Effort:** 3 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Reuse the existing design system styles and tokens.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [009](009-navigation.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

2026-12-20, Chrome 0.1.11. Missing All jobs link failed first. Overlapping cursor pages yielded seven distinct rows with correct totals. Controlled errors and empty retry passed. Both live disposable identities opened independent empty histories. Tutti ClientJobsTests confirmed paging and isolation with populated fixtures. All 11 Chrome cases, build and npm test passed. Restore prior wwwroot to roll back.
