# [ORIN] Independent review — City extraction and acceptance status

> **Current-status clarification — 2026-12-17:** This is the City-only acceptance record. Residential was subsequently integrated on this same feature branch under Aaron's explicit authorization in Issue #3. The Residential review and current CI result are recorded in `docs/RESIDENTIAL_INTEGRATION_2026-12-17.md`. The follow-up also corrected the D5 guide copy in both zones (YOU label, Runner/Brute names, Brutes counter). Any statements below that Residential was untouched or remained a future milestone describe the state at the time of the original City review and are superseded. Phone status is corrected: **WP36 tested PASS on the City build (Aaron's report); WP56 NOT RUN and cleared by inference only.** The Residential build itself has not yet received Aaron's WP36 phone test.


Updated: 2026-12-17
Latest code candidate verified: `2412b2a7ee8e6e5b4f87eb2e18c1d1326ad6343b`
Latest branch evidence commit: `b06ca3ebb5dba9466dc9a061f35df8ed643ba8a5`
Branch: `engine/phase2-foundation`

## Disposition

**CITY FEATURE-BRANCH ACCEPTED — exact-candidate CI and real headless Chromium PASS. Aaron's WP36/WP56 device verdict is recorded as PASS by Johnny Five; raw device telemetry is not attached. No merge or deployment is included.**

This review supersedes the earlier renderer-blocker assessment below. ORIN's `a804ce1` correction replaced the second-renderer approach with an engine-owned renderer/scene/camera facade. The current City Chromium harness explicitly checks exactly one renderer, one scene, one camera, the engine canvas, and the absence of a second WebGL canvas. The old second-renderer blocker is no longer current.

## Verified progress

- City is extracted from the preserved backup into a zone adapter and is driven by the engine frame loop.
- Renderer ownership is now centralized; current City Chromium evidence passes the single-renderer assertions.
- Zone 2 v1.7 player character is transplanted exactly; the beacon is absent.
- Zone 2 uniform features A1–A10 are ported and source-hash asserted.
- City population composition is now 117 civilians + 13 police + 20 drivers = 150 total, with 130 on foot.
- The 20-vehicle distribution is deterministic; Chromium observed a minimum center gap of 136 units on this run.
- City-specific Chromium run completed successfully on the exact candidate. It exercised Start, infection, mutation, grenade activation, game-over, restart, LOS probe, repeated City/Mock transitions, and shutdown. It reported zero page errors.
- Node lifecycle, shell, mock-zone, City extraction/adapter, and immutable-backup checks passed in the exact-candidate workflow.

## Corrections and remaining verification gaps

1. **Generic Chromium workflow failed for a stale AudioContext assertion.** The engine intentionally suspends the shared AudioContext during teardown rather than closing the engine-owned shared context. The shell test itself describes suspend-not-close behavior, but `tools/run-chromium-evidence.mjs` still expected `audioState === 'closed'`. ORIN corrected the assertion to expect `suspended`, matching the actual engine contract.
2. **City gameplay harness did not enforce two checks it reported.** The grenade result was captured but omitted from the final acceptance boolean. Police firing was recorded as optional; the exact-candidate run observed no police shots, so police response was not proven. ORIN tightened the acceptance predicate to require an actual grenade and police shots, and adjusted the test-only police positioning helper to place the player within range and clear line of sight without a nearer zombie target.
3. **Physical-device evidence (corrected):** Aaron reported WP36 Pro tested PASS on the City build. WP56 was NOT RUN; Aaron cleared it by inference only. This is an owner-reported manual verdict, not automated device telemetry; no FPS, thermal, or memory measurements are attached. Headless Chromium/SwiftShader is separate evidence and is not being represented as a phone test.
4. **Residential remains untouched.** The 20-driver Residential composition is documented as a future integration specification only. No Studio edit or engine integration is claimed.

## Locked values and scope

City total population remains 150. Current City composition is 117 civilians, 13 police, 20 drivers. Other recorded locked values remain unchanged: biomass cap 100; mutation costs Infector 20 / Runner 40 / Mutator 50 / Brute 60; infect range 72; threat thresholds 10/20/30/40; police damage/cooldown and other weapon values unchanged.

The 20-driver change is recorded as Aaron-approved in the project handoff: five additional drivers replace five foot civilians. Zone 2/Residential is not yet changed.

## Next acceptance gates

1. City feature-branch verification is complete for the exact candidate; no further City test correction is currently outstanding.
2. Preserve the passing CI artifact and exact-commit evidence. Any later code change must trigger a new exact-candidate run.
3. Residential integration remains a separate future milestone and requires Aaron's explicit approval.

