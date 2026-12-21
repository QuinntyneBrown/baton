# 005 — Recover from refused and delayed checks

**Status:** Completed · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Existing alerts, field errors and button styles.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [004](004-connect.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

2026-12-20, Chrome 0.1.4. The initial tests failed on missing countdown and stale private view. npm test, build and four browser tests now pass. Controlled errors cover a 42-second countdown, manual retry, unreachable host, 401 field errors and rejected restore. Live revocation of B locks the page on focus and Sign in again clears the record.

Original blocker, resolved by Tutti 158: Tutti ClientAuthentication returns 401 and 429 before WebOriginCheck adds CORS headers. Chrome cannot distinguish these from a network failure. A saved check offers sign-in without asserting revocation, retaining the pair until explicit removal. Verify readable 401 and exposed Retry-After from an allowed origin after Tutti support lands. Do not loosen origin checks or proxy tokens. Roll back to the prior static build if needed.

2026-12-20, Chrome with Baton 0.1.8. Before Tutti 158 the explicit revoked-banner assertion failed. It now passes with live client B. An isolated Tutti node verified readable 401, 429 and Retry-After in Chromium. The controlled Baton test verifies the exact 42-second retry boundary. npm test passed. At least one active token must still grant the web origin, otherwise browsers correctly block the request.
