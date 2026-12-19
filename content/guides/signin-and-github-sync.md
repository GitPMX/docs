---
title: "Sign-In & Progressive GitHub Sync"
description: "Evaluate GitPMX using GitHub, Google, or Email/Password sign-in, then opt into repository sync scoped to a single product/ folder."
audience: "Founders, Product Managers, Engineering Teams"
updated: "2026-12-19"
---

Teams should not have to grant broad repository permissions just to evaluate a specification tool. GitPMX separates workspace sign-in from optional repository sync so you can explore the Product Tree, run the [Deterministic Ripple Engine](/concepts/deterministic-ripple), and test the [Decision Ledger](/guides/decision-ledger) before connecting any GitHub repository.

## Progressive Access Flow

```mermaid
flowchart LR
  SI[Choose Sign-In Method] --> GH[GitHub Sign-In]
  SI --> GO[Google Sign-In]
  SI --> EM[Email and Password]
  GH --> WS[Isolated Workspace]
  GO --> WS
  EM --> WS
  WS --> EV[Evaluate Specs and Baselines]
  EV --> OPT{Optional GitHub Sync}
  OPT -->|Not Connected| LOC[Stay in Workspace Only]
  OPT -->|Opt-In Scoped Sync| DIR[Sync Selected product/ Folder]
```

## Three Sign-In Methods

You can create or access a GitPMX workspace at [gitpmx.com](https://gitpmx.com) with any of three sign-in options:

| Method | Best For | Default Repository Access |
| :--- | :--- | :--- |
| **GitHub** | Founders and engineers who work alongside pull requests and code reviews | None required for initial evaluation |
| **Google** | Product Managers and stakeholders using Google Workspace accounts | None |
| **Email and Password** | Teams preferring standalone credentials or restricted identity policies | None |

Every authenticated session lands in a workspace isolated by owner-scoped Row-Level Security (RLS), as documented in [Security, Isolation & Trust](/guides/security-and-trust). Signing in does not grant write access to your source code repositories.

## Opt-In GitHub Sync Scoped to `product/`

When your team is ready to keep plain-text specifications alongside code, you can enable progressive GitHub sync for a chosen repository and restrict it strictly to a `product/` folder:

1. **Evaluate first:** Start with a starter Product Tree or import local `.md`, `.feature`, and `.mmd` files directly inside your workspace.
2. **Select one repository and folder:** When you opt in, point sync at a `product/` directory containing plain-text specs rather than exposing application source folders.
3. **Keep plain-text portability:** GitPMX syncs human-readable artifact files (`PB`, `PRD`, `REQ`, `US`, `BDD`, `AC`, `FLOW`, `DEC`) plus optional `SOUL.md` and `TASTE.md` context files.
4. **Preserve baseline discipline:** Syncing updates working draft specifications without mutating frozen Approved Baselines or altering sealed Decision Ledger rows (`seq_num`, `prev_hash`, `chain_hash`).
5. **Disconnect cleanly:** You can revoke GitHub access from workspace or GitHub settings at any time. Previously exported `gitpmx.audit.v1` JSON bundles and local plain-text artifacts remain usable outside GitPMX.

> **Evaluation Tip:** Keep `product/` limited to specification text and Mermaid flows. Never commit API keys, tokens, or private credentials into specification artifacts.

## Next Steps

- Lock your first snapshot and trace hash-chained approvals in [Decision Ledger & Audit Trails](/guides/decision-ledger).
- Connect coding agents to deterministic checks using the [Remote MCP Server](/guides/remote-mcp-server).
- Review tenant isolation and account deletion controls in [Security, Isolation & Trust](/guides/security-and-trust).
