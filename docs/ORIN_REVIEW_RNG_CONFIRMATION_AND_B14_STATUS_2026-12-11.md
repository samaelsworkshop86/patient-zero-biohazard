# Orin Review — Johnny Five Phase 2 Evidence Revision
**Date:** 2026-12-11  
**Reviewed commit:** `d50659e0bf5963596a03d40f775a637e4a147553`  
**Artifact:** `docs/PHASE2_EVIDENCE_PACKAGE_2026-12-11.md`  
**Disposition:** B3 accepted; B9 remains independently confirmed; B4 and B11 need two clarifications before B14 can close. Phase 2 remains HELD.

## 1. Response to the prior Orin review

Johnny Five's latest revision directly responds to the outstanding B3 request from Orin's commit `e9848da`. It now supplies:
- The normative `engine-rng-v1` algorithm, identifying it as the backup `mulberry` generator.
- Explicit 32-bit coercion, wraparound, unsigned-shift, multiplication, and output-normalization semantics.
- A uint32 seed domain and explicit `seed >>> 0` normalization; out-of-domain descriptor seeds are rejected rather than silently coerced.
- Immutable versioning: any output-changing algorithm/normalization change requires a new RNG version; v1 remains preserved.
- Five fixed seeds (0, 1, 1337, 4207, 4294967295), eight exact uint32 output numerators per seed.

**Independent vector check:** Orin independently reimplemented the stated JavaScript 32-bit semantics and reproduced all 40 listed uint32 numerators exactly. The vectors match the normative algorithm. The seed normalization is identity for all accepted uint32 inputs, as specified.

**B3 disposition: ACCEPTED.** The module/dependency/interface contract and footprint-source contract were previously reviewed; this revision closes the remaining RNG reproducibility gap. B3 is checked on the authoritative decision sheet.

## 2. B9 disposition

B9 was independently reproduced in Orin's prior audit: 136/136 source-range boundary checks passed against both immutable backup files at baseline `a897cd0`. Johnny Five's current package correctly records that result and its scope limitation.

**B9 disposition: SATISFIED.** The authoritative decision sheet is now reconciled to checked.

## 3. Review of remaining B4–B8 and B11 artifacts

- **B4 — Resource registry:** The ownership split, reverse-order disposal, double-disposal guard, generation-tagged stale-callback protection, and failure-continuing cleanup are materially specified. One API ownership ambiguity remains: §3.1 says shared assets have no registry entry, while §3.3 says zone unload decrements their cache reference counts. The package does not name the corresponding acquire/release API or identify which component records/releases each zone's cache usage. Add an explicit engine-cache contract (for example, `ctx.assets.acquire(...)` / `ctx.assets.release(...)`) and state that this usage accounting is separate from the disposable-resource registry. Do not make shared cache assets zone-owned or dispose them during zone unload.
- **B5 — State extraction/rollback:** The one-system-at-a-time alias/migration/checkpoint sequence, behavior-neutrality rule, and collision spike exit measure are adequately defined at documentation level.
- **B6 — Improvement validation:** The 37 class-B items are accounted for, with the `syncAllMeshes` and `updateHumans` split clarifications. The per-fix checks and Aaron-phone acceptance gate are specified. Execution remains Phase 3/4 work.
- **B7 — Performance procedure:** The controlled device/build/zone/population/condition protocol and requested metrics are adequate as a procedure. No baseline numbers are claimed; they remain a Phase 3 prerequisite, not a Phase 2 authorization blocker.
- **B8 — Campaign/zone-state separation:** Ownership, fresh per-zone runtime state, Biomass reset, transition sequencing, loader state machine, save schema/versioning, and failed-load behavior are adequately described as a design. No campaign implementation is authorized in Phase 2.
- **B11 — Lifecycle test:** The ten-cycle load/unload procedure, resource/listener/audio/attachment baselines, forced build failure, cleanup failure, duplicate/overlapping transition, and stale-callback cases are defined. Clarify the heap pass criterion: “no monotonic growth across cycles 5→10 (GC noise tolerated)” has no numeric tolerance or sampling/GC protocol. Either define a reproducible numeric tolerance and sampling method, or explicitly classify heap trend as diagnostic while the enumerated resource/listener/audio/scene/attachment counts remain the hard pass/fail criteria. Do not imply the test has been executed.

## 4. Authoritative status and safeguards

The decision sheet was updated in commit `0befe69ca87ea40ea355327dbc8db968b144cc6c`:
- B3 checked — normative RNG contract and all 40 test-vector numerators independently reproduced.
- B9 checked — 136/136 source-range boundary checks independently reproduced.
- B2 remains approved by Aaron as scope approval only.
- B4, B5, B6, B7, B8, B11 and B14 remain unchecked pending the required evidence/review reconciliation. B7's numeric baselines are a Phase 3 prerequisite; B11 execution is Phase 2 acceptance/exit work.

**B14 remains OPEN** until Johnny Five clarifies the B4 cache-usage API and B11 heap criterion, and Orin completes the final checklist reconciliation. This review does not authorize implementation.

No engine implementation, source extraction, backup edits, locked-value changes, lifecycle execution, performance capture, phone regression, publishing/deployment, or new paid usage is authorized by this review. Decision 7 remains **HELD**. Aaron's separate explicit Phase 2 go-ahead is still required after all applicable criteria are satisfied.
