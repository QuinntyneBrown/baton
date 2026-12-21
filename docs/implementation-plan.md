# Baton delivery plan

The release is complete when a fresh browser can open https://baton.local, connect directly to https://tutti.local and complete the [31 journeys](journeys.md) with the evidence below. The initial Angular identity check is a preview. No slice is complete just because its screen exists.

## Delivery order

Use the [numbered issue index](issues/README.md#implementation-backlog) for titles, estimates and prerequisites. Follow numeric order for a single developer. The 94 working days include setup, tests, deployment and release rehearsal. The journey estimates cover overlapping product work and should not be added again. External waits for Tutti changes or access are excluded.

| Issues | Days | Exit demonstration |
|---|---:|---|
| 001–009 | 17 | Deploy, verify two real identities, restore one, recover from rejection and sign out offline. |
| 010–019 | 24 | Find an owned job, send a new one, watch it complete, copy output, interrupt and resume, then search history. |
| 020–030 | 23 | Work offline, configure and chain jobs, inspect JSON, deduplicate, diagnose delays, cancel and send again. |
| 031–035 | 11 | Receive alerts, dictate, replace credentials and change server without stale data. |
| 036–041 | 15 | Demonstrate isolation, diagnostics, responsive layouts, accessibility and measured performance. |
| 042–043 | 4 | Pass the live matrix, rehearse rollback and leave the verified build running. |

## Increment cycle

1. Open one unblocked issue. Review its [L1](specs/L1.md) and [L2](specs/L2.md) scope, journey, design, relevant mock states and unresolved contracts. For shared L2 entries use the issue’s acceptance paragraph to split work. Keep an L2 open until all its criteria pass.
2. Map each criterion by L2 ID and ordinal to named cases. Use the L2-044 header, record a failing behaviour test, then implement the smallest path through Angular and Tutti. Keep unfinished actions unavailable. Include keyboard, mobile, privacy, safe rendering and cancellation of stale work from the first change.
3. Run the new test, regression suite, type checks, production build and configured lint. From the root use `npm --prefix frontend test -- --watch=false` and `npm --prefix frontend run build`. Deploy and repeat the affected browser path against real Tutti. Record build ID, date, browser, sanitized observations, test result and rollback steps. Keep controlled scenarios separately labelled.
4. Check all eight issue steps, explain any N/A and update coverage and journey progress. Commit one reversible change per completed increment. If work exceeds three days, split the remaining behaviour into linked numbered slices and add them to the release prerequisites. Never defer a broken test to a later slice.

## Local deployment

Windows prerequisites are Node/npm, PowerShell 7 and the .NET 10 SDK for the loopback static host. The host serves compiled assets and SPA routes only. Angular calls Tutti directly. Reserve `127.0.0.3 baton.local` in the Windows hosts file. Leave Tutti’s address and listener intact.

From the repository root on first setup run the following commands. Publish the host again only if it changes, after stopping the existing BatonLocal process.

```powershell
npm --prefix frontend ci
npm --prefix frontend test -- --watch=false
npm --prefix frontend run build
dotnet publish tools/local/BatonLocal.cs -o "$env:LOCALAPPDATA/BatonLocal"
./tools/local/deploy.ps1
```

The deployment script installs a current-user certificate for baton.local and starts the static host. Check the Windows trust dialog before accepting. For subsequent frontend builds rerun the build and deployment script. A successful install creates a per-user startup shortcut. Run `./tools/local/deploy.ps1 -Rollback` to restore the previous verified build. Enable `git config core.hooksPath .githooks` in a new checkout. The pre-commit hook updates the version and the post-commit hook rebuilds and deploys after an initial successful manual install. Verify the actual browser trusts both names without overrides, refresh /connect and verify the hashed assets. Preserve the last passing build before upgrades.

Initial local checks on 2026-12-20 found Tutti’s root responding 200 and unauthenticated GET /api/client returning 401 with Windows revocation checking set to best effort. An Authorization preflight from https://baton.local returned 403. This blocks browser verification until resolved. In Tutti’s client settings allow exactly https://baton.local on dedicated test tokens. Confirm allowed GET and POST preflights, readable Retry-After, authenticated streaming and rejection from a different origin. Never embed credentials in builds, query strings, screenshots, traces or issues.

Use the [integration decisions](detailed-designs/README.md#integration-decisions) as a checklist. Validate the installed API before relying on the sibling source. Check Bearer identity, list pagination, creation and deduplication responses, validation errors, event cursor/reset and cancellation races in their owning slices. Use an authorized disposable worker, repository and clients. If service support is missing, record the concrete gap, link its resolution and block the affected issue and release until the real path passes.

## Live matrix

Run the release candidate from https://baton.local against https://tutti.local with no request substitution. Record which cases ran with real services, controlled responses, simulated clocks or manual permissions.

| Path | Required live evidence |
|---|---|
| Access | Connect A, reload, inspect version, replace with B, verify isolation in two tabs and another browser context, revoke a disposable token and sign out. |
| Work | Submit harmless text and schema jobs, inspect GUID and settings, follow actual worker events, copy results and find them again after refresh. Exercise scheduling, repository, capabilities, dependency chain and duplicate key. |
| Recovery | Drop and restore a stream, take the browser offline, edit and recover without sending, then send explicitly. Verify no duplicate events, rows or notices. |
| Control | Observe queued, blocked, failed and successful work. Cancel disposable unfinished work, confirm the remote outcome and reuse a request without changing its original. |
| Device | Check foreground and background alerts, microphone permission and fallback, both themes, keyboard, screen reader and phone layout. Clean up test access and retain only sanitized evidence. |

Supplement with deterministic cases for races, time limits, malformed payloads, denial paths and load. Use the L2 reference conditions for performance. A fixture pass cannot substitute for a required live check.

## Release gate

Require 43 of 43 slices plus any added remediation, 31 journeys, 16 L1 parents, 44 L2 entries and all 149 numbered criteria mapped to passing tests. Cover all 60 non-brand states in the [manifest](mocks/manifest.json) in both palettes across the ten widths. Recompute counts when scope changes. Block on missing evidence, skips, unresolved contracts or regressions. Issue 043 closes last after a clean build, restore drill, restart and fresh-browser smoke of the deployed version through a real job result. Update the README and journey percentages only from verified results.
