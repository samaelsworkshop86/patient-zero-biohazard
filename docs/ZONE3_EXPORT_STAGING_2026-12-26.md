# [JOHNNY FIVE] Zone 3 exact-export staging integration — 2026-12-26

> **Dec 27, 2026 correction [JOHNNY FIVE]:** Orin's audit (Issue #4) found this document's early sections still stating the superseded staged-conversion values (15/30/45/55, Severe 55%). The active runtime (zones/military-export.js) and its tests run Aaron's staged response at 25% Moderate / 45% High / 65% Moderately High / 80% Severe, cumulative, unarmed to soldier. The stale passages below were corrected to match the runtime. No gameplay values were changed.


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
  72 units × 0.045; threat 10/20/30/40; Severe conversion 80%;
  Sergeant Severe rate 8.25% recorded in manifest/locked data;
  Zone 3-only MP damage 4; soldier 5-round bursts × 6 damage;
  Sergeant 5-round bursts × 7 damage; jeep 6-round bursts × 8 damage; LIFE 0 terminal.
- Detailed exact personnel GLBs are used at gameplay distance: adaptive cap
  15 humans within 40 m before infection, 10 during infection, 8 above
  Threat 4; detailed legacy zombies cap 10 within 38 m (14 above Threat 4).
  Beyond that, role-readable instanced humanoids are used to 64 m and in
  overview. This is an unavoidable exact-asset/performance compromise, not
  proof every one of 150 can be detailed simultaneously within budget.
- Aaron next-fix round: aligned ability cluster; closed solid south gate and
  district fences with openings; A* navigation around walls/fences/buildings;
  HQ occlusion discard/full transparency; armed hunting and vehicle-crew
  deployment; staged conversion cumulative 25/45/65/80% by threat stage.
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
- Severe conversion currently converts 80% of baseline unarmed personnel (cumulative staged total) to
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

## Aaron phone partly-fixed round — 2026-12-26

- Main character behind buildings/canopies: exact player builder is duplicated
  as an occlusion-only translucent ghost. A throttled environment raycast
  shows it with depth-test off only when geometry blocks camera→player; the
  YOU label remains depth-test off as in Zones 1/2.
- Infection ring: raised to y=0.16, dark outline added, depth-test/write off,
  renderOrder 997, stronger opacity. It remains visible on grass, roads,
  parade slab, concrete, and through occluding geometry; infected-person
  rings use the same always-visible treatment.
- Vehicle crew population: existing records only, no duplicates. Nine jeeps
  carry driver+gunner soldiers and four MP SUVs carry two MP each: 26 of the
  locked 150, role totals unchanged, Sergeant squad untouched. INFECT beside
  a jeep/MP SUV, Biomass gas, Infector contact, or Brute wreck turns the whole
  crew; they exit at door-side positions as zombies and the vehicle stops as
  a husk. Jeep crew geometry is a separate GLB node and hides on exit.
- MP SUV occupants: after outbreak an active SUV responds toward the nearest
  player/zombie and deploys at the Zones 1/2 squad-car distance (155 units =
  6.975 m) after 1.4 s; parked SUVs deploy within 12 m. Both MP exit doors,
  chase at legacy police speed, then aim/shoot with existing MP damage/LOS.
  They do not reboard, matching Zones 1/2 deployOfficers.
- Sergeant: designated leader+squad spawn/march on the central parade ground
  west of HQ (initial leader about -21.65, 16.85; loop x -29..-13,
  z 8..31). Squad is detailed-priority to 64 m, leader has a gold SERGEANT
  label and gold minimap marker; one squad + nine individual Sergeants and
  population 150 are preserved.
- Evidence: `evidence/crew-occlusion-2026-12-26/results.json` and screenshots
  for spawn/parade/HQ/motor-pool rings, behind-building ghost, labelled
  Sergeant squad, jeep crew infection/exit, and MP SUV deploy/chase.
  Headless only; Aaron WP36 verdict still governs. SUV occupant geometry is
  baked into the exported body/glass rather than a separate node, so faint
  exact baked occupant triangles are separated at load into a crew mesh and hidden after the real MP records exit or infection; jeep
  crew does not have that limitation.

### Sergeant Severe gate, conversion, bubbles

- Aaron correction supersedes the earlier always-visible Sergeant note above:
  all 10 Sergeants plus the designated squad's three soldier followers are
  reserved before Severe. They are counted in the locked 150/HUD/win total
  but are not rendered, labelled, minimapped, walking, combat-capable, or
  infectable before deployment. At Threat Severe (40 infected),
  the designated squad deploys on the central parade ground and the other
  nine Sergeants deploy at their posts. A no-deployable-humans failsafe
  prevents an invisible-reserve soft-lock if all other humans are gone first.
