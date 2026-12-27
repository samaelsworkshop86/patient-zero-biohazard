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
  function load(def) { if(shut) return Promise.resolve(null);
    return queue.enqueue(async function () {
      if (shut) return null;
      var failure = null;
      try {
        if (engine.state === 'active') await engine.unload();
        // [ORIN 7782516122] An active transition held across shutdown must
        // not do post-shutdown scene/UI/engine work when it resumes.
        if (shut) return null;
        restoreBaseline();
        await engine.load(wrap(def));
        if (shut) return null;
        current = def; lastError = null;
        if (document.body && document.body.classList) document.body.classList.toggle('city-active', !!def.hidesShellUi);
        if (statusEl) statusEl.textContent = 'Loaded ' + def.id + ' state=' + engine.state;
      } catch (e) {
        if (shut) return null;
        // Failure is NOT swallowed: callers awaiting the transition
        // (loadZoneById) must learn it failed so they can keep/reopen
        // the menu with a visible error instead of hiding it over a
        // dead zone. Fire-and-forget callers use safeLoad below.
        failure = e; current = null;
        lastError = e.message; restoreBaseline();
        if (document.body && document.body.classList) document.body.classList.remove('city-active');
        if (statusEl) statusEl.textContent = 'Rollback: ' + e.message + ' state=' + engine.state + ' — use Recover (Load A).';
      }
      if (!shut) renderDiag();
      if (failure) throw failure;
      return def;
    });
  }
  // Dev/mock buttons + keyboard: error already surfaced in #status
  // (dev HUD); swallow here only to avoid unhandled rejections.
  function safeLoad(def) { return load(def).catch(function () { return null; }); }

  var zoneScripts={city:'zones/city.js',residential:'zones/residential.js',military:'zones/military.js','procedural-test':'zones/procedural-test.js','procedural-mp-test':'zones/procedural-mp-test.js','procedural-zone3-c':'zones/procedural-zone3-c.js','procedural-zone3-mixed':'zones/procedural-zone3-mixed.js','military-export':'zones/military-export.js'}; // Proof A/B + Zone3C staging only
  var zoneGlobals={city:'CityZone',residential:'ResidentialZone',military:'MilitaryZone','procedural-test':'ProceduralTestZone','procedural-mp-test':'ProceduralMpTestZone','procedural-zone3-c':'ProceduralZone3CZone','procedural-zone3-mixed':'ProceduralZone3MixedZone','military-export':'MilitaryExportZone'}; // Proof A/B + Zone3C staging only
  var zoneLoading={};
  function ensureZone(id){
    if(!zoneScripts[id])return Promise.reject(new Error('unknown zone: '+id));
    if(window[zoneGlobals[id]])return Promise.resolve(window[zoneGlobals[id]]);
    if(zoneLoading[id])return zoneLoading[id];
    if(statusEl)statusEl.textContent='Loading '+id+'...';
    zoneLoading[id]=new Promise(function(resolve,reject){
      var sc=document.createElement('script');
      sc.src=zoneScripts[id]+'?v=20261226v21';
      function drop(){delete zoneLoading[id];if(sc.parentNode&&sc.parentNode.removeChild)sc.parentNode.removeChild(sc);}
      sc.onload=function(){if(window[zoneGlobals[id]])resolve(window[zoneGlobals[id]]);else{drop();reject(new Error(id+' script loaded but zone missing'));}};
      sc.onerror=function(){drop();reject(new Error(id+' script failed to load — check connection and retry'));};
      document.head.appendChild(sc);
    });
    return zoneLoading[id];
  }
  // [JOHNNY FIVE] Menu selection lock (Aaron Dec 23): first tap wins.
  // The lock is held for the WHOLE load — zone script fetch AND the
  // awaited engine unload/load transition — and the campaign menu stays
  // visible until the zone is actually active. Releasing the lock (or
  // hiding the menu) right after calling load() let extra taps queue a
  // different zone behind the transition and hid load failures behind
  // a blank canvas. On failure the menu reopens with a visible ERROR
  // in #camp-status (the dev #status HUD is hidden for players).
  var zoneSelecting=null;
  function setZoneButtonsDisabled(disabled){
    ['camp-city','camp-residential','camp-military','camp-next','camp-again',
     'camp-menu','campReset','city','residential','military',
     'a','b','r','f','recover'].forEach(function(bid){
      var b=document.getElementById(bid); if(b) b.disabled=disabled;
    });
  }
  function loadZoneById(id){
    if(zoneSelecting||shut) return Promise.resolve(null);
    zoneSelecting=id; setZoneButtonsDisabled(true);
    var st=document.getElementById('camp-status');
    if(st) st.textContent='Loading '+id+'...';
    return ensureZone(id)
      .then(function(def){ return load(def); }) // await engine transition
      .then(function(def){
        zoneSelecting=null;
        if(shut) return def;
        setZoneButtonsDisabled(false);
        campHide(); campRender(); // re-applies locked-zone disabled state
        return def;
      })
      .catch(function(e){
        zoneSelecting=null;
        if(shut) return null;
        setZoneButtonsDisabled(false);
        campShow('ERROR: '+e.message+' — tap a zone to retry.');
        throw e;
      });
  }
  // Click/keyboard/boot callers: failure already shown in the menu.
  function startZone(id){ return loadZoneById(id).catch(function(){ return null; }); }
  function bind(id, fn) { var el = document.getElementById(id); if (el) listen(el, 'click', fn); }
  bind('a', function () { safeLoad(window.MockZones.A); });
  bind('b', function () { safeLoad(window.MockZones.B); });
  bind('r', function () { if (current) safeLoad(current); });
  bind('f', function () { safeLoad(window.MockZones.Fail); });
  bind('recover', function () { safeLoad(window.MockZones.A); });
  bind('city', function () { startZone('city'); });
  bind('residential', function () { startZone('residential'); });
  bind('military', function () { startZone('military'); });
  bind('pause', function () { paused = !paused; renderDiag(); });

  // [JOHNNY FIVE] Campaign v2.0 (Aaron Dec 17): GitHub engine build is
  // primary; Studio is backup. Zones locked until previous completed,
  // and locked/unbuilt zones are HIDDEN from players (Aaron Dec 17
  // 14:21) — only unlocked zones appear in the menu. ?dev=1 test mode
  // may show all zones for testing.
  var bootSearch = (window.location && window.location.search) || '';
  var devMode = /[?&]dev=1\b/.test(bootSearch);
  // [JOHNNY FIVE] Zone 3 public release (Aaron Dec 26): chronological
  // Zone 1 -> Zone 2 -> Zone 3. Zone 3 unlocks after Zone 2 complete;
  // no campaign flag gate. Zone 4 remains hidden/dev-only.
  var CAMP_KEY='pz_campaign_v15';
  var camp={city:false,residential:false,military:false};
  try{var saved=JSON.parse(window.localStorage.getItem(CAMP_KEY)||'null');if(saved){camp.city=!!saved.city;camp.residential=!!saved.residential;camp.military=!!saved.military;}}catch(e){}
  function campSave(){try{window.localStorage.setItem(CAMP_KEY,JSON.stringify(camp));}catch(e){}}
  // [JOHNNY FIVE] Comic viewer v2.1 (Aaron Dec 26): tap-through panel
  // sequences with game-text captions, SKIP, progress dots, STORY replay.
  // Plays once before first Zone 1 entry; panels load only when opened.
  var COMIC_KEY='pz_comic_v21';
  var comicSeen={};
  try{comicSeen=JSON.parse(window.localStorage.getItem(COMIC_KEY)||'{}')||{};}catch(e){comicSeen={};}
  function comicSave(){try{window.localStorage.setItem(COMIC_KEY,JSON.stringify(comicSeen));}catch(e){}}
  var COMICS={
    opening:{title:'PATIENT ZERO: BIOHAZARD \u2014 THE BEGINNING',panels:[
      {img:'comic/opening-01-lab-awakening.webp',cap:'They made him in a lab. They called him Patient Zero.'},
      {img:'comic/opening-02-escape.webp',cap:'The cure failed. The weapon worked.'},
      {img:'comic/opening-03-army-rises.webp',cap:"He didn't escape alone. He brought an army with him."},
      {img:'comic/opening-04-live-city.webp',cap:'He came out hunting the ones who made him. The city was in the way.'},
      {img:'comic/opening-05-city-alive.webp',cap:'A living city. Thousands of people. Every one of them his to take.'},
      {img:'comic/opening-06-title.webp',cap:'Infect. Mutate. Take the city.',big:true}]},
    city:{title:'ZONE 1 \u2014 THE CITY',panels:[
      {img:'comic/zone1-01-normal-day.webp',cap:'Zone 1 \u2014 The City. It started here.'},
      {img:'comic/zone1-02-first-clash.webp',cap:'They thought it was a riot.'},
      {img:'comic/zone1-03-rooftop.webp',cap:"It wasn't. Start the outbreak."}]}
  };
  var comicQueue=null,comicSeq=null,comicIdx=0,comicDone=null;
  function comicRender(){
    var p=comicSeq.panels[comicIdx];
    campEl('comicTitle').textContent=comicSeq.title;
    campEl('comicImg').src=p.img;
    campEl('comicCaption').textContent=p.cap;
    campEl('comicBigTitle').style.display=p.big?'block':'none';
    campEl('comicCount').textContent='PANEL '+(comicIdx+1)+' OF '+comicSeq.panels.length;
    var dots='';for(var i=0;i<comicSeq.panels.length;i++)dots+='<span class="cdot'+(i===comicIdx?' on':'')+'"></span>';
    campEl('comicDots').innerHTML=dots;
    var nxt=comicSeq.panels[comicIdx+1];if(nxt){var im=new Image();im.src=nxt.img;}
  }
  function comicEnd(){
    campEl('comicOverlay').classList.add('hidden');
    comicQueue=null;comicSeq=null;
    var d=comicDone;comicDone=null;if(d)d();
  }
  function comicNextSeq(){
    if(!comicQueue||!comicQueue.length){comicEnd();return;}
    comicSeq=COMICS[comicQueue.shift()];comicIdx=0;comicRender();
  }
  function comicAdvance(){
    if(!comicSeq)return;
    if(comicIdx<comicSeq.panels.length-1){comicIdx++;comicRender();}
    else comicNextSeq();
  }
  function playComic(seqKeys,done){
    comicQueue=seqKeys.slice();comicDone=done||null;
    campEl('comicOverlay').classList.remove('hidden');
    comicNextSeq();
  }
  bind('comicFrame',function(){comicAdvance();});
  bind('comicSkip',function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();comicEnd();});
  bind('camp-story',function(){playComic(['opening','city'],null);});
  function campEl(id){return document.getElementById(id);}
  function campRender(msg){
    var menu=campEl('campaign'); if(!menu) return;
    var city=campEl('camp-city'), res=campEl('camp-residential'), mil=campEl('camp-military'), bio=campEl('camp-biocorp'), z3c=campEl('camp-zone3c');
    var cs=campEl('camp-city-sub'), rs=campEl('camp-residential-sub'), ms=campEl('camp-military-sub'), st=campEl('camp-status');
    function campVis(el,show){if(el&&el.classList)el.classList[show?'remove':'add']('hidden');}
    // Hidden zones (Aaron Dec 17): players see only unlocked zones;
    // ?dev=1 test mode shows all. City is always visible.
    campVis(city, true);
    campVis(res, devMode || camp.city);
    campVis(mil, devMode || camp.residential); // unlock after Zone 2
    campVis(bio, devMode);
    campVis(z3c, devMode); // Zone3C staging dev entry only
    if(z3c) z3c.disabled=!!zoneSelecting||!devMode;
    // Selection lock wins over unlock state on every render, so a
    // campRender mid-load (win timer, completion) cannot re-enable taps.
    if(city) city.disabled=!!zoneSelecting;
    if(res) res.disabled=!!zoneSelecting||!(devMode||camp.city);
    if(mil) mil.disabled=!!zoneSelecting||!(devMode||camp.residential);
    ['camp-next','camp-again','camp-menu','campReset'].forEach(function(bid){
      var b=campEl(bid); if(b) b.disabled=!!zoneSelecting;
    });
    if(cs) cs.textContent=camp.city?'Completed — play again':'Start the outbreak';
    if(rs) rs.textContent=camp.residential?'Completed — play again':(camp.city?'Unlocked — continue the outbreak':'Locked — complete Zone 1');
    if(ms) ms.textContent=camp.military?'Completed — play again':(camp.residential?'Unlocked — breach the base':'Locked — complete Zone 2');
    if(st) st.textContent=msg||(camp.military?'Campaign v2.1 — Zones 1-3 complete.':camp.residential?'Campaign v2.1 — Zone 3 Military unlocked.':'Campaign v2.1');
  }
  function campCard(){var m=campEl('campaign');return m&&m.querySelector?m.querySelector('.camp-card'):null;}
  function campShow(msg){var m=campEl('campaign');if(m&&m.classList)m.classList.remove('hidden');var c=campCard();if(c&&c.classList)c.classList.remove('win-mode');campRender(msg);}
  function campHide(){var m=campEl('campaign');if(m&&m.classList)m.classList.add('hidden');}
  // [JOHNNY FIVE] Win flow (Aaron Dec 17): end of every zone offers
  // CONTINUE — NEXT ZONE and PLAY AGAIN. Zone 3 is the v2.1 end:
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
    } else if(zid==='military'||zid==='military-export'){
      if(title)title.textContent='ZONE 3 COMPLETE!';
      if(msg)msg.textContent='The base has fallen. Campaign v2.1 complete.';
      if(next)next.classList.add('hidden');
      if(asub)asub.textContent='Replay Zone 3 — Military Base';
    } else if(zid==='city'){
      if(title)title.textContent='ZONE 1 COMPLETE!';
      if(msg)msg.textContent='The City has fallen. The outbreak spreads to the next zone.';
      if(next&&next.classList)next.classList.remove('hidden');
      if(nsub)nsub.textContent='Zone 2 — Residential unlocked';
      if(asub)asub.textContent='Replay Zone 1 — City';
    }else{
      if(title)title.textContent='CAMPAIGN COMPLETE';
      if(msg)msg.textContent='Zone 2 has fallen. The outbreak is total — campaign v2.1 complete.';
      if(next&&next.classList)next.classList.add('hidden');
      if(asub)asub.textContent='Replay Zone 2 — Residential';
    }
    campRender(zid==='city'?'Zone 1 complete — Zone 2 Residential unlocked!':zid==='residential'?'Zone 2 complete — Zone 3 Military unlocked!':'Zone 3 complete — campaign v2.1 complete.');
  }
  var campWinShown={};
  function campComplete(zoneId){
    if(zoneId==='city') camp.city=true;
    if(zoneId==='residential') camp.residential=true;
    if(zoneId==='military'||zoneId==='military-export') camp.military=true;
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
  function campStartId(id){if(zoneSelecting)return;campWinShown[id]=false;startZone(id);}
  bind('camp-city',function(){if(!comicSeen.cityIntro){comicSeen.cityIntro=true;comicSave();playComic(['opening','city'],function(){campStartId('city');});}else campStartId('city');});
  bind('camp-residential',function(){if(devMode||camp.city)campStartId('residential');});
  bind('camp-military',function(){if(camp.residential)campStartId('military-export');else if(devMode)campStartId('military');});
  bind('camp-zone3c',function(){if(devMode)campStartId('procedural-zone3-mixed');}); // Mixed staging dev entry
  bind('camp-next',function(){
    // Proof A follow-up STAGING ONLY: ?proofaContinue=procedural-test routes
    // the real Zone 2 win-screen CONTINUE into the procedural test runtime.
    // Absent that exact query param, campaign routing is unchanged.
    if(campWinZone==='residential'&&camp.residential&&/[?&]proofaContinue=procedural-test\b/.test(bootSearch))campStartId('procedural-test');
    else if(campWinZone==='residential'&&camp.residential&&/[?&]zone3cContinue=procedural-zone3-c\b/.test(bootSearch))campStartId('procedural-zone3-c'); // Zone3C staging CONTINUE override
    else if(campWinZone==='city'&&camp.city)campStartId('residential');
    else if(campWinZone==='residential'&&camp.residential)campStartId('military-export');
  });
  bind('camp-again',function(){campStartId(campWinZone||'city');});
  bind('camp-menu',function(){if(!zoneSelecting)campShow();});
  bind('campReset',function(){if(zoneSelecting)return;camp={city:false,residential:false,military:false};campWinZone=null;campSave();comicSeen={};comicSave();campShow('Progress reset — Campaign v2.1');});


  // Item 26: one keyboard listener + one pointer listener for shell lifetime;
  // never re-registered per zone, so transitions cannot accumulate duplicates.
  listen(window, 'keydown', function (e) {
    if (shut) return;
    inputCount++;
    // Selection lock covers the keyboard too: no mock/zone load may
    // queue behind an in-flight zone transition.
    if (zoneSelecting) { renderDiag(); return; }
    if (current && current.hidesShellUi) { renderDiag(); return; }
    if (e.key === '1') safeLoad(window.MockZones.A);
    else if (e.key === '3') startZone('city');
    else if (e.key === '4') startZone('residential');
    else if (e.key === '5') startZone('military');
    else if (e.key === '2') safeLoad(window.MockZones.B);
    else if (e.key === 'r' || e.key === 'R') { if (current) safeLoad(current); }
    else if (e.key === 'f' || e.key === 'F') safeLoad(window.MockZones.Fail);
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
  var bootReq = (/[?&]zone=(military-export|military|zone3|residential|city|procedural-zone3-mixed|procedural-zone3-c|procedural-mp-test|procedural-test)\b/.exec(bootSearch)||[])[1] || null; // Proof A/B + Zone3C staging only
  if (bootReq==='zone3') bootReq='military';
  // [JOHNNY FIVE] Direct-to-gameplay links (Aaron Dec 23): ?zone=military&play=1
  // skips menu AND zone intro, landing straight in gameplay. Without play=1
  // the campaign menu / zone intro behave exactly as before.
  var bootPlay = /[?&]play=1\b/.test(bootSearch);
  function autoStartZone(){
    // Called only AFTER the awaited zone transition resolves, so the
    // start button/handler already exist: click once, then just poll
    // for the overlay to hide (repeated clicks could re-enter start).
    var tries = 0, clicked = false;
    var iv = setInterval(function () {
      if (shut) { clearInterval(iv); return; }
      tries++;
      var btn = null, overlay = null;
      var hosts = zoneMount ? zoneMount.querySelectorAll('*') : [];
      for (var i = 0; i < hosts.length; i++) {
        var sr = hosts[i].shadowRoot;
        if (sr) { btn = sr.getElementById('btnStart'); overlay = sr.getElementById('startOverlay'); if (btn) break; }
      }
      if (!btn) { btn = document.getElementById('btnStart'); overlay = document.getElementById('startOverlay'); }
      if (overlay && overlay.classList.contains('hidden')) { clearInterval(iv); return; }
      if (btn && !clicked) { clicked = true; btn.click(); }
      if (tries >= 75) clearInterval(iv);
    }, 200);
  }
  campRender();
  if (bootReq) {
    // Direct link: menu stays up (locked, "Loading …") until the zone
    // is active; play=1 auto-start runs only on success. On failure
    // loadZoneById has already reopened the menu with a visible ERROR.
    var bootLoad = loadZoneById(bootReq);
    if (bootPlay) bootLoad.then(function (def) { if (def) autoStartZone(); }).catch(function () {});
    else bootLoad.catch(function () {});
  }
  else if (devMode) { campHide(); safeLoad(window.MockZones.A); }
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
  window.PatientZeroCampaign = { state: function(){return {city:camp.city,residential:camp.residential,military:camp.military};}, complete: campComplete, show: campShow, showWin: campShowWin, version: '2.1', devMode: devMode, visibleZones: function(){var v=['city'];if(devMode||camp.city)v.push('residential');if(devMode||camp.residential)v.push('military');if(devMode)v.push('biocorp');return v;} }; // staging candidates load only by explicit direct zone route; never appear in campaign progression
  window.PatientZeroShell = { engine: engine, queue: queue, load: load, loadZoneById: loadZoneById, scene: scene,
    renderer: renderer, camera: camera, canvas: canvas,
    currentDiagnostics: function () { return current && current.diagnostics ? current.diagnostics() : null; },
    currentTestHooks: function () { return current && current.testHooks ? current.testHooks() : null; },
    currentZoneId: function () { return current ? current.id : null; },
    shutdown: shellShutdown,
    diagnostics: function () { return { shut: shut, zoneSelecting: zoneSelecting, shellListeners: shellListeners.length, engine: engine.diagnostics() }; } };
})();
