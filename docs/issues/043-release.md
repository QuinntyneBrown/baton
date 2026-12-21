# 043 — Deploy and verify the final local release

**Status:** Completed · **Type:** Slice · **Journey:** J31 · **Effort:** 2 days

## Goal

Typing https://baton.local opens the finished application after a restart.

## Requirements

- [L2-044](../specs/L2.md#l2-044-acceptance-test-traceability) — Acceptance test traceability
- [L2-043](../specs/L2.md#l2-043-operational-diagnostics) — Operational diagnostics
- [L2-003](../specs/L2.md#l2-003-connection-status) — Connection status

## Design

- [Update the connection](../detailed-designs/connection/update-connection/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)
- [Verify behaviour](../detailed-designs/operations/verify-behaviour/README.md)

## Acceptance

Close every coverage gap, rerun all checks against the tagged build and update setup, support and recovery instructions. Rehearse rollback, redeploy the passing artifact and run the live smoke again after restart. Leave the verified site running and record the release evidence.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — Verification and release tooling only.
- [x] 4. N/A — Verification and release tooling only.
- [x] 5. N/A — Verification and release tooling only.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [042](042-live-suite.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Release v0.1.45 passed on 2026-12-21. See [release evidence](../release-0.1.45.md) and [setup and recovery](../local-release.md). Verified an identical clean build, full coverage, browser and worker suites, all four benchmarks, rollback to 0.1.42, redeployment, gateway restart and a second complete live run. The local service remains active. Native VoiceOver, a cold boot and multi-node execution were outside this run.
