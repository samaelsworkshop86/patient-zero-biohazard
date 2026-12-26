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
- Detailed exact personnel GLBs are used at gameplay distance: adaptive cap
  15 humans within 40 m before infection, 10 during infection, 8 above
  Threat 4; detailed legacy zombies cap 10 within 38 m (14 above Threat 4).
  Beyond that, role-readable instanced humanoids are used to 64 m and in
  overview. This is an unavoidable exact-asset/performance compromise, not
  proof every one of 150 can be detailed simultaneously within budget.
- Six placed vehicles patrol and return to parking; other placed vehicles
  remain parked. Traffic uses right-side road lanes, intersection stop/yield,
  and vehicle/person avoidance.

## Known limitations / mismatches

- This is staging evidence, not Aaron WP36 approval and not production release.
- Headless SwiftShader FPS/render counts do not prove WP36 sustained 30 FPS.
- Johnny Five visual-parity fix (2026-12-26) restored exact environment
  colors/gray slab, Zone 1 lighting/fog/exposure, locked HUD, non-blocking
  portrait prompt, merged environment/vehicles/characters/rigs, blob shadows
  instead of a duplicate shadow pass, derived tree/light/barrel colliders,
  dynamic vehicle/helicopter collision, fuel-canopy post colliders, and
  combat tracers.
- Headless Chromium after the fix-all round: spawn 64 calls / 47,228 tris;
  parade 53 / 49,092; HQ 58 / 49,680; motor pool 67 / 57,110; helipad
  46 / 38,226; overview 39 / 57,962; squad infected 52 / 51,290.
  Clustered all-specials is 73 / 55,892 and sustained combat churn is
  80 / 57,866, so combat-cluster draw calls still exceed 70 even though
  triangles are under the 60k ceiling discussion. Sustained headless
  SwiftShader was about 1.39 FPS; that is CPU-renderer evidence only and
  does not prove or disprove WP36 performance.
- Exported low-poly tree-crown/hedge geometry remains geometry-limited.
  Engine material/lighting fixes do not replace it; Studio correction and
  Aaron-approved re-export are still needed if Aaron rejects that geometry.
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

## Aaron phone-feedback fix-all — 2026-12-26

- Standard zombies now use the exact Zones 1/2 classic chase pose: both arms
  stretched forward (`rotation.x = -1.62 ± 0.10`), stiff shambling legs,
  elbows/knees, forward lean and roll. Infector throw/lunge, Runner
  sprint/leap, and Brute overhead-smash poses also use the legacy timing.
  Far-tier zombie geometry has both arms forward.
- Camera is the original fixed-orientation third-person camera: smoothed
  follow, landscape 14.5 m back / 11.5 m high, portrait 18.5 / 14, FOV 55.
  Canvas drag orbit and wheel zoom were removed; movement is fixed
  screen/world-relative. Optional 1st Person matches Zones 1/2 (FOV 70,
  eye height 1.78 + bob, player/ring hidden).
- Infection fires on `pointerdown` like Zones 1/2, with click dedupe,
  exact effective reach 72 units + human radius 11 units, 0.38 s success-only
  cooldown, red miss ring + whiff, green in-reach ring, and Space keydown
  non-repeat. Sergeant squad still converts all four living members.
- Sound was missing entirely. `engine/legacy-audio.js` mechanically extracts
  the byte-identical Zones 1/2 procedural WebAudio slice (SHA-256
  `a3f918a697e78173ef565ec3c51649775f25e100b9f5ffd39bb522430f666f06`)
  and wires infect/whiff/outbreak, gunshots, grenade launch/explosion,
  mutate/denied, threat/Severe, Brute windup/impact, deploy/honk, killed,
  UI click, win/lose, sound toggle, and ambient bed through the shell-owned
  AudioContext.
- HUD parity adds Guide, 1st/3rd Person, Sound, Pause, and minimap.
  Grenade is now a 0.55 s arcing projectile; Brute uses the legacy smash
  sequence/radius/damage; traffic honks/yields and checks colliders;
  burst state resets when range/LOS/cap breaks.
- Verification evidence: `evidence/fix-verification-2026-12-26/results.json`
  plus screenshots. Pointerdown converted the Sergeant squad 150→146 humans
  before release; zombie arm rotations measured about -1.52 to -1.72;
  camera drag left camera/FOV unchanged; City and Residential pointerdown
  infection/audio regression passed; zero page errors. WP36 remains the
  governing phone test.
