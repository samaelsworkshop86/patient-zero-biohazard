# [JOHNNY FIVE] City extraction — Zone 1 into the P2-C engine

Usage at writing (checked live): 13% of free weekly limit, resets Dec 23 at 7:24 AM CST.
Status: LOCAL STAGING ONLY. Not pushed, not merged, not deployed. Backups,
`main`, live builds and Residential untouched. Aaron approval needed to push
to `engine/phase2-foundation`; Orin review after that. City live v1.2:
https://patient-zero-biohazard.ai.studio/ — Zone 2:
https://aistudio.google.com/apps/6a73b420-44a4-47c2-ba1a-7901a757418d

## What was extracted

Source: `backups/zone1-city/index.html` (9,594 lines, ~444K),
sha256 `180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b`
(unchanged after extraction — re-hashed and identical).

`zones/city.js` (466,873 bytes, generated reproducibly by
`tools/extract-city.py`) contains, verbatim from the backup:

- The full City CSS (only `:root`/`html,body` retargeted to `:host` so it
  scopes inside a shadow root; every other rule unchanged).
- The full body markup: HUD (LIFE/BIOMASS, Threat, Humans/Infected,
  minimap), joystick, mutation cluster, start/guide/game-over overlays.
- The full runtime script: city generation, traffic, pedestrians, combat,
  mutations, demo attract mode, audio, minimap — unmodified except it now
  runs inside `cityRuntime(env)` with injected `window`/`document`/`THREE`/
  RAF/timers, plus a read-only diagnostics epilogue.

## Adapter contract (real build/update/cleanup, no placeholder)

- `build(ctx)`: requires a real browser document/window/THREE and refuses
  to fake a load otherwise. Mounts City in a shadow root under
  `ctx.mount`, registers cleanup + resource with the engine BEFORE starting
  the runtime (partial-build rollback works), tracks window listeners,
  timers, AudioContexts, the WebGL renderer and scene graph, then asserts
  City diagnostics against `ctx.locked` — a mismatch fails the build.
  Definition config is presentation-only; there is NO population (or any
  locked-value) override.
- `update(dt)`: the engine/shell frame loop drives City — City's captured
  `requestAnimationFrame(frame)` callback is invoked from `update`.
- `cleanup()`: cancels the pending frame, clears timers, removes window
  listeners, closes AudioContexts, traverses the scene disposing
  geometries/materials/textures, disposes + force-loses the renderer
  context, clears the shadow root and removes the host element.
  Idempotent; engine cleanup and `def.cleanup` can both run.
- `ownsRenderer: true`: City still creates its own renderer/scene/camera/
  HUD/input inside the adapter. That is the real game running under engine
  lifecycle — shared-module extraction of those systems is later work and
  is NOT claimed here.

## Shell wiring

- `index.html`: `#zoneMount`, Load City button, `zones/city.js` script,
  `body.city-active` hides shell HUD/controls/canvas.
- `engine/shell.js`: wrap passes `ctx.mount/document/window/THREE`,
  preserves `ownsRenderer` + diagnostics, skips shell render while City is
  active, guards shell keyboard shortcuts while City owns input, boots
  City on `?zone=city` (default remains Mock A), exposes
  `PatientZeroShell.currentDiagnostics()`.

## Locked values (asserted in code and tests)

Population 150 = 122 civilians (89 scattered + 17 street + 11 Elmwood +
5 Willow) + 13 police + 15 drivers; Biomass cap 100; costs Infector 20 /
Runner 40 / Mutator 50 / Brute 60 (backup literal key `brutal: 60`);
threat stages at 10/20/30/40 infected; infect range 72; gun damage
police 3 (0.50s interval) / SWAT 4 / military 5 / jeep 6.

## Verification (local, this staging)

- `node tests/city.test.js` — PASS (verbatim literals, composition
  arithmetic, no locked override, shell wiring, honest no-browser failure
  + rollback, 3 lifecycle cycles, locked-mismatch rejection).
- `node tests/engine-core.test.js`, `tests/b11-mock.test.js`,
  `tests/browser-shell.test.js` — PASS (accepted P2-C suites, no regression
  from shell wiring).
- `node tools/run-city-chromium.mjs` — CITY CHROMIUM PASS in real headless
  Chrome 159 (SwiftShader): `?zone=city` boots the real City (demo attract
  playing; humans + infected = 150, 13 police, 15 drivers, frames
  advancing, start card + HUD in shadow DOM, screenshot in
  `evidence/city-chromium.png`), transitions City -> Mock A (City DOM
  gone) -> City again (150 total again), shell shutdown ok with zero
  hosts/listeners/resources left, zero page errors.
  Evidence: `evidence/city-chromium-results.json` (file hashes recorded).

## Honest limits / blockers

- NOT pushed: GitHub push + Orin review need Aaron's go-ahead in main chat.
  The safety gate Orin committed in 51023f3 must be replaced by this
  adapter on the branch; that diff is Orin's to review/fix.
- Phone NOT RUN: WP36/WP56 performance/feel, touch joystick/buttons,
  landscape HUD and FPS on Aaron's phone are unverified. Headless
  SwiftShader frame rate (~8-12 frames in the snapshot window) says
  nothing about phone FPS.
- Start-button gameplay was not driven in Chromium (demo attract mode
  was); infect/mutate/grenade/win/lose paths are the verbatim backup code
  but were not exercised end-to-end here.
- Two WebGL contexts exist while City is active (shell + City); the shell
  canvas is hidden and not rendered, but context pressure on low-end
  phones is a real risk to check in the phone test.
- Residential untouched, as ordered; it follows City acceptance.
