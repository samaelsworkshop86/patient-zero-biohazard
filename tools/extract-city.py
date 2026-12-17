# [JOHNNY FIVE] Reproducible City extraction.
# Reads the preserved City backup index.html and regenerates zones/city.js:
# verbatim CSS + body markup + runtime script, wrapped in an engine adapter.
# The backup itself is never modified. Usage:
#   python3 tools/extract-city.py [path-to-backups/zone1-city/index.html]
import hashlib
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (
    pathlib.Path.home()
    / "workspace/goals/zombie-infection-game/hidden_files/backup-20261210/repo/backups/zone1-city/index.html"
)
html = src.read_text(encoding="utf-8")
sha = hashlib.sha256(src.read_bytes()).hexdigest()

css = re.search(r"<style>\n(.*?)\n</style>", html, re.S).group(1)
body = re.search(r"<body>\n(.*?)\n<script src=", html, re.S).group(1)
runtime = html.split("<script>\n", 1)[1].rsplit("\n</script>", 1)[0]

# Shadow-DOM scoping: only the two global selectors are retargeted to :host.
# Every other City rule is verbatim and applies inside the shadow root only.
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
    "var POP_TOTAL = 150, POP_ON_FOOT = 135, POP_CIVILIANS = 122, POP_POLICE = 13, POP_DRIVERS = 15;",
    "var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;",
    "h.shotCd = 0.50;",
    "spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');",
    "var bDmg = h.kind === 'mil' ? 5 : 4;",
    "jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6,",
    "initThree();",
    "newGame(true); // live attract/demo mode behind the start card",
    "requestAnimationFrame(frame);",
]:
    assert marker in runtime, marker

# [JOHNNY FIVE] Exact character transplant (Aaron, 2026-12-16): Aaron
# chose the exact Studio Zone 2 character over the recreation.
# tools/zone2-character-exact.js is verbatim from the Studio Zone 2
# export snapshot Dec 13, 2026 8:14:55 PM (Zone 2 v1.7, index.html
# sha256 6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a),
# lines 4862-5108. Function hashes asserted below so a hand-edit or a
# stale recreation fails regeneration. Dependencies
# buildArticulatedRig/V3/_bakePart/_mergeParts are byte-identical in
# City and Zone 2 (hash-verified 2026-12-16). Diffs vs City backup:
# classic comment+makePatientZeroMesh -> exact Zone 2 block, City
# beacon pillar/tip removed (exact Zone 2 buildPlayerVisual has only
# the YOU label and is byte-identical after removal), Zone 2 vein-pulse
# lines added to syncAllMeshes, and the player-mesh comment.
_character = (root / "tools" / "zone2-character-exact.js").read_text(encoding="utf-8").rstrip()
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
assert _fn_hash(_character, "makeNeutralCharcoalSuitMat") == \
    "328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392"
assert _fn_hash(_character, "getPatientZeroAssets") == \
    "17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd"
assert _fn_hash(_character, "makePatientZeroMesh") == \
    "4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323"
assert "residential-zone2-look" not in _character, "recreation must be gone"
_cstart = runtime.index("/* ============================================================\n   PATIENT ZERO — Classic hooded")
_fstart = runtime.index("function makePatientZeroMesh(){", _cstart)
_brace = runtime.index("{", _fstart)
_depth = 0
_fend = None
for _i in range(_brace, len(runtime)):
    if runtime[_i] == "{":
        _depth += 1
    elif runtime[_i] == "}":
        _depth -= 1
        if _depth == 0:
            _fend = _i + 1
            break
assert _fend, "makePatientZeroMesh brace match failed"
_classic = runtime[_cstart:_fend]
assert "hoodieMat" in _classic and "sacMat" in _classic
runtime = runtime[:_cstart] + _character + runtime[_fend:]
assert "Classic hooded" not in runtime and "hoodieMat" not in runtime
assert "PATIENT ZERO — Approved Turnaround Model" in runtime
assert _fn_hash(runtime, "makePatientZeroMesh") == \
    "4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323"
# Remove City-only beacon pillar/tip (exact Zone 2 buildPlayerVisual has
# only the YOU label); occlusion code guards S.player.beacon/beaconMat.
_bstart = runtime.index("  /* Beacon pillar:")
_bend = runtime.index("  var lbl = makeLabelSprite('YOU'", _bstart)
runtime = runtime[:_bstart] + runtime[_bend:]
assert "beaconTip" not in runtime.split("function newGame")[0].split("function buildPlayerVisual")[1]
assert _fn_hash(runtime, "buildPlayerVisual") == \
    "b1288ae2492ab4fc95c57dbce376fddef5d908f9205056e8a851efcc2b6b090a", \
    "buildPlayerVisual must match exact Zone 2"
