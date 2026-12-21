# Verify behaviour

## Overview

Baton links each feature to a testable specification.

An acceptance scenario checks one observable outcome. A trace connects that scenario to a numbered criterion in the Baton specification. A maintainer uses the trace to locate missing coverage before implementing a change.

## Description

- **`CoverageReport`** — lists missing and unresolved cases. Its entry point is `review(): void`.
- **`TraceCheck`** — compares test metadata with the specification. Its entry point is `check(files: File[]): Finding[]`.
- **`Criterion`** — identifies one numbered scenario. Its entry point is `key(): string`.

The check parses level-two headings and numbered acceptance criteria from [the specification](../../../specs/L2.md). Each test file begins with comment lines for `Acceptance Test`, `Traces to` and `Description`. The trace lists one or more exact identifiers. A case name includes its identifier and criterion ordinal. For example, `L2-018.2` identifies the accepted submission case.

The checker rejects unknown references and reports uncovered criteria by identifier and ordinal. A maintainer checks ordinal changes against the scenario text after specification edits. A failing run records the expected missing behaviour before implementation. The same case then runs against the change. Fixture or setup failures do not establish behavioural coverage. Node runs tooling cases and Angular Vitest runs browser-component cases. The root test script checks case names and the manifest against the explicit coverage gaps in tools/uncovered.json. Remove a gap when its named case passes. Release mode rejects all gaps.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-044` | `L1-016` | Write a failing acceptance test for each behaviour before implementing it. |

## Diagrams

### System context

The test runner runs acceptance scenarios. Baton acceptance checks presents the result to the maintainer.

![System context — Verify behaviour](diagrams/c4-context.png)

### Containers

The acceptance checks invoke the local test runner.

![Containers — Verify behaviour](diagrams/c4-container.png)

### Components

`CoverageReport` lists missing and unresolved cases. `TraceCheck` compares test metadata with the specification.

![Components — Verify behaviour](diagrams/c4-component.png)

### Class structure

`TraceCheck` uses `Criterion`, which identifies one numbered scenario.

![Class structure — Verify behaviour](diagrams/class-structure.png)

### Behaviour — Check coverage

The report distinguishes missing cases from invalid references.

![Behaviour — Check coverage — Verify behaviour](diagrams/sequence-check-coverage.png)

### Behaviour — Prove behaviour

The same scenario provides evidence before and after implementation.

![Behaviour — Prove behaviour — Verify behaviour](diagrams/sequence-prove-behaviour.png)

## Release evidence

A new browser context connects to the two installed HTTPS origins. Owner access issues short-lived clients in a separate request context. Client actions go through Baton. Check response identity, route and version, reject redirects, worker interception and unexpected origins, and never log bodies or credentials. Run harmless local worker requests with no push, including a private temporary Git repository. Always cancel unfinished test jobs and revoke disposable tokens. A missing case, cleanup failure or device check prevents a passing report. Keep controlled fixtures separate.
