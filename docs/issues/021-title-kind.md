# 021 — Set title and job kind

**Status:** Completed · **Type:** Slice · **Journey:** J13 · **Effort:** 2 days

## Goal

Users can override the derived title and choose the type of work.

## Requirements

- [L2-012](../specs/L2.md#l2-012-title-and-kind) — Title and kind
- [L2-017](../specs/L2.md#l2-017-draft-validation) — Draft validation
- [L2-009](../specs/L2.md#l2-009-prompt-entry-and-starters) — Prompt entry and starters

## Design

- [Compose a prompt](../detailed-designs/authoring/compose-prompt/README.md)
- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)

## Acceptance

Keep compact and expanded controls synchronized across reopening. Exercise six lowercase kinds, explicit clearing, first-line changes, title boundaries and corrections. Verify the returned thread reflects submitted values.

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

Depends on [014](014-submit.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.22. Missing kind buttons failed first. npm test, production build, 25 browser cases and isolated worker passed. Verified six kinds, title corrections and accepted title and kind. Roll back with prior wwwroot.
