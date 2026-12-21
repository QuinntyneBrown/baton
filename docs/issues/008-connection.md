# 008 — Inspect the current connection

**Status:** Open · **Type:** Slice · **Journey:** J24 · **Effort:** 2 days

## Goal

Users can see their identity and check Tutti without changing settings.

## Requirements

- [L2-003](../specs/L2.md#l2-003-connection-status) — Connection status
- [L2-043](../specs/L2.md#l2-043-operational-diagnostics) — Operational diagnostics

## Design

- [Update the connection](../detailed-designs/connection/update-connection/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Show full ID, host, mask, check time and build version. Wire sign-out and reserve notification activation for its slice. Verify one check while pending, outage retention, recovery and consistent status on every open view.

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

Depends on [005](005-access-recovery.md), [006](006-sign-out.md), [007](007-themes.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
