> SUPERSEDED 2026-12-16: Aaron chose the exact Studio Zone 2
> character; see docs/CITY_CHARACTER_EXACT_2026-12-16.md. The
> recreation below was removed.

# [JOHNNY FIVE] City character swap — Residential look (2026-12-16)

Aaron directed: pull the new character chosen in Residential (Zone 2) and
use it in the City engine build, before anything else. Phone link held.

## Source finding (honest)
- Dec 10 backups: City and Residential `makePatientZeroMesh()` are
  byte-identical classic hooded meshes (6,818 chars, sha256 prefix
  9e93ee4bb045 in both). Residential `buildPlayerVisual()` differs only
  by having no beacon pillar.
- The newer Zone 2 character (Dec 13 Studio edit: larger figure, green
  forearms/hands, suit reading brownish-gray under sunset) exists only
  in the Studio Zone 2 app; its code is in no local backup/export.
- Therefore this swap recreates that documented look
  (`docs/PATIENT_ZERO_CHARACTER_2026-12-13.md`, viewer/front/back
  reference images) as `tools/residential-character.js`, applied
  reproducibly by `tools/extract-city.py`. Exact code transplant still
  requires a current Zone 2 Studio export — Aaron/Orin decision.

## Change (only runtime diffs)
1. Classic comment + `makePatientZeroMesh()` replaced by the
   Residential-look builder on the same articulated rig: plain
   dark-gray suit (0x4c525c), dark tactical mask, glowing green eyes,
   messy dark hair, darkened flesh, green veins on forearms/hands/
   V-neck/neck (brighter chest + back-of-neck), harness/belt/pouches,
   knee pads, coat tails, backpack, scale 1.13 (~13% bigger).
   `userData.character='residential-zone2-look'`, sacs/sacMat
   compatibility retained.
2. City beacon pillar/tip removed from `buildPlayerVisual()` to match
   Residential (locked decision: no beacon). YOU label/ring retained.
3. Player-mesh comment updated. Diagnostics gain `playerCharacter`,
   `playerHasBeacon`, `playerMeshParts`; test hook `setPlayerDir`
   added for front-facing evidence. No gameplay/locked values changed:
   150=122+13+15, costs 20/40/50/brutal60, cap 100, range 72.

## Version label
Retained **v1.0**. This build is the Dec 10 backup plus character swap,
not the live v1.2 release; relabeling would misstate provenance.

## Verification
- CITY / ENGINE CORE / B11 MOCK / BROWSER SHELL tests PASS (verbatim
  in handoff), including new character assertions.
- CITY CHROMIUM PASS, zero page errors, single engine renderer,
  gameplay Start→infect→Infector→grenade→game over→restart,
  `playerCharacter='residential-zone2-look'`, `playerHasBeacon=false`,
  playerMeshParts=97. Police shots observed in two runs, not in the
  final run (SwiftShader timing; recorded honestly in results JSON).
- Screenshots inspected: front-facing YOU character with dark hair,
  mask, gray suit, green forearms/hands; side-by-side vs viewer
  reference in `evidence/character-side-by-side.png`. At gameplay
  distance veins merge into green areas (known Dec 13 caveat).
- Backups re-hashed identical (City 180b9c48…, Residential
  93e393cf…). Main/live/Residential untouched. Not pushed/deployed;
  no phone link made. Phone WP36/WP56 NOT RUN.
- Usage checked live at completion: 16%, resets Dec 23 7:24 AM CST.
