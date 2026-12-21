# 030 — Edit an earlier request before sending again

**Status:** Open · **Type:** Slice · **Journey:** J11 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [029](029-cancel.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
