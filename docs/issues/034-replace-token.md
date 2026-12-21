# 034 — Switch clients without leaking previous work

**Status:** Completed · **Type:** Slice · **Journey:** J25 · **Effort:** 2 days

## Goal

A replacement only takes effect once Tutti accepts it.

## Requirements

- [L2-005](../specs/L2.md#l2-005-replace-token) — Replace token
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Update the connection](../detailed-designs/connection/update-connection/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Test length feedback for 36 versus 43, masking, cancel, double confirm, rejection and successful A-to-B switch. Verify old drafts, streams, timers, microphone, notifications and delayed responses cannot repopulate either tab.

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

Depends on [032](032-device-alerts.md), [033](033-dictation.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.35. Missing Replace token failed first. npm test, production build and four settings and sign-out cases passed. Covered length, cancel, masking, single pending request, rejection, second-tab lock and cleared drafts. Restore prior wwwroot to roll back.
