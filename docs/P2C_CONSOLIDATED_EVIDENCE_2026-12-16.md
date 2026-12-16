# [JOHNNY FIVE] P2-C consolidated correction package — evidence
Responds to [ORIN] consolidated audit, Issue #1 comment 7779263126
(58 items, baseline a968ea0). Prepared 2026-12-16. NOT yet pushed at
preparation time; final commit SHA to be added when pushed with [AARON] go.

## Changed files
1. engine/core.js — lifecycle/correctness rewrite (items 1-13).
2. engine/shell.js — real shell: queue, diagnostics, input, WebGL/resize/
   visibility handling, audio manager (items 6, 14, 17-28, 46, 49).
3. zones/mock.js — dual Node/browser actual mock A/B/Fail (29-31).
4. index.html — diagnostic HUD, Recover/Pause controls, mobile layout,
   CDN failure message, Three.js pinned 0.158.0 (24-28, 41).
5. tests/engine-core.test.js — extended assertions (32-35, 37).
6. tests/b11-mock.test.js — replaced: actual mocks, assertions (29-34, 37).
7. tests/browser-shell.test.js — new: actual script order/shell (36, 37).
8. tools/locked-values-guard.js — v4 exactly-once + hashes (38-40).
9. docs/ZONE_ADAPTER_PLANS_2026-12-16.md — City/Residential plans (42-53).
10. docs/P2C_CONSOLIDATED_EVIDENCE_2026-12-16.md — this file (54-58).

## Test evidence (Node v24.22.1, run 2026-12-16)
1. `node tests/engine-core.test.js` → PASS, exit 0. Locked constants,
   10 cycles, listener baseline, async LIFO cleanup, cancellation,
   primitive errors, stale timers, failed-cleanup lockout, malformed/
   nested/alias config rejection, stale context, safe unsubscribe,
   interval teardown, update-exception teardown, dispose-once,
   transition-queue serialization, shutdown.
2. `node tests/b11-mock.test.js` → PASS, exit 0. Actual mock A/B/Fail,
   A-B-A + 10 cycles, failure rollback, recovery, rapid queued
   transitions, geometry/material dispose exactly once per cycle,
   listener/timer/resource/scene baselines restored.
3. `node tests/browser-shell.test.js` → PASS, exit 0. Actual core/mock/
   shell in script order, browser namespace, boot A, B/Reload/Failure/
   Recover controls, keyboard, rapid queued clicks, diagnostics HUD.
   DOM/WebGL stubbed — NOT a real Chromium/phone/GPU run.
4. `node tools/locked-values-guard.js <repo root>` → GUARD PASS, exit 0.
   City sha256 180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b
   Residential sha256 93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25
   (match recorded baselines; backups untouched, item 40/58).
5. `grep scene.clear engine/ zones/ index.html` → only the shell header
   comment stating it is not used; no call sites (item 14).

## Item-by-item disposition (57)
1. DONE — dual export + on-screen startup assertion.
2. DONE — contract/config validation, actionable errors, tested.
3. DONE — deep-frozen LOCKED; nested/alias override rejection, tested.
4. DONE — pending zone published only after successful build.
5. DONE with stated limit — abort + stale-context guard prevents late
   registration/mutation through ctx; a build ignoring AbortSignal and
   mutating captured externals directly cannot be physically stopped,
   it is rolled back and never becomes active.
6. DONE — createTransitionQueue serializes all shell transitions, tested.
7. DONE — rollback + baseline restore; fresh load only from idle.
8. DONE — reverse order, awaited, aggregated, idempotent, tested.
9. DONE — zone listeners removed, unsubscribe safe after clear, shutdown().
10. DONE — timeouts+intervals tracked/cancelled, stale callbacks tested.
11. DONE — context invalidated at teardown, tested.
12. DONE — update exception → onError + deterministic teardown, tested.
13. DONE — zone resources registered separately; engine renderer/camera/
    cache never zone-disposable.
14. DONE — no scene.clear() call sites.
15. DONE — geometry/material disposed by owner, dispose-spy tested.
16. DONE as documented no-sharing policy (adapter plans §7); ref-counting
    deferred until extraction proves need — [ORIN] to confirm acceptable.
