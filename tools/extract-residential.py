# [JOHNNY FIVE] Reproducible Residential extraction.
# Reads the exact Studio Zone 2 v1.7 export (Dec 13, 2026 8:14:55 PM
# snapshot, downloaded read-only 2026-12-16) and regenerates
# zones/residential.js: verbatim CSS + body markup + runtime script,
# wrapped in an engine adapter following the proven City pattern.
# The export itself is never modified. Usage:
#   python3 tools/extract-residential.py [path-to-export/index.html]
import hashlib
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (
    pathlib.Path.home()
    / "workspace/proactivity/zone2-export-20261216/index.html"
)
html = src.read_text(encoding="utf-8")
sha = hashlib.sha256(src.read_bytes()).hexdigest()
# Exact-source gate: only the Dec 13 v1.7 export may be integrated.
# The Dec 10 repo backup (93e393cf...) predates playground kids and
# must fail here rather than be silently integrated as current.
assert sha == "6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a", \
    "source is not the exact Dec 13 Zone 2 v1.7 export: " + sha
assert "<title>Patient Zero: Biohazard — Zone 2 Residential</title>" in html

css = re.search(r"<style>\n(.*?)\n</style>", html, re.S).group(1)
body = re.search(r"<body>\n(.*?)\n<script src=", html, re.S).group(1)
runtime = html.split("<script>\n", 1)[1].rsplit("\n</script>", 1)[0]

# Shadow-DOM scoping: only the two global selectors are retargeted to :host.
css = css.replace("  :root{", "  :host{", 1)
css = css.replace(
    "  html,body{margin:0;height:100%;overflow:hidden;",
    "  :host{display:block;position:fixed;inset:0;margin:0;height:100%;overflow:hidden;",
    1,
)
assert ":host{" in css and "html,body{" not in css

for marker in [
    "var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };",
    "var BIO_MAX = 100;",
    "var INFECT_RANGE = 72;",
    "var ZONE_POP = 150;",
    "var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;",
    "h.shotCd = 0.50;",
    "spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');",
    "var bDmg = h.kind === 'mil' ? 5 : 4;",
    "jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6,",
    "player: { x: startX, y: startY, r: 11,",
    "var EDGE_BOUND = 28;",
    "S.policeWarnT = 2.6;",
    "function hasBuildingLOS(",
    "function buildNeighborhoodBoundary()",
    "function updatePlaygroundKids(",
    "function assignPlaygroundKid(",
    "makeLabelSprite('BRUTE'",
    "makeLabelSprite('RUNNER'",
    "PATIENT ZERO — Approved Turnaround Model",
    "initThree();",
    "newGame(true); // live attract/demo mode behind the start card",
    "requestAnimationFrame(frame);",
]:
    assert marker in runtime, marker

def _fn_hash(text, name):
    i = text.index("function " + name + "(")
    b = text.index("{", i); depth = 0
    for j in range(b, len(text)):
        if text[j] == "{": depth += 1
        elif text[j] == "}":
            depth -= 1
            if depth == 0:
                return hashlib.sha256(text[i:j + 1].encode()).hexdigest()
    raise AssertionError(name + " brace match failed")

# Exact character Aaron chose (same hashes City transplant asserted).
assert _fn_hash(runtime, "makeNeutralCharcoalSuitMat") == \
    "328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392"
assert _fn_hash(runtime, "getPatientZeroAssets") == \
    "17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd"
assert _fn_hash(runtime, "makePatientZeroMesh") == \
    "4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323"
assert _fn_hash(runtime, "buildPlayerVisual") == \
    "b1288ae2492ab4fc95c57dbce376fddef5d908f9205056e8a851efcc2b6b090a"

# [JOHNNY FIVE] Aaron composition edit (spec recorded 2026-12-16 in
# docs/CITY_DRIVERS_20_2026-12-16.md, applied at integration 2026-12-17):
# 20 drivers = 16 civilian + 1 mail + 1 garbage + 2 patrol; 130 on foot
# = 10 police + 120 civilians (kids included); police total 12; total 150.
# Named groups untouched; scattered remainder drops 41 -> 36 automatically.
def _rep(old, new, count=1):
    global runtime
    assert runtime.count(old) == count, "anchor count " + str(runtime.count(old)) + ": " + old[:90]
    runtime = runtime.replace(old, new, count)

