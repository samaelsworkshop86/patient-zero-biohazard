# [ORIN] Independent review — Johnny Five City extraction candidate

Date: 2026-12-16
Candidate: `48fb68fe242e14cc241f9fcbbb573a8fd5c50319`
Branch: `engine/phase2-foundation`

## Disposition

**SUBSTANTIVE PROGRESS — NOT ACCEPTED YET.** This is a real extraction of the preserved City runtime into a zone adapter. It is not the previous empty placeholder. The candidate adds a reproducible extractor, City adapter, shell wiring, City-specific Node checks, and a real Chromium harness. The branch remains isolated; no merge or deployment is authorized.

## Defects found and corrected by ORIN

1. **The CI workflow still ran the obsolete placeholder safety test.** `tests/city-adapter.test.js` expected `integrationStatus: blocked-pending-legacy-extraction` and an intentional activation rejection. That assertion is now false after the real adapter replaced the placeholder. GitHub Actions run #9 failed at that exact step; later checks were skipped. I changed the workflow to run `tests/city.test.js` and retained the old test path as a compatibility entry point to the current suite.
2. **The new City Chromium evidence was not part of CI.** The workflow now runs `tools/run-city-chromium.mjs` after installing Chromium and records its JSON/screenshot in the CI evidence artifact and commit step.

## Remaining blockers — do not mark City accepted

### 1. Central renderer architecture is still violated

The adapter declares `ownsRenderer: true` and creates its own `THREE.WebGLRenderer`, `THREE.Scene`, and camera while the engine shell retains its own renderer/scene/camera. Hiding the shell canvas and skipping its render call does not make this a single-renderer engine. It leaves two WebGL contexts alive while City is active, which Johnny Five also identifies as a low-end-device risk.

The approved architecture is one engine-owned renderer/scene/camera/frame loop shared by zone modules. City must be refactored to consume the engine renderer/scene/camera and shared services; no second renderer/context. The captured City update callback being driven by the shell loop is useful progress, but does not resolve renderer/scene ownership.

### 2. Gameplay acceptance is incomplete

The supplied City Chromium run boots demo/attract mode, observes City → Mock A → City, and shuts down. It does not press Start or exercise the playable loop: player movement, infection, attack, mutation purchases, grenade, threat progression, police/vehicle response, game-over, and restart. These paths are not accepted solely because the legacy source is copied verbatim.

### 3. Evidence and cleanup coverage are incomplete

The reported desktop run uses headless Chrome with SwiftShader. It is not a WP36 Pro or WP56 device test and does not establish mobile FPS, touch controls, landscape layout, or thermal/memory stability. The evidence does not yet demonstrate all renderer/context, texture, geometry, audio-node, listener, and timer counts return to baseline after repeated City transitions.

### 4. Runtime verification must be exact-candidate CI

The JSON supplied in the commit is local staging evidence. CI must execute the committed candidate itself. The workflow correction in this commit adds that run; acceptance depends on its result and artifact readback.

## Positive findings

- The preserved City backup is reported unchanged; the extraction is reproducible from that source.
- The adapter no longer supplies locked values through zone config.
- The source contains the expected population composition and locked literals.
- Cleanup is registered before runtime boot, and the engine update path drives the captured City frame callback.
- City is wired as an explicit load path; default shell boot remains Mock A.
- Residential, `main`, original backups, and live Studio deployments remain untouched.

## Next required work

1. Refactor City to use the engine-owned renderer/scene/camera and shared HUD/input/audio boundaries; remove `ownsRenderer`.
2. Add browser automation that starts an actual game and exercises the playable mechanics and restart path.
3. Strengthen teardown evidence to measure GPU/context, audio, listener, timer, DOM, and engine registry baselines over repeated load/unload cycles.
4. Run exact-candidate CI and inspect its committed artifacts.
5. Perform separate WP36 Pro and WP56 physical-device tests before mobile acceptance.

**Current ORIN decision:** the false CI test reference and missing City-specific CI execution are corrected in this commit. City integration remains **NOT ACCEPTED** pending the architecture and gameplay gates above. Do not begin Residential migration, merge to `main`, or deploy.
