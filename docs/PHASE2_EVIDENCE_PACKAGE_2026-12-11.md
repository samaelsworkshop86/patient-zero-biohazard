# Patient Zero: Biohazard — Phase 2 Evidence Package
**Date:** 2026-12-11 · **Author:** Johnny Five (Lead Implementation Engineer) · **Architecture/QA review:** Orin · **Owner/final authority:** Aaron
**Status:** DOCUMENTATION ONLY. Phase 1 accepted; **Phase 2 HELD — not authorized.** No engine code written, no extraction begun, no backups modified, no gameplay/locked-value changes, nothing published. Committed to GitHub at Aaron's go-ahead (2026-12-11) for Orin's independent review. This package supplies the written artifacts for Part B criteria B3–B9 and B11–B13 of `DECISION_SHEET_PHASE2_CRITERIA_2026-12-10.md`, incorporating Orin's next-step sequence and supplemental safeguards (GitHub commits `9e4f45e`, `7155df5`). It does **not** check off any criterion that requires a phone test, recorded measurements, or Orin's review — see the honest status table in §1.

**Revision note (2026-12-11, per Orin's independent review):** Orin reviewed this package in GitHub, spot-checked the backup sources, and required seven corrections before acceptance. This revision addresses all seven: (1) Engine↔Campaign circular dependency resolved via composition root + injected loader interface (§2.1); (2) §4.3 game-loop order reconciled against actual City/Residential source with line citations; (3) B6 reconciled to all 37 class-B items — `syncAllMeshes` (#54) added, `updateHumans` (#59) classification corrected (§5.6); (4) §11.1 player radius corrected — approved, City phone validation pending, not phone-validated; (5) building-footprint data/validation interface defined (§2.4.1); (6) resource lifecycle ownership/disposal clarified incl. double-disposal and stale-callback prevention (§3.3–3.4); (7) B7/B11/B12/B13 statuses aligned to the authoritative decision sheet, distinguishing pre-authorization documentation from Phase 2 acceptance / Phase 3 prerequisite work (§1, §6, §9, §10, §11). **Phase 2 remains HELD — not authorized.** Documentation only; no implementation, extraction, backup modification, locked-value change, or publishing.

**Second revision note (2026-12-11, per Orin's second review, commit `7ace280`):** Orin accepted all seven first-review corrections at the documentation level and required three targeted clarifications, addressed here: (1) §13 rewritten to distinguish pre-authorization requirements from Phase 2 setup/acceptance work (B11 execution, B12 branch creation, B13 script) and Phase 3 prerequisites (B7 numbers), matching §1; (2) §2.4.1 spawn clearance corrected — radius 11 + 4-unit margin = 15-unit validation clearance, intentionally tighter than the original runtime `freeNear(x, y, 18)` fallback (Option A, then a proposal; **accepted as binding by Aaron's ruling 2026-12-11**, see fourth revision note; Option B was margin 7 = 18; radius 11 unchanged); (3) §2.4.1 footprint coordinate convention verified against both backups with line citations — top-left `{x, y, w, h}`, no conversion required. Also recorded: **Decision 2 phone visibility test PASSED 2026-12-11** (Aaron, Zone 2 in Studio, everything good) — B1 evidence satisfied. **Phase 2 remains HELD — not authorized.**

**Third revision note (2026-12-11, per Orin's review, commit `33aadfa`):** Package substantially accepted at documentation level; final two items addressed here: (1) B3 schema rule — footprint source is **exactly one**, `config.buildingFootprints` XOR `config.footprintSource`, both missing and both present rejected, supplied/generated list validated before `build`, same deterministic data consumed by validation and construction, empty static list valid only when explicit (§2.4 required fields + validation rule 7, §2.4.1); (2) B10 status confirmed consistent — satisfied by Decision 3 ruling, City radius-11 phone movement validation pending, not passed (§1, §11.1). **Phase 2 remains HELD — not authorized.**

**Fourth revision note (2026-12-11, per Orin's final consistency review, commit `48e8110`, + Aaron's ruling):** Orin found the package substantially consistent and left three items, closed here: (1) **Aaron ruling 2026-12-11 — 15-unit spawn clearance ACCEPTED** (player radius 11 + 4-unit margin; the player starts in open space, never behind or inside a building). The 15-unit clearance is now an approved binding validation rule; all pending-proposal wording removed (§2.4.1). (2) B3 generator contract specified — deterministic generator registry, data-only descriptor, exact input/output contract + version, seeded-RNG supply, resolve-exactly-once with one immutable result shared by spawn validation and `build` (§2.4.1). (3) B9 exhaustive verification executed by Johnny Five — scripted re-parse of all 66 matrix rows against both immutable backups: **136/136 range checks PASS, no corrections needed** (§8.1); Orin's independent confirmation still pending (B14). B2 sign-off remains Aaron's and is **not** signed. **Phase 2 remains HELD — not authorized.**

**Fifth revision note (2026-12-11, per Orin's review of latest revision, commit `0e159d1`):** Orin accepted Aaron's 15-unit ruling, the B3 generator contract, and the B9 verification evidence at documentation level; B14 not fully closed. This revision adds the one remaining B3 detail: the seeded RNG algorithm carries a stable identifier/version (**`engine-rng-v1`**) with an immutable output sequence for that version; any algorithm change introduces a new RNG version while the old version is preserved for dependent generator descriptors; and the RNG algorithm/version is part of the deterministic input identity alongside generator ID/version, seed, params, and world dimensions (§2.4.1). Status: **B3 contract complete, pending Orin confirmation; B9 Orin independent reproduction still open; B2 Aaron sign-off outstanding.** **Phase 2 remains HELD — not authorized.**

**Sixth revision note (2026-12-11, per Orin's RNG + B9 audit, commit `e9848da`):** Orin independently reproduced B9 — **136/136 source-range boundary checks PASS** against both immutable backups at baseline `a897cd0`; B9 is independently confirmed. His one remaining B3 item is closed here: §2.4.1 now pins the **normative `engine-rng-v1` algorithm definition** — the backups' exact `mulberry` body (City `index.html` line 372; Residential line 457; byte-identical), 32-bit coercion/overflow semantics, uint32 seed domain + normalization, output normalization, and fixed seed → first-8-output conformance test vectors computed by executing the exact algorithm. Also recorded since the fifth revision: **B2 APPROVED by Aaron 2026-12-11** (Phase 2 scope approval, commit `9dd6fe6`) and Orin's **one-engine-four-zones clarification** (commit `f62f69d`) — one shared engine serving City, Residential, Military, and Bio-Corporation as zone modules in one game. Status: **B3 complete pending Orin's final confirmation; B9 independently confirmed; B2 approved; B14 closes on Orin's final B3/B14 confirmation + checklist reconciliation.** **Phase 2 remains HELD — not authorized** (Aaron's separate explicit go-ahead still required).

**Seventh revision note (2026-12-11, per Orin's RNG confirmation + B14 status review, commit `c38e184`):** Orin **ACCEPTED B3** — he independently reimplemented the `engine-rng-v1` semantics and reproduced all 40 test-vector numerators exactly; B3 and B9 are checked on the authoritative decision sheet (commit `0befe69`). Two clarifications remained before B14 can close, addressed here: (1) **B4 engine-cache contract** — explicit `ctx.assets.acquire(...)` / `ctx.assets.release(...)` API, per-zone usage accounting separate from the disposable-resource registry, shared assets never zone-owned or disposed on unload (§3.1–3.3); (2) **B11 heap criterion** — heap trend classified **diagnostic**, with the enumerated resource/listener/audio/scene/attachment counts as the hard pass/fail criteria, plus a defined sampling protocol for the diagnostic record (§9.2). Status: **B3 accepted; B9 satisfied (checked); B14 pending Orin's final reconciliation after these clarifications; B2 is scope approval only — Phase 2 authorization remains Aaron's separate explicit go.** **Phase 2 remains HELD — not authorized.**

**Basis:** `ARCHITECTURE_REVIEW_2026-12-10.md` (commit `4811897`), decision sheet as reconciled (`ad703bf`) with Decisions 1/3/5/6 ruled (`f601bd8`), Decision 2 draft (`85bb62f`), Decision 4 draft as strengthened (`27faa05`).

**Rulings in force:** D1 labels BRUTE/RUNNER · D2 neither-zone beacon **confirmed** — Aaron's Zone 2 phone visibility test passed 2026-12-11 · D3 player radius 11 · D4 uniform functionality/play in all zones, Residential improvements adopted via shared core during migration, per-fix phone validation · D5 plain JS modules, no build step, publish target decided Phase 5 · D6 panic/pull-over values per-zone configuration · D7 Phase 2 held · **One shared engine, four zone modules** (City / Residential / Military / Bio-Corporation in one game; Orin clarification `f62f69d`) · Spawn clearance **15 units ruled by Aaron 2026-12-11** (radius 11 + 4 margin, binding validation rule, §2.4.1). Locked values unchanged throughout: population 150/150, Biomass cap 100, costs 20/40/50/60, threat 10/20/30/40, gun damage 3 @ 0.50 s / 4 / 5 / 6, `INFECT_RANGE` 72, Three.js pinned 0.158.0.

---

## 1. Criterion status — honest summary

| Criterion | Artifact in this package | Status after this document |
|---|---|---|
| B1 Decisions 1–6 ruled | — (decision sheet) | **Evidence satisfied.** D1/D3/D4/D5/D6 ruled; D2 confirmed — Aaron's Zone 2 phone visibility test PASSED 2026-12-11 (Studio build, 'YOU' label/ring sufficient behind houses, everything good). Neither-zone beacon/arrow ruling stands. |
| B2 Phase 2 scope bounded | Decision sheet Part C (existing) | **APPROVED by Aaron 2026-12-11** (Phase 2 scope approval recorded, commit `9dd6fe6`). Approval of scope is not Phase 2 authorization — Decision 7 held, separate explicit go-ahead required. |
| B3 Module boundaries + interfaces | §2 (incl. §2.4.1 generator registry + normative `engine-rng-v1` definition + conformance vectors) | **ACCEPTED by Orin 2026-12-11** (commit `c38e184`; checked on decision sheet `0befe69`) — Orin independently reproduced all 40 `engine-rng-v1` test-vector numerators exactly. Exactly-one footprint source, deterministic generator contract, normative seeded-RNG definition; 15-unit spawn clearance ruled by Aaron 2026-12-11. |
| B4 Resource registry design | §3 | **Artifact supplied; cache-usage API clarified** per Orin `c38e184` — explicit `ctx.assets.acquire/release` contract, usage accounting separate from disposable registry (§3.1–3.3); pending Orin's final reconciliation (B14). |
| B5 State-extraction + rollback pattern | §4 | **Artifact supplied** — awaiting Orin review; spike itself is Phase 2.5 work, not done. |
| B6 Per-improvement validation plan | §5 | **Artifact supplied** — adoption list + per-fix checks; execution is Phase 3/4 phone work. |
| B7 Performance baseline procedure | §6 | **Pre-authorization documentation: procedure supplied. Baseline numbers are a Phase 3 prerequisite** (sheet: 'baseline numbers recorded before Phase 3'), recorded on Aaron's phone before any adoption — not a Phase 2 authorization blocker, and not recorded here. |
| B8 Campaign/zone-state separation | §7 | **Design supplied** — awaiting Orin review; no implementation. |
| B9 Matrix source-location addendum | §8 + §8.1 verification addendum | **Independently confirmed by Orin 2026-12-11** (commit `e9848da`) — his re-parse of all 66 rows against both backups at baseline `a897cd0`: 136/136 range-boundary checks PASS, reproducing Johnny Five's §8.1 result. |
| B10 Radius own approval item | Decision 3 ruling | Satisfied by ruling (per sheet; master-sheet checkbox reconciled per Orin `33aadfa`). City radius-11 phone movement validation remains **pending** (Phase 3, §5.2/§11.1) — not passed, not implied. |
| B11 Lifecycle proof test defined | §9 | **Pre-authorization documentation: test defined. Execution + results are Phase 2 acceptance/exit work** (sheet: 'results recorded at Phase 2 exit'). Not executed. |
| B12 Originals protection | §10 (branch/project plan + immutable baseline record with hashes) | **Pre-authorization documentation: branch/project named in plan + baseline supplied** (sheet evidence: 'branch/project named in Phase 2 plan'). Actual branch/project creation is Phase 2 setup after authorization — not done. |
| B13 Locked-values guard | §11 (spec + assertion table) | **Pre-authorization documentation: spec supplied** (sheet evidence: 'script or spec in Phase 2 plan'). Writing/running the script is Phase 2 setup/acceptance — not done. |
| B14 Orin review of B3–B11 | — | **Open, final reconciliation only** (Orin `c38e184`). B3 accepted and B9 satisfied (both checked, `0befe69`); B2 scope approval only (`9dd6fe6`). Remaining: Orin's final reconciliation after the B4 cache-API and B11 heap-criterion clarifications in this revision. |

Nothing in this package authorizes implementation. Phase 2 begins only when every Part B criterion is met with evidence **and** Aaron gives an explicit go-ahead (Decision 7).

**How Orin can verify this package:** every source claim cites file + line ranges in the two backup `index.html` files (§8, §10); hashes in §10 let him confirm he is reading the same bytes; design sections (§2–§7, §9, §11) are checkable against the review matrix and the safeguards list in §12.

---

## 2. B3 — Module boundaries, dependency rules, concrete interfaces

### 2.1 Modules (6–8, plain JS, no build step per Decision 5)

| Module | Responsibility | May import | Must never import |
|---|---|---|---|
| `engine` (incl. composition root) | Boot/composition root, renderer/scene/camera, game loop (`frame`), input (all listeners, registered once), HUD shell/DOM, audio service, perf profile, chunk/culling service, resource registry, zone loader state machine | `systems` (tick entry points); zone modules **only via the registry of registered ZoneModules** | `campaign`; zone internals |
| `systems` | Player, infection/mutations/Biomass, zombies+Mutator, human AI core, traffic+response vehicles, combat/projectiles+LOS, threat, collision grids/queries, minimap dots, demo AI, labels/health bars | `engine` services **only via `ctx`** (audio, HUD, collision, registry) | Zones; DOM directly; `campaign` |
| `campaign` | Progression, save/restore, zone-select unlock, transition sequencing requests | **Injected loader interface only** (see below) — never `engine` internals | `engine` internals; systems internals; zone runtime state |
| `zones/city`, `zones/residential`, (future `zones/military`, `zones/bio-corporation`) | Config + environment builders + lighting/intro + zone role behaviors registered as hooks | The `ctx` contract only | Other zones; systems; engine internals |
| `assets` (engine-owned caches) | Shared geometry/material/label caches | `engine` | Zones/systems directly (access via `ctx.assets`) |
| `tests` | Locked-values guard, lifecycle test harness, syntax checks | Built output only | Game internals beyond public ctx |

**Composition root + injected loader interface (Orin correction 1 — no Engine↔Campaign cycle):** the earlier table had `engine` importing `campaign` for transition requests while `campaign` imported the `engine` loader API — a circular dependency. Resolved by construction: a single **composition root** (engine boot code, the only place modules are wired together) creates the engine, systems, and campaign objects and injects dependencies downward. `campaign` never imports `engine`; it receives a narrow **loader interface** at construction:

```js
// Injected into campaign by the composition root; implemented by engine loader.
LoaderInterface = {
  requestTransition(zoneId),   // returns Promise; rejects if loader not idle
  currentZone(),               // read-only
  onZoneComplete(cb),          // engine invokes cb(zoneId) on win; campaign owns progression
  onZoneFailed(cb),            // load/build failure; campaign state untouched
}
```

The engine likewise never imports `campaign`: win/lose events leave the engine only through the callbacks the composition root registered, and `ctx.campaign` (§2.2) is a read-only view + `completeZone()` callback supplied at zone-build time, not a module import. Final dependency direction (arrows = may import / depend on):

```
composition root (engine boot) ──wires──▶ engine ──▶ systems
        │                                    ▲          ▲
        └──injects LoaderInterface──▶ campaign          │ (ctx only)
        └──registers ZoneModules──▶ zones ──────────────┘ (ctx only)
campaign ──▶ LoaderInterface (interface only, no engine import)
engine ──✗──▶ campaign        zones ──✗──▶ other zones / systems / engine internals
```

**Layering rule (Orin safeguard — import/state discipline):** `engine → systems → (ctx) ← zones`; `campaign → LoaderInterface` only. Zones consume the engine-provided context and must not import other zones or reach into engine internals. Cross-system calls (zombies→infection→threat→HUD) stay direct calls **within** the systems layer, as today; no event bus. Any import that violates the table is a review-blocking defect; the check is mechanical (grep import/require lines per module against the table) and is part of B14 review and every phase exit.

### 2.2 The context object (`ctx`) — the only shared surface

```js
ctx = {
  state,        // fresh GameState per zone run (see §4); per-run mutable state lives here only
  config,       // validated zone config (frozen after validation)
  registry,     // resource registration/disposal (§3)
  assets,       // engine-owned shared caches
  audio,        // play* service; ambient bed owned by engine, exactly one
  hud,          // updateHUD, damage arc, counters; no transient HUD text (Aaron's rule)
  collision,    // grids/queries: collide(), blockingBuilding(), hasBuildingLOS()
  rng,          // seeded-able random source (testability)
  campaign,     // read-only view: currentZone, completedZones; completion callback only
}
```

Rules: per-run mutable state belongs to `ctx.state` (fresh each run, discarded on unload); shared caches and long-lived services are engine-owned with explicit cleanup rules (§3); no module-level mutable globals for per-run data; `window.__*` helpers (34 references City / 166 Residential in the backups) are eliminated during extraction, each mapped to a `ctx` service or registry entry in the traceability map (§12).

### 2.3 Zone contract

```js
ZoneModule = {
  id,                    // 'city' | 'residential' | ...
  config,                // data only, schema in §2.4
  build(ctx),            // register meshes/colliders/spawns/roles/hooks into ctx.registry; may return Promise
  update(dt, ctx),       // zone-only behaviors; shared systems ticked by engine, fixed order (§4.3)
  cleanup(ctx)           // normally empty — engine disposes everything registered (§3)
}
```

Engine guarantees to zones: validated frozen config; empty scene/grid/state at `build`; input listeners already registered (zones never add listeners); disposal of everything registered, in reverse registration order, even if `build` throws partway (§9 failure containment). Zone obligations: register **everything** it creates (mesh, geometry, material, texture, attachment, timer); no globals; no listeners; no direct DOM; completion reported only via `ctx.campaign.completeZone()`.

### 2.4 Zone config schema + validation (fail loudly, never start broken)

Required fields: `id`, `world {w,h}`, `roadGrid {xs,ys}`, `closedSegments[]`, `edgeBound`, `lighting` (hemi/sun/exposure profile), `groundArt`, `population` (role counts), `spawns` (player spawn points, role spawn descriptors), `fleet` (vehicle kinds/counts), `roadblocks[]`, `panic {infectRadius,infectTime,outbreakRadius,zombieRadius,zombieTime}` (Decision 6 values), `pullOverDistance`, `intro` (menu/intro strings), `minimapPainter` (landmark data), and **exactly one** building-footprint source — `buildingFootprints` XOR `footprintSource` (§2.4.1; both missing and both present are validation failures).

Validation at load, before `build`:
1. Population role counts **sum to exactly 150** (locked). City composition 122/13/15 as the reference instance.
2. All spawns/roadblocks inside world bounds; player spawns not inside a building footprint or closed segment.
3. Locked values **not present** in zone config — they live in one engine constant table (§11); a config attempting to override a locked value fails validation.
4. Road grid coordinates strictly increasing and inside bounds; closed segments reference existing grid spans.
5. Lighting/panic/pull-over values finite and positive.
6. Unknown fields rejected (typos fail loudly, not silently ignored).
7. **Footprint source is mandatory and exclusive (Orin review `33aadfa`, B3):** config must supply **exactly one** of `buildingFootprints` (static list) or `footprintSource` (deterministic generator descriptor). Both missing → reject; both present → reject. The supplied static list, or the list generated from the descriptor, is validated **before `build`**, and that same deterministic footprint data is consumed by both spawn validation and construction — never independently regenerated with potentially divergent random state. An empty static list (`buildingFootprints: []`) is valid only as an explicit declaration for a zone that intentionally has no relevant footprints; a missing field is never treated as an empty list.

On validation failure: load aborts, error surfaced with field name, engine returns to menu, campaign state untouched (§7, §9).

#### 2.4.1 Building-footprint data + spawn validation interface (Orin correction 5)

Validation rule 2 ('player spawns not inside a building footprint') is only checkable if footprint data exists **before** `build` runs — in the backups, buildings are generated procedurally at load (`buildings.push({x, y, w, h, tone, win, height, hue})`, City `index.html` line 405; Residential equivalent), so a config-only check cannot see them. The interface therefore is:

```js
// Zone module supplies EXACTLY ONE footprint source (mandatory, exclusive — B3):
// static data XOR a deterministic generator descriptor. Both missing or both
// present fails validation (§2.4 rule 7) before build.
config.buildingFootprints = [ {x, y, w, h}, ... ]        // axis-aligned, world units, top-left origin
// — or —
config.footprintSource = { generator: 'city-blocks', version: 1, rng: 'engine-rng-v1', seed, params }
        // DATA ONLY — names a registered generator + versioned RNG algorithm
        // (registry/RNG contract below); never a function. Engine resolves
        // it exactly once, headlessly.

// Engine validation service (systems/collision):
validateSpawns(config, footprints) -> { ok, violations: [{spawn, footprintIndex, clearance}] }
```

- **Data shape:** axis-aligned rectangles `{x, y, w, h}` in world coordinates — exactly the backup `buildings[]` record shape (visual fields `tone/win/height/hue` are build-time only and excluded from validation data). Residential prop colliders (pond, dog fence, hoops) register through the same rectangle/circle footprint list with a `kind` tag, so spawn checks cover props too.
- **Source of truth — exactly one, mandatory and exclusive (Orin review `33aadfa`, B3):** the footprint list the zone's `build` will actually instantiate, supplied as **either** `config.buildingFootprints` **or** `config.footprintSource`, never both and never neither (§2.4 rule 7). The supplied static list or generated list is validated before `build`, and the **same deterministic footprint data** is consumed by both spawn validation and construction — the generator runs once, headlessly, and its output list is handed to `build`; it is never independently regenerated with potentially divergent random state. Validating against a different layout than the one built is a defect. An empty static list is valid only when explicit (`buildingFootprints: []`) for a zone intentionally without relevant footprints — a missing field fails, it does not default to empty. (Backups use the seeded `mulberry` generator for placement — City `mulberry(1337)`, Residential `mulberry(4207)` — so determinism is achievable without behavior change; the seed/params become zone config. Normative definition below.)
- **Deterministic generator registry contract (Orin final review `48e8110` + RNG detail `0e159d1`, B3):** the `footprintSource` descriptor is **data only** — `{ generator: '<id>', version: <int>, rng: '<rng-algorithm-version>', seed: <uint32>, params: {…} }` (e.g. `rng: 'engine-rng-v1'`) — and must never contain a serialized executable function, closure, or code string; a descriptor carrying any function value fails validation (§2.4 rule 6/7). A descriptor naming an unknown RNG algorithm/version fails load validation before `build`, naming it.
  - **Registration/resolution:** generator implementations live in an engine-owned **registry** (`engine/footprintGenerators`), populated only by engine/zone-module code at composition-root wiring time (§2.1) via `registerFootprintGenerator(id, version, fn)`. Registration is code-side only; zone config can merely *name* an already-registered `(id, version)` pair. Duplicate registration of the same `(id, version)` is a boot-time error; a descriptor naming an unregistered id or version fails load validation before `build`, naming the id/version. A generator's behavior may only change under a new `version` — existing versions are immutable once a zone config references them, so a saved/shared config always reproduces the same layout.
  - **Exact input/output contract:** `fn(input) -> footprints[]` where `input = { seed, params, world: {w, h}, rng }` (frozen; `params` is the descriptor's plain-data params, schema-checked per generator version — unknown/missing params fail validation) and the return is an array of footprint records `{x, y, w, h}` (top-left/min-corner convention below; finite numbers, `w > 0`, `h > 0`, fully inside `world` bounds — any violation fails validation with the offending index). The function must be **pure and headless**: no meshes, no DOM, no globals, no `Math.random`, no clock, no I/O; its only randomness source is the supplied `rng`.
  - **Seeded RNG supply + reproducibility contract (Orin `0e159d1`):** the seeded RNG algorithm carries a **stable identifier/version — `engine-rng-v1`** (the backups' seeded `mulberry` generator, normatively defined below, exposed via `ctx.rng`, §2.2). Its **output sequence is immutable for that version**: the same seed under `engine-rng-v1` yields the identical sequence on any machine, in any load order, forever. **Any change to the algorithm introduces a new RNG version** (e.g. `engine-rng-v2`); the old version's implementation is **preserved** for every generator descriptor that depends on it — a version in use is never edited in place or removed. The engine constructs the RNG from the descriptor's `seed` using the descriptor's named RNG algorithm/version and passes it in `input.rng`; the generator never seeds itself and never receives a second RNG. The **deterministic input identity** is therefore the full tuple **`(generator id, generator version, RNG algorithm/version, seed, params, world dimensions)`** — generator versioning alone does not protect reproducibility if the RNG implementation changes, so the RNG version is part of the identity, and the same identity always yields the identical footprint list.
  - **Normative `engine-rng-v1` algorithm definition (Orin `e9848da`, B3):** `engine-rng-v1` is exactly the backups' seeded generator `mulberry`, read verbatim from both immutable backups — City `index.html` **line 372**, Residential `index.html` **line 457** — where the definition is **byte-identical** in both zones:
    ```js
    function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    ```
    Both backups also carry a formatted twin `mulberry32(seed)` (City line 4075; Residential line 5906) with the identical step body and an explicit `var a = seed >>> 0;` seed normalization; it is the same algorithm, and `engine-rng-v1` adopts that normalization (below). Canonical expanded form — this pseudocode is normative; any implementation must be output-identical to it:
    ```js
    // engine-rng-v1 — normative. State: one 32-bit integer `a`.
    function engineRngV1(seed) {
      var a = seed >>> 0;                 // seed normalization (below)
      return function () {                // each call advances state, returns [0, 1)
        a |= 0;                           // coerce state to int32
        a = (a + 0x6D2B79F5) | 0;         // advance by golden-gamma increment, wrap int32
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    ```
    Semantics pinned: all arithmetic is **32-bit** — `| 0` coerces to signed int32 (overflow wraps modulo 2³²), `>>>` is unsigned right shift, `Math.imul` is signed 32-bit multiplication with wraparound, `^`/`|` are int32 bitwise ops. **Output normalization:** the final `>>> 0` reinterprets the int32 result as uint32 in `[0, 2³²)`, divided by `4294967296` (2³²) to yield a double in **`[0, 1)`** — 0 possible, 1 never. No floating-point state; the sequence is exact-integer deterministic on any conforming JS engine.
    - **Seed domain + normalization:** descriptor `seed` is a **uint32** — an integer in `[0, 4294967295]`; anything else (non-integer, negative, ≥ 2³², non-number) fails load validation naming the field. Normalization at construction is `a = seed >>> 0` (identity for a valid uint32; stated explicitly so the `mulberry`/`mulberry32` twins are one contract). For reference, `>>> 0` maps −1 → 4294967295, 4294967296 → 0, 1.9 → 1 — but descriptors may not rely on that coercion; out-of-domain seeds are rejected, not silently wrapped.
    - **Conformance test vectors:** computed 2026-12-11 by executing the exact algorithm above (Node.js, verbatim backup body). First **8 outputs** per seed, given as decimal (10 dp) with the exact uint32 numerator `output × 4294967296` in parentheses — conformance is judged on the exact numerator, decimals are display only. Seeds 1337 and 4207 are the backups' own placement seeds (City/Residential); 0, 1, and 4294967295 bound the domain.
      - seed `0`: 0.2664292087 (1144304738), 0.0003297457 (1416247), 0.2232720274 (958946056), 0.1462021479 (627933444), 0.4673278229 (2007157716), 0.5450490827 (2340967985), 0.6152513844 (2642484575), 0.6489853798 (2787370982)
      - seed `1`: 0.6270739406 (2693262067), 0.0027357212 (11749833), 0.5274470400 (2265367787), 0.9810509675 (4213581821), 0.9683778982 (4159151403), 0.2811035030 (1207330352), 0.6128388606 (2632122864), 0.7207431411 (3095568220)
      - seed `1337`: 0.1844118326 (792042790), 0.1899892513 (815997621), 0.8104719922 (3480950701), 0.6437488222 (2764880138), 0.4307746156 (1850162886), 0.3810458970 (1636579666), 0.5265626488 (2261569356), 0.5485863721 (2356160527)
      - seed `4207`: 0.1373560573 (589939774), 0.2977615558 (1278876144), 0.4384602855 (1883172587), 0.8275199379 (3554171070), 0.3013846905 (1294437389), 0.5631244271 (2418600998), 0.9673764519 (4154850224), 0.0284242935 (122081411)
      - seed `4294967295`: 0.8964226141 (3850105811), 0.1894782567 (813802916), 0.7156526782 (3073704848), 0.9440599093 (4054706436), 0.8452364316 (3630262831), 0.5391399988 (2315588663), 0.6804977388 (2922715533), 0.4755720964 (2042566601)
      Any `engine-rng-v1` implementation must reproduce all 40 numerators exactly; this vector check runs in the Phase 2 mock-zone test suite (§9) and at every phase exit alongside the locked-values guard (§11).
    - **Change rule:** any change to the algorithm body, constants (`0x6D2B79F5`, shifts 15/7/14, multipliers), seed normalization, or output normalization — anything that alters any output for any seed — requires a **new RNG identifier/version** (e.g. `engine-rng-v2`); `engine-rng-v1` is never edited in place, and its implementation is **preserved** for every descriptor that names it. The conformance vectors above are part of the version's identity: an implementation failing them is not `engine-rng-v1`, whatever it is labeled.
  - **Resolve exactly once, one immutable result:** per zone load, the loader resolves the descriptor **exactly once** — look up `(id, version)` in the registry, build the seeded RNG under the descriptor's named RNG algorithm/version (`engine-rng-v1`), call `fn` once, validate the output list (shape/bounds above, then `validateSpawns` at the ruled 15-unit clearance) — then **freezes** the resulting list (`Object.freeze` on the array and each record) and hands that same object to both spawn validation and the zone's `build(ctx)` (via `ctx.config`-adjacent validated data). Construction consumes the frozen list; it must not re-resolve, re-run, or regenerate footprints. A second resolution attempt within the same load is a defect (loader state machine, §7.2). Static `buildingFootprints` lists go through the identical validate-then-freeze path, so both sources present `build` with the same guarantee.
- **Coordinate convention — verified against both backups (Orin second-review clarification 3):** `{x, y, w, h}` is **top-left origin**: `x, y` is the minimum corner and the footprint extends to `x + w`, `y + h`. City: `buildings.push({ x: bxp, y: byp, w: bw, h: bh, ... })` (City `index.html` line 405), collision clamps against `b.x`/`b.x + b.w` (line 472), mesh centered at `b.x + b.w/2`, `b.y + b.h/2` (line 1972). Residential: `addHouse` builds `{ x: cfg.x, y: cfg.y, w: cfg.w, h: cfg.h, ... }` (Residential `index.html` lines 478–493), driveway/face geometry likewise derived from `b.x`/`b.y` as the min corner (lines 496–516). The validator therefore uses the **same geometry and convention as the builder — no conversion is required**, and none may be introduced silently; any future representation change must document its conversion here.
- **Validation rule (Aaron ruling 2026-12-11 — binding):** every player spawn point, expanded by player radius (11, Decision 3) plus a 4-unit safety margin — a **15-unit validation clearance, ACCEPTED by Aaron 2026-12-11** — must not intersect any footprint, so the player always starts in open space, never behind or inside a building; spawns also checked against closed segments (rule 2) and world bounds. This is an approved binding acceptance rule, not a proposal. Role/vehicle spawns get the same check with their own radii where the backup guarantees it today; where it does not, violations are reported as warnings, not silently passed.
- **Clearance vs. runtime fallback (Orin second-review clarification 2):** the ruled 15-unit validation clearance is **intentionally tighter than** the backups' runtime `freeNear(x, y, 18)` relocation radius (City line 2532, called with 18 at line 5284; Residential line 4078, called with 18 at line 7105). These are different mechanisms and must not be conflated: `freeNear(..., 18)` is a **runtime fallback** that nudges a spawn to nearby free space at load; the 15-unit rule is a **pre-build validation guarantee** that the configured spawn is already clear. Aaron accepted the 15-unit clearance (radius 11 + margin 4) on 2026-12-11 after Orin flagged that the margin needed his explicit ruling; the alternative (margin 7, clearance exactly 18) was not adopted. Player radius 11 is unchanged.
- **Failure behavior:** any player-spawn violation fails validation → load aborts before `build`, error names the spawn index and footprint, engine returns to menu, campaign untouched (§7). No runtime 'nudge and hope': `freeNear`-style relocation may remain as a runtime safety net but is never the validation mechanism.
- **Evidence:** unit-style check in the Phase 2 mock zones (one deliberately bad spawn must fail validation; §9), plus Phase 3/4 spawn-safety regression per zone (matrix #39 verification).


---

## 3. B4 — Resource registry design (shared vs disposable)

### 3.1 Ownership split

| Class | Examples | Owner | Lifetime |
|---|---|---|---|
| **Shared engine resources** | Renderer, scene, camera; audio context + noise buffers + ambient bed (exactly one); input listeners (22 in each backup, 0 removals — consolidated to engine-once); HUD DOM; asset/material/label caches (`_carShared`, `_rigGeoCache`, `_labelMatCache`, `_hpBgMat` equivalents); chunk/culling service; perf profile | Engine | Boot → page close. Never disposed on zone switch; caches invalidated only on version change. |
| **Disposable zone resources** | Zone meshes, geometries, materials, textures (ground, building, minimap background); colliders/prop grids; entity meshes + attachments (dog, leash, mutate highlight, hp bar, label sprite); projectiles/particles; zone timers | Zone run (via registry) | `build` → unload. All disposed on unload, reverse order. |
| **Per-run state** | `ctx.state` (today's `S` formalized), entity arrays, spatial grids | Engine, per run | Fresh at zone start; discarded whole on unload — never carried into the next zone. |

The distinction Orin required is enforced by API, not convention: shared resources are created only by engine boot code and have no **disposable-registry** entry; disposable resources can only be created through registration (below), so anything a zone/system creates is disposable by construction. Shared-cache *usage* by a zone is accounted separately through the engine-cache contract (§3.2): acquiring a cached asset records that this zone run uses it, without making the asset zone-owned.

### 3.2 Registration API

```js
ctx.registry.add(obj, disposeFn)        // returns obj; disposeFn called once on unload
ctx.registry.mesh(mesh)                 // scene.add + geometry/material disposal (shared-cache materials excluded by flag)
ctx.registry.attachment(entity, obj, disposeFn)  // generalizes Residential removeMesh:
                                        // entity removal disposes its attachments; zone unload disposes all
ctx.registry.timer(id)                  // tracked so stale callbacks from a prior zone cannot fire (§9)
ctx.registry.counts()                   // {entries, geometries, textures, sceneChildren, listeners, audioNodes, attachments}
ctx.assets.acquire(key)                 // engine cache: returns shared asset, records this run's use
ctx.assets.release(key)                 // engine cache: releases this run's use (refcount decrement only)
```

**Engine-cache contract (Orin `c38e184` — resolves the §3.1/§3.3 ownership ambiguity):**
- `ctx.assets.acquire(key)` returns the engine-owned shared asset for `key` (creating it in the cache on first use, engine-side) and records one unit of usage against the **current zone run's generation**. `ctx.assets.release(key)` releases one unit of that run's recorded usage. The engine cache component — not the zone, not the disposable registry — owns the asset, its reference count, and the per-run usage ledger.
- **Usage accounting is separate from the disposable-resource registry.** Acquiring a cached asset creates **no registry entry** and registers no `disposeFn`; the registry (§3.2 above) tracks only zone-owned disposables. The two ledgers never mix: registry disposal never touches cache assets, and cache release never disposes anything.
- **Shared cache assets are never zone-owned and are never disposed on zone unload.** Unload performs a **reference-count decrement only**: the engine automatically releases any usage still recorded against the unloading run's generation (so a zone that forgets a `release` cannot leak a reference), and the asset itself stays alive in the cache for the next zone. Cache disposal happens only at engine eviction (version change / explicit engine shutdown).
- **Double-release protection:** a `release(key)` beyond the run's recorded usage for that key is a logged no-op — the reference count can never go negative and no asset is disposed by release. **Stale-generation protection:** acquire/release carry the run's generation id (§3.3); a call from a stale generation (late async callback after unload) is rejected and logged, so it cannot corrupt the next zone's usage accounting or resurrect a released reference. Automatic unload-time release is idempotent with explicit releases for the same reason: each recorded usage unit is consumed exactly once, by whichever path runs first.

Disposal order on unload: timers/callbacks cancelled first → entity attachments → entity meshes → zone environment meshes → geometries → materials (non-cached) → textures → grids/state discarded. Each `disposeFn` runs exactly once (registry marks entries disposed; double-dispose is a logged defect, not a crash). Materials/geometries from engine caches are reference-counted by the cache and **not** disposed by zone unload — cache use is recorded via `ctx.assets.acquire/release` in the engine's per-run usage ledger, not as a registry entry (engine-cache contract above).

### 3.3 Ownership/disposal clarification (Orin correction 6)

| Resource | Owner | Disposal rule |
|---|---|---|
| Shared geometries/materials (engine caches: `_carShared`, `_rigGeoCache`, `_labelMatCache`, `_hpBgMat` equivalents) | Engine cache | Reference-counted by cache; zone unload decrements the reference and **never** calls `dispose()` on a cached asset. Cache eviction (version change / explicit engine shutdown) is the only disposal path. A zone acquiring a cached asset via `ctx.assets.acquire` records *use* in the engine's per-run usage ledger, not ownership; unload decrements the reference count only and never disposes the asset (§3.2 engine-cache contract). |
| Zone-created geometries/materials | Zone run via registry | Disposed exactly once on unload, reverse registration order, after meshes using them are removed from scene. |
| Textures | Whoever created them: engine (shared label/ground caches) or zone run (ground/building/minimap background) | Same rule as geometries: cached = refcount only; zone-created = registry disposal. `renderer.info.textures` must return to baseline (§9), which catches either mistake. |
| Entity attachments (dog, leash, mutate highlight, hp bar, label sprite, ring/marker) | The entity, registered via `registry.attachment(entity, obj, disposeFn)` | Disposed on **entity removal** (death/conversion/despawn) *or* zone unload, whichever first; the registry entry is consumed by whichever path runs, so the other path is a no-op. Generalizes Residential `removeMesh` (#42). |
| Timers (`setTimeout`/`setInterval`, animation callbacks) | Zone run via `registry.timer(id)`; engine loop timers engine-owned | All zone timers cancelled **first** on unload, before any disposal. Engine timers (loop, shadow/minimap throttles) are never zone-registered and never cancelled by unload. |
| Async callbacks (promises from `build`, load completions, audio callbacks) | Zone run, generation-tagged (below) | Completion handlers check generation before touching state; stale completions are dropped, not executed. |
| Partial cleanup failures | Engine disposal loop | A throwing `disposeFn` is caught, logged with registry entry id, and disposal **continues** for remaining entries; the failure is reported in the unload result and the B11 counts must still reach baseline or name the exact leaked entry (§9.3). Cleanup failure never aborts unload halfway and never blocks return to menu. |

**Double-disposal prevention:** every registry entry carries a state flag (`active → disposing → disposed`); the disposal loop transitions the flag *before* invoking `disposeFn`, and any second disposal attempt (entity-removal path vs unload path, duplicate unload call, cleanup retry) sees a non-`active` entry and is a logged no-op, never a second `dispose()` call. Cached assets are additionally protected by refcount reaching zero only at engine eviction.

**Stale-callback prevention:** each zone run gets a monotonically increasing **generation id**. Every timer/async callback registered by the run captures its generation; the registry cancels timers on unload, and any callback that still fires (already queued, promise resolving late) compares its captured generation against the engine's current generation and returns immediately on mismatch — it cannot mutate the next zone's `ctx.state`, scene, or HUD. The §9.3 stale-callback test verifies this with a mock timer that would corrupt state if it survived.

### 3.4 Acceptance evidence

B11 lifecycle test (§9): `registry.counts()` plus `renderer.info` geometries/textures return to pre-load baseline after each of 10 cycles. Any count that grows cycle-over-cycle is a leak by definition, regardless of visual correctness.

---

## 4. B5 — State-extraction pattern, rollback checkpoints, Phase 2.5 spike

### 4.1 The repeatable pattern (one system at a time, no behavior change per step)

For each system, in this order, as separate commits on the protected branch (§10):
1. **Map:** list every global the system reads/writes (from the traceability map, §12); classify each as per-run state (`ctx.state`), engine service, shared cache, or zone config.
2. **Introduce:** add the `ctx` fields/services alongside the globals; globals become aliases of `ctx.state` fields so behavior is byte-for-byte the same path.
3. **Migrate reads/writes:** replace global references inside the system only; no logic edits in the same commit.
4. **Verify:** syntax check + locked-values guard (§11) + the system's named regression check (review matrix Verification column) + zero console errors.
5. **Checkpoint:** commit = rollback point. Reverting this one commit restores the prior system exactly; no other system depends on the alias step.
6. **Remove alias** only after the next system migrates cleanly (aliases are the safety net, removed last, in their own commit).

Hard rules: one system per checkpoint; no behavior change and no B-fix adoption in an extraction commit (adoption is its own commit with its own phone check, §5); if a step cannot be made behavior-neutral, stop and flag for Orin/Aaron rather than improvising.

### 4.2 Rollback checkpoints

Named checkpoints: `ckpt/phase2-foundation`, `ckpt/extract-collision` (2.5 spike), then one per system in Phase 3 (`ckpt/extract-<system>`), `ckpt/city-integrated`, `ckpt/residential-integrated`, `ckpt/campaign`. Each checkpoint must: build/load with zero console errors, pass the locked-values guard, and be independently revertible. The published City v1.0 and the Zone 2 draft are never rollback targets because Phase 2–4 work never touches them (§10); ultimate rollback at any point = delete the branch/project.

### 4.3 Game-loop order — reconciled against actual source (Orin correction 2)

The previous draft of this section proposed an order (zone hooks → player → zombies → humans → traffic → projectiles → threat → collision → mesh sync → minimap → HUD → render) that **does not match the backups**. The true sequence, read directly from `frame(ts)` and top-level `update(dt)` in both files, is below. Extraction must preserve this order exactly; any reordering is an intentional behavior change requiring listing + approval (§12). There is **no separate threat tick and no zone-update hook** in either backup — threat changes happen inside `updateHumans`/`updateZombies`/`triggerOutbreak`/`checkThreat` call paths, and zone-specific behavior runs inside the shared update functions via role/flag branches (which is why §2.3 zone `update` hooks, if introduced, must be scheduled to match the position of the behavior they replace, not added as a new phase).

**Per animation frame — `frame(ts)`** (City 9494–9520; Residential 12240–12267; identical structure):
1. `requestAnimationFrame(frame)` re-arm; dt computed, clamped to ≤ 0.033 s.
2. Demo-ending restart timer (`S.demo && S.demoEnding` → `newGame(true)` when it expires).
3. **Branch:** if running/not paused/not over → `update(dt)` (below). Else if not over/not paused (menu/attract state) → invalidate entity grids, then `updateTraffic(dt)` → `updateHumans(dt)` → `resolveCharVehicleOverlaps()` only.
4. `syncAllMeshes(ts/1000, dt)` — mesh synchronization **after** simulation, before render (City 9009–9375; Residential 11547–12093).
5. Shadow-map throttle: `needsUpdate` every 6th tick (City) / every 8th on mobile-perf else 6th (Residential) — the `frame` #20 divergence.
6. `renderer.render(scene, camera)`.
7. Minimap **after** render, throttled: `updateMinimap()` every 6th tick or if no minimap context yet.

**Per simulation tick — `update(dt)`** (City 8946–8998; Residential 11480–11536):
1. Timers first: `S.t += dt`; player infect cooldown; Residential additionally decrements ring-miss, police-warning, and damage-direction timers at the top (the #66 divergence — adopted shared per §5, position preserved).
2. **Player / demo behavior:** demo mode → `updateDemoAI(dt)` (unless demo ending); else joystick/keyboard input read **here** (not a separate input phase), `moveWithSlide` player movement, facing/walk updates.
3. Player heal-over-time, throw animation and grenade cooldown timers. (Residential only: park-toast flag check — dropped per Aaron's HUD-text rule, §5.6.)
4. `rebuildEntityGrids()` — spatial grids rebuilt **before** entity updates.
5. **Entity/system updates in this exact order:** `updateHumans` → `updateZombies` → `updateVehicles` (response vehicles) → `updateProjectiles` → `updateGasClouds` → `updateSmashes` → `updateInfectBursts` → `updateExplosions` → `updateWrecks` → `updateTraffic` (civilian traffic **last**, after projectiles/effects).
6. **Collision resolution:** `resolveCharVehicleOverlaps()` after all movement updates. (Building/prop collision itself is resolved inside each mover via `collide`/`moveWithSlide` during steps 2/5 — there is no separate world-collision phase.)
7. Response-vehicle spawn timer (squad/jeep top-ups by threat level).
8. Win check: `totalHumans() <= 0` → demo restart or `gameOver(true)`.
9. Particles (`S.parts`) integration + mesh position sync + expiry; screen-shake decay.
10. `updateHUD()` — HUD **last** inside `update`, before `frame` proceeds to mesh sync/render/minimap.

**City vs Residential order differences:** none in sequence. The two `frame`/`update` pairs are step-for-step identical in ordering; divergences are only the Residential extra timers at `update` step 1, the park-toast check at step 3 (dropped), and the shadow-throttle interval at `frame` step 5. The engine therefore preserves **one** fixed order (above) for all zones — consistent with Decision 4 uniform functionality — with the Residential timers adopted at their existing position. Pause/over/menu branching (`frame` step 3) is engine loop behavior and is preserved as-is; input listeners themselves are engine-registered once (§3) but input *consumption* stays at `update` step 2.

### 4.4 Phase 2.5 spike definition

**Scope:** extract the collision system only (`collide`, `blockingBuilding`, `moveWithSlide`, `clampWorld`, `clampWorldBounds`, prop grids — matrix #3/#13/#14/#15/#38) into `ctx.collision` inside the Phase 2 mock-zone project, following §4.1 exactly. **Exit measure:** pattern completed without behavior change in the mock harness; globals touched counted; effort recorded; surprises listed. **Decision output:** confirm or revise the pattern and re-price Phases 3–4 before Aaron is asked to authorize them. The spike is Phase 2.5 work — defined here, **not executed** by this document.

---

## 5. B6 — Per-fix adoption / validation list (Decision 4 = adopt)

Adoption happens during migration (Phases 3–4), never as a standalone edit to the live City. Each item: adopt into shared core, expected City behavior change, validation. Aaron's phone is the verdict for every gameplay-feel item; per-fix config revert switches exist during Phase 3 so any single adoption can be backed out without unwinding the migration. Locked values are never part of an adoption (§11).

### 5.1 Combat fairness
| Fix (matrix #) | Expected City change | Validation |
|---|---|---|
| Building LOS for gunfire — `updateProjectiles` #61, `hasBuildingLOS` (Res-only → shared) | Shots blocked by buildings; no more through-house kills | Manual: shooter behind building both zones; damage numbers 3/4/5/6 unchanged (guard + observed HP deltas) |
| Police warning delay — `triggerOutbreak` #55 (`policeWarnT=2.6s`) | No lethal fire during warning after first infection | Manual: first infection, time to first lethal shot; panic radius stays per-zone config (460 City / 480 Res, D6) |
| Damage-direction arc — `hurtPlayer` #27, `spawnShot` #49, `update` timers #66 | City gains red arc pointing at shooter | Manual: take fire from 4 directions |
| Response-vehicle LOS — `updateVehicles` #63 | Squad/jeep fire only with LOS | Manual: pursuit around building corner |
| Human firing LOS/warning awareness — part of `updateHumans` #59 (split out from zone roles) | Police/SWAT/military respect LOS + warning | Full threat ladder run; fire interval 0.50 s police verified |

### 5.2 Movement / collision
| Fix | Expected change | Validation |
|---|---|---|
| Tangential slide — `moveWithSlide` #38 + radius 11 (D3) | Less wedging on poles/signs/vehicles; tighter gaps passable | Phone: slide around poles/signs/vehicles both zones; City movement-feel sign-off |
| Prop collision grids — `blockingBuilding` #3, `collide` #15, `buildTrafficLights` #11 | Props/fences/ponds solid in City too | Collision sweep both zones; frame time during outbreak (§6) |
| Overlap resolution — `resolveCharVehicleOverlaps` #43 | No embedding in vehicles | Stand in traffic; no clipping |
| Ped routing/detour — `calmPedUpdate` #12, `snapPed` #46 | Peds detour around props, closed-span aware | Calm-phase watch; no stuck peds |
| Kid protection — `convertSome` #17, `spawnVehicleByConversion` #51 | No kid conversions first pass (harmless in City: no kids) | Threat-stage conversion counts exact; population accounting = 150 |
| Patrol Biomass — `infectDriver` #28, `wreckVehicleByBrute` #65 | Patrol driver pays police Biomass; pull-over stays per-zone (28 City / 16 Res) | Infect/wreck drivers both zones; Biomass deltas |

### 5.3 Traffic robustness
| Fix | Expected change | Validation |
|---|---|---|
| Vehicle unstuck/blocked core — `updateTraffic` #62 (special vehicles stay zone behaviors) | Deadlocks resolve; ped nudge | Staged deadlock scenario; abandon/driver accounting |
| Defensive lights — `setCarLights` #44 | No null-mesh faults on any vehicle kind | Spawn every kind each zone |

### 5.4 Feedback (no HUD text — Aaron's rule)
| Fix | Expected change | Validation |
|---|---|---|
| Infect whiff/hit feedback — `doInfect` #18 | Ring-miss pulse + red burst | Whiff + hit infect |
| Mutation denied/highlight — `tryMutate` #56, `updateZombies` highlight #64 | Button flash + mutate highlight; paused feedback without text | Denied/paused/success paths; costs exact 20/40/50/60 |
| Labels BRUTE/RUNNER (D1) — `makeZombieMeshFor` #37, `getLabelMat` #24, `makeLabelSprite` #34 | City labels renamed; long labels unclipped | Screenshot all specials |
| Minimap batching — `updateMinimap` #60 | Identical output, cheaper | Minimap screenshot compare |
| Mesh sync + ring/marker feedback — `syncAllMeshes` #54 | City gains ring reach/miss feedback + last-humans marker sync in the shared sync pass; dog/bike attachment sync becomes zone attachment hooks (Residential-only entities) | Visual sync check all entity types both zones; ring/marker behavior at ≤25 humans; FPS (§6) — High risk per matrix |

### 5.5 Performance systems (measured per §6 — baselines first)
| System (matrix #) | Expected benefit | Measurement |
|---|---|---|
| Chunked static geometry — `slab` #45, `addRoadSegment` #1, `stripe` #53 | Fewer draw calls, culling | Draw calls + FPS at full population, before/after |
| Lazy fade materials — `applyBuildingOpacity` #2, `updateBuildingTransparency` #57 | Lower memory; beacon handling follows D2 outcome | Heap + material count; walk-behind-building fade check |
| Lambert materials — `getCarShared` #22, `getCivAssets` #23, `getRigDefaultMats` #25, `makeStandardZombieMesh` #35 | Cheaper shading on mobile | Side-by-side screenshots (visual sign-off) + FPS |
| `dist2` squared-distance checks — `updateZombies` #64 | Less per-frame math | Frame time during Severe |
| Shadow throttling + perf profile — `frame` #20, `initThree` #31 (lighting stays zone config) | Stable mobile FPS | FPS + shadow lag on Aaron's phone |
| Entity disposal registry — `removeMesh` #42 generalized (§3) | No orphan meshes/attachments | B11 lifecycle counts; restart/switch memory |

### 5.6 B6 reconciliation — all 37 class-B items accounted for (Orin correction 3)

Count check against the review matrix (37 class-B rows): **#1, 2, 3, 11, 12, 15, 17, 18, 20, 22, 23, 24, 25, 27, 28, 34, 35, 38, 42, 43, 44, 45, 46, 49, 51, 53, 54, 55, 56, 57, 60, 61, 62, 63, 64, 65, 66 = 37.** Every one appears in §5.1–§5.5 above: combat #27/#49/#55/#61/#63 (+ #59 split, below); movement/collision #3/#11/#12/#15/#17/#28/#38/#43/#46/#51/#65; traffic #44/#62; feedback #18/#24/#34/#54/#56/#60; performance #1/#2/#20/#22/#23/#25/#35/#42/#45/#53/#57/#64; timers #66 (§4.3 step 1, §5.1 warning/arc rows). No class-B item is missing; none is listed twice as separate adoptions.

Two corrections from Orin's review, resolved here:
- **`syncAllMeshes` (#54, class B) was missing** from the adoption list — now added in §5.4. Extraction: shared mesh-sync pass in systems (position/rotation/animation sync, ring reach/miss feedback, last-humans marker), with Residential dog/bike sync moved behind zone attachment-sync hooks so City does not carry dead entity branches. High risk (matrix): visual-sync regression both zones + FPS measurement required.
- **`updateHumans` (#59) is class C in the matrix**, and §5.1 previously listed part of it among shared improvements without explaining the split — inconsistency corrected. Intended extraction, exactly as the matrix prescribes: **shared human-AI core** (calm/combat behavior common to both zones) **plus zone role behaviors** (dogs, crossing guard, angler, basketball, mail carrier stay Residential hooks; class C), with the **LOS/warning-aware firing sub-behavior split out and treated as class B** for adoption purposes (it is the Residential improvement City lacks). So #59 is not a 38th class-B item: the function remains class C overall, one named sub-behavior is adopted shared, and the count above stays 37. The split point must be identified in the traceability map (§12.1) before Phase 3 extraction of this function, and Orin reviews that split under B14.

**Not adopted as-is:** Residential-only life systems (kids/dogs/bikes/mail/anglers/guard/joggers/basketball/school/dog park) and both zones' park/furniture builders stay zone modules registering hooks (matrix class C); class-A items become zone config (§2.4); class-D comment drift takes either version. Intentional behavior changes beyond this list require listing + Aaron approval (§12).

---

## 6. B7 — Controlled performance baseline procedure

Baselines are a **prerequisite gate, not a performance system** (Orin refinement): recorded **before** any adoption, so improvement is proven, not assumed. No performance claim may be made from subjective impression (Orin safeguard — evidence-based acceptance). Performance **targets** (minimum FPS, maximum frame time, memory ceiling, load-time budget) are Aaron's explicit decisions after baselines exist; this package proposes no thresholds.

### 6.1 Controlled conditions (identical for every capture)
- **Device/browser:** Aaron's phone, same browser, same orientation, plugged-in state and battery band recorded; no other heavy apps; screen brightness fixed.
- **Build:** exact commit/branch recorded per capture; original zones measured from the published City / Zone 2 draft as-is for the pre-migration baseline.
- **Zone/population:** each zone separately; fresh start, population exactly 150; same spawn procedure (record spawn point if random spawn lands differently — repeat capture if spawn class differs).
- **Conditions (three scripted states per zone):**
  1. **Calm:** 60 s from start, no infection, player stationary then walking a fixed route.
  2. **Outbreak:** infect to Threat High (20), 60 s of active spread, player moving.
  3. **Severe:** Threat Severe (40+) with response vehicles active, 60 s.
- **Repetition:** 3 captures per condition; report median and worst.

### 6.2 Metrics recorded per capture
| Metric | Source |
|---|---|
| Average FPS | Frame timestamps over the 60 s window |
| Worst-case frame time (max + 99th percentile) | Same timestamps |
| Draw calls | `renderer.info.render.calls` sampled mid-window |
| Geometry / texture counts | `renderer.info.memory` |
| JS heap | `performance.memory.usedJSHeapSize` where available (else recorded as unavailable, never estimated) — after load and after 10 min |
| Zone load time | Navigation/start tap → first interactive frame |
| Console/runtime errors | Count + text; any error fails the capture |

### 6.3 Record format (evidence-based acceptance)
Each baseline/acceptance record contains: commit/branch, device + browser + version, zone, condition, test steps, expected result, actual result, metrics table above, console errors. Before/after comparisons are valid only under §6.1 identical conditions; a comparison that changes device, browser, zone, population, or condition is recorded as non-comparable, not averaged away.

**Status (aligned to decision sheet, Orin correction 7):** B7's pre-authorization deliverable is this written procedure (*Evidence: baseline plan*); **baseline numbers recorded before Phase 3** are a Phase 3 prerequisite, not a Phase 2 authorization requirement and not recorded here. Recording requires Aaron's phone under §6.1 conditions. Aaron's approval requirements are unchanged.

---

## 7. B8 — Campaign / zone-state separation design

### 7.1 Ownership
| State | Owner | Lifetime |
|---|---|---|
| Campaign progression: current zone, completed zones, campaign-complete flag | `campaign` module | Persisted (versioned save, §7.3); survives zone unload and page reload |
| Zone runtime state: entities, Biomass, Life, threat, timers, grids | Engine `ctx.state` | One run; created fresh at zone start, discarded whole on unload |
| Zone config | Zone module (validated, frozen) | Static data |
| Shared caches/services | Engine | Boot → page close (§3) |

Campaign code never reads zone runtime internals; zones never read or write campaign state except the single completion callback `ctx.campaign.completeZone()`. Shared win check (`humansLeft() <= 0`) fires the callback; lose path returns to menu/campaign without marking completion.

### 7.2 Rules carried from Aaron's design
- Campaign order: City → Residential → (future) Military → Bio Corporation.
- **Biomass refreshes per zone** (fresh `ctx.state` each run; no carry-over).
- **Zone-select hidden until campaign complete**; unlock is a campaign flag, checked by menu UI, not by zones.
- Intro card per zone from zone config strings; transition sequence: freeze input → intro/fade → unload old → validate + build new → fresh state → resume.
- Loader state machine `idle → loading → running → unloading → idle`; re-entry/duplicate-init rejected; overlapping transitions impossible by construction (Orin failure containment).
- **Failed load recovery:** validation or `build` failure disposes partial registrations (§3), returns to menu, campaign state intact and unchanged; retry starts from `idle`.

### 7.3 Save schema + safe failure (Orin safeguard)
```json
{ "schemaVersion": 1, "currentZone": "city", "completedZones": [], "campaignComplete": false }
```
- Validate on load: unknown/missing fields, wrong types, unknown zone ids, or `schemaVersion` newer than supported → **fail safely**: ignore the save, start fresh campaign, never corrupt progression or block play; log the rejection reason.
- Older schema versions migrate through explicit per-version migrators; no silent field guessing.
- Save written only at transition/completion points (never mid-frame), single write of the whole object.
- Publish target (single origin vs per-zone URLs, Decision 5 → Phase 5) determines storage origin; schema is origin-agnostic so the decision does not change this design.

**Status:** design supplied; no campaign code exists or is authorized by this package (Phase 5).

---

## 8. B9 — Source-location addendum: the 66 diverged functions

Scripted extraction (brace-matched `function` declarations, strings/comments/template literals skipped) from the immutable backups (§10): City `backups/zone1-city/index.html` (454,230 bytes, 9,594 lines), Residential `backups/zone2-residential/index.html` (583,856 bytes, 12,341 lines). Reproduction check: City 274 unique named functions, Residential 329, shared names 267, city-only 7, residential-only 62, **201 identical / 66 diverged by name** (body-hash multiset per name) — exactly the review baseline. Line ranges below are 1-based, declaration line through closing-brace line, in review-matrix order (# = review §3 row). Orin can spot-check any row by opening the backup at the cited lines.

| # | Function | Class | City lines | Residential lines |
|---|---|---|---|---|
| 1 | `addRoadSegment` | B | 1897–1912 | 2583–2602 |
| 2 | `applyBuildingOpacity` | B | 1541–1570 | 2041–2092 |
| 3 | `blockingBuilding` | B | 7458–7557 | 9819–9951 |
| 4 | `buildCrosswalks` | A | 2080–2108 | 3098–3135 |
| 5 | `buildFurniture` | C | 2191–2299 | 3329–3730 |
| 6 | `buildPark` | C | 2308–2414 | 3812–3930 |
| 7 | `buildPark2` | C | 2422–2530 | 3938–4076 |
| 8 | `buildPlayerVisual` | E | 5200–5215 | 7032–7038 |
| 9 | `buildSidewalks` | C | 2040–2079 | 3006–3097 |
| 10 | `buildStopSigns` | C | 2171–2190 | 3197–3222 |
| 11 | `buildTrafficLights` | B | 2109–2147 | 3136–3173 |
| 12 | `calmPedUpdate` | B | 5746–5799 | 7996–8089 |
| 13 | `clampWorld` | A | 690–700 | 1119–1130 |
| 14 | `clampWorldBounds` | A | 682–689 | 1110–1118 |
| 15 | `collide` | B | 431–574 | 810–983 |
| 16 | `convertHumanRole` | C | 6278–6292 | 8583–8600 |
| 17 | `convertSome` | B | 6293–6298 | 8601–8608 |
| 18 | `doInfect` | B | 7384–7442 | 9745–9803 |
| 19 | `ensureMinimapBg` | C | 9390–9432 | 12108–12167 |
| 20 | `frame` | B | 9494–9520 | 12240–12267 |
| 21 | `gameOver` | A | 8589–8604 | 11123–11138 |
| 22 | `getCarShared` | B | 2561–2592 | 4110–4141 |
| 23 | `getCivAssets` | B | 3164–3203 | 4933–4972 |
| 24 | `getLabelMat` | B | 1696–1711 | 2219–2238 |
| 25 | `getRigDefaultMats` | B | 2821–2829 | 4590–4598 |
| 26 | `groundTexture` | A | 1752–1768 | 2281–2298 |
| 27 | `hurtPlayer` | B | 8577–8588 | 11108–11122 |
| 28 | `infectDriver` | B | 6122–6145 | 8427–8450 |
| 29 | `infectHuman` | A | 6097–6112 | 8402–8417 |
| 30 | `initPed` | A | 5717–5726 | 7915–7936 |
| 31 | `initThree` | A | 1805–2033 | 2439–3000 |
| 32 | `isCarDirAllowedAtInter` | A | 5406–5411 | 7313–7320 |
| 33 | `makeBuildingBoxGeo` | D | 1939–1954 | 2707–2721 |
| 34 | `makeLabelSprite` | B | 1712–1716 | 2239–2245 |
| 35 | `makeStandardZombieMesh` | B | 3481–3508 | 5312–5339 |
| 36 | `makeTrafficVehicleMesh` | A | 2766–2771 | 4443–4450 |
| 37 | `makeZombieMeshFor` | E | 6011–6022 | 8301–8312 |
| 38 | `moveWithSlide` | B | 701–718 | 1131–1170 |
| 39 | `newGame` | A | 5216–5381 | 7039–7294 |
| 40 | `parkPedUpdate` | C | 5735–5745 | 7977–7988 |
| 41 | `randPos` | A | 5683–5689 | 7836–7842 |
| 42 | `removeMesh` | B | 6049–6056 | 8339–8361 |
| 43 | `resolveCharVehicleOverlaps` | B | 664–681 | 1083–1108 |
| 44 | `setCarLights` | B | 5486–5498 | 7419–7431 |
| 45 | `slab` | B | 2042–2045 | 3008–3013 |
| 46 | `snapPed` | B | 5727–5730 | 7937–7941 |
| 47 | `spawnHuman` | C | 5690–5709 | 7844–7910 |
| 48 | `spawnRoadblocks` | A | 6375–6428 | 8696–8749 |
| 49 | `spawnShot` | B | 7690–7703 | 10084–10097 |
| 50 | `spawnTraffic` | C | 5423–5446 | 7343–7380 |
| 51 | `spawnVehicleByConversion` | B | 6299–6334 | 8609–8655 |
| 52 | `startCarTurn` | D | 5447–5485 | 7381–7418 |
| 53 | `stripe` | B | 2082–2085 | 3100–3105 |
| 54 | `syncAllMeshes` | B | 9009–9375 | 11547–12093 |
| 55 | `triggerOutbreak` | B | 6082–6087 | 8386–8392 |
| 56 | `tryMutate` | B | 7124–7146 | 9470–9507 |
| 57 | `updateBuildingTransparency` | B | 1591–1678 | 2113–2203 |
| 58 | `updateDayLighting` | A | 1683–1694 | 2206–2217 |
| 59 | `updateHumans` | C | 7704–7804 | 10098–10269 |
| 60 | `updateMinimap` | B | 9433–9492 | 12168–12238 |
| 61 | `updateProjectiles` | B | 8519–8576 | 11041–11107 |
| 62 | `updateTraffic` | B | 5500–5681 | 7555–7834 |
| 63 | `updateVehicles` | B | 8418–8518 | 10938–11040 |
| 64 | `updateZombies` | B | 8106–8413 | 10571–10879 |
| 65 | `wreckVehicleByBrute` | B | 6968–7017 | 9289–9338 |
| 66 | `update` | B | 4617–4689; 5050–5114; 8946–8998 | 6448–6520; 6881–6945; 11480–11536 |

**Every `update` occurrence accounted for (row 66):** three declarations per file. Occurrences 1–2 are nested rig helpers, **byte-identical** across zones (body hashes match): City 4617–4689 = Residential 6448–6520; City 5050–5114 = Residential 6881–6945. Occurrence 3 is the top-level per-frame `update(dt)`, **diverged** (Residential adds ring-miss/police-warning/damage-direction timers): City 8946–8998 vs Residential 11480–11536. This is the sole name collision behind the inventory's 201/66 vs 202/65 counting difference; counting occurrences, 66 diverged functions is exact.

**Other duplicate names (all identical across zones, not diverged):** `makeLeg` ×2, `makeArm` ×2, `leg` ×3, `arm` ×3, `dispose` ×2 per file — body-hash multisets match between zones for each name, verified by the same script. No other name occurs more than once in either file. Total declarations: City 283, Residential 338.

**City-only (7):** `bench`, `buildCityData`, `buildingTexture`, `getBoxTruckShared`, `makeBoxTruckMesh`, `spans`, `tryAddBench`. **Residential-only:** 62 names (review §3). Neither set is part of the 66; both are covered by the traceability map requirement (§12) during extraction.


### 8.1 Exhaustive verification addendum (Johnny Five, 2026-12-11 — B9)

Orin's final consistency review (`48e8110`) noted the 66-row matrix was supplied and spot-checked but not exhaustively re-parsed. This addendum records the complete verification pass.

**Method:** scripted re-parse against both immutable backups extracted read-only to a scratch directory (City `index.html` 454,230 bytes / 9,594 lines; Residential 583,856 bytes / 12,341 lines — sizes matching §8/§10, originals untouched). For every matrix row and every cited range (row 66 carries three ranges per zone, so 136 ranges total), the script verified: (1) the start line declares the named function (`function <name>(`); (2) brace depth, scanned with strings/comments/template literals skipped, returns to zero exactly at the cited end line and never earlier; (3) the end line is the closing brace. Body-hash comparison additionally confirmed rows 1–65 all genuinely diverge between zones, `update` occurrences 1–2 are byte-identical and occurrence 3 diverged (row 66 note above), and declaration totals reproduce exactly (City 283 declarations / 274 unique, Residential 338 / 329, same duplicate-name sets).

**Result: 136/136 range checks PASS. Zero failures, zero corrections to the matrix required.** Per-row results:

| # | Function | City range check | Residential range check |
|---|---|---|---|
| 1 | `addRoadSegment` | 1897–1912 PASS | 2583–2602 PASS |
| 2 | `applyBuildingOpacity` | 1541–1570 PASS | 2041–2092 PASS |
| 3 | `blockingBuilding` | 7458–7557 PASS | 9819–9951 PASS |
| 4 | `buildCrosswalks` | 2080–2108 PASS | 3098–3135 PASS |
| 5 | `buildFurniture` | 2191–2299 PASS | 3329–3730 PASS |
| 6 | `buildPark` | 2308–2414 PASS | 3812–3930 PASS |
| 7 | `buildPark2` | 2422–2530 PASS | 3938–4076 PASS |
| 8 | `buildPlayerVisual` | 5200–5215 PASS | 7032–7038 PASS |
| 9 | `buildSidewalks` | 2040–2079 PASS | 3006–3097 PASS |
| 10 | `buildStopSigns` | 2171–2190 PASS | 3197–3222 PASS |
| 11 | `buildTrafficLights` | 2109–2147 PASS | 3136–3173 PASS |
| 12 | `calmPedUpdate` | 5746–5799 PASS | 7996–8089 PASS |
| 13 | `clampWorld` | 690–700 PASS | 1119–1130 PASS |
| 14 | `clampWorldBounds` | 682–689 PASS | 1110–1118 PASS |
| 15 | `collide` | 431–574 PASS | 810–983 PASS |
| 16 | `convertHumanRole` | 6278–6292 PASS | 8583–8600 PASS |
| 17 | `convertSome` | 6293–6298 PASS | 8601–8608 PASS |
| 18 | `doInfect` | 7384–7442 PASS | 9745–9803 PASS |
| 19 | `ensureMinimapBg` | 9390–9432 PASS | 12108–12167 PASS |
| 20 | `frame` | 9494–9520 PASS | 12240–12267 PASS |
| 21 | `gameOver` | 8589–8604 PASS | 11123–11138 PASS |
| 22 | `getCarShared` | 2561–2592 PASS | 4110–4141 PASS |
| 23 | `getCivAssets` | 3164–3203 PASS | 4933–4972 PASS |
| 24 | `getLabelMat` | 1696–1711 PASS | 2219–2238 PASS |
| 25 | `getRigDefaultMats` | 2821–2829 PASS | 4590–4598 PASS |
| 26 | `groundTexture` | 1752–1768 PASS | 2281–2298 PASS |
| 27 | `hurtPlayer` | 8577–8588 PASS | 11108–11122 PASS |
| 28 | `infectDriver` | 6122–6145 PASS | 8427–8450 PASS |
| 29 | `infectHuman` | 6097–6112 PASS | 8402–8417 PASS |
| 30 | `initPed` | 5717–5726 PASS | 7915–7936 PASS |
| 31 | `initThree` | 1805–2033 PASS | 2439–3000 PASS |
| 32 | `isCarDirAllowedAtInter` | 5406–5411 PASS | 7313–7320 PASS |
| 33 | `makeBuildingBoxGeo` | 1939–1954 PASS | 2707–2721 PASS |
| 34 | `makeLabelSprite` | 1712–1716 PASS | 2239–2245 PASS |
| 35 | `makeStandardZombieMesh` | 3481–3508 PASS | 5312–5339 PASS |
| 36 | `makeTrafficVehicleMesh` | 2766–2771 PASS | 4443–4450 PASS |
| 37 | `makeZombieMeshFor` | 6011–6022 PASS | 8301–8312 PASS |
| 38 | `moveWithSlide` | 701–718 PASS | 1131–1170 PASS |
| 39 | `newGame` | 5216–5381 PASS | 7039–7294 PASS |
| 40 | `parkPedUpdate` | 5735–5745 PASS | 7977–7988 PASS |
| 41 | `randPos` | 5683–5689 PASS | 7836–7842 PASS |
| 42 | `removeMesh` | 6049–6056 PASS | 8339–8361 PASS |
| 43 | `resolveCharVehicleOverlaps` | 664–681 PASS | 1083–1108 PASS |
| 44 | `setCarLights` | 5486–5498 PASS | 7419–7431 PASS |
| 45 | `slab` | 2042–2045 PASS | 3008–3013 PASS |
| 46 | `snapPed` | 5727–5730 PASS | 7937–7941 PASS |
| 47 | `spawnHuman` | 5690–5709 PASS | 7844–7910 PASS |
| 48 | `spawnRoadblocks` | 6375–6428 PASS | 8696–8749 PASS |
| 49 | `spawnShot` | 7690–7703 PASS | 10084–10097 PASS |
| 50 | `spawnTraffic` | 5423–5446 PASS | 7343–7380 PASS |
| 51 | `spawnVehicleByConversion` | 6299–6334 PASS | 8609–8655 PASS |
| 52 | `startCarTurn` | 5447–5485 PASS | 7381–7418 PASS |
| 53 | `stripe` | 2082–2085 PASS | 3100–3105 PASS |
| 54 | `syncAllMeshes` | 9009–9375 PASS | 11547–12093 PASS |
| 55 | `triggerOutbreak` | 6082–6087 PASS | 8386–8392 PASS |
| 56 | `tryMutate` | 7124–7146 PASS | 9470–9507 PASS |
| 57 | `updateBuildingTransparency` | 1591–1678 PASS | 2113–2203 PASS |
| 58 | `updateDayLighting` | 1683–1694 PASS | 2206–2217 PASS |
| 59 | `updateHumans` | 7704–7804 PASS | 10098–10269 PASS |
| 60 | `updateMinimap` | 9433–9492 PASS | 12168–12238 PASS |
| 61 | `updateProjectiles` | 8519–8576 PASS | 11041–11107 PASS |
| 62 | `updateTraffic` | 5500–5681 PASS | 7555–7834 PASS |
| 63 | `updateVehicles` | 8418–8518 PASS | 10938–11040 PASS |
| 64 | `updateZombies` | 8106–8413 PASS | 10571–10879 PASS |
| 65 | `wreckVehicleByBrute` | 6968–7017 PASS | 9289–9338 PASS |
| 66 | `update` | 4617–4689; 5050–5114; 8946–8998 PASS | 6448–6520; 6881–6945; 11480–11536 PASS |

**Status:** B9 verified by Johnny Five and **independently confirmed by Orin 2026-12-11** (commit `e9848da`) — his re-parse against both backups at baseline `a897cd0` reproduced 136/136 range-boundary PASS. B9 satisfied for the source-location addendum (scope: location/boundary audit, not semantic reclassification).

---

## 9. B11 — Lifecycle proof test definition

**Pre-authorization deliverable is this written definition** (sheet B11 *Evidence: test definition in Phase 2 plan*); execution and recorded results are **Phase 2 acceptance/exit work** (*results recorded at Phase 2 exit*), executed on mock zones. Defined here, **not executed**. Pass/fail is numeric, not visual.

### 9.1 Procedure
1. Boot engine; record baseline counts **before any zone load**: DOM/touch/key listener count, `renderer.info` geometries + textures, scene child count, audio nodes + ambient beds, registry entries + attachment count, JS heap.
2. Alternate mock zone A → B → A … for **10 consecutive load→unload cycles** (minimum; each mock registers meshes, geometries, materials, a texture, attachments, and a timer, so disposal is genuinely exercised).
3. After **each** unload, record the same counts. After the final load, verify input (joystick/buttons/keys) works and the loop runs with zero console errors.

### 9.2 Pass criteria (all required)
- Listener count = baseline after every unload (engine-once registration; zones add none).
- `renderer.info` geometries and textures = baseline after every unload (shared-cache assets excluded by design, §3 — cache counts recorded separately and must also be stable, not growing).
- Scene child count = baseline; registry entries = 0 zone entries; attachment count = 0.
- Audio: exactly one ambient bed at all times; audio node count = baseline after unload.
- **Heap trend is DIAGNOSTIC, not pass/fail** (Orin `c38e184`): JS heap size depends on GC timing the test cannot control or force portably across browsers, so no numeric heap tolerance would be honestly reproducible; inventing one would manufacture false failures and false passes. The **hard pass/fail criteria are the enumerated counts above** — listeners, `renderer.info` geometries/textures, scene children, registry entries, attachments, audio nodes/bed — each exact and reproducible. Heap is still recorded for the evidence record under a fixed sampling protocol: sample `performance.memory.usedJSHeapSize` (where available; recorded as unavailable, never estimated, where not) at the same point each cycle — immediately after unload completes and counts are recorded, before the next load — for cycles 1–10, and report the full series. A diagnostic series showing sustained growth across cycles 5→10 **while all hard counts return to baseline** triggers investigation and must be explained in the Phase 2 exit record, but does not by itself fail B11; conversely a flat heap never overrides a failing hard count. This test is defined here, **not executed** — no heap series exists yet.
- Input verified working after final reload; zero console errors throughout.

### 9.3 Failure-containment cases (Orin safeguard — test failures, not only success)
- **Forced build error:** mock zone throws mid-`build` after registering resources → engine disposes partial registrations, returns to menu, all counts at baseline, campaign state unchanged, retry succeeds.
- **Cleanup error:** a dispose function throws → remaining disposals still run, error logged with registry entry id, counts still reach baseline or the leak is named exactly.
- **Duplicate start:** second load request during `loading`/`running` is rejected by the loader state machine; no double scene/listeners.
- **Overlapping transition:** unload requested during load (and vice versa) is serialized or rejected, never interleaved.
- **Stale callbacks:** timers/animation callbacks registered by an unloaded zone never fire into the next zone (registry timer cancellation, §3.2); verified by a mock timer that would mutate state if it survived.
- **Invalid save:** malformed/older/newer save data (§7.3) → fresh campaign, no crash, progression uncorrupted. (Exercised when campaign exists, Phase 5; definition recorded now.)

Each run produces an evidence record per §6.3 format (commit/branch, device/browser, steps, expected, actual, errors).

---

## 10. B12 — Originals protection: protected branch/project plan + immutable baseline

### 10.1 Immutable source baseline (Orin safeguard)
Originals are read-only reference artifacts. Any proposed correction to an original is a separately reviewed change, never an in-place migration edit.

| Artifact | Bytes | Lines | SHA-256 |
|---|---|---|---|
| `backups/zone1-city/index.html` | 454,230 | 9,594 | `180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b` |
| `backups/zone2-residential/index.html` | 583,856 | 12,341 | `93e393cf0644368ea80c1472e2f818a55c1343450115255d8a22ef05aae2fe25` |

Hashes computed 2026-12-11 from the local backup copies; the repo copies under `hidden_files/backup-20261210/repo/backups/` hash identically, and byte sizes match the inventory exactly. Backup zip hashes (local download copies): City zip `379922e0353b7586fa9e29137a6ffe7de9388610dc045639dffa19aeb928116e`; Residential zip `9cc9dfc826ceb848456f7ac65fe7df01b969b50837252ffc62abf4601f50a995`. **GitHub commit IDs determinable locally:** backups snapshot commit `a897cd0fc00eede9146ee9afdf5372c222991003` (from the local snapshot-sync record; note it predates the `samaelsworkshop86` rename — repo is now `samaelsworkshop86/patient-zero-biohazard`); architecture review `4811897`; decision sheet `3ceb4f8`, reconciled `ad703bf`, rulings `f601bd8`; Decision 2 draft `85bb62f`; Decision 4 draft `15c8d09` → `27faa05`; Orin next-steps `9e4f45e`, safeguards `7155df5`. Flagged honestly: the backup-introduction commit ID above comes from a local sync record, not a fresh GitHub read in this package; Orin can confirm it against repo history, and the file hashes are the authoritative baseline either way.

### 10.2 Protected branch/project plan
- All Phase 2+ work in a **separate branch** (proposed name `engine/phase2-foundation`, then `engine/migration`) or separate project if the build host requires it; `main` and `backups/` are never edited by migration work.
- Published City v1.0 and the Zone 2 Studio draft are untouched by every phase until Aaron's explicit release approval (no hidden release path, §12). Development, test, and published builds stay clearly separated and labeled.
- Rollback at any point = delete the branch/project; checkpoints per §4.2 for finer rollback.
- Studio↔GitHub sync, if used, is proven on a throwaway project first (review risk R7); GitHub remains source of truth.
- Branch/project creation is **Phase 2 setup after authorization** — B12's pre-authorization evidence is the branch/project **named in this plan** (sheet wording); creation itself is **not done** by this document.

---

## 11. B13 — Locked-values guard

### 11.1 Assertion table (single engine constant table; zones may not override, §2.4)
| Value | Locked | Source check in backups |
|---|---|---|
| Population City / Residential | 150 / 150 (City 122 civ + 13 police + 15 drivers) | `POP_TOTAL = 150`; `ZONE_POP = 150` |
| Biomass cap | 100 | `BIO_MAX = 100` both |
| Mutation costs Infector/Runner/Brute/Mutator | 20 / 40 / 60 / 50 | `COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 }` both (key name `brutal` is internal; label ruling D1 is display-only) |
| Threat thresholds | 10 / 20 / 30 / 40 | review-verified both zones |
| Gun damage police/SWAT/military/jeep | 3 / 4 / 5 / 6; police interval 0.50 s | review-verified both zones |
| Infect range | 72 | `INFECT_RANGE = 72` both |
| Player radius | 11 (Decision 3) | Residential value; City 16 → 11 is an **approved** adoption — **City phone validation remains PENDING** (movement-feel sign-off during Phase 3, §5.2); not phone-validated |
| Three.js | 0.158.0 pinned through Phase 6 | CDN reference both backups |

### 11.2 Guard specification
A script (written at Phase 2 setup, run against built output **every phase** and at every checkpoint §4.2) that: (1) extracts the constant table from the build and asserts equality with §11.1; (2) asserts zone configs contain no locked-value overrides and population sums to 150 (§2.4); (3) fails the phase exit on any mismatch — no waiver path except Aaron explicitly authorizing a locked-value revision, recorded on the decision sheet. Review rule: any diff touching the constant table requires Aaron + Orin sign-off in the commit record. **Status (aligned to decision sheet):** B13's pre-authorization evidence is *script or spec in Phase 2 plan* — this spec satisfies the documentation side, subject to Orin review (B14). Writing and running the script against built output is Phase 2 setup/acceptance (guard green at Phase 2 exit, sheet Part C); script not written or run by this package.

---

## 12. Orin safeguards — traceability map format + asset provenance

### 12.1 Traceable extraction mapping (required format, populated during Phases 3–4)
One row per migrated function/system; no silent omission, duplication, or replacement:

| Source (file + lines, §8) | Destination module/function | Owner | Class (A/B/C/D/E) | Intentional change? (approval ref) | Validation (check + result + evidence record) |
|---|---|---|---|---|---|

Example rows (format demonstration only — extraction not begun):
| `zone2 index.html` 10938–11040 `updateVehicles` | `systems/traffic.updateVehicles` | Johnny Five | B | Yes — City gains LOS-gated response fire (D4) | §5.1 pursuit check; phone result pending |
| `zone1 index.html` 8946–8998 `update` | `engine.loop` tick order §4.3 | Johnny Five | B | Timers adopted; `parkToast` dropped (HUD-text rule) | Frame-order regression; pending |

### 12.2 Safeguard coverage map
| Orin safeguard | Where satisfied in this package |
|---|---|
| Immutable source baseline | §10.1 hashes + commit IDs; read-only rule |
| Traceable extraction | §12.1 format; §8 source locations; §4.1 one-system checkpoints |
| Import/state discipline | §2.1 layering table; §2.2 ctx rules; §7.1 ownership |
| Failure containment | §2.3 engine guarantees; §7.2 loader machine; §9.3 test cases |
| Save-data compatibility | §7.3 schema + safe failure |
| Asset provenance | §12.3 below |
| Evidence-based acceptance | §6.3 record format; §9.2 numeric pass criteria |
| Performance targets = Aaron decisions | §6 preamble; no thresholds proposed |
| No hidden release path | §10.2; Decision 7 gate §1 |

### 12.3 Asset provenance rule
Any newly introduced external asset, font, audio, or code dependency records source + license/usage rights in `docs/ASSET_PROVENANCE.md` **before** it enters the build; unclear redistribution rights = not added. Existing game assets are procedural/in-repo; Three.js 0.158.0 (MIT) is the sole runtime dependency and stays pinned (§11).

---

## 13. What this package does not do

- Does not authorize or begin Phase 2. Decision 7 remains held, and Aaron's approval gate is unchanged: Phase 2 starts only on his explicit authorization after the applicable decision-sheet requirements are evidenced and presented.
- **Pre-authorization requirements still outstanding** (must be evidenced before Aaron's Phase 2 decision): B14 closure only — Orin's final reconciliation after the B4 cache-API (§3.2) and B11 heap-criterion (§9.2) clarifications. (B3 accepted and B9 satisfied, both checked on the decision sheet, Orin `c38e184`/`0befe69`. B1 satisfied: Decisions 1–6 ruled, Decision 2 confirmed by Aaron's passed Zone 2 phone visibility test, 2026-12-11. **B2 approved by Aaron 2026-12-11**, commit `9dd6fe6` — scope approval, not authorization. **B9 independently confirmed by Orin**, commit `e9848da`.)
- **Phase 2 setup/acceptance work** (explicitly *not* pre-authorization blockers; done only after Aaron authorizes Phase 2): B11 lifecycle test execution with results recorded at Phase 2 exit (§9), B12 protected branch/project creation (§10), and B13 guard-script creation and execution (§11). This package supplies only their pre-authorization documentation: test definition, branch plan + immutable baseline, and guard spec respectively (§1).
- **Phase 3 prerequisites** (not Phase 2 authorization requirements): B7 performance baseline numbers, recorded on Aaron's phone under the §6 controlled procedure before City migration; this package supplies the procedure only and records no numbers.
- Does not change any gameplay, locked value, backup, published build, or Studio draft.
- Next step per Orin's sequence: Orin records final B14 reconciliation of this revision; the package is then presented for Aaron's Phase 2 decision — his separate explicit go-ahead, which B2 scope approval does not replace. Architecture target per Orin `f62f69d`: one shared engine, four zone modules (City / Residential / Military / Bio-Corporation), one campaign progression system; Phase 2 proves the engine shell + mock zones only.

*End of evidence package. Documentation only. Originals preserved. Awaiting Orin review + Aaron.*
