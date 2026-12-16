# [ORIN] Complete Phase 2 Engine Completion and Test-Readiness Specification
Date: 2026-12-16
Repository: `samaelsworkshop86/patient-zero-biohazard`
Target branch: `engine/phase2-foundation`
Authority: [AARON] has authorized Phase 2 foundation work only. This document defines the work required to finish that foundation and make the engine runnable and test-ready. It does NOT authorize original-zone migration, campaign implementation, publishing, merge to main, paid services, or changes to locked gameplay values.

## 0. Objective and definition of done

Deliver a real, browser-runnable, mobile-testable shared Patient Zero engine foundation using the already-approved plain-JavaScript approach and Three.js 0.158.0. The deliverable must boot into a working 3D application, render and update a scene, accept input, display a functional diagnostic HUD, load and unload two mock zones through one common interface, clean up every zone-owned resource, recover from intentional build failures, and pass automated plus manual device testing.

A Node-only lifecycle object is NOT a completed engine. A static architecture document is NOT a runnable game. A test-ready deliverable must include the actual browser entry point and a repeatable way for Aaron to open and test it on the WP36 Pro and WP56.

## 1. Non-negotiable scope boundaries

IN SCOPE:
- Engine composition root and browser entry point.
- Three.js renderer, scene, camera, resize/context handling.
- Single engine-owned animation loop and deterministic update ordering.
- Input manager and mobile touch controls sufficient to test movement/action input.
- HUD shell and live diagnostics.
- Audio manager/lifecycle shell with safe browser audio unlock and mock-zone audio ownership.
- Resource registry, shared resource cache with acquire/release ownership, zone loader and validated zone configs.
- Two trivial but visibly distinct mock zones, A and B.
- Zone transition, cleanup, failure recovery and lifecycle tests.
- Automated tests, diagnostics, README/run instructions and device test report templates.
- Baseline and enhanced graphics profiles for WP36 Pro and WP56 as configuration scaffolding only, with safe manual overrides.

OUT OF SCOPE:
- Migrating original City or Residential code.
- Implementing Military or Bio-Corporation game content.
- Campaign/progression/save implementation.
- Production NPC, zombie, player or special-character implementation.
- CharacterFactory/CharacterAssetManager production implementation or GLB asset pipeline.
- New gameplay mechanics or modifications to any locked gameplay values.
- Three.js upgrade, TypeScript conversion, build system/toolchain expansion, new paid services.
- Publishing/deployment, changing live Studio projects, merging to main.
- A full graphics-settings menu beyond the minimum diagnostic/profile selector needed to verify profile selection.

Do not silently expand scope. If a dependency appears necessary, stop and request Aaron's approval.

## 2. Locked gameplay values and config safety

Authoritative values:
- Population: 150 humans per applicable original zone.
- Biomass cap: 100.
- Mutation costs: Infector 20, Runner 40, Mutator 50, Brute 60.
- Threat thresholds: 10 / 20 / 30 / 40.
- Gun damage: police 3, SWAT 4, military 5, jeep 6.
- Police firing interval: 0.50 seconds.
- INFECT_RANGE: 72.
- Other locked HUD/control/layout rules remain unchanged.

Requirements:
1. Centralize locked constants in one authoritative module.
2. Deep-freeze nested objects/arrays or expose immutable copies.
3. Zone config must not override locked constants; reject forbidden keys with clear errors.
4. Separate locked gameplay constants from allowed zone settings and device graphics settings.
5. Extend tests to prove attempted overrides fail and all values remain exact.
6. Keep B13 backup-source guard; clearly label manual-only checks. Add engine config/constant tests; do not claim the backup guard alone protects engine runtime values.

## 3. Required architecture and modules

Use simple ES modules or the agreed plain-JavaScript structure with no build step. Keep Three.js pinned to exactly 0.158.0. Avoid mixing core and addon versions. Document the exact loading method and version in one place.

Suggested structure (names may vary if interfaces and ownership remain explicit):
- `index.html` — actual browser app entry.
- `src/main.js` — composition root / boot / shutdown.
- `src/engine/Engine.js` — engine lifecycle and orchestration.
- `src/engine/Renderer.js` — WebGL renderer, scene, camera, resize, context events.
- `src/engine/GameLoop.js` — one loop, delta clamp, pause/resume, visibility handling.
- `src/engine/InputManager.js` — keyboard and touch, listener ownership.
- `src/engine/ZoneLoader.js` — validate, build, activate, deactivate, cleanup.
- `src/engine/ResourceRegistry.js` — owned disposables and reverse-order cleanup.
- `src/engine/AssetCache.js` — shared cache with acquire/release/ref counts.
- `src/engine/AudioManager.js` — audio unlock, zone-scoped sources, stop/dispose.
- `src/engine/Config.js` — locked constants, validated runtime/device settings.
- `src/ui/HUD.js` — diagnostic HUD and test controls.
- `src/zones/mock-a/MockZoneA.js`.
- `src/zones/mock-b/MockZoneB.js`.
- `tests/` — Node tests for logic/lifecycle/config; browser/device checklist for actual rendering.
- `docs/` — package reports, evidence, test results.

