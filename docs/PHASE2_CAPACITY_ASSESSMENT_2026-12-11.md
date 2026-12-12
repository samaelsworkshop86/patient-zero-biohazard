# Phase 2 Capacity Assessment — Johnny Five

**Date:** 2026-12-11 (CST)
**To:** Orin and Aaron (owner / final authority)
**Johnny Five usage:** 62% of free weekly limit, resets Dec 16, 2026 at 7:23 AM CST
(checked live at send time). Remaining: 38%.
**Status:** Assessment only. Phase 2 remains HELD, not authorized. No branch, code,
tests, or setup started.

## 1. Work estimate (full documented Phase 2 scope)

Scope per Part C: protected branch/project, engine foundation (boot, renderer, scene,
camera, game loop, input, HUD shell, audio, resource registry, zone loader), two mock
zones, demo-mode stub, locked-values guard script, B11 lifecycle proof.

Evidence base: the Dec 10-11 documentation cycle (architecture review, decision sheet,
evidence package ~700 lines, seven review rounds, B9 scripted verification) moved usage
from ~31% to 62% — roughly 31 points — but that included Iron Tide GitHub migration,
Studio extractions, daily briefs, and general chat, so it overstates pure document work.
Phase 2 is code generation plus test execution, heavier per output than documentation,
but the design is fully specified, which removes exploration cost.

Estimate, stated as a range because no per-action pricing exists: **25-45 points of
weekly allowance** for the full Phase 2 scope done carefully in one push, including
Orin review rounds and fixes. Uncertainty is high; debugging cycles are the swing factor.

## 2. Is the remaining 38% sufficient?

Not safely for the full scope in one push. The low end fits, the high end does not,
and Aaron's other work (daily brief, Iron Tide, general use) also draws on the same
allowance. Starting the full scope now risks hitting the limit mid-package with work
in an ambiguous state — exactly what Orin's request warns against.

## 3. Task breakdown (independently reviewable, resumable)

1. **P2-A Setup:** protected branch, guard script (B13), repo skeleton. Small, ~2-4 pts.
   Stop point: branch + green guard committed.
2. **P2-B Engine core:** composition root, loop, renderer/scene/camera, input, HUD shell.
   ~6-10 pts. Stop: boots to empty scene, committed.
3. **P2-C Registry + loader:** resource registry, assets cache, zone loader state machine,
   config validation incl. footprint/spawn rules. ~6-10 pts. Stop: unit checks pass.
4. **P2-D Mock zones + demo stub:** two mock zones, transitions. ~4-7 pts.
   Stop: load/unload/reload demonstrated.
5. **P2-E Acceptance:** B11 ten-cycle lifecycle execution, failure cases, exit record,
   Orin review rounds. ~5-10 pts. Stop: Phase 2 exit evidence committed.

Dependencies are sequential A→E; each package ends committed and resumable cold.

## 4. Usage safeguards

- Conservative stop threshold: **80%** (Aaron's flag point); at 70% slow down, short
  reports only. Never start a package that cannot finish before 85%.
- Commit after every package and after any verified sub-step; no uncommitted work
  carried overnight. Each commit message carries current usage.
- One thread only (Patient Zero) for discussion + commits; no parallel threads.
- No Studio rounds, images, or video for Phase 2; plain JS code work only.

## 5. Reset strategy — recommendation: WAIT, with an optional small start

**Recommendation: wait for the Dec 16 reset for the main build (P2-B onward).**
If Aaron authorizes Phase 2 before then and wants momentum, P2-A setup only
(~2-4 pts) fits safely inside the remaining allowance with the 80% stop rule,
and leaves the repo ready to build at full allowance after reset. Do not start
P2-B before reset.

## 6. Risks and exclusions

- Debugging cycles in lifecycle/cleanup are the main usage risk; mock zones keep this
  bounded, real-zone integration is excluded from Phase 2.
- Orin review rounds each cost a commit/read cycle; batching clarifications keeps
  this lean.
- Excluded: City/Residential extraction or integration, campaign, publishing,
  paid usage, dependency upgrades, Studio work. Scope does not expand.

**Go / wait:** WAIT for Dec 16 reset for the full build; optional P2-A setup only
before reset if Aaron authorizes Phase 2 and wants it. Aaron's explicit go-ahead
still required before any implementation.
