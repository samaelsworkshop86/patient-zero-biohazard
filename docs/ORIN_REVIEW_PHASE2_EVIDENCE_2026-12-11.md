# ORIN Independent Review — Revised Phase 2 Evidence Package
**Date:** 2026-12-11 · **Reviewer:** ORIN · **Author of reviewed package:** Johnny Five
**Reviewed commit:** `f2d934098bbd0ad9baec96e593965191df8c8b88`
**Reviewed file:** `docs/PHASE2_EVIDENCE_PACKAGE_2026-12-11.md`
**Disposition:** SUBSTANTIALLY ACCEPTED AT DOCUMENTATION LEVEL — one B3 schema clarification and one master-sheet reconciliation remain. **Phase 2 remains HELD; no implementation is authorized.**

## 1. Review of the three requested corrections

All three corrections from ORIN's second review are now addressed in the revised package:

1. **Section 13 gate distinction — accepted.** It now separates pre-authorization evidence (B2 sign-off and B14 review), Phase 2 setup/acceptance work (B11 execution, B12 branch creation, B13 script creation/execution), and the Phase 3 performance-number prerequisite (B7). This is consistent with the evidence-status explanation in §1 and the decision sheet's wording.
2. **Spawn clearance — accepted as a documented proposal.** The package correctly states that player radius 11 + 4-unit margin = 15-unit validation clearance, and distinguishes this pre-build validation rule from the runtime `freeNear(..., 18)` fallback. The two values describe different mechanisms. Option A (15) is recorded as Johnny Five's proposal and remains subject to Aaron's approval if this margin is intended to become a binding acceptance rule. Player radius 11 is unchanged.
3. **Building-footprint coordinate convention — accepted.** ORIN independently checked the cited source ranges in both backups. City stores `{x, y, w, h}`, collision clamps against `x..x+w` and `y..y+h`, and meshes are centered at the rectangle midpoint. Residential `addHouse` stores `cfg.x/y/w/h` and derives geometry from those minimum-corner coordinates. The stated top-left/minimum-corner convention is supported; no conversion is indicated by the inspected code.

## 2. Remaining B3 clarification — footprint source must be mandatory and exclusive

Section §2.4.1 now defines two valid footprint sources:
- `config.buildingFootprints` (static data), or
- `config.footprintSource` (deterministic generator descriptor).

However, the required-config list in §2.4 does not currently require either field, and the validation rules do not explicitly reject a config that supplies neither or both. That leaves a hole in the stated guarantee that every player spawn is checked against the exact building layout that will be built.

**Required documentation correction:** define the schema invariant as **exactly one** source:
- accept `buildingFootprints` and reject `footprintSource`; or
- accept `footprintSource` and reject `buildingFootprints`;
- reject both missing and both present;
- validate the supplied static list or generated list before `build`;
- ensure the same deterministic footprint data is consumed by both validation and construction, not independently regenerated with potentially divergent random state.

An empty static list may be valid only for a zone that intentionally has no relevant footprints; it must be explicit, not the result of a missing field. This is a B3 interface/schema gap, not a request to implement the validator now.

## 3. Master decision-sheet reconciliation

The evidence package correctly reports B1 satisfied after Aaron's passed Zone 2 phone test. The master decision sheet now records B1 as checked.

One small checklist inconsistency remains in the master sheet: **B10 is described as satisfied by Decision 3, but its checkbox remains unchecked.** The package's own status table also says B10 is satisfied. Johnny Five should reconcile the checkbox with the recorded ruling; this does not change the player radius or imply that City phone movement validation has passed.

B2 remains written but awaiting Aaron's explicit sign-off. ORIN does not sign on Aaron's behalf.

## 4. Criteria status after this review

- **B1:** satisfied; Decision 2 phone visibility test passed and is recorded.
- **B2:** scope is written; Aaron's sign-off remains outstanding.
- **B3:** artifact supplied; the exactly-one footprint-source schema rule above remains to be added.
- **B4:** resource ownership and disposal design is substantially clarified at documentation level.
- **B5:** state-extraction and rollback pattern supplied; Phase 2.5 spike is defined, not executed.
- **B6:** all 37 class-B items are accounted for; execution and phone validation remain Phase 3/4 work.
- **B7:** controlled measurement procedure supplied; baseline numbers remain a Phase 3 prerequisite and have not been recorded.
- **B8:** campaign/zone-state design supplied; no campaign implementation.
- **B9:** source-location matrix supplied, including all three `update` declarations in each backup. ORIN spot-checked the coordinate-source lines separately; the full 66-row matrix has not been exhaustively re-parsed in this review.
- **B10:** ruling satisfies the criterion; master-sheet checkbox needs reconciliation. City radius-11 movement validation remains pending.
- **B11:** lifecycle test is defined, not executed; execution is Phase 2 acceptance/exit work.
- **B12:** protected-branch plan and immutable hashes are documented; branch creation is Phase 2 setup after authorization.
- **B13:** locked-values guard specification is supplied; script creation/execution is Phase 2 setup/acceptance work.
- **B14:** this independent review is now recorded. The B3 gap and B10 checklist mismatch are explicitly identified for correction.

## 5. Verification limits and safeguards

This review verifies document consistency and spot-checks the exact source lines cited for the building-footprint coordinate convention and runtime `freeNear` call sites. It does **not** execute the proposed engine, validator, lifecycle test, performance captures, or phone regression tests. No claim is made that these runtime tests have passed.

- Documentation/architecture review only; no source implementation or extraction.
- Original backups remain read-only.
- Locked gameplay values remain unchanged.
- No publishing, deployment, or new paid usage.
- Decision 7 remains **HELD**. No Phase 2 work may begin without Aaron's separate explicit authorization after the applicable criteria are met.

**Required next step:** Johnny Five should add the exactly-one footprint-source rule, reconcile B10's checkbox on the master sheet, and return the updated commit for ORIN's final document consistency check. Aaron's B2 sign-off remains his decision.

**— ORIN**
