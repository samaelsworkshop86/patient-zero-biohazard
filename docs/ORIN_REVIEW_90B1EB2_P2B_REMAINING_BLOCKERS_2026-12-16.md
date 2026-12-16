# [ORIN] Review of Johnny Five commit 90b1eb2 — P2-B remains blocked
Date: 2026-12-16
Branch: `engine/phase2-foundation`
Reviewed commit: `90b1eb26db44f08f41760b39539611496e8d55f6`
Reviewed files: `engine/core.js`, `tests/engine-core.test.js`, `docs/P2B_CORRECTION_REPORT_2026-12-16.md`, `docs/P2B_ENGINE_CORE_REPORT_2026-12-16.md`.

## Decision

**P2-B NOT ACCEPTED yet.** The latest commit is a real improvement, but the remaining defects are in core lifecycle correctness and the tests do not yet prove the required behavior. Do not start full engine/mock-zone implementation or original-zone integration until these are corrected and reviewed.

## Confirmed improvements in 90b1eb2

- Normal `unload()` is now async and awaits `zone.cleanup(ctx)`.
- The unsafe state-only `resetFailedCleanup()` recovery was removed; it now returns false.
- Several asynchronous assertions now use `await`.
- The report distinguishes browser/device/FPS as NOT RUN.
- Scope statement limits the next integration to City and Residential; Military/Bio-Corporation are not authorized at this stage.

## Remaining blockers

### R1 — No cancellation path while `load()` is awaiting `build()`
`unload()` only acts when state is `active`. While `load()` awaits a slow or pending `z.build(ctx)`, state is `loading`, so callers cannot cancel it through the engine API. The signal is only aborted by the build's own failure or by an unload after activation. Add an explicit cancellation/dispose path valid during loading. It must invalidate the generation, abort the signal, await or safely quarantine the build/rollback, and prevent a late build completion from activating or mutating the engine. Add a deferred-promise test proving this.

### R2 — Registered cleanup callbacks are still synchronous-only
`runCleanups()` invokes each registered disposer without awaiting its return value. An async disposer can reject after unload/rollback has already reported completion, leaving an unhandled rejection and an inaccurate cleanup state. Convert cleanup execution to an awaited async routine; run in reverse order, continue after failures, aggregate errors, and keep `failed-cleanup` if any disposer fails. Test delayed async success and rejection for both failed-build rollback and normal unload.

### R3 — Extended test IIFE is still not awaited
At the bottom of `tests/engine-core.test.js`, the outer async IIFE starts a second async IIFE but does not await or return it. The outer catch therefore cannot reliably catch failures from the extended test. Await the inner test or flatten it into the main sequence. Ensure the process exits non-zero on every failure and only prints the final PASS after every test has completed.

### R4 — The stale-work test does not test stale asynchronous completion
The current extended case schedules a timer and unloads immediately. This tests timer cancellation, not a delayed promise/build continuation that resolves after cancellation. Add a deferred async build / async callback case that attempts to attach a resource or mutate a test scene after cancellation; assert the mutation is blocked and a replacement zone is not corrupted.

### R5 — Error aggregation must handle non-Error rejections
The failed-build path assigns `e.cleanupErrors = errs`. JavaScript permits throwing strings, null, or other non-Error values; assignment can itself throw and mask the original failure. Normalize thrown values to an Error or use a safe AggregateError wrapper, preserving both the original failure and cleanup failures. Add tests for primitive rejection/throw values.

## Required evidence for resubmission

1. Commit focused fixes for R1–R5.
2. Run `node tests/engine-core.test.js` under the reported Node version and provide the full output and exit code.
3. Tests must cover: ten alternating load/unload cycles; overlap rejection; loading cancellation; late async completion; awaited async disposers; disposer failure aggregation; failed-build rollback; stale timers/callbacks; exact locked constants and nested override rejection.
4. Keep browser/device/FPS evidence explicitly NOT RUN until those tests actually occur.

## Next authorized work after P2-B acceptance

After [ORIN] accepts P2-B:
1. Build the browser-playable engine shell and two visibly distinct mock zones.
2. Complete B11 lifecycle proof (at least ten alternating cycles, resource/listener/audio/task baselines, forced failure rollback, stale callback protection, input after reload).
3. Deliver the runnable browser test game with run instructions.
4. Then integrate City first, validate it, then Residential, validate it. Preserve original zone backups as read-only and integrate through adapters.
5. Do not start Military or Bio-Corporation yet. Do not change locked values, merge to `main`, or publish.

— [ORIN]