_rep("var remainingCivs = ZONE_POP - (S.humans.length + 15);",
     "var remainingCivs = ZONE_POP - (S.humans.length + 20); /* 20 drivers, Aaron 2026-12-16 */")
_rep("/* 12. Remaining scattered neighborhood civilians (41: ~25% kids, ~75% adults) to hit exact ZONE_POP = 150.",
     "/* 12. Remaining scattered neighborhood civilians (36: ~25% kids, ~75% adults) to hit exact ZONE_POP = 150.")
_rep("var trafficKinds = ['car', 'pickup', 'van', 'car', 'mailtruck', 'car', 'van', 'pickup', 'car', 'garbagetruck', 'car', 'pickup', 'van', 'squad', 'squad'];",
     "var trafficKinds = ['car', 'pickup', 'van', 'car', 'mailtruck', 'car', 'van', 'pickup', 'car', 'garbagetruck', 'car', 'pickup', 'van', 'squad', 'squad', 'car', 'pickup', 'car', 'van', 'car']; /* 20 drivers: 16 civilian + mail + garbage + 2 patrol, Aaron 2026-12-16 */")
# [JOHNNY FIVE] Aaron Dec 17: SCHOOL marquee sign sat on/over the
# sidewalk edge at (1365,1285); move it inward onto school grounds
# behind the bike racks (1075,1140/1195) on the grass north of the east plaza,
# centered on the grass strip (x1020-1215, y942-1082) at its center (1118,1012) per Aaron Dec 17.
_rep("var msX = to3X(1365), msZ = to3Z(1285);",
     "var msX = to3X(1118), msZ = to3Z(1012); /* centered on grass strip behind bike racks (grass x1020-1215 y942-1082, center 1118,1012), Aaron 2026-12-17 */")
_rep("addStaticPropBox(1365 - 29, 1285 - 7, 58, 14);",
     "addStaticPropBox(1118 - 29, 1012 - 7, 58, 14);")
assert "S.humans.length + 15" not in runtime
assert runtime.count("'squad'") >= 2 and "'mailtruck'" in runtime and "'garbagetruck'" in runtime

adapter_head = """// [JOHNNY FIVE] Patient Zero — Zone 2 Residential engine adapter (real extraction).
// Source: Studio Zone 2 v1.7 export snapshot "Dec 13, 2026 8:14:55 PM",
// downloaded read-only 2026-12-16 (exact-character transplant, d95fb95),
// index.html 642,458 bytes / 13,627 lines, sha256 __SHA__
// Regenerate with: python3 tools/extract-residential.py <export index.html>
// Provenance: repo backups/zone2-residential is the older Dec 10 export
// (583,856 bytes, sha256 93e393cf...) and predates the Dec 13 playground-
// kids trial; it is preserved untouched and is NOT this source. The Dec 13
// export is hash-asserted in the generator, so a stale source fails.
// What this is: the verbatim Residential CSS, HUD/menu markup and runtime
// script below (sunset neighborhood, houses, school, alleys, playground
// kids, mail/garbage/patrol traffic, exact character Aaron chose), mounted
// in a shadow root and driven by the accepted engine, following the proven
// City adapter pattern ([ORIN] a804ce1 single engine renderer/scene/camera
// injected through the THREE proxy; facade domElement is a placeholder so
// the engine canvas is never moved into the shadow DOM; teardown disposes
// Residential GPU objects, removes its scene children, restores baseline,
// and never disposes/force-loses/removes the engine renderer/canvas).
// Aaron composition edit (2026-12-16 spec, applied at integration
// 2026-12-17): drivers 15 -> 20 (16 civilian + mail + garbage + 2 patrol),
// foot civilians 125 -> 120 (scattered remainder 41 -> 36, named groups
// and kids untouched), police total 12 (10 foot + 2 patrol), total 150.
// Locked values asserted against ctx.locked at build; NO locked config
// override. Backup literal cost key is `brutal: 60` (= Brute 60).
// Honest limit: Residential HUD/input/gameplay systems still live inside
// the adapter — that is the real game, not a mock — shared-module
// extraction is later work, and phone performance/feel (WP36; WP56
// cleared by inference only) is NOT verified by this file.
(function (root) {
  'use strict';
  var RESIDENTIAL_CSS = __CSS__;
  var RESIDENTIAL_HTML = __HTML__;

  // ---- Verbatim Residential runtime (only the env bindings above it are new) ----
  function residentialRuntime(env) {
    var window = env.window, document = env.document, THREE = env.THREE;
    var requestAnimationFrame = env.requestAnimationFrame;
    var cancelAnimationFrame = env.cancelAnimationFrame;
    var setTimeout = env.setTimeout, setInterval = env.setInterval;
    var clearTimeout = env.clearTimeout, clearInterval = env.clearInterval;
    var performance = env.performance;
"""

