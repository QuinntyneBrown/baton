# 007 — Switch between accessible Baton themes

**Status:** Completed · **Type:** Slice · **Journey:** J29 · **Effort:** 1 day

## Goal

People can switch between dark and light views from the workspace.

## Requirements

- [L2-039](../specs/L2.md#l2-039-themes-and-visual-identity) — Themes and visual identity
- [L2-040](../specs/L2.md#l2-040-keyboard-and-assistive-technology) — Keyboard and assistive technology

## Design

- [Adapt the workspace](../detailed-designs/workspace/adapt-workspace/README.md)

## Acceptance

Apply shared tokens, mark and wordmark with dark as the default. Verify keyboard toggle, labelled status and both contrast thresholds on Connect and the shell. Add checks for subsequent states and omit gallery controls.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Added Angular host directives, the shared mark and palette control.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [004](004-connect.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.6 on 2026-12-20 initially lacked a keyboard toggle. Both palettes now pass all 158 token pairs each, with checks for dark default, keyboard switching, persistence, 390 and 1440 px widths and signed-in access. npm test, production build and seven Chrome cases pass. Restore the prior wwwroot to roll back. Repeat visual checks as each new view ships.