runtime = runtime.replace(
    "// player mesh: Classic Patient Zero (hooded infected human)",
    "// player mesh: exact Zone 2 (Residential) Patient Zero character",
    1,
)
# Exact Zone 2 vein pulse (export syncAllMeshes lines): City classic
# pulsed sacs only; the exact character pulses vein emissive instead.
_pulse_anchor = "    var pud = p.mesh.userData;\n    if (pud.sacs)"
assert _pulse_anchor in runtime
runtime = runtime.replace(
    _pulse_anchor,
    "    var pud = p.mesh.userData;\n"
    "    var pVeinPulse = 0.5 + 0.5 * Math.sin(t * 3.4);\n"
    "    if (pud.veinMat) pud.veinMat.emissiveIntensity = 1.15 + pVeinPulse * 1.05;\n"
    "    if (pud.backNeckVeinMat) pud.backNeckVeinMat.emissiveIntensity = 1.85 + pVeinPulse * 1.30;\n"
    "    if (pud.sacs)",
    1,
)

adapter_head = """// [JOHNNY FIVE] Patient Zero — Zone 1 City engine adapter (real extraction).
// Source: backups/zone1-city/index.html (Dec 10 backup, 9,594 lines,
// start-card label v1.0 — label retained, see character note below),
// sha256 __SHA__
// Regenerate with: python3 tools/extract-city.py <backup index.html>
// What this is: the verbatim City CSS, HUD/menu markup and runtime script
// below, mounted in a shadow root and driven by the accepted P2-C engine.
// The engine owns the frame loop: City's requestAnimationFrame is captured
// and invoked from update(dt). Window listeners, timers and AudioContexts
// are tracked and disposed on unload/rollback. Locked values are asserted
// against ctx.locked at build; this definition carries NO locked-value
// config override (the engine rejects those). Backup literal cost key is
// `brutal: 60` (= Brute 60).
// Renderer correction ([ORIN] a804ce1): City does NOT create its own
// WebGL renderer/scene/camera. The adapter injects the engine-owned
// renderer/scene/camera (ctx.renderer/scene/camera) through the THREE
// proxy, so exactly one WebGL context is live while City is active.
// City's verbatim `new THREE.WebGLRenderer/Scene/PerspectiveCamera` calls
// receive the engine objects (renderer via a facade whose domElement is a
// placeholder, so the engine canvas is never moved into the shadow DOM).
// Teardown disposes City GPU objects, removes City scene children and
// restores renderer/camera/scene baseline state; it never disposes,
// force-loses or removes the engine renderer/canvas.
// Exact character transplant (Aaron, 2026-12-16): Aaron chose the
// exact Studio Zone 2 character over the earlier recreation. The
// player builder below is verbatim from the Studio Zone 2 export
// snapshot Dec 13, 2026 8:14:55 PM (Zone 2 v1.7) via
// tools/zone2-character-exact.js (hash-asserted in extract-city.py),
// with Zone 2's vein-pulse lines in syncAllMeshes. City's beacon
// pillar is removed: exact Zone 2 buildPlayerVisual has no beacon.
// Version label stays v1.0: this build is not the live v1.2 release.
// Honest limit: City HUD/input/gameplay systems still live inside the
// adapter — that is the real game, not a mock — shared-module extraction
// of those systems is later work, and phone performance/feel (WP36/WP56)
// is NOT verified by this file.
(function (root) {
  'use strict';
  var CITY_CSS = __CSS__;
  var CITY_HTML = __HTML__;

  // ---- Verbatim City runtime (only the env bindings above it are new) ----
  function cityRuntime(env) {
    var window = env.window, document = env.document, THREE = env.THREE;
    var requestAnimationFrame = env.requestAnimationFrame;
    var cancelAnimationFrame = env.cancelAnimationFrame;
    var setTimeout = env.setTimeout, setInterval = env.setInterval;
    var clearTimeout = env.clearTimeout, clearInterval = env.clearInterval;
    var performance = env.performance;
"""

