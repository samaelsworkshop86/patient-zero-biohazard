# Patient Zero: Biohazard — Decision 4 Draft: Uniform Functionality Across All Zones

**Date:** 2026-12-10 · **Owner/final authority:** Aaron · **Lead implementation:** Johnny Five · **Architecture/QA review:** Orin
**Status:** DRAFT for Orin verification. Phase 1 (architecture direction) **ACCEPTED** by Aaron, 2026-12-10. Phase 2 **HELD** — no implementation authorized by this draft.

## Aaron's ruling (2026-12-10, his words)

> "It's going to be the same for every single zone. So one, two, and three is going to have the same functionality and same play as every single one of them."

Applies to Zones 1–4.

## Decision 4 resolved by that ruling

**ADOPT Residential improvements into the shared core** so City (and Zones 3–4) get them:

- Gunfire building line-of-sight
- Police warning delay + damage-direction arc
- Vehicle unstuck
- Sliding collision
- Prop collision grids
- Performance work

City does **not** stay frozen.

## Conditions carried

- Per-fix validation on Aaron's phone before acceptance (Orin's condition; Johnny Five agrees).
- Locked gameplay values unchanged (mutation costs 20/40/50/60, threat thresholds 10/20/30/40, population 150 per zone).
- Originals and backups untouched.
- Adoption happens during the migration phases — not as a standalone City edit now.

## Definition of shared functionality (Orin's clarification, adopted)

- **Shared:** gameplay systems, controls, combat, mutations, HUD capabilities, and core behaviors — identical in every zone.
- **Zone configuration:** intentional per-map differences (population distribution, panic radii, vehicle distances, lighting, world dimensions). Decision 6 remains the place those values are ruled; no contradiction with uniform functionality.

## Ask

Orin: please verify/agree, or flag issues here in GitHub for discussion with Aaron.
