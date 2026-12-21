# 030 — Edit an earlier request before sending again

**Status:** Completed · **Type:** Slice · **Journey:** J11 · **Effort:** 2 days

## Goal

Users can reuse failed or cancelled work while retaining the original history.

## Requirements

- [L2-027](../specs/L2.md#l2-027-send-again) — Send again
- [L2-016](../specs/L2.md#l2-016-output-and-deduplication) — Output and deduplication
- [L2-018](../specs/L2.md#l2-018-submission-lifecycle) — Submission lifecycle

## Design

- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)

## Acceptance

Hydrate an editable draft with all supported options without issuing a request. Edit, validate and submit through normal deduplication. Compare original details and events before and after and expose the same action to failure alerts.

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

Depends on [029](029-cancel.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.31. Missing Send again failed first. npm test, production build and three reuse and outcome browser tests passed. Compared original history, complete settings, validated edits and explicit submission. Restore prior wwwroot to roll back.
