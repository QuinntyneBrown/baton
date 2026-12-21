# 020 — Preserve drafts through a service outage

**Status:** Completed · **Type:** Slice · **Journey:** J09 · **Effort:** 2 days

## Goal

Writers can keep editing offline and decide when to send after recovery.

## Requirements

- [L2-031](../specs/L2.md#l2-031-offline-and-restored-service) — Offline and restored service
- [L2-030](../specs/L2.md#l2-030-stream-interruption-and-replay) — Stream interruption and replay
- [L2-003](../specs/L2.md#l2-003-connection-status) — Connection status

## Design

- [Update the connection](../detailed-designs/connection/update-connection/README.md)
- [Recover a connection](../detailed-designs/execution/recover-connection/README.md)

## Acceptance

Distinguish a stream break from failed identity reachability. Block both send paths, retain current edits and display the host and Check action. Reconcile three missed updates and show the five-second restoration banner with no outbox or automatic POST.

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

Depends on [018](018-refresh-jobs.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.21. Missing warning failed first. Corrected unnecessary offline identity calls caught by sign-out tests. npm test, production build, 24 browser cases and isolated worker passed. Verified warning, three changed rows, timed recovery and no POST. Roll back with prior wwwroot.
