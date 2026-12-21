# 022 — Choose repository and execution requirements

**Status:** Completed · **Type:** Slice · **Journey:** J13 · **Effort:** 2 days

## Goal

People can target a ref and require all selected capabilities.

## Requirements

- [L2-013](../specs/L2.md#l2-013-execution-context) — Execution context
- [L2-022](../specs/L2.md#l2-022-thread-identity-and-loading) — Thread identity and loading

## Design

- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)

## Acceptance

Confirm available repository inputs with the client API. Exercise no repository, omitted ref, push disabled, capability deduplication and summary updates. Verify pushBranch both ways only with an isolated disposable repository and inspect accepted settings.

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

Depends on [021](021-title-kind.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.23. Missing branch switch failed first. npm test, production build, 26 browser cases and isolated Tutti worker passed. Used distinct prompts to avoid server deduplication when verifying both branch flags. Git commands simulated. No remote push from test jobs. Restore prior wwwroot to roll back.
