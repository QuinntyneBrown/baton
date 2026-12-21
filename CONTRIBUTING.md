# Contributing to Baton

Start with the [quickstart](README.md#quickstart) and the [code of conduct](CODE_OF_CONDUCT.md).
For sensitive reports, follow the [security policy](SECURITY.md) before sharing details.

## Find or propose work

1. Run `npm run issues` from the repository root and search for related work.
2. If the work is new, copy the [issue template](docs/issues/TEMPLATE.md) into
   `docs/issues/`. Follow the [numbering and metadata rules](docs/issues/README.md).
   We do not use GitHub Issues.
3. Describe the expected outcome and how to verify it. Link the relevant
   [journey](docs/journeys.md) and [requirements](docs/specs/L2.md) when applicable.

## Make and verify the change

Create a branch and keep the change focused. Check the parts you touched.

| Change | How to verify it |
| --- | --- |
| Requirements or design | Follow links between the journey, requirement, and design. Flag unresolved decisions. |
| Screen or component | Open the local gallery or component library. Check light and dark themes, narrow and wide screens, and keyboard navigation. |
| Screen state | Keep the [manifest](docs/mocks/manifest.json), [gallery](docs/mocks/index.html), and [coverage table](docs/mocks/README.md) in sync. |
| Issue or viewer | Run `npm run issues`, open the viewer, and check search, status, and document links. |
| Documentation | Preview the Markdown and follow changed links from the file that contains them. |

Use fictional data in examples and screenshots. Leave generated caches out of commits.

## Open a pull request

Link the Markdown issue by path, describe the change, and include the checks you ran.
For visual changes, include before and after screenshots. Update the issue checklist
to reflect the work completed. Check for numbering conflicts before merging.
