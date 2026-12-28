---
title: "Security, Isolation & Trust"
description: "How GitPMX isolates tenant workspaces, enforces explicit AI consent, maintains verifiable audit logs, and protects user data."
audience: "Founders, Security Reviewers, Engineering Teams"
updated: "2026-12-18"
---

GitPMX is operated by founder [Sai Srikanth Madugula](https://www.saimadugula.com) and designed around a simple boundary: your product specifications belong to your workspace, core deterministic checks execute without external AI calls, and every change-assurance record can be exported in open plain-text formats.

## Tenant Isolation and Access Controls

All authenticated workspace tables enforce PostgreSQL Row-Level Security (RLS) tied directly to the authenticated owner account:

- Workspaces, projects, artifacts, links, approved baselines, draft change proposals, ripple assessments, project context files, and Decision Ledger entries are scoped to owning user accounts.
- Artifacts enforce plain-text storage caps so workspaces remain lightweight, versionable, and free of opaque binary payloads.
- Server-side handlers verify authenticated bearer claims before executing mutations or accessing scoped project resources.

## Explicit AI Consent and Zero-Leakage Practices

Optional AI assistance in GitPMX follows a strict consent and isolation model:

- **Disabled by default:** External model processing does not run unless a user grants project-level consent. Consent state is stored in an append-only audit log and can be revoked at any time from workspace Settings.
- **Bounded manifests:** Only the target artifact, deterministic ripple neighbors, and bounded `SOUL.md` / `TASTE.md` excerpts are included in a Chanakya review manifest.
- **No workspace content in telemetry:** Aggregate usage analytics and error diagnostics mask form inputs and exclude specification prose, artifact editors, and Decision Ledger payloads.
- **Credential hygiene:** API keys and service credentials remain strictly server-side and are never embedded in client bundles, exported `gitpmx.audit.v1` JSON files, or documentation.

## Cryptographic Integrity and Data Portability

- **Append-only audit tables:** Approved baselines, consent records, and Decision Ledger rows block `UPDATE` and `DELETE` operations at the database trigger layer for standard workspace sessions.
- **Portable open formats:** Export your specifications as standard Markdown (`.md`), Gherkin (`.feature`), and Mermaid (`.mmd`) alongside verifiable `gitpmx.audit.v1` JSON chains at any time.
- **Client-side diagram safety:** Mermaid diagrams render in strict security mode without executing arbitrary embedded scripts.

## Account Deletion and Vulnerability Reporting

- **Full account erasure:** Account owners can export their workspace records or permanently delete their account and associated project data from workspace Settings.
- **Responsible disclosure:** If you discover a security or privacy issue, report it privately to `support@gitpmx.com`. Please avoid opening public GitHub issues for unpatched vulnerabilities.

## Public Beta Notice and Legal Policies

GitPMX is currently offered in Public Beta on an "AS IS" and "AS AVAILABLE" basis without an uptime SLA. Keep regular local exports of your plain-text artifacts and `gitpmx.audit.v1` bundles.

- Read our [Terms of Service](https://gitpmx.com/terms)
- Read our [Privacy Policy](https://gitpmx.com/privacy)
