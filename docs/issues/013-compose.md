# 013 — Draft multiline instructions

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Users can edit prompts and starter suggestions and see the destination and count.

## Requirements

- [L2-009](../specs/L2.md#l2-009-prompt-entry-and-starters) — Prompt entry and starters
- [L2-012](../specs/L2.md#l2-012-title-and-kind) — Title and kind
- [L2-017](../specs/L2.md#l2-017-draft-validation) — Draft validation
- [L2-041](../specs/L2.md#l2-041-interaction-budgets) — Interaction budgets

## Design

- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)
- [Compose a prompt](../detailed-designs/authoring/compose-prompt/README.md)
- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)

## Acceptance

Share the composer between /new and threads. Test starter kinds, first-line title, Shift+Enter, IME and count boundaries. Route Enter and Send through the same validation path and keep posting disabled until submission is wired.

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

Depends on [009](009-navigation.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.14. Missing count failed first. npm test, production build and 16 browser cases passed including 100 near-limit edits below the p95 budget. Submission intentionally waits for 014. Restore prior wwwroot to roll back.
