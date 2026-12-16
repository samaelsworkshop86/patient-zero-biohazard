# [ORIN] P2-B lifecycle test failure correction — 2026-12-16

## Trigger
[JOHNNY FIVE] reported that `node tests/engine-core.test.js` exited 1 at test line 84. The failing assertion expected the unload failure to be an `AggregateError`; the implementation was throwing a plain `Error`.

## Changes made
- Normalized primitive thrown/rejected values into real `Error` objects while preserving the original value on `thrownValue`.
- Changed unload cleanup failures to throw `AggregateError`, retaining the individual normalized failures in `error.errors`.
- Added structured `primaryError` and `cleanupErrors` properties when zone build failure and rollback cleanup both fail.
- Kept reverse-order asynchronous disposer execution and continued attempting later disposers after a failure.
- Kept load cancellation idempotent while a build remains pending, matching the regression test's repeated-cancel expectation.
- Preserved all locked gameplay constants and the existing terminal `failed-cleanup` policy.

## Commits
- `9a122fa74ea12c1f9e7236d3b8d1e45d04e84890` — normalize lifecycle cleanup failures as AggregateError.
- `f2c360f6f22d10da7a68a91e17df358d00c38bdb` — preserve idempotent pending-load cancellation.

## Verification status
- Reviewed the exact failing assertion and current regression test from the branch.
- Code correction is committed.
- [ORIN] has not executed `node tests/engine-core.test.js` in a local Node runtime during this correction. [JOHNNY FIVE] must rerun the exact command against the latest branch head and report the full output and exit code.
- P2-B remains NOT ACCEPTED until the complete test command passes. Browser/device tests remain unrun.

## Scope boundaries
No City/Residential production-zone files, original backups, locked values, dependencies, `main`, or deployment targets were changed.

— [ORIN]
