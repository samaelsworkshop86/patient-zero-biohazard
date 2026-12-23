// [JOHNNY FIVE] Browser shell — one engine, one renderer/scene/camera/loop.
// City/Residential wiring ([ORIN] a804ce1): zones mount HUD in #zoneMount
// and renders through the engine-owned renderer/scene/camera injected via
// ctx (drivesRender: City's frame renders, so the shell skips its own
// render to avoid a double draw; hidesShellUi hides shell diagnostics).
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
  // Baseline engine renderer/camera state, restored between zones so a
  // zone that reconfigures them (City: fov 55, pixel ratio cap, ACES tone
  // mapping, shadows) cannot leak settings into the next zone.
  var baseline = {
    pixelRatio: renderer.getPixelRatio ? renderer.getPixelRatio() : null,
    toneMapping: renderer.toneMapping,
    toneMappingExposure: renderer.toneMappingExposure,
    outputColorSpace: renderer.outputColorSpace,
    shadowEnabled: renderer.shadowMap ? renderer.shadowMap.enabled : null,
    shadowType: renderer.shadowMap ? renderer.shadowMap.type : null,
    shadowAutoUpdate: renderer.shadowMap ? renderer.shadowMap.autoUpdate : null,
    camera: { fov: camera.fov, aspect: camera.aspect, near: camera.near, far: camera.far,
      x: camera.position.x, y: camera.position.y, z: camera.position.z }
  };
  function wrap(def) {
    return {
      id: def.id, config: def.config,
      drivesRender: !!def.drivesRender, hidesShellUi: !!def.hidesShellUi,
      build: function (ctx) {
        ctx.scene = scene; ctx.renderer = renderer; ctx.camera = camera;
        ctx.audio = audioFor(ctx);
        ctx.mount = zoneMount; ctx.document = document;
        ctx.window = window; ctx.THREE = THREE;
        return def.build(ctx);
      },
      update: function (dt, ctx) {
        ctx.scene = scene; ctx.renderer = renderer; ctx.camera = camera;
        if (def.update) def.update(dt, ctx);
      },
      cleanup: function (ctx) {
        ctx.scene = scene; ctx.renderer = renderer; ctx.camera = camera;
        if (def.cleanup) return def.cleanup(ctx);
      },
      diagnostics: function () { return def.diagnostics ? def.diagnostics() : null; },
      testHooks: function () { return def.testHooks ? def.testHooks() : null; }
    };
  }
  function restoreBaseline() {
    scene.background = baselineBackground; scene.fog = null; // item 17
    if (baseline.pixelRatio !== null && renderer.setPixelRatio)
      renderer.setPixelRatio(baseline.pixelRatio);
    renderer.toneMapping = baseline.toneMapping;
    renderer.toneMappingExposure = baseline.toneMappingExposure;
    renderer.outputColorSpace = baseline.outputColorSpace;
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = baseline.shadowEnabled;
      renderer.shadowMap.type = baseline.shadowType;
      renderer.shadowMap.autoUpdate = baseline.shadowAutoUpdate;
      renderer.shadowMap.needsUpdate = true;
    }
    camera.fov = baseline.camera.fov; camera.near = baseline.camera.near;
    camera.far = baseline.camera.far;
    camera.aspect = window.innerWidth / window.innerHeight;
    if (camera.position && camera.position.set)
      camera.position.set(baseline.camera.x, baseline.camera.y, baseline.camera.z);
    if (camera.lookAt) camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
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
        if (document.body && document.body.classList) document.body.classList.toggle('city-active', !!def.hidesShellUi);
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

  var zoneScripts={city:'zones/city.js',residential:'zones/residential.js',military:'zones/military.js'};
  var zoneGlobals={city:'CityZone',residential:'ResidentialZone',military:'MilitaryZone'};
  var zoneLoading={};
  function ensureZone(id){
    if(window[zoneGlobals[id]])return Promise.resolve(window[zoneGlobals[id]]);
    if(zoneLoading[id])return zoneLoading[id];
    if(statusEl)statusEl.textContent='Loading '+id+'...';
    zoneLoading[id]=new Promise(function(resolve,reject){
      var sc=document.createElement('script');
      sc.src=zoneScripts[id]+'?v=20261223l';
      sc.onload=function(){if(window[zoneGlobals[id]])resolve(window[zoneGlobals[id]]);else{delete zoneLoading[id];reject(new Error(id+' script loaded but zone missing'));}};
      sc.onerror=function(){delete zoneLoading[id];reject(new Error(id+' script failed to load — check connection and retry'));};
      document.head.appendChild(sc);
    });
    return zoneLoading[id];
  }
  // [JOHNNY FIVE] Menu selection lock (Aaron Dec 23): first tap wins.
  // Menu stays visible while a zone script loads on phone; without a lock
  // extra taps queue a different zone (City/Military taps landed in Zone 2).
  var zoneSelecting=null;
  function setZoneButtonsDisabled(disabled){
    ['camp-city','camp-residential','camp-military','city','residential','military'].forEach(function(bid){
      var b=document.getElementById(bid); if(b) b.disabled=disabled;
    });
  }
  function loadZoneById(id){
    if(zoneSelecting) return Promise.resolve(null);
    zoneSelecting=id; setZoneButtonsDisabled(true);
    var st=document.getElementById('camp-status');
    if(st) st.textContent='Loading '+id+'...';
    return ensureZone(id).then(function(def){
      campHide(); load(def); zoneSelecting=null; setZoneButtonsDisabled(false);
      if(typeof campRender==='function') campRender();
      return def;
    }).catch(function(e){
      zoneSelecting=null; setZoneButtonsDisabled(false);
      campShow('ERROR: '+e.message); throw e;
    });
  }
  function bind(id, fn) { var el = document.getElementById(id); if (el) listen(el, 'click', fn); }
  bind('a', function () { load(window.MockZones.A); });
  bind('b', function () { load(window.MockZones.B); });
  bind('r', function () { if (current) load(current); });
  bind('f', function () { load(window.MockZones.Fail); });
  bind('recover', function () { load(window.MockZones.A); });
  bind('city', function () { loadZoneById('city'); });
  bind('residential', function () { loadZoneById('residential'); });
  bind('military', function () { loadZoneById('military'); });
  bind('pause', function () { paused = !paused; renderDiag(); });

  // [JOHNNY FIVE] Campaign v1.8 (Aaron Dec 17): GitHub engine build is
  // primary; Studio is backup. Zones locked until previous completed,
  // and locked/unbuilt zones are HIDDEN from players (Aaron Dec 17
  // 14:21) — only unlocked zones appear in the menu. ?dev=1 test mode
  // may show all zones for testing.
  var bootSearch = (window.location && window.location.search) || '';
  var devMode = /[?&]dev=1\b/.test(bootSearch);
  var CAMP_KEY='pz_campaign_v15';
  var camp={city:false,residential:false,military:false};
  try{var saved=JSON.parse(window.localStorage.getItem(CAMP_KEY)||'null');if(saved){camp.city=!!saved.city;camp.residential=!!saved.residential;camp.military=!!saved.military;}}catch(e){}
  function campSave(){try{window.localStorage.setItem(CAMP_KEY,JSON.stringify(camp));}catch(e){}}
  function campEl(id){return document.getElementById(id);}
  function campRender(msg){
    var menu=campEl('campaign'); if(!menu) return;
    var res=campEl('camp-residential'), mil=campEl('camp-military'), cs=campEl('camp-city-sub'), rs=campEl('camp-residential-sub'), ms=campEl('camp-military-sub'), st=campEl('camp-status');
    var mil=campEl('camp-military'), bio=campEl('camp-biocorp');
    function campVis(el,show){if(el&&el.classList)el.classList[show?'remove':'add']('hidden');}
    campVis(res, devMode || camp.city);
    campVis(mil, devMode || camp.residential);
    campVis(bio, devMode);
    if(res) res.disabled=!!zoneSelecting||!(devMode||camp.city);
    if(mil) mil.disabled=!!zoneSelecting||!(devMode||camp.residential);
    if(cs) cs.textContent=camp.city?'Completed — play again':'Start the outbreak';
    if(rs) rs.textContent=camp.residential?'Completed — play again':(camp.city?'Unlocked — continue the outbreak':'Locked — complete Zone 1');
    if(ms) ms.textContent=camp.military?'Completed — play again':(camp.residential?'Unlocked — breach the base':'Locked — complete Zone 2');
    if(st) st.textContent=msg||(camp.military?'Campaign v1.8 — Zones 1-3 complete.':camp.residential?'Campaign v1.8 — Zone 3 unlocked.':'Campaign v1.8');
  }
  function campCard(){var m=campEl('campaign');return m&&m.querySelector?m.querySelector('.camp-card'):null;}
  function campShow(msg){var m=campEl('campaign');if(m&&m.classList)m.classList.remove('hidden');var c=campCard();if(c&&c.classList)c.classList.remove('win-mode');campRender(msg);}
  function campHide(){var m=campEl('campaign');if(m&&m.classList)m.classList.add('hidden');}
  // [JOHNNY FIVE] Win flow (Aaron Dec 17): end of every zone offers
  // CONTINUE — NEXT ZONE and PLAY AGAIN. Residential is the v1.8 end:
  // CAMPAIGN COMPLETE + PLAY AGAIN + BACK TO MENU (no next zone yet;
  // unbuilt zones stay hidden from players).
  var campWinZone=null;
  function campShowWin(zid){
    campWinZone=zid;
    var m=campEl('campaign');if(m&&m.classList)m.classList.remove('hidden');
    var c=campCard();if(c&&c.classList)c.classList.add('win-mode');
    var title=campEl('camp-win-title'),msg=campEl('camp-win-msg'),next=campEl('camp-next'),
        nsub=campEl('camp-next-sub'),asub=campEl('camp-again-sub');
    if(zid==='residential'){
      if(title)title.textContent='ZONE 2 COMPLETE!';
      if(msg)msg.textContent='The neighborhood has fallen. Ahead: a fortified military base.';
      if(next){next.classList.remove('hidden');}
      if(nsub)nsub.textContent='Zone 3 — Military Base'; if(asub)asub.textContent='Replay Zone 2 — Residential';
    } else if(zid==='military'){
      if(title)title.textContent='ZONE 3 COMPLETE!';
      if(msg)msg.textContent='The base has fallen. Campaign v1.8 complete.';
      if(next)next.classList.add('hidden');
    } else if(zid==='city'){
      if(title)title.textContent='ZONE 1 COMPLETE!';
      if(msg)msg.textContent='The City has fallen. The outbreak spreads to the next zone.';
      if(next&&next.classList)next.classList.remove('hidden');
      if(nsub)nsub.textContent='Zone 2 — Residential unlocked';
      if(asub)asub.textContent='Replay Zone 1 — City';
    }else{
      if(title)title.textContent='CAMPAIGN COMPLETE';
      if(msg)msg.textContent='Zone 2 has fallen. The outbreak is total — campaign v1.8 complete.';
      if(next&&next.classList)next.classList.add('hidden');
      if(asub)asub.textContent='Replay Zone 2 — Residential';
    }
    campRender(zid==='city'?'Zone 1 complete — Zone 2 Residential unlocked!':zid==='residential'?'Zone 2 complete — Zone 3 Military unlocked!':'Zone 3 complete — campaign v1.8 complete.');
  }
  var campWinShown={};
  function campComplete(zoneId){
    if(zoneId==='city') camp.city=true;
    if(zoneId==='residential') camp.residential=true;
    if(zoneId==='military') camp.military=true;
    campSave(); campRender();
    return camp;
  }
  function campCheckWin(){
    if(!current||!current.diagnostics) return;
    var d; try{d=current.diagnostics();}catch(e){return;}
    if(!d||d.demo||!d.over||d.totalHumans>0) return;
    var zid=current.id;
    if(campWinShown[zid]) return;
    campWinShown[zid]=true;
    campComplete(zid);
    // Win screen after a beat so zone win card is seen first:
    // CONTINUE — NEXT ZONE + PLAY AGAIN (Aaron Dec 17).
    setTimeout(function(){ campShowWin(zid); },2500);
  }
  function campStart(def){campWinShown[def.id]=false;campHide();load(def);}
  function campStartId(id){campWinShown[id]=false;loadZoneById(id);}
  bind('camp-city',function(){campStartId('city');});
  bind('camp-residential',function(){if(devMode||camp.city)campStartId('residential');});
  bind('camp-military',function(){if(devMode||camp.residential)campStartId('military');});
  bind('camp-next',function(){if(campWinZone==='city'&&camp.city)campStartId('residential');else if(campWinZone==='residential'&&camp.residential)campStartId('military');});
  bind('camp-again',function(){campStartId(campWinZone||'city');});
  bind('camp-menu',function(){campShow();});
  bind('campReset',function(){camp={city:false,residential:false,military:false};campWinZone=null;campSave();campShow('Progress reset — Campaign v1.8');});


  // Item 26: one keyboard listener + one pointer listener for shell lifetime;
  // never re-registered per zone, so transitions cannot accumulate duplicates.
  listen(window, 'keydown', function (e) {
    if (shut) return;
    inputCount++;
    if (current && current.hidesShellUi) { renderDiag(); return; }
    if (e.key === '1') load(window.MockZones.A);
    else if (e.key === '3') loadZoneById('city');
    else if (e.key === '4') loadZoneById('residential');
    else if (e.key === '5') loadZoneById('military');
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
    if (!(current && current.drivesRender)) renderer.render(scene, camera);
    frameMs = performance.now() - t0;
    frames++;
    if (now - fpsWindowStart >= 500) {
      fps = Math.round(frames * 1000 / (now - fpsWindowStart));
      frames = 0; fpsWindowStart = now; renderDiag(); campCheckWin();
    }
  }
  rafId=requestAnimationFrame(loop);
  if (devMode && document.body && document.body.classList) document.body.classList.add('dev');
  // [JOHNNY FIVE] Direct zone links (?zone=military) must open that zone,
  // never fall through to City/menu. Campaign menu unlock logic unchanged.
  var bootReq = (/[?&]zone=(military|zone3|residential|city)\b/.exec(bootSearch)||[])[1] || null;
  if (bootReq==='zone3') bootReq='military';
  // [JOHNNY FIVE] Direct-to-gameplay links (Aaron Dec 23): ?zone=military&play=1
  // skips menu AND zone intro, landing straight in gameplay. Without play=1
  // the campaign menu / zone intro behave exactly as before.
  var bootPlay = /[?&]play=1\b/.test(bootSearch);
  function autoStartZone(){
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var btn = null, overlay = null;
      var hosts = zoneMount ? zoneMount.querySelectorAll('*') : [];
      for (var i = 0; i < hosts.length; i++) {
        var sr = hosts[i].shadowRoot;
        if (sr) { btn = sr.getElementById('btnStart'); overlay = sr.getElementById('startOverlay'); if (btn) break; }
      }
      if (!btn) { btn = document.getElementById('btnStart'); overlay = document.getElementById('startOverlay'); }
      if (overlay && overlay.classList.contains('hidden')) { clearInterval(iv); return; }
      if (btn) btn.click();
      if (tries >= 75) clearInterval(iv);
    }, 200);
  }
  campRender();
  if (bootReq) { loadZoneById(bootReq); if (bootPlay) autoStartZone(); }
  else if (devMode) { campHide(); load(window.MockZones.A); }
  else { campShow(); }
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
        // Suspend, do not close: closing the engine context while zone
        // nodes are still scheduled emitted InvalidStateError page errors
        // in real Chromium (City evidence 2026-12-16), even after suspend
        // + destination disconnect. A suspended context is silent and is
        // released by the page; shutdown stays error-free.
        if (audioContext && audioContext.suspend && audioContext.state === 'running')
          await audioContext.suspend();
      } catch (e) { errors.push(e); }
      try { if (renderer.dispose) renderer.dispose(); } catch (e) { errors.push(e); }
      current = null;
      if (errors.length) throw new AggregateError(errors, 'cleanup errors during shell shutdown');
      return true;
    })();
    return shutdownPromise;
  }
  window.PatientZeroCampaign = { state: function(){return {city:camp.city,residential:camp.residential,military:camp.military};}, complete: campComplete, show: campShow, showWin: campShowWin, version: '1.8', devMode: devMode, visibleZones: function(){var v=['city'];if(devMode||camp.city)v.push('residential');if(devMode||camp.residential)v.push('military');if(devMode)v.push('biocorp');return v;} };
  window.PatientZeroShell = { engine: engine, queue: queue, load: load, scene: scene,
    renderer: renderer, camera: camera, canvas: canvas,
    currentDiagnostics: function () { return current && current.diagnostics ? current.diagnostics() : null; },
    currentTestHooks: function () { return current && current.testHooks ? current.testHooks() : null; },
    currentZoneId: function () { return current ? current.id : null; },
    shutdown: shellShutdown,
    diagnostics: function () { return { shut: shut, shellListeners: shellListeners.length, engine: engine.diagnostics() }; } };
})();
