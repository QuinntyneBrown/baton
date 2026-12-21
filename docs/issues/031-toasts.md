# 031 — Act on other jobs from notifications

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 2 days

## Goal

Users can jump to another job or reuse a failure without losing typing focus.

## Requirements

- [L2-032](../specs/L2.md#l2-032-job-update-alerts) — Job update alerts
- [L2-033](../specs/L2.md#l2-033-toast-lifetime) — Toast lifetime
- [L2-027](../specs/L2.md#l2-027-send-again) — Send again
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Drive all four alert categories and View, View output and Send again. Stack three, dismiss individually, pause eight-second timers during hover or focus and keep failures until acted on. Suppress current foreground thread and replay duplicates.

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

Depends on [030](030-send-again.md), [018](018-refresh-jobs.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
