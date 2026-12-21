# 039 — Verify keyboard and screen reader paths

**Status:** Open · **Type:** Slice · **Journey:** J21 · **Effort:** 3 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [038](038-viewport-matrix.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
