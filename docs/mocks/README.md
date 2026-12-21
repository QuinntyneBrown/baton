# Baton mocks

Static HTML mocks of every Baton screen, in every state. They are ported from the Magic Patterns file **baton**: the **Baton** design (Connect, Jobs, New Job, Job Thread, Connection) and the **Baton Brand** design (Logo & Wordmark). Magic Patterns decides the look and layout. These mocks add the states, dialogs and notifications that the design implies but doesn't draw.

Baton is a chat client for Tutti. It is an Angular workspace with no backend of its own. Each message is sent to Tutti as a job (`POST /api/jobs`), and the reply is that job running live (`GET /api/jobs/{id}/events`), then its output.

## Open the mocks

- Open `index.html` from disk. It is a gallery of every screen, with a link to each state.
- Each mock has a bar at the bottom. It links the screen's other states, switches between light and dark (or press `t`), and its × hides the mock chrome.
- `?theme=light` or `?theme=dark` forces a theme. Dark is the default, as in the design.
- `?chrome=0` hides the mock bar and the notes, so the page looks like the product.

## Cast and catalog

Every mock uses the same people, computers and jobs.

<!--
CAST (reuse in every mock)
Today: Sun 20 Dec 2026, about 14:06.
Client: "Maya’s iPad", client id 6f1c2a8e-4b7d-4f3e-9a51-2d8c7e0b4f19, token tutti_Qm8r…W2y
Tutti address: https://tutti.local (the computer's own name: https://studio-mac.local:7443)
Computers: studio-mac, den-pc
Repositories: github.com/maya/tutti, github.com/maya/baton
Jobs (newest first):
  3f2b9c41…  Add rate limiting to client token sign-in   implement  Running on studio-mac, attempt 1 of 2, high, 45 min
  a81c4e27…  Review the SSE reconnection logic           review     Queued (all busy), agent:codex, 20 min
  5d9e0b13…  Write tests for the job draft validator     test       Blocked on 3f2b9c41
  c47a2f9e…  Spec the offline outbox for Baton           spec       Succeeded on den-pc (text output)
  9b1e6d42…  Upgrade the Angular workspace to v20        implement  Failed, attempt 2 of 2, "Timed out after 3600 s"
  e2c85a1f…  Design the empty state for the jobs list    design     Cancelled yesterday by Maya’s iPad
  71fa3c08…  Summarise last week’s failed jobs           custom     Succeeded yesterday (JSON output)
-->

| | |
|---|---|
| Today | Sunday 20 December 2026, about 14:06 |
| Client | Maya’s iPad, signed in to `https://tutti.local` |
| Computers | `studio-mac`, `den-pc` |
| Jobs | 7: one Running, one Queued, one Blocked, two Succeeded (text and JSON output), one Failed, one Cancelled |

## Screens

