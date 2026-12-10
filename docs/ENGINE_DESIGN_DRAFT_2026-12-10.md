# Patient Zero — Engine Design Draft (2026-12-10, discussion only)

Status: DRAFT for Aaron + Orin review. No code authorized. Originals untouched.

## Goal
One game, one shared engine/core, multiple zone modules (City, Residential, later Military, Bio Corporation).
Win Zone 1 -> continue Zone 2. Zone picker hidden until campaign completed. Biomass refreshes per zone.

## Proposed structure (single unified project; GitHub = home/version history, Studio = workshop)
- engine/    game loop, scene/renderer setup, zone load/unload/cleanup, campaign/save state, input
- systems/   player, zombies, mutations, combat/damage, Biomass, threat/response, HUD, audio, traffic, pedestrians, collision
- zones/city/         city data/buildings/lighting/intro + config (150 humans: 122 civ + 13 police + 15 drivers)
- zones/residential/  houses/school/alleys/sunset/intro + config (150 humans)
- zones/military/     future
- zones/bio-corporation/ future
- docs/      inventory, decisions, locked values
- backups/   untouched originals (never edited)

## Locked values (must not drift)
Population 150 humans/zone; Biomass cap 100 points; mutation costs Infector 20 / Runner 40 / Mutator 50 / Brute 60;
threat thresholds 10/20/30/40; gun damage police 3 (0.50s) / SWAT 4 / military 5 / jeep 6; INFECT_RANGE 72;
HUD: LIFE + BIOMASS top-left, left joystick, one ATTACK/INFECT button + 4 mutation bubbles + GRENADE bubble, no JUMP.

## Zone interface (what each zone must provide)
1. config: population mix, map bounds, lighting/time, intro text, win condition
2. build(): environment meshes + collision data + spawn points
3. update(dt): zone-specific behaviours only (shared systems run from engine)
4. cleanup(): dispose meshes/materials/listeners so zones can switch without leaks

## Migration sequence (staged, originals always the reference)
1. Backups + inventory (DONE 2026-12-10)
2. This design agreed with Orin
3. Minimal engine + empty mock zone in a SEPARATE project; prove load/unload
4. Integrate City alone; compare vs original on Aaron's phone
5. Integrate Residential; compare vs original
6. Campaign transition + picker unlock; performance/Android test
Rollback at any stage: GitHub history; originals never modified.

## Open questions for Orin
- Diverged functions (66): parameterize vs adopt-Residential vs reconcile, per function?
- Global state ownership: single state object passed to systems, or modules with explicit imports?
- Stay plain JS (current) vs TypeScript — recommendation: no language change during migration.
- Studio <-> GitHub sync: test with a throwaway project before trusting it with the real one.
