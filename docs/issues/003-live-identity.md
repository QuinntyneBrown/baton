# 003 — Verify two isolated Tutti clients in a browser

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Existing masked field and button styles cover these checks.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [002](002-local-release.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

## Verification

On 2026-12-20 the invalid-field test reported zero invalid inputs instead of two. After inline validation, npm test and the deployed Chrome smoke passed on 0.1.2. The live browser identity test still failed to verify client A. The gateway returned plain HTTP 403 on OPTIONS even with the origin allowed. The installed gateway files postdate the running listener and the scheduled task logged EADDRINUSE. Recheck the gateway before testing client B.

Run `./tools/local/identity.ps1` for HTTP preflight diagnostics and `npm --prefix frontend run test:identity` for the real Chrome flow on the local owner machine. Both create temporary clients with only https://baton.local permitted and revoke them in cleanup. The browser test requires Node to trust the local CA (on this machine set `$env:NODE_USE_SYSTEM_CA='1'`). No existing tokens need to change.

On 2026-12-20 Chrome passed on macOS with build 0.1.2 at / and /connect after restoring SPA fallback. Both fresh contexts passed OPTIONS 204 and authenticated GET 200 with matching unique IDs and names. Neither sent cookies. The unlisted origin received 403. The test revoked both temporary clients. Run NODE_USE_SYSTEM_CA=1 npm --prefix frontend run test:identity with trusted local certificates. No jobs run on the owner network during this check.

For the isolated worker run dotnet test tests/Tutti.Acceptance --filter FullyQualifiedName~JobWorkerTests from the sibling Tutti backend. All 14 tests passed using disposable TestNode storage and controlled agent execution. This does not establish live job execution. npm test and the production build passed. The Mac gateway reads wwwroot on request. Restore the backed-up wwwroot under Application Support/Baton to roll back.
