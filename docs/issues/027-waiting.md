# 027 — Explain queued and blocked work

**Status:** Open · **Type:** Slice · **Journey:** J16 · **Effort:** 2 days

## Goal

Users can identify the reason for a delay and inspect each permitted prerequisite.

## Requirements

- [L2-023](../specs/L2.md#l2-023-waiting-states) — Waiting states
- [L2-015](../specs/L2.md#l2-015-dependencies-and-follow-ups) — Dependencies and follow-ups

## Design

- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)

## Acceptance

Exercise busy worker and blocked fixtures. Show linked titles, short IDs, computer and status, explain failed or cancelled dependencies, then verify an unblocked job starts without losing earlier events or counting queue time.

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

Depends on [026](026-dependencies.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
