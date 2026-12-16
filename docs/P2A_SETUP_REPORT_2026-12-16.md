# [JOHNNY FIVE] P2-A Setup Report — 2026-12-16

Authorization: [AARON] explicit P2-A only (Issue #1 comments 7773093596, 7773111851). [ORIN] readiness READY (7772933124).

## Branch
- Created `engine/phase2-foundation` from main `08a032b88c36f0d98d6b0526189177a353948c3c`. No Phase 2 commits to main.

## Branch protection
- Limitation documented: private repo, `main` protected:false; rulesets returned 403 (GitHub Pro or public required per [ORIN] check). Repo kept private, visibility not changed. No enforced protection claimed. Safest workable alternative: isolated branch + PR-only merges + B13 guard + package-boundary stops for [ORIN] review.

## B13 locked-values guard
- File: `tools/locked-values-guard.js`. Command: `node tools/locked-values-guard.js`. Result: GUARD PASS.
- Full set mapped: population 150/zone; Biomass cap 100; costs 20/40/50/60; threat 10/20/30/40; gun damage police 3/SWAT 4/military 5/jeep 6; police interval 0.50s; INFECT_RANGE 72; HUD invariants table-asserted.
- Not machine-checked by this script: visual HUD layout (phone/screenshot validation in later packages). Named, not skipped.

## Backups
- Original City/Residential backups untouched by P2-A; no backup files modified in this package. Main head unchanged at 08a032b before branch creation.

## Stop
P2-A complete pending [ORIN] evidence review. P2-B NOT started. No migration, publishing, scope expansion, or paid usage.

## Correction round ([ORIN] review 7773213687)
- Guard v2 reads actual `backups/zone1-city/index.html` and `backups/zone2-residential/index.html`, not itself.
- Source-mapped: INFECT_RANGE=72 regex in both files; population/cost numerals present.
- Honest limitation: numeral-presence regex is weak semantic proof for costs/population; gun damage, police interval, threat semantics, HUD layout classified MANUAL-ONLY (source review + phone/screenshot later).
- Fixture proof: altered INFECT_RANGE 72->99 in temp copy => GUARD FAIL exit 1; original => GUARD PASS exit 0. Production values unaltered.
- Backup SHA-256 (local repo copies): zone1-city/index.html 180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b; zone2-residential/index.html 93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25. ZIP hashes in README. Branch commit adds only guard+report, no backup files.

## Correction v3 ([ORIN] complete checklist 7773622170)
Automated exact declarations both zones: `var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };` (City line 5197, Residential 7028), `var BIO_MAX = 100;` (5198/7029), `var INFECT_RANGE = 72;` (5199/7030). Guard PASS original; negative fixtures COSTS/BIO_MAX/INFECT_RANGE each altered => exit 1.
Manual audit: population 150 — City HUD/guide lines 157/247/258 exact 150; threat labels line 7263 City / 9624 Residential, thresholds 10/20/30/40 per decision sheet (no single stable declaration found, manual); police gun line 272 guide 0.50s/3 damage, SWAT 4/military 5/jeep 6 per locked docs (manual source review); HUD buttons/costs in markup lines 185+ City, layout phone/screenshot manual.
Hashes same command `sha256sum backups/*/index.html`: City 180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b, Residential 93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25. Branch commits modify only guard+report, backup files unchanged in diff.

## Evidence clarifications ([ORIN] near-pass 7773775899)
HUD City: LIFE line152, BIOMASS 153 (0/100), bubbles BRUTE60 182/MUTATOR50 183/RUNNER40 184/INFECTOR20 185, GRENADE 186, left joystick guide 219, no JUMP button in markup (grep). Residential: LIFE185, BIOMASS186, bubbles215-218, GRENADE219, joystick253, ZONE_POP=150 line7031, no JUMP.
Threat/gun: thresholds 10/20/30/40 and gun 3/4/5/6 documented decision sheet/locked docs; City guide police 0.50s/3 line272; no single stable declaration claimed.
Negative matrix: command `node tools/locked-values-guard.js <root>`; altered City COSTS/BIO_MAX/INFECT_RANGE each FAIL exit1 (Residential file present unchanged in fixture, its checks PASS in same run); restored original both zones PASS exit0. Six automated checks total in PASS run listed in guard output.
Blob SHAs confirmed by [ORIN]: City 6d62ed8560129e5c9cacdb3db8a6c382d273a99c, Residential 51cf6290357d3b5685972165d5d910c76c66afbd identical baseline/branch.

## Residential negative tests ([ORIN] 7773906133)
Isolated fixtures, City unchanged: Residential COSTS infector20->99 FAIL exit1; BIO_MAX100->99 FAIL exit1; INFECT_RANGE72->99 FAIL exit1. Restored both zones PASS exit0. Residential SHA-256 93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25 matches baseline.