adapter_tail = """
    // [JOHNNY FIVE] Extraction epilogue (new): read-only diagnostics so the
    // adapter/tests can prove the real Residential booted with locked values on
    // the engine-owned renderer/scene/camera, plus narrow test hooks used
    // only by Chromium automation to set up scenarios (teleport/grant/hp).
    // The hooks change no gameplay values; the mechanics under test still
    // run through the verbatim button handlers (doInfect/tryMutate/
    // doGrenade/gameOver/btnRestart).
    return {
      diagnostics: function () {
        var kinds = {}, zombieClasses = {};
        if (S) S.humans.forEach(function (h) { kinds[h.kind] = (kinds[h.kind] || 0) + 1; });
        if (S) S.zombies.forEach(function (z) { zombieClasses[z.cls] = (zombieClasses[z.cls] || 0) + 1; });
        return {
          totalHumans: totalHumans(),
          onFoot: S ? S.humans.length : 0,
          kinds: kinds,
          drivers: S ? S.traffic.filter(function (c) { return !c.driverGone; }).length : 0,
          traffic: S ? S.traffic.length : 0,
          trafficKinds: S ? S.traffic.reduce(function (m, c) { m[c.kind] = (m[c.kind] || 0) + 1; return m; }, {}) : {},
          trafficPositions: S ? S.traffic.map(function (c) {
            return { kind: c.kind, dir: c.dir, roadIdx: c.roadIdx,
              pos: Math.round(c.pos), x: Math.round(c.x), y: Math.round(c.y),
              driverGone: !!c.driverGone, state: c.state };
          }) : [],
          minTrafficCenterGap: S && S.traffic.length > 1 ? Math.round(Math.min.apply(null,
            S.traffic.flatMap(function (a, i) {
              return S.traffic.slice(i + 1).map(function (b) { return dist(a, b); });
            }))) : null,
          infected: S ? S.infected : null,
          threat: S ? S.threat : null,
          demo: S ? !!S.demo : null,
          running: S ? !!S.running : null,
          over: S ? !!S.over : null,
          paused: S ? !!S.paused : null,
          outbreakStarted: S ? !!S.outbreakStarted : null,
          biomass: S ? S.biomass : null,
          bioEarned: S ? S.bioEarned : null,
          zombies: S ? S.zombies.length : 0,
          zombieClasses: zombieClasses,
          playerHp: S ? S.player.hp : null,
          playerCharacter: S && S.player.mesh ? (S.player.mesh.userData.character || ((S.player.mesh.userData.veinMat && S.player.mesh.userData.backNeckVeinMat) ? 'zone2-exact-v1.7' : null)) : null,
          playerHasBeacon: S ? !!S.player.beacon : null,
          playerMeshParts: S && S.player.mesh ? (function () {
            var n = 0; S.player.mesh.traverse(function () { n++; }); return n;
          })() : null,
          playerRadius: S ? S.player.r : null,
          policeWarnT: S ? (S.policeWarnT || 0) : null,
          dmgDirT: S ? (S.dmgDirT || 0) : null,
          ringMissT: S ? (S.player.ringMissT || 0) : null,
          boundaryBuilt: typeof buildNeighborhoodBoundary === 'function',
          kids: S ? S.humans.filter(function (h) { return !!h.isKid; }).length : 0,
          playgroundKids: S ? S.humans.filter(function (h) { return !!h.pgSlot; }).length : 0,
          playgroundSlots: S ? S.humans.filter(function (h) { return !!h.pgSlot; }).map(function (h) { return h.pgSlot; }).sort() : [],
          policeTotal: S ? (kinds.police || 0) + S.traffic.filter(function (c) { return c.kind === 'squad' && !c.driverGone; }).length : 0,
          mutateHighlights: S ? S.zombies.filter(function (z) { return !!z.mutateHighlightRing; }).length : 0,
          trafficBlockedMax: S ? S.traffic.reduce(function (m, c) { return Math.max(m, c.blockedT || 0); }, 0) : 0,
          grenades: S ? S.grenades.length : 0,
          gasClouds: S ? S.gasClouds.length : 0,
          shots: S ? S.shots.length : 0,
          humanShots: S ? S.humanShots : 0,
          humanHits: S ? S.humanHits : 0,
          sceneChildren: scene && scene.children ? scene.children.length : null,
          costs: { infector: COSTS.infector, runner: COSTS.runner, brutal: COSTS.brutal, mutator: COSTS.mutator },
          biomassCap: BIO_MAX,
          infectRange: INFECT_RANGE,
          hasRenderer: !!renderer, hasScene: !!scene, hasCamera: !!camera,
          _renderer: renderer, _scene: scene, _camera: camera
        };
      },
      testHooks: {
        teleportPlayerToNearest: function (kind) {
          if (!S) return null;
          var pool = kind === 'zombie' ? S.zombies
            : S.humans.filter(function (h) { return !kind || kind === 'human' || h.kind === kind; });
          var best = null, bd = 1e18;
          pool.forEach(function (e) {
            var d = dist(S.player, e);
            if (d < bd) { bd = d; best = e; }
          });
          if (!best) return null;
          S.player.x = best.x + 30; S.player.y = best.y;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind || best.cls, distanceBefore: Math.round(bd) };
        },
        grantBiomass: function (n) {
          if (!S) return null;
          S.biomass = Math.min(BIO_MAX, S.biomass + n);
          refreshMutationButtons(); updateHUD();
          return S.biomass;
        },
        setPlayerDir: function (dir) {
          if (!S) return null;
          S.player.dir = dir;
          return S.player.dir;
        },
        teleportPlayerNearTraffic: function () {
          if (!S || !S.traffic.length) return null;
          var best = null, bd = 1e18;
          S.traffic.forEach(function (c) {
            var d = dist(S.player, c);
            if (d < bd) { bd = d; best = c; }
          });
          S.player.x = best.x + 70; S.player.y = best.y + 55;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind, x: Math.round(best.x), y: Math.round(best.y),
            traffic: S.traffic.length };
        },
        teleportPlayerToEmptySpot: function () {
          if (!S) return null;
          var best = null, bestD = -1;
          for (var gx = 240; gx < WORLD.w - 200; gx += 160) {
            for (var gy = 240; gy < WORLD.h - 200; gy += 160) {
              var md = 1e18;
              S.humans.forEach(function (h) {
                var d = Math.hypot(h.x - gx, h.y - gy); if (d < md) md = d;
              });
              S.traffic.forEach(function (c) {
                if (!c.driverGone) {
                  var d = Math.hypot(c.x - gx, c.y - gy); if (d < md) md = d;
                }
              });
              if (md > bestD) { bestD = md; best = { x: gx, y: gy }; }
            }
          }
          S.player.x = best.x; S.player.y = best.y;
          return { x: best.x, y: best.y, nearestHumanOrDriver: Math.round(bestD) };
        },
        teleportPlayerTo: function (x, y) {
          if (!S) return null;
          S.player.x = x; S.player.y = y;
          return { x: S.player.x, y: S.player.y };
        },
        hurtPlayerFrom: function (x, y, dmg) {
          if (!S) return null;
          hurtPlayer(dmg || 3, x, y);
          return { hp: S.player.hp, dmgDirT: S.dmgDirT };
        },
        losProbe: function () {
          var b = buildings.filter(function (bb) { return bb.x > 100 && bb.y > 100 && bb.x + bb.w < WORLD.w - 100 && bb.y + bb.h < WORLD.h - 100; })[0];
          if (!b) return null;
          var cy = b.y + b.h / 2;
          return {
            building: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) },
            throughBuilding: hasBuildingLOS(b.x - 60, cy, b.x + b.w + 60, cy),
            openRoad: hasBuildingLOS(180, 180, 620, 180),
            shotThroughBuilding: (function () {
              var before = S.shots.length, hpBefore = S.player.hp;
              S.player.x = b.x + b.w + 40; S.player.y = cy;
              spawnShot(b.x - 60, cy, 0, 3, 'human', false, 'police');
              return { shotsBefore: before, hpBefore: hpBefore };
            })()
          };
        },
        setPlayerHp: function (hp) {
          if (!S) return null;
          S.player.hp = hp;
          return S.player.hp;
        }
      }
    };
  }
  // ---- End verbatim Residential runtime ----

  function assertLocked(ctx, diag) {
    var L = ctx.locked;
    if (!L) throw new Error('Residential zone requires ctx.locked from the engine');
    var checks = [
      ['population', L.population, 150], ['biomassCap', L.biomassCap, diag.biomassCap],
      ['costs.infector', L.costs.infector, diag.costs.infector],
      ['costs.runner', L.costs.runner, diag.costs.runner],
      ['costs.mutator', L.costs.mutator, diag.costs.mutator],
      ['costs.brute/brutal', L.costs.brute, diag.costs.brutal],
      ['infectRange', L.infectRange, diag.infectRange],
      ['totalHumans', L.population, diag.totalHumans]
    ];
    for (var i = 0; i < checks.length; i++) {
      if (checks[i][1] !== checks[i][2])
        throw new Error('Residential locked-value mismatch ' + checks[i][0] +
          ': engine=' + checks[i][1] + ' residential=' + checks[i][2]);
    }
    if (JSON.stringify(L.threat) !== '[10,20,30,40]')
      throw new Error('Residential locked-value mismatch threat: ' + JSON.stringify(L.threat));
  }

  function createResidentialZone(deps) {
    deps = deps || {};
    var active = null;

    function teardown(state) {
      if (!state || state.disposed) return;
      state.disposed = true;
      state.pendingFrame = null;
      state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      state.timers.clear();
      state.listeners.forEach(function (l) {
        try { state.win.removeEventListener(l.type, l.fn, l.opts); } catch (_) {}
      });
      state.listeners = [];
      // Engine-owned AudioContext (shell item 49): suspend, never close —
      // it outlives the zone and the shell closes it at shutdown. Closing
      // a context with scheduled Residential nodes produced InvalidStateError
      // page errors in Chromium; suspend stops the ambient bed cleanly
      // and Residential resumes it on next start.
      if (state.engineAudioContext && state.engineAudioContext.suspend &&
          state.engineAudioContext.state === 'running') {
        try {
          var sp = state.engineAudioContext.suspend();
          if (sp && sp.catch) sp.catch(function () {});
        } catch (_) {}
      }
      state.audioContexts.forEach(function (ac) {
        try {
          if (ac.close && ac.state !== 'closed') {
            var p = ac.close();
            if (p && p.catch) p.catch(function () {});
          }
        } catch (_) {}
      });
      state.audioContexts = [];
      // Engine-owned scene: dispose + remove only the children Residential added
      // (baseline children, if any, are left untouched), then restore the
      // scene background/fog snapshot. The engine renderer/canvas are
      // NEVER disposed, force-lost or removed here — they outlive the zone.
      if (state.engineScene) {
        var scene = state.engineScene;
        var baseline = state.baselineChildren || [];
        var residentialChildren = (scene.children || []).filter(function (c) {
          return baseline.indexOf(c) === -1;
        });
        residentialChildren.forEach(function (child) {
          if (child.traverse) child.traverse(function (obj) {
            if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
            var mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
            mats.forEach(function (m) {
              if (m.map && m.map.dispose) m.map.dispose();
              if (m.dispose) m.dispose();
            });
          });
          else {
            if (child.geometry && child.geometry.dispose) child.geometry.dispose();
            if (child.material && child.material.dispose) child.material.dispose();
          }
          scene.remove(child);
        });
        if (state.snapshot) {
          scene.background = state.snapshot.background;
          scene.fog = state.snapshot.fog;
        }
      }
      if (state.gpuResources) {
        state.gpuResources.forEach(function (res) {
          try { if (res.dispose) res.dispose(); } catch (_) {}
        });
        state.gpuResources.clear();
      }
      if (state.placeholder && state.placeholder.remove) state.placeholder.remove();
      state.placeholder = null; state.facade = null;
      // Restore engine camera + renderer settings Residential changed in initThree
      // (fov/near/far, pixel ratio, tone mapping, shadow map) to baseline.
      if (state.snapshot && state.engineCamera) {
        var cam = state.engineCamera, cs = state.snapshot.camera;
        cam.fov = cs.fov; cam.aspect = cs.aspect; cam.near = cs.near; cam.far = cs.far;
        if (cs.position && cam.position) {
          cam.position.x = cs.position.x; cam.position.y = cs.position.y; cam.position.z = cs.position.z;
        }
        if (cs.quaternion && cam.quaternion) {
          cam.quaternion.x = cs.quaternion.x; cam.quaternion.y = cs.quaternion.y;
          cam.quaternion.z = cs.quaternion.z; cam.quaternion.w = cs.quaternion.w;
        }
        if (cam.updateProjectionMatrix) cam.updateProjectionMatrix();
      }
      if (state.snapshot && state.engineRenderer) {
        var r = state.engineRenderer, rs = state.snapshot.renderer;
        if (rs.pixelRatio !== null && r.setPixelRatio) r.setPixelRatio(rs.pixelRatio);
        r.toneMapping = rs.toneMapping;
        r.toneMappingExposure = rs.toneMappingExposure;
        r.outputColorSpace = rs.outputColorSpace;
        if (rs.shadowMap && r.shadowMap) {
          r.shadowMap.enabled = rs.shadowMap.enabled;
          r.shadowMap.type = rs.shadowMap.type;
          r.shadowMap.autoUpdate = rs.shadowMap.autoUpdate;
          r.shadowMap.needsUpdate = true;
        }
      }
      if (state.shadow) state.shadow.innerHTML = '';
      if (state.host) { state.host.innerHTML = ''; if (state.host.remove) state.host.remove(); }
      if (active === state) active = null;
    }

    var definition = {
      id: 'residential',
      // [ORIN a804ce1] Residential uses the engine-owned renderer/scene/camera;
      // it renders through them inside its own frame (drivesRender) and
      // hides the shell diagnostic UI while active (hidesShellUi).
      ownsRenderer: false,
      drivesRender: true,
      hidesShellUi: true,
      // Presentation only — no locked keys (engine rejects overrides).
      config: { presentation: 'residential', district: 'zone-2' },
      build: function (ctx) {
        if (active && !active.disposed) throw new Error('Residential zone already active');
        var doc = deps.document || ctx.document || (root && root.document);
        var win = deps.window || ctx.window || root;
        var THREE = deps.THREE || ctx.THREE || (root && root.THREE);
        if (!doc || !win || !THREE || typeof doc.createElement !== 'function')
          throw new Error('Residential zone requires a browser document/window/THREE; refusing to fake a load');
        var engineRenderer = deps.renderer || ctx.renderer || null;
        var engineScene = deps.scene || ctx.scene || null;
        var engineCamera = deps.camera || ctx.camera || null;
        if (!engineRenderer || !engineScene || !engineCamera)
          throw new Error('Residential zone requires engine-owned renderer/scene/camera via ctx; ' +
            'refusing to create a second WebGL context');

        var mount = deps.mount || ctx.mount || null;
        var host;
        if (mount) {
          host = doc.createElement('div');
          host.className = 'residential-zone-host';
          mount.appendChild(host);
        } else {
          host = doc.createElement('div');
          host.className = 'residential-zone-host';
          doc.body.appendChild(host);
        }
        // The engine canvas shows through the shadow host: Residential CSS paints
        // :host opaque (it used to own the canvas), so force transparency.
        if (host.style) host.style.background = 'transparent';
        var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
        shadow.innerHTML = '<style>' + RESIDENTIAL_CSS + '</style>' + RESIDENTIAL_HTML;

        var state = {
          disposed: false, host: host, shadow: shadow, win: win, runtime: null,
          listeners: [], timers: new Set(), audioContexts: [],
          engineRenderer: engineRenderer, engineScene: engineScene,
          engineCamera: engineCamera, facade: null, placeholder: null,
          rendererCreations: 0, sceneCreations: 0, cameraCreations: 0,
          baselineChildren: (engineScene.children || []).slice(),
          gpuResources: new Set(),
          engineAudioContext: deps.audioContext ||
            (ctx.audio && ctx.audio.context ? ctx.audio.context() : null),
          snapshot: {
            background: engineScene.background,
            fog: engineScene.fog || null,
            camera: {
              fov: engineCamera.fov, aspect: engineCamera.aspect,
              near: engineCamera.near, far: engineCamera.far,
              position: engineCamera.position ? {
                x: engineCamera.position.x, y: engineCamera.position.y,
                z: engineCamera.position.z } : null,
              quaternion: engineCamera.quaternion ? {
                x: engineCamera.quaternion.x, y: engineCamera.quaternion.y,
                z: engineCamera.quaternion.z, w: engineCamera.quaternion.w } : null
            },
            renderer: {
              pixelRatio: engineRenderer.getPixelRatio ? engineRenderer.getPixelRatio() : null,
              toneMapping: engineRenderer.toneMapping,
              toneMappingExposure: engineRenderer.toneMappingExposure,
              outputColorSpace: engineRenderer.outputColorSpace,
              shadowMap: engineRenderer.shadowMap ? {
                enabled: engineRenderer.shadowMap.enabled,
                type: engineRenderer.shadowMap.type,
                autoUpdate: engineRenderer.shadowMap.autoUpdate } : null
            }
          },
          pendingFrame: null, ts: 0, frames: 0
        };
        active = state;
        // Register rollback BEFORE starting the runtime so a partial-build
        // failure still removes listeners/DOM/GPU resources.
        ctx.registerCleanup(function () { teardown(state); });
        ctx.registerResource(function () { teardown(state); }, 'residential runtime');

        var localWindowProps = {};
        var winProxy = new Proxy(win, {
          get: function (target, prop) {
            if (prop === 'addEventListener') return function (type, fn, opts) {
              state.listeners.push({ type: type, fn: fn, opts: opts });
              return target.addEventListener(type, fn, opts);
            };
            if (prop === 'removeEventListener') return function (type, fn, opts) {
              state.listeners = state.listeners.filter(function (l) {
                return !(l.type === type && l.fn === fn);
              });
              return target.removeEventListener(type, fn, opts);
            };
            if (prop === 'AudioContext' || prop === 'webkitAudioContext') {
              var RealAC = target[prop];
              if (!RealAC) return RealAC;
              return function () {
                if (state.engineAudioContext) return state.engineAudioContext;
                var ac = new RealAC();
                state.audioContexts.push(ac);
                return ac;
              };
            }
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return localWindowProps[prop];
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          },
          set: function (target, prop, value) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0) {
              localWindowProps[prop] = value; return true;
            }
            return Reflect.set(target, prop, value, target);
          },
          has: function (target, prop) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return prop in localWindowProps;
            return prop in target;
          }
        });
        var docProxy = new Proxy(doc, {
          get: function (target, prop) {
            if (prop === 'getElementById') return function (id) {
              if (shadow.getElementById) return shadow.getElementById(id);
              return shadow.querySelector ? shadow.querySelector('#' + id) : null;
            };
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          }
        });
        // [ORIN a804ce1] Single-context injection: Residential's verbatim
        // constructor calls receive the engine-owned objects. The renderer
        // facade delegates everything to the engine renderer except
        // domElement, which is a hidden placeholder — Residential appends it to
        // its #gl holder, and the real engine canvas must never be moved
        // into (or removed from) the shadow DOM.
        var THREEProxy = Object.create(THREE);
        // Track every Residential-created geometry/material/texture so teardown
        // disposes GPU resources even for meshes already removed from the
        // scene during gameplay (parts pool, cleared waves, husks).
        Object.keys(THREE).forEach(function (key) {
          if (!/(Geometry|Material|Texture)$/.test(key)) return;
          var Real = THREE[key];
          if (typeof Real !== 'function') return;
          THREEProxy[key] = function () {
            var inst = new (Function.prototype.bind.apply(
              Real, [null].concat([].slice.call(arguments))))();
            state.gpuResources.add(inst);
            return inst;
          };
        });
        THREEProxy.WebGLRenderer = function () {
          state.rendererCreations++;
          if (!state.facade) {
            state.placeholder = doc.createElement('div');
            state.placeholder.className = 'residential-engine-canvas-placeholder';
            if (state.placeholder.style) state.placeholder.style.display = 'none';
            state.facade = new Proxy(engineRenderer, {
              get: function (target, prop) {
                if (prop === 'domElement') return state.placeholder;
                var v = Reflect.get(target, prop, target);
                return typeof v === 'function' ? v.bind(target) : v;
              },
              set: function (target, prop, value) {
                return Reflect.set(target, prop, value, target);
              }
            });
          }
          return state.facade;
        };
        THREEProxy.Scene = function () {
          state.sceneCreations++;
          return engineScene;
        };
        THREEProxy.PerspectiveCamera = function (fov, aspect, near, far) {
          state.cameraCreations++;
          if (fov !== undefined) engineCamera.fov = fov;
          if (aspect !== undefined) engineCamera.aspect = aspect;
          if (near !== undefined) engineCamera.near = near;
          if (far !== undefined) engineCamera.far = far;
          if (engineCamera.updateProjectionMatrix) engineCamera.updateProjectionMatrix();
          return engineCamera;
        };

        var env = {
          window: winProxy, document: docProxy, THREE: THREEProxy,
          requestAnimationFrame: function (cb) { state.pendingFrame = cb; return 1; },
          cancelAnimationFrame: function () { state.pendingFrame = null; },
          setTimeout: function (fn, ms) {
            var t = setTimeout(function () { state.timers.delete(t); if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          setInterval: function (fn, ms) {
            var t = setInterval(function () { if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          clearTimeout: function (t) { state.timers.delete(t); clearTimeout(t); },
          clearInterval: function (t) { state.timers.delete(t); clearInterval(t); },
          performance: (win && win.performance) || (typeof performance !== 'undefined' ? performance : { now: function () { return Date.now(); } })
        };

        try {
          state.runtime = (deps.runtime || residentialRuntime)(env);
          var diag = state.runtime.diagnostics();
          assertLocked(ctx, diag);
          if (!diag.hasRenderer || !diag.hasScene || !diag.hasCamera)
            throw new Error('Residential runtime booted without renderer/scene/camera');
          if (diag._renderer !== state.facade || diag._scene !== engineScene ||
              diag._camera !== engineCamera)
            throw new Error('Residential runtime is not on the engine-owned renderer/scene/camera');
        } catch (e) {
          teardown(state);
          throw e;
        }
        ctx.residentialDiagnostics = function () { return definition.diagnostics(); };
      },
      update: function (dt) {
        if (!active || active.disposed) return;
        active.ts += Math.max(0, dt || 0.016) * 1000;
        var cb = active.pendingFrame;
        active.pendingFrame = null;
        if (cb) { active.frames++; cb(active.ts); }
      },
      cleanup: function () { if (active) teardown(active); },
      testHooks: function () {
        return active && active.runtime ? active.runtime.testHooks : null;
      },
      diagnostics: function () {
        if (!active || !active.runtime) return null;
        var d = active.runtime.diagnostics();
        d.rendererIsEngineFacade = d._renderer === active.facade;
        d.sceneIsEngine = d._scene === active.engineScene;
        d.cameraIsEngine = d._camera === active.engineCamera;
        delete d._renderer; delete d._scene; delete d._camera;
        d.frames = active.frames;
        d.listeners = active.listeners.length;
        d.timers = active.timers.size;
        d.audioContexts = active.audioContexts.length;
        d.usesEngineAudio = !!active.engineAudioContext;
        // Exactly one real renderer/context serves Residential: the engine's.
        d.renderers = 1;
        d.rendererCreations = active.rendererCreations;
        d.sceneCreations = active.sceneCreations;
        d.cameraCreations = active.cameraCreations;
        d.baselineSceneChildren = active.baselineChildren.length;
        d.gpuTracked = active.gpuResources ? active.gpuResources.size : 0;
        var info = active.engineRenderer && active.engineRenderer.info;
        if (info) {
          d.rendererGeometries = info.memory ? info.memory.geometries : null;
          d.rendererTextures = info.memory ? info.memory.textures : null;
          d.rendererDrawCalls = info.render ? info.render.calls : null;
          d.rendererTriangles = info.render ? info.render.triangles : null;
        }
        return d;
      }
    };
    return definition;
  }

  if (typeof module !== 'undefined' && module.exports)
    module.exports = { createResidentialZone: createResidentialZone };
  if (root) {
    root.ResidentialZoneFactory = createResidentialZone;
    if (root.THREE) root.ResidentialZone = createResidentialZone({ THREE: root.THREE, window: root, document: root.document });
  }
})(typeof window !== 'undefined' ? window : null);
"""

out = (
    adapter_head.replace("__SHA__", sha)
    .replace("__CSS__", json.dumps(css))
    .replace("__HTML__", json.dumps(body))
    + runtime
    + adapter_tail
)
dest = root / "zones" / "residential.js"
dest.write_text(out, encoding="utf-8")
print(f"wrote {dest} bytes={len(out.encode())} lines={out.count(chr(10)) + 1} source_sha256={sha}")
