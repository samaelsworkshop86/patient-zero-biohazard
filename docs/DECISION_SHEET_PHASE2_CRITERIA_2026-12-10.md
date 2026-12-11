# Patient Zero: Biohazard — Decision Sheet + Phase 2 Authorization Criteria
**Date:** 2026-12-10 · **Owner/final authority:** Aaron · **Lead implementation:** Johnny Five · **Architecture/QA review:** Orin
**Status:** Phase 1 (architecture direction) **ACCEPTED** by Aaron, 2026-12-10. Phase 2 **HELD** — not authorized. This document is the gate: Phase 2 begins only when every criterion in Part B is met **and** Aaron gives an explicit go-ahead.
**Basis:** `ARCHITECTURE_REVIEW_2026-12-10.md` (GitHub commit `4811897`), Orin's review of that commit.
**Reconciled 2026-12-10** per Orin's review: this sheet is the ONE authoritative decision record, consistent with the Decision 2 draft (`85bb62f`) and the updated Decision 4 draft (`27faa05`).

**How to use this sheet:** Part A — Aaron rules on each of the 7 decisions (write the choice on the "Aaron's decision" line; recommendations are Johnny Five's, Orin's position noted where stated). Part B — objective criteria that must all be checked off before Phase 2 authorization; each names its evidence. Part C — what Phase 2 is and is not. Sign-off at the end records agreement; signing this sheet does **not** by itself authorize Phase 2 — Aaron's explicit go-ahead does.

---

## Part A — Decision sheet

### Decision 1 — Canonical special-zombie labels: BRUTAL/STRIDER vs BRUTE/RUNNER
- **Options:** (a) BRUTE / RUNNER everywhere · (b) BRUTAL / STRIDER everywhere
- **Evidence:** Review §3 #37 (`makeZombieMeshFor`, class E): City labels read BRUTAL/STRIDER, Residential BRUTE/RUNNER. Mutation buttons already read BRUTE 60 / RUNNER 40 in both zones; locked costs unchanged either way (20/40/50/60).
- **Johnny Five recommendation:** (a) BRUTE/RUNNER — matches the buttons players already read.
- **Orin:** Listed as awaiting Aaron; no stated preference.
- **Impact:** (a) City labels change (cosmetic, screenshot check). (b) Residential labels change and disagree with its buttons. Either way one shared label set; no gameplay effect.
- **Aaron's ruling (2026-12-10):** "Go ahead with the decisions of one, three, five, and six" — accepting Johnny Five's recommendation. **(a) BRUTE / RUNNER** labels everywhere, matching the mutation buttons, uniform across all zones.

### Decision 2 — Player beacon: both zones, neither, or configurable
- **Options:** (a) Neither zone · (b) Both zones · (c) Per-zone config flag
- **Evidence:** Review §3 #8 (`buildPlayerVisual`, class E) + #57: City has an overhead beacon pillar + tip (kept in the Dec 10 cleanup); Residential has none — its ring arrow was removed at Aaron's order for clutter. "YOU" label + infect ring + last-humans marker exist in both.
- **Johnny Five recommendation:** (a) Neither — YOU + ring already mark the player; (c) acceptable if Aaron wants the option preserved.
- **Orin:** Agrees with (a) Neither, conditional on a phone visibility test behind buildings before acceptance; if visibility is insufficient, solve visibility without automatically restoring a permanent pillar. Johnny Five agrees.
- **Impact:** (a) City loses the pillar — verify player visibility behind buildings on Aaron's phone. (b) Residential gains clutter Aaron already rejected once. (c) Small config cost, decision deferred per zone.
- **Aaron's direction (2026-12-10):** Uniform functionality across all zones — proposed ruling **(a) Neither zone**: no overhead beacon pillar (City), no ring arrow (Residential, already removed), uniform across Zones 1–4. "YOU" label, infection ring, and last-humans marker remain.
- **Status:** Draft reviewed by Orin; **visibility test remains — NOT fully resolved** until Aaron's phone test passes.

