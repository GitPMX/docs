---
title: "Offline Decision Ledger Verification"
description: "Verify exported gitpmx.audit.v1 bundles independently with zero uploads at verify.gitpmx.com or standard Web Crypto SHA-256 scripts."
audience: "Security Reviewers, Auditors, Engineering Leads"
updated: "2026-12-19"
---

Exported `gitpmx.audit.v1` JSON bundles are self-contained so auditors and engineers can confirm hash-chain integrity independently of the GitPMX application. You can run that check inside the zero-upload browser verifier at [verify.gitpmx.com](https://verify.gitpmx.com) or with a short Web Crypto SHA-256 script matching the [Decision Ledger](/guides/decision-ledger) specification.

## Independent Verification Pipeline

```mermaid
flowchart LR
  EX[Export gitpmx.audit.v1 JSON] --> CH{Choose Verifier}
  CH -->|Browser Only| BV[verify.gitpmx.com Zero Upload]
  CH -->|Local Script| SC[Web Crypto SHA-256 Script]
  BV --> CA[Canonicalize Each Entry Payload]
  SC --> CA
  CA --> GN[Check genesis_hash and prev_hash]
  GN --> HS[Recompute payload_sha256 and chain_hash]
  HS --> RP[Pass or First Divergent seq_num]
```

## Option 1: Zero-Upload Browser Verifier

Open [verify.gitpmx.com](https://verify.gitpmx.com) in a modern browser and load your exported `gitpmx.audit.v1` JSON file:

- Verification executes entirely inside browser memory using standard Web Crypto APIs (`crypto.subtle.digest`).
- Bundle contents stay local on your device with zero file uploads to GitPMX servers.
- The verifier checks `seq_num` continuity, `genesis_hash`, `prev_hash`, `payload_sha256`, `chain_hash`, and `head_chain_hash`, reporting the exact `seq_num` if any field diverges.

## Option 2: Standard Web Crypto Verification Script

To verify a `gitpmx.audit.v1` bundle inside CI or an offline shell, apply the exact RFC 8785-style canonicalization and SHA-256 rules documented in [Decision Ledger & Audit Trails](/guides/decision-ledger):

1. Sort every object key lexicographically by UTF-16 code unit with zero extraneous whitespace.
2. Omit `undefined` object properties and normalize `-0` to `0`.
3. For `seq_num = 1`, compute `genesis_hash = SHA-256("GENESIS:" + workspace_id)` and require `entry.prev_hash === genesis_hash`.
4. For every subsequent entry, require sequential `seq_num` (`index + 1`) and `entry.prev_hash === previous.chain_hash`.
5. Compute `payload_sha256 = SHA-256(canonicalJson(entry.payload))` and confirm it matches `entry.payload_sha256`.
6. Compute `chain_hash = SHA-256(entry.prev_hash + ":" + entry.payload_sha256)` and confirm it matches `entry.chain_hash`.
7. Confirm the final entry's `chain_hash` matches the bundle `head_chain_hash`.

```ts
async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return Object.is(value, -0) ? "0" : JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
}

export interface LedgerEntry {
  seq_num: number;
  prev_hash: string;
  payload_sha256: string;
  chain_hash: string;
  recorded_at: string;
  hash_alg?: string;
  sig_alg?: string;
  payload: unknown;
}

export async function verifyAuditBundle(bundle: {
  workspace_id: string;
  genesis_hash: string;
  head_chain_hash: string;
  entries: LedgerEntry[];
}): Promise<{ valid: boolean; failedSeq?: number; reason?: string }> {
  const expectedGenesis = await sha256Hex(`GENESIS:${bundle.workspace_id}`);
  if (bundle.genesis_hash !== expectedGenesis) {
    return { valid: false, reason: "genesis_hash mismatch" };
  }

  let prevHash = expectedGenesis;
  for (let i = 0; i < bundle.entries.length; i += 1) {
    const entry = bundle.entries[i]!;
    if (entry.seq_num !== i + 1) {
      return { valid: false, failedSeq: entry.seq_num, reason: "non-sequential seq_num" };
    }
    if (entry.prev_hash !== prevHash) {
      return { valid: false, failedSeq: entry.seq_num, reason: "prev_hash mismatch" };
    }
    const payloadSha = await sha256Hex(canonicalJson(entry.payload));
    if (entry.payload_sha256 !== payloadSha) {
      return { valid: false, failedSeq: entry.seq_num, reason: "payload_sha256 mismatch" };
    }
    const chainHash = await sha256Hex(`${entry.prev_hash}:${payloadSha}`);
    if (entry.chain_hash !== chainHash) {
      return { valid: false, failedSeq: entry.seq_num, reason: "chain_hash mismatch" };
    }
    prevHash = chainHash;
  }

  if (bundle.entries.length > 0 && prevHash !== bundle.head_chain_hash) {
    return { valid: false, reason: "head_chain_hash mismatch" };
  }
  return { valid: true };
}
```

## Interpreting `hash_alg` and `sig_alg` Metadata

Each entry carries crypto-agile metadata fields:

- **`hash_alg`:** Defaults to `SHA-256`. Inspect this field before verifying historical or migrated bundles.
- **`sig_alg`:** Tracks detached signing metadata separately from hash chaining (none by default during Public Beta).
- **`recorded_at`:** Exact UTC timestamp bound inside the canonicalized payload so altering the timestamp breaks `payload_sha256`.

> **Engineering Accuracy Note:** Recomputing `genesis_hash`, `payload_sha256`, and `chain_hash` confirms cryptographic **tamper-evidence** across the exported sequence. Detached third-party identity signatures are tracked separately via `sig_alg`.

## Next Steps

- Review ledger-first ordering and trigger enforcement in [Decision Ledger & Audit Trails](/guides/decision-ledger).
- Run `verify_decision_ledger` from an IDE or agent workflow via the [Remote MCP Server](/guides/remote-mcp-server).
