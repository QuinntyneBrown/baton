# 026 — Chain jobs and send follow-ups

**Status:** Completed · **Type:** Slice · **Journey:** J17 · **Effort:** 3 days

## Goal

Users can wait for prerequisites or send an independent message after completion.

## Requirements

- [L2-015](../specs/L2.md#l2-015-dependencies-and-follow-ups) — Dependencies and follow-ups
- [L2-017](../specs/L2.md#l2-017-draft-validation) — Draft validation
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)

## Acceptance

Select distinct owned GUIDs, enforce 32 including the active thread, and verify dependsOn on the wire. Check Runs after on all unfinished states and no implicit dependency for any terminal state. Run a two-job chain and test denied prerequisites.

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

Depends on [022](022-execution-context.md), [023](023-scheduling.md), [025](025-deduplicate.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.27. Missing Runs after failed first. npm test, production build, targeted submission and dependency tests passed. Verified 32-ID union, all six states, isolated parent and child completion and cross-client refusal. Routed accepted jobs at workspace level to avoid stale editor navigation. Restore prior wwwroot to roll back.
