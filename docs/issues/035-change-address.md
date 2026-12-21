# 035 — Move to another verified Tutti address

**Status:** Open · **Type:** Slice · **Journey:** J26 · **Effort:** 2 days

## Goal

Users can switch hosts while keeping working settings on failure.

## Requirements

- [L2-004](../specs/L2.md#l2-004-change-address) — Change address
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Update the connection](../detailed-designs/connection/update-connection/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Use a second trusted alias of the test instance. Test invalid origins, cancellation, explicit destination confirmation, timeout, different identity and retry. Switch only on the same ID and verify active views resume on the new origin without redirects.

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

Depends on [034](034-replace-token.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
