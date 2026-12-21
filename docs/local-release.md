# Verify the local release

Baton serves static files. The browser connects directly to Tutti. Run commands at the repository root using Node 24 and Chrome. Enable the repository hooks with `git config core.hooksPath .githooks`. The commit hook advances the app version. The deployment hook targets an installed Windows host. For Windows setup see [Local deployment](implementation-plan.md#local-deployment).

## Existing macOS gateway

The installed gateway uses the current user's `~/Library/Application Support/Baton/wwwroot` directory. It selects Baton by SNI and Host on the shared loopback listener. Use separate trusted certificates for baton.local and tutti.local. Both names must resolve to loopback. The gateway must read the index on each request and return it for application routes. The installed wrapper is [gateway.mjs](../tools/local/gateway.mjs). It loads Tutti’s gateway module and certificates relative to the installation directory. When upgrading an older wrapper, back up the installed file before copying the new one to `~/Library/Application Support/Baton/gateway.mjs` and restarting the service. Keep the private keys in Tutti’s TLS directory.

Use the matching static stylesheet directly because the local security policy blocks inline load handlers.

```sh
npm --prefix frontend ci
npm --prefix tools/local/device ci
npm test
npm --prefix frontend run check:e2e
node tools/trace.mjs --release
npm run build
export NODE_USE_SYSTEM_CA=1
node tools/local/publish.mjs
npm --prefix frontend run test:deployed
(cd frontend && npx playwright test e2e --reporter=line)
```

The publisher checks the version and stylesheet, copies new hashed assets, saves the active index as `previous-index.html` beside wwwroot and replaces the index atomically. It checks the bytes returned over trusted HTTPS and restores the active index on verification failure. For an explicit rollback run `node tools/local/publish.mjs --rollback`. Publish the passing build again with `node tools/local/publish.mjs`. Preserve the previous assets until rollback is no longer required. Do not disable certificate checks.

Inspect the service using `launchctl print system/to.baton.boot.gateway` and name registration using `launchctl print system/to.baton.boot.mdns`. The gateway also serves Tutti. Only restart during an idle period. Confirm the running process belongs to this installation, send SIGTERM to the gateway, and confirm launchd starts a new PID. Verify both hosts after restart. The Tutti application on this Mac starts at login.

## Verification

Run `npm --prefix frontend run benchmark` on a four-core, 8 GiB machine after building and installing Chromium with `cd frontend && npx playwright install --with-deps chromium` in a subshell. Use one worker. The benchmark serves the compiled assets on loopback with controlled Tutti data. The sustained case takes over eight minutes. Results use the nearest-rank 95th percentile.

Run `NODE_USE_SYSTEM_CA=1 node tools/local/worker/browser.mjs` for the isolated integration suite. This requires the sibling Tutti checkout and .NET 10. It exercises an isolated service and simulated worker, including Git push decisions. It does not qualify as a real worker result.

Run `NODE_USE_SYSTEM_CA=1 node tools/local/live.mjs` for the installed services. This submits real jobs and can consume agent quota. Use a local owner session with no connected peers, a working Codex worker and Git, Chrome, and the existing local Tutti TLS files. No token is passed on the command line. The harness creates disposable clients scoped to https://baton.local, hosts an empty read-only Git repository on loopback and checks both text and schema output without pushing. A missing ref intentionally fails a checkout. The harness checks real notifications in a background tab, microphone denial in a temporary profile and virtual screen reader output. Check assistive technology manually as well. The suite revokes the disposable clients. The local Tutti ledger retains the test jobs. If interrupted, revoke the affected Baton QA clients and cancel only their unfinished jobs in Tutti.

Keep live results separate from simulated errors, permission responses and performance fixtures. Record the release version, commit, tested browser, test counts, timings, restart and rollback results. Keep tokens, raw messages, outputs, recordings and private host data out of reports.
