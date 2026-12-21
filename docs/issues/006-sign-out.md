# 006 — Forget this device even offline

**Status:** Open · **Type:** Slice · **Journey:** J20 · **Effort:** 2 days

## Goal

A user can leave a shared device while work continues remotely.

## Requirements

- [L2-006](../specs/L2.md#l2-006-local-sign-out) — Local sign-out
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Confirm host and consequences, test Stay signed in, busy and signed-out states. Clear storage and private views across tabs, Back and delayed requests. Establish teardown hooks and retest with a running job and dictation when available.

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

Depends on [004](004-connect.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
