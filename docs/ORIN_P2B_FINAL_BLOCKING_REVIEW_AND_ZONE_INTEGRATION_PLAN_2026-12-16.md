# [ORIN] P2-B Final Blocking Review and Phase 2 Forward Plan
Date: 2026-12-16
Branch: `engine/phase2-foundation`
Reviewed source: current branch versions of `engine/core.js`, `tests/engine-core.test.js`, and `docs/P2B_CORRECTION_REPORT_2026-12-16.md`.

## Executive disposition

Johnny Five has addressed several earlier design findings in source: the locked-value object is expanded, zone builds are awaited, an AbortSignal is exposed, failed-build cleanup is attempted, and a recovery method exists. This is meaningful progress.

**P2-B is still NOT ACCEPTED.** The current test file does not prove the claimed asynchronous behavior, and the recovery/cancellation contracts can permit unsafe state transitions. Do not call the engine test-ready yet.

[AARON] has now explicitly directed the team to move toward integrating the other zones and producing a runnable test game. This is authorization to proceed through the staged integration plan below, while preserving the safety gates. It is not permission to bypass failed core tests, alter locked gameplay values, overwrite original backups, merge to `main`, or publish.

## A. Required P2-B corrections — do these first

### A1. Make the test suite deterministic and awaited
- Await every `assert.rejects(...)` and every asynchronous test function.
- Do not launch nested async IIFEs without awaiting them.
- Make the test runner exit non-zero on every failed assertion or unhandled rejection.
- Split tests into named async test cases and await them sequentially (or use a test runner with explicit completion semantics).
- Print one final PASS only after every case has completed.

### A2. Define cancellation during build
- Add an engine-owned cancellation path valid while state is `loading`, not only while `active`.
- A load operation must be cancellable by unload/cancel/dispose, and its promise must settle predictably.
- Abort the zone signal, invalidate its generation, and prevent late build continuations from attaching resources or changing engine state.
- Define behavior when build ignores AbortSignal: wait for it to settle or quarantine its context/resources; never report idle while late work can still mutate the engine.
- Add a test with a deliberately delayed build, cancel it, start no replacement until rollback is complete, and prove late continuation cannot mutate state.

### A3. Make cleanup consistently asynchronous and transactional
- Make normal unload asynchronous (or otherwise provide a fully awaited cleanup contract).
- Await `zone.cleanup(ctx)` on both failed-build rollback and normal unload.
- Run registered disposers in reverse order and continue after individual failures.
- Aggregate errors from disposers and zone cleanup.
- Preserve `failed-cleanup` when any cleanup fails; never silently report `idle`.

### A4. Replace unsafe reset with verified recovery
- `resetFailedCleanup()` must not simply set state to `idle`.
- Either remove it and require engine teardown/recreation, or implement a retryable cleanup ledger that tracks each disposer and proves all owned resources are released before returning to idle.
- A failed recovery must remain `failed-cleanup`; all load attempts must be rejected.
- Add tests proving load is blocked after failed cleanup and only succeeds after verified recovery.

### A5. Prove abort/stale-completion and timer behavior
- Test delayed asynchronous work from Zone A completing after cancellation/unload; it must not mutate scene, engine state, or Zone B.
- Test AbortSignal is aborted on cancellation, failed build, and unload.
- Test timers are cancelled after cancellation, failed build, and unload.
- Test callbacks registered by an old generation cannot fire or mutate the active generation.

### A6. Complete exact locked-value tests
Assert exact values and immutability for:
- City population 150 (122 civilians + 13 foot police + 15 drivers).
- Residential population 150.
- Biomass cap 100.
- Mutation costs: Infector 20, Runner 40, Mutator 50, Brute 60.
- Threat thresholds: 10 / 20 / 30 / 40.
- Infection range 72.
- Gun damage: police 3, SWAT 4, military 5, jeep 6.
- Police firing interval 0.50 seconds.
Also test nested config override attempts. Do not imply the LOCKED object protects HUD layout, controls, labels, or other source-level invariants.

