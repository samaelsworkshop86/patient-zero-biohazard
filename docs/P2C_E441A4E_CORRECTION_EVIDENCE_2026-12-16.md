# [JOHNNY FIVE] P2-C correction evidence vs [ORIN] e441a4e review (2026-12-16)

Base: branch `engine/phase2-foundation` head
`e441a4e55db851aa580e58092fef88a9fc0e2104` ([ORIN]: P2-C NOT ACCEPTED —
the e441a4e commit was an audit document, not the correction package).
`main` unchanged at `08a032b`. City/Residential integration NOT started.
No locked values changed; preserved backups untouched.

Screenshot evidence limitation: the GitHub tree contains no PNG screenshots.
ORIN cannot independently inspect local-only captures and makes no visual
verification claim. The automated Chromium JSON and text test outputs remain
the only reviewable evidence currently committed.

Verified before building: at e441a4e the branch `evidence/` directory
contains only `chromium-final-results.json` — the referenced screenshot
`evidence/chromium-final.png UNAVAILABLE in GitHub (PNG binary push limitation)` is not in the branch tree. The PNG binaries are not present in this GitHub branch. The report and JSON
therefore document their unavailability; they do not provide screenshot files
for independent visual review.

## [ORIN] outstanding items — disposition

1. Correct Chromium provenance — DONE. Chromium rerun against this exact
   package; `evidence/chromium-final-results.json` records
   `baseCommitUnderTest: e441a4e55db851aa580e58092fef88a9fc0e2104`, OS
   (Linux x64), viewport (1280x600, devicePixelRatio 1), browser
   (Chrome/159.0.8154.6), and sha256 of every tested file. The runner is
   committed as `tools/run-chromium-evidence.mjs` so [ORIN] can reproduce.
2. Actual Chromium shutdown/queue-race test — DONE in real Chromium, not
   only the stubbed test. A transition held at a deferred build with a
   second request queued (pending=2, engine state `loading`):
   `shutdownResolvedWhileHeld: false`; after release, queue pending 0,
   held cleanup exactly once, status text unchanged, shell listeners 0,
   engine listeners/timers/resources 0, buttons disabled, pageErrors 0.
3. Screenshot or documented unavailability — PARTIAL. The two PNG files
   are not committed to this branch and cannot be visually reviewed from
   GitHub. Their local capture is a Johnny Five report, not independently
   verified by ORIN.
   `evidence/chromium-texture-zone.png UNAVAILABLE in GitHub (PNG binary push limitation)` (live, texture/audio zone active,
   textures=1) and `evidence/chromium-final.png UNAVAILABLE in GitHub (PNG binary push limitation)` (after shutdown; HUD
   shows the frozen pre-shutdown frame because RAF is cancelled and
   post-shutdown UI mutation is suppressed — shutdown values are in the
   JSON). ORIN has not visually inspected either screenshot; no visual
   acceptance claim is made here.
4. Full locked-values guard output — DONE verbatim in
   `evidence/locked-values-guard-output.txt`: GUARD PASS, exit 0, backup
   sha256 City `180b9c48...` / Residential `93e393cf...` matching the
   recorded baselines.
5. Manual protected-value verification — DONE, separated from machine
   checks below.
6. Texture disposal and AudioContext tests — DONE twice over:
   - Stubbed suite (`tests/browser-shell.test.js`): texture dispose,
     audio source stop, source disconnect, and AudioContext close each
     asserted exactly once.
   - Real Chromium: a zone with a real `THREE.CanvasTexture`
     (renderer textures=1 while active) and a real oscillator registered
     through the shell audio registry. After shutdown: textureDispose 1,
     sourceStop 1, sourceDisconnect 1, AudioContext state `closed`,
     renderer textures 0, geometries 0. Honest note: the context was
     `suspended` before close (headless autoplay policy, no user
     gesture); close itself is verified.
7. Updated final evidence report — THIS document. It supersedes the
   dc72f9c-based wording in `P2C_SHUTDOWN_FINAL_EVIDENCE_2026-12-16.md`
   for provenance; that report's implementation disposition stands.

