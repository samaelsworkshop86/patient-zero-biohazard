# [JOHNNY FIVE] Zone 1/2 vs Zone 3 gameplay parity audit — 2026-12-26

> **Dec 27, 2026 correction [JOHNNY FIVE]:** Orin's audit (Issue #4) found this document's early sections still stating the superseded staged-conversion values (15/30/45/55, Severe 55%). The active runtime (zones/military-export.js) and its tests run Aaron's staged response at 25% Moderate / 45% High / 65% Moderately High / 80% Severe, cumulative, unarmed to soldier. The stale passages below were corrected to match the runtime. No gameplay values were changed.


Method requested by Aaron: play/inspect Zone 1 and Zone 2, take notes, compare
Zone 3, fix mismatches. Sources: Aaron screenshots
`1000003793_41_0aib.png`, `1000003794_42_k3o9.png`,
`1000003792_43_3w2v.png`, `1000003795_45_6xcp.png`,
`1000003796_44_83ve.png`; exact legacy code in `zones/city.js` and
`zones/residential.js`; Zone 3 `zones/military-export.js`; Chromium evidence.
Headless evidence does not replace Aaron's WP36 verdict.

## Fixed / matched in engine

| Area | Zone 1/2 authority | Zone 3 result |
|---|---|---|
| HUD | LIFE/BIOMASS bars, Threat/Humans/Infected chips, Guide/1st Person/Sound/Pause | Same structure/labels; LIFE uses legacy ceil percentage; portrait/landscape stats do not run under minimap |
| Minimap | Top-right, legend, player/human/zombie markers | Top-right with Zone 3 role legend Unarm/MP/Mil/Sgt/Zom; reserved Sergeants hidden before Severe; squad leader gold |
| Buttons | Pointerdown action, click dedupe, locked grey, ready green pulse, denied shake for mutations | Same behavior; Aaron's enlarged readable bubbles retained (74px mutations, 70px grenade, 112px INFECT) |
| Mutation bubbles | Costs 20/40/50/60; locked grayscale + pink cost; ready pulse; no Standard in 72 ring = denied | Matched, including locked cost color and 1.1s ready pulse |
| Grenade button | `READY` if affordable/off cooldown; `5 BIO` if unaffordable; otherwise `x.xs`; on-cd/no-bio grayscale | Matched exactly; previous permanent `5 BIO`/`COOLDOWN` removed |
| Grenade throw | Cost 5, cooldown 4s, throw 230 units, flight 0.85s, ball radius 0.42 `#a8ff6b`, arc y `0.7+sin(pi*k)*4.2`, target ring 0.88-1.0 radius opacity 0.65 | Matched; target clamped 40 units inside bounds |
| Grenade burst/gas | Radius 96 units; burst particles 16+10; detonation ring/fill 0.55s; disc `#7dff66` 0.28; ring `#a8ff6b`; up to 6 puffs/cloud, 28 global; cloud 4.5s; fade after 72%; infect every update | Matched; previous flat green disc replaced with disc+ring+animated puffs. Humans and occupied jeep/MP SUV crews infect in radius |
| Infection ring | Inner 0.92x72, outer 72 units, `#57e389`, opacity 0.55, y 0.14, depth-test on, renderOrder 4, hidden cooldown, red miss pulse | Matched; thick dark outline/permanent infected rings removed |
| Camera/controls | Fixed third-person, screen/world movement, optional 1st Person, joystick/WASD, Space/G/1-4/V | Matched in prior rounds; no orbit drag/wheel zoom |
| Building occlusion | Building itself fades: occlusion 0.10, proximity 0.20/0.42, first-person 0.15, restore opaque | Spatial shader fades only occluding/nearby exported building/fence volumes; player ghost removed |
| Trees/props | Zone 1 rounded icosahedron crown, Lambert `#538446`, trunk `#6b523b` | All 24 exported placements/scales preserved; instanced props expanded; crown/trunk presentation corrected and disclosed |
| Vehicles/crew | Crew infectable, deploy/chase, no reboard; traffic right side/yield | 9 jeeps + 4 MP SUVs carry 26 of locked 150; whole crew turns/exits; MP SUV deploys/chases; patrol/yield retained |
| Threat | Calm 0-9, Moderate 10, High 20, Moderately High 30, Severe 40; exact colors | Matched in HUD and Guide |
| Sergeant/Severe | Staged conversion to 80% at Severe; Zone 3 Sergeant lock | Sergeants reserved before Severe; deploy at 40; unarmed convert to soldiers cumulatively 25/45/65/80% by threat stage; squad 4 individual people |
| Specials | Infector/Runner/Mutator/Brute legacy builders, forward arms, abilities | Legacy builders/poses retained; Infector grenades use same gas system; Runner leap, Mutator channel, Brute smash retained |
| Sound | Legacy procedural WebAudio | Exact legacy audio module wired to infect/grenade/explosion/mutate/combat/threat/win/lose/UI/ambient |
| Combat/AI | Locked bursts/damage, armed response, panic/chase | MP/soldier/Sergeant/jeep locked values; tracers/LOS; see remaining projectile limit below |
| Win/lose | Humans 0 wins; LIFE 0 terminal | Matched; population exactly 150, no respawns/duplicates |

