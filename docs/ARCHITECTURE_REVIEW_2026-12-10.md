# Patient Zero: Biohazard — Modular Engine Architecture Review
**Date:** 2026-12-10 · **Author:** Johnny 5 (Lead Implementation Engineer) · **Review partner:** Orin · **Owner/final authority:** Aaron
**Status:** ARCHITECTURE REVIEW ONLY. Implementation NOT authorized and NOT begun. No backups modified, nothing merged, nothing published. Committed to GitHub at Aaron's explicit go-ahead (2026-12-10) for Orin's review.

**Sources inspected (actual code, not summaries):** local `ENGINE_DESIGN_DRAFT_2026-12-10.md`, `INVENTORY_2026-12-10.md`, `HUD_VISUAL_SPEC.md`; backup zips extracted to /tmp (City `index.html` 454,230 bytes / 9,594 lines; Residential 583,856 bytes / 12,341 lines — byte sizes match the inventory exactly; line counts differ by 1, a trailing-newline counting artifact). GitHub repo used as read-only reference; local copies are byte-size-identical to the inventoried repo backups, so no discrepancy was found. Function bodies were extracted and diffed by script (brace-matched `function` declarations).

**Baseline verification:** City 274 unique named functions ✓, Residential 329 ✓, shared names 267 ✓, city-only 7 ✓, residential-only 62 ✓. Identical/diverged: by unique name, 202 identical / 65 diverged; the inventory's 201/66 is explained by the nested-name collision — `update` exists 3× per file (two identical rig helpers + the top-level `update(dt)`, which diverged). Counting that, **66 diverged functions**, all reconciled in §3. Constants: my extraction finds 34 ALL-CAPS numeric names per file, 27 shared, **zero differing values**; the inventory's "34 shared" appears to count per-file names rather than the intersection — either way, no shared constant disagrees. Locked values verified in source, both zones: `INFECT_RANGE = 72`, `BIO_MAX = 100`, `COSTS = {infector:20, runner:40, brutal:60, mutator:50}`, threat `n>=40/30/20/10`, City `POP_TOTAL=150, POP_CIVILIANS=122, POP_POLICE=13, POP_DRIVERS=15`, Residential `ZONE_POP=150`, Three.js `0.158.0` CDN both. World sizes differ by design: City 4260×3060, Residential 5100×3660.

**Honesty limits:** This is static source analysis. Nothing was run, playtested, or performance-measured for this review. Behavior descriptions are read from code; where intent is inferred it is labeled as such. Aaron's phone remains the gameplay verdict.

---

## 1. Executive technical summary

The unification is feasible and the proposed direction is right: this is an **extraction, not a rewrite**. 201 of 267 shared functions are already byte-identical, and the 66 diverged ones break down as **37 genuine improvements (B), 14 zone-configuration differences (A), 11 zone-specific behaviors (C), 2 comment-only drift (D), 2 decisions for Aaron (E)**. The single most important finding: **Residential is not merely "City + houses" — it contains a round of gameplay/performance fixes City never received** (building line-of-sight for gunfire, police warning delay, damage-direction indicator, vehicle unstuck, tangential collision sliding, prop collision grids, chunked static geometry, Lambert materials, mobile perf profile). Adopting the shared core therefore *changes City behavior for the better* — which is desirable, but it means City regression testing cannot assume "identical to original"; each adopted B-item is a deliberate, Aaron-approved behavior change to validate on his phone.

The hard part is not the function split; it is **state and lifecycle**. Both games are single-file programs built on mutable globals (`S` state object, `WORLD`, `ROAD_XS/YS`, `buildings`, `scene/renderer/camera`, dozens of caches, `window.__*` helpers — 34 references in City, 166 in Residential), 22 `addEventListener` calls and **zero** `removeEventListener` in each, and disposal that exists (`dispose()` ~38–40 call sites) but is ad hoc per entity type. A zone load/unload system must therefore be built around a **resource registry** from day one; retrofitting cleanup after extraction is how leaks and duplicate listeners happen.

