# 018 — Keep other jobs current

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 2 days

## Goal

History and sidebar stay current while another thread is open.

## Requirements

- [L2-019](../specs/L2.md#l2-019-history-and-totals) — History and totals
- [L2-008](../specs/L2.md#l2-008-sidebar-states) — Sidebar states
- [L2-032](../specs/L2.md#l2-032-job-update-alerts) — Job update alerts
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)

## Acceptance

Confirm client-scoped update support. Use bounded list refresh if needed and reconcile with detail by ID without regressing terminal states. Verify concurrent jobs, one count change, no polling after sign-out and no dependence on owner-only APIs.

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

Depends on [012](012-sidebar.md), [017](017-replay.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
