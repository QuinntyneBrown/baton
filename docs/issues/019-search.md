# 019 — Search and filter history

**Status:** Completed · **Type:** Slice · **Journey:** J15 · **Effort:** 2 days

## Goal

People can find earlier work by title or full ID within a selected status.

## Requirements

- [L2-020](../specs/L2.md#l2-020-search-and-filtering) — Search and filtering
- [L2-041](../specs/L2.md#l2-041-interaction-budgets) — Interaction budgets

## Design

- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)

## Acceptance

Intersect status with case-insensitive substring matches across pages. Use the seven-job example to verify Failed totals, A81C and reconnection in progress, live changes, and Clear search restoring the subset after zero matches. Check the same flow with real client history.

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

Depends on [018](018-refresh-jobs.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle).

Chrome 0.1.20. Missing Failed tab failed first. npm test, production build, 23 browser cases and isolated job search passed. Covered full case-insensitive IDs, title, paged subsets, live changes and empty results. Large catalog measurement follows in 040. Restore prior wwwroot to roll back.
