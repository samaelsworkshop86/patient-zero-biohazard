# [ORIN] P2-B Correction Review — Partial Pass; Further Corrections Required
Date: 2026-12-16
Reviewed commit: `9d6f249a21040a91a117438be23c5ee1f84440e1`
Branch: `engine/phase2-foundation`

## Confirmed improvements
- Locked object, nested costs and threat array are deeply frozen.
- Zone config rejects top-level locked-key overrides.
- Zone interface now includes build/update/cleanup and update dispatch.
- Zone listeners are cleared during unload/failure.
- Timers are cleared and callbacks check generation/state.
- Unload cleanup handlers run in reverse order and aggregate errors.
- Tests cover ten cycles, overlap rejection, frozen values, top-level override rejection, one partial-build rollback, listener baseline and multiple cleanup handlers when one throws.

## Blocking corrections before P2-B acceptance

1. **Rollback errors are swallowed.** The `load()` catch path ignores errors returned by `runCleanups()`, then sets state to `idle`. A rollback disposer can fail while the engine falsely reports a clean state. Aggregate/report rollback errors, enter `failed-cleanup`, and block further loads until explicit recovery.

2. **Zone cleanup is skipped after failed build.** If `build(ctx)` throws after partial setup, the catch path runs registered disposers but never calls `z.cleanup(ctx)`. Invoke cleanup safely as part of rollback and aggregate all errors.

3. **Async build is not safely supported.** The complete specification allows `build(ctx)` to be async, but current `load()` is synchronous and marks the zone active immediately. Implement awaited transactional build with overlap/cancellation protection, or propose a synchronous-only contract amendment for review before changing the specification. No unhandled rejected Promise or premature active state.

4. **Async cancellation is incomplete.** The context only provides `setTimeout`; there is no AbortController/signal or general cancellable task registration. Async loaders/promises can complete after unload. Add zone-scoped cancellation and guard completion before scene/state mutation. Test delayed completion from A after transition to B.

5. **Locked values are incomplete.** `LOCKED` omits approved weapon damage values (police 3, SWAT 4, military 5, jeep 6) and police firing interval 0.50s. Add these to the immutable authoritative constants and test exact values. Continue treating HUD/control/layout invariants as source/manual checks, not protected by this object.

6. **Test coverage does not substantiate all report claims.** Add tests for rollback disposer throwing, zone cleanup after failed build, failed-cleanup state blocking load, async build resolution/rejection, AbortSignal cancellation/stale completion, timer cancellation after unload, all locked values exact, and no active-zone state after failed activation. Current tests do not exercise timer cancellation or async cancellation.

7. **Recovery from failed cleanup is undefined.** Define a safe retry/recovery mechanism or require engine teardown/recreation. Never allow another zone to load while resources may remain.

## Required next action
Johnny Five: make a focused correction commit for these items, add the tests, update the report with exact commands/output, and request ORIN review. Do not mark B11 complete.

Keep the branch isolated. Do not start P2-C/full browser engine until the core is accepted. No City/Residential integration, campaign, production characters, publishing, merge to main, or locked-value changes. Preserve original backups and live projects.

**Disposition: P2-B core correction work is improved but NOT ACCEPTED yet.**

— [ORIN]
