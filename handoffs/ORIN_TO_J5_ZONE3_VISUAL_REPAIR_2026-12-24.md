# ORIN → J5: Zone 3 visual repair and staging QA
Date: 2026-12-24
Target branch: `engine/phase2-foundation`
Staging entry: `?zone=procedural-zone3-mixed`
Public Zones 1–2 URL: `https://samaelsworkshop86.github.io/patient-zero-biohazard-game/?v=20261223q`

## Safety and ownership
- Zone 3 remains staging-only. Do not merge, publish, unhide, unlock, or change campaign progression without Aaron's explicit approval and WP36 Pro acceptance.
- Keep Three.js 0.158.0 and the existing Central Engine architecture.
- Preserve the Studio-built map as the source of truth. Mirror ORIN's export-side corrections into the Studio source before the next export; do not redesign the map in GitHub.
- Sergeant rules are undefined. Sergeant remains visual-only and must not fire, drive, target, or otherwise participate in combat until Aaron defines the rules.
- Aaron cannot supply screenshots. Use the seven written scene descriptions below and the new CI captures. Do not block on photo uploads.

## Aaron's seven scene observations
1. **Base roads / first view:** LIFE 0, BIOMASS 100, HUM 57, THREAT 4, 23 FPS; near 5, distant 9, culled 138. Top black HUD obstructs the view; title/button collisions and clipped INF/HORDE labels. Patient Zero and the pale-green ring read too large across the road. Left jeep is dark/small. Green zombies at the bottom, tall lamp posts, red/white building, empty tan lots, black barrels, oversized bottom controls.
2. **Barracks 05:** LIFE 2, BIOMASS 100, HUM 99, THREAT 4, 26 FPS; near 6, distant 28, culled 118. Personnel scattered; right-side jeep dark; ring dominates; HUD labels clipped.
3. **Obstacle course:** LIFE 77, BIOMASS 28, HUM 133, THREAT 1, 29 FPS. Yellow/black monkey bars oversized; red/white barriers; soldiers aim toward the right; player/ring sits at the fence; large empty grey slab.
4. **Spawn / red-roof building:** LIFE 100, HUM 150, 33 FPS. Center-road jeep is larger than personnel; MP crosswalk, lamps and props need placement/scale review; ring dominates.
5. **Motor pool:** LIFE 100, HUM 150, 32 FPS; near 10, distant 7. Parked jeep row and light-bar SUV exceed personnel scale; review parking bays 03/04, containers, and personnel distribution.
6. **Helipad:** LIFE 100, BIOMASS 3, HUM 148, 40 FPS. Green/black helicopter and rotor are oversized; H pad is mostly empty grey; player appears tiny; dispatch label is clipped.
7. **Barracks / field tents:** LIFE 100, HUM 150, 23 FPS; near 8, distant 12. Tents/fuel tank dominate foreground; wall crosses view diagonally; personnel and road alignment need review; ring is clipped at the edge.

## ORIN changes already committed on this branch
- `a53eefed2fc8efb571640d4f39d85ec00bb691e2`: staging-only procedural candidates removed from campaign `visibleZones()`; direct staging routes remain available.
- `dd8159d8233051b6ff39f6b51758d3774660a78f` and `871b348e50098a45c42f95a23d54886cabd9c740`: compacted the Zone 3 HUD and bottom touch controls; added a real elimination overlay; health reaching zero freezes the run and cannot regenerate.
- `51dff3fb486fa045984e21c1db68161b1fa131cd`: added export-side vehicle bounding-box fitting to the map vehicle factories, reduced the fuel-tank shell and its collider, reduced helicopter scale, and tightened the helipad slab/perimeter.
- `2cba67d22d269c627f6896d1a7b9d2046d5c019c`: player infection ring now uses the exact Zone 1/2 72-unit radius (3.24 m outer radius); HUD reports draw calls/triangles and compact near/distant/culled tiers.
- `3f7ace23e673a3b7be10ea82c1319e94deb0273c`, `da165ccb1a6b3c7d5f742f7532eaffe09b74ac68`, `7fd34807d4c0e3242830053ab278c9c084deb44f`: added Zone 3 staging Chromium screenshot/death-state runner and wired it into P2-C CI.
- `c33bce58d9a4de8e043dbb2ffe654292096542ca` / `4aab0528da295f53d3534a09b08f769362ffbdb3`: added source-contract assertions for lethal health and the visual-only sergeant rule.