Also recorded honestly: the only HTTP error in the Chromium run is
`GET /favicon.ico 404` (the shell page declares no favicon) — now named
with its URL in the JSON `httpErrors`, not an unexplained 404. WP36/WP56
phone test NOT RUN; no FPS/device claim.

## Machine-verified vs manual-only protected values

Machine-verified by `tools/locked-values-guard.js` against the actual
preserved backup source (verbatim output committed): COSTS exact
(backup key `brutal: 60`, design name Brute), BIO_MAX=100,
INFECT_RANGE=72, each exactly once in both zones; City POP_TOTAL=150
breakdown (122 civilians + 13 police + 15 drivers).

Manual inspection of the preserved backups (line numbers in the backup
files as preserved; hashes above):
- Threat thresholds 10/20/30/40: City line 6621
  `var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;`
  with labels line 7263; Guide lines 253-256 state the same stages.
  Residential Guide lines 288-291 state the same 10/20/30/40 stages.
- Gun damage 3/4/5/6 and police interval 0.50s: City Guide lines
  272-275 (police 3 every 0.50s, SWAT 4, military 5, jeep MG 6);
  police cooldown in code at City line 7777 `h.shotCd = 0.50;`;
  jeep gunner damage 6 in code at City line 5975 (`dmg: 6`).
  Residential Guide lines 306-309 state the same values.
- Residential population 150 = 12 police + 138 civilians: line 7031
  `var ZONE_POP = 150; /* fixed Zone 2 population: 12 police + 138 civilians */`
  and lines 7153-7156 composition comment.
- HUD layout/controls: manual-only by nature (visual); not claimed as
  machine-verified. Aaron's phone verdict remains the standard.

## Test runs (this package, 2026-12-16)

Verbatim output in `evidence/node-test-suite-output.txt` (Node v24.22.1):
- `node tests/engine-core.test.js` — PASS, exit 0
- `node tests/browser-shell.test.js` — PASS (stubbed DOM/WebGL), exit 0
- `node tests/b11-mock.test.js` — PASS, exit 0
- `node tools/locked-values-guard.js <preserved-backups>` — GUARD PASS
- `node tools/run-chromium-evidence.mjs e441a4e...` — CHROMIUM EVIDENCE PASS

## Changed files vs e441a4e

- `tests/browser-shell.test.js` — sha256 8f3fd15cd978ba480bc282b72076ab715a03c2279de733a3f39c396660674e4c
- `tools/run-chromium-evidence.mjs` — new, sha256 9ac9fe991531a706f091dafc6d48a3c7852f6995bbabc547dc71fc92f061524e
- `evidence/chromium-final-results.json` — replaced, sha256 ad16a5143177de6a0e5e0c9ea698b27d50ce4ef4bd393e96c3f12dc2d0ae1aff
- Screenshot PNGs `chromium-final.png` and `chromium-texture-zone.png` — NOT PRESENT in the GitHub tree; no committed binary or independently reviewable image evidence. Johnny Five previously reported local captures and hashes, but those files are not part of this commit.
- `evidence/locked-values-guard-output.txt` — new, sha256 d96420c99519af761bbf57f125b61f2b980aeeed90d60a1c484cf2b2b0a04536
- `evidence/node-test-suite-output.txt` — new, sha256 63692efa3ef2bf293abc9764151721b16cf3aae4f5e2bc007b7bdffe020574bb
- `docs/P2C_E441A4E_CORRECTION_EVIDENCE_2026-12-16.md` — this report

Engine/shell/mock/index code is unchanged from e441a4e; this is the
evidence/test correction [ORIN] required, in one consolidated package.

## Next step

The documentation/evidence correction is committed on
`engine/phase2-foundation`. The branch tree confirms the PNG binaries are
absent, so screenshot-based visual review remains outstanding. If screenshot
proof is required, Johnny Five must provide the PNGs through a supported
GitHub upload path or another reviewable attachment mechanism, then request
review again. Do not describe screenshots as committed or visually reviewed. City integration still waits for [ORIN] P2-C
acceptance; Residential after City.

City live v1.2: https://patient-zero-biohazard.ai.studio/
Zone 2: https://aistudio.google.com/apps/6a73b420-44a4-47c2-ba1a-7901a757418d
