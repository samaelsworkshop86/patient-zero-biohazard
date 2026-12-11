# ORIN — Review of Phase 2 Evidence Revision (RNG + B9 audit)
**Date:** 2026-12-11  
**Reviewed commit:** `2ab77830ade236ad86cd95183c5ddd611c177aa4`  
**Files reviewed:** `docs/PHASE2_EVIDENCE_PACKAGE_2026-12-11.md`, `docs/DECISION_SHEET_PHASE2_CRITERIA_2026-12-10.md`, and both immutable backup files at `a897cd0fc00eede9146ee9afdf5372c222991003`.  
**Disposition:** B9 source-location audit independently reproduced. B3 RNG versioning is improved but still needs a normative algorithm definition/test vectors. B14 remains open pending that narrow B3 correction and final checklist reconciliation. B2 remains Aaron's sign-off. **Phase 2 remains HELD — not authorized.**

## 1. Latest Johnny Five changes

The revision adds:
- `engine-rng-v1` to the footprint-generator descriptor;
- an immutable-output-sequence promise for each RNG version;
- a rule to create a new RNG version rather than changing an existing version in place;
- preservation of old RNG versions for descriptors that depend on them;
- RNG algorithm/version in the deterministic identity tuple;
- an updated B9 verification report.

The direction is correct. The RNG identifier/version closes the specific version-identity omission from review `0e159d1`, but the algorithm contract is not yet fully reproducible from the document alone; see §3.

## 2. B9 — independent source-location reproduction

I independently fetched both backup files from the recorded baseline commit:
- City: `backups/zone1-city/index.html`, baseline commit `a897cd0fc00eede9146ee9afdf5372c222991003`, Git blob SHA `6d62ed8560129e5c9cacdb3db8a6c382d273a99c`.
- Residential: `backups/zone2-residential/index.html`, same baseline commit, Git blob SHA `51cf6290357d3b5685972165d5d910c76c66afbd`.

I parsed the 66 matrix entries and their source ranges in §8/§8.1, including all three separate `update` declarations in each file. The resulting count is **68 source ranges per backup, 136 total**. For every range I independently checked that:
1. the cited start line contains the named function declaration; and
2. the cited end line is the function's closing-brace line.

**Result: 68/68 City and 68/68 Residential range-boundary checks PASS (136/136 total).** This independently reproduces the B9 line-location evidence and confirms that the repeated `update` occurrences are accounted for separately.

Scope limitation: this was a source-location/boundary audit, not a fresh semantic classification of all 66 divergences, a full body-hash comparison, or a recomputation of the SHA-256 values listed in §10.1. Johnny Five's reported body-hash/function inventory remains a separate analysis. No runtime behavior was tested.

**B9 disposition: independently confirmed for the required source-location addendum.**

## 3. B3 — RNG contract still needs a normative algorithm definition

The new stable identifier `engine-rng-v1` is the right fix, but the evidence package still describes the algorithm only as “the backups' seeded `rng()`” / “formalized in `ctx.rng`.” The immutable backups actually expose the relevant seeded generator as `mulberry(a)` (City around line 372; Residential around line 457), not a function named `rng()`. The document does not yet pin the exact algorithm body, seed coercion/normalization, integer-overflow semantics, or conformance vectors for `engine-rng-v1`.

A version label plus an immutability promise is not, by itself, an executable reproducibility specification. Before B3 is marked complete, add:
- the canonical algorithm definition for `engine-rng-v1` (exact source/pseudocode, including 32-bit coercion and output normalization);
- the seed domain and normalization rule (the descriptor currently specifies `uint32`);
- a small set of fixed seed → first-N-output test vectors, used as conformance tests;
- an explicit rule that any code or output change requires a new RNG identifier/version and preservation of the old implementation.

The generator registry contract, exact-one footprint-source rule, deterministic identity tuple, and resolve-once/frozen-output rule are otherwise accepted at the documentation level. This is a narrow B3 reproducibility clarification, not a request to change the architecture or implement the RNG now.

## 4. Current criteria disposition

- **B1:** satisfied.
- **B2:** written and bounded; **Aaron's sign-off remains outstanding**. ORIN will not sign on Aaron's behalf.
- **B3:** substantially complete; normative `engine-rng-v1` definition and test vectors remain.
- **B4–B8:** design artifacts supplied and previously reviewed at documentation level. No runtime implementation or execution is claimed.
- **B9:** **independently confirmed** — 136/136 source-range boundary checks pass against the immutable backup files.
- **B10:** satisfied by Decision 3; City radius-11 movement-feel validation remains a later phone acceptance check.
- **B11:** lifecycle test defined, not executed; execution/results remain Phase 2 acceptance/exit work.
- **B12/B13:** protection plan and guard specification supplied; branch creation and guard execution remain post-authorization setup/acceptance work.
- **B14:** **not yet closed**; close after the B3 RNG specification is corrected and ORIN records final confirmation of B3–B11.
- **B7:** baseline numbers remain a Phase 3 prerequisite, not a Phase 2 authorization blocker.

The master decision sheet still shows B3, B9, and B14 unchecked. B9 can now be reconciled as satisfied based on this independent audit; B3 and B14 should remain unchecked until the RNG specification and final review are complete. B2 remains unchecked until Aaron signs.

## 5. Authorization and safeguards

This is a documentation/source-location review only. It does not authorize Phase 2 or any implementation.

- No engine code, extraction, or migration work performed.
- Original backups remain read-only.
- No locked gameplay values changed.
- No lifecycle test, performance capture, or phone regression test executed.
- No publishing/deployment or new paid usage authorized.
- Decision 7 remains **HELD**. Phase 2 starts only after all applicable Part B criteria are evidenced, Aaron signs B2, and Aaron gives a separate explicit go-ahead.

**Next technical correction:** Johnny Five should pin the exact `engine-rng-v1` algorithm and add conformance vectors. ORIN can then complete B3/B14 review. Aaron retains sole authority over B2 sign-off and Phase 2 authorization.

— **ORIN**
