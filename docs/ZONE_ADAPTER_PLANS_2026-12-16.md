# [JOHNNY FIVE] City + Residential adapter plans — 2026-12-16
[ORIN] consolidated audit items 42-53. Plans only: NO production zone code
integrated in this package, backups untouched, City first after acceptance,
Residential only after City review/acceptance, Military/BioCorp out of scope.

## Shared rules (42, 45-49, 51)
1. Each original is an independent legacy app (own renderer/scene/camera,
   loop, globals, DOM/HUD, handlers). Never paste a whole index.html into
   the engine; never run two renderers/loops.
2. Adapter contract only: `build(ctx)`, `update(dt, ctx)`, `cleanup(ctx)`.
   Narrow injected capabilities: `ctx.scene`, `ctx.locked`, `ctx.config`,
   `ctx.on`, `ctx.setTimeout/setInterval`, `ctx.registerCleanup`,
   `ctx.registerResource`, `ctx.audio`. No engine-internal imports, no
   unscoped globals.
3. Engine owns: renderer, scene, camera, the one RAF loop, shared HUD,
   AudioContext, transition queue, diagnostics. Zone owns: its meshes/
   geometries/materials/textures (registered, disposed once), its
   listeners/timers (scoped, removed on teardown), its entity state
   (fresh per activation, nothing survives a switch unless engine-owned).
4. DOM/HUD: shared production HUD stays outside the zone; zone exposes
   data through a defined interface; no duplicate IDs.
5. Input: keyboard/pointer/touch migrated to scoped ownership; teardown
   removes them; Android controls preserved; no pointer+click double-fire.
6. Audio: engine AudioContext only; zone sources registered and stopped/
   released on switch; no per-zone AudioContext.
7. No-sharing policy for this foundation (item 16): zones do not share
   GPU resources; every zone resource has exactly one owner and is
   disposed exactly once. Shared-asset ref-counting is a later, reviewed
   step if City/Residential extraction proves it necessary.
8. Renderer baseline (item 18): `renderer.info` counters include
   engine-owned internals and need not return to zero; zone-owned counts
   come from `engine.diagnostics()` and must return to baseline.

## City adapter plan (43) — first, alone, stop for review
Subsystem boundary map (engine-owned vs City-owned):
1. World/buildings/sidewalks/roads/landmarks/spawn/navigation: City-owned
   data + meshes, built into ctx.scene, registered for disposal; visual/
   map fidelity preserved, before/after screenshots + counts compared
   against untouched original (52).
2. Entities/population: City-owned state; assert exactly 150 humans
   (122 civilians + 13 foot police + 15 drivers) at build (50).
3. Vehicles: City-owned; driving loop only, parked only when driver
   infected (locked rule); vehicle crews counted in the 150.
4. Collision/navigation: City-owned logic, engine clock via update(dt).
5. Infection/combat: City-owned logic reading ctx.locked only — costs
   20/40/50/60, Biomass cap 100, range 72, damage 3/4/5/6, police
   interval 0.50s, threat 10/20/30/40 (50). No local redefinition.
6. HUD/input: shared HUD outside zone; City exposes life/biomass/threat/
   counts via interface; joystick/buttons scoped input.
7. Audio: ctx.audio sources only.
8. Timers: ctx.setTimeout/setInterval only; no raw global timers.
9. Assets: procedural/originals as approved; registered disposal.
10. Reset/disposal: fresh state per activation; cleanup proves counts
    back to baseline before Residential work begins.

## Residential adapter plan (44) — separate, after City accepted
Same boundary map, verified independently — internals are NOT assumed
interchangeable with City:
1. Map/layout: 5100x3660 sunset map, houses/garages/driveway cars,
   3 cul-de-sacs, stores, poles, sidewalks, alleys, elementary school/
   buses/bike racks/crossing guard, playground/pond/dog park, fire
   station; fidelity screenshots/counts vs original (52).
2. Population: assert exactly 150 humans (12 police incl. 2 drivers +
   138 civilians incl. kids/families/dogs/joggers as approved) (50).
3. Residential-specific logic: school/park/cul-de-sac/road rules,
   driveway parked-car exception (City has none), playground kids
   flee-on-first-sight behavior, character look verified against the
   Zone 2 recreation Aaron may prefer BEFORE shared player module —
   do not overwrite blind.
4. All other subsystems follow the shared rules above, re-verified
   against Residential source, not copied from City assumptions.
