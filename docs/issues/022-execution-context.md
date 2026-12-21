# 022 — Choose repository and execution requirements

**Status:** Open · **Type:** Slice · **Journey:** J13 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [021](021-title-kind.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
