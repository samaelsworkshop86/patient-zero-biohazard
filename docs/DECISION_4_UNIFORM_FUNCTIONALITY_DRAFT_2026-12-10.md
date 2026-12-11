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

## Performance systems itemized (Orin's requested strengthening, added 2026-12-10)

Orin reviewed commit `15c8d09`, agrees with the Decision 4 direction, and asked that "performance improvements" be strengthened into itemized systems with expected benefits and measurement. Aaron approved this update. Phase 2 remains **HELD** — no implementation authorized.

1. **Geometry batching/chunking** — expected benefit: fewer draw calls. Measured by draw-call count + FPS at full population.
2. **Collision-grid optimization** — expected benefit: lower per-frame collision cost. Measured by frame time during outbreaks.
3. **Mobile rendering profiles (materials/shadows)** — expected benefit: higher, steadier FPS on phone hardware. Measured by FPS on Aaron's phone, before/after.
4. **Memory/resource cleanup** — expected benefit: no leak or state carry-over between zones. Measured by heap + geometry/texture counts across zone transitions, tied to the lifecycle proof test.
5. **Frame-rate baselines before adoption** — baselines under calm / outbreak / Severe conditions recorded **before** adoption, so improvement is proven, not assumed.
