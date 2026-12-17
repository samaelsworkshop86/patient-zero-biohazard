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

adapter_head = """// [JOHNNY FIVE] Patient Zero — Zone 1 City engine adapter (real extraction).
// Source: backups/zone1-city/index.html (City v1.2 backup, 9,594 lines),
// sha256 __SHA__
// Regenerate with: python3 tools/extract-city.py <backup index.html>
// What this is: the verbatim City CSS, HUD/menu markup and runtime script
// below, mounted in a shadow root and driven by the accepted P2-C engine.
// The engine owns the frame loop: City's requestAnimationFrame is captured
// and invoked from update(dt). Window listeners, timers, AudioContexts,
// the WebGL renderer and the scene graph are tracked and disposed on
// unload/rollback. Locked values are asserted against ctx.locked at build;
// this definition carries NO locked-value config override (the engine
// rejects those). Backup literal cost key is `brutal: 60` (= Brute 60).
// Honest limit: City still creates its own renderer/scene/camera/HUD/input
// inside the adapter (ownsRenderer) — that is the real game, not a mock —
// but shared-module extraction of those systems is later work, and phone
// performance/feel (WP36/WP56) is NOT verified by this file.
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
    // adapter/tests can prove the real City booted with locked values.
    return {
      diagnostics: function () {
        var kinds = {};
        if (S) S.humans.forEach(function (h) { kinds[h.kind] = (kinds[h.kind] || 0) + 1; });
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
          costs: { infector: COSTS.infector, runner: COSTS.runner, brutal: COSTS.brutal, mutator: COSTS.mutator },
          biomassCap: BIO_MAX,
          infectRange: INFECT_RANGE,
          hasRenderer: !!renderer, hasScene: !!scene, hasCamera: !!camera
        };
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
      state.audioContexts.forEach(function (ac) {
        try { if (ac.close && ac.state !== 'closed') ac.close(); } catch (_) {}
      });
      state.audioContexts = [];
      state.scenes.forEach(function (scene) {
        if (scene && scene.traverse) scene.traverse(function (obj) {
          if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
          var mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
          mats.forEach(function (m) {
            if (m.map && m.map.dispose) m.map.dispose();
            if (m.dispose) m.dispose();
          });
        });
      });
      state.scenes = [];
      state.renderers.forEach(function (r) {
        try { if (r.dispose) r.dispose(); } catch (_) {}
        try { if (r.forceContextLoss) r.forceContextLoss(); } catch (_) {}
        try { if (r.domElement && r.domElement.remove) r.domElement.remove(); } catch (_) {}
      });
      state.renderers = [];
      if (state.shadow) state.shadow.innerHTML = '';
      if (state.host) { state.host.innerHTML = ''; if (state.host.remove) state.host.remove(); }
      if (active === state) active = null;
    }

    var definition = {
      id: 'city',
      ownsRenderer: true,
      // Presentation only — no locked keys (engine rejects overrides).
      config: { presentation: 'city', district: 'zone-1' },
      build: function (ctx) {
        if (active && !active.disposed) throw new Error('City zone already active');
        var doc = deps.document || ctx.document || (root && root.document);
        var win = deps.window || ctx.window || root;
        var THREE = deps.THREE || ctx.THREE || (root && root.THREE);
        if (!doc || !win || !THREE || typeof doc.createElement !== 'function')
          throw new Error('City zone requires a browser document/window/THREE; refusing to fake a load');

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
        var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
        shadow.innerHTML = '<style>' + CITY_CSS + '</style>' + CITY_HTML;

        var state = {
          disposed: false, host: host, shadow: shadow, win: win, runtime: null,
          listeners: [], timers: new Set(), audioContexts: [],
          renderers: [], scenes: [], pendingFrame: null, ts: 0, frames: 0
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
        var THREEProxy = Object.create(THREE);
        THREEProxy.WebGLRenderer = function (opts) {
          var r = new THREE.WebGLRenderer(opts);
          state.renderers.push(r);
          return r;
        };
        THREEProxy.Scene = function () {
          var s = new THREE.Scene();
          state.scenes.push(s);
          return s;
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
        } catch (e) {
          teardown(state);
          throw e;
        }
        ctx.cityDiagnostics = function () { return state.runtime.diagnostics(); };
      },
      update: function (dt) {
        if (!active || active.disposed) return;
        active.ts += Math.max(0, dt || 0.016) * 1000;
        var cb = active.pendingFrame;
        active.pendingFrame = null;
        if (cb) { active.frames++; cb(active.ts); }
      },
      cleanup: function () { if (active) teardown(active); },
      diagnostics: function () {
        if (!active || !active.runtime) return null;
        var d = active.runtime.diagnostics();
        d.frames = active.frames;
        d.listeners = active.listeners.length;
        d.renderers = active.renderers.length;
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
