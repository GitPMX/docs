---
title: "GitPMX Quickstart"
description: "Deterministic checks first. Optional AI second. Author plain-text specs, map dependency ripples, and seal verifiable Decision Records."
audience: "Founders, Product Managers, Forward Deployed Engineers"
updated: "2026-12-18"
---

**Deterministic checks first. Optional AI second.**

GitPMX is an audit-grade specification and decision ledger built for founders, Product Managers (PMs), and Forward Deployed Engineers (FDEs). As coding agents accelerate implementation, product risk shifts upstream: keeping requirements, acceptance tests, workflows, and engineering decisions aligned before code changes ship.

GitPMX stores product knowledge as portable plain-text artifacts connected in an interactive dependency tree. Deterministic graph checks run locally and repeatably without external AI calls, while optional Chanakya semantic reviews operate only after explicit project consent.

## Plain-Text Artifact Model

Every workspace connects eight canonical plain-text artifact types plus two project-level context files:

| Code | Artifact Type | Format | Role in the Product Tree |
| :--- | :--- | :--- | :--- |
| `PB` | Product Brief | `.md` | Core problem statement, target audience, and measurable outcomes |
| `PRD` | Product Requirements Document | `.md` | Scope boundaries, functional expectations, and non-goals |
| `REQ` | Requirement | `.md` | Atomic behavioral or system constraint linked to tests |
| `US` | User Story | `.md` | Role, capability, and expected user value |
| `BDD` | Behavior-Driven Scenario | `.feature` | Executable Gherkin `Given / When / Then` test specification |
| `AC` | Acceptance Criteria | `.md` | Verifiable pass/fail conditions for release readiness |
| `FLOW` | Product Flow | `.mmd` | Canonical Mermaid workflow or state transition diagram |
| `DEC` | Product Decision | `.md` | Architectural or product trade-off bound to the ledger |

Projects also support two optional context files:

- `SOUL.md`: Captures product identity, target persona, and non-negotiable promises.
- `TASTE.md`: Captures UX standards, engineering preferences, and explicit anti-patterns.

## Four-Step Quickstart Workflow

1. **Create a workspace at [gitpmx.com](https://gitpmx.com).** Start from a starter Product Tree or import existing Markdown, Gherkin `.feature`, and Mermaid `.mmd` specifications.
2. **Freeze an Approved Baseline.** Lock a verified snapshot of your artifacts and dependency edges so proposed edits never mutate approved production specs in place.
3. **Open a Draft Change Proposal and run Ripple Analysis.** Modify a requirement or workflow inside a proposal and inspect every upstream and downstream neighbor flagged by the [Deterministic Ripple Engine](/concepts/deterministic-ripple).
4. **Seal the decision in the Ledger.** Record human sign-off or optional [Chanakya review outcomes](/guides/chanakya-reviews) inside the hash-chained [Decision Ledger](/guides/decision-ledger), then export `gitpmx.audit.v1` JSON bundles whenever an independent audit trail is needed.

## Example Spec Frontmatter and Links

Plain-text artifacts remain readable by both humans and coding agents:

```markdown
# REQ-014: Consent-Gated External Review

- Status: approved
- Depends On: PRD-002, DEC-004
- Verified By: BDD-014.feature, AC-014.md

External model calls MUST fail closed when active user consent is absent or revoked.
```

## Where to Go Next

- [Deterministic Ripple Engine](/concepts/deterministic-ripple): Trace upstream and downstream dependencies and catch contract drift without AI.
- [Sign-In & Progressive GitHub Sync](/guides/signin-and-github-sync): Start with GitHub, Google, or Email/Password and opt into `product/` folder sync when ready.
- [Decision Ledger & Audit Trails](/guides/decision-ledger): Inspect SHA-256 hash chaining and ledger-first baseline sealing.
- [Offline Decision Ledger Verification](/guides/offline-verification): Verify exported `gitpmx.audit.v1` bundles locally at `verify.gitpmx.com` or with Web Crypto.
- [Chanakya Consent-Gated Reviews](/guides/chanakya-reviews): Add evidence-grounded semantic reviews backed by `SOUL.md` and `TASTE.md`.
- [Remote MCP Server](/guides/remote-mcp-server): Call four deterministic tools over stateless Streamable HTTP at `https://mcp.gitpmx.com/mcp`.
- [Security, Isolation & Trust](/guides/security-and-trust): Review tenant isolation, explicit consent rules, and legal disclosures.