- Severe conversion target is exactly `floor(80% of conversion-baseline human unarmed
  personnel)` to regular soldiers only; MP do not convert. Converted records
  keep identity/position, switch to the exact regular-soldier GLB/MP6,
  soldier HP/speed, march/aim/shooting AI, and locked soldier burst/damage.
  Evidence run: 50 eligible unarmed -> 27 converted, population still 150.
  The locked Sergeant 8.25% value remains accounting only; no extra
  unarmed-to-Sergeant conversion is invented because all 10 Sergeants are
  already reserved and deploy at Severe.
- Ability bubbles enlarged beyond Zones 1/2: mutation bubbles 74 px with
  11.5 px labels/14 px costs, grenade 70 px, INFECT 112 px/19 px, strong
  text shadow/contrast, spread arc, landscape/portrait evidence screenshots.

## Aaron screenshot parity round — 2026-12-26

- Infection ring now matches Zones 1/2 exactly: inner radius 0.92 x 72
  units, outer radius 72 units (2.9808/3.24 m), 40 segments, color
  `#57e389`, opacity 0.55, y=0.14, depth-test on, depth-write off,
  renderOrder 4, hidden during cooldown, red miss pulse. The thick dark
  outline and permanent infected-person rings were removed.
- Trees: all 24 exported placements/scales are preserved and GPU-instanced
  props are now expanded during static merging (previously only one instance
  of each prop survived merging). Crown/trunk geometry uses exact Zone 1
  street-tree proportions/materials: icosahedron radius 0.95 detail 1,
  vertical scale 1.15, Lambert `#538446`; cylinder trunk Lambert `#6b523b`.
  This is a disclosed presentation correction, not a silent asset swap;
  exported placements remain authoritative.
- Buildings themselves fade like Zones 1/2. Exact exported building/fence
  geometry is merged separately and a spatial shader fades only occluding or
  nearby building collider volumes: occlusion opacity 0.10, proximity
  0.20 within 45 units / 0.42 within 115 units, first-person ahead 0.15,
  smoothed and restored to opaque. The player ghost no longer displays.
- Threat markings match Zones 1/2 exactly: Calm 0-9 infected, Moderate 10,
  High 20, Moderately High 30, Severe 40, with Zone 1/2 label colors and
  Guide text. Sergeant deployment and the staged unarmed-to-soldier conversion (80% cumulative at Severe) are
  verified at Severe/40.
- HUD/minimap audit fixes: minimap returns to top-right with visible legend,
  landscape/portrait stats no longer run under it, grenade reads `5 BIO`.
- Evidence: `evidence/screenshot-parity-2026-12-26/results.json` and
  screenshots. Headless Chromium/SwiftShader only; Aaron WP36 verdict and
  sustained phone performance remain governing/unproven. Dense Severe views
  can still exceed the 40-70 draw-call / 60k-triangle ceiling.

- Grenade/buttons now match Zones 1/2 exactly: bubble reads `READY`,
  `5 BIO`, or cooldown `x.xs`; cost 5/cooldown 4s/throw 230/flight 0.85s;
  0.42 bright ball, target ring, high arc, burst particles, detonation
  ring/fill, and 4.5s animated multi-puff toxic gas cloud (disc+ring+puffs,
  fade after 72%, infect every update). Mutation locked/ready states match
  legacy while retaining Aaron's enlarged bubbles.
- Systematic audit: `docs/ZONE3_PARITY_AUDIT_2026-12-26.md`.

## 2026-12-26 controls / HQ transparency / hedges / round trees
- Building fade now matches Zones 1/2 opacity: occlusion 0.10, proximity 0.20/0.42, first-person 0.15; no discard/invisible HQ. Exact player colors draw after faded building only while occluded, preventing gray wash.
- Derived 24 hedge/shrub colliders from exact green vertex-colored exported components; all roles use collision + A* pathing around them.
- Controls match Zone 2 screenshots/code: joystick 132px landscape / 118px portrait, knob 58px, perfect circle via flex-none/aspect-ratio; cluster 232x226, INFECT 92, grenade 54, mutations 56, exact positions, portrait scale .84, all inside edge.
- Trees match Zone 2 street-tree proportions with smoother round crown: SphereGeometry(1.0,20,14), scaleY 1.15, center 1.9, Lambert #4f7d3a; trunk .10/.14x1.05 Lambert #6b523b; exported placements/scales preserved.
- Chromium proof: tools/run-zone3-controls-hedge-chromium.mjs, evidence/controls-hedge-2026-12-26/, zero page errors. Aaron WP36 verdict governs.

