# [ORIN] P2-B Engine Core Review — 2026-12-16

Disposition: **P2-B NOT ACCEPTED for progression to P2-C yet.** The committed core is a useful lifecycle spike, but it does not satisfy the intended engine foundation or its safety contracts. This is a static code review of the committed files; ORIN did not execute Johnny Five's Node test in this review.

Reviewed commit: `bc41e77d7fff5390f49aaa98fd27256c9545fa56`
Branch: `engine/phase2-foundation`
Files reviewed:
- `engine/core.js`
- `tests/engine-core.test.js`
- `tools/locked-values-guard.js`
- `docs/P2A_SETUP_REPORT_2026-12-16.md`
- `docs/P2B_ENGINE_CORE_REPORT_2026-12-16.md`

## 1. What is good

- Work is isolated from `main`; no Phase 2 commits were made to `main`.
- The original City and Residential backup files remain unchanged in the reviewed branch diff.
- Plain JavaScript and no new build/dependency requirement are consistent with the approved direction.
- The core has a minimal state model, rejects a second load while active, tracks generations, and exposes a listener count.
- The reported Node test covers ten simple load/unload cycles, overlap rejection, stale generation detection, and invalid-zone rejection.
- The B13 guard has negative-fixture evidence for the three exact source declarations it checks, and the report honestly identifies manual-only checks.

## 2. Blocking corrections before P2-C

### B1 — Locked values are not actually locked in the engine

In `createEngine(config)`, `Object.assign({}, LOCKED, config || {})` allows callers to override top-level locked values. A supplied `costs` object can replace the nested costs entirely. The exported `LOCKED` object and nested objects are also mutable.

Required:
- Make the authoritative locked constants immutable (including nested objects/arrays).
- Reject or ignore attempts to override locked values through engine or zone configuration.
- Validate allowed per-zone configuration separately from locked gameplay constants.
- Extend automated guard/tests to inspect the engine's actual constants and reject override attempts; the current B13 script checks source backup files, not `engine/core.js`.

### B2 — Lifecycle failure cleanup is incomplete

If `z.init(this)` registers resources and then throws, the catch block only sets `state='idle'` and `zone=null`. It does not roll back registrations or call partial cleanup. Likewise, `unload()` sets the state to idle before calling `z.dispose(this)`; if disposal throws, later cleanup and the `unloaded` event are skipped.

Required:
- Implement transactional zone activation: collect resources during construction; on any failure, dispose all partial registrations in reverse order and restore a clean idle state.
- Disposal must attempt every registered cleanup even if one disposer throws; aggregate/report errors after all cleanup attempts.
- Do not report the engine as clean/idle until cleanup has completed or explicitly record a failed-cleanup state.
- Add tests for init/build throwing after resource registration and for one disposer throwing while later disposers still run.

### B3 — The API does not yet match the agreed zone contract

The documented interface is `{ id, config, build(ctx), update(dt, ctx), cleanup(ctx) }`. The current implementation calls `init(engine)` and `dispose(engine)`, and provides no per-frame `update` dispatch.

Required:
- Align the implementation to the approved zone contract, or record a deliberate reviewed contract amendment before implementation proceeds.
- Keep zone code dependent on injected context/interfaces, not direct imports of engine internals.
- Add a minimal mock zone A and mock zone B that use the same contract.

### B4 — Generation tracking is not stale-work protection

`isStale(gen)` only exposes a comparison. No lifecycle-owned timer, async callback, listener or task is automatically invalidated/cancelled on unload. The current test only checks that the returned generation differs after unload.

Required:
- Add engine-owned registration/cancellation for zone timers and asynchronous work (or a clearly defined cancellation token/signal).
- Ensure unload invalidates the zone generation and cancels all registered zone work.
- Test that a delayed callback from zone A cannot mutate zone B after an A→B transition.

### B5 — Listener ownership is incomplete

The listener map is engine-global and has no owner/zone scope. A zone listener can survive unload unless its caller manually invokes the returned unsubscribe function.

Required:
- Distinguish engine-lifetime listeners from zone-lifetime listeners.
- Automatically remove zone-owned listeners on cleanup.
- Test listener counts return to baseline after each unload and after failed activation.

### B6 — Current tests are narrower than the report wording

The test's “failure cleanup” case is an invalid zone with no id; it does not simulate failure after partial construction or resource registration. It does not test disposal errors, listeners returning to baseline, resource counts, timers, input, renderer or scene cleanup.

Required:
- Keep the existing tests, but describe them precisely.
- Add the failure-containment tests specified by B11.
- Do not mark B11 executed: the ten-cycle core unit test is not the full B11 lifecycle proof.

## 3. Missing engine foundation components

The current branch has no implementation yet for:
- Three.js renderer, scene and camera ownership;
- central animation/game loop and frame update order;
- input manager and engine-lifetime input listeners;
- HUD shell;
- audio lifecycle/ambient-bed ownership;
- resource registry and shared-cache acquire/release contract;
- validated zone configuration and actual zone loader;
- mock zone modules A and B.

These do not all need to be implemented in one commit. They do need to be built and verified in the agreed Phase 2 sequence before zone migration begins.

## 4. B13 guard assessment

The guard currently checks exact declarations for COSTS, BIO_MAX and INFECT_RANGE against the two original backup HTML files. This is useful source-integrity verification, but it does not guard the engine constants or prove that zone configuration cannot override them. Population, threat thresholds, weapon damage, police interval and HUD are reported as manual checks.

Required:
- Add a separate engine-output/config assertion test for all locked values.
- Preserve the distinction between automated checks and manual review; do not describe manual-only checks as automated guard coverage.
- Keep backup hashes and source files unchanged.

## 5. Three.js lifecycle relevance

Three.js resources such as geometries, materials and textures require explicit disposal when no longer used; renderer.info can help monitor geometry/texture counts and draw calls. The resource registry and zone cleanup path therefore need to be real before any original zone is migrated. References: https://threejs.org/manual/pages/how-to-dispose-of-objects.html and https://threejs.org/docs/pages/WebGLRenderer.html

## 6. Required next sequence

1. Johnny Five corrects B1–B5 and adds focused unit tests.
2. ORIN reviews the correction commit before further expansion.
3. Build the minimal renderer/scene/camera, game loop, input, HUD shell, audio ownership and resource registry.
4. Implement two trivial mock zones using the approved zone interface.
5. Execute the complete B11 lifecycle proof: ten alternating A/B load-unload cycles, partial-build failure, cleanup failure, stale callback cancellation, listener/resource/scene/audio counts, input after reload, and zero console errors.
6. Only after the engine foundation and mock-zone proof pass should we discuss integration of City and Residential, one at a time, with source traceability and phone validation.

## 7. Scope and authority

- This review does not authorize City/Residential integration, character-system implementation, campaign implementation, publishing, merging to `main`, or changes to locked gameplay values.
- The WP36 Pro remains the minimum hardware validation target; WP56 is the enhanced target. Device graphics profiles remain design requirements, not a reason to expand this Phase 2 package.
- Character tiering remains procedural NPCs/standard zombies and modest optimized 3D models for the player and special zombies; this is future architecture, not a P2-B acceptance criterion.
- Originals under `backups/` remain read-only.

**ORIN disposition: P2-B needs corrections. Do not start P2-C or add original zones until the lifecycle and locked-value issues above are resolved and reviewed.**
