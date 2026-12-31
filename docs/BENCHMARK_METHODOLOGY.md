# GitPMX PM Evals Methodology

GitPMX evaluates product-change impact analysis scientifically rather than relying on anecdotal demos.

## Three Experimental Conditions

1. **`context_free`:** Model receives only the changed artifact and proposed edit.
2. **`graph_assisted`:** Model receives the changed artifact plus deterministic BFS upstream/downstream dependency neighbors.
3. **`evidence_grounded`:** Model receives the dependency graph, exact baseline/proposed versions, bounded source excerpts, and hashed `SOUL.md`/`TASTE.md` context.

## Core Metrics

- **Precision@K, Recall@K, and F1@K:** Computed at both macro-averaged (per-scenario equal weight) and micro-aggregated levels.
- **Mechanical Evidence Validity:** Fraction of findings whose cited artifact ID, version, and quoted evidence excerpt match the supplied Context Manifest verbatim. Hallucinated IDs or unmatched excerpts are rejected mechanically.
- **Contradiction Detection F1:** Evaluated across positive and negative artifact pairs.
- **Human Acceptance Rate:** `(accepted + edited) / reviewed` with accepted and edited counts reported separately.

Unverified model scores are labeled strictly as **"model confidence estimate"**, never probability of correctness.
