# 002 — Make the Angular deployment repeatable

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

A developer can install, update and roll back Baton at https://baton.local without disturbing Tutti.

## Requirements

- [L2-001](../specs/L2.md#l2-001-connection-form) — Connection form
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries
- [L2-043](../specs/L2.md#l2-043-operational-diagnostics) — Operational diagnostics

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Build on the existing preview. From clean dependencies provision loopback DNS, trusted TLS and a versioned static build with SPA fallback. Check direct loads, assets, restart after login and previous-build restore. Ensure no secrets or source files are served.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. N/A — Static hosting only.
- [ ] 4. N/A — Static hosting only.
- [ ] 5. N/A — Static hosting only.
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [001](001-coverage-harness.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
