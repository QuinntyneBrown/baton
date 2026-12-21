# 038 — Verify every screen across breakpoints

**Status:** Completed · **Type:** Slice · **Journey:** J22 · **Effort:** 3 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Reuse the existing design system styles and tokens.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [037](037-diagnostics.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.39, controlled production layout. Reproduced the 320 px capability and repository overflow. After wrapping fields and reserving notice space, npm test, production build, keyboard menu and 1,200 manifest combinations passed. Compared phone captures with Connect, editor, Jobs, job and Connection references. The app uses the collapsible menu and inline options, with full long values wrapping. Restore the preceding web root to roll back.
