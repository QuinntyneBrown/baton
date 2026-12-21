# 003 — Verify two isolated Tutti clients in a browser

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

A first-time user can check a token against https://tutti.local from the deployed page.

## Requirements

- [L2-001](../specs/L2.md#l2-001-connection-form) — Connection form
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Provision two disposable tokens with the exact allowed web origin and an isolated worker. Prove preflight and Bearer GET /api/client return the expected distinct identities. Verify disallowed origin, no cookie dependency, no redirects, masked input, invalid origins and repeated checks. Document safe fixture setup and cleanup.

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

Depends on [002](002-local-release.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
