---
title: "Remote MCP Server"
description: "Connect MCP-compatible clients to the stateless Streamable HTTP JSON-RPC 2.0 endpoint at https://mcp.gitpmx.com/mcp for four deterministic GitPMX tools."
audience: "Forward Deployed Engineers, AI Tool Builders, Product Engineering Teams"
updated: "2026-12-31"
---

The GitPMX Remote MCP Server exposes four deterministic verification and documentation tools over a stateless Streamable HTTP JSON-RPC 2.0 endpoint at `https://mcp.gitpmx.com/mcp`. MCP-compatible clients such as Claude Code, Cursor, ChatGPT, and IDE coding agents can call these tools directly without sending workspace credentials or invoking external AI models inside GitPMX.

> **Live Server & Tool Catalog:** Visit [mcp.gitpmx.com](https://mcp.gitpmx.com) for live server status, an interactive overview, and the complete tool catalog.

## Stateless Request Flow

```mermaid
flowchart TD
  CL[MCP Client / Agent] --> EP[mcp.gitpmx.com/mcp]
  EP --> SC[Schema and Size Checks]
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

- **Live overview & status:** [https://mcp.gitpmx.com](https://mcp.gitpmx.com)
- **Transport:** Stateless Streamable HTTP with `JSON-RPC 2.0` (no sticky server session state required).
- **Payload cap:** `512 KB` maximum request payload size.
- **Execution model:** Deterministic local computation inside the request lifecycle. The endpoint does not store submitted specification drafts, `gitpmx.audit.v1` bundles, or workspace secrets across requests.
- **External AI calls:** None. All four tools run deterministic validation, traversal, hashing, or docs lookup.

Copy the Streamable HTTP JSON-RPC 2.0 endpoint URL:

```text
https://mcp.gitpmx.com/mcp
```

## Client Configuration Examples

### Claude Code CLI

Add the remote server with a single command:

```bash
claude mcp add --transport http gitpmx https://mcp.gitpmx.com/mcp
```

### Cursor (`mcp.json`)

Add the endpoint to your Cursor `mcp.json` (or any MCP client that supports remote Streamable HTTP servers):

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
- **Bounded request sizes:** Requests over the `512 KB` payload cap, oversized query strings, and excessive artifact counts are rejected before parsing or traversal.
- **Bounded graph traversal:** `analyze_spec_ripple` enforces cycle detection and finite depth and node caps (matching the [Deterministic Ripple Engine](/concepts/deterministic-ripple) defaults of `maxDepth = 3` and `maxNodes = 100`).
- **Diagram safety checks:** `validate_mermaid_diagram` inspects plain-text diagram syntax structurally without executing embedded scripts.
- **Public documentation scope:** `search_gitpmx_docs` indexes published GitPMX documentation only and has zero access to private tenant workspaces.

## Next Steps

- Learn the exact hash-chain rules enforced by `verify_decision_ledger` in [Decision Ledger & Audit Trails](/guides/decision-ledger).
- Run the same ledger check locally without any network call in [Offline Decision Ledger Verification](/guides/offline-verification).
- Explore graph traversal semantics in [Deterministic Ripple Engine](/concepts/deterministic-ripple).
