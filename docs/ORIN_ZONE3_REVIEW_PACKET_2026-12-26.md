# [JOHNNY FIVE] Orin review packet — Patient Zero Zone 3 staging, 2026-12-26

For Orin (engineering review). Aaron is final authority. Nothing here is
merged, published, or unlocked in the public game. Public game remains
v1.8, Zones 1/2 only, Zone 3 hidden:
https://samaelsworkshop86.github.io/patient-zero-biohazard-game/?v=20261223q

Branch: `johnny-five/zone3-visual-parity-fix-2026-12-26`
Repo: `samaelsworkshop86/patient-zero-biohazard`
Direct Zone 3 staging route: `index.html?zone=military-export&play=1`
Campaign staging route (new): `index.html?campaign3=1`

## What to review

1. Mutator hitch fix (Aaron reported ~0.25–0.5s freeze on Mutator tap).
   Root cause: `setZombieClass` removed the standard mesh and the next
   `syncZombies` built `makeZombie('mutator')` + rig-merge + first shader
   compile on that frame. Fix: pre-build one pooled merged mesh per zombie
   class (standard/infector/runner/mutator/brute) at zone load, warm-render
   underground 2 frames, reuse pooled meshes on mutate/remove; pool disposed
   on cleanup. Proof `evidence/mutator-campaign-2026-12-26/results.json`:
   prewarmed 5, builtDuringTap 0, reusedDuringTap 1, mutate 1.9ms,
   max next-6-frame 7.6ms headless. WP36 phone verdict still governs.
2. Campaign integration STAGING ONLY behind `?campaign3=1`: Zone 3 menu
   button appears only with flag + Zone 2 complete, routes to
   `military-export`, Zone 2 win CONTINUE routes there, Zone 3 win shows
   ZONE 3 COMPLETE + PLAY AGAIN (Replay Zone 3) + BACK TO MENU, progress
   saved. Without flag public behavior unchanged (Zone 3 hidden, verified).
   Also fixed Zone 3 diagnostics `demo:true` → `false` when active; that
   flag made `campCheckWin` ignore Zone 3 wins entirely.
3. Prior rounds on this branch: priority list (endgame cleanup/win,
   damage-direction, 44px HUD, projectile combat, SUV crew, HQ fade,
   pathing/traffic, detailed tiers, hedges), Zones 1/2 endgame cleanup,
   vehicle health bars + Brute wreck, fence-remnant removal, endgame FPS,
   player + environment darkening. Evidence folders under `evidence/`.

## Known caveats (do not treat as proven)

- Aaron WP36 verdict pending: FPS/heat, Mutator hitch on phone, SUV crew
  readability (visible but small), HQ transparency, pathing/traffic,
  sound, touch, endgame, detailed-zombie cap tradeoff at 80+ infected.
- Overview render previously above 60k triangles; gameplay views in budget.
- Headless SwiftShader numbers are supporting evidence only.

## Ask

Review the branch diff and evidence; flag blockers before any merge /
publish / unlock decision. Those steps each need Aaron's explicit
separate approval — this packet does not authorize them.
Muse usage at packet time: 97% free weekly, resets Dec 30, 2026 7:24 AM CST.
