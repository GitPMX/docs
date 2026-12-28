# GitPMX Documentation & Public Issue Tracker

Welcome to the official public documentation for **GitPMX** (`https://gitpmx.com`) — an Audit-Grade Spec & Decision Ledger for AI-Native Product Engineering.

> **Status:** Public Beta · **Website:** https://gitpmx.com · **LLM Reference:** https://gitpmx.com/llms.txt · **Contact:** `support@gitpmx.com`

## Why Product Managers & Engineering Teams Use GitPMX

1. **Interactive Product Tree:** Author and link Product Briefs (`PB`), PRDs (`PRD`), Requirements (`REQ`), User Stories (`US`), Gherkin BDD features (`BDD`), Acceptance Criteria (`AC`), Mermaid Flows (`FLOW`), and Decisions (`DEC`) in plain text.
2. **Deterministic Ripple Engine:** Cycle-safe, bounded Breadth-First Search computes exact upstream and downstream impact in milliseconds with zero AI dependency.
3. **Immutable Approved Baselines & Draft Change Proposals:** Lock approved specs before evaluating proposed edits without mutating live baselines.
4. **Tamper-Evident SHA-256 Decision Ledger:** Every approval, baseline freeze, ripple assessment, and human review is canonically serialized (RFC 8785-style) and hash-chained in PostgreSQL and verifiable client-side via Web Crypto.
5. **Consent-Gated AI Review (`Chanakya`) & `SOUL.md` / `TASTE.md`:** Inject hashed project context, verify every AI citation mechanically against exact source excerpts, and record explicit Accept / Edit / Reject / Defer human decisions.
6. **Reproducible PM Evals:** Benchmark change-impact accuracy across three experimental conditions (`context_free`, `graph_assisted`, `evidence_grounded`).

## Documentation Index

- **[Plain-Text Artifact Formats](./docs/SPEC_FORMAT.md)** — Canonical `.md`, `.feature`, `.mmd`, `SOUL.md`, and `TASTE.md` conventions.
- **[Decision Ledger Verification Spec (RFC 8785 + SHA-256)](./docs/VERIFICATION_RFC8785.md)** — How to independently verify exported `gitpmx.audit.v1` JSON bundles.
- **[PM Evals Methodology](./docs/BENCHMARK_METHODOLOGY.md)** — Metrics (`Precision@K`, `Recall@K`, `F1@K`, Mechanical Evidence Validity) and experimental design.
- **[Security & Privacy](./docs/SECURITY.md)** — Isolation model, consent-gated external AI policy, and vulnerability reporting.
- **[Public Changelog](./docs/CHANGELOG.md)** — Release history during Public Beta.
- **[llms.txt](./llms.txt)** — Machine-readable summary for AI assistants and search engines.

## Feedback & Bug Reports

Have feedback, a bug report, or a feature idea?
- Open an issue right here in **[GitPMX/docs/issues](https://github.com/GitPMX/docs/issues)**.
- Email us directly at `support@gitpmx.com` or reach founder [Sai Srikanth Madugula](https://www.saimadugula.com) at `sai@gitpmx.com`.