adapter_tail = """
    // [JOHNNY FIVE] Extraction epilogue (new): read-only diagnostics so the
    // adapter/tests can prove the real City booted with locked values on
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
        setPlayerHp: function (hp) {
          if (!S) return null;
          S.player.hp = hp;
          return S.player.hp;
        }
      }
    };
  }
  // ---- End verbatim City runtime ----

  function assertLocked(ctx, diag) {
    var L = ctx.locked;
    if (!L) throw new Error('City zone requires ctx.locked from the engine');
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
        throw new Error('City locked-value mismatch ' + checks[i][0] +
          ': engine=' + checks[i][1] + ' city=' + checks[i][2]);
    }
    if (JSON.stringify(L.threat) !== '[10,20,30,40]')
      throw new Error('City locked-value mismatch threat: ' + JSON.stringify(L.threat));
  }

  function createCityZone(deps) {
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
      // a context with scheduled City nodes produced InvalidStateError
      // page errors in Chromium; suspend stops the ambient bed cleanly
      // and City resumes it on next start.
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
      // Engine-owned scene: dispose + remove only the children City added
      // (baseline children, if any, are left untouched), then restore the
      // scene background/fog snapshot. The engine renderer/canvas are
      // NEVER disposed, force-lost or removed here — they outlive the zone.
      if (state.engineScene) {
        var scene = state.engineScene;
        var baseline = state.baselineChildren || [];
        var cityChildren = (scene.children || []).filter(function (c) {
          return baseline.indexOf(c) === -1;
        });
        cityChildren.forEach(function (child) {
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
      // Restore engine camera + renderer settings City changed in initThree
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
      id: 'city',
      // [ORIN a804ce1] City uses the engine-owned renderer/scene/camera;
      // it renders through them inside its own frame (drivesRender) and
      // hides the shell diagnostic UI while active (hidesShellUi).
      ownsRenderer: false,
      drivesRender: true,
      hidesShellUi: true,
      // Presentation only — no locked keys (engine rejects overrides).
      config: { presentation: 'city', district: 'zone-1' },
      build: function (ctx) {
        if (active && !active.disposed) throw new Error('City zone already active');
        var doc = deps.document || ctx.document || (root && root.document);
        var win = deps.window || ctx.window || root;
        var THREE = deps.THREE || ctx.THREE || (root && root.THREE);
        if (!doc || !win || !THREE || typeof doc.createElement !== 'function')
          throw new Error('City zone requires a browser document/window/THREE; refusing to fake a load');
        var engineRenderer = deps.renderer || ctx.renderer || null;
        var engineScene = deps.scene || ctx.scene || null;
        var engineCamera = deps.camera || ctx.camera || null;
        if (!engineRenderer || !engineScene || !engineCamera)
          throw new Error('City zone requires engine-owned renderer/scene/camera via ctx; ' +
            'refusing to create a second WebGL context');

        var mount = deps.mount || ctx.mount || null;
        var host;
        if (mount) {
          host = doc.createElement('div');
          host.className = 'city-zone-host';
          mount.appendChild(host);
        } else {
          host = doc.createElement('div');
          host.className = 'city-zone-host';
          doc.body.appendChild(host);
        }
        // The engine canvas shows through the shadow host: City CSS paints
        // :host opaque (it used to own the canvas), so force transparency.
        if (host.style) host.style.background = 'transparent';
        var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
        shadow.innerHTML = '<style>' + CITY_CSS + '</style>' + CITY_HTML;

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
        ctx.registerResource(function () { teardown(state); }, 'city runtime');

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
        // [ORIN a804ce1] Single-context injection: City's verbatim
        // constructor calls receive the engine-owned objects. The renderer
        // facade delegates everything to the engine renderer except
        // domElement, which is a hidden placeholder — City appends it to
        // its #gl holder, and the real engine canvas must never be moved
        // into (or removed from) the shadow DOM.
        var THREEProxy = Object.create(THREE);
        // Track every City-created geometry/material/texture so teardown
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
            state.placeholder.className = 'city-engine-canvas-placeholder';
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
          state.runtime = (deps.runtime || cityRuntime)(env);
          var diag = state.runtime.diagnostics();
          assertLocked(ctx, diag);
          if (!diag.hasRenderer || !diag.hasScene || !diag.hasCamera)
            throw new Error('City runtime booted without renderer/scene/camera');
          if (diag._renderer !== state.facade || diag._scene !== engineScene ||
              diag._camera !== engineCamera)
            throw new Error('City runtime is not on the engine-owned renderer/scene/camera');
        } catch (e) {
          teardown(state);
          throw e;
        }
        ctx.cityDiagnostics = function () { return definition.diagnostics(); };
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
        // Exactly one real renderer/context serves City: the engine's.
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
    module.exports = { createCityZone: createCityZone };
  if (root) {
    root.CityZoneFactory = createCityZone;
    if (root.THREE) root.CityZone = createCityZone({ THREE: root.THREE, window: root, document: root.document });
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
dest = root / "zones" / "city.js"
dest.write_text(out, encoding="utf-8")
print(f"wrote {dest} bytes={len(out.encode())} lines={out.count(chr(10)) + 1} source_sha256={sha}")
