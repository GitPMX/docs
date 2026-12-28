# Security & Privacy Overview

GitPMX is currently in **Public Beta** and operated by founder **[Sai Srikanth Madugula](https://www.saimadugula.com)**.

## Security Model

- **Tenant Isolation:** Every workspace table enforces PostgreSQL Row-Level Security (`owner_id = auth.uid()` / `owns_project(project_id)`).
- **Deterministic Core:** Product Tree rendering (`securityLevel: "strict"`), BFS ripple traversal, immutable baselines, and SHA-256 ledger verification run with zero external AI calls.
- **Consent-Gated Optional AI:** External AI analysis is disabled by default until a user grants explicit consent. Server-side quota caps and strict zero-paid-fallback rules apply.
- **Account & Data Deletion:** Users can export workspace data or permanently delete their account and all associated records from **Settings**.

## Reporting a Vulnerability

Please report security issues privately to `support@gitpmx.com` (do not open public GitHub issues for unpatched vulnerabilities).