| Screen | From the design | States the mocks add |
|---|---|---|
| Brand: logo & wordmark | Logo & Wordmark | none |
| Connect | Connect (default, checking, connected, unauthorized, rate limited, unreachable) | signed out |
| New job | New Job (default, sending, invalid, options open; dictating, microphone blocked, no dictation in this browser) | the sidebar loading, empty (first run), and failing to load |
| Jobs | Jobs (default, loading, empty, filtered) | error, no search results |
| Job thread | Job Thread (Running, Queued, Blocked, Succeeded, Failed, Cancelled, reconnecting) | JSON output, loading, error |
| Connection | Connection (connected, offline) | loading |
| Not found | none | the page itself |
| Cancel job, Sign out, Change address, Replace token (dialogs) | The design's buttons, with no dialog drawn | every dialog |
| Job update toast, Connection banner (notifications) | The design's reconnecting banner | the rest |

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | submitting | success | invalid | rate-limited | signed-out | options | dictating | mic-blocked | no-dictation | no-results | filtered | queued | blocked | succeeded | succeeded-json | failed | cancelled | reconnecting | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Brand: logo & wordmark (`brand`) | [✅](pages/brand/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Connect (`connect`) | [✅](pages/connect/default.html) | ➖ | ➖ | [✅](pages/connect/error.html) | [✅](pages/connect/submitting.html) | [✅](pages/connect/success.html) | [✅](pages/connect/invalid.html) | [✅](pages/connect/rate-limited.html) | [✅](pages/connect/signed-out.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| New job (`new-job`) | [✅](pages/new-job/default.html) | [✅](pages/new-job/loading.html) | [✅](pages/new-job/empty.html) | [✅](pages/new-job/error.html) | [✅](pages/new-job/submitting.html) |  | [✅](pages/new-job/invalid.html) |  |  | [✅](pages/new-job/options.html) | [✅](pages/new-job/dictating.html) | [✅](pages/new-job/mic-blocked.html) | [✅](pages/new-job/no-dictation.html) |  |  |  |  |  |  |  |  |  |  |
| Jobs (`jobs`) | [✅](pages/jobs/default.html) | [✅](pages/jobs/loading.html) | [✅](pages/jobs/empty.html) | [✅](pages/jobs/error.html) |  |  |  |  |  |  |  |  |  | [✅](pages/jobs/no-results.html) | [✅](pages/jobs/filtered.html) |  |  |  |  |  |  |  |  |
| Job thread (`job`) | [✅](pages/job/default.html) | [✅](pages/job/loading.html) | ➖ | [✅](pages/job/error.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/job/queued.html) | [✅](pages/job/blocked.html) | [✅](pages/job/succeeded.html) | [✅](pages/job/succeeded-json.html) | [✅](pages/job/failed.html) | [✅](pages/job/cancelled.html) | [✅](pages/job/reconnecting.html) |  |
| Connection (`connection`) | [✅](pages/connection/default.html) | [✅](pages/connection/loading.html) | ➖ | [✅](pages/connection/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Not found (`not-found`) | [✅](pages/not-found/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |

### Dialogs

| Screen | default | busy | invalid | failed | Requirements |
|---|---|---|---|---|---|
| Cancel job (`cancel-job`) | [✅](dialogs/cancel-job/default.html) | [✅](dialogs/cancel-job/busy.html) | ➖ | [✅](dialogs/cancel-job/failed.html) |  |
| Sign out (`sign-out`) | [✅](dialogs/sign-out/default.html) | [✅](dialogs/sign-out/busy.html) | ➖ | ➖ |  |
| Change address (`change-address`) | [✅](dialogs/change-address/default.html) | [✅](dialogs/change-address/busy.html) | [✅](dialogs/change-address/invalid.html) | [✅](dialogs/change-address/failed.html) |  |
| Replace token (`replace-token`) | [✅](dialogs/replace-token/default.html) | [✅](dialogs/replace-token/busy.html) | [✅](dialogs/replace-token/invalid.html) | [✅](dialogs/replace-token/failed.html) |  |

### Notifications

| Screen | info | success | warning | danger | stacked | persistent | Requirements |
|---|---|---|---|---|---|---|---|
| Job update toast (`job-toast`) | [✅](notifications/job-toast/info.html) | [✅](notifications/job-toast/success.html) | [✅](notifications/job-toast/warning.html) | [✅](notifications/job-toast/danger.html) | [✅](notifications/job-toast/stacked.html) |  |  |
| Connection banner (`connection-banner`) | [✅](notifications/connection-banner/info.html) | [✅](notifications/connection-banner/success.html) | [✅](notifications/connection-banner/warning.html) | [✅](notifications/connection-banner/danger.html) |  | [✅](notifications/connection-banner/persistent.html) |  |

<!-- coverage:end -->

## Open questions and assumptions

1. **Job IDs.** The design shows IDs like `job_01J9X4M2Q7`. Tutti's job IDs are GUIDs (`/api/jobs/{id:guid}`), so the mocks show full GUIDs in the job header and the first 8 characters in lists. Should Baton shorten them everywhere?
2. **Cancel confirmation.** In the design, Cancel job cancels at once. The mocks add a confirmation dialog, because cancelling loses unpushed work and stops the jobs that depend on it.
3. **Push branch.** The design's options show a branch name field. Tutti's job draft has only `pushBranch: true/false` (push the branch the agent made), so the mocks show a switch.
4. **Attempts.** In Tutti, `maxAttempts` re-runs a job only when its computer is lost, not when the job fails. The failed job's log shows that story: den-pc was lost on attempt 1, then studio-mac timed out on attempt 2.
5. **Dependency hint.** The mocks say up to 32 jobs, which is Tutti's limit for `dependsOn`.
6. **Accessibility changes from the design's colours.** The [shared design system](../design-system/README.md) strengthens subtle text on raised and hover surfaces to reach 4.5:1. Form controls get a stronger border (`--color-border-control`) to reach 3:1. The light theme is new: the design is dark only.
7. **Offline sending.** The design doesn't say what happens to a message sent while Tutti is unreachable. The mocks pause sending. The succeeded job "Spec the offline outbox for Baton" is only example data, not a decision.
8. **Dictation.** Baton has no backend, so dictation uses the browser's own speech recognition (Web Speech API): Chrome, Edge and Safari have it, Firefox doesn't. Chrome sends the audio to Google to recognise it. Dictated words go into the prompt for editing and never send on their own.
9. **Notifications.** The design has a "Notify me when a job finishes" switch. The mocks assume in-app toasts plus system notifications while Baton is in the background, and no toast for the job you're looking at.

## Re-check and re-screenshot

```sh
python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks --write
python .claude/skills/writing-html-mocks/scripts/screenshot_mocks.py docs/mocks
```

The first command regenerates `index.html` and the coverage table above, then checks every mock. The second writes PNGs of every mock to `docs/mocks/.cache/`, which is never committed.
