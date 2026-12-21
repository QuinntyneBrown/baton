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
