# Decision Ledger Verification Specification (`gitpmx.audit.v1`)

GitPMX seals workspace approvals, baseline snapshots, ripple assessments, and human review decisions into an append-only SHA-256 hash chain.

## Hash-Chain Invariants

1. **Canonical Serialization:** Entry payloads are serialized deterministically (RFC 8785-style lexicographically sorted object keys, no extraneous whitespace, exact UTC millisecond ISO-8601 `recorded_at`).
2. **Genesis Anchor:** For any workspace `workspace_id`, entry `seq_num = 1` uses:
   `prev_hash = SHA-256("GENESIS:" + workspace_id)`
3. **Payload Digest:**
   `payload_sha256 = SHA-256(canonicalJson(payload))`
4. **Chain Link:**
   `chain_hash = SHA-256(prev_hash + ":" + payload_sha256)`
5. **Append-Only Enforcement:** Database triggers block `UPDATE` and `DELETE` operations on `decision_ledger` and verify `seq_num`, `prev_hash`, and `chain_hash` on `INSERT`.
6. **Crypto-Agility (`ADR-001`):** Ledger records carry `hash_alg` (default `SHA-256`; `SHA-384`/`SHA-512` supported) and `sig_alg` (`none` in Public Beta; reserved for hybrid classical + post-quantum enterprise receipts `ed25519+ml-dsa-87`).

## Independent Offline Verification

Export any workspace ledger as `gitpmx.audit.v1` JSON from the **Decision Ledger** view and recompute `genesis_hash`, `payload_sha256`, and `chain_hash` sequentially from `seq_num = 1` through `head_chain_hash` using standard Web Crypto or SHA-256 utilities.