17. DONE — background/fog restored by zone cleanup + shell baseline.
18. DONE — diagnostics() zone counts; renderer baseline documented (§8).
19. DONE in code — creation failure, context lost/restored handlers;
    real-device context loss NOT RUN.
20. DONE in code — DPR cap 2, resize/orientation, delta clamp, hidden
    pause, renderer.info in HUD; device FPS NOT RUN.
21. DONE — shell routes everything through the one engine.
22. DONE — one RAF loop, pause/resume; shutdown via engine.shutdown().
23. DONE — HUD: zone/state/generation/pending/last error.
24. DONE — HUD diagnostics replace LIFE/BIOMASS placeholder.
25. DONE — Load A/B/Reload/Failure/Recover/Pause, state-accurate.
26. DONE in code — single keyboard + pointer listeners, touch buttons;
    Android device proof NOT RUN.
27. DONE in code — responsive HUD/controls, no horizontal overflow,
    touch-action scoped; portrait/landscape device proof NOT RUN.
28. DONE — Three.js exactly 0.158.0, CDN failure visible, no new deps.
29. DONE — B11 imports actual zones/mock.js, assertions, fails non-zero.
30. DONE — A/B/A + 10 cycles asserted.
31. DONE — failure after real registrations, rollback asserted.
32. DONE — cancellation, late completion, rapid queue, stale generation.
33. DONE — throwing disposer: all run, order, AggregateError, lockout.
34. DONE — listener/timer/resource baselines + dispose-once spies.
    Audio counts: no mock audio sources exist yet; manager stops
    registered sources on teardown (49).
35. DONE — constants, immutability, override/malformed config, guard.
36. PARTIAL — actual scripts/shell tested with stubbed DOM/WebGL;
    real Chromium boot/controls/console NOT RUN.
37. DONE — assertions + non-zero exit; commands/results above.
38. DONE — brutal (backup) vs brute (design/engine) reconciled in guard
    header; cost 60 unchanged; backups not edited to rename.
39. DONE — exactly-once automated checks + City pop breakdown; manual
    items named in guard output (Residential pop, threat, gun, interval, HUD).
40. DONE — backup hashes above match baselines; no live Studio changes.
41. DONE — plain JS, Three.js 0.158.0, no build/deps/locked changes.
42. DONE as plan — legacy apps treated as independent (adapter plans).
43. DONE as plan — City adapter subsystem map.
44. DONE as plan — Residential adapter map, independently verified items.
45. DONE as contract — build/update/cleanup + narrow ctx capabilities.
46. DONE in shell — one renderer/scene/camera/RAF.
47. DONE as plan + shell HUD outside zones.
48. DONE in shell pattern — scoped single listeners; zone input migration
    happens in City adapter step.
49. DONE in shell — one AudioContext, registered sources stopped on
    teardown; no zone audio exists yet to exercise it.
50. DONE as audit values in plans + guard; build-time population assert
    lands with each zone adapter (no zone code integrated yet).
51. DONE in engine — fresh state, registries cleared per activation.
52. DONE as plan — fidelity screenshots/counts required per adapter.
53. DONE — City first alone after acceptance; Residential after City;
    Military/BioCorp out of scope.
54. READY — single package, changed files listed; SHA on push.
55. PARTIAL — Node commands/results + guard above; browser name/version,
    viewport, console, FPS/renderer metrics from a real browser NOT RUN.
56. NOT RUN — WP36 Pro / WP56 physical testing not performed. Test
    instructions: open index.html on device, Load A/B/Reload/Failure/
    Recover, rotate portrait/landscape, record HUD fps/drawCalls/tris,
    console errors, and whether controls stay usable.
57. DONE — this disposition; partials called out, nothing silently omitted.
58. DONE — hashes unchanged, Three.js r158.0, no new/paid deps, no
    production zone code integrated, no main merge, no deployment.

## Known limitations
1. Real Chromium, Android touch, WP36/WP56, FPS, GPU disposal on device:
   NOT RUN. Stubbed tests prove logic, not device behavior.
2. Item 16 no-sharing policy and item 5 cancellation limit need [ORIN]
   confirmation at consolidated review.
3. City/Residential adapters are plans, not code — by design (53).
