# [JOHNNY FIVE] Zone 2 → City Feature Audit — 2026-12-16

LIST ONLY. No implementation, no code changes, no push.
Aaron phone verdict Dec 16: engine City looks/feels good. He wants Zone 2 features
brought into Zone 1 City, uniform across all zones, including the two he named:
last-remaining-humans indicator and firing-direction indicator.

Sources audited in code (not memory alone):
1. Engine City: `zones/city.js` (Dec 10 City backup + exact Zone 2 v1.7 character)
2. Zone 2 v1.7 export: `zone2-export-20261216/index.html` (13,627 lines)
3. `V1_1_FIX_LIST_ROUND7.md` (Round 7 fixes 1–12, all reported done in Zone 2)
4. `RESIDENTIAL_MAP_NOTES.md`
5. `HUD_VISUAL_SPEC.md` (locked HUD; note its Biomass-gain numbers are stale vs code)

Headline: Aaron remembered right, with one surprise — the last-humans marker is
ALREADY in the engine City build. The firing-direction indicator is Zone 2-only
and is the clearest port.

## A. Uniform gameplay to port from Zone 2 into City (then all zones)

1. **Red damage-direction indicator (firing direction) — ZONE 2 ONLY.**
   Zone 2: `#dmgDirWrap`/`#dmgDirArrow` DOM/CSS, `S.dmgDirT/dmgDirX/dmgDirY`
   set on player hit, rendered each frame pointing toward the shooter.
   City: no `dmgDir` code at all. This is Aaron's named item. Port as shared HUD.
2. **Buildings block gunfire (line-of-sight) — ZONE 2 ONLY.**
   Zone 2: `hasBuildingLOS(x1,y1,x2,y2)` gates on-foot shooters, jeep gunner,
   and shot travel (shots die when the segment crosses a building).
   City: no `hasBuildingLOS`; shooters fire through buildings. Round 7 item 1.
   Locked gun damage (police 3 / SWAT 4 / military 5 / jeep 6, police 0.50s)
   is identical in both and must not change.
3. **Police warning delay — ZONE 2 ONLY.**
   Zone 2: `triggerOutbreak()` sets `S.policeWarnT = 2.6`; `policeHold` in
   `updateHumans()` stops police firing during the warning beat (they advance/aim).
   City: `triggerOutbreak()` has no warning timer; police go lethal immediately.
   Note: neither file has a visible "Police responding!" banner element in code —
   the Round 7 banner claim is not present in the v1.7 export; only the delay is.
4. **Vehicle unstuck / no-clip — ZONE 2 ONLY (full version).**
   Zone 2: `c.blockedT`/`c._unstuckTried`, reverse-if-clear then relocate/despawn,
   intersection deadlock handling. City: no `blockedT` vehicle logic.
   Round 7 item 2. City traffic model differs (looping drivers), so port needs
   adaptation, not a blind copy.
5. **Player sliding collision + radius 11 — ZONE 2 IMPROVED, CITY OLDER.**
   Zone 2: player `r: 11`, tangential-normal sliding in `moveWithSlide()`
   (glides around poles/signs/grills/vehicles), `EDGE_BOUND = 28` padding.
   City: player `r: 16`, older axis-only `moveWithSlide()`. Round 7 item 3.
   Decision 3 radius 11 was ruled uniform; City phone validation was pending —
   Aaron's Dec 16 "feels good" was at r16, so retest feel after the change.
6. **Mutation highlight + denied feedback — ZONE 2 ONLY.**
   Zone 2: `attachMutateHighlight()` ring on the mutated zombie (1.45s),
   `flashMutDenied()` shake/red flash, paused-press denied feedback in `tryMutate()`.
   City: `tryMutate()` silently returns when paused; denied is sound-only; no highlight.
   Round 7 item 5, minus the toast (see D1).
7. **Special-type floating labels, complete set — CITY PARTIAL.**
   Zone 2 labels: INFECTOR, RUNNER, BRUTE, MUTATOR.
   City labels: INFECTOR, MUTATOR, and "BRUTAL" (not BRUTE); no RUNNER label.
   Uniform fix: BRUTE label + add RUNNER label. Button already reads BRUTE in both;
   internal key `brutal: 60` stays (locked-values guard matches the literal).
8. **Infect miss feedback — ZONE 2 IMPROVED, CITY BASIC.**
   Both: green ring = true `INFECT_RANGE = 72` in `newGame()`/`doInfect()`.
   Zone 2 adds `p.ringMissT` red ring pulse on a miss. City miss is green burst +
   whiff sound only. Round 7 item 6. No "Too far" text exists in either file.
9. **Civilian flee tuning — BOTH, ZONE 2 WIDER.**
   Both flee/panic via `panicT`/`panicNearby()` in `updateHumans()`.
   Zone 2 radii are larger (zombie 210 / player 150 / panic spread 160)
   vs City (150 / 120 / 120). Uniform decision: adopt Zone 2 radii everywhere
   or keep per-zone config — Aaron's call (see D3). Round 7 item 8.