## 2026-12-26 conversion/kills/pathing round
- Zone 3 only staged conversion cumulative 25% Moderate, 45% High, 65% Moderately High, 80% Severe of baseline eligible unarmed; population 150, Sergeants Severe-only.
- Zombie-focused fire: shooter cap 4+threat (max 8), acquire 0.75s, MP cooldown 0.38s, burst interval 0.085s/reload 1.25s, jeep interval 0.05s/reload 1.0s; zombie accuracy 0.64→0.34 foot / 0.62→0.34 jeep by range; zombie damage 1.15× (MP5 soldier7 Sergeant8 jeep9), player damage unchanged MP4 soldier6 Sergeant7 jeep8.
- ROTATE TO LANDSCAPE indication removed entirely.
- MP SUV crew opaque depth-tested, glass lightened/transparent last; no transparent crew draw-through.
- Zombie anti-clump: spatial hash, separation steering + displacement, distributed targets with claim penalty/staggered refresh, A* budget 4/frame + path cache + staggered refresh, stuck sidestep, particle cap 36, infect-burst cap 6, detailed/zombie visibility caps.
- Chromium proof evidence/conversion-kills-2026-12-26: PASS zero page errors; converted 19/35/50/59, Severe infected41, dense 47 calls/52,176 tris, spread avg nearest 2.28m/min0.77/clumped0, combat zombie deaths90 player HP100. WP36 governs.

## Fence entrances/exits audit — 2026-12-26 (Aaron screenshots)
- One FENCE_PLAN drives visible chain-link geometry, colliders and A* nav:
  no invisible walls, no walk-through visible fences.
- 19 marked gates (5m pedestrian / 9m vehicle), 38 dark end posts,
  concrete aprons aligned to roads/paths.
- PT yard: south + east entrances. Firing range: west, south, east.
  Supply depot: west, south, east. Communications/radar: north, south,
  west, and east side fenced closed except the radar-stairs gate.
  Motor pool: fenced with north/east pedestrian and west/south vehicle
  gates. Fuel depot: north vehicle gate plus east/west entrances; south
  side stays open to the perimeter strip (hedge-blocked, no redundant fence).
- HQ, parade, barracks, tents, medical and helipad remain unfenced/open.
  South perimeter gate remains closed.
- Proof: `evidence/fence-gates-2026-12-26/results.json` — every gate
  centre clear, fence away from gates solid, inside->outside A* routes for
  every fenced district, unfenced crossings open, zero page errors.
  Gameplay views 43-67 calls / 44,846-59,392 triangles; overview
  60 / 69,684 (above 60k, disclosed). WP36 verdict governs FPS/feel.

## No internal fencing + traffic deadlock fix — 2026-12-26 (Aaron screenshots)
- Aaron: entrances still read as transparent fence; remove ALL fencing
  inside the base. District fence geometry, colliders, gate posts and
  concrete aprons removed. Only perimeter fence (7 segments / 14 tris
  incl. south-gate returns) and the closed south gate remain solid.
  Every district is open; former fence lines cross directly (nav proof).
- Intersection SUVs stuck root causes: (1) entry/return route segments
  shared the road-centre lane in opposite directions (nose-to-nose);
  (2) blocked vehicles crept into each other; (3) a reserved Sergeant
  record (not in world until Severe) physically blocked the motor-pool
  aisle; (4) HQ jeep exit drove into HQ, row jeep exit into parked row.
- Fix: one-way loop in right-hand lanes (N x=-44.6, E z=-42.4, S x=44.6,
  W z=42.4; returns x=-41.4 / z=45.6), district entries/exits join/leave
  in loop direction, HQ via z=-4 road lanes, motor pool via row aisle,
  staggered departures, never creep into a vehicle, deadlock sidestep,
  pedestrian yield + creep-around, reserved Sergeants never block traffic.
- Proof: `evidence/no-internal-fence-traffic-2026-12-26/results.json` —
  300 sim-seconds, all 6 patrols drove 1,139-1,312m with 2-3 parked
  returns each, max still-in-drive 5s, zero head-on samples, min pair
  distance 6.8m, zero page errors, gameplay 51-61 calls /
  48,836-55,254 triangles, overview 56 / 68,876 (above 60k, disclosed).
  WP36 verdict governs FPS/heat/feel.

