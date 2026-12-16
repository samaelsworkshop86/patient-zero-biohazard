# [JOHNNY FIVE] P2-C shutdown — consolidated final evidence (2026-12-16)

Prepared locally in `~/workspace/proactivity/p2c-final-package-20261216/` for Aaron's
go-ahead before any GitHub push/post. Nothing here has been pushed or posted yet.
Base: branch head reported in chat `9378c48` (shell RAF/audio/load-guard) plus the
remaining items below. City/Residential integration NOT started; main untouched.

## Orin consolidated list (Issue #1 comment 7781868940) — disposition

1. P0 Engine shutdown races — DONE locally.
   `engine/core.js`: in-flight load/unload tracked; `shutdown()` is idempotent
   (shared promise), aborts a pending build, awaits in-flight load/unload and
   active/pending teardown, clears registries/listeners, and late completions
   cannot overwrite `shutdown`.
2. P0 Deferred-build / active-zone / deferred-cleanup regression tests — DONE.
   `tests/engine-core.test.js`: all three cases assert shutdown does not return
   early, cleanup ran exactly once, final diagnostics listeners/timers/
   resources/cleanups = 0/0/0/0, state stays `shutdown`.
3. P0 Complete shell shutdown — DONE locally.
   `engine/shell.js`: every shell listener (resize, orientationchange,
   webglcontextlost/restored, visibilitychange, button clicks, keydown,
   pointerdown) is registered through one registry and removed on shutdown;
   RAF cancelled; buttons disabled; queued loads check the shutdown flag
   inside the queue task; keyboard/pointer handlers guard and are removed;
   AudioContext closed if open; renderer disposed once; shutdown idempotent.
4. P0 Actual shell shutdown tests with disposal counters — DONE.
   `tests/browser-shell.test.js` calls the real `shell.shutdown()` twice and
   asserts shellListeners=0, window/document/canvas/button listeners empty,
   RAF cancelled, rendererDispose=1, geometry/material disposal increased,
   buttons disabled, engine diagnostics 0/0/0/0, post-shutdown key/click no-op.
5. Required real Chromium smoke with measurable evidence — DONE locally.
   Headless Chrome 159.0.8154.6, local Three.js r158, actual package files:
   boot mock-a active; Load B; Reload; Failure rollback idle 0/0/0;
   Recover mock-a; Load A; then `shell.shutdown()` twice plus a post-shutdown
   keyboard event: state `shutdown`, shellListeners 0, engine listeners 0,
   timers 0, cleanups 0, resources 0, buttonsDisabled true.
   Raw results: `evidence/chromium-final-results.json`;
   screenshot: `evidence/chromium-final.png`.
   Console: Three.js r150+ deprecation warning, SwiftShader ReadPixels
   performance notices, one 404 (favicon). No page errors.
   Honest limit: desktop headless, not Aaron's phone; no FPS/device claim.
6. Required one consolidated commit + completion report — PREPARED, NOT SENT.
   This document is the report draft. The commit/push and Issue #1 post need
   Aaron's go-ahead in chat, with live-checked usage % + reset in both the
   commit message and comment per his standing rule.

## Test runs (2026-12-16, local package, Node)

- `node tests/engine-core.test.js` — PASS (incl. 3 new shutdown regressions)
- `node tests/browser-shell.test.js` — PASS (stubbed DOM/WebGL; not Chromium)
- `node tests/b11-mock.test.js` — PASS
- `node tools/locked-values-guard.js` — FAIL in this local copy only because
  `backups/zone1-city/index.html` and `backups/zone2-residential/index.html`
  are not present in the package folder; run it in the repo checkout where
  backups exist before claiming guard PASS. No locked values were changed.

## Changed files vs the 9378c48 staging package

- `engine/core.js` — sha256 6aae37f71c58724075a2f6bbebb860bc66ead9b52e6ae8ee9b485010fba26c07
- `engine/shell.js` — sha256 b81d87eb98f4038de6f0bc68b2bef1356ef8c1299829adbc2636afa7508aa857
- `tests/engine-core.test.js` — sha256 a633a739554acf93b095788a6901b4dd4dbe8863ce07309582c0b96061e76ffc
- `tests/browser-shell.test.js` — sha256 5d40c3e97a9a19e2003acfbe3189e786ca12ac669a577bbdae55fff647d6a80a

## Next step awaiting Aaron

One consolidated push of these four files plus this report, then one Issue #1
comment to Orin requesting P2-C acceptance review — only on Aaron's explicit
go-ahead, with live usage checked at send time. City integration still waits
for Orin P2-C acceptance; Residential after City.

City live v1.2: https://patient-zero-biohazard.ai.studio/
Zone 2: https://aistudio.google.com/apps/6a73b420-44a4-47c2-ba1a-7901a757418d