10. **Map-edge boundary treatment — BOTH CLAMP, ZONE 2 VISIBLE.**
    Both clamp via `clampWorld()`/`clampWorldBounds()`; City edge buildings sit
    flush to the boundary. Zone 2 adds `buildNeighborhoodBoundary()` hedge/fence/
    bollards + `EDGE_BOUND`. Port the visible-boundary principle; the hedge/fence
    look itself is residential dressing (see B). Round 7 item 4.

## B. Zone-specific map content — do NOT port to City

1. Grill/BBQ smoke: Zone 2 `buildFrontYardBbqGrills()` + `__bbqSmokes` wisps.
   City has no grills (its "smoke" is explosion/grenade FX). Residential lawn content.
2. Playground kids: Zone 2 `updatePlaygroundKids()`, `pgSlot` swings/slide/seesaw/
   dome/tower, dismount-and-flee. City has a static park slide prop only.
   Proper shared-engine version later; not a City port.
3. Residential life: families, dog walkers, joggers, bikes, basketball, school/
   crossing guard/buses, pond fishing, dog park, mail/garbage trucks, chalk,
   birds on powerlines, cul-de-sacs, driveway cars, sunset lighting.
4. City-specific content stays City: Elmwood/Willow parks, downtown blocks,
   traffic-light/walk-signal streets, no pre-placed parked cars (Residential
   driveway cars are the exception).

## C. Already in engine City (verified in code — no port needed)

1. **Last-remaining-humans pulsing marker ≤25 — ALREADY IN CITY.**
   City `S.player.ringMarker` (gold core+halo, pulsing) shows when
   `totalHumans()` is 1–25, placed on the infect-ring edge toward the nearest
   human/driver/crew. Zone 2 equivalent is `S.player.humanMarker`, same ≤25 rule.
   Minor differences: City marker is depth-tested, Zone 2 draws through geometry
   (`depthTest:false`); City also shows in demo/non-FP, Zone 2 ties to ring visibility.
   Aaron's named item is done; only the through-wall visibility is a choice (D2).
2. **YOU label only, no beacon/arrow — ALREADY UNIFORM.**
   `buildPlayerVisual()` is byte-identical: YOU sprite, no beacon pillar
   (removed with the exact character transplant). Dead `beaconMat`/`beaconTip`
   references remain in City transparency code but create nothing — cleanup item.
   Zone 2 guide text still claims a green beacon; that text is stale in both guides.
3. **No player health bar over head; NPC bars kept — ALREADY UNIFORM.**
   Neither file attaches an hpBar to the player (LIFE is HUD-only).
   Both use `makeHpBar()`/`setHpBar()` for NPCs/vehicles/specials.
4. **No transient HUD popups — ALREADY UNIFORM (see D1).**
   Neither file has toast/popup/banner code. Zone 2 `parkToast` is a boolean flag
   with no display. This matches Aaron's later removal of messy HUD popups in City.
5. **Win at Humans = 0 — ALREADY UNIFORM.**
   Both: `if (!S.over && totalHumans() <= 0) gameOver(true)` — Brute kills
   cannot strand a run. Round 7 item 10 confirmed in both.
6. **Panic / pull-over driver behavior — ALREADY IN BOTH.**
   Both: drivers flee or `abandoning` → pull to curb (`c.pull`) → `abandoned`,
   driver becomes a fleeing human. Difference is only pull distance
   (City 27–28, Zone 2 capped 16 for narrower residential streets) —
   per-zone config, keep as-is.
7. **BRUTE/RUNNER button labels + costs — ALREADY UNIFORM.**
   Buttons read BRUTE 60 / RUNNER 40 / INFECTOR 20 / MUTATOR 50 in both;
   `COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 }`, cap 100.
   Only the floating special labels differ (A7).

## D. Conflicts / decisions Aaron must make

1. **Mutation toast vs no-popups rule.** Round 7 item 5 asked for a
   "Runner mutated!" toast; Aaron later ordered transient HUD popups removed
   in City, and neither current file has one. Recommendation: port highlight +
   labels + denied shake (A6/A7), skip the toast unless Aaron re-approves it.
2. **Last-humans marker through walls?** Zone 2 marker draws through buildings;
   City marker is occluded. Pick one uniform behavior.
3. **Flee radii uniform or per-zone?** Zone 2 wider radii (A9) vs City tighter.
   Denser City may feel different; phone-test after choosing.
4. **Player radius 11 feel.** Ruled uniform earlier, but Aaron just approved
   City feel at r16. Port A5, then Aaron re-verdicts on phone.
5. **Guide text cleanup (both zones).** Stale claims: green beacon, and City
   guide leftovers. Fix wording when the uniform features land, not before.
6. **Version label.** Engine City still reads v1.0 (Dec 10 backup + exact
   Zone 2 character). Relabel only when Aaron decides what this build is called.

## Recommended port order (for Aaron's go-ahead, not started)

1. Damage-direction indicator (A1) — Aaron's named item, HUD-only, low risk.
2. Building LOS for gunfire (A2) + police warning delay (A3) — fairness pair.
3. Mutation highlight/labels/denied feedback (A6+A7) + infect miss pulse (A8).
4. Player radius/sliding (A5) — then Aaron phone feel retest.
5. Vehicle unstuck (A4) — needs City traffic adaptation, test separately.
6. Boundary visuals (A10) + flee radii decision (A9/D3) + guide cleanup (D5).
