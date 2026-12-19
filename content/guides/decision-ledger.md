---
title: "Decision Ledger & Audit Trails"
description: "How SHA-256 hash-chained Decision Records and immutable baselines give engineering teams verifiable audit trails."
audience: "Founders, Engineering Leads, Security & Audit Reviewers"
updated: "2026-12-18"
---

When an engineering team ships agent-assisted code, Slack threads and ticket comments rarely preserve a clean record of why a specification changed, which downstream tests were reviewed, and who authorized the trade-off. The GitPMX **Decision Ledger** replaces informal sign-offs with an append-only SHA-256 hash chain.

## End-to-End Change Assurance Flow

```mermaid
flowchart TD
  subgraph P1["1. Propose and Assess"]
    direction LR
    BL[Approved Baseline] --> CP[Draft Proposal]
    CP --> RE[Ripple Assessment]
  end
  subgraph P2["2. Review and Sign-Off"]
    direction LR
    CH{Chanakya?} -->|Consent| EV[Verified Findings]
    CH -->|Skip / no consent| HS[Human Sign-Off]
    EV --> HS
  end
  subgraph P3["3. Seal and Export"]
    direction LR
    DL[SHA-256 Ledger Entry] --> EX[gitpmx.audit.v1 JSON]
  end
  P1 --> P2
  P2 --> P3
```

## How the SHA-256 Hash Chain Works

Each workspace maintains a strictly ordered sequence (`seq_num = 1, 2, 3, ...`) of Decision Ledger entries. Every entry links cryptographically to the entry before it using standard Web Crypto SHA-256 digests:

1. **Canonical JSON serialization:** Before hashing, the entry payload is serialized deterministically using RFC 8785-style rules: object keys sorted lexicographically by UTF-16 code unit, zero extraneous whitespace, `undefined` object keys omitted, and `-0` normalized to `0`.
2. **Genesis anchor:** For `seq_num = 1` in any workspace, the expected previous hash is:
   `prev_hash = SHA-256("GENESIS:" + workspace_id)`
3. **Payload digest:**
   `payload_sha256 = SHA-256(canonicalJson(payload))`
4. **Chain link:**
   `chain_hash = SHA-256(prev_hash + ":" + payload_sha256)`

Database triggers enforce append-only behavior: once inserted, ledger entries reject `UPDATE` and `DELETE` operations from workspace users and validate `seq_num`, `prev_hash`, and `chain_hash` continuity on insert.

## Ledger-First Ordering for Baselines and Assessments

Because approved baselines and persisted ripple assessments are also immutable, GitPMX appends and seals the corresponding Decision Ledger record (`baseline_approved` or `proposal_assessed`) *before* inserting the baseline or assessment row. That ordering ties both artifacts together atomically at creation time without requiring post-insert updates.

## Independent Verification (`gitpmx.audit.v1`)

Any workspace owner can inspect chain health directly in the Decision Ledger view or export a portable `gitpmx.audit.v1` JSON bundle for offline verification using standard Web Crypto APIs:

```ts
export async function verifyChainLink(
  prevHash: string,
  canonicalPayload: string,
  expectedChainHash: string,
): Promise<boolean> {
  const encoder = new TextEncoder();
  const payloadBuf = await crypto.subtle.digest("SHA-256", encoder.encode(canonicalPayload));
  const payloadSha = Array.from(new Uint8Array(payloadBuf), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

  const chainBuf = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${prevHash}:${payloadSha}`),
  );
  const actualChainHash = Array.from(new Uint8Array(chainBuf), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

  return actualChainHash === expectedChainHash;
}
```

Any single-bit edit to a summary, spec digest, timestamp, or sequence order causes `payload_sha256` and every subsequent `chain_hash` in the workspace to diverge immediately.

## Crypto-Agile Metadata and Scope

Ledger entries store algorithm metadata (`hash_alg` defaulting to `SHA-256`, plus `sig_alg` metadata reserved for detached enterprise signing receipts) so future cryptographic upgrades can coexist cleanly alongside historical records without invalidating existing chains.

> **Engineering Accuracy Note:** Hash chaining provides cryptographic **tamper-evidence** (verifiable integrity across an audit sequence). Detached third-party identity signatures are distinct from hash chaining and are tracked separately via `sig_alg` metadata.

## Next Steps

- Verify exported `gitpmx.audit.v1` bundles locally in [Offline Decision Ledger Verification](/guides/offline-verification).
- Understand how optional semantic findings tie into human ledger sign-offs in [Chanakya Consent-Gated Reviews](/guides/chanakya-reviews).
- Review tenant isolation and export controls in [Security, Isolation & Trust](/guides/security-and-trust).