The exact folder layout can differ; no unnecessary scaffolding or dependencies.

## 4. Engine boot and browser operation

Must work when served from a simple local static server or supported repository preview, without a compilation step:
- A clear start instruction with exact command and expected URL.
- No missing imports, unresolved asset paths, module/CORS errors or runtime exceptions.
- A visible 3D canvas with scene, camera, ground/reference grid and at least one animated or moving test object.
- Renderer handles resize/orientation changes and uses a capped device pixel ratio.
- Handle WebGL unavailable/context-lost/context-restored states visibly and safely.
- Use one engine-owned animation loop; no per-zone requestAnimationFrame loops.
- Clamp large delta after tab suspension; pause or reduce work while document is hidden.
- Provide clean shutdown/restart path for tests.
- Display boot state and errors on-screen; retain console diagnostics.
- Verify no horizontal page overflow and controls remain usable on phone portrait and landscape.

Three.js guidance: use the renderer's supported animation-loop API for the central loop; expose renderer.info diagnostics. Do not use APIs introduced after r158.

## 5. Engine update order and state ownership

Define and document a single frame order, for example:
1. Collect input.
2. Update engine-level systems.
3. Update active zone simulation with bounded delta.
4. Update zone-owned animation/effects.
5. Render once.

Engine owns renderer, scene, camera, clock/loop, global input registration, shared cache and global audio context. A zone owns only the objects, listeners, timers, async work, audio sources and disposable resources registered to its zone scope. No zone may dispose engine-owned shared resources.

No mutable gameplay state may leak between zone instances. Every zone activation receives a fresh zone context/state.

## 6. Normative zone interface

Use the approved contract:
```js
{
  id,
  config,
  build(ctx),       // may be async; creates/registers zone resources
  update(dt, ctx),  // called by engine while active
  cleanup(ctx)      // idempotent; releases zone-owned resources
}
```

If a different interface is necessary, stop and submit a written amendment for ORIN/Aaron review before using it. Do not keep the current unreviewed init/dispose mismatch.

Zone context must expose narrow injected capabilities only: scene attachment, resource registration, scoped event subscriptions, scoped timers/async cancellation, asset-cache acquire/release, input state/read access, audio source registration, and validated config. Do not pass broad mutable engine internals or permit zone modules to import engine internals directly.

## 7. Transactional lifecycle and failure safety

The current `core.js` has blocking defects: config overrides can replace locked values; partial build failures do not clean up registrations; disposal exceptions can stop later cleanup; generation checks do not cancel work; listeners are not automatically scoped.

Required implementation:
- States must be explicit: idle, loading, active, unloading, and failed-cleanup (or equivalent).
- Reject overlapping loads/transitions.
- Build in an isolated pending scope; only mark active after build succeeds.
- On build failure, cancel pending async work and dispose every registered resource in reverse order; restore a known clean state only after cleanup completes.
- During unload, attempt every cleanup even if one disposer throws; collect/report all errors after attempting all disposers.
- Cleanup must be idempotent.
- Automatically unsubscribe zone-owned listeners and stop zone-owned audio.
- Automatically cancel zone timers and async work on unload.
- Use AbortController/AbortSignal or an equivalent generation-scoped cancellation token for async work. A stale completion from zone A must never attach objects or mutate zone B.
- Shared cache uses acquire/release reference counting. Zone release cannot dispose an asset still held by another active owner.
- Renderer/scene/engine-owned resources survive zone switches; zone-owned resources return to baseline.
- If cleanup cannot complete, surface a visible failed state and prevent unsafe next load until recoverable.

## 8. Two mock zones — real visible operation

Implement two minimal but visibly different mock zones using the exact same interface:
- Zone A: distinct ground/background, a few simple meshes, visible zone label and one simple movement/animation.
- Zone B: visibly different arrangement/color/objects and its own update behavior.
- Switching A↔B must happen through the ZoneLoader only.
- Add visible controls for Load A, Load B, Reload current, and Trigger intentional build failure.
- Show active zone, lifecycle state and generation in HUD.
- Each mock zone registers at least one scene object, one scoped listener, one scoped timer/async task, and one mock audio resource or safe no-audio stub so cleanup can be proven.
- Intentional failure occurs after partial resource registration to exercise rollback.
- No original game maps, gameplay systems or assets are copied into these mock zones.

