# GitPMX Plain-Text Artifact Formats

GitPMX stores canonical product knowledge as portable plain text, never proprietary binary blobs.

## Supported Artifact Types

| Code | Artifact Type | File Extension | Purpose |
| :--- | :--- | :--- | :--- |
| `PB` | Product Brief | `.md` | Problem statement, audience, and measurable outcomes |
| `PRD` | Product Requirements Document | `.md` | Scope, success measures, and explicit non-goals |
| `REQ` | Requirement | `.md` | Atomic functional or non-functional specification |
| `US` | User Story | `.md` | Role-capability-outcome user intent |
| `BDD` | BDD Scenario | `.feature` | Executable Gherkin (`Given / When / Then`) specifications |
| `AC` | Acceptance Criteria | `.md` | Verifiable pass/fail acceptance checks |
| `FLOW` | Product Flow | `.mmd` | Canonical Mermaid flowchart source (rendered client-side in `strict` mode) |
| `DEC` | Product Decision | `.md` | Immutable architectural or product decision record |

## Project Context Files (`SOUL.md` & `TASTE.md`)

- **`SOUL.md`:** Captures product identity, target persona, core promises, and non-negotiable boundaries.
- **`TASTE.md`:** Captures UX standards, engineering preferences, and explicit "Never" anti-patterns.

Both files are SHA-256 hashed on save so every consent-gated AI review records the exact context fingerprint active during analysis.
