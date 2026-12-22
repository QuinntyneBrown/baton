# Baton issues

Run `npm run issues` from the repository root and open [the viewer](http://127.0.0.1:4321). Only Node.js and npm are needed. Set `PORT` to change the port. The viewer reloads when documents change.

To browse offline, open `tools/issues-viewer/index.html` and choose the repository or its `docs` folder. Select the folder again after reloading to see edits.

## Add an issue

1. Copy [TEMPLATE.md](TEMPLATE.md) to `NNN-short-slug.md` in this directory. Start with `001`, advance by one without gaps and never reuse a number.
2. Match the first heading to the file number. Keep the fields on one line separated by middle dots.

```md
# 001 — Verify the connection

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days
```

3. Use `Open` or `Completed`. The viewer also recognizes `Done` and `Closed`. A partially checked open issue appears in progress and stays in the Open filter.
4. Use `Slice` for individual work or `Epic` to group slices. Only slices count toward completion, effort and checklist totals. Estimate effort in days.
5. Use a code from [Baton journeys](../journeys.md) or `n/a` when no code applies.
6. Edit the Markdown file to check off tasks with `- [x]` or leave them open with `- [ ]`. Relative links to Markdown under `docs/` open in the viewer.

The index skips this README and the template. Press `/` to search or `t` to switch themes.

## Implementation backlog

[End-to-end plan and release gates](../implementation-plan.md) · 44 slices · 97 effort days

| Issue | Journey | Days | Depends on |
|---|---|---:|---|
| [001 — Track acceptance evidence from the first test](001-coverage-harness.md) | J31 | 2 | — |
| [002 — Make the Angular deployment repeatable](002-local-release.md) | J01 | 2 | [001](001-coverage-harness.md) |
| [003 — Verify two isolated Tutti clients in a browser](003-live-identity.md) | J01 | 2 | [002](002-local-release.md) |
| [004 — Enter the workspace after verification](004-connect.md) | J01 | 2 | [003](003-live-identity.md) |
| [005 — Recover from refused and delayed checks](005-access-recovery.md) | J07 | 2 | [004](004-connect.md) |
| [006 — Forget this device even offline](006-sign-out.md) | J20 | 2 | [004](004-connect.md) |
| [007 — Switch between accessible Baton themes](007-themes.md) | J29 | 1 | [004](004-connect.md) |
| [008 — Inspect the current connection](008-connection.md) | J24 | 2 | [005](005-access-recovery.md), [006](006-sign-out.md), [007](007-themes.md) |
| [009 — Navigate a guarded workspace](009-navigation.md) | J14 | 2 | [008](008-connection.md) |
| [010 — Browse private job history](010-history.md) | J15 | 3 | [009](009-navigation.md) |
| [011 — Open a job by full ID](011-thread.md) | J04 | 2 | [010](010-history.md) |
| [012 — Group recent jobs by status](012-sidebar.md) | J14 | 2 | [011](011-thread.md) |
| [013 — Draft multiline instructions](013-compose.md) | J02 | 2 | [009](009-navigation.md) |
| [014 — Submit once and open the accepted job](014-submit.md) | J03 | 3 | [011](011-thread.md), [013](013-compose.md) |
| [015 — Follow an authenticated job stream](015-live-events.md) | J04 | 3 | [014](014-submit.md) |
| [016 — Read and copy a completed result](016-text-result.md) | J05 | 2 | [015](015-live-events.md) |
| [017 — Resume interrupted event streams](017-replay.md) | J08 | 3 | [015](015-live-events.md) |
| [018 — Keep other jobs current](018-refresh-jobs.md) | J23 | 2 | [012](012-sidebar.md), [017](017-replay.md) |
| [019 — Search and filter history](019-search.md) | J15 | 2 | [018](018-refresh-jobs.md) |
| [020 — Preserve drafts through a service outage](020-offline.md) | J09 | 2 | [018](018-refresh-jobs.md) |
| [021 — Set title and job kind](021-title-kind.md) | J13 | 2 | [014](014-submit.md) |
| [022 — Choose repository and execution requirements](022-execution-context.md) | J13 | 2 | [021](021-title-kind.md) |
| [023 — Control priority and recovery attempts](023-scheduling.md) | J18 | 2 | [021](021-title-kind.md), [015](015-live-events.md) |
| [024 — Request and copy structured output](024-json-results.md) | J19 | 2 | [016](016-text-result.md), [021](021-title-kind.md) |
| [025 — Reuse matching unfinished jobs](025-deduplicate.md) | J19 | 1 | [024](024-json-results.md), [018](018-refresh-jobs.md) |
| [026 — Chain jobs and send follow-ups](026-dependencies.md) | J17 | 3 | [022](022-execution-context.md), [023](023-scheduling.md), [025](025-deduplicate.md) |
| [027 — Explain queued and blocked work](027-waiting.md) | J16 | 2 | [026](026-dependencies.md) |
| [028 — Explain failure and cancellation](028-unsuccessful.md) | J10 | 2 | [027](027-waiting.md) |
| [029 — Confirm and reconcile cancellation](029-cancel.md) | J12 | 3 | [028](028-unsuccessful.md) |
| [030 — Edit an earlier request before sending again](030-send-again.md) | J11 | 2 | [029](029-cancel.md) |
| [031 — Act on other jobs from notifications](031-toasts.md) | J23 | 2 | [030](030-send-again.md), [018](018-refresh-jobs.md) |
| [032 — Opt into background completion alerts](032-device-alerts.md) | J27 | 2 | [031](031-toasts.md) |
| [033 — Dictate into either composer](033-dictation.md) | J28 | 3 | [026](026-dependencies.md), [020](020-offline.md) |
| [034 — Switch clients without leaking previous work](034-replace-token.md) | J25 | 2 | [032](032-device-alerts.md), [033](033-dictation.md) |
| [035 — Move to another verified Tutti address](035-change-address.md) | J26 | 2 | [034](034-replace-token.md) |
| [036 — Verify isolation across all private surfaces](036-isolation.md) | J06 | 2 | [019](019-search.md), [035](035-change-address.md), [029](029-cancel.md) |
| [037 — Diagnose request failures privately](037-diagnostics.md) | J30 | 2 | [036](036-isolation.md) |
| [038 — Verify every screen across breakpoints](038-viewport-matrix.md) | J22 | 3 | [037](037-diagnostics.md) |
| [039 — Verify keyboard and screen reader paths](039-accessibility.md) | J21 | 3 | [038](038-viewport-matrix.md) |
| [040 — Keep large histories and drafts responsive](040-interaction-budgets.md) | J15 | 2 | [039](039-accessibility.md) |
| [041 — Bound long-running thread work](041-stream-budgets.md) | J08 | 3 | [040](040-interaction-budgets.md) |
| [042 — Prove the complete workflow on local Tutti](042-live-suite.md) | J31 | 2 | [041](041-stream-budgets.md) |
| [043 — Deploy and verify the final local release](043-release.md) | J31 | 2 | [042](042-live-suite.md) |
| [044 — Receive Tutti telemetry and send signed commands](044-tutti-station.md) | J32 | 3 | [043](043-release.md) |