## Screenshot pairs

- Aaron Zone 1 ring/HUD `1000003793_41_0aib.png` vs Zone 3
  `evidence/screenshot-parity-2026-12-26/01-portrait-spawn-ring-hud.png`
  and `02-portrait-zone1-tree-ring.png`.
- Aaron Zone 1 building transparency `1000003794_42_k3o9.png` vs Zone 3
  `03-landscape-building-transparent.png` and restored
  `04-landscape-building-restored.png`.
- Aaron Zone 1 grenade ready/cooldown/gas `1000003795_45_6xcp.png` +
  `1000003796_44_83ve.png` vs Zone 3
  `01b-portrait-grenade-arc-target-ring-cooldown.png` and
  `01c-portrait-grenade-gas-cloud-cooldown.png`.
- Zone 1/2 regression screenshots:
  `evidence/fix-verification-2026-12-26/09-city-regression.png`,
  `09-residential-regression.png`.
- Threat pairs: `05-threat-moderate-10.png`,
  `06-threat-high-20.png`, `07-threat-moderately-high-30.png`,
  `08-threat-severe-40-sergeant-conversion.png`.

## Remaining engine limits (not claimed fixed)

1. Combat is hitscan/LOS with tracers, not projectile-by-projectile legacy
   parity.
2. Dense Severe/combat views can exceed 40-70 draw calls / 60k triangles;
   sustained WP36 FPS/heat/stutter unproven.
3. Exact detailed models for all 150 simultaneously remain impossible within
   budget; adaptive detailed/far tiers remain.
4. Traffic/patrol behavior is staging logic, not full Zone 1/2 traffic-light,
   queue, indicator, abandonment simulation.
5. Guide is Zone 3-short, not the full Zone 1/2 guide length.

## Studio geometry separate from engine

- Exported hedge/environment detail and some building/prop geometry remain
  Studio-limited.
- MP SUV occupant geometry was baked into the single MP_SUV_Body mesh (glass is separate); exact occupant triangles are separated at load into a crew mesh, visible before deploy and hidden after exit/infection. Jeep crew node hides correctly.
- No LOD proxy meshes in export; engine tiers are presentation only.
- Tree placements are exported/authoritative; crown geometry correction is
  disclosed above and needs Aaron visual approval.

No merge, publish, unlock, Zones 1/2 change, or public-game change.

## Aaron next-fix round — gates/pathing/hunting/damage
- Ability bubbles contained in a 292×292 action cluster, aligned inside the
  right/bottom edges in portrait and landscape.
- South gate is visibly closed and solid; district fence colliders have
  authored openings. Player, humans, zombies, and vehicles cannot pass
  through closed gates/fences.
- Navigation grid + A* waypoints, segment clearance, path smoothing, and
  stuck recovery route zombies/humans around walls, fences, buildings, gates.
- HQ occlusion fade target 0.03 including roof/prop details; restore opaque.
- Armed foot personnel hunt from outbreak by threat radius; jeep/MP SUV crews
  deploy and hunt within 14 m. Staged unarmed→soldier conversion is cumulative
  25% Moderate, 45% High, 65% Moderately High, 80% Severe of conversion
  baseline; Sergeants remain Severe-only; population remains 150.
- Zone 3-only damage: MP 4, soldier 6, Sergeant 7, jeep 8 per hit.
  Bursts unchanged: soldier/Sergeant 5, jeep 6. Zones 1/2 unchanged.

- Infection/death particles exact Zones 1/2: spawnInfectBurst 14x #57e389 + 10x #a8ff6b balls (0.11 spheres, speed 40-170u, vy 2.2-4.7, gravity 6, life 0.5-0.9s, cap 72) + ring/fill/puff 0.72s on every infection (player/zombie/gas/specials/crew); player hit +5 green, miss 3 red #ff7b6b; zombie armed hit 5x #7dff9e, Brute hit 6x #ff5a4e, kill 14x #ff5a4e + humanKilled sound; zombie death 10x #3f7a3a; player hurt 4x #ff5a4e; mutate 22x #c77dff; Mutator evolve 18x #39ff9e + 12x #00d9ff; Brute smash 16/10/6; grenade detonation 16x #a8ff6b + 10x #8ee63f. Player/gas infect sound is exact legacy playInfectSound via legacy-audio.

## Aaron screenshot correction — controls/HQ/hedges/trees
HQ transparent not invisible/gray; hedges solid/pathing; joystick perfect circle; bubbles Zone 2 size/spacing; trees rounder Zone 2 proportions/material. See evidence/controls-hedge-2026-12-26/results.json.
