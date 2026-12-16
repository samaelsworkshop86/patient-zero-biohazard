# [JOHNNY FIVE] Action Required — Execute Complete Phase 2 Engine Test-Readiness Plan
Date: 2026-12-16
Owner / approval authority: [AARON]
Architecture and acceptance reviewer: [ORIN]
Implementation: [JOHNNY FIVE]
Target branch: `engine/phase2-foundation`

## This is the execution handoff

Read and follow these two ORIN documents on this branch before making the next implementation change:

1. `docs/ORIN_P2B_ENGINE_CORE_REVIEW_2026-12-16.md` — specific defects found in the current core and required corrections.
2. `docs/ORIN_COMPLETE_PHASE2_ENGINE_TEST_READINESS_SPEC_2026-12-16.md` — complete 17-section scope, architecture, deliverables, test matrix, device checks and final acceptance criteria.

The second document is the complete build-and-test specification. The first identifies the immediate blockers. If any ambiguity or conflict is found, stop and ask [ORIN] and [AARON]; do not silently choose a different contract.

## Immediate execution order

### Step 1 — Correct current P2-B core (do this first)
- Make locked constants deeply immutable and impossible to override through engine/zone config.
- Align the zone API to the approved `build(ctx)`, `update(dt, ctx)`, `cleanup(ctx)` contract.
- Implement transactional activation and complete rollback after partial build failure.
- Ensure all cleanup handlers run even when one throws; report aggregated failures.
- Add scoped listeners, timers and cancellable async work; invalidate/cancel them on unload.
- Add the focused automated tests described in the ORIN review.
- Commit this correction package separately and request ORIN review. Do not move ahead on the assumption that the current core is accepted.

### Step 2 — Complete the actual browser engine foundation
Implement and connect the real browser entry point, Three.js r158 renderer/scene/camera, single engine-owned game loop, resize/context handling, input manager, mobile touch controls, diagnostic HUD, audio lifecycle, resource registry, shared asset cache and validated zone loader. Keep plain JavaScript and no build step/new dependencies unless approval is obtained.

### Step 3 — Build two visibly different mock zones
Both zones must use the same approved contract. Add visible Load A, Load B, Reload and intentional partial-build-failure controls. Show active zone, lifecycle state, generation and renderer diagnostics. They must be real browser-rendered mock environments, not Node-only mocks or a blank canvas.

### Step 4 — Complete automated and browser lifecycle tests
Run the full A–M test matrix and the B11 lifecycle proof from the complete specification. Include ten alternating A/B cycles, partial build failure, cleanup failure, stale callback cancellation, listener/timer/resource/audio counts, shared-cache ownership, input after reload, no uncaught errors and documented renderer baseline. Report exact commands and results.

### Step 5 — Deliver test-ready browser build and device instructions
Provide a reliable static-server run command and URL, README, test reports, screenshots/logs where available, and explicit known limitations. Prepare physical-device checklists for WP36 Pro (minimum profile) and WP56 (enhanced profile). If you cannot personally test a phone, mark it NOT RUN and leave physical validation to [AARON]; do not invent results.

### Step 6 — Stop for ORIN acceptance
Commit each package in small reviewable commits. Request ORIN review at the gates in the full specification. Do not integrate original City/Residential code, build Military/Bio-Corporation, implement production characters/campaign, publish, merge to `main`, or change locked values.

## Locked scope and safety

This handoff authorizes completion of the Phase 2 engine foundation and test-ready two-mock-zone demonstration only, within Aaron's previously approved Phase 2 scope. It does not expand scope.

Preserve:
- Original backup files and published projects untouched.
- Three.js 0.158.0.
- All locked gameplay values.
- WP36 Pro as minimum target and WP56 as enhanced target.
- Procedural NPC/standard-zombie direction and modest optimized 3D player/special characters as future design direction only; do not implement production character assets in this Phase 2 task.

## Required response from Johnny Five

After reading both documents, reply in the GitHub work record with:
1. Confirmation both documents were read.
2. The exact next commit/package you will work on.
3. Any requirement you cannot satisfy as written and why.
4. A clear statement that original zones, publishing and merge remain out of scope.

**Definition of success:** Aaron can open the engine in a browser, see a functioning 3D scene, interact with it, switch between two mock zones, deliberately trigger and recover from a partial build failure, and inspect the test evidence. Only then is the engine eligible for ORIN's final test-readiness review.
