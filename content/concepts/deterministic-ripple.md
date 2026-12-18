---
title: "Deterministic Ripple Engine"
description: "How the GitPMX Ripple Engine traverses plain-text spec dependencies with bounded BFS and flags contract drift before code ships."
audience: "Product Managers, Engineering Leads, Forward Deployed Engineers"
updated: "2026-12-18"
---

When a team edits a single requirement, hidden downstream breakages often appear in acceptance tests, API error contracts, or user flows days later. The GitPMX **Ripple Engine** eliminates guesswork by computing exact structural blast radius deterministically before any external AI model runs.

## Why Deterministic Traversal Comes First

Large language models are probabilistic: two runs over the same specification set can surface different dependencies or miss an indirect downstream scenario. Graph traversal over explicit artifact links is fast, repeatable, and operates with zero external API dependencies.

Every time you inspect an artifact in the Product Tree or evaluate a Draft Change Proposal against an Approved Baseline, the Ripple Engine computes the identical upstream and downstream neighborhood for a given graph snapshot.

## Bounded Cycle-Safe BFS Traversal

Product specifications frequently contain cross-references and feedback loops between flows, requirements, and decision records. To handle arbitrary graphs safely:

1. **Self-loop filtering:** Edges where `source_id === target_id` are ignored immediately.
2. **Bidirectional adjacency maps:** The engine builds separate forward (`source -> target`) and backward (`target -> source`) adjacency lists from baseline dependency links.
3. **Canonical neighbor ordering:** Neighbor lists at every node are sorted lexicographically prior to traversal so input edge array order never alters output.
4. **Bounded Breadth-First Search (BFS):** Traversal enforces strict bounds (`maxDepth = 3`, `maxNodes = 100` by default) and tracks a `visited` set so cyclic graphs terminate cleanly.
5. **Depth buckets:** Output separates `upstreamByDepth` and `downstreamByDepth` (`1`, `2`, `3`), allowing reviewers to prioritize direct dependencies before indirect impacts.

```json
{
  "focusId": "REQ-014",
  "engineVersion": "ripple-bfs-v1.0",
  "upstreamIds": ["PB-001", "PRD-002"],
  "downstreamIds": ["AC-014", "BDD-014", "FLOW-003"],
  "upstreamByDepth": { "PRD-002": 1, "PB-001": 2 },
  "downstreamByDepth": { "AC-014": 1, "BDD-014": 1, "FLOW-003": 2 },
  "truncated": false
}
```

## Deterministic Drift Checks Beyond Edges

Graph links identify *which* artifacts depend on a changed spec. When assessing a Draft Change Proposal against a frozen Approved Baseline, GitPMX pairs BFS traversal with four deterministic contract checks:

- **Quantitative contract shifts:** Parses durations, request rate limits, item counts, and retry thresholds into canonical units (for example, normalizing `60 seconds` and `1 minute` to `60` seconds) so reformatting passes cleanly while silent threshold changes are flagged.
- **HTTP status contracts:** Compares status codes (`401`, `403`, `429`, `503`) between baseline requirements and connected acceptance criteria to catch removed or altered failure responses.
- **Deontic and security polarities:** Detects conflicting obligations across connected specs, such as changing `fail-closed` to `fail-open`, `opt-in` to `opt-out`, `immutable` to `mutable`, or weakening cryptographic primitives.
- **Mermaid flow topology:** Extracts directed transitions (`NodeA --> NodeB`) from `.mmd` workflow specs and flags structural topology changes separately from label rewording.

## Baseline Isolation During Assessment

Draft Change Proposals run against the frozen snapshot of links captured in the target **Approved Baseline**, not live mutable edits in other open drafts. This isolation keeps ripple assessments reproducible even while multiple team members explore parallel changes.

## Next Steps

- Learn how assessments and approvals are sealed into the [Decision Ledger](/guides/decision-ledger).
- Add optional semantic review on top of deterministic ripple context with [Chanakya Consent-Gated Reviews](/guides/chanakya-reviews).