The result must be a functioning small engine demonstration, not a blank canvas or a console-only test.

## 9. Input, HUD and audio

Input:
- Engine-level keyboard support for desktop verification.
- Touch controls/buttons usable on Android.
- Prevent page scrolling/zoom gestures only within the game control surface where required; do not globally break normal browser behavior.
- Input remains functional after ten or more zone transitions.
- No duplicate listeners after reload.

HUD:
- Show boot/engine state, active mock zone, generation, selected graphics profile, FPS/frame time, draw calls, triangles, geometry count, texture count and lifecycle error status.
- Provide mock-zone transition/test controls.
- Keep HUD lightweight; provide a way to hide diagnostics for visual testing.
- This is a Phase 2 diagnostic shell, not the production Patient Zero HUD.

Audio:
- Browser audio starts only after an explicit user gesture.
- Zone audio is scoped and stopped/released during cleanup.
- Audio context is engine-owned and reused; no duplicate contexts on zone switch.
- Test with a stub if audio playback is not needed; prove ownership and disposal behavior.

## 10. Resource registry and Three.js disposal

Track ownership of:
- Object3D/scene attachments.
- BufferGeometry.
- Material instances and their textures (with explicit shared ownership).
- Textures and ImageBitmap CPU resources where used.
- Skeletons only when not shared by another active user.
- Render targets, controls, post-processing resources if any.
- Event listeners, timers, AbortControllers, animation mixers/actions and audio nodes/sources.

Removing an object from the scene is not sufficient to free GPU resources. Call the correct dispose method only when the owning reference count reaches zero. Do not dispose shared materials/textures from a zone if another zone/cache consumer still owns them.

Add diagnostics to compare zone-owned resource counts before load, during active zone, and after unload. renderer.info may retain a small known internal baseline; document that baseline rather than falsely requiring every renderer counter to be zero.

Reference: Three.js official disposal guidance explains that geometries, materials and textures require explicit disposal and shared resources require ownership-aware cleanup: https://threejs.org/manual/pages/how-to-dispose-of-objects.html

## 11. Graphics profiles and target devices

Aaron approved the two-device graphics-settings direction:
- WP36 Pro = minimum/baseline profile.
- WP56 = enhanced profile.

Do not invent exact hardware detection assumptions. Provide manual profile selection and show which profile is active. Device auto-detection may be a hint only; never rely solely on model string or user-agent. Allow runtime capability checks and manual override.

Baseline profile should favor capped pixel ratio, modest shadows (off/low), restrained effects and conservative rendering. Enhanced profile may allow higher pixel ratio/detail only when measured safe. Same gameplay and population rules on both devices. No graphics setting changes gameplay.

Proposed targets are acceptance goals, not guaranteed capabilities:
- WP36 Pro: sustained 30 FPS minimum target.
- WP56: 60 FPS target where the device/browser/game workload supports it; 120 Hz screen does not imply 120 FPS.
- Capture FPS/frame-time percentiles, renderer.info calls/triangles/geometries/textures, heap where supported, zone load/unload times and thermal behavior.
- Test portrait and landscape; record Android/browser version and actual device display resolution.
- Do not claim a device passes until tested on the physical device.

The mock-zone engine test does not need 150 production NPCs; the full 150-character test belongs to later character/population acceptance. Do not implement production character systems as part of this task.

## 12. Automated test matrix — mandatory

Add runnable tests with clear commands and exit codes:
A. Locked constants: exact values; nested mutation blocked; config override attempts rejected.
B. Normal lifecycle: ten alternating A/B load-unload cycles.
C. Overlap: concurrent/reentrant load rejected without corrupting active state.
D. Build failure: failure after partial registration cleans all pending resources and returns to safe state.
E. Cleanup failure: one disposer throws but later disposers still execute; error is reported.
F. Listener ownership: zone listeners return to baseline after unload and failed build.
G. Timers/async: delayed zone-A callback is cancelled/ignored after switching to B.
H. Shared cache: ref counts increment/decrement; one zone cannot dispose shared asset still owned elsewhere.
I. Idempotence: repeated cleanup/unload does not double-dispose or corrupt state.
J. Input: input still works after ten A/B transitions; no duplicate listeners.
K. Config: malformed/missing/extra/locked config fields rejected with actionable messages.
L. Error handling: missing WebGL/renderer creation failure and zone build failure show clear UI state.
M. Static checks: no imports from forbidden paths, no accidental edits under backups, Three.js version pinned to 0.158.0.

Node tests do not replace browser/device testing. Report exact commands, output, commit SHA and any skipped tests.

