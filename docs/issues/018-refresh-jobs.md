# 018 — Keep other jobs current

**Status:** Completed · **Type:** Slice · **Journey:** J23 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Reuse the existing design system styles and tokens.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [012](012-sidebar.md), [017](017-replay.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.19. Poll count failed before implementation. Tutti ClientRoutes permits only per-job streams. npm test, production build, 22 browser cases and isolated worker passed. Verified concurrent changes, stale active response and stopped polling after sign-out. Roll back with prior wwwroot.