## Fence remnants + endgame FPS — 2026-12-26 (Aaron screenshots)
- Root cause gate parts still visible: previous round replaced transparent
  panels in BuildingsAndFences_Batch_12 only; exported internal fence
  POSTS and top RAILS were merged into TerrainAndRoads_Batch_10.
- Fix strips exact internal fence-line triangles from every exported mesh:
  408 frame triangles removed, 0 remaining, 156 panel triangles removed.
  Only perimeter fence (7 segments / 14 tris incl. south-gate returns) and
  closed south gate remain. No internal colliders/gates/posts/nav walls.
- Proof: tools/run-zone3-fence-remnants-chromium.mjs,
  evidence/fence-remnants-2026-12-26/ — 12 district screenshots inspected,
  former crossings clear, perimeter/south gate solid, zero page errors,
  gameplay 41-64 calls / 43,846-56,118 tris, overview 59 / 68,630
  (above 60k, disclosed).
- Endgame FPS profile (120 infected sustained, headless): baseline
  12.85-27.34 ms/frame sim, 48-102 calls, 57,798-66,884 tris.
  Hotspots: sampled segmentClear (distance/0.45 x all colliders per mover),
  counts() full scans per zombie, O(n^2) target/combat/vehicle scans,
  36 individual particle meshes, HUD querySelector/minimap, sort
  comparators recomputing distance, per-frame allocations/traversals.
- Fixes: analytic segment-AABB LOS/segmentClear, collider spatial grid,
  cached counts, foot/infected lists + target-claim cache, staggered
  hunt/flee/combat/vehicle target refresh, spatial-hash vehicle blockers
  and separation (no array allocation), far-AI 2-frame stagger with
  doubled dt (near AI every frame), nav budget 2 endgame, one instanced
  particle mesh (far endgame bursts trimmed, near full), burst caps,
  cached HUD elements + 1s endgame minimap, cached sort distances,
  reused temp objects, far cull 44m, detailed caps 4 humans / 7 zombies
  at 80+ infected (nearest real models preserved), HP bars damaged/near
  only, player-material traverse on occlusion change only.
- Proof: tools/run-zone3-endgame-fps-chromium.mjs,
  evidence/endgame-fps-2026-12-26/ — seeded 100/120/140 infected,
  15 sim-seconds each sustained: median 4.74 ms/frame, worst chunk
  10.59, calls 46-70, triangles 48,978-61,014, zero page errors.
  Headless SwiftShader only; Aaron WP36 sustained FPS/heat governs.

## Vehicle health bars + Brute wreck — 2026-12-26 (Aaron)
- Zones 1/2 audit: squad/MP SUV 300 HP (bar 1.9 wide at y2.1), jeep
  390 HP (bar 2.0 at y2.3), exact legacy sprite bar (dark 0.22 track,
  blue 0x9fc2ff 0.14 fill, hidden until damaged), Brute slam 130 vehicle
  damage (two slams alive, third destroys), crew climbs out turned,
  +10 Biomass, explosion + charred burning wreck (scorch/ember/flames/
  smoke). Batter damage = class damage (Standard 9, Runner 11, 0.8s).
- Zone 3 fix: VEHICLE_STATS + maxhp + legacy hpBar on every jeep/MP SUV
  (fill counter-rotated/render-ordered so it stays visible at any
  heading), centralized damageVehicle/wreckVehicle (idempotent, crew are
  existing population records, no duplicates), charred exact GLB vehicle
  sagging/tilted with instanced flames/smoke (4 FX draw calls), glass/crew
  hidden, bar hidden on wreck. Slam stuns vehicle/crew 2.6s (Zones 1/2
  traffic stun) so Zone 3's harder jeep gunner cannot kill the Brute
  before the third slam. Guide updated.
- Proof: tools/run-zone3-vehicle-health-chromium.mjs,
  evidence/vehicle-health-2026-12-26/ — jeep 390->260->130->0 and MP SUV
  300->170->40->0 over three real Brute windup/impact slams, bars visible
  at correct fractions, wrecked on third, crew turned, 150 records,
  zero page errors, screenshots inspected, render within 70 calls/65k.
  Fixture holds crew deployment to isolate wreck crew outcome; normal
  play may deploy crew first (they remain human records, no duplicates).
  Headless only; Aaron WP36 verdict governs bar readability/wreck/FPS.

