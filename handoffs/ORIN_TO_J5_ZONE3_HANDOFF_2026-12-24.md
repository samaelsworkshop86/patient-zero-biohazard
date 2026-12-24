# ORIN → JOHNNY FIVE: Zone 3 staging handoff
**Date:** 2026-12-24  
**Repository:** `samaelsworkshop86/patient-zero-biohazard`  
**Branch:** `engine/phase2-foundation`  
**Last ORIN code commit:** `d8120dbd76c72bf25b4be0426298e13bb75460d3`

## Why this handoff exists
Aaron asked for a clear GitHub handoff so J5 can see exactly what ORIN changed, what is verified, what failed, and what must happen next. This is documentation only; it does not change gameplay code, merge branches, publish a build, or unlock Zone 3.

## ORIN code changes already committed
The six-commit staging series is on `engine/phase2-foundation` (six commits ahead of base `89a6a3c44b50b568ca67578e63f4f55337223436`, zero behind at the last recorded check).

Latest code commit:  
https://github.com/samaelsworkshop86/patient-zero-biohazard/commit/d8120dbd76c72bf25b4be0426298e13bb75460d3

Files changed by the latest commit:
- `zones/procedural-zone3-mixed.js`
- `assets/generated/zone3-map.js`
- `engine/crossunit.js`

Recorded changes:
- Improved portrait HUD layout and safe-area spacing.
- Reduced player ring radius to 2.10 m and reused transforms for marker rendering.
- Seeded fire-delay RNG.
- Restored legacy MP, soldier, and jeep weapon cadence and corrected target selection.
- Kept the severe threshold as a 55% population-conversion threshold, not a firing-rate buff.
- Applied final-tier diagnostic counting after rig fallback.
- Exported patrol handles and removed duplicate static patrol meshes before rebatching.

Recorded combat values:
- MP: 3 damage, 0.50 s cadence.
- Soldier: five-round burst, 5 damage per round, 0.095 s spacing, 1.35 s cooldown.
- Jeep: six-round burst, 6 damage per round, 0.065 s spacing, 1.35 s cooldown.
- Ranges: MP 8.10 m, soldier 8.775 m, jeep 10.575 m (legacy world units × 0.045).
- Jeep acquisition delay: 1.1 s.
- Target selection: closest player/infected.
- Sergeant remains visual-only/noncombat.

## Verification status — do not overstate
Latest recorded GitHub Actions run #79, “P2-C acceptance gate,” failed:
https://github.com/samaelsworkshop86/patient-zero-biohazard/actions/runs/51613296502

- Engine lifecycle suite: PASS.
- Browser-shell stub suite: FAIL.
- Failure: expected dev-mode zones `city,residential,military,biocorp`; actual list also included `procedural-zone3-c,procedural-zone3-mixed`. Failure location: `tests/browser-shell.test.js:115`.
- The subsequent mock-zone integration, City/Residential extraction/adapters, locked-values guard, Chromium install, City/Residential Chromium integration, screenshot preservation, and headless Chromium lifecycle steps were skipped.
- Evidence artifact was uploaded:  
  https://github.com/samaelsworkshop86/patient-zero-biohazard/actions/runs/51613296502/artifacts/17779741998  
  Artifact: `p2c-evidence-d8120dbd76c72bf25b4be0426298e13bb75460d3.zip`.

This artifact is CI evidence, not proof of Zone 3 gameplay or WP36 device performance. The code changes are committed but not fully validated.

## J5 action list
1. Inspect the six-commit staging series and the latest commit diff before changing anything.
2. Fix the browser-shell dev-mode zone-list regression. Keep dev-only procedural Zone 3 entries from breaking the expected production/dev shell contract; update tests only if the intended contract is explicitly justified. Do not simply weaken the test to hide an unintended regression.
3. Re-run the complete P2-C gate and report every pass, failure, and skipped step. Preserve the exact run URL and evidence artifact.
4. **Critical visual issue from Aaron:** vehicles (parked and driving) remain oversized. Scale vehicles and related visual elements to match the established Zone 1/2 marker scale. Compare directly against Zones 1/2; do not guess scale values. Capture before/after screenshots.
5. Validate map readability, props/colliders, vehicle placement, combat cadence, target selection, and performance in an actual playable staging build. Clearly separate tested results from approximations.
6. Obtain Aaron's approval before any deployment or publishing action. If a staging build is approved, keep it isolated from the public Zones 1–2 game and provide Aaron a direct playable staging URL plus screenshots.
7. Do not merge to the public branch, unhide/unlock Zone 3, or alter the public Zones 1–2 experience without Aaron's explicit approval.

## Existing constraints
- Three.js 0.158.0 remains the project engine.
- Preserve Studio-built maps and assets; do not recreate or redesign them in GitHub.
- Keep Zone 3 staging-only and hidden from public progression.
- Do not claim there is a playable Zone 3 URL until a staging deployment is actually built and verified.
- Target device for final visual/performance checks: Aaron's WP36 Pro.

**Aaron is the final approver.** This handoff is informational and requests J5's inspection, correction, verification, and report-back only.