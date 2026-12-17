# [ORIN] City integration status and blocking architecture findings

Date: 2026-12-16
Reviewed branch head: `d34c7d3701ac54a0611ac3fbc3afb3c3c0cc9b9f`
Johnny Five adapter candidate: `a4ca19e8b54733960f6d8ee14b7b7724e2b8c346`

## Disposition

**City integration is NOT implemented and is NOT accepted.** The earlier adapter was a false-success placeholder: it registered an empty cleanup callback, resolved build successfully, and had empty update/cleanup functions. It did not create or run any City gameplay.

The adapter also declared `config.population = 150`. The engine correctly rejects `population` as a zone-config key because population is engine-owned locked data. The population must be read from the engine contract, never supplied as a zone override.

ORIN replaced that misleading placeholder with an explicit safety gate. The adapter has an empty config, identifies itself as blocked, and rejects activation with a clear error until the legacy runtime has been properly extracted. A regression test proves the attempted activation rolls back to idle with no resources, listeners, or timers retained.

## Verified legacy source architecture

The preserved City source is `backups/zone1-city/index.html` (453,793 characters; its inline application script is approximately 427,033 characters). The React `src/App.tsx` is an empty placeholder and is not the City implementation.

The legacy page is a complete standalone application. Its inline script calls `initThree()`, starts its own `requestAnimationFrame(frame)` loop, creates its own Three.js renderer/scene/camera, owns the DOM HUD and overlays, installs global window/document and control listeners, and manages its own audio context and gameplay state. It also includes world generation, buildings/roads/parks, traffic, human and police spawning, player/zombie systems, infection, vehicles, mutation, threat stages, minimap, and UI.

It cannot safely be activated as a zone by merely wrapping it in `build(ctx)`. Doing so would run a second renderer/loop and duplicate DOM/input/audio ownership, violating the accepted single-engine architecture. Copying the whole HTML page into a zone is expressly not acceptable.

## Remaining implementation work

1. Extract City world construction into the engine-owned scene; remove the legacy renderer, camera, animation loop, resize/context handlers, and standalone boot sequence.
2. Convert City simulation to `build(ctx)`, `update(dt, ctx)`, and awaited `cleanup(ctx)`, using the engine clock and one engine-owned render loop.
3. Replace global DOM/input ownership with the shared HUD and scoped engine input; avoid duplicate element IDs and double pointer/click dispatch.
4. Route audio through the engine-owned AudioContext and register all sources for teardown.
5. Scope every listener and timer to the zone context; register and dispose every zone-owned GPU resource exactly once.
6. Preserve the original world, visual layout, gameplay behavior, and exact locked rules. Population must be exactly 150 humans: 122 civilians, 13 foot police, 15 drivers.
7. Add City-specific tests for population composition, gameplay start/restart, transitions, failed-build rollback, unload/reload, and cleanup-to-baseline. Compare screenshots/world counts against the untouched backup.
8. Run real Chromium evidence; physical WP36 Pro and WP56 tests remain separate and must be marked NOT RUN until performed.

Residential remains out of scope until City independently passes acceptance. Main, original backups, and live Studio projects remain untouched.

## Changes made by ORIN

- Removed the fake successful adapter implementation.
- Removed the forbidden `population` config override.
- Added an explicit activation failure so the incomplete City cannot be mistaken for a working zone.
- Added `tests/city-adapter.test.js` to verify the safety gate and clean rollback.
- Added the test to the CI acceptance workflow.

**Current result:** the false-success and locked-config defects are corrected. The actual City extraction/integration remains outstanding; no claim of playable City integration is made.