## J5 Studio-source tasks still required
1. **Scale audit against the Zone 1/2 human reference:** check every vehicle, building, tent, helipad prop, obstacle, lamp post, barrel, container, and fence prop. Use measured human height as the reference; do not apply a blanket scale to the whole scene.
2. **Vehicles:** carry the 1.66 W × 1.50 H × 2.96 L metre target into the Studio jeep/SUV/cargo-vehicle source and verify each model's orientation, pivot, wheel contact, light bar, and collision bay. ORIN's runtime fitter is a safety correction, not a replacement for fixing the source.
3. **Buildings and tents:** review the red/white building, Barracks 05, and green field tents. Current exported barracks/tents already have scale factors (0.76/0.95/0.76 and 0.74/0.85/0.74); verify the *resulting dimensions* against the personnel rather than blindly multiplying those factors again.
4. **Obstacle course:** reduce monkey-bar height/width and bring the yellow/black frame into proportion with a 1.7 m soldier. Correct barrier scale, training slab dimensions, and fence-side player clearance.
5. **Helipad:** verify rotorcraft rotor diameter and body height against personnel, H marking, pad footprint, and the clipped “...OOL DISPATCH” label. Keep the helipad walkable except for the actual aircraft/perimeter colliders.
6. **Fuel depot:** verify tank diameter/length and support height; check the tank collider is limited to the physical tank, not an oversized invisible rectangle.
7. **Layout:** remove duplicate props; fill or intentionally landscape the empty tan/grey lots; straighten/reposition the diagonal wall where it obstructs the view; align vehicles inside parking bays 03/04; distribute personnel intentionally along roads and at facilities; check lamp posts are not towering above nearby structures.
8. **Labels/HUD:** ensure every location label is fully inside the viewport and not occluded. The Zone 3 HUD must not overlap the title or shell controls, and INF/HORDE must remain visible at 788×354 landscape and portrait sizes. The Zone 3 HUD source does not contain “Copy” or “Pause” buttons; if either still overlays the title, trace the shell/browser overlay separately.
9. **Colliders:** audit invisible walls around the helipad, fuel depot, obstacle barriers, parked vehicles, tents, and building entrances. A visual prop should not create a larger collision footprint than its physical bounds.
10. **Population:** preserve the 150-human population target and validate role counts and near/distant/culled tiers at spawn, gate, motor pool, obstacle course, barracks, tents, and helipad.

## CI and acceptance
- Earlier P2-C run #79/#80 failed the browser-shell stub contract because procedural candidate IDs leaked into `visibleZones()`. That contract is now corrected.
- The P2-C workflow now runs `tools/run-zone3-chromium.mjs`, capturing nine staging views (spawn, gate, parade, motor pool, obstacle course, fuel depot, helipad, Barracks 05, field tents), render diagnostics, and the lethal-health freeze test.
- A headless Chromium PASS is not WP36 Pro acceptance. Aaron must still verify touch controls, visual scale, camera feel, performance, and collision behavior on the WP36 Pro.
- Keep all generated screenshots and JSON under `evidence/zone3-staging/`. Do not call the screenshots proof of phone performance.

## Acceptance gate
No merge, publish, campaign unlock, or public Zone 3 visibility until:
- P2-C passes on the exact candidate commit, including Zone 3 screenshots and death-state test;
- Studio source is corrected and re-exported without losing the ORIN runtime fit;
- all scene locations, labels, collision bounds, duplicate props, and population tiers are reviewed;
- Aaron explicitly approves the WP36 Pro result.
