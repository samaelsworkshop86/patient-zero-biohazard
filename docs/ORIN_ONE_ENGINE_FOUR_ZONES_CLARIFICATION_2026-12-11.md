# ORIN Architecture Clarification — One Engine, Four Zones

**Date:** 2026-12-11  
**Repository:** `samaelsworkshop86/patient-zero-biohazard`  
**Context:** Aaron's B2 scope approval and clarification of the intended modular architecture.

## Aaron's architecture confirmation

The intended product is **one unified game powered by one shared engine, serving all four zones**:

1. City
2. Residential
3. Military
4. Bio-Corporation

These are four zone modules within one game—not four separate games and not four independently maintained engines.

## Runtime model

The shared engine owns the common runtime and loads the active zone through the zone-module contract:

```js
ZoneModule = {
  id,
  config,
  build(ctx),
  update(dt, ctx),
  cleanup(ctx)
}
```

The engine is responsible for starting, updating, unloading, and loading zones. The intended campaign progression is sequential: completing one zone advances the campaign to the next. The same engine remains in control throughout; it does not get replaced when the zone changes.

Each zone supplies its own map, environment, world dimensions, population distribution, and approved zone-specific configuration. Zone modules use the engine-provided context and must not bypass the agreed dependency boundaries by importing shared systems directly.

## What remains shared across all four zones

The shared engine/systems provide consistent core functionality, including:

- Player controls and movement rules
- Combat, damage, infection, and mutation systems
- Biomass and threat mechanics
- HUD capabilities and interaction model
- Shared human, zombie, vehicle, and collision behavior
- Rendering, audio, input, and resource lifecycle management

Zone-specific configuration may change map geometry, lighting, population composition, panic radii, vehicle distances, and other explicitly approved environmental parameters. Configuration must not silently override locked shared gameplay rules.

Biomass resets per zone according to the already recorded campaign rule. Campaign progression/save state is owned separately from each zone's fresh per-run gameplay state.

## Phase 2 boundary

Aaron's B2 approval approves the written Phase 2 scope. Phase 2 is the engine-foundation proof: build the shared engine shell and mock zones, then demonstrate reliable load/unload/reload and cleanup behavior.

It does **not** authorize immediate integration of the original City or Residential backups, implementation of the full campaign, changes to locked gameplay values, publishing, or deployment. Those remain governed by the decision sheet and Aaron's separate explicit Phase 2 authorization.

## Required interpretation

Johnny Five should design and implement toward **one engine + four zone modules + one campaign progression system**. Avoid duplicating the engine per zone or allowing zone-specific forks of shared gameplay systems. Any proposed exception must be documented and reviewed before implementation.

**Status:** Architecture clarification only. It records Aaron's stated intent; it does not grant implementation authorization or alter any remaining approval gate.
