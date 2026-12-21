# Baton 0.1.45 release verification

Verified December 20–21, 2026 in Toronto. The release tag is `v0.1.45`. The workspace and a separate clean install produced identical browser files. The benchmark VM ran those same files.

| Asset | SHA-256 |
| --- | --- |
| index.html | `3a4c4bcba6b0b9261fbf6127feb678974cda75770734cb4e4d41d59b0edbd168` |
| main-Y5MCALLC.js | `57cddb0485aea32f1136f21455f47a1beaae4aca9908675d9e3ab39ed3486869` |
| styles-55B73FV2.css | `7c50d977f3bd7e33fd5882aa77e9b330fc601e3c7f215221fd5bfb05f306370c` |

## Local installed services

Chrome 159 trusted https://baton.local and https://tutti.local. The full live suite passed before and after a gateway restart. Both runs used fresh temporary browser profiles, disposable clients and a real Codex worker on Tutti 0.1.74. No HTTP requests were substituted. Tutti reported healthy storage and agents and a degraded mesh with zero online peers. The run verified a single local worker. It provides no evidence of multi-computer failover.

| Area | Observations |
| --- | --- |
| Access | Connected, reloaded, checked version, replaced credentials across two tabs, verified second-client isolation in a separate profile, signed out, revoked and checked browser storage. |
| Work | Submitted text and schema jobs. Checked settings, IDs, worker events, clipboard and refreshed results. Used low priority, a time limit, an agent capability, a read-only Git checkout and a duplicate key. |
| Control | An unmatched capability left a job queued. Chained work blocked. Cancelled the disposable jobs, verified persisted cancellation and edited a reused draft without changing the original. A missing Git ref caused the intended failure. |
| Recovery | The initial offline test failed without a resumed request. Aborting the idle read on the offline event restored cursor replay. The original draft survived, sending stayed paused and only the explicit submission created a job. |
| Device | Verified a foreground completion toast and a native notification in a hidden tab. Exercised denied microphone permission and typing fallback, keyboard access, mobile layout, both themes and Guidepup virtual reader announcements. No audio captured. No native VoiceOver or cold boot test. |
| Cleanup | Revoked disposable tokens, closed profiles and removed the temporary repository. No jobs remained active. Test records remain in Tutti’s ledger. |

## Controlled checks

The release trace found 149 mapped criteria under 44 L2 requirements and 16 L1 parents. Four Node checks, five Angular tests, browser TypeScript checks, the optimized build and all 51 Playwright tests passed. The browser suite includes direct identity checks and controlled responses. It verified state markers before measuring all 60 non-brand manifest states at ten widths in two themes. The separate isolated Tutti integration suite used simulated agents and Git to exercise both push choices and transport races.

On Ubuntu 24.04 with four vCPUs and 8 GiB, foreground Chromium 161 ran at 1440 × 900 against a local controlled service. Nearest-rank p95 timings included paint. Search alternated broad and single-result queries over 1,000 jobs. Navigation and editing used the populated workspace. Each interaction used 100 samples after warmup.

| Measurement | Observed p95 | Limit |
| --- | ---: | ---: |
| Search | 119.5 ms | 200 ms |
| Navigation | 35.5 ms | 150 ms |
| Near-limit edits | 35.6 ms | 100 ms |
| Event count | 38.4 ms | 500 ms |

The 20 Hz stream delivered 10,000 distinct 1 KiB lines. Reading back all 40 pages verified order and contents. The log retained the reading position and rendered up to 250 rows. After 50 thread changes and 20 disconnects only the current stream and clock remained, with no pending retry. Leaving the thread cleared both.

## Recovery rehearsal

The deployment test initially lacked a publisher. The new checks reject mismatched versions and inline stylesheet load handlers and verify restoration after a failed byte comparison. The checked-in production configuration disables critical CSS inlining because the gateway blocks inline scripts. Reverted to 0.1.42, confirmed its version and styles in a fresh browser, redeployed 0.1.45, verified served bytes, restarted the idle shared gateway and verified a new process. Both HTTPS hosts responded, direct navigation passed and the full live suite completed again. The verified site remains running. See [local release procedures](local-release.md).
