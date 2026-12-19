---
title: "Remote MCP Server"
description: "Connect MCP-compatible clients to the stateless Streamable HTTP endpoint at https://mcp.gitpmx.com/mcp for four deterministic GitPMX tools."
audience: "Forward Deployed Engineers, AI Tool Builders, Product Engineering Teams"
updated: "2026-12-19"
---

The GitPMX Remote MCP Server exposes four deterministic verification and documentation tools over a stateless Streamable HTTP endpoint at `https://mcp.gitpmx.com/mcp`. MCP-compatible clients such as Claude, Cursor, ChatGPT, and IDE coding agents can call these tools directly without sending workspace credentials or invoking external AI models inside GitPMX.

## Stateless Request Flow

```mermaid
flowchart LR
  CL[MCP Client or IDE Agent] --> EP[Streamable HTTP Endpoint mcp.gitpmx.com/mcp]
  EP --> SC[Strict Schema and Payload Checks]
  SC --> T1[verify_decision_ledger]
  SC --> T2[analyze_spec_ripple]
  SC --> T3[validate_mermaid_diagram]
  SC --> T4[search_gitpmx_docs]
  T1 --> RS[Structured JSON Response]
  T2 --> RS
  T3 --> RS
  T4 --> RS
```

## Endpoint Details

- **Transport:** Stateless Streamable HTTP (no sticky server session state required).
- **URL:** `https://mcp.gitpmx.com/mcp`
- **Execution model:** Deterministic local computation inside the request lifecycle. The endpoint does not store submitted specification drafts, `gitpmx.audit.v1` bundles, or workspace secrets across requests.
- **External AI calls:** None. All four tools run deterministic validation, traversal, hashing, or docs lookup.

## Client Configuration Example

Add the endpoint to any MCP client that supports remote Streamable HTTP servers:

```json
{
  "mcpServers": {
    "gitpmx": {
      "url": "https://mcp.gitpmx.com/mcp"
    }
  }
}
```

## Four Deterministic Tools

| Tool Name | Purpose | Key Input & Output |
| :--- | :--- | :--- |
| `verify_decision_ledger` | Recomputes RFC 8785-style canonical JSON, genesis anchor, `payload_sha256`, and `chain_hash` links for a `gitpmx.audit.v1` bundle | Accepts an exported ledger bundle; returns chain validity, entry count, and the first failing `seq_num` if any link diverges |
| `analyze_spec_ripple` | Runs cycle-safe bounded BFS over supplied artifact dependency links | Accepts a focus artifact ID, explicit edges, and bounded traversal options; returns sorted `upstreamIds`, `downstreamIds`, and depth maps |
| `validate_mermaid_diagram` | Checks Mermaid diagram headers, balanced delimiters, edge pipes, and disallowed dash characters | Accepts raw Mermaid text; returns structured pass/fail status and specific syntax error messages |
| `search_gitpmx_docs` | Searches official public GitPMX documentation pages for matching guides and sections | Accepts a concise query string; returns matching titles, canonical `https://docs.gitpmx.com` URLs, and short excerpts |

## Strict Schema and Payload Limits

To keep responses predictable and protect service availability, every call passes strict boundary checks before tool execution:

- **Explicit schema validation:** Unknown fields, missing required properties, and mismatched types fail closed with structured validation errors.
- **Bounded request sizes:** Large arbitrary blobs, oversized query strings, and excessive artifact counts are rejected before parsing or traversal.
- **Bounded graph traversal:** `analyze_spec_ripple` enforces cycle detection and finite depth and node caps (matching the [Deterministic Ripple Engine](/concepts/deterministic-ripple) defaults of `maxDepth = 3` and `maxNodes = 100`).
- **Diagram safety checks:** `validate_mermaid_diagram` inspects plain-text diagram syntax structurally without executing embedded scripts.
- **Public documentation scope:** `search_gitpmx_docs` indexes published GitPMX documentation only and has zero access to private tenant workspaces.

## Next Steps

- Learn the exact hash-chain rules enforced by `verify_decision_ledger` in [Decision Ledger & Audit Trails](/guides/decision-ledger).
- Run the same ledger check locally without any network call in [Offline Decision Ledger Verification](/guides/offline-verification).
- Explore graph traversal semantics in [Deterministic Ripple Engine](/concepts/deterministic-ripple).
