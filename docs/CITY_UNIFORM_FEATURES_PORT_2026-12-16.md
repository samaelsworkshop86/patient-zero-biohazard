# [JOHNNY FIVE] Zone 2 Uniform Features Port into Engine City — 2026-12-16

Aaron approved 2026-12-16 22:48 CST: port Zone 2 features into Zone 1
City as uniform engine functionality (all zones same behavior; zones
differ in map/lighting/population/per-zone config). Audit:
`ZONE2_TO_CITY_FEATURE_AUDIT_2026-12-16.md` items A1–A10.
Source: Studio Zone 2 v1.7 export snapshot Dec 13, 2026 8:14:55 PM
(index.html sha256
`6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a`).
Local only: NOT pushed, NOT deployed, no phone link. Phone NOT RUN.

## What landed

1. **A1 Red damage-direction indicator** — Zone 2 `#dmgDirWrap/#dmgDirArrow`
   CSS/markup/render verbatim; `hurtPlayer(dmg, fromX, fromY)` verbatim;
   shots carry origin `ox/oy`. Screenshot `evidence/city-damage-arc.png`
   inspected: red arc visible, opacity 1 in Chromium.
2. **A2 Buildings block gunfire** — `_segHitsBox2D` + `hasBuildingLOS`
   verbatim (City already had the building grid). Gates on-foot shooters
   (burst cancels without LOS), jeep gunner, and shot travel (shots die
   on buildings). Chromium LOS probe: throughBuilding=false,
   openRoad=true; shot fired through a building at the player died,
   player HP stayed 100, humanHits 0.
3. **A3 Police warning delay 2.6s** — `S.policeWarnT = 2.6` on outbreak,
   `policeHold` advance/aim with no fire. No banner/popup. Chromium:
   policeWarnT 2.534, humanShots 0 right after first infection.
   Outbreak panic radius also Zone 2's 480.
4. **A4 Vehicle unstuck/no-clip, adapted City traffic** —
   `_trafficBlockedAhead` verbatim; turn-blocked wait; deadlock reverse
   at 1.8s if rear clear, relocate at 4.2s, despawn if driver gone;
   `_nudgePedOutOfCar` no-clip. Adaptations: City closed segment is only
   x=1500/y600–1020 (`_isCityRoadPosClosed`); controlled waits
   (red light/stop sign/crossing ped/pre-outbreak queue) never count as
   deadlock, so normal queues don't relocate; roadblock/wreck/overlap
   deadlocks do. Traffic loop now reverse-iterates for safe despawn.
5. **A5 Player radius 11 + tangential sliding** — `r: 11`;
   `clampWorldBounds/clampWorld/moveWithSlide` verbatim Zone 2
   (hash-asserted). Aaron approved feel at r16 on phone Dec 16 —
   **radius-11 feel needs his phone retest.**
6. **A6 Mutation highlight + denied feedback, NO toast** — `tryMutate`,
   `attachMutateHighlight`, `flashMutDenied` verbatim Zone 2; highlight
   ring animates/cleans up; denied shake on unaffordable/no-target/
   paused presses. No toast/popup code (Aaron's no-popups rule).
   Chromium: denied class true at biomass 0; mutateHighlights 1 after
   Infector mutation.
7. **A7 Complete special labels** — floating BRUTAL→BRUTE,
   STRIDER→RUNNER; INFECTOR/MUTATOR already present. Locked key
   `brutal: 60` unchanged.
8. **A8 Infect miss red ring pulse** — `p.ringMissT = 0.45`, red burst,
   ring scales/reddens/fades, no cooldown, no text. Chromium:
   ringMissT 0.45 on miss, infected stayed 0.
9. **A9 Civilian flee radii** — Zone 2 values: zombie 210, player 150,
   panic spread 160/3s (was 150/120/120).
10. **A10 Visible map-edge boundary, City look** — `EDGE_BOUND = 28`
    clamp (verbatim Zone 2 clamp functions) plus `buildCityBoundary()`:
    low concrete barriers with yellow stripe + yellow bollards across
    road mouths at B=24, merged into two draw calls. Deliberately NOT
    the residential hedge/fence look. Bollards/stripe visible in
    Chromium screenshots at the north edge; `boundaryBuilt=true`.

Preserved: locked 150=122+13+15, costs 20/40/50/60 (`brutal:60`),
cap 100, range 72, damage police3/SWAT4/military5/jeep6, police 0.50s,
threat 10/20/30/40; exact Zone 2 character (hashes unchanged); single
engine renderer; YOU label, no beacon, no player health bar, no HUD
popups; last-humans ring marker ≤25. Version label stays v1.0.

## Reproducibility

`tools/extract-city.py` applies the port from
`tools/zone2-uniform-features.js` (provenance header; verbatim vs
adapted marked per function) plus anchored replacements, all asserted.
Regeneration idempotent: `zones/city.js` sha256
`2ccba4cd59285a60e56dcf643dae41c70a9bec26b6b506b53ba1f1b915b28adc`
before/after. Backups re-hashed identical (City `180b9c48…`,
Residential `93e393cf…`). Main/live/Studio untouched.

## Tests (verbatim)

- `CITY TESTS PASS: Zone 2 uniform features A1-A10 (verbatim function
  hashes, damage arc, LOS, police warn 2.6, unstuck, r11/slide,
  highlight/denied no toast, BRUTE/RUNNER, ring miss, flee radii,
  boundary), exact Zone 2 v1.7 character transplant …` (full line in
  run output; includes composition, lifecycle, single-renderer checks)
- `ENGINE CORE TESTS PASS…`, `B11 MOCK TESTS PASS…`,
  `BROWSER SHELL TESTS PASS (stubbed DOM/WebGL)…`
- `CITY CHROMIUM PASS`, zero page errors, real headless Chrome:
  denied shake, infect miss, infection + police warning (shots 0),
  Infector mutation + highlight, grenade, LOS probe + building-blocked
  shot, damage arc opacity 1 + screenshot, game over, restart 150/0,
  City→Mock→City transitions clean, shutdown ok.
  Honest: `policeShotsObserved=false` this run — SwiftShader game time
  runs slow, the 2.6s warning had barely ticked (2.40 left at mutation),
  so no police shots fired inside the observation window. Police fire
  itself was observed in earlier runs; re-verify after warning expiry
  on phone/next run.

## Honest limits / next

- Phone WP36/WP56 FPS/touch/feel NOT RUN; radius-11 feel is Aaron's
  retest verdict.
- Gameplay automation uses test-hook setup (teleport/grant/hp/hurt/LOS
  probe) with real button handlers/mechanics after setup.
- Vehicle unstuck exercised by code/tests, not by a staged Chromium
  deadlock; trafficBlockedMax stayed 0 in transitions (no deadlock
  occurred naturally).
- Functionality still lives in the City adapter; shared-module
  extraction is later work, Residential inherits on integration.
- Guide text still has stale beacon/Brutal wording (audit D5, Aaron's
  call, not changed).
- Next needs Aaron approval: push to Orin and/or new phone test link.
