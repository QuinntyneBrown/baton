# 023 — Control priority and recovery attempts

**Status:** Completed · **Type:** Slice · **Journey:** J18 · **Effort:** 2 days

## Goal

Users can limit runtime and understand reassignment after worker loss.

## Requirements

- [L2-014](../specs/L2.md#l2-014-scheduling-and-attempts) — Scheduling and attempts
- [L2-017](../specs/L2.md#l2-017-draft-validation) — Draft validation
- [L2-024](../specs/L2.md#l2-024-live-events-and-clock) — Live events and clock

## Design

- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)

## Acceptance

Test minute-to-second conversion, three priorities, attempts 1–5 and invalid fractions. Link both errors for blank title and zero minutes. Simulate loss and ordinary failure, verifying changed worker in the same job, no queued runtime and no repost.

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

Depends on [021](021-title-kind.md), [015](015-live-events.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.24. Missing minute input and queued clock failed first. npm test, production build, 28 browser cases and isolated worker passed. Verified linked errors, priorities, bounds, reassignment and terminal failure. Restore prior wwwroot to roll back.