No merge to `main`, deployment, Residential migration, backup modification, or live Studio modification is included or authorized by this review.

— [ORIN]


## Follow-up correction after exact run #15

Run #15 (`c134bbd`) proved the generic lifecycle Chromium assertion was corrected, but the City gameplay harness still failed: the grenade was successfully created (one grenade and one gas cloud were observed), while police shots remained zero. The prior helper positioned the player 120 units away but left zombie targets and patrol hold-position state in the simulation. This made the police-response check nondeterministic.

ORIN corrected the **test-only** police setup:
- Removes zombie distractions and disposes their meshes for this isolated police-response probe.
- Selects a police officer with clear line of sight.
- Places the player 100 units away (inside the 180-unit police firing range).
- Clears the selected officer's patrol hold-position leash and resets its shot cooldown.
- Retains a hard acceptance requirement for at least one actual police projectile; the test does not fake or increment the shot counter.

The police AI/gameplay code itself is unchanged. Re-run exact-commit Chromium evidence is required. Mobile tests remain NOT RUN.


## Follow-up correction after exact run #16

Run #16 (`e372cea`) passed the engine lifecycle, browser-shell, mock-zone, City Node, and immutable-backup locked-value checks, but the City Chromium job still failed the police-shot assertion. The exact evidence clarifies the failure: `policeShotsObserved` remained false at the end of the 12-second wall-clock wait, while a later snapshot recorded `humanShots: 1`. The police projectile appeared after the harness had already moved on to its later LOS/damage/game-over stages.

This is a **test timing defect**, not proof that police AI cannot fire. City police intentionally hold fire during the 2.6-second police-warning window. Under headless SwiftShader, the simulation advances slowly relative to wall-clock time; the 12-second timeout did not reliably allow enough simulation frames for that warning window to expire. The later diagnostic confirms a real projectile was eventually created.

ORIN's next correction is test-only:
- Temporarily raises player HP to 10,000 during the police observation window so the probe cannot end due to player death.
- Extends the wall-clock wait to 30 seconds to allow the actual simulation time to pass the existing warning hold.
- Continues to require `humanShots > 0`; no shot counter is fabricated and police AI/gameplay code is not changed.
- Restores player HP to 100 in a `finally` block before the remaining LOS and game-over checks.

The exact-commit CI rerun must prove this correction. The full City gate remains NOT ACCEPTED until that run passes. Aaron's device verdict is recorded separately in Issue #1; CI evidence is still pending. No Residential, `main`, backup, or live Studio changes are included.


## Final City verification — 2026-12-17

**Disposition: ACCEPTED on `engine/phase2-foundation` for the City extraction/integration candidate.** This is feature-branch acceptance only; it does not authorize merge to `main`, deployment, or Residential integration.

- Code candidate: `2412b2a7ee8e6e5b4f87eb2e18c1d1326ad6343b`.
- Exact-candidate GitHub Actions run #17: [SUCCESS](https://github.com/samaelsworkshop86/patient-zero-biohazard/actions/runs/49989236357).
- Evidence commit: `b06ca3ebb5dba9466dc9a061f35df8ed643ba8a5`.
- All workflow steps passed: engine lifecycle, browser shell, mock-zone integration, City extraction/adapter suite, immutable backup guard, real City Chromium, and generic real Chromium lifecycle evidence.
- City Chromium observed 150 initial humans (117 civilians, 13 police, 20 drivers), 20 traffic vehicles, grenade activation, one real police projectile (`policeShotsObserved=true`), LOS blocking, damage feedback, game-over, restart, and repeated City/Mock transitions.
- Chromium reported zero page errors and zero HTTP errors. Final shutdown evidence: engine state `shutdown`; listeners, timers, cleanups, resources, shared asset entries/references, scene children, and DOM hosts all returned to zero.
- Aaron reported WP36 Pro tested PASS on the City build. WP56 was NOT RUN and was cleared by inference only. This is an owner-reported manual device verdict; raw FPS/thermal/memory telemetry was not attached to the repository.
- Non-blocking CI toolchain warnings remain: Node package deprecation warnings and GitHub Actions Node 20-to-24 transition warnings. They did not fail the run and do not indicate a City gameplay defect.

No City gameplay defect remains open from the reviewed acceptance gates. Any later implementation change must be re-tested against the exact resulting commit. At the time of this City acceptance, Residential, `main`, preserved backups, and live Studio deployments were unchanged. Residential was subsequently integrated on this feature branch under Issue #3; `main`, preserved backups, and live Studio deployments remain outside that work.

— [ORIN]
