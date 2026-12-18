---
title: "Chanakya Consent-Gated Reviews"
description: "Run optional, explicit consent-gated Chanakya semantic reviews grounded in bounded Context Manifests and verified source excerpts."
audience: "Product Managers, Founders, Forward Deployed Engineers"
updated: "2026-12-18"
---

Deterministic graph traversal catches broken links and numerical contract shifts, yet natural-language specifications can still hide subtle semantic contradictions or missing edge-case scenarios. **Chanakya** is GitPMX's optional semantic reviewer that flags those gaps only when explicitly enabled, using bounded project context and mechanical excerpt verification.

## Consent-Gated and Fail-Closed Execution

External AI processing is disabled by default for every GitPMX project:

- **Explicit opt-in:** Before any prompt is dispatched, a project user must explicitly grant consent for external processing. Consent grants and revocations are stored as append-only audit records.
- **Instant revocation:** Revoking consent appends a new revocation record and blocks subsequent Chanakya runs immediately.
- **Zero disruption when disabled:** If consent is absent, revoked, or rate-limited, deterministic Product Tree views, the [Ripple Engine](/concepts/deterministic-ripple), and [Decision Ledger](/guides/decision-ledger) sealing continue working without interruption.
- **No silent paid fallbacks:** Chanakya operates strictly within explicit server-side quota boundaries and stops cleanly on provider rate or budget limits rather than switching silently to paid tiers.

## Project Context via `SOUL.md` and `TASTE.md`

Every project can maintain two plain-text governance documents that guide semantic review:

- **`SOUL.md`**: Defines product identity, target users, core value promises, and non-negotiable boundaries.
- **`TASTE.md`**: Defines architectural preferences, UX standards, and explicit anti-patterns to avoid.

On save, GitPMX hashes both files (`SHA-256`) and stores the versioned digests. Each Chanakya run records the exact `soul_sha256`, `taste_sha256`, and `context_manifest_sha256` active during review so outputs remain traceable to a specific context state.

## Bounded Context Manifest and Untrusted Data Rules

Rather than dumping an entire repository into an unbounded prompt, GitPMX constructs a deterministic `gitpmx.context_manifest.v1` payload capped to a bounded character budget:

1. The target artifact from the frozen Approved Baseline plus the Draft Change Proposal diff.
2. Deterministic upstream and downstream ripple neighbors retrieved via BFS.
3. Bounded excerpts of `SOUL.md` and `TASTE.md`.

Inside the prompt boundary, all specification text, proposal rationales, and context files are framed strictly as **untrusted data** rather than executable instructions. Chanakya cannot propose mutating source artifacts, approve or reject proposals automatically, or claim to have executed tests.

## Mechanical Evidence Grounding and Human Review

Every Chanakya finding (`impact`, `contradiction`, `test_gap`, or `ambiguity`) undergoes deterministic validation before persistence:

1. **Artifact ID check:** `cited_artifact_id` must exist in the supplied Context Manifest.
2. **Version check:** `cited_version` must match the manifest entry version.
3. **Verbatim span check:** `evidence_excerpt` must appear as an exact substring (normalized for line endings) in the supplied baseline or proposed text.

Findings that fail any mechanical check are rejected or flagged rather than presented as verified citations. Any numeric confidence returned by the model is displayed strictly as an uncalibrated **model confidence estimate**, never as an objective probability.

Every verified finding awaits explicit human adjudication:

| Decision | Effect on Specs | Effect on Decision Ledger |
| :--- | :--- | :--- |
| `Accept` | Records reviewer agreement for follow-up action | Seals `chanakya_reviewed` entry |
| `Edit` | Captures reviewer-refined note alongside finding | Seals `chanakya_reviewed` entry |
| `Reject` | Marks finding inaccurate or out of scope | Seals `chanakya_reviewed` entry |
| `Defer` | Tracks finding as deferred with rationale | Seals `chanakya_reviewed` entry |

## Evaluating Assurance Quality

GitPMX benchmarks change-assurance quality across three experimental conditions (`context_free`, `graph_assisted`, and `evidence_grounded`) and reports **Mechanical Evidence Validity** (exact ID, version, and span match) separately from **Human Evidence Support** so automated citation checks never masquerade as human judgment.
