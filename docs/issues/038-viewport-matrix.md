# 038 — Verify every screen across breakpoints

**Status:** Open · **Type:** Slice · **Journey:** J22 · **Effort:** 3 days

## Goal

People can reach every action on small phones through wide desktops.

## Requirements

- [L2-038](../specs/L2.md#l2-038-responsive-workspace) — Responsive workspace
- [L2-039](../specs/L2.md#l2-039-themes-and-visual-identity) — Themes and visual identity

## Design

- [Adapt the workspace](../detailed-designs/workspace/adapt-workspace/README.md)

## Acceptance

Automate the manifest states at all ten L2 widths in both themes. Stress long IDs, code, dialogs and stacked notices. Fix overflow and occlusion, verify collapsible navigation and compare screenshots with approved designs.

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

Depends on [037](037-diagnostics.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