Recommendation: approve the architecture in §4 (slimmer than the directive's tree — fewer, larger modules), the state model in §5 (one explicit `GameState` + zone config + registry; no event bus), and the phase order in §6 with City integrated **before** Residential but validated against an explicit list of adopted B-fixes. Do not start Phase 2 until Aaron rules on the §10 decisions, especially: canonical special-zombie labels, player beacon, player collision radius (16 City vs 11 Residential), and whether City receives the B-fixes as part of migration or stays behavior-frozen.

## 2. Architecture assessment

**Strengths of the proposed structure.** Engine/systems/zones separation matches the actual code: the identical 201 functions already form systems (infection, mutations, threat, audio, HUD); zone-only functions cluster cleanly into environment builders. Campaign/save in the engine layer is correct — zones must not own progression. Keeping `backups/` untouched in-repo is the right rollback anchor.

**Weaknesses / over-abstraction.** The directive's tree has ~25 leaf folders for a ~10–12k-line game. `engine/core`, `game-loop`, `scene`, `lifecycle`, `input-manager`, `save-manager`, `campaign-manager`, `zone-manager` as separate modules invites circular imports (loop needs scene; scene needs zone; zone needs systems; systems need state) with no benefit at this scale. Likewise `systems/` splitting player/zombies/civilians/police/pedestrians/traffic into seven modules ignores that `updateHumans`, `updateZombies`, `updateTraffic`, `updateVehicles` already cross-call each other and share entity grids. **Recommendation: 6–8 modules total** (§4), plain JS, no build-step change during migration, no TypeScript conversion mid-flight (the Studio scaffold is TS/Vite but the game script is plain JS inside `index.html`; changing language and architecture simultaneously doubles regression surface).

**Missing from the proposal.** (1) **Asset/material cache ownership** — `_carShared`, `_rigGeoCache`, `_labelMatCache`, `_hpBgMat` etc. are global caches that must survive zone switches or be explicitly invalidated; nobody owns them in the tree. (2) **Demo/attract mode** — both games run an AI demo behind the menu (`updateDemoAI`, `S.demo`); the engine must own it or zone transitions will break it. (3) **Audio lifecycle** — ambient bed + noise buffers are global; zone switch must not stack beds. (4) **Minimap** — background is zone-painted, dots are shared; split accordingly. (5) **Perf profile** — Residential's `__isMobilePerf` affects renderer, shadows, materials; it belongs in engine boot, decided once. (6) **Config validation** — see §5.

**Circular-dependency risk.** Real and specific: collision (`collide`, `blockingBuilding`) is called by movement, traffic, peds, zombies, projectiles; systems call HUD/audio directly (`updateHUD`, `playGunshotSound` inside AI). Mitigation is not an event bus (overkill, hides flow) but a **layering rule**: engine → systems → zone; systems may call engine services (audio, HUD, collision) through the state/context object; zones never import systems directly — they register data/behaviors into the engine. Cross-system calls (zombies→infection→threat→HUD) stay direct function calls within the systems layer, exactly as today.

**Performance risks.** Draw calls and per-frame allocation, not module count. Residential already mitigates via chunked geometry (4×3 chunk groups with culling), Lambert materials, `dist2`, batched minimap, shadow throttling. City has none of the chunking. Unified engine must adopt chunking + culling as engine services or City-in-engine will regress vs Residential and future zones (Military/Bio Corp) will inherit the slow path. Entity updates are O(n) scans with spatial grids (`rebuildEntityGrids`); fine at 150 humans + horde, but zone switch must rebuild grids, not carry stale cells.

**Responsibility split verdict.** Directive §6 assignments are correct with three moves: collision *infrastructure* (grids, queries) → engine/systems, collision *data* (props, fences, ponds) → zone registration; HUD/input → engine (zone supplies only intro text/config); traffic/pedestrian *systems* → shared, fleet/role *composition* → zone config. Win condition: shared check (`humansLeft() <= 0`, verified in Residential; City equivalent) with zone-supplied completion callback into campaign.

## 3. The 66 diverged functions — reconciliation matrix

Classes: **A** zone config (parameterize) · **B** genuine improvement (adopt into shared core) · **C** zone-specific (keep in zone) · **D** accidental drift · **E** uncertain — Aaron/Orin decision. Counts: **A 14 · B 37 · C 11 · D 2 · E 2 = 66.** Risk: High 21 · Medium 25 · Low 20 (incl. `update`). Residential is *not* assumed better: its two E-items and several A-items preserve City behavior where City's is the approved one, and B-adoptions that change City feel (LOS, warning delay, slide) are flagged High risk for phone validation.

| # | Function | City behavior | Residential behavior | Class | Recommended treatment | Risk | Verification |
|---|---|---|---|---|---|---|---|
| 1 | `addRoadSegment` | flat road/dash arrays, always dashes | chunk buckets, noDash option | B | Adopt chunked builder | Med | Roads/dashes render, cul-de-sac stems |
| 2 | `applyBuildingOpacity` | prebuilt fade mats | lazy fade-mat cloning + extraEntries | B | Adopt shared (memory win) | Med | Building fade; material leak check |
| 3 | `blockingBuilding` | buildings only | also prop box/circle grids + dog fence | B | Adopt shared collision grids; zone registers props | High | Collide props/fences/buildings; perf |
| 4 | `buildCrosswalks` | hardcoded Willow skips; merged geos | closed-span skips; chunked; yellow school crossing | A | Generalize skips via data; school crossing zone-added | Med | Crosswalks at closures/school |
| 5 | `buildFurniture` | street trees + benches | denser/yard/perimeter trees, props, chunked; no benches | C | Zone dressing builder; shared chunk/prop helpers | Med | Prop placement/collision; draw calls |
| 6 | `buildPark` | Elmwood: pond/fountain/trees | Playground park: play structure/swings/pad | C | Zone environment builder; shared park prop helpers | Med | Visual + collision both parks |
| 7 | `buildPark2` | Willow: pond/fountain/sign | Pond park: dock, tiered fountain, dog park | C | Zone environment builder | Med | Visual + collision; dog park fence |
| 8 | `buildPlayerVisual` | overhead beacon pillar + tip | no beacon (ring/arrow era; arrow since removed) | E | Aaron decides: beacon both zones, neither, or per-zone flag | Med | Player visibility behind buildings |
| 9 | `buildSidewalks` | merged slabs; Willow frontage slabs | chunked; cul-de-sac arc rings + frontage slabs | C | Shared slab/chunk builder; zone layout data | Med | Sidewalk continuity incl cul-de-sacs |
| 10 | `buildStopSigns` | signs at all corners | skips cul-de-sac/park/colliding spots, adds prop collider, one hardcoded skip | C | Zone placement rules + shared prop registry; remove hardcoded coord into data | Med | No sign on road/sidewalk; collision |
| 11 | `buildTrafficLights` | no prop collider | adds static prop circle at pole | B | Adopt via shared prop-collision registry | Med | Walk into light pole both zones |
| 12 | `calmPedUpdate` | sidewalk walk, hardcoded closure | bike/jogger speeds, closed-span routing, obstacle detour | B | Adopt routing/detour; role speeds zone config | High | Calm-phase ped behavior; no stuck peds |
| 13 | `clampWorld` | edge clamp, 4 iterations | EDGE_BOUND inset, 5 iterations | A | Zone config edgeBound | Med | Edge + corner movement |
| 14 | `clampWorldBounds` | clamp to world edge | clamp to EDGE_BOUND inset | A | Zone config edgeBound (City 0) | Med | Walk all four edges both zones |
| 15 | `collide` | park pond/fountain, husk boxes | null-guarded ponds + prop grids + dog fence | B | Adopt shared collision core; zone registers colliders | High | Collision sweep both zones; perf |
| 16 | `convertHumanRole` | kind swap only | also clears kid/bike/dog/jogger/angler/guard/mail/family/basketball flags | C | Shared core + zone onRoleConvert hook clearing zone fields | Med | Convert kid-adjacent roles; no stale props |
| 17 | `convertSome` | any matching human converts | kids excluded first pass | B | Adopt kid-protection; harmless where no kids | High | Threat stages: counts exact, no kid converted |
| 18 | `doInfect` | green whiff burst | ring-miss pulse + red burst | B | Adopt shared feedback (no HUD text) | Low | Whiff + hit infect |
| 19 | `ensureMinimapBg` | draws Elmwood/Willow, city streets | draws pond/dog park/cul-de-sacs/houses | C | Zone supplies minimap background painter/landmarks | Low | Minimap matches map both zones |
| 20 | `frame` | shadow update every 6 ticks | every 8 ticks on mobile-perf | B | Adopt in engine loop w/ perf profile | Low | FPS + shadow lag on Aaron's phone |
| 21 | `gameOver` | 'DISTRICT TAKEN' text | 'ZONE 2 TAKEN' text | A | Zone config strings | Low | Win/lose screens both zones |
| 22 | `getCarShared` | MeshStandardMaterial | MeshLambertMaterial (cheaper) | B | Adopt only after visual check; shared asset cache | Med | Side-by-side screenshots, FPS |
| 23 | `getCivAssets` | Standard materials | Lambert materials | B | Adopt after visual check | Low | Screenshot civilians |
| 24 | `getLabelMat` | fixed 256px label canvas | measures text, widens canvas, stores aspect | B | Adopt shared | Low | Long labels (MUTATOR) not clipped |
| 25 | `getRigDefaultMats` | Standard shoe/belt mats | Lambert | B | As getCarShared | Low | Screenshot rigs |
| 26 | `groundTexture` | grey-green city ground, repeat 6x5 | lawn stripes, repeat 11x8 | A | Zone art config (palette/repeat) | Low | Screenshot ground both zones |
| 27 | `hurtPlayer` | damage only | records damage source + timer (direction arc) | B | Adopt shared; City gains arc | Med | Take fire from 4 directions |
| 28 | `infectDriver` | pull-over 28; civ Biomass | pull 16; patrol pays police Biomass | B | Adopt; pull distance as zone config if feel differs | Med | Infect drivers both zones; Biomass + stop position |
| 29 | `infectHuman` | panic radius 240, 3.5s | panic radius 320, 4.0s | A | Zone config: panicRadius/panicTime; preserve both values | Med | Infect in each zone; measure flee radius |
| 30 | `initPed` | hardcoded Willow closure exception | closed-road-aware road choice | A | Generalize with closed-segment data | High | Ped spawns never on closed segments |
| 31 | `initThree` | daylight, merged roads, pixelRatio<=1.25 | sunset, chunk groups, mobile-perf profile, bigger shadow map | A | Engine renderer/scene + zone lighting/world config; perf profile shared | High | Load both zones; FPS/memory Android |
| 32 | `isCarDirAllowedAtInter` | hardcoded x=1500 Willow Park closure | general isClosedSegmentSpan checks | A | Generalize: zone supplies closed-segment data (City park closure as data) | High | Traffic never enters park/cul-de-sac closures |
| 33 | `makeBuildingBoxGeo` | comment present | comment dropped | D | Take either; no behavior change | Low | Diff only |
| 34 | `makeLabelSprite` | fixed 3.4x0.85 scale | aspect-correct scale | B | Adopt shared | Low | Label proportions |
| 35 | `makeStandardZombieMesh` | Standard materials | Lambert materials | B | Adopt after visual check | Low | Screenshot zombie |
| 36 | `makeTrafficVehicleMesh` | boxtruck kind | mail/garbage/squad kinds, no boxtruck | A | Vehicle-kind registry; zone fleet config picks kinds | Med | Spawn every kind each zone |
| 37 | `makeZombieMeshFor` | labels BRUTAL / STRIDER | labels BRUTE / RUNNER | E | Aaron picks canonical names; then single shared label set | Low | Visual check all specials |
| 38 | `moveWithSlide` | axis fallback slide | tangential slide around props + EDGE_BOUND | B | Adopt shared movement | High | Slide around poles/signs/vehicles; no wedging |
| 39 | `newGame` | City spawns; player r=16; ringMarker | Res spawns; player r=11; humanMarker; extra state fields | A | Zone config spawns; state factory shared. Player radius diff = E sub-decision | High | Fresh start counts/HUD; spawn safety; marker at <=25 |
| 40 | `parkPedUpdate` | uniform park stroll | joggers faster/shorter waits | C | Zone behavior hook (jogger role is Residential) | Low | Watch joggers vs strollers |
| 41 | `randPos` | 60-unit margin, 20 tries | 90-unit margin, 24 tries, avoids cul-de-sacs | A | Zone config margin + exclusion predicate | Low | Spawn distribution sanity |
| 42 | `removeMesh` | removes mesh only | also dog, leash, mutate highlight disposal | B | Generalize: entity disposal registry (zone registers attachments) | High | Zone switch/restart: no orphan meshes; memory |
| 43 | `resolveCharVehicleOverlaps` | basic push-out | larger radii, second pass, ped resync | B | Adopt shared | High | Stand in traffic; no embedding/clipping |
| 44 | `setCarLights` | assumes mesh/mats exist | null-guards mesh + indicator mats | B | Adopt shared defensive version | Low | Lights on all vehicle kinds |
| 45 | `slab` | pushes to flat geometry arrays | pushes to chunk buckets | B | Adopt chunked static geometry in engine | Med | Sidewalks render; draw calls; culling seams |
| 46 | `snapPed` | sidewalk centerline only | lateral offset pLatOff | B | Adopt (enables obstacle detour) | Med | Peds detour around props, return to line |
| 47 | `spawnHuman` | adult civ/police/etc | kids, guard, angler, mail carrier, jogger, bike, dog variants | C | Shared factory + zone spawn descriptors/roles | High | Population exactly 150; role counts |
| 48 | `spawnRoadblocks` | 5 City intersection coords | 5 Residential coords | A | Zone config roadblock placements | Med | Severe threat: 5 roadblocks, routes around exist |
| 49 | `spawnShot` | no shot origin stored | stores ox/oy origin | B | Adopt in shared combat (feeds damage-direction) | Low | Get shot; direction arc points at shooter |
| 50 | `spawnTraffic` | 15 city vehicles incl boxtrucks | mail/garbage/2 patrol squads; closed-road-safe spawn | C | Zone fleet config + shared spawn safety | High | Traffic count, drivers counted in 150 |
| 51 | `spawnVehicleByConversion` | any traffic car; any crew | excludes patrol/mail/garbage first; kids excluded from crews | B | Adopt; special-vehicle flags zone-supplied | High | Threat conversions: crew counts, population accounting |
| 52 | `startCarTurn` | comment present | comment dropped | D | Take either; no behavior change | Low | Diff only |
| 53 | `stripe` | white stripes, flat array | optional yellow (school) + chunk buckets | B | Adopt; school flag from zone builder | Low | Crosswalks + school crossing |
| 54 | `syncAllMeshes` | ringMarker logic; basic sync | ring reach/miss feedback, dog/bike sync, humanMarker | B | Adopt shared sync; zone attachment sync hooks | High | Visual sync all entity types; FPS |
| 55 | `triggerOutbreak` | panic 460/6s | policeWarnT=2.6s + panic 480/6s | B | Adopt warning delay shared; radius as zone config | High | First infection: no lethal fire during warning |
| 56 | `tryMutate` | silent denied (sound only) | denied flash + mutate highlight; paused feedback | B | Adopt (button flash, no HUD text per Aaron) | Med | Mutate denied/paused/success paths; costs exact |
| 57 | `updateBuildingTransparency` | beacon opacity handling; cull 44 | extraEntries fade/cull; cull 48; no beacon | B | Adopt extraEntries; beacon part follows buildPlayerVisual decision | Med | Walk behind buildings; fade + perf |
| 58 | `updateDayLighting` | daylight hemi 1.85 sun 3.4 exp 1.35 | sunset hemi 1.55 sun 3.55 exp 1.24 | A | Zone lighting config (time-of-day profile) | Med | Screenshot both zones calm/outbreak |
| 59 | `updateHumans` | calm/combat human AI | dogs, guard, angler, basketball, mail carrier, LOS/warning-aware firing | C | Shared human AI core + zone role behaviors; LOS/warning parts are B and must be split out | High | Full threat ladder; role behaviors; gun damage/interval |
| 60 | `updateMinimap` | per-dot fillStyle switches | batched outline/color passes | B | Adopt shared; verify identical output | Low | Minimap screenshot compare |
| 61 | `updateProjectiles` | shots pass through buildings | building LOS kills shot + impact burst; hurtPlayer gets origin | B | Adopt shared — major fairness fix City lacks | High | Shoot through house/building both zones; damage numbers unchanged |
| 62 | `updateTraffic` | city traffic flee/abandon/turn | patrol-to-squad conversion, mail/garbage behavior, blocked/unstuck relocation, ped nudge | B | Adopt unstuck/blocked core shared; special vehicles zone behaviors | High | Deadlock scenario; abandon counts; driver accounting |
| 63 | `updateVehicles` | moveEntity; fire by range | _moveResponseVehicle; LOS gates fire/bursts | B | Adopt shared response-vehicle system | High | Squad/jeep pursuit + fire only with LOS |
| 64 | `updateZombies` | dist() sqrt checks; panic 190/3 | dist2 squared checks; mutate highlight; panic 260/3.5 | B | Adopt dist2 + highlight; panic values zone config | High | Brute smash, Mutator highlight, FPS |
| 65 | `wreckVehicleByBrute` | driver pays civilian Biomass | police-patrol driver pays police Biomass | B | Adopt with isPolicePatrol guard (absent in City = civ) | Med | Brute-wreck patrol + civ car; Biomass delta |
| 66 | `update` (top-level) | main per-frame update | adds ringMiss/policeWarn/dmgDir timers + parkToast flag | B | Adopt timers shared; drop parkToast (HUD text removed by Aaron) | High | Warning/arc/ring timing; frame order unchanged |

**Reading the matrix:** the B-cluster is concentrated in combat fairness (LOS, warning, damage direction), movement/collision (slide, prop grids, overlap resolution), traffic robustness (unstuck, blocked-ahead, ped nudge), and performance (chunking, Lambert, dist2, minimap batching, mobile profile). The A-cluster is exactly what a zone config should hold: world size, road grids, closed segments, spawns, roadblocks, lighting, ground art, edge bound, panic radii, fleet/role composition. The C-cluster is Residential life (kids/dogs/bikes/mail/anglers/basketball/school/dog park) and both zones' park/furniture builders — these must not leak into the core as special cases; they register through hooks. The two D-items are comment-only. The two E-items (special labels BRUTAL/STRIDER vs BRUTE/RUNNER; player beacon present in City, absent in Residential) plus the player-radius difference inside `newGame` (r=16 vs r=11) are genuine product decisions, not engineering ones.

**City-only (7):** `buildCityData`, `buildingTexture`, `bench`, `tryAddBench`, `getBoxTruckShared`, `makeBoxTruckMesh`, `spans` → City zone module (boxtruck joins the vehicle-kind registry). **Residential-only (62):** houses/hedges/alleys/grills, school/guard/mail/kid/dog/bike meshes, fire/garbage/school-bus/mail vehicles, `hasBuildingLOS`, chunk buckets, prop grids, traffic/ped helpers → split: LOS + chunking + prop grids + traffic/ped helpers promote to shared systems (they are B-class infrastructure); the rest stays Residential.

## 4. Recommended module architecture + ownership map

Slimmer than the directive tree; plain JS modules (ES modules or ordered script sections — decide in Phase 2, see §10), one unified project, `backups/` untouched.

```
patient-zero/
  engine/     boot, renderer/scene/camera, game loop, input, HUD shell,
              audio service, perf profile, resource registry, zone loader
  systems/    player, infection+mutations+biomass, zombies, humans (civ/police/
              SWAT/military AI), traffic+response vehicles, combat/projectiles,
              threat, collision (grids/queries), minimap dots, demo AI
  campaign/   progression, save/restore, zone-select unlock, transitions
  zones/city/         config + buildCityData + environment/lighting/intro
  zones/residential/  config + buildResidentialData + environment/lighting/intro
  zones/military/  zones/bio-corporation/   (future, config-first)
  assets/  docs/  tests/  backups/ (never edited)
```

| Owner | Owns |
|---|---|
| Engine | `frame` loop, `initThree` renderer/scene/camera, input listeners (registered once), HUD DOM, audio ctx/ambient bed, perf profile, chunk/culling service, resource registry + disposal, zone load/unload sequencing |
| Shared systems | player movement/infect, zombies + Mutator, infection/mutation/Biomass, human AI core, traffic + response vehicles, projectiles + LOS, threat stages, collision grids/queries, minimap rendering, demo AI, labels/health bars |
| City zone | config (4260×3060, road grid, Willow closure as data, spawns, roadblocks, daylight), `buildCityData`, buildings/parks/furniture, boxtruck kind, intro/menu text |
| Residential zone | config (5100×3660, cul-de-sac closed spans, spawns, roadblocks, sunset), houses/school/alleys/parks/dog park, role behaviors (kid/dog/bike/mail/angler/guard/jogger/basketball), special vehicles, intro/menu text |
| Campaign | current zone, completion flags, Biomass refresh per zone, save/restore (localStorage), zone-select hidden until campaign complete, transition sequencing |
| Infrastructure | asset/material caches (shared, engine-owned, invalidated only on version change), docs/locked-values, tests, backups |

## 5. State-management recommendation

**Zone interface verdict:** `config / build / update / cleanup` is the right shape but under-specified. Recommended contract:

```js
ZoneModule = {
  id, config,                 // validated data, see below
  build(ctx),                 // register meshes/colliders/spawns/roles into ctx.registry
  update(dt, ctx),            // zone-only behaviors; shared systems run by engine
  cleanup(ctx)                // normally empty: engine disposes everything registered
}
```

- **Config validation:** at load, engine validates required fields (world bounds, road grids, population mix summing to 150, spawns inside bounds, locked values equal to the locked table) and **fails the load loudly** rather than starting a broken zone. Locked values live in one engine constant table; zone config may not override them.
- **Shared state:** one explicit `GameState` object (today's `S`, formalized) created fresh per zone run by the engine and passed as `ctx.state`. No module-level mutable globals for per-run data; caches that persist across zones are engine-owned and named as such. This is the single biggest refactor risk because today everything reads globals — migration must move globals into `ctx` mechanically, system by system, without behavior change.
- **System communication:** direct calls within systems layer + `ctx` services (audio, HUD, collision). No event bus. Threat→conversion→spawn chains stay readable call stacks, as today.
- **Resource registration/disposal:** every mesh/material/geometry/listener a zone or system creates is registered (`ctx.registry.add(obj, disposeFn)`); unload disposes in reverse order. Entity attachments (dog, leash, highlight, hp bar, label) register with their entity — generalizing Residential's `removeMesh`. Acceptance test: load→unload→load leaves renderer.info geometries/textures and listener count at baseline.
- **Listeners:** engine registers all DOM/touch/key listeners **once at boot** (today: 22 adds, 0 removes per file — fine for single-zone, a leak/duplicate-input bug across zone switches). Zones never add listeners.
- **Transitions:** engine sequence — freeze input → fade/intro card → cleanup old zone → build new zone → fresh `GameState` (Biomass refreshed per campaign rule) → resume. Build failure rolls back to menu with campaign state intact; never half-loaded.
- **Error isolation:** zone `build` wrapped; on throw, dispose partial registrations, report, return to menu. Async loading: none needed today (all procedural); interface allows `build` to return a Promise so future asset loading doesn't change the contract.
- **Campaign:** campaign module owns progression + save (localStorage: completed zones, campaign-complete flag, current zone). Completion detected by shared win check → campaign callback. Zone-select UI hidden until campaign-complete flag set. Biomass resets each zone start (established rule). Duplicate-init guard: loader state machine (idle/loading/running/unloading), re-entry rejected.

## 6. Migration sequence

Directive phases endorsed with two amendments: insert a **Phase 2.5 state-extraction spike** and make City validation explicitly two-track (identical behavior vs adopted B-fixes).

1. **Phase 1 — Architecture review (this document).** Exit: Aaron + Orin approve §4/§5 and rule on §10. Rollback: n/a.
2. **Phase 2 — Engine foundation + mock zone (separate project/branch).** Boot, loop, input, HUD shell, registry, loader; empty mock zone + a second trivial zone; prove load/unload/reload with resource counts at baseline, listeners singular, demo mode stubbed. Exit criteria §7. Rollback: delete branch; originals untouched.
3. **Phase 2.5 — State extraction spike.** Move globals→`ctx` for one system (collision) in the mock; measure effort; confirm pattern before committing. (Missing prerequisite in directive.)
4. **Phase 3 — City integration.** Extract shared systems using City as first consumer; City zone module from `buildCityData` + config. Validate vs original City on Aaron's phone with B-fix adoption list explicit. Rollback: published City v1.0 remains live throughout; engine City is a separate build until accepted.
5. **Phase 4 — Residential integration.** Add Residential config/builders/roles; promote LOS/chunk/prop systems already landed in Phase 3 if B-fixes were adopted there, else land them here and re-validate City. Validate vs original Residential.
6. **Phase 5 — Campaign.** Win→continue, Biomass refresh, save/restore, hidden zone-select, intro cards. Validate full City→Residential run.
7. **Phase 6 — Performance/compatibility.** Android FPS/memory, touch controls, shadow/material profiles, long-session leak soak (multiple zone switches).

Missing prerequisites overall: canonical labels/beacon/radius decisions (§10); Studio↔GitHub sync test on a throwaway project before trusting it with the unified build; a decision on where the unified game is hosted/published (single URL vs per-zone URLs changes campaign save design).

## 7. Testing and acceptance criteria

Automated where cheap, manual where honest. No phase accepted on code inspection alone; Aaron's phone playtest is the final gate for gameplay phases.

- **Every phase:** JS syntax check on all modules; locked-values assertion script (population 150/150, cap 100, costs 20/40/50/60, threat 10/20/30/40, gun damage 3/4/5/6, police interval 0.50s, INFECT_RANGE 72) run against built output; zero console errors on load.
- **Phase 2 acceptance:** mock zone load/unload ×10 with geometry/texture/listener counts returning to baseline; input works after each reload; forced build-error returns to menu cleanly.
- **Phase 3/4 acceptance (per zone, vs original):** fresh HUD 150/0; infect loop; mutation purchases at exact costs incl. denied paths; Biomass gains/cap; threat ladder all stages with conversion counts; police/SWAT/military/jeep damage + fire rates; civilian/vehicle behavior incl. deadlock scenario; population accounting never ≠150 total; win at Humans 0; lose path; demo mode; minimap; Android touch (joystick, bubbles, grenade); FPS on Aaron's phone ≥ original zone's feel (his verdict); screenshot comparison of menu/HUD/key locations.
- **Phase 5 acceptance:** complete City → transition → Residential with Biomass refreshed; save/restore mid-campaign; zone-select hidden before completion, visible after; failed-load recovery.
- **Phase 6 acceptance:** 20+ min session, multiple zone switches, memory stable; low-end Android profile (pixelRatio/shadow) verified.
- **Manual procedures** where automation is impractical: LOS gunfire test (shooter behind building), vehicle deadlock staging, Mutator behavior observation, sound check by ear, label/beacon visual sign-off. Each B-adoption gets a named manual check from the matrix Verification column.

## 8. Risk register

| # | Risk | Severity | Likelihood | Impact | Mitigation |
|---|---|---|---|---|---|
| R1 | Global-state extraction breaks subtle behavior (order-of-init, shared caches) | High | High | Gameplay regressions, hard to localize | Mechanical move system-by-system; Phase 2.5 spike; per-system regression vs original |
| R2 | Adopting Residential B-fixes changes City feel/balance unexpectedly | High | Medium | Aaron rejects unified City | Explicit adoption list; phone validation; per-fix revert switches in config during Phase 3 |
| R3 | Zone unload leaks (meshes/materials/listeners/audio beds) | High | Medium | Slowdown/crash on switch, duplicate input | Registry from day one; baseline-count acceptance test; listeners engine-only |
| R4 | Population accounting breaks (drivers/crews/kids double-counted) | High | Medium | Unwinnable or early-win runs | Accounting assertion in tests; conversion paths reviewed (convertSome/spawnVehicleByConversion) |
| R5 | Performance regression on Android (chunking/culling/materials) | High | Medium | Unplayable on Aaron's phone | Adopt Residential perf systems; FPS gate per phase; perf profile |
| R6 | Circular imports / layering collapse during extraction | Medium | High | Unmaintainable modules | Slim module count; layering rule; no zone→system imports |
| R7 | Studio↔GitHub sync corrupts or diverges the unified project | Medium | Medium | Lost work | Throwaway sync test first; GitHub as source of truth; backups untouched |
| R8 | Scope creep (Military/Bio Corp features during migration) | Medium | Medium | Migration never lands | Zones 3/4 config-stubs only until Phase 6 accepted |
| R9 | Save/campaign edge cases (mid-transition close, corrupted save) | Medium | Low | Lost progression | Versioned save schema; validate-on-load; campaign state separate from zone state |
| R10 | Three.js upgrade temptation mid-migration | Medium | Low | Rendering/API breakage | Pin 0.158.0 through Phase 6 (see §9) |

## 9. Estimated development complexity + platform evaluation

Relative complexity (S/M/L/XL), assuming one implementer + Orin review + Aaron phone gates; calendar time depends on session availability and Studio/Replit usage, not estimated here.

| Phase | Complexity | Main cost drivers |
|---|---|---|
| 1 Review | S (done) | — |
| 2 Engine + mock | M | Registry/lifecycle correctness; listener consolidation |
| 2.5 State spike | S–M | Pattern-setting; surprises here reprice everything |
| 3 City integration | **XL** | Largest extraction; 21 High-risk functions; B-fix adoption validation |
| 4 Residential | L | Role behaviors + environment builders; reuses Phase 3 systems |
| 5 Campaign | M | Save/transition edge cases |
| 6 Perf/compat | M | Device testing cycles |

**Paid-resource flags:** Replit usage concentrates in Phases 3–4 if built there (long agent sessions over ~12k lines); Studio prompt quota likewise if built in Studio. Recommendation: build in whichever environment Aaron already pays for, in small verified increments; no new paid resources needed for Phases 1–2.5. **Three.js:** retain **0.158.0** through migration — both zones run it, materials/lighting are tuned to it, and an upgrade (color management, material API changes in later versions) is a separate project with its own visual regression pass. **Instancing:** already effectively done via merged/chunked geometry for statics; true InstancedMesh for trees/props is a Phase 6 optimization only if draw calls demand it. **Pooling:** projectiles/particles/bursts are allocation-heavy; pool in Phase 6 if GC hitches measured. **Collision:** grids already exist; unify prop+building grids. **Update frequency:** Residential already staggers ped obstacle checks; extend staggering to traffic/minimap before cutting features. **Mobile memory:** lazy fade materials + Lambert + chunk culling are the wins; watch texture count from label sprites (cache exists).

## 10. Outstanding decisions requiring Aaron's approval

1. **Canonical special labels:** BRUTAL/STRIDER (City) or BRUTE/RUNNER (Residential)?
2. **Player beacon:** overhead pillar in both zones, neither, or per-zone?
3. **Player collision radius:** 16 (City) or 11 (Residential) as the shared value?
4. **City B-fix adoption:** does unified City receive LOS/warning/slide/unstuck/perf fixes during migration (recommended), or stay behavior-frozen to v1.0?
5. **Module/build format:** plain JS sections vs ES modules; build host (Studio vs Replit vs local) and publish target (one unified URL?).
6. **Panic radii / pull-over distance:** preserve per-zone values (recommended) or unify?
7. **Phase 2 go-ahead** itself, and whether Orin's review of this document comes first (recommended).

---
*End of review. No implementation begun. Originals preserved. Awaiting Aaron + Orin.*
