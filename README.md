<p align="center">
  <img src="docs/assets/baton.svg" width="112" height="112" alt="Baton logo">
</p>

<h1 align="center">Baton</h1>

<p align="center">
  A chat client for Tutti. Send a job, follow its progress, and read the result in one thread.
</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="SUPPORT.md">Support</a> ·
  <a href="LICENSE">MIT license</a>
</p>

Baton turns each message into a job for a computer on your network. For example,
you might ask Tutti to review a change, watch the job move from queued to running,
then open the completed thread to read the review. The Angular client
connects directly to Tutti, which handles authentication, scheduling, execution,
and job history.

**Project status** — The Angular build verifies a Tutti identity, restores access on reload, supports both themes and signs out offline. Job submission is still in development.
The [local deployment instructions](docs/implementation-plan.md#local-deployment)
cover [Baton](https://baton.local). The [implementation backlog](docs/issues/README.md#implementation-backlog)
tracks the remaining workspace, job flows and release verification.
The separate HTML previews use sample data and need no Tutti server or credentials.

## Quickstart

Clone the repository or download and extract a copy.

```sh
git clone https://github.com/QuinntyneBrown/baton.git
cd baton
```

### Explore the screens

1. Open [docs/mocks/index.html](docs/mocks/index.html) from your local copy in a browser.
2. In the gallery, open **New job**, then explore **Job thread** in the running and succeeded states.
3. Use the bottom bar to compare states. Press `t` to switch between light and dark themes.

Open [docs/design-system/index.html](docs/design-system/index.html) locally to inspect
individual components, typography, and colors.

### Browse the backlog

With Node.js and npm installed, run this command from the repository root.

```sh
npm run issues
```

Open the [local viewer](http://127.0.0.1:4321/) and press `/` to search.
The viewer reloads when you edit the Markdown files. Press Ctrl+C to stop it.
For an offline option, see the [viewer instructions](docs/issues/README.md).

## Documentation

| Start here | What you’ll find |
| --- | --- |
| [User journeys](docs/journeys.md) | How people connect, submit work, and check results |
| [Product scope](docs/specs/L1.md) | What Baton and Tutti each handle |
| [Detailed requirements](docs/specs/L2.md) | Acceptance criteria and traceability |
| [Detailed designs](docs/detailed-designs/README.md) | Proposed client behavior, diagrams, and open decisions |
| [Screen catalog](docs/mocks/README.md) | Pages, dialogs, notifications, and their states |
| [Design system](docs/design-system/README.md) | Tokens, components, and usage examples |

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md).
We track work in [Markdown files](docs/issues/README.md) instead of GitHub Issues.
See [Support](SUPPORT.md) for troubleshooting and [Security](SECURITY.md) to report a vulnerability privately.

## License

Baton uses the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md)
for bundled material with its own license.
