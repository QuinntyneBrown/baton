# Baton detailed designs

Baton runs in the browser. The Angular application calls Tutti directly for jobs. Tutti owns identity, scheduling, job history and execution. A separate, optional station service bridges browser traffic to Tutti's UDP interface.

[High-level scope](../specs/L1.md) · [Acceptance criteria](../specs/L2.md) · [Screen catalog](../mocks/README.md) · [Design system](../design-system/README.md)

Each page includes editable PlantUML sources beside its figures. The tables quote the specification verbatim. Performance budgets retain their proposed status. The marker `<TO SUPPLY>` identifies a contract or decision that the specifications leave open.

| Subsystem | Feature | Requirements |
|---|---|---|
| Connection | [Verify a client](connection/verify-client/README.md) | `L2-001`, `L2-002`, `L2-036` |
| Connection | [Update the connection](connection/update-connection/README.md) | `L2-003`, `L2-004`, `L2-005` |
| Connection | [Protect a session](connection/protect-session/README.md) | `L2-006`, `L2-035`, `L2-036` |
| Workspace | [Navigate the workspace](workspace/navigate-workspace/README.md) | `L2-007`, `L2-008`, `L2-041` |
| Workspace | [Find jobs](workspace/find-jobs/README.md) | `L2-019`, `L2-020`, `L2-021`, `L2-041` |
| Workspace | [Receive job updates](workspace/receive-updates/README.md) | `L2-032`, `L2-033`, `L2-034`, `L2-037` |
| Workspace | [Adapt the workspace](workspace/adapt-workspace/README.md) | `L2-038`, `L2-039`, `L2-040` |
| Authoring | [Compose a prompt](authoring/compose-prompt/README.md) | `L2-009`, `L2-010`, `L2-011`, `L2-041` |
| Authoring | [Configure a job](authoring/configure-job/README.md) | `L2-012`, `L2-013`, `L2-014`, `L2-015`, `L2-016` |
| Authoring | [Submit a job](authoring/submit-job/README.md) | `L2-017`, `L2-018`, `L2-041` |
| Execution | [Follow a job](execution/follow-job/README.md) | `L2-022`, `L2-023`, `L2-024`, `L2-037`, `L2-042` |
| Execution | [Review an outcome](execution/review-outcome/README.md) | `L2-025`, `L2-026`, `L2-027`, `L2-037` |
| Execution | [Cancel a job](execution/cancel-job/README.md) | `L2-028`, `L2-029` |
| Execution | [Recover a connection](execution/recover-connection/README.md) | `L2-030`, `L2-031`, `L2-042` |
| Operations | [Diagnose failures](operations/diagnose-failures/README.md) | `L2-043`, `L2-037` |
| Operations | [Verify behaviour](operations/verify-behaviour/README.md) | `L2-044` |
| Operations | [Operate a Tutti node](operations/operate-node/README.md) | `L2-045`, `L2-046` |

## Shared state and ownership

The session store owns the active identity and generation. A generation change invalidates pending work before another client enters the workspace. Each verified session owns a job index keyed by full GUID. History, navigation and notifications consume that index.

The composer owns the editable draft. Submission captures a revision and transfers the returned job ID to the router. The thread owns the detail stream and its retry timer. Terminal events and cancellation responses converge on the same indexed job. The notification router consumes each accepted transition once.

## Integration decisions

| Boundary | Known contract | Detail to confirm |
|---|---|---|
| Identity | `GET /api/client` | Authentication header scheme and permitted browser origins |
| Submission | `POST /api/jobs` | Response fields identifying an existing job and mapping validation errors |
| History | Tutti scopes jobs to the current client | List and detail operations, ordering, pagination and cross-job update delivery |
| Events | `GET /api/jobs/{id}/events` | Replay position, event identity, retention and the boundary between snapshot and live updates |
| Cancellation | Tutti decides the final state | Cancellation operation, response and concurrent completion semantics |
