---
title: "Offline Decision Ledger Verification"
description: "Verify exported gitpmx.audit.v1 bundles independently with zero uploads at verify.gitpmx.com or standard Web Crypto SHA-256 scripts."
audience: "Security Reviewers, Auditors, Engineering Leads"
updated: "2026-12-28"
---

Exported `gitpmx.audit.v1` JSON bundles are self-contained so auditors and engineers can confirm hash-chain integrity independently of the GitPMX application. You can run that check inside the zero-upload browser verifier at [verify.gitpmx.com](https://verify.gitpmx.com) or with a short Web Crypto SHA-256 script matching the [Decision Ledger](/guides/decision-ledger) specification.

## Independent Verification Pipeline

```mermaid
flowchart TD
  EX[Export gitpmx.audit.v1 JSON] --> CH{Verifier?}
  CH -->|Browser| BV[verify.gitpmx.com]
  CH -->|Local CLI| SC[Web Crypto Script]
  subgraph CHK["Hash-Chain Verification"]
    direction LR
    CA[Canonicalize Payload] --> GN[Check genesis/prev_hash]
    GN --> HS[Recompute SHA-256]
  end
  BV --> CHK
  SC --> CHK
  CHK --> RP[Pass or First Bad seq_num]
```

## Option 1: Zero-Upload Browser Verifier

Open [verify.gitpmx.com](https://verify.gitpmx.com) in a modern browser and load your exported `gitpmx.audit.v1` JSON file:

- Verification executes entirely inside browser memory using standard Web Crypto APIs (`crypto.subtle.digest`).
- Bundle contents stay local on your device with zero file uploads to GitPMX servers.
- The verifier checks `seq_num` continuity, `genesis_hash`, `prev_hash`, `payload_sha256`, `chain_hash`, and `head_chain_hash`, reporting the exact `seq_num` if any field diverges.

## Option 2: Standard Web Crypto Verification Script

To verify a `gitpmx.audit.v1` bundle inside CI or an offline shell, apply the exact RFC 8785-style canonicalization and SHA-256 rules documented in [Decision Ledger & Audit Trails](/guides/decision-ledger):

1. Sort every object key lexicographically by UTF-16 code unit with zero extraneous whitespace.
2. Omit `undefined` object properties, map `undefined` array elements to `null`, reject non-finite numbers, and normalize `-0` to `0`.
3. For `seq_num = 1`, compute `genesis_hash = SHA-256("GENESIS:" + workspace_id)` and require `entry.prev_hash === genesis_hash`.
4. For every subsequent entry, require sequential `seq_num` (`index + 1`), matching `workspace_id`, and `entry.prev_hash === previous.chain_hash`.
5. Extract the 15 flat `gitpmx.decision.v1` payload fields directly from `entry`, compute `payload_sha256 = SHA-256(canonicalJson(payload))`, and confirm it matches `entry.payload_sha256`.
6. Compute `chain_hash = SHA-256(entry.prev_hash + ":" + payload_sha256)` and confirm it matches `entry.chain_hash`.
7. Confirm `bundle.entries` is non-empty, `bundle.entry_count` matches `bundle.entries.length`, and the final entry's `chain_hash` matches `bundle.head_chain_hash`.

The 15 hashed flat `gitpmx.decision.v1` payload fields on each entry are `schema_version`, `workspace_id`, `seq_num`, `spec_id`, `spec_key`, `spec_version`, `spec_content_sha256`, `decision_type`, `actor_id`, `actor_role`, `summary`, `ripple_impact`, `agent_diff_ref`, `eval_result`, and `recorded_at`. Chain and metadata fields (`prev_hash`, `payload_sha256`, `chain_hash`, `hash_alg`, and `sig_alg`) sit alongside them on the entry and stay outside `payload_sha256`.

```ts
const BUNDLE_VERSION = "gitpmx.audit.v1";
const DECISION_SCHEMA_VERSION = "gitpmx.decision.v1";
const DEFAULT_HASH_ALG = "SHA-256";

export type JsonRecord = Record<string, unknown>;

export interface DecisionPayload {
  schema_version: typeof DECISION_SCHEMA_VERSION;
  workspace_id: string;
  seq_num: number;
  spec_id: string;
  spec_key: string;
  spec_version: number;
  spec_content_sha256: string;
  decision_type: string;
  actor_id: string;
  actor_role: string;
  summary: string;
  ripple_impact: JsonRecord | null;
  agent_diff_ref: JsonRecord | null;
  eval_result: JsonRecord | null;
  recorded_at: string;
}

export interface LedgerEntry extends DecisionPayload {
  prev_hash: string;
  payload_sha256: string;
  chain_hash: string;
  hash_alg?: string | null;
  sig_alg?: string | null;
}

export interface AuditBundle {
  bundle_version: typeof BUNDLE_VERSION;
  exported_at: string;
  workspace_id: string;
  genesis_hash: string;
  entry_count: number;
  head_chain_hash: string;
  verified_at_export: boolean;
  entries: LedgerEntry[];
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function canonicalJson(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(`Cannot canonicalize non-finite number: ${String(value)}`);
    }
    return Object.is(value, -0) ? "0" : JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? "null" : canonicalJson(item))).join(",")}]`;
  }
  if (typeof value === "object") {
    const record = value as JsonRecord;
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
  }
  throw new Error(`Unsupported value type in canonicalJson: ${typeof value}`);
}