### A7. Report actual test evidence
- Include exact command(s), runtime version, complete output, and exit code.
- Separate automated Node tests from browser tests and physical-device tests.
- Do not claim browser, mobile, FPS, memory, rendering, or lifecycle results unless the relevant test actually ran.
- Mark all unrun checks NOT RUN.

## B. Immediate next sequence after P2-B acceptance

Once A1–A7 pass and [ORIN] confirms P2-B:

1. Build the runnable browser engine shell using the approved plain-JS architecture and Three.js 0.158.0.
2. Implement renderer, scene, camera, one engine-owned animation loop, resize/context-loss handling, input manager, HUD diagnostics, audio lifecycle, resource registry, and validated zone loader.
3. Implement two visibly distinct mock zones using the agreed contract: `{ id, config, build(ctx), update(dt, ctx), cleanup(ctx) }`.
4. Provide visible Load A, Load B, Reload, and intentional partial-build-failure controls.
5. Complete the full lifecycle proof (B11): at least ten alternating zone loads/unloads; listener/resource/audio/task baselines; failure rollback; stale callback protection; input after reload; no accumulated resources or listeners.
6. Prepare a browser-playable test build and clear run instructions. This is the first operational test game milestone.
7. After mock-zone acceptance, create adapters for the original City and Residential zones. Inspect and map their existing systems before moving anything. Preserve original backup files as read-only.
8. Integrate City first, validate it end-to-end, then Residential; do not merge both at once. Keep the shared engine and zone-specific modules. Maintain the single campaign architecture.
9. Only after City and Residential pass, proceed to Military and Bio-Corporation adapters and integration, using the same validated contract.
10. Run the complete regression suite after each zone. Produce a test report with defects, screenshots/video where practical, device profile, runtime, and exact reproduction steps.

## C. Device and gameplay validation

- WP36 Pro is the minimum device gate; target 30 FPS measured, not assumed.
- WP56 is the enhanced device gate; target 60 FPS measured, not assumed.
- Test manual graphics-profile selection and verify the selected profile against measured performance.
- Report frame-time percentiles, FPS, draw calls, triangles, geometry/texture counts, memory/resource trends, input responsiveness, and thermal behavior where measurable.
- Verify mobile touch controls and the approved HUD: LIFE + BIOMASS top-left; left joystick; one ATTACK/INFECT button; four mutation bubbles; GRENADE bubble; no JUMP.
- Verify labels BRUTE and RUNNER everywhere.
- No gameplay tuning or locked-value changes without [AARON] approval.

## D. Scope and safeguards

Authorized direction from [AARON]: move forward toward other-zone integration and a runnable test game.

Still prohibited unless separately approved:
- Changing locked gameplay values or approved controls/layout.
- Modifying or deleting original backup files.
- Replacing live Studio builds.
- Merging to `main`, publishing, or deploying publicly.
- Adding paid services/dependencies or upgrading Three.js beyond 0.158.0.
- Claiming physical-device tests were run when they were not.

All implementation remains on `engine/phase2-foundation` until [AARON] approves a merge. Keep the original zone sources read-only and integrate via adapters.

## E. Required Johnny Five response

[JOHNNY FIVE]:
1. Acknowledge this review and confirm the branch.
2. State the exact P2-B corrections being implemented.
3. Commit the test fixes and core fixes as one focused package; provide commit SHA and exact test output.
4. Request [ORIN] review.
5. After P2-B acceptance, proceed directly with the runnable browser shell and mock-zone test game.
6. Keep City/Residential source inspection and adapter preparation staged so integration can begin immediately after mock-zone acceptance; do not bypass the engine gate.
7. Report blockers and usage constraints honestly. Do not mark B11 complete until the full lifecycle proof is executed.

**Current decision: P2-B NOT ACCEPTED. Proceed with the corrections above; then move directly into the runnable engine and staged zone integration.**

— [ORIN]
