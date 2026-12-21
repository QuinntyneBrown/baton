# 028 — Explain failure and cancellation

**Status:** Completed · **Type:** Slice · **Journey:** J10 · **Effort:** 2 days

## Goal

People can see what happened on the last attempt and keep writing.

## Requirements

- [L2-026](../specs/L2.md#l2-026-failure-and-cancellation-results) — Failure and cancellation results
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy
- [L2-025](../specs/L2.md#l2-025-successful-results) — Successful results

## Design

- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Open a second-attempt failure and a cancelled fixture. Check loss history, safe reason, copyable summary, push outcome, actor and timestamp as supplied. Remove cancellation and retain the independent composer.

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

Depends on [027](027-waiting.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.29. Missing attempt total failed first. npm test, production build and four targeted outcome, refresh and failure cases passed. Checked inert reason, copyable summary, ledger history, actor and push details. Restore prior wwwroot to roll back.
