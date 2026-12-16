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