## 13. B11 lifecycle proof — full acceptance evidence

Execute at least ten alternating A/B load-unload cycles and record:
- Active scene child count before/during/after.
- Zone-owned listener count.
- Timer/async task count.
- Audio source count / AudioContext count.
- ResourceRegistry ownership counts by resource type.
- renderer.info memory geometries/textures and render calls/triangles.
- Shared-cache reference counts.
- Input works after reload.
- No stale callback from previous zone.
- Forced build failure after partial registration leaves no zone-owned residue.
- Forced disposer failure still attempts all other cleanup and produces explicit error.
- No uncaught errors or console errors.
- Engine remains usable after failure recovery.

Run the lifecycle proof in a real browser with WebGL, not only Node mocks. Save logs/screenshots or a structured report. Distinguish expected renderer internal baseline from actual leaked zone resources.

## 14. Browser and physical-device test checklist

Desktop browser:
- Clean boot, visible 3D scene, no console errors.
- Load A, load B, reload, force failure, recover and repeat.
- Resize window and test orientation emulation.
- Confirm HUD diagnostics update and controls work.

WP36 Pro:
- Open the runnable URL/instructions on the physical phone.
- Verify actual browser and Android version, screen resolution and WebGL availability.
- Test portrait and landscape, touch controls, zone switching, forced failure/recovery.
- Run at least 10 cycles and a sustained 10-minute mock-zone session.
- Record sustained FPS, worst/95th percentile frame time if available, draw calls, triangles, geometry/texture counts, load times, memory observations, heat/throttling and any browser reload/crash.
- Minimum goal: stable 30 FPS for this lightweight mock engine. This is a target to measure, not a presumed pass.

WP56:
- Repeat the same functional tests.
- Verify enhanced profile and manual override.
- Measure performance; 60 FPS is a target, not a presumption.
- Confirm same gameplay/engine behavior as baseline profile.

If physical device access is not available to Johnny Five, deliver the test-ready build and exact test procedure, mark device validation NOT RUN, and wait for Aaron's results. Never fabricate device test results.

## 15. Deliverables required before ORIN can accept engine test readiness

1. Runnable browser app entry point and exact run instructions.
2. Complete engine foundation modules.
3. Two visibly different mock zones.
4. Functional transition/failure/recovery controls.
5. Diagnostic HUD.
6. Automated test suite and complete passing output.
7. Full B11 lifecycle proof report with measurements.
8. Desktop browser test report.
9. WP36 Pro and WP56 device test sheets, with unrun tests explicitly marked.
10. Updated README with scope, architecture, version pin and troubleshooting.
11. Package-by-package commits and a final summary commit on `engine/phase2-foundation`.
12. Explicit list of known limitations and any deviations from this specification.

## 16. Stop points and review protocol

- P2-B corrections: stop and request ORIN review before declaring the core stable.
- Renderer/loop/input/resource registry: commit as a reviewable package; request ORIN review.
- Mock zones and lifecycle tests: commit; request ORIN review.
- Final browser/device-ready build: stop for ORIN acceptance review.
- Do not proceed to original City/Residential integration until ORIN reviews the engine and Aaron explicitly authorizes the next phase.
- No merge to main unless Aaron explicitly approves after review.
- Keep originals and live builds untouched.

## 17. Final acceptance checklist

Engine is READY FOR TESTING only when all are true:
- [ ] Browser app boots and renders a functioning 3D scene.
- [ ] Three.js 0.158.0 is pinned consistently.
- [ ] One engine-owned loop updates and renders.
- [ ] Input and diagnostic HUD work.
- [ ] Audio/resource ownership is defined and cleanup-tested.
- [ ] Two mock zones load, update, unload and reload through one contract.
- [ ] Locked values cannot be overridden.
- [ ] Build failure and cleanup failure are safely contained.
- [ ] Zone listeners/timers/async tasks are automatically cancelled.
- [ ] Shared cache reference counting prevents premature disposal.
- [ ] Automated tests A–M pass or have explicit reviewed exceptions.
- [ ] Full B11 lifecycle proof is recorded.
- [ ] No backup files or main branch files changed.
- [ ] Desktop browser test passes.
- [ ] WP36 Pro test status recorded honestly.
- [ ] WP56 test status recorded honestly.
- [ ] ORIN final review says ACCEPTED.
- [ ] Aaron separately authorizes any subsequent original-zone integration.

**Final instruction to [JOHNNY FIVE]:** Complete this specification within the authorized Phase 2 foundation scope. Work in small commits, preserve all exclusions, do not mark a test passed unless it was executed, and stop at each review gate. The required result is a working, runnable, test-ready engine foundation with two mock zones—not merely a core class or documentation package.
