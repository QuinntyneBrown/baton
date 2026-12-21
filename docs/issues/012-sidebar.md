# 012 — Group recent jobs by status

**Status:** Open · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days

## Goal

Users can return to the right job without losing a draft to a sidebar retry.

## Requirements

- [L2-008](../specs/L2.md#l2-008-sidebar-states) — Sidebar states
- [L2-007](../specs/L2.md#l2-007-workspace-navigation) — Workspace navigation
- [L2-019](../specs/L2.md#l2-019-history-and-totals) — History and totals

## Design

- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)

## Acceptance

Use the shared job index. Verify grouped ordering, relative times, selection, pending, empty and retry states. Refresh a terminal transition twice and check one move without navigation. Repeat after live events land.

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

Depends on [011](011-thread.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
