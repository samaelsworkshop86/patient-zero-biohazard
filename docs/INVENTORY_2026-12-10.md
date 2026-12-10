# Patient Zero — Shared vs Zone-Specific Inventory (2026-12-10)

Read-only analysis of the Step 1 backup copies (samaelsworkshop86/patient-zero-biohazard).
Originals untouched. No code changed. Prepared for Aaron + Orin review.

## Headline numbers
- Zone 1 City: index.html 454,230 bytes, 9,595 lines, 274 named functions.
- Zone 2 Residential: index.html 583,856 bytes, 12,342 lines, 329 named functions.
- 88% of City's substantive code lines appear identically in Residential.
- 267 function names exist in both zones; of those, 201 have byte-identical bodies and 66 have diverged bodies.
- City-only functions: 7. Residential-only functions: 62.
- All 34 shared numeric ALL-CAPS constants have identical values in both zones (zero differing). INFECT_RANGE = 72 in both.
- Population: exactly 150 humans in each zone (City: 122 civilians + 13 police on foot + 15 drivers; Residential: ZONE_POP 150).
- Mutation costs in HUD markup both zones: Infector 20, Runner 40, Mutator 50, Brute 60.

## Interpretation
The shared core is real: most gameplay systems already exist twice in near-identical form.
Extraction is reorganization of mostly-shared code, not a rewrite. The work/risk concentrates in:
1. The 66 diverged shared functions (same name, different body) — each needs a decision:
   zone-config difference (parameterize) vs genuine improvement in one zone (adopt) vs accidental drift (reconcile).
   Examples: update, frame, newGame, doInfect, tryMutate, infectHuman, spawnHuman, updateHumans,
   buildSidewalks, buildCrosswalks, groundTexture, updateDayLighting, gameOver, initThree.
2. Residential-only systems that City lacks entirely (62 functions): houses/hedges/alleys/grills,
   school/crossing guard/mail carrier/kid/dog meshes, fire engine/garbage truck/school bus/mail truck,
   building line-of-sight (hasBuildingLOS — gunfire blocking), chunked geometry buckets (performance),
   extra traffic/pedestrian collision handling.
3. City-only functions (7): buildCityData, buildingTexture, bench/tryAddBench, box truck mesh.

## Proposed module map (for discussion, not authorized to build)
- engine/: game loop (frame/update), scene setup (initThree), zone load/unload/cleanup, campaign state
- systems/: player, zombies, mutations, combat/damage, Biomass, threat, HUD, controls, audio, traffic, pedestrians
- zones/city/: buildCityData + city environment/lighting/intro/config (POP_* constants)
- zones/residential/: buildResidentialData + houses/school/alleys/sunset/intro/config (ZONE_POP, ALLEY_*, CHUNK_*)

## Risks / unknowns
- Diverged functions may hide intentional Zone 2 fixes (e.g. gunfire-through-houses, vehicle unstuck)
  that City never received; adopting Residential versions into the core could change City behaviour — must be
  validated zone by zone against the originals on Aaron's phone.
- Single-file globals: systems likely share global state; module boundaries need a state-ownership pass.
- No restore/run test of the exported backups has been performed yet (Orin's verification step).
- Studio GitHub sync behaviour with this repo is documented by Google but untested with this project.

## Recommended next steps (each needs Aaron's explicit go)
1. Orin reviews this inventory; agree diverged-function decision process.
2. Backup restore test: run each exported copy outside Studio, compare to originals.
3. Engine/interface design doc only (no code).
4. Minimal engine + mock zone prototype in a separate project.
5. City integration, validate; then Residential, validate; then campaign transition.

## Backup verification (same evening, light pass)
- Both exported index.html files contain exactly one inline game script (City 427,026 chars; Residential 555,100 chars).
- Both scripts pass JavaScript syntax checking (node --check) outside Studio.
- Both reference the same Three.js CDN build (0.158.0) and contain the locked HUD/mutation/population markers.
- Not yet done: full browser run/playtest of the exported copies outside Studio.
- Diverged-function sizing: 34 of 66 diverged functions differ by under 200 characters (likely config/small fixes);
  largest divergences are initThree, buildFurniture, syncAllMeshes, updateTraffic, newGame — these carry
  Residential's extra environment/traffic systems and need the most careful reconciliation.