function extractDecisionPayload(entry: LedgerEntry): DecisionPayload {
  return {
    schema_version: entry.schema_version,
    workspace_id: entry.workspace_id,
    seq_num: entry.seq_num,
    spec_id: entry.spec_id,
    spec_key: entry.spec_key,
    spec_version: entry.spec_version,
    spec_content_sha256: entry.spec_content_sha256,
    decision_type: entry.decision_type,
    actor_id: entry.actor_id,
    actor_role: entry.actor_role,
    summary: entry.summary,
    ripple_impact: entry.ripple_impact,
    agent_diff_ref: entry.agent_diff_ref,
    eval_result: entry.eval_result,
    recorded_at: entry.recorded_at,
  };
}

export async function verifyAuditBundle(
  bundle: AuditBundle,
): Promise<{ valid: boolean; failedSeq?: number; reason?: string }> {
  if (bundle.bundle_version !== BUNDLE_VERSION) {
    return { valid: false, reason: "unsupported bundle_version" };
  }

  const expectedGenesis = await sha256Hex(`GENESIS:${bundle.workspace_id}`);
  if (bundle.genesis_hash !== expectedGenesis) {
    return { valid: false, reason: "genesis_hash mismatch" };
  }

  if (bundle.entries.length === 0 || bundle.entry_count !== bundle.entries.length) {
    return { valid: false, reason: "invalid entry_count" };
  }

  let prevHash = expectedGenesis;
  for (let i = 0; i < bundle.entries.length; i += 1) {
    const entry = bundle.entries[i]!;
    const hashAlg = entry.hash_alg ?? DEFAULT_HASH_ALG;
    if (hashAlg !== DEFAULT_HASH_ALG) {
      return { valid: false, failedSeq: entry.seq_num, reason: "unsupported hash_alg" };
    }
    if (entry.schema_version !== DECISION_SCHEMA_VERSION) {
      return { valid: false, failedSeq: entry.seq_num, reason: "unsupported schema_version" };
    }
    if (entry.workspace_id !== bundle.workspace_id) {
      return { valid: false, failedSeq: entry.seq_num, reason: "workspace_id mismatch" };
    }
    if (entry.seq_num !== i + 1) {
      return { valid: false, failedSeq: entry.seq_num, reason: "non-sequential seq_num" };
    }
    if (entry.prev_hash !== prevHash) {
      return { valid: false, failedSeq: entry.seq_num, reason: "prev_hash mismatch" };
    }
    const payload = extractDecisionPayload(entry);
    if (Object.values(payload).some((value) => value === undefined)) {
      return { valid: false, failedSeq: entry.seq_num, reason: "missing required payload field" };
    }
    const payloadSha = await sha256Hex(canonicalJson(payload));
    if (entry.payload_sha256 !== payloadSha) {
      return { valid: false, failedSeq: entry.seq_num, reason: "payload_sha256 mismatch" };
    }
    const chainHash = await sha256Hex(`${entry.prev_hash}:${payloadSha}`);
    if (entry.chain_hash !== chainHash) {
      return { valid: false, failedSeq: entry.seq_num, reason: "chain_hash mismatch" };
    }
    prevHash = chainHash;
  }

  if (prevHash !== bundle.head_chain_hash) {
    return { valid: false, reason: "head_chain_hash mismatch" };
  }
  return { valid: true };
}
```

This illustrative script checks canonical payload hashing and chain linkage. The browser verifier at [verify.gitpmx.com](https://verify.gitpmx.com) also enforces the 5 MB bundle size limit, strict field types, and lowercase 64-character hex formatting for `spec_content_sha256`.

## Interpreting `hash_alg` and `sig_alg` Metadata

Each entry carries crypto-agile metadata fields:

- **`hash_alg`:** Defaults to `SHA-256`. Inspect this field before verifying historical or migrated bundles.
- **`sig_alg`:** Tracks detached signing metadata separately from hash chaining (`null` or absent by default during Public Beta).
- **`recorded_at`:** Exact UTC timestamp bound inside the canonicalized payload so altering the timestamp breaks `payload_sha256`.

> **Engineering Accuracy Note:** Recomputing `genesis_hash`, `payload_sha256`, and `chain_hash` confirms cryptographic **tamper-evidence** across the exported sequence. Detached third-party identity signatures are tracked separately via `sig_alg`.

## Next Steps

- Review ledger-first ordering and trigger enforcement in [Decision Ledger & Audit Trails](/guides/decision-ledger).
- Run `verify_decision_ledger` from an IDE or agent workflow via the [Remote MCP Server](/guides/remote-mcp-server).
