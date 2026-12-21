# 039 — Verify keyboard and screen reader paths

**Status:** Completed · **Type:** Slice · **Journey:** J21 · **Effort:** 3 days

## Goal

People can complete every flow without a pointer and follow changing status.

## Requirements

- [L2-040](../specs/L2.md#l2-040-keyboard-and-assistive-technology) — Keyboard and assistive technology
- [L2-039](../specs/L2.md#l2-039-themes-and-visual-identity) — Themes and visual identity

## Design

- [Adapt the workspace](../detailed-designs/workspace/adapt-workspace/README.md)

## Acceptance

Run keyboard, contrast and reduced-motion checks across the state inventory. Manually verify dialog traps and focus return, validation links and live announcements with a screen reader. Ensure clocks stay quiet and toasts preserve typing focus.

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

Depends on [038](038-viewport-matrix.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.40. Red for missing address description and Escape suppressed on idle dialogs. After linking descriptions and fixing Tab and Escape, npm test, build, modal test and manifest keyboard, axe contrast and reduced-motion checks passed. Manually inspected Guidepup virtual screen reader 0.33.0 output on the production UI for address validation, focus cycling and return on connection and cancel dialogs, a quiet running clock and completion announcements while typing. Controlled data. Virtual reader output can repeat live-region fragments. Native VoiceOver was not exercised. Restore prior assets for rollback.
