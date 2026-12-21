# 016 — Read and copy a completed result

**Status:** Completed · **Type:** Slice · **Journey:** J05 · **Effort:** 2 days

## Goal

Users can inspect the full text, summary and timing of completed work.

## Requirements

- [L2-025](../specs/L2.md#l2-025-successful-results) — Successful results
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Complete a real text job and reopen it after refresh. Check preserved lines, computer, duration and finish time. Copy each value separately and test denied clipboard access and inert markup.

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

Chrome 0.1.17. Missing text result failed first. npm test, production build, 20 browser cases and text output after isolated Tutti reload passed. Verified line breaks, denied clipboard access and inert markup. Restore prior wwwroot to roll back.
