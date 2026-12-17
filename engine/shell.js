// [JOHNNY FIVE] Browser shell — one engine, one renderer/scene/camera/loop.
// City wiring: zones/city.js (ownsRenderer) mounts in #zoneMount; the shell
// loop drives engine.update(dt) and skips its own render while City is active.
// [ORIN] consolidated audit items 1, 6, 14, 17-28. No scene.clear() anywhere:
// zone objects are removed/disposed by their owning lifecycle (14, 15).
(function () {
  'use strict';
  var statusEl = document.getElementById('status');
  var diagEl = document.getElementById('diag');
  function fatal(msg) {
    if (statusEl) statusEl.textContent = 'ERROR: ' + msg;
    if (diagEl) diagEl.textContent = 'Boot failed. Check connection and reload.';
  }
  // Item 1 + 28: startup assertions, visible failure.
  if (typeof THREE === 'undefined') { fatal('Three.js r158 failed to load (CDN/network).'); return; }
  if (!window.PatientZeroEngine || typeof window.PatientZeroEngine.createEngine !== 'function') {
    fatal('PatientZeroEngine.createEngine missing — engine/core.js failed to load.'); return;
  }
  if (!window.MockZones) { fatal('MockZones missing — zones/mock.js failed to load.'); return; }

  var canvas = document.getElementById('c');
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  } catch (e) { fatal('WebGL unavailable: ' + e.message); return; }
  // Item 20: bounded cost.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var baselineBackground = new THREE.Color(0x0b0f0c);
  scene.background = baselineBackground;
  var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 2, 7);

  var engine = window.PatientZeroEngine.createEngine({
    onError: function (e) { lastError = e.message; }
  });
  var queue = window.PatientZeroEngine.createTransitionQueue();
  var current = null, lastError = null, paused = false, contextLost = false, shut=false, rafId=0;
  var inputCount = 0, frames = 0, fps = 0, frameMs = 0, fpsWindowStart = performance.now();
  var shellListeners = [];
  function listen(target, type, fn) {
    target.addEventListener(type, fn);
    shellListeners.push({ target: target, type: type, fn: fn });
  }
  function removeShellListeners() {
    shellListeners.forEach(function (l) {
      if (l.target.removeEventListener) l.target.removeEventListener(l.type, l.fn);
    });
    shellListeners = [];
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  listen(window, 'resize', resize);
  listen(window, 'orientationchange', resize);
  resize();

  // Item 19: WebGL context loss/restoration.
  listen(canvas, 'webglcontextlost', function (e) {
    e.preventDefault(); contextLost = true;
    if (statusEl) statusEl.textContent = 'WebGL context lost — waiting for restore…';
  });
  listen(canvas, 'webglcontextrestored', function () {
    contextLost = false; resize();
    if (statusEl) statusEl.textContent = 'WebGL context restored.';
  });
  listen(document, 'visibilitychange', function () {
    paused = document.hidden; // item 20: no work while hidden
  });

  // Item 49: one engine-owned AudioContext; zone sources stop on teardown.
  var audioContext = null;
  function audioFor(ctx) {
    return {
      context: function () {
        if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
        return audioContext;
      },
      registerSource: function (source) {
        ctx.registerCleanup(function () { try { source.stop(); } catch (_) {} try { source.disconnect(); } catch (_) {} });
        return source;
      }
    };
  }
  var zoneMount = document.getElementById('zoneMount');
  function wrap(def) {
    return {
      id: def.id, config: def.config, ownsRenderer: !!def.ownsRenderer,
      build: function (ctx) {
        ctx.scene = scene; ctx.audio = audioFor(ctx);
        ctx.mount = zoneMount; ctx.document = document;
        ctx.window = window; ctx.THREE = THREE;
        return def.build(ctx);
      },
      update: function (dt, ctx) { ctx.scene = scene; if (def.update) def.update(dt, ctx); },
      cleanup: function (ctx) { ctx.scene = scene; if (def.cleanup) return def.cleanup(ctx); },
      diagnostics: function () { return def.diagnostics ? def.diagnostics() : null; }
    };
  }
  function restoreBaseline() {
    scene.background = baselineBackground; scene.fog = null; // item 17
  }
  // Item 6 + 21 + 25: every transition serialized through one queue + engine.
  function load(def) { if(shut) return Promise.resolve();
    return queue.enqueue(async function () {
      if (shut) return;
      try {
        if (engine.state === 'active') await engine.unload();
        // [ORIN 7782516122] An active transition held across shutdown must
        // not do post-shutdown scene/UI/engine work when it resumes.
        if (shut) return;
        restoreBaseline();
        await engine.load(wrap(def));
        if (shut) return;
        current = def; lastError = null;
        if (document.body && document.body.classList) document.body.classList.toggle('city-active', !!def.ownsRenderer);
        if (statusEl) statusEl.textContent = 'Loaded ' + def.id + ' state=' + engine.state;
      } catch (e) {
        if (shut) return;
        lastError = e.message; restoreBaseline();
        if (document.body && document.body.classList) document.body.classList.remove('city-active');
        if (statusEl) statusEl.textContent = 'Rollback: ' + e.message + ' state=' + engine.state + ' — use Recover (Load A).';
      }
      if (!shut) renderDiag();
    });
  }
  function bind(id, fn) { var el = document.getElementById(id); if (el) listen(el, 'click', fn); }
  bind('a', function () { load(window.MockZones.A); });
  bind('b', function () { load(window.MockZones.B); });
  bind('r', function () { if (current) load(current); });
  bind('f', function () { load(window.MockZones.Fail); });
  bind('recover', function () { load(window.MockZones.A); });
  bind('city', function () {
    if (window.CityZone) load(window.CityZone);
    else if (statusEl) statusEl.textContent = 'ERROR: CityZone missing — zones/city.js failed to load.';
  });
  bind('pause', function () { paused = !paused; renderDiag(); });

  // Item 26: one keyboard listener + one pointer listener for shell lifetime;
  // never re-registered per zone, so transitions cannot accumulate duplicates.
  listen(window, 'keydown', function (e) {
    if (shut) return;
    inputCount++;
    if (current && current.ownsRenderer) { renderDiag(); return; }
    if (e.key === '1') load(window.MockZones.A);
    else if (e.key === '3' && window.CityZone) load(window.CityZone);
    else if (e.key === '2') load(window.MockZones.B);
    else if (e.key === 'r' || e.key === 'R') { if (current) load(current); }
    else if (e.key === 'f' || e.key === 'F') load(window.MockZones.Fail);
    renderDiag();
  });
  listen(canvas, 'pointerdown', function () { if (shut) return; inputCount++; renderDiag(); });

  // Items 23 + 24: observable transitions + real diagnostics.
  function renderDiag() {
    if (!diagEl) return;
    var d = engine.diagnostics();
    var info = renderer.info || {};
    var render = info.render || {}, memory = info.memory || {};
    diagEl.textContent =
      'zone=' + (d.zoneId || 'none') + ' state=' + d.state + ' gen=' + d.generation +
      ' pending=' + queue.pending + ' paused=' + paused + '\n' +
      'fps=' + fps + ' frameMs=' + frameMs.toFixed(1) +
      ' drawCalls=' + (render.calls || 0) + ' tris=' + (render.triangles || 0) +
      ' geometries=' + (memory.geometries || 0) + ' textures=' + (memory.textures || 0) + '\n' +
      'listeners=' + d.listeners + ' timers=' + d.timers + ' resources=' + d.resources +
      ' inputs=' + inputCount + ' lastError=' + (lastError || d.lastError || 'none');
  }

  // Item 22: one owned frame loop, clamped delta (20), pause/resume.
  var last = performance.now();
  function loop(now) { if(shut) return;
    rafId=requestAnimationFrame(loop);
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (paused || contextLost) return;
    var t0 = performance.now();
    engine.update(dt);
    if (!(current && current.ownsRenderer)) renderer.render(scene, camera);
    frameMs = performance.now() - t0;
    frames++;
    if (now - fpsWindowStart >= 500) {
      fps = Math.round(frames * 1000 / (now - fpsWindowStart));
      frames = 0; fpsWindowStart = now; renderDiag();
    }
  }
  rafId=requestAnimationFrame(loop);
  var bootZone = /[?&]zone=city\b/.test((window.location && window.location.search) || '') && window.CityZone
    ? window.CityZone : window.MockZones.A;
  load(bootZone);
  // Exposed for browser integration tests / manual inspection.
  var shutdownPromise = null;
  function shellShutdown() {
    if (shutdownPromise) return shutdownPromise;
    shutdownPromise = (async function () {
      shut = true; paused = true;
      cancelAnimationFrame(rafId);
      removeShellListeners();
      if (document.querySelectorAll) document.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      // [ORIN 7782516122] Join the transition queue: engine shutdown aborts
      // a pending build while drain() waits for the active + queued tasks
      // to settle, so shutdown cannot resolve ahead of a held transition.
      // Cleanup failures from any leg surface after every leg is attempted.
      var errors = [];
      var legs = await Promise.allSettled([queue.drain(), engine.shutdown()]);
      legs.forEach(function (leg) {
        if (leg.status === 'rejected') {
          if (leg.reason instanceof AggregateError && Array.isArray(leg.reason.errors)) errors.push.apply(errors, leg.reason.errors);
          else errors.push(leg.reason);
        }
      });
      try {
        if (audioContext && audioContext.close && audioContext.state !== 'closed') await audioContext.close();
      } catch (e) { errors.push(e); }
      try { if (renderer.dispose) renderer.dispose(); } catch (e) { errors.push(e); }
      current = null;
      if (errors.length) throw new AggregateError(errors, 'cleanup errors during shell shutdown');
      return true;
    })();
    return shutdownPromise;
  }
  window.PatientZeroShell = { engine: engine, queue: queue, load: load, scene: scene, renderer: renderer,
    currentDiagnostics: function () { return current && current.diagnostics ? current.diagnostics() : null; },
    currentZoneId: function () { return current ? current.id : null; },
    shutdown: shellShutdown,
    diagnostics: function () { return { shut: shut, shellListeners: shellListeners.length, engine: engine.diagnostics() }; } };
})();
