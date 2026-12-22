# Baton user journeys

Issue codes J01 through J32 refer to the ranks below, zero-padded. See the [delivery plan](implementation-plan.md) for estimates including deployment and verification.

Ranked by expected user value. Completing a job and getting its result come first, followed by protecting work, managing jobs and improving convenience. Rank reflects user impact. Build shared security and accessibility into each journey from the start.

Completion measures working, tested Angular functionality. The deployed client verifies and restores identities. Job submission opens the accepted thread. Effort estimates are remaining working days for one intermediate developer, including integration and tests. They assume Tutti provides the required APIs. Shared setup is counted once under connection.

| Rank | Journey | Description | Complete | Effort (days) | L2 requirements |
|---:|---|---|---:|---:|---|
| 1 | Connect to Tutti | Verify an address and token, then confirm the connected client and identify the release. | 100% | 0 | 001, 036 |
| 2 | Write a prompt | Start from a suggestion or edit multiline instructions and check the destination. | 100% | 0 | 009, 041 |
| 3 | Submit a job | Correct draft errors, send once, preserve later edits and open the accepted job. | 100% | 0 | 017–018, 041 |
| 4 | Follow live progress | See the request, settings, computer, attempts, elapsed time and ordered events. | 100% | 0 | 022, 024, 037, 042 |
| 5 | Use a result | Read and copy multiline text, JSON or individual result fields. | 100% | 0 | 025, 037 |
| 6 | Resume a private session | Restore access while keeping other clients’ job details and events and credentials private. | 100% | 0 | 035–037 |
| 7 | Recover access | Resolve rejected credentials, rate limits or an unreachable host. | 100% | 0 | 002 |
| 8 | Resume interrupted updates | Reconnect the event stream and replay missed events by cursor without duplicates. | 100% | 0 | 030, 042 |
| 9 | Keep working offline | Edit drafts offline and choose when to send after checking missed updates. | 100% | 0 | 031 |
| 10 | Investigate an unsuccessful job | Understand why a job failed or who cancelled it and inspect the attempt history. | 100% | 0 | 026 |
| 11 | Send again | Review options, edit and resubmit a previous request while preserving its history. | 100% | 0 | 027 |
| 12 | Cancel unfinished work | Review consequences, confirm or dismiss cancellation, and reconcile rejection or concurrent completion. | 100% | 0 | 028–029 |
| 13 | Choose where work runs | Set title, kind, repository URL, optional ref, required capabilities and branch pushing. | 100% | 0 | 012–013 |
| 14 | Navigate the workspace | Open recent jobs, history, settings or direct links and recover invalid links. | 100% | 0 | 007–008, 041 |
| 15 | Find past work | Browse counts, search titles or full IDs by status, or retry loading history. | 100% | 0 | 019–021, 041 |
| 16 | Explain a delay | Identify queue conditions and linked prerequisites blocking execution. | 100% | 0 | 023 |
| 17 | Chain jobs | Choose up to 32 prerequisites or submit a follow-up from a thread. | 100% | 0 | 015 |
| 18 | Control scheduling | Set priority, time limits and total attempts after computer loss. | 100% | 0 | 014 |
| 19 | Specify output and deduplication | Choose text or schema-checked JSON and reuse unfinished jobs of the same kind by key. | 100% | 0 | 016, 018 |
| 20 | Sign out locally | Clear device access while keeping jobs available in Tutti. | 100% | 0 | 006, 035 |
| 21 | Use accessible controls | Navigate by keyboard and hear status changes through assistive technology. | 100% | 0 | 040 |
| 22 | Work across screen sizes | Use the workspace on phones, tablets and desktops in both palettes. | 100% | 0 | 038 |
| 23 | Monitor other jobs | Refresh history and act on concurrent alerts without repeating alerts for the open job. | 100% | 0 | 032–033, 037 |
| 24 | Check connectivity | Confirm the active client and whether Tutti is reachable. | 100% | 0 | 003 |
| 25 | Replace a token | Verify a replacement before clearing previous client data. | 100% | 0 | 005 |
| 26 | Change servers | Confirm and verify a trusted alias while retaining previous settings on failure. | 100% | 0 | 004 |
| 27 | Enable background alerts | Opt into private device notifications when jobs finish with Baton backgrounded. | 100% | 0 | 034 |
| 28 | Dictate a prompt | Dictate at the current selection, stop recording or continue typing if unavailable. | 100% | 0 | 010–011 |
| 29 | Choose a theme | Switch between light and dark views. | 100% | 0 | 039 |

## Maintainer journeys

| Rank | Journey | Description | Complete | Effort (days) | L2 requirements |
|---:|---|---|---:|---:|---|
| 30 | Diagnose failures | Identify versions and inspect operation timings without exposing private data. | 100% | 0 | 043, 037 |
| 31 | Verify coverage | Trace criteria to cases, run the local matrix and verify release evidence. | 100% | 0 | 044 |
| 32 | Operate a Tutti node | Receive telemetry and failure events, request a permitted command and check its outcome. | 100% | 0 | 045–046 |

[Acceptance criteria](specs/L2.md) · [Detailed designs and open API questions](detailed-designs/README.md)

