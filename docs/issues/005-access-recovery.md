# 005 — Recover from refused and delayed checks

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days

## Goal

People can correct credentials or wait out rate limits without losing control of retries.

## Requirements

- [L2-002](../specs/L2.md#l2-002-authentication-outcomes) — Authentication outcomes
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Exercise rejection, unreachable server and Retry-After 42 with a controlled clock. Verify second 41, zero, manual retry and no saved failed pair. Revoke a disposable token mid-session and verify private activity stops and Sign in again works.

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
