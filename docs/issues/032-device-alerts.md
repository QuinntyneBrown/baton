# 032 — Opt into background completion alerts

**Status:** Open · **Type:** Slice · **Journey:** J27 · **Effort:** 2 days

## Goal

People can receive private completion notices while Baton is open in the background.

## Requirements

- [L2-034](../specs/L2.md#l2-034-device-notifications) — Device notifications
- [L2-003](../specs/L2.md#l2-003-connection-status) — Connection status
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Update the connection](../detailed-designs/connection/update-connection/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Wire banner and switch to explicit permission. Test unsupported, denied, disabled, granted, foreground and background states. Verify one notification per terminal transition, no private body, and a session-checked click target after identity change.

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

Depends on [031](031-toasts.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
