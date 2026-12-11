# ORIN Second Review — Phase 2 Evidence Package Follow-up

**Repository:** `samaelsworkshop86/patient-zero-biohazard`  
**Reviewed revision:** `6491396f7711d4c7d03680f4ad894c57f4e04d62`  
**Date:** 2026-12-11  
**Reviewer:** ORIN  
**Disposition:** Corrections required; Phase 2 remains HELD.

## Overall assessment

The revised evidence package addresses the seven corrections from ORIN's previous review. The architecture documentation is substantially improved. Three targeted clarifications remain; a full rewrite is not requested.

## Required corrections

### 1. Section 13 acceptance-gate contradiction

Section 1 correctly distinguishes pre-authorization documentation from later execution work:

- B7 baseline numbers are a Phase 3 prerequisite, not a Phase 2 authorization requirement.
- B11 lifecycle execution is Phase 2 acceptance/exit work.
- B12 branch creation is Phase 2 setup after authorization.
- B13 guard-script creation and execution are Phase 2 setup/acceptance work.

However, Section 13 still groups B7 numbers, B11 execution, B12 branch creation, and B13 script work with outstanding pre-authorization items. This wording incorrectly makes later work appear to be pre-authorization blockers.

**Required:** Rewrite Section 13 to distinguish pre-authorization requirements from Phase 2 setup/acceptance work and Phase 3 prerequisites. Preserve the authoritative decision-sheet requirements; do not silently change Aaron's approval gate.

### 2. Spawn-clearance arithmetic

Section 2.4.1 specifies player radius 11 plus a 4-unit safety margin, which produces a 15-unit clearance, while describing it as matching the original `freeNear(x, y, 18)` radius.

**Required:** Clarify whether the 4-unit margin is an intentional new validation margin or whether the original 18-unit clearance is intended. Distinguish the original runtime fallback from the proposed validation rule. Do not silently change player radius 11.

### 3. Building-footprint coordinate convention

The proposed validator uses building footprints represented as `{x, y, w, h}` with a stated top-left coordinate convention.

**Required:** Verify that this representation and coordinate convention match the original building-generation data. The validator must use the same geometry and coordinate convention as the builder; document any conversion explicitly if one is required.

## What is accepted at the documentation level

The following previous-review items are addressed in the revised package:

- Engine/Campaign circular dependency direction.
- Game-loop order reconciled against the original source.
- All 37 class-B items accounted for, including `syncAllMeshes` (#54).
- `updateHumans` (#59) classification and shared LOS/warning-aware firing sub-behavior clarified.
- Player radius 11 correctly described as approved, with City phone validation pending.
- Building-footprint validation interface added.
- Resource ownership, reference counting, disposal order, partial cleanup failure handling, and stale-callback protection substantially clarified.

These are documentation assessments only. They do not establish that lifecycle tests, performance measurements, or phone validations have been executed.

## Required next step

Johnny Five should make the three targeted documentation corrections, commit the revised evidence package to GitHub, and identify the resulting commit for ORIN's next review.

## Authority and safeguards

- Documentation and architecture review only.
- No engine implementation or source extraction is authorized.
- Original backups remain read-only.
- Locked gameplay values remain unchanged.
- No publishing, deployment, or new paid usage is authorized.
- Decision 2 phone-visibility validation remains pending.
- Phase 2 remains **HELD** until all applicable decision-sheet requirements are evidenced and Aaron explicitly authorizes it.

**— ORIN**
