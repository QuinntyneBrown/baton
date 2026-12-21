# Support

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| Connect has no styling or a reload returns 404 | Verify both local certificates, the SPA fallback and the deployed version. Follow the [release and rollback steps](docs/local-release.md). |
| Tutti rejects a client | Confirm the address and allow exactly https://baton.local for that client. Replace a revoked token. Wait for the countdown after a rate limit. |
| Updates stop | Open Connection, choose Check and verify network access. Reopen the job if the stream stays disconnected. Check history before retrying an uncertain send. |
| A job stays queued | Check the requested capabilities, prerequisites, available agents and open slots in Tutti. |
| GitHub displays HTML source | Download the repository and open `docs/mocks/index.html` locally. Keep the directory structure intact. |
| A preview does not submit a job | Use the state bar to view the next screen. The previews simulate job states with sample data. |
| Port 4321 is busy | In PowerShell, run `$env:PORT = "4322"` and then `npm run issues`. Open the address printed by the server. |
| Node.js is unavailable | Open [the viewer](tools/issues-viewer/index.html) locally and select the repository or its `docs` directory. Select it again after reloading. |
| The backlog appears empty | Check the filters and the files in `docs/issues/`. The viewer skips the README and template. |

## Diagnostics

Record the version shown on Connect or Connection. In the affected tab, inspect `performance.getEntriesByName("baton.operation").map(entry => entry.detail)` for recent operation status, timing and retry counts. These records are in memory and clear on session change. Share only the affected operation, version and status. Never include token values, request headers, full browser storage, job content or network captures.

## Report a bug or suggest a feature

Follow the [contribution guide](CONTRIBUTING.md) to add a Markdown issue.
For bugs, include the page or command, steps to reproduce, expected result,
actual result, and browser or Node.js version. For features, describe the
task you want to complete and where the current design falls short.

Report [security concerns](SECURITY.md) and [conduct concerns](CODE_OF_CONDUCT.md) privately.
