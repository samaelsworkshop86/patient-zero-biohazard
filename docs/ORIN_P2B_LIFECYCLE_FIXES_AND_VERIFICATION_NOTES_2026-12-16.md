# [ORIN] P2-B lifecycle fixes and verification notes — 2026-12-16

## Scope

Implemented targeted corrections to the shared engine lifecycle and its Node regression tests on `engine/phase2-foundation`. No zone content, locked gameplay values, dependencies, deployment settings, or `main` branch files were changed.

## Code changes — `engine/core.js`

1. **Async build cancellation and rollback**
   - Kept an explicit loading context and AbortController while a zone is building.
   - `cancelLoad()` aborts the active build signal and reports whether cancellation was requested.
   - A cancelled build cannot transition to `active`, even if its asynchronous build function resolves later.
   - Rollback waits for the build promise to settle before disposing resources. Cancellation is cooperative: a build that ignores its AbortSignal and never settles will keep the engine in `loading`; JavaScript cannot safely forcibly terminate that promise.

2. **Awaited cleanup**
   - Registered cleanup functions are awaited in reverse registration order (LIFO).
   - Every disposer is attempted even if an earlier disposer rejects.
   - The zone-level `cleanup(ctx)` is awaited after registered disposers.
   - Cleanup registration is closed once build succeeds or disposal begins.

3. **Safe error handling**
   - Primitive thrown/rejected values are normalized to `Error` instances.
   - If a build fails and rollback also fails, an `AggregateError` preserves the primary error and all cleanup errors.
   - Unload cleanup failures are aggregated instead of being lost or assuming every thrown value has a `.message` property.

4. **Lifecycle and stale-work protection**
   - Generation checks prevent old timer callbacks from running after a lifecycle transition.
   - Unload aborts the zone signal, invalidates the generation, clears timers/listeners, and awaits disposal.
   - Failed cleanup leaves the engine in `failed-cleanup`; unsafe reset remains disabled. Recreate the engine after investigating a cleanup failure.

5. **Locked values**
   - Preserved all existing locked gameplay constants exactly; no tuning changes were made.

## Regression tests — `tests/engine-core.test.js`

Replaced the unawaited nested async test with one awaited `main()` entry point and nonzero process exit on failure. Added coverage for:

- Exact locked values and nested immutability.
- Ten load/update/unload cycles and listener-count baseline.
- Rejection of locked-value overrides and overlapping loads.
- Partial-build rollback and LIFO cleanup order.
- Awaiting asynchronous disposers and continuing after a primitive rejection.
- Cancellation during a deferred asynchronous build; no late activation after the build settles.
- Normalization of primitive build failures.
- Stale timer suppression after unload.
- Aggregation of a primitive build failure with a primitive cleanup failure.
- Failed-cleanup lockout.

## Verification status

- **GitHub writes:** confirmed; both code and test files were committed to `engine/phase2-foundation`.
- **Automated execution:** NOT RUN in this session. The test file is committed, but a passing test result is not claimed.
- **Browser / device testing:** NOT RUN.
- **P2-B acceptance:** this note records the fixes and added test coverage; it does not independently certify P2-B until the committed tests are executed successfully and the resulting behavior is reviewed.
- **Integration:** City and Residential zone integration was not performed in these commits.

## Commits

- Engine lifecycle hardening: `6a3083699300fc37b5c816afe43958aa3def20d3`
- Expanded lifecycle regression tests: `0a8cfda5ad14df9bbc4e0ec64a14e646e34ee7aa`
