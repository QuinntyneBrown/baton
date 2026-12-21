# 011 — Open a job by full ID

**Status:** Completed · **Type:** Slice · **Journey:** J04 · **Effort:** 2 days

## Goal

People can refresh a thread and read its original instructions and settings.

## Requirements

- [L2-022](../specs/L2.md#l2-022-thread-identity-and-loading) — Thread identity and loading
- [L2-007](../specs/L2.md#l2-007-workspace-navigation) — Workspace navigation
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Open an owned fixture via history and a fresh deep link. Verify copyable ID, pending and retry states, prefix collisions, no stale content and no request for malformed IDs. Unknown and foreign jobs must look identical.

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

Depends on [010](010-history.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

2026-12-20 Chrome 0.1.12. Previously selecting a row remained on history. Full GUID navigation, copy, failure recovery and malformed routes passed in 13 Chrome tests, alongside npm test and build. Run NODE_USE_SYSTEM_CA=1 node tools/local/worker/browser.mjs from the root with sibling Tutti, .NET 10 and the local Mac TLS installation. The real disposable node uses Tutti.Testing fake external adapters, loopback gateway and temporary storage. Client A opened and reloaded a submitted job. Client B saw no history or detail. No production job was submitted. Roll back via prior wwwroot.
