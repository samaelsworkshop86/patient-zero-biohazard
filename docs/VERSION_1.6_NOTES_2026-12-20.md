# Patient Zero: Biohazard — Campaign v1.6 notes (2026-12-20)

Play: https://samaelsworkshop86.github.io/patient-zero-biohazard-game/

Aaron approved the current state for now on 2026-12-20. This is a documentation/info update only — no gameplay changes.

## What's in v1.6
- Campaign: Zone 1 City, then Zone 2 Residential unlocks/continues after City completion. Later zones stay hidden to players until unlocked/completed.
- Version labels, menu, guide, and social preview (OG/Twitter meta + og-image) read Campaign v1.6.
- Signed-off Zone 3 models implemented in Zone 1 and Zone 2:
  - Military jeep: army brownish-green, white circle-star on the hood, seated driver, standing rear gunner on a rotating turret, wheels spin while driving, turret aims/fires. No crew step-out infection animation — turned crew appear beside the jeep, same as other drivers.
  - Regular soldier: full camo, camo patrol cap, rounded face, MP6 on back while walking / in hands firing, lifted-leg walking animation.
  - Military Police officer: police in Zone 1/2 now wear the MP tactical vest (large white MP) and MP cap.
  - Sergeant: every 5th soldier conversion wears a black beret with gold chevrons (visual only).
- Gun pose fix: police/SWAT/soldier weapons aim horizontally forward two-handed (previously guns pointed up / looked missing). Soldier MP6 stays in hands during the outbreak; police weapons show with aim pose.
- Unarmed base personnel stays a Zone 3 model — Zone 1/2 civilians remain civilians.

## Zone 3 Military assets (signed off, in GitHub, not yet integrated gameplay)
`assets/zone3/` in the source repo: mp-vehicle, mp-officer, sergeant (with squad), unarmed-personnel, regular-soldier, military-jeep. Studio originals are kept verbatim there; the engine uses faithful plain-JS ports reviewed against the Studio viewers.
Agreed Zone 3 design: 150 population (90 unarmed personnel / 25 MP / 25 soldiers / 10 Sergeants, drivers inside the count), brick barracks, gates/fencing, map a little bigger than Zone 1/2, MP vehicles replace SWAT/police cars, jeeps reused. Excluded: armored vehicle, armory, mess hall, hangar. Route (GitHub-direct vs Studio-first) and build authorization are still Aaron's call.

## Locked values (unchanged)
Population 150 per zone, no respawns. Biomass cap 100. Mutation costs Infector 20 / Runner 40 / Mutator 50 / Brute 60. Threat thresholds 10/20/30/40 infected. Gun damage Police 3 / SWAT 4 / Military 5 / Jeep gunner 6.

## Manual controls rule
Every 3D model viewer gets manual controls: phase/animation buttons, AUTO LOOP toggle, PAUSE/PLAY (locked 2026-12-20). Walking animation: feet/legs lift like regular human walking, never sliding.
