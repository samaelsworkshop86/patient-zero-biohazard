# [JOHNNY FIVE] Patient Zero rebalance + bug fixes — 2026-12-23 (Aaron approved)

Game: https://samaelsworkshop86.github.io/patient-zero-biohazard-game/ (Campaign v1.6, cache-bust 20261223a)
Zones: Zone 1 City + Zone 2 Residential (same values both zones). Population 150/zone unchanged.

## Why
Aaron reported he could not pass Zone 1. Johnny Five bot playthrough (headless Chromium, WASD+Space+mutation keys, no teleports/grants/HP hooks) confirmed:
- BEFORE Zone 1 City: DIED at 84/150 infected (297s). Severe (40 infected): 53 soldiers + 16 SWAT vs 18 zombies. Player HP 100->0 in 19s.
- BEFORE Zone 2 Residential: DIED at 55/150 infected (191s). Severe: 60 soldiers + 7 SWAT vs 36 zombies. Player HP 100->0 in ~18s (jeep gunner chunks).
- Early game (Threat 1-2) was correct slight-disadvantage-then-gain; Severe 65% conversion was the cliff.
- Scale check: soldier rig scale 1.04, ~5.7% taller than civilian (1.00), ~4.3% taller than MP/police (1.02). Aaron's eye was correct.

## Aaron-approved changes (exact list, Dec 23 go-ahead)
1. Severe conversion 65% -> 35% (both on-foot soldier conversion and vehicle-to-jeep conversion).
2. Jeep gunner burst 10 -> 6 rounds, damage 6 -> 5 (max burst 60 -> 30).
3. Soldier burst 6 -> 5 rounds, damage stays 5/bullet (max burst 30 -> 25).
4. Soldier scale 1.04 -> 1.00 (civilian size); patrol cap/beret lowered so head-top matches.
5. Mutation range STAYS 72 (Aaron explicitly kept 72, not 160).
6. Bug fixes:
   - Guide: "green beacon" -> "green YOU label" (no beacon in game).
   - Guide/final stats: "Brutal/Brutals made" -> "BRUTE/Brutes made" (internal key `brutal:60` unchanged).
   - Guide: added mutation-range line (Standard Zombie must be inside green ring, 72 range, or mutation will not fire).
   - HUD: small-landscape media query (max-width 900px, max-height 560px) shrinks bars/chips/Guide/1st Person/Pause buttons and scales minimap 0.82 so buttons no longer crowd/overlap minimap. HUD spec layout unchanged.
   - Diagnostics: `trafficKinds` now includes response vehicles (jeeps/SWAT vans/squad) merged with traffic; new `vehicleKinds` field reports response vehicles alone.
   - Tests: stale v1.5 asserts updated to v1.6; new markers assert Severe 0.35, jeep dmg 5, jeep burst 6, soldier scale 1.00.
   - Draw calls: watch only, no risky change (City 824 -> 572 in after-run headless; varies by scene state).

## After playthrough
- AFTER Zone 1 City run 1 (same bot, 420s cap): timeout at 137/150 infected, HP 100 (min HP 100, zero damage events), Severe 32 soldiers + 6 SWAT (was 53+16).
- AFTER Zone 1 City run 2 (mutation-proximity bot): WIN 150/150 infected in 392s, HP 100 (min HP 100), Severe 36 soldiers + 10 SWAT, 6 jeeps, zero page errors. Winnable proven in City.
- AFTER Zone 2 Residential (mutation-proximity bot: stands by horde to mutate within 72, human-like): DIED at 94/150 infected (325s, was 55/150 at 191s). Severe: 31 soldiers + 8 SWAT (was 60+7), 6 jeeps. Bot retreat is crude (only under 35 HP) and it stood in soldier fire from t=238s; HP melted in 5/10 chunks (soldier burst now 5x5). Improved, still hard for a crude bot — Aaron phone test is the verdict. No WIN claim.
- Zero page errors in after-runs.

## Phone test
Aaron to phone-test: https://samaelsworkshop86.github.io/patient-zero-biohazard-game/?v=20261223a

## Severe 55% adjustment (Aaron, later Dec 23)
- Aaron phone verdict on 35%: too easy, do not want it that easy. Severe conversion 35% -> 55% both zones (originally 65% before Dec 23 rebalance). On-foot soldier conversion and vehicle-to-jeep conversion both 0.55.
- Unchanged: jeep burst 6 / damage 5, soldier burst 5 / damage 5, soldier scale 1.00, mutation range 72, all Dec 23 bug fixes, version 1.6, population 150.
- Guide text both zones updated 35% -> 55%; test markers updated to 0.55; cache-bust 20261223b.
- Playthrough at 55% (same mutation-proximity bot, no teleports/grants, 480s cap):
  - Zone 1 City: WIN 150/150 in 369s, HP 100 (min 100, zero damage events), Severe 54 soldiers + 7 SWAT + 9 jeeps vs 31 zombies, zero page errors.
  - Zone 2 Residential: timeout at 112/150 infected (481s), HP 100 (min 100, zero damage events), Severe 48 soldiers + 4 SWAT + 9 jeeps vs 40 zombies, 38 humans left, zero page errors. No WIN claim; bot variance is real (at 35% it died 94/150) — Aaron phone test governs.
- Phone test: https://samaelsworkshop86.github.io/patient-zero-biohazard-game/?v=20261223b

## Jeep damage 6 adjustment (Aaron, later Dec 23)
- Aaron: "Change the Jeep to damage six and keep the soldier five rounds per burst. And five damage."
- Jeep gunner damage 5 -> 6 both zones; jeep burst stays 6 rounds (max burst 30 -> 36).
- Soldier unchanged: 5-round burst, 5 damage/bullet. Severe stays 55%, soldier scale 1.00, mutation range 72, all Dec 23 bug fixes, version 1.6, population 150.
- Guide text both zones updated to jeep 6-round bursts / 6 damage; soldier Guide stays 5-round / 5 damage; test markers updated jeep dmg 6; cache-bust 20261223c.
- Tests: all Node suites PASS.
- Playthrough at jeep dmg 6 / Severe 55% (same bot, sequential runs, no teleports/grants, 480s cap):
  - Zone 1 City: DIED at 75/150 infected in 256s, HP -4, Severe reached, 29 soldiers + 3 SWAT + 9 jeeps at death, zero page errors. Bot stood in fire at Severe; variance vs prior City WIN at jeep dmg 5 — Aaron phone test governs, no winnable claim from this run.
  - Zone 2 Residential: timeout at 41/150 infected (481s), HP 100, Severe just reached (47 soldiers + 14 SWAT + 9 jeeps), zero page errors. No WIN claim; slow bot spread this run — Aaron phone test governs.
- Phone test: https://samaelsworkshop86.github.io/patient-zero-biohazard-game/?v=20261223c
