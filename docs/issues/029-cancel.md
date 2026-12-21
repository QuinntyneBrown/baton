# 029 — Confirm and reconcile cancellation

**Status:** Completed · **Type:** Slice · **Journey:** J12 · **Effort:** 3 days

## Goal

Users can stop unfinished work without overwriting an actual completion.

## Requirements

- [L2-028](../specs/L2.md#l2-028-cancellation-decision) — Cancellation decision
- [L2-029](../specs/L2.md#l2-029-cancellation-result) — Cancellation result
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Cancel a job](../detailed-designs/execution/cancel-job/README.md)

## Acceptance

Confirm names, running-work warning and known dependants. Test all dismissals and focus return. Send one POST /api/jobs/{id}/cancel, distinguish accepted request from final cancellation, retry failures and reconcile a 409 or competing event across all views.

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

Depends on [028](028-unsuccessful.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.30. Missing trigger failed first. npm test, production build, three targeted browser cases and isolated cancellation passed. Checked dismissals, focus, dependent warning, 202 pending, uncertain retry and 409 reconciliation. Restore prior wwwroot to roll back.
