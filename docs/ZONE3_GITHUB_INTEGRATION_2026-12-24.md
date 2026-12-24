# [JOHNNY FIVE] Patient Zero Zone 3 GitHub integration — Dec 24, 2026

Game (live, Zone 3 hidden): https://samaelsworkshop86.github.io/patient-zero-biohazard-game/?v=20261223q
Source branch only: engine/phase2-foundation. No public publish, no unhide, no merge to main.

Studio map ZIP sha256 266615c7f68da658a4a9f52f54b7e4be12cd4f1ec785b89d686c2152ab13d450
mechanically compiled (layout/routes/world/textures/types; npcRig skeleton skins excluded).
Studio quota exceeded on vehicle correction, so Aaron approved fixing vehicle size in GitHub:
jeep V0.55->0.69, SUV V0.53->0.66, truck scaled, colliders/bays enlarged, derived patrol
non-uniform scaleVec. Measured officer 1.761m; derived jeep 2.919L x1.500H x1.699W,
SUV 2.919L x1.499H x1.651W. Parked colliders 1.64-1.70W x2.96-3.10L.
Derived round-flat assets cross-unit, legacy Zones1/2 player/zombies, bright morning,
Zones camera FOV55 18.5/14, shadows512 default, population 90/25/25/10=150,
Sergeant visual only (rules undefined).

Verify headless SwiftShader (not WP36): 33/35. Per-view calls/tris spawn380/71986
gate255/46325 parade347/50936 motorpool233/33883 crowded330/54124 overview603/94309.
Failures: spawn calls/tris above old baseline 351/71618. Walks/combat/transitions/
Zones1/2 regression/rebuild passed, 0 errors/external. Phone staged-boot PASS.
Limitations: WP36 verdict pending, Sergeant rules undefined, map patrol static duplicates
derived patrol, combat approximation, HUD/player ring portrait size, overview heavy.