### Decision 3 — Player collision radius: 16 (City) vs 11 (Residential) — own approval item
- **Options:** (a) 11 shared · (b) 16 shared · (c) Per-zone values preserved
- **Evidence:** Review §3 #39 (`newGame`): radius differs inside a class-A function, but it is a gameplay-feel value, not mere config. Residential's 11 came with the Round 7 wedging fix (tangential slide, `moveWithSlide` #38); City at 16 wedges more. Orin explicitly required this as its own approval item.
- **Johnny Five recommendation:** (a) 11 — the fix Aaron already approved, applied everywhere.
- **Orin:** Own approval item required; no stated value preference.
- **Impact:** (a) City movement feel changes (less wedging, tighter gaps passable) — phone validation required. (b) Residential regresses to wedging behavior. (c) Preserves both feels; one more config value, no shared-feel guarantee.
- **Aaron's ruling (2026-12-10):** "Go ahead with the decisions of one, three, five, and six" — accepting Johnny Five's recommendation. **(a) Player collision radius 11** (Residential value from the Round 7 wedging fix), uniform across all zones; phone validation of City movement feel still required during migration. This standalone approval item is satisfied by this ruling.

### Decision 4 — Adopt Residential improvements into City during migration, or freeze City
- **Options:** (a) Adopt during migration, each change validated · (b) City behavior-frozen to published v1.0
- **Evidence:** Review §1/§3: 37 class-B genuine improvements, concentrated in combat fairness (building LOS `updateProjectiles` #61, police warning `triggerOutbreak` #55, damage direction `hurtPlayer` #27), movement/collision (slide #38, prop grids #3/#15), traffic robustness (unstuck #62), performance (chunking, Lambert, `dist2`). Adopting deliberately changes City behavior; regression testing then has two tracks (identical vs adopted). Risk R2 (High).
- **Johnny Five recommendation:** (a) Adopt, with the explicit per-fix list and Aaron's phone as verdict; freezing is legitimate if Aaron prefers v1.0 preserved exactly.
- **Orin:** Direction accepted (reviewed draft `15c8d09`, updated `27faa05`); adoption per-item, validated — "Do not automatically assume every improvement belongs in City. Validate each behavior change."
- **Impact:** (a) One engine behaving one way; City gets fairer gunfire + perf; each adopted fix needs its named manual check (review matrix Verification column). (b) Engine carries two behavior paths or City stays a separate build; drift the unification exists to eliminate persists.
- **Aaron's ruling (2026-12-10, his words):** "It's going to be the same for every single zone. So one, two, and three is going to have the same functionality and same play as every single one of them." (Zones 1–4.) **Decision 4 = (a) Adopt** Residential improvements into the shared core during migration so City (and Zones 3–4) get them; City does **not** stay frozen. Conditions: per-fix validation on Aaron's phone before acceptance; locked gameplay values preserved; originals/backups untouched; adoption during migration phases, not a standalone City edit now. Shared functionality = gameplay systems, controls, combat, mutations, HUD capabilities, core behaviors identical every zone; zone configuration = intentional per-map differences (population distribution, panic radii, vehicle distances, lighting, world dimensions), ruled under Decision 6 — no contradiction.

### Decision 5 — Module format, build environment, publishing target
- **Options:** (a) Plain JS modules, no build step · (b) ES modules with bundler · (c) TypeScript conversion. Build host: Studio / Replit / local. Publish: one unified URL vs per-zone URLs.
- **Evidence:** Review §2/§4/§9: game is plain JS inside `index.html` in both zones; Studio scaffold is TS/Vite. Changing language + architecture simultaneously doubles regression surface. Publish target affects campaign save design (single origin vs cross-origin flag). Paid usage concentrates in Phases 3–4 wherever built.
- **Johnny Five recommendation:** (a) Plain JS modules, no build step; build where Aaron already pays; publish target decided at Phase 5 (campaign), not now.
- **Orin:** Module boundaries need dependency rules + concrete interfaces (Part B, criterion 1); no stated format preference.
- **Impact:** (a) Least new machinery, easiest rollback, runs anywhere. (b)/(c) Cleaner long-term tooling at real migration cost and risk; revisit after Phase 6 if desired.
- **Aaron's ruling (2026-12-10):** "Go ahead with the decisions of one, three, five, and six" — accepting Johnny Five's recommendation. **(a) Plain JavaScript modules, no build step**; build where Aaron already pays; publish target decided at Phase 5 (campaign), not now.

### Decision 6 — Panic radii + vehicle pull-over distances: per-zone or unified
- **Options:** (a) Per-zone configuration, current values preserved · (b) Unified single values
- **Evidence:** Review §3 #29 (`infectHuman`: panic 240/3.5s City vs 320/4.0s Residential), #55 (outbreak panic 460 vs 480), #64 (zombie panic 190/3 vs 260/3.5), #28 (`infectDriver`: pull-over 28 vs 16). All class A — config-shaped, possibly intentional zone character, possibly drift; intent not documented.
- **Johnny Five recommendation:** (a) Per-zone config — downtown and suburbs should feel different; config makes it deliberate, values tunable later without code change.
- **Orin:** Listed as "preserve different zone panic radii and vehicle pull-over distances?"; no stated preference.
- **Impact:** (a) Both current feels preserved exactly; four config values documented. (b) One zone's feel changes for no proven benefit; needs phone validation of flee behavior.
- **Aaron's ruling (2026-12-10):** "Go ahead with the decisions of one, three, five, and six" — accepting Johnny Five's recommendation. **(a) Per-zone configuration, current values preserved** — panic radii and vehicle pull-over distances are zone configuration, not functionality, consistent with the uniform-functionality principle.

### Decision 7 — Authorize Phase 2
- **Options:** (a) Hold until Part B criteria all met, then Aaron's explicit go · (b) Authorize now
- **Evidence:** Review §6: Phase 2 = engine foundation + mock zone in a separate project/branch; originals untouched; rollback = delete branch. Orin: "I do not recommend authorizing Phase 2 implementation just yet. First, settle the product decisions and tighten the technical acceptance criteria."
- **Johnny Five recommendation:** (a) Hold — criteria first. Aaron already held Phase 2 on 2026-12-10.
- **Orin:** Against authorizing yet (above).
- **Impact:** (a) Phase 2 starts with interfaces, registry design, baselines, and decisions settled. (b) Starts against both reviewers' advice; rework risk lands in the highest-risk area (state/lifecycle).
- **Aaron's decision:** **HELD** (2026-12-10) — Phase 2 explicitly **not authorized** until Part B criteria are met and Aaron gives an explicit go-ahead.

---

## Part B — Phase 2 authorization criteria

**All** criteria must be met, with evidence named, before Aaron is asked for the Phase 2 go-ahead. Checking a box requires the evidence artifact to exist and be readable by Aaron and Orin (repo doc or attached file) — assertion alone does not count.

### Decisions and scope
- [ ] **B1. Decisions 1–6 ruled by Aaron** on this sheet (Decision 7 is the authorization itself). *Evidence: completed Part A.*
- [ ] **B2. Phase 2 scope written and bounded** per Part C, including explicit non-goals. *Evidence: Part C signed off.*

### Orin's tightening points
- [ ] **B3. Module boundaries with dependency rules + concrete interfaces.** The 6–8 modules (review §4) each have: responsibility, allowed imports (layering: engine → systems → zone; zones never import systems), and the concrete interface surface (functions/ctx services exposed). Zone interface contract (`id/config/build/update/cleanup`) specified with config schema + validation rules (population sums to 150, spawns in bounds, locked values not overridable). *Evidence: interface spec doc.*
- [ ] **B4. Resource registry design distinguishing shared vs disposable.** Written design: engine-owned shared resources (renderer, audio ctx/ambient bed, asset/material caches, listeners) vs zone-disposable resources (meshes, geometries, materials, textures, entity attachments); registration API; disposal order; entity-attachment registration generalizing `removeMesh`. *Evidence: registry design section in interface spec.*
- [ ] **B5. State-extraction pattern + rollback checkpoints.** Repeatable mechanical pattern for globals → `ctx.state`, system by system, no behavior change per step; named rollback checkpoint after each system (branch/commit), each independently revertible; Phase 2.5 spike (collision system) defined with its exit measure. *Evidence: migration pattern doc.*
- [ ] **B6. Per-improvement validation plan.** If Decision 4 = adopt: the explicit B-fix adoption list (from the 37 class-B items), each with its named manual/automated check (review matrix Verification column) and Aaron-phone gate; per-fix config revert switches during Phase 3. If Decision 4 = freeze: written statement of how dual behavior is contained. *Evidence: adoption list doc.*
- [ ] **B7. Performance baseline measurement procedure (prerequisite, not a system).** Baselines are a prerequisite gate, not an improvement system: recorded **before** any adoption so improvement is proven, not assumed. Controlled procedure: same phone, same browser, same zone, same population, same conditions (calm / outbreak / Severe) before and after; report **average FPS + worst-case frame time**, plus draw calls, geometry/texture counts (`renderer.info`), JS heap after load and after 10 min, and zone load time, for both original zones. Memory/resource cleanup is proven via the B11 10-cycle lifecycle test: geometry, textures, scene objects, listeners, and audio all return to baseline. Method + capture procedure written so Phase 3/4/6 numbers are comparable. *Evidence: baseline plan; baseline numbers recorded before Phase 3.*
- [ ] **B8. Campaign/zone-state separation design.** Campaign module owns progression/save (completed zones, campaign-complete flag, current zone; versioned localStorage schema, validate-on-load); zone runtime state created fresh per run and discarded on unload; Biomass refresh rule; zone-select hidden until campaign complete; loader state machine (idle/loading/running/unloading) preventing duplicate init; failed-load recovery to menu with campaign intact. *Evidence: campaign design section.*

### Orin's clarifications
- [ ] **B9. Matrix source-location addendum.** The 66-function reconciliation matrix re-issued or addended with exact source locations (file + line ranges in each backup) for every diverged function, every `update` occurrence accounted for individually (3 per file: two rig helpers + top-level `update(dt)`). *Evidence: addendum doc; spot-checkable against backups.*
- [ ] **B10. Player radius as own approval item.** Satisfied by Decision 3 ruled separately — not bundled into `newGame` config. *Evidence: Part A, Decision 3.*
- [ ] **B11. Lifecycle proof test defined.** Written test definition, to be executed as Phase 2 acceptance: **10 consecutive zone load→unload cycles** (mock zone A → mock zone B alternating, minimum), after which **all** of the following return to pre-load baseline: DOM/touch/key listener count, `renderer.info` geometries and textures, scene child count, audio nodes/ambient beds (exactly one), entity attachment count; plus forced build-error returns to menu with counts at baseline; plus input verified working after final reload. Pass/fail is numeric, not visual. *Evidence: test definition in Phase 2 plan; results recorded at Phase 2 exit.*

### Safety rails
- [ ] **B12. Originals protection confirmed.** Work happens in a separate branch/project; `backups/` never edited; published City v1.0 and Zone 2 draft untouched by Phase 2; rollback = delete branch. *Evidence: branch/project named in Phase 2 plan.*
- [ ] **B13. Locked-values guard.** Assertion script defined (population 150/150, Biomass cap 100, costs 20/40/50/60, threat 10/20/30/40, gun damage 3/4/5/6, police interval 0.50s, INFECT_RANGE 72) to run against built output every phase. *Evidence: script or spec in Phase 2 plan.*
- [ ] **B14. Orin review of B3–B11 artifacts** completed, disagreements documented with evidence per the directive; unresolved items listed for Aaron. *Evidence: Orin's written review.*

---

## Part C — Phase 2 scope boundaries

**Phase 2 is:** engine foundation in a separate branch/project — boot, renderer/scene/camera, game loop, input (listeners registered once, engine-owned), HUD shell, audio service, perf profile, resource registry, zone loader — plus an empty mock zone and a second trivial zone proving load/unload/reload, demo-mode stub, and the B11 lifecycle proof. Exit: B11 passes numerically, zero console errors, locked-values guard green, Aaron + Orin accept the exit report.

**Phase 2 is not (explicit non-goals):**
- No City or Residential code extraction or integration (Phases 3–4).
- No campaign system implementation (Phase 5) — design only (B8).
- No gameplay, balance, or locked-value changes of any kind.
- No Three.js upgrade (pinned 0.158.0 through Phase 6), no TypeScript conversion, no new build tooling beyond Decision 5.
- No Military/Bio Corporation content (config stubs at most, and only if free).
- No publishing, deploying, or touching the live City / Zone 2 draft.
- No new paid resources without Aaron's separate approval.

**Acceptance tests for Phase 2 itself:** B11 lifecycle proof (10 cycles, baseline counts); input after reload; forced build-error recovery; syntax check all modules; locked-values guard; zero console errors on load; demo stub does not break transitions. Gameplay acceptance does not apply (no real zone) — Aaron's phone gate begins at Phase 3.

---

## ORIN recommendation — next steps (2026-12-11)

**Current disposition: architecture/documentation work only. Phase 2 implementation remains NOT AUTHORIZED.**

Following review of commit `f601bd8`, Orin recommends this sequence:

1. **Decision 2 phone-visibility test:** Keep the proposed no-beacon direction provisional until Aaron tests player visibility behind buildings on his phone. Record the zone, camera position, building occlusion cases, whether the YOU label/ring remain visible, and pass/fail observations. Do not mark Decision 2 or B1 complete until the test passes and Aaron confirms the ruling.
2. **Complete the Phase 2 evidence package:** Johnny Five prepares the outstanding written artifacts required by B3–B9 and B11–B13, including module/interface boundaries, resource ownership and disposal, state-extraction and rollback pattern, per-fix adoption/validation list, controlled performance baseline procedure, campaign/zone-state separation, exact source-location addendum, lifecycle test definition, protected branch/project plan, and locked-values guard.
3. **Independent architecture review:** Orin reviews the B3–B11 artifacts and records gaps, contradictions, and required corrections before the package is presented for Aaron's decision.
4. **Keep the implementation gate closed:** Do not begin Phase 2 implementation, extract or integrate either live zone, modify backups, alter locked gameplay values, publish/deploy, or incur new paid usage unless Aaron separately authorizes it.
5. **Final authorization:** Only after every Part B criterion has supporting evidence, review findings are resolved or explicitly presented to Aaron, and Aaron gives a separate explicit go-ahead may Phase 2 begin.

This recommendation does not check off any Part B criterion, approve the beacon decision, or grant implementation authority. Existing Part A rulings remain as recorded; Decision 2 remains provisional pending the phone test, and Decision 7 remains HELD.


---

## Sign-off

Agreement with this sheet's decisions (Part A as ruled) and criteria (Parts B–C). Phase 2 authorization remains Aaron's separate explicit go-ahead after all Part B criteria are met.

- **Aaron** (owner, final authority): ______________________  Date: __________
- **Orin** (architecture, engineering & QA): ______________________  Date: __________
- **Johnny Five** (lead implementation engineer): ______________________  Date: __________


## Supplemental ORIN technical safeguards

These safeguards clarify how the existing criteria should be demonstrated. They do not expand Phase 2 scope or authorize implementation.

- **Immutable source baseline:** Record the exact commit IDs and file hashes for both original zone backups before migration. Treat those files as read-only reference artifacts. Any proposed correction to an original must be a separately reviewed change, never an in-place migration edit.
- **Traceable extraction:** Every migrated function/system must have a source mapping (original file/function → destination module/function), an identified owner, and a validation result. Do not silently omit, duplicate, or replace behavior. Any intentional behavior change must be listed and approved.
- **Import and state discipline:** Enforce the agreed dependency direction. Zone modules consume the engine-provided context and must not import other zones or reach into engine internals. Per-run mutable state belongs to the fresh run state/context; shared caches and long-lived services must have explicit engine ownership and cleanup rules.
- **Failure containment:** A zone build or transition failure must leave the application in a known recoverable state. Test failures during partial construction and cleanup, not only successful load/unload cycles. Prevent duplicate starts, overlapping transitions, and stale callbacks from a prior zone.
- **Save-data compatibility:** Before campaign persistence is implemented, define a save schema version and behavior for missing, malformed, or older save data. Invalid saves must fail safely without corrupting progression or blocking a fresh campaign.
- **Asset provenance:** Track the source and license/usage rights for any newly introduced external asset, font, audio, or code dependency. Do not add assets or dependencies with unclear redistribution rights.
- **Evidence-based acceptance:** Each acceptance result should include commit/branch, device/browser, test steps, expected result, actual result, and any console/runtime errors. Performance comparisons must use the controlled same-device protocol in B7; do not claim an optimization from subjective impressions alone.
- **Performance targets remain explicit decisions:** Establish baseline measurements first. If a minimum FPS, maximum frame time, memory ceiling, or load-time target is needed, present proposed thresholds to Aaron for approval rather than inventing or silently adopting them.
- **No hidden release path:** Keep development, test, and published builds clearly separated. No deployment, publishing, public exposure, or change to the current live City build without Aaron's explicit release approval.

