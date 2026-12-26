# [JOHNNY FIVE] Zone 3 exact-export staging integration — 2026-12-26

Aaron authorized staging integration after approving processing/running/testing
the cloned source repository and Zone 3 export despite the execution-risk
warning.

## Boundary

- Source repository: `samaelsworkshop86/patient-zero-biohazard`
- Base: `engine/phase2-foundation` at `08d6d4d`
- Staging branch: `staging/zone3-export-2026-12-26`
- Hidden direct route: `?zone=military-export&play=1`
- Zone 3 is not in campaign visibility/progression and is not unlocked.
- Public game repository untouched; nothing published.
- Zones 1 and 2 files unchanged.

## Exact export

Source ZIP SHA-256:
`de9e3c8af0dfcaf56818c5db6e458f0cf4f6e108eda932e7f7b0855256b443cd`

Extracted unchanged under `assets/zone3-export-2026-12-26/`:

- 8 GLB models: environment (including static helicopter), unarmed, MP,
  regular soldier, Sergeant, jeep, MP SUV, static helicopter
- 11 JSON manifests
- 5 screenshots

Package checksum `z3-b6ff83b1`, version `3.0.0-wp36`, footprint
211.5 × 151.65 m, population 90/25/25/10 = 150.

## Integration

- `engine/glb-loader.js` loads the exact GLB hierarchy, materials, textures,
  skins, animations, and GPU-instanced environment props for Three.js r158.
- `zones/military-export.js` is a hidden staging zone in the existing central
  shell/engine. It uses exact export environment/personnel/vehicle GLBs and
  manifest spawns, patrols, colliders, districts, and vehicle placements.
- Existing legacy Patient Zero player and Standard/Infector/Runner/Mutator/
  Brute zombie builders are used.
- Sergeant squad: one tactical unit, four individual people; grouped 2×2 in
  idle/walk/march, leader stationary behind the front group in move-out/aim;
  infection converts four individuals exactly once.
- Locked values: Biomass 100; costs 20/40/50/60; infection/mutation range
  72 units × 0.045; threat 10/20/30/40; Severe conversion 55%;
  Sergeant Severe rate 8.25% recorded in manifest/locked data;
  MP damage 3; soldier/Sergeant 5-round bursts × 5 damage;
  jeep 6-round bursts × 6 damage; LIFE 0 terminal.
- Detailed exact personnel GLBs are used at gameplay distance; simplified
  instanced markers are far/overview tier only.
- Six placed vehicles patrol and return to parking; other placed vehicles
  remain parked. Traffic uses right-side road lanes, intersection stop/yield,
  and vehicle/person avoidance.

## Known limitations / mismatches

- This is staging evidence, not Aaron WP36 approval and not production release.
- Headless SwiftShader FPS/render counts do not prove WP36 sustained 30 FPS.
- Measured headless render counts exceed the provisional budget: gameplay views
  were about 92–128 draw calls and 64k–79k triangles; specials view was
  335 calls / 78k triangles. This is a plain mismatch against the 40–70 call
  and 53k target / 60k ceiling discussion and needs Orin/Aaron review before
  any production claim.
- Combat uses central-engine hitscan/LOS approximations adapted from the prior
  Zone 3 staging candidate; projectile-by-projectile legacy parity is not
  claimed.
- Severe conversion currently converts 55% of remaining unarmed personnel to
  regular soldiers at Threat 4. Sergeant-specific Severe behavior beyond the
  locked 8.25% rate/accounting was not defined, so no Sergeant auto-conversion
  or special ability was invented.
- Vehicle patrol paths are engine-owned routes over the export road grid;
  export vehicle placements are preserved as home/parking positions.

## Verification

- `node tests/military-export.test.js`
- `node tools/run-zone3-export-chromium.mjs`
- Existing CI Node/Chromium suites as recorded in the commit/PR handoff.