## Main character darker — 2026-12-26 (Aaron)
- Aaron: main character colors more darker, not washed out.
- Comparison: exact player suit 0x2f3338 roughness .80, trim 0x23262b,
  skin 0x5b6150, mask 0x2c313a, hair 0x191b20, eyes 0x6dff8c, veins
  0x34f560/0x22e34d and 0x8cff9f/0x52ff78. Zone 3 lighting is close to
  Zone 1 (ACES 1.30 vs 1.35, same hemi/fill, sun 3.25 vs 3.4); Zone 2 is
  warm sunset. Washout root cause was Zone 3-only emissive lift plus
  roughness cap on merged player materials.
- Fix removes lift/cap, preserves exact legacy materials and vein emissive.
  HQ fade still transparent 0.16, player dark charcoal, no gray wash/ghost.
- Proof: tools/run-zone3-player-dark-chromium.mjs,
  evidence/player-dark-2026-12-26/ — Zone1/Zone2/Zone3-before/Zone3-after
  side-by-side inspected, torso luminance 123.04 -> 103.89, materials
  emissive 000000 roughness .80, veins preserved, zero page errors.
  Headless only; Aaron WP36 color verdict governs.

## Entire environment darker — 2026-12-26 (Aaron)
- Aaron: entire Zone 3 environment darker because everything washed out.
- Comparison: Zone 1 ACES 1.35, hemi 1.85, sun 3.4, fill 1.15, fog
  0x9ed7f7 90-210 with darker saturated authored palette. Zone 2 ACES
  1.24, warm hemi 1.55, sun 3.55, fill 0.85, fog 95-225. Zone 3 before
  ACES 1.30, hemi 1.85, sun 3.25, fill 1.15, pale fog/export palette.
- Fix preserves exact exported geometry/design/relative palette and dark
  player: ACES 1.18, hemi 1.45, sun 3.05, fill 0.72, sky/fog 0x86c6ee
  105-240, environment material lightness x0.86 and saturation x1.18
  before vertex-color bake; trees/hedges/gate darkened to match. Emissive
  lamps and transparent fence/glass retain authored behavior.
- Proof: tools/run-zone3-environment-dark-chromium.mjs,
  evidence/environment-dark-2026-12-26/ — Zone1/Zone2/Zone3-before/after
  and spawn/parade/HQ/motorpool/helipad/overview sheets inspected;
  Zone 3 mean luminance 140.69 -> 118.29, saturation 0.1725 -> 0.1852,
  HQ fade 0.16/player dark/no ghost, population 150, zero page errors.
  Gameplay render 58-68 calls / 53,694-59,294 triangles; overview
  60 / 75,406 remains above 60k ceiling and disclosed. Headless only;
  Aaron WP36 color/readability/FPS verdict governs.

## Mutator hitch + campaign staging — 2026-12-26 (Aaron)
- Aaron: start remaining list; Mutator tap froze ~0.25-0.5s.
- Root cause: Mutator model built + rig-merged + shader-compiled on the
  tap frame. Fix: pooled pre-built merged mesh per zombie class at load,
  warm-rendered underground 2 frames, reused on mutate/remove, disposed
  on cleanup. Proof: prewarmed 5, builtDuringTap 0, reused 1, mutate
  1.9ms, max next-6-frame 7.6ms headless; WP36 verdict governs.
- Campaign integration staging only behind ?campaign3=1: Zone 3 menu
  unlock after Zone 2, start, ZONE 3 COMPLETE win, PLAY AGAIN, back to
  menu, progress saved. No flag = public unchanged, Zone 3 hidden
  (verified). Fixed diagnostics demo:true blocking campaign win check.
- Orin packet: docs/ORIN_ZONE3_REVIEW_PACKET_2026-12-26.md. No merge,
  publish, or public unlock without Aaron's separate approval.
- Proof: tools/run-zone3-mutator-campaign-chromium.mjs,
  evidence/mutator-campaign-2026-12-26/ — all checks pass, zero page
  errors, render 48 calls / 46,178 triangles in Mutator shot.

## BIOGRENADE bubble label — 2026-12-26 (Aaron)
- Aaron: grenade bubble must read BIOGRENADE with 5 underneath.
- Bubble main label is now BIOGRENADE in every state; second line is 5
  when unaffordable, READY when affordable, cooldown x.xs on cooldown.
  Guide wording updated to match. Bubble size/position unchanged
  (54px landscape, portrait cluster scale 0.84); label font 7.5px.
- Proof: tools/run-zone3-biogrenade-label-chromium.mjs,
  evidence/biogrenade-label-2026-12-26/ — portrait BIOGRENADE/5,
  BIOGRENADE/READY, BIOGRENADE/3.8s and landscape BIOGRENADE/5
  screenshots inspected, text inside bubble/viewport, no clipping,
  population 150, zero page errors. Aaron WP36 readability governs.
