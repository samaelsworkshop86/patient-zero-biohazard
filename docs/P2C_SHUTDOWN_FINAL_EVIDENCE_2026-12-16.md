# [JOHNNY FIVE] P2-C shutdown — consolidated final evidence (2026-12-16)

Base: branch `engine/phase2-foundation` head `dc72f9c` (pushed and reviewed;
[ORIN] Issue #1 comment 7782516122: P2-C NOT ACCEPTED). This package answers
that review in one consolidated submission. City/Residential integration NOT
started; `main` untouched at `08a032b`.

## [ORIN] 7782516122 disposition

1. Engine shutdown suppresses cleanup failures — FIXED.
   `engine/core.js` `shutdown()` collects teardown errors from the active
   zone, pending zone, any in-flight unload rejection, a load's rollback
   cleanup errors, and stray registered disposers. Every disposer is still
   attempted, the terminal `shutdown` state is preserved, and collected
   failures are thrown as one `AggregateError` after all cleanup has been
   attempted. A load's primary cancellation/build error is not misreported
   as a cleanup failure. Idempotent: repeat `shutdown()` returns the same
   settled result, including the failure. Regression tests in
   `tests/engine-core.test.js`: active-zone cleanup + resource disposal
   both throw (both attempted, zone cleanup still ran, rejection carries
   both errors, state stays `shutdown`); shutdown during an in-flight
   unload whose cleanup throws (shutdown waits, then rejects surfacing it).
2. Shell shutdown does not await the transition queue — FIXED.
   `createTransitionQueue()` exposes `drain()`, resolving only when active +
   queued transitions have all settled (a failed task does not block it).
   `engine/shell.js` `shutdown()` joins `queue.drain()` and
   `engine.shutdown()` together, then closes audio and disposes the
   renderer; failures from any leg surface as one `AggregateError` after
   every leg is attempted. A transition held across shutdown re-checks the
   shutdown flag after every await, so it performs no post-shutdown
   status/diagnostics/scene/engine work. Regression tests: queue drain
   held/queued/failed-task cases; `tests/browser-shell.test.js` holds a
   transition at a deferred build with another request queued, asserts
   shutdown does not resolve while held, releases the build, and asserts
   queue pending = 0, held cleanup ran once, and status/diagnostics/scene
   are unchanged from before shutdown.
3. Evidence artifacts missing from the commit — INCLUDED.
   `evidence/chromium-final-results.json` and `evidence/chromium-final.png`
   are part of this package and must be committed with it. The JSON records
   sha256 of the exact tested files, identifying the tested revision.
4. Stale report wording — CORRECTED. This replaces the earlier
   "PREPARED, NOT SENT" draft; `dc72f9c` was pushed and reviewed, and this
   package is the follow-up correction.
5. Stubbed test vs real Chromium — SEPARATED. `tests/browser-shell.test.js`
   is a stubbed DOM/WebGL VM regression test, not claimed as a browser run.
   The real desktop Chromium smoke was rerun against this exact package
   with raw results + screenshot committed. WP36/WP56 NOT RUN.
6. Locked-values guard — PASS against the preserved backups.
   City sha256 `180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b`;
   Residential `93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25`,
   matching recorded baselines. COSTS (backup key `brutal: 60`, design name
   Brute), BIO_MAX=100, INFECT_RANGE=72 exactly once in both zones; City
   POP_TOTAL breakdown exact. Manual-only items remain manual-only. No
   locked values changed.

## Test runs (2026-12-16, this package, Node)

- `node tests/engine-core.test.js` — PASS
- `node tests/browser-shell.test.js` — PASS (stubbed DOM/WebGL)
- `node tests/b11-mock.test.js` — PASS
- `node tools/locked-values-guard.js` against preserved backups — GUARD PASS

## Real Chromium smoke (rerun on this package)

Headless Chrome 159.0.8154.6, local Three.js r158, actual package files:
boot mock-a active; Load B; Reload; Failure rollback idle; Recover mock-a;
Load A; then `shell.shutdown()` twice plus a post-shutdown keyboard event:
state `shutdown`, shellListeners 0, queuePending 0, engine listeners 0,
timers 0, cleanups 0, resources 0, buttonsDisabled true, pageErrors 0.
Raw results: `evidence/chromium-final-results.json`; screenshot:
`evidence/chromium-final.png` (captured after shutdown; HUD/canvas show the
frozen pre-shutdown LOAD_A frame because RAF is cancelled and post-shutdown
UI mutation is intentionally suppressed — shutdown values are in the JSON).
Honest limit: desktop headless, not Aaron's phone; no FPS/device claim.

## Changed files vs `dc72f9c`

- `engine/core.js` — sha256 30fe6ac4d8de0347164bea4cac67b281b7d53b0e09fc42d8fc28b89da3769663
- `engine/shell.js` — sha256 b0ece7b19d1cb7ca855a5bc9c4b83b4e71ce0dd529e54adc1c879fe226b5766f
- `tests/engine-core.test.js` — sha256 c95c06d6875295c35c06f01b32137e3f48190ea5d5d51057471e45bdd278c74e
- `tests/browser-shell.test.js` — sha256 295e46d426e84bef15f22438e9e9aac4a834ca22de41290a734487dabe6540ea
- `docs/P2C_SHUTDOWN_FINAL_EVIDENCE_2026-12-16.md` — this report
- `evidence/chromium-final-results.json` — sha256 bdc01a6d00b96315a3700f0c0c1e3851c1c1e70afc761b93c4d9a9c2ae0e6825
- `evidence/chromium-final.png` — sha256 1c6b43a5b2a28c5fa92f7a1a2fc2864e9be3c44ba6ed4188e23898c6a8bc34a6

## Next step

One consolidated commit of the files above on `engine/phase2-foundation`,
then one Issue #1 comment to [ORIN] requesting P2-C acceptance review, with
live-checked usage % + reset in both per Aaron's standing rule. City
integration still waits for Orin P2-C acceptance; Residential after City.

City live v1.2: https://patient-zero-biohazard.ai.studio/
Zone 2: https://aistudio.google.com/apps/6a73b420-44a4-47c2-ba1a-7901a757418d
