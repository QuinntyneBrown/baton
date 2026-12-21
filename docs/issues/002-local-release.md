# 002 — Make the Angular deployment repeatable

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Reviewed the existing Connection version display and Connect design.
- [x] 4. Updated all Connect mock states with the release footer.
- [x] 5. N/A — Reused the existing footer typography and tokens.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [001](001-coverage-harness.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

The L2-043.3 test failed before the version footer and passed with 0.1.0. A temporary host passed tools/local/smoke.mjs with its public certificate supplied explicitly. After clean npm ci, npm test and production build, Chrome passed npm --prefix frontend run test:deployed with normal trust at / and /connect. Verified deep links, asset contents, source exclusions and host restarts through 0.1.1 → 0.1.0 → 0.1.1. The Windows login shortcut matches the running executable and arguments. A full Windows sign-out was not performed.
