# 023 — Control priority and recovery attempts

**Status:** Open · **Type:** Slice · **Journey:** J18 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [021](021-title-kind.md), [015](015-live-events.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
