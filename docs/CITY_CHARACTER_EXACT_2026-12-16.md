# [JOHNNY FIVE] City exact Zone 2 character transplant (2026-12-16)

Aaron chose the exact Studio character over the recreation. This
supersedes docs/CITY_CHARACTER_SWAP_2026-12-16.md (recreation removed:
tools/residential-character.js deleted, 'residential-zone2-look' gone).

## Provenance (exact source)
- Studio Zone 2 export ZIP snapshot "Dec 13, 2026 8:14:55 PM",
  Zone 2 v1.7, downloaded read-only 2026-12-16, unzipped to
  ~/workspace/proactivity/zone2-export-20261216/ (outside repo paths).
- index.html: 13,627 lines, 642,458 bytes, sha256
  6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a.
  Start/guide labels read "Zone 2 · v1.7".
- Transplanted verbatim, lines 4862-5108 (13,519 chars): Approved
  Turnaround Model comment, _pzMats/_pzGeos,
  makeNeutralCharcoalSuitMat() sha256 328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392,
  getPatientZeroAssets() sha256 17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd,
  makePatientZeroMesh() sha256 4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323.
  Stored in tools/zone2-character-exact.js (provenance header + verbatim
  block); tools/extract-city.py hash-asserts all three functions in
  both the source file and the regenerated runtime, so hand-edits or
  a stale recreation fail regeneration. Regeneration idempotent:
  zones/city.js sha256 f45efd6bb0eaba7eb382e4ee477d9e859ed223476e8d816f81fc123d00573a6c.
- Differs from Dec 10 classic: classic makePatientZeroMesh 6,818 chars
  sha256 9e93ee4bb045... (byte-identical City/Residential backups);
  exact mesh 2,717 chars + 9,540-char shared asset builder, no hood.
- Dependencies buildArticulatedRig, V3, _bakePart, _mergeParts are
  byte-identical between City backup and Zone 2 export (hash-verified);
  no other transplant needed. Shared _pzMats/_pzGeos are cached across
  restarts exactly as in Zone 2; adapter GPU tracking/disposal covers
  them on unload (transitions verified clean in Chromium).
- buildPlayerVisual(): exact Zone 2 version (254 chars, sha256
  b1288ae2492ab4fc95c57dbce376fddef5d908f9205056e8a851efcc2b6b090a) —
  no beacon, YOU label. City build matches it byte-for-byte after
  beacon removal (hash-asserted).
- Zone 2 vein-pulse lines transplanted into syncAllMeshes
  (pVeinPulse, veinMat 1.15+pulse*1.05, backNeckVeinMat
  1.85+pulse*1.30); classic sac pulse retained but guarded (exact
  mesh has no sacs).

## Diff vs recreation
Exact mesh parts 60 (recreation 97); plain dark-gray suit with
neutral-charcoal shader (recreation had harness/coat tails/knee pads/
backpack the exact model does not), rolled sleeves, V-neck, mask,
messy hair, green veins forearms/hands/chest/neck/back-of-neck,
scale 1.13, wMul/armMul 1.12. Diagnostics playerCharacter is now
'zone2-exact-v1.7' (derived from veinMat+backNeckVeinMat; exact code
sets no character tag and was not modified to add one).

## Locked values / label
Unchanged: 150=122+13+15, costs 20/40/50/brutal60, cap 100,
range 72, single engine renderer. Version label stays **v1.0**
(Dec 10 City backup + exact character; not live v1.2) — reported,
not silently changed.

## Verification
- CITY TESTS PASS: exact Zone 2 v1.7 character transplant (function
  hashes match Studio export, vein pulse, no recreation, no classic
  hoodie, no beacon, YOU label), verbatim locked literals,
  composition 122+13+15=150 (civ 89+17+11+5), no locked config
  override, ownsRenderer=false/drivesRender, shell ctx
  renderer/camera wiring, honest no-browser failure + rollback, 5
  repeated City transitions on one engine renderer/scene/camera
  (single-context identity, placeholder domElement, baseline
  restore, engine renderer/canvas never disposed/force-lost/removed,
  registries empty), missing-engine-renderer refusal,
  locked-mismatch build rejection.
- ENGINE CORE / B11 MOCK / BROWSER SHELL tests PASS (verbatim in
  handoff).
- CITY CHROMIUM PASS, Chrome 159, zero page errors,
  policeShotsObserved=true: Start 150/0 playerCharacter=
  'zone2-exact-v1.7' playerHasBeacon=false playerMeshParts=60 ->
  infect -> Infector -> grenade -> police shots, life 97 -> game
  over -> restart 150/0; City<->Mock transitions clean, shutdown ok.
- Screenshots inspected: evidence/city-character.png (gameplay,
  YOU character dark suit/mask, green V-neck/forearms visible),
  city-character-closeup.png, character-side-by-side.png (approved
  reference left, exact character in City right; small at gameplay
  distance, veins merge — known caveat).
- Backups re-hashed identical (City 180b9c48..., Residential
  93e393cf...). Main/live/Studio/Residential untouched. Not
  pushed/deployed; no phone link. Phone WP36/WP56 NOT RUN.
- Usage checked live: 16%, resets Dec 23 7:24 AM CST.
