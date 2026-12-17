# [JOHNNY FIVE] Residential (Zone 2) engine integration — 2026-12-17

Aaron go-ahead Dec 17, 2026 8:09 AM CST: work every open issue, fix
everything first, check whether anything must wait on Orin for
Zone 2/Residential, and if nothing blocks it, do Residential integration
today. Nothing blocked it. Game:
https://aistudio.google.com/apps/699597de-b944-4c7a-ba2d-0f8a46ecfe69

City prerequisite: Orin formally ACCEPTED City on
`engine/phase2-foundation` (Issue #1 comment 7797011780, candidate
`2412b2a`, CI run #17 SUCCESS, doc commit `110b2a9`). Phone record
corrected in Issue #2 comment 7808724601 and Issue #2 closed as
completed: **WP36 tested only** (Dec 17 12:04 AM CST, plays well,
updates in, picture good); **WP56 cleared by inference, NOT RUN**.
That supersedes Issue #1 comment 7796889541 and the both-devices line
in Orin's acceptance.

## Source provenance audit (before integration)

- Repo `backups/zone2-residential/index.html` is the **Dec 10 export**:
  583,856 bytes, sha256
  `93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25`.
  It predates the Dec 13 playground-kids trial (playground mentions
  7 vs 52, swing 9 vs 77, seesaw 2 vs 69 in the current source).
  Preserved untouched; NOT integrated as current Zone 2.
- Exact current source was already local: Studio Zone 2 v1.7 export
  snapshot "Dec 13, 2026 8:14:55 PM", downloaded read-only Dec 16
  evening for the exact-character transplant (`d95fb95`):
  642,458 bytes, 13,627 lines, sha256
  `6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a`,
  title "Patient Zero: Biohazard — Zone 2 Residential", labels
  "Zone 2 · v1.7", playground kids + exact character present.
- `tools/extract-residential.py` hash-gates that exact source; a
  stale/Dec 10 source fails regeneration. No recreation, no Studio
  edit, main/backups/live untouched.

## What landed

- `zones/residential.js` (672,832 bytes, sha256
  `8702301fd5a0c392273d7ba21710c89e39bf431107a2a2684c9884c96d45647d`,
  regeneration idempotent): verbatim Residential CSS/markup/runtime
  in a shadow root, City-pattern adapter — single engine
  renderer/scene/camera injected via THREE proxy, facade placeholder
  domElement, lifecycle load/unload/reload/rollback/cleanup,
  baseline restore, engine renderer/canvas never
  disposed/force-lost/removed, shared AudioContext suspend-not-close.
- Preserved from source: sunset neighborhood, houses/garages/
  driveways, cul-de-sacs, alleys, school/buses/bike racks, corner
  stores, fire station, two parks, pond/dog park, playground kids
  (7: swing0, swing1, slide, seesaw0, seesaw1, dome, tower;
  dismount-and-flee), families/dog walkers/joggers/bikes/basketball,
  mail + garbage + patrol traffic, exact character, uniform
  features (damage arc, building LOS, police warning 2.6s, vehicle
  unstuck, radius 11 + sliding, mutation highlight/denied no toast,
  BRUTE/RUNNER labels, infect-miss pulse, flee radii, visible
  boundary), last-humans marker, YOU label, no beacon/popups.
- Aaron composition edit (spec 2026-12-16, applied now): drivers
  15 → 20 (16 civilian + 1 mail + 1 garbage + 2 patrol, first 15
  slots preserved, 5 civilian kinds appended); foot civilians
  125 → 120 (scattered remainder 41 → 36, named groups/kids
  untouched); 10 police on foot; **police total 12; total 150**.
  Kids are inside the 120 foot civilians as in source (42 kids at
  fresh start in Chromium evidence).
- Shell/index wiring: Load Residential button, `?zone=residential`
  boot, key `4`; City (`?zone=city`, key `3`) and Mock unchanged.
- Locked unchanged: Biomass cap 100; Infector 20 / Runner 40 /
  Mutator 50 / Brute 60 (`brutal: 60` key); threat 10/20/30/40;
  infect range 72; player radius 11; gun damage 3/4/5/6; police
  0.50s. No locked config override. Three.js only.

## Verification (local, before push)

- `node tests/residential.test.js` — PASS (provenance hash gate,
  verbatim locked literals, exact character + LOS/tryMutate/
  hurtPlayer function hashes, playground slots, composition,
  definition/shell wiring, honest no-browser failure, 5 repeated
  transitions on one engine renderer/scene/camera with registries
  to zero, missing-renderer refusal, locked-mismatch rejection).
- Existing suites still PASS: city, engine-core, b11-mock,
  browser-shell.
- `node tools/run-residential-chromium.mjs` — **RESIDENTIAL
  CHROMIUM PASS**, zero page errors: boot Residential on engine
  renderer (single context), Start composition exactly
  150 = 120 civ + 10 police foot + 20 drivers (mail 1, garbage 1,
  squad 2, policeTotal 12, playgroundKids 7, kids 42), denied
  shake, infect-miss pulse, infection + police warning (shots 0
  during warning), Infector mutation + highlight, grenade
  activation observed (grenades ≥ 1), real police projectile
  observed (`policeShotsObserved=true`), building LOS probe
  (throughBuilding=false, openRoad=true, blocked shot unhurt),
  damage-direction arc opacity 1 + screenshot, game over, restart
  150/0 with composition restored, repeated
  Residential→City→Mock→Residential ×2 transitions clean
  (Mock baseline sceneChildren 1 / fov 60 / registries baseline;
  Residential reloads 150, playground 7, single context),
  shutdown ok, hosts 0, sceneChildren 0.
- Screenshots inspected: `evidence/residential-chromium.png`
  (sunset Residential, school/buses/bike racks, playground,
  squad car, damage arc, HUD), `residential-traffic.png`
  (Humans 150, park/pond, YOU character), plus character/arc
  shots from the runner. CI commits the results JSON + main PNG
  as exact-candidate evidence; other PNGs stay local/phone package
  (connector push is UTF-8-only).
- Honest limits: gameplay automation uses test-hook setup
  (teleport/grant/hp/LOS probe); mechanics run through verbatim
  button handlers. Headless Chromium/SwiftShader is not Aaron's
  phone. **WP36 phone test NOT RUN; WP56 NOT RUN (inference
  only).** Guide text still carries stale beacon/Brutal wording
  from the source (known audit D5, Aaron's call, not changed).
  Shared-module extraction of zone systems remains later work.

## Gates / next

- Exact-commit CI (node suites incl. Residential + City and
  Residential Chromium) must pass before Orin review package.
- Orin: please review / fix directly in GitHub per Dec 16 model.
- Aaron WP36 phone verdict is the completion standard.
- NOT done / not authorized: merge to main, deployment/publishing,
  Studio edits, Military/BioCorp.


## [ORIN] Independent Residential integration review — 2026-12-17

**Technical feature-branch verification: PASS. Owner device acceptance: PENDING Aaron's WP36 test on this Residential build.** This is not approval to merge, deploy, publish, edit Studio, or integrate additional zones.

### Exact candidate and CI chain

- Residential implementation candidate: `460be863ab2259c2979187d842eeebcef89aee31`.
- The Residential workflow-gate correction is in `f6f9e656857e7435f2d4bbd7a1cdc5c902cd3cd5`. The comparison from `460be86` to `f6f9e65` shows the CI workflow change plus generated evidence; no Residential gameplay source was changed by the gate correction.
- Exact gated workflow run #20: **SUCCESS**, run ID `50092871174`, head SHA `f6f9e656857e7435f2d4bbd7a1cdc5c902cd3cd5`.
- Run #20 explicitly completed successfully for both **Run Residential extraction and adapter suite** and **Run real Residential Chromium integration evidence**, as well as the engine, browser-shell, Mock, City, locked-values, City Chromium, generic Chromium, and evidence-preservation steps.
- Exact-candidate evidence commit: `b66480720d7aa29a238e096ba7d291d420d3c3d6`; artifact: `p2c-evidence-f6f9e656857e7435f2d4bbd7a1cdc5c902cd3cd5` (artifact ID `17133479025`).
- The current branch includes the evidence commit and this review documentation. No open pull request exists.

### Independent evidence review

- Residential boots on the engine-owned renderer, scene, and camera: one renderer/scene/camera, one light-DOM engine canvas, no second WebGL context.
- Fresh Start composition is exactly **150 total**: 120 civilians on foot (children included), 10 police on foot, and 20 drivers (16 civilian + 1 mail + 1 garbage + 2 patrol); police total is 12. Seven playground child slots are present.
- Locked values observed unchanged: Biomass cap 100; mutation costs 20/40/50/60; threat thresholds 10/20/30/40; infect range 72; player radius 11.
- Chromium exercised infection, mutation/highlight, grenade activation, an actual police projectile, the 2.6-second police warning (no shot during warning), building LOS blocking, damage-direction feedback, game-over, and restart with the 150-population composition restored.
- Repeated Residential → City → Mock → Residential transitions completed; engine shutdown returned listeners, timers, resources, shared asset entries/references, scene children, and zone hosts to zero.
- Residential Chromium evidence reports zero page errors. CI step #13 passed on the exact workflow-gate candidate.

### Findings and remaining owner gate

1. **The workflow-permission blocker in Johnny Five's earlier Issue #3 comments is resolved.** The current `.github/workflows/p2c-acceptance.yml` includes the Residential Node and Chromium steps and preserves both Residential evidence files in the commit/artifact lists. Run #20 proves those steps execute and pass. The earlier blocker statement is historical and superseded.
2. **WP36 phone verification for this Residential build is still NOT RUN.** Aaron's prior WP36 PASS was on the City build, before Residential integration. WP56 is also NOT RUN; it was cleared by inference only. Headless Chromium is not a substitute for the owner phone test. Issue #3 must remain open until Aaron provides the Residential WP36 verdict.
3. The Residential attract/demo boot snapshot can show fewer active humans and drivers because the demo has already progressed and infected/abandoned entities are represented separately. The actual fresh Start snapshot is the authoritative composition gate and passes at 150.
4. The known D5 guide-copy defect is corrected in this follow-up: both City and Residential guides now describe the visible YOU label (not a green beacon), use Runner and Brute consistently, and label the end-game count as Brutes. Both extraction scripts enforce the corrections. No gameplay or locked-value change was made.

### Scope protection

City remains accepted on this feature branch. Residential is technically CI-verified but not owner-device-accepted. `main`, preserved backups, live Google AI Studio deployments, and paid services remain untouched. No merge, deployment, publication, Studio edit, or Military/BioCorp work was performed.

— [ORIN]
