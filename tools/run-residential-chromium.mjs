// [JOHNNY FIVE] Real Chromium evidence for Residential extraction (exact Dec 13 Zone 2 v1.7 export).
// Serves this package, boots index.html?zone=residential in headless Chromium and verifies:
//  - single WebGL context: Residential on engine renderer/scene/camera, one
//    light-DOM canvas, engine canvas visible and never moved to shadow DOM
//  - real gameplay through verbatim button handlers: Start -> infection
//    (outbreak) -> Infector mutation -> grenade -> police response ->
//    game over -> restart. Scenario setup only via testHooks
//    (teleport/grantBiomass/setPlayerHp); mechanics are the real code.
//  - repeated Residential -> City -> Mock -> Residential transitions with cleanup/resource
//    counts returning to baseline, then shell shutdown.
// Writes evidence/residential-chromium-results.json + evidence/residential-chromium.png.
// Honest limit: desktop headless Chromium (SwiftShader), not Aaron's phone;
// WP36/WP56 performance/feel/touch NOT RUN.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME ||
  (process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const sha256 = f => crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(root, f))).digest('hex');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end('nf'); }
    else { res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'text/plain' }); res.end(d); }
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html?zone=residential`;
const dbg = 9342;
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu-sandbox',
  '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
  `--remote-debugging-port=${dbg}`, '--window-size=1280,800', 'about:blank'],
  { stdio: ['ignore', 'pipe', 'pipe'] });
let chromeErr = ''; proc.stderr.on('data', d => chromeErr += d);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getJSON = async u => (await fetch(u)).json();
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await getJSON(`http://127.0.0.1:${dbg}/json/list`); break; }
  catch { await sleep(200); }
}
const version = await getJSON(`http://127.0.0.1:${dbg}/json/version`);
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map(); const pageErrors = []; let stage = 'boot';
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown')
    pageErrors.push({ stage, msg: m.params.exceptionDetails?.exception?.description || 'exception',
      stack: (m.params.exceptionDetails?.stackTrace?.callFrames || [])
        .map(f => f.functionName + '@' + f.lineNumber).slice(0, 6) });
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
    pageErrors.push({ stage, msg: m.params.entry.text });
};
const send = (method, params = {}) => new Promise(res => {
  const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Page.navigate', { url });
async function evalJs(expr) {
  const r = await send('Runtime.evaluate',
    { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails)
    throw new Error('page evaluate failed: ' +
      JSON.stringify(r.result.exceptionDetails).slice(0, 800));
  return r.result?.result?.value;
}
async function waitFor(label, expr, timeoutMs = 30000) {
  const t0 = Date.now();
  for (;;) {
    const v = await evalJs(expr);
    if (v) return v;
    if (Date.now() - t0 > timeoutMs) throw new Error('timeout waiting for ' + label);
    await sleep(400);
  }
}
const snap = () => evalJs(`(() => {
  const host = document.querySelector('.residential-zone-host');
  const sr = host && host.shadowRoot;
  const canvas = document.getElementById('c');
  const rect = canvas ? canvas.getBoundingClientRect() : null;
  return {
    status: document.getElementById('status')?.textContent,
    state: window.PatientZeroShell?.engine?.state,
    zone: window.PatientZeroShell?.currentZoneId?.(),
    diag: window.PatientZeroShell?.currentDiagnostics?.(),
    engineDiag: window.PatientZeroShell?.engine?.diagnostics?.(),
    zoneActiveClass: document.body.classList.contains('city-active'),
    sceneChildren: window.PatientZeroShell?.scene?.children?.length,
    cameraFov: window.PatientZeroShell?.camera?.fov,
    rendererInfo: window.PatientZeroShell?.renderer?.info ? {
      geometries: window.PatientZeroShell.renderer.info.memory.geometries,
      textures: window.PatientZeroShell.renderer.info.memory.textures,
      drawCalls: window.PatientZeroShell.renderer.info.render.calls,
      triangles: window.PatientZeroShell.renderer.info.render.triangles
    } : null,
    lightDomCanvases: [...document.querySelectorAll('canvas')].map(c => c.id),
    canvasParentIsBody: canvas ? canvas.parentNode === document.body : null,
    canvasDisplay: canvas ? getComputedStyle(canvas).display : null,
    canvasRect: rect ? { w: Math.round(rect.width), h: Math.round(rect.height) } : null,
    shadowCanvases: sr ? [...sr.querySelectorAll('canvas')].map(c => c.id) : null,
    hosts: document.querySelectorAll('.residential-zone-host,.city-zone-host').length,
    shadowStartCard: (() => {
      const el = sr && sr.getElementById('startOverlay');
      return el ? el.textContent.replace(/\\s+/g,' ').slice(0,120) : null;
    })(),
    shadowHumans: (() => {
      const el = sr && sr.getElementById('humansNum');
      return el ? el.textContent : null;
    })()
  };
})()`);
const clickShadow = btnId => evalJs(
  `document.querySelector('.residential-zone-host').shadowRoot.getElementById('${btnId}').click(); 'clicked ${btnId}'`);
const diagExpr = cond =>
  `(() => { const d = window.PatientZeroShell?.currentDiagnostics?.(); return d && (${cond}) ? d : null; })()`;

const results = { url, chrome: version.Browser, files: {}, gameplay: {}, transitions: [] };
for (const f of ['index.html', 'engine/core.js', 'engine/shell.js', 'zones/mock.js', 'zones/city.js', 'zones/residential.js'])
  results.files[f] = sha256(f);

// --- Boot Residential (demo attract) on the engine renderer ---
await waitFor('residential boot', diagExpr('d.totalHumans + d.infected === 150 && d.frames > 2'), 60000);
await sleep(1500);
results.residentialBoot = await snap();

// --- Gameplay: Start through restart via real button handlers ---
stage = 'start';
await clickShadow('btnStart');
results.gameplay.started = await waitFor('start',
  diagExpr('d.demo === false && d.running === true && d.totalHumans === 150 && d.infected === 0'));
// Drivers 20 composition + traffic evidence (Aaron 2026-12-16).
results.gameplay.trafficStart = await evalJs(`(() => {
  const d = window.PatientZeroShell.currentDiagnostics();
  return { totalHumans: d.totalHumans, onFoot: d.onFoot, kinds: d.kinds,
    drivers: d.drivers, traffic: d.traffic, trafficKinds: d.trafficKinds,
    policeTotal: d.policeTotal, kids: d.kids, playgroundKids: d.playgroundKids,
    playgroundSlots: d.playgroundSlots,
    minTrafficCenterGap: d.minTrafficCenterGap,
    trafficPositions: d.trafficPositions };
})()`);
results.gameplay.nearTraffic = await evalJs(
  `window.PatientZeroShell.currentTestHooks().teleportPlayerNearTraffic()`);
await sleep(700);
const trafficShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(root, 'evidence', 'residential-traffic.png'),
  Buffer.from(trafficShot.result.data, 'base64'));

// Front-facing character evidence (exact Zone 2 character).
await evalJs(`window.PatientZeroShell.currentTestHooks().setPlayerDir(Math.PI / 2)`);
await sleep(700);
const charShot = await send('Page.captureScreenshot', { format: 'png' });
fs.mkdirSync(path.join(root, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(root, 'evidence', 'residential-character.png'),
  Buffer.from(charShot.result.data, 'base64'));

// A6 denied feedback (biomass 0) + A8 infect miss, before outbreak.
stage = 'denied-miss';
await clickShadow('btnRunner');
results.gameplay.deniedClass = await evalJs(
  `document.querySelector('.residential-zone-host').shadowRoot.getElementById('btnRunner').classList.contains('denied')`);
results.gameplay.emptySpot = await evalJs(`window.PatientZeroShell.currentTestHooks().teleportPlayerToEmptySpot()`);
results.gameplay.infectMiss = await evalJs(`(() => {
  document.querySelector('.residential-zone-host').shadowRoot.getElementById('btnInfect').click();
  const d = window.PatientZeroShell.currentDiagnostics();
  return { ringMissT: d.ringMissT, infected: d.infected };
})()`);

results.gameplay.teleportHuman = await evalJs(
  `window.PatientZeroShell.currentTestHooks().teleportPlayerToNearest('human')`);
stage = 'infect';
await clickShadow('btnInfect');
results.gameplay.infected = await waitFor('infection',
  diagExpr('d.infected >= 1 && d.outbreakStarted === true'));
// A3 police warning: timer running, no police shots yet.
results.gameplay.policeWarning = await evalJs(`(() => {
  const d = window.PatientZeroShell.currentDiagnostics();
  return { policeWarnT: d.policeWarnT, humanShots: d.humanShots };
})()`);

results.gameplay.grantForMutate = await evalJs(
  `window.PatientZeroShell.currentTestHooks().grantBiomass(30)`);
results.gameplay.teleportZombie = await evalJs(
  `window.PatientZeroShell.currentTestHooks().teleportPlayerToNearest('zombie')`);
stage = 'mutate';
await clickShadow('btnInfector');
results.gameplay.mutated = await waitFor('infector mutation',
  diagExpr('(d.zombieClasses.infector || 0) >= 1 && d.mutateHighlights >= 1'));

await evalJs(`window.PatientZeroShell.currentTestHooks().grantBiomass(20)`);
const bioBeforeGrenade = (await snap()).diag.biomass;
stage = 'grenade';
await clickShadow('btnGrenade');
results.gameplay.grenade = await waitFor('grenade',
  diagExpr(`d.biomass <= ${bioBeforeGrenade} - 5 || d.grenades > 0 || d.gasClouds > 0`));
results.gameplay.bioBeforeGrenade = bioBeforeGrenade;

// Police response: isolate a real police shot from test-runner timing and
// player death. The game uses a 2.6-second warning hold before officers fire;
// under SwiftShader, wall-clock time can advance much faster than simulation dt.
// Keep the player alive while waiting, but do not alter police AI or shot counts.
stage = 'police';
await evalJs(`window.PatientZeroShell.currentTestHooks().setPlayerHp(10000)`);
results.gameplay.teleportPolice = await evalJs(
  `window.PatientZeroShell.currentTestHooks().teleportPlayerToNearest('police')`);
try {
  results.gameplay.police = await waitFor('police shots',
    diagExpr('d.humanShots > 0'), 120000);
  results.gameplay.policeShotsObserved = true;
} catch {
  results.gameplay.police = (await snap()).diag;
  results.gameplay.policeShotsObserved = false;
} finally {
  await evalJs(`window.PatientZeroShell.currentTestHooks().setPlayerHp(100)`);
}

// A2 LOS probe + shot through a building dies, player unhurt.
stage = 'los';
await evalJs(`window.PatientZeroShell.currentTestHooks().setPlayerHp(100)`);
results.gameplay.los = await evalJs(`window.PatientZeroShell.currentTestHooks().losProbe()`);
await sleep(2500);
results.gameplay.losAfter = await evalJs(`(() => {
  const d = window.PatientZeroShell.currentDiagnostics();
  return { shots: d.shots, playerHp: d.playerHp, humanHits: d.humanHits };
})()`);

// A1 damage-direction arc: hurt from north, screenshot while visible.
stage = 'damage-arc';
results.gameplay.damageArc = await evalJs(`(() => {
  const h = window.PatientZeroShell.currentTestHooks();
  const d0 = window.PatientZeroShell.currentDiagnostics();
  return h.hurtPlayerFrom(2000, 1000, 3);
})()`);
await sleep(250);
results.gameplay.damageArcOpacity = await evalJs(
  `document.querySelector('.residential-zone-host').shadowRoot.getElementById('dmgDirWrap').style.opacity`);
const arcShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(root, 'evidence', 'residential-damage-arc.png'),
  Buffer.from(arcShot.result.data, 'base64'));

const shot = await send('Page.captureScreenshot', { format: 'png' });
fs.mkdirSync(path.join(root, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(root, 'evidence', 'residential-chromium.png'),
  Buffer.from(shot.result.data, 'base64'));

stage = 'gameover';
await evalJs(`(() => { const h = window.PatientZeroShell.currentTestHooks();
  h.setPlayerHp(3); return h.hurtPlayerFrom(2000, 1000, 3); })()`);
results.gameplay.gameOver = await waitFor('game over', diagExpr('d.over === true'));
results.gameplay.overOverlayVisible = await evalJs(
  `!document.querySelector('.residential-zone-host').shadowRoot.getElementById('overOverlay').classList.contains('hidden')`);

stage = 'restart';
await clickShadow('btnRestart');
results.gameplay.restarted = await waitFor('restart',
  diagExpr('d.demo === false && d.over === false && d.totalHumans === 150 && d.infected === 0'));

// --- Repeated transitions: Residential -> City -> Mock -> Residential (x2) ---
stage = 'transitions';
for (let cycle = 0; cycle < 2; cycle++) {
  await evalJs(`window.PatientZeroShell.load(window.CityZone)`);
  await waitFor('city load', `window.PatientZeroShell.currentZoneId() === 'city'`, 60000);
  await sleep(800);
  results.transitions.push({ stage: 'city cycle ' + cycle, snap: await snap() });
  await evalJs(`window.PatientZeroShell.load(window.MockZones.A)`);
  await waitFor('mock-a', `window.PatientZeroShell.currentZoneId() === 'mock-a'`);
  await sleep(800);
  results.transitions.push({ stage: 'mock-a cycle ' + cycle, snap: await snap() });
  await evalJs(`window.PatientZeroShell.load(window.ResidentialZone)`);
  await waitFor('residential reload',
    diagExpr('d.totalHumans + d.infected === 150 && d.frames > 2'), 60000);
  await sleep(800);
  results.transitions.push({ stage: 'residential cycle ' + cycle, snap: await snap() });
}
results.residentialReload = results.transitions[results.transitions.length - 1].snap;
results.afterMockA = results.transitions.find(t => t.stage.startsWith('mock')).snap;

stage = 'shutdown';
results.shutdown = await evalJs(
  `window.PatientZeroShell.shutdown().then(() => 'ok', e => 'err:' + e.message)`);
await sleep(500);
results.afterShutdown = await evalJs(`({
  state: window.PatientZeroShell.engine.state,
  shell: window.PatientZeroShell.diagnostics(),
  sceneChildren: window.PatientZeroShell.scene.children.length,
  hosts: document.querySelectorAll('.residential-zone-host,.city-zone-host').length,
  hostHtmlLengths: [...document.querySelectorAll('.residential-zone-host,.city-zone-host')]
    .map(h => h.shadowRoot ? h.shadowRoot.innerHTML.length : h.innerHTML.length)
})`);
results.pageErrors = pageErrors;
fs.writeFileSync(path.join(root, 'evidence', 'residential-chromium-results.json'),
  JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
ws.close(); proc.kill(); server.close();

const d = results.residentialBoot.diag || {};
const g = results.gameplay;
const mockSnaps = results.transitions.filter(t => t.stage.startsWith('mock')).map(t => t.snap);
const resSnaps = results.transitions.filter(t => t.stage.startsWith('residential')).map(t => t.snap);
const citySnaps = results.transitions.filter(t => t.stage.startsWith('city')).map(t => t.snap);
const singleContext = s => s.diag && s.diag.renderers === 1 &&
  s.diag.rendererCreations === 1 && s.diag.sceneCreations === 1 &&
  s.diag.cameraCreations === 1 && s.diag.rendererIsEngineFacade === true &&
  s.diag.sceneIsEngine === true && s.diag.cameraIsEngine === true &&
  JSON.stringify(s.lightDomCanvases) === '["c"]' &&
  s.canvasParentIsBody === true && s.canvasDisplay !== 'none' &&
  s.canvasRect.w > 0 && s.canvasRect.h > 0 &&
  JSON.stringify(s.shadowCanvases) === '["minimapCanvas"]';
const ok = results.residentialBoot.state === 'active' && results.residentialBoot.zone === 'residential' &&
  d.totalHumans + d.infected === 150 && d.frames > 0 &&
  d.playerRadius === 11 &&
  d.boundaryBuilt === true && d.playerCharacter === 'zone2-exact-v1.7' &&
  d.playerHasBeacon === false && d.playgroundKids === 7 && singleContext(results.residentialBoot) &&
  resSnaps.every(singleContext) &&
  citySnaps.every(s => s.zone === 'city' && s.diag.totalHumans + s.diag.infected === 150 &&
    s.diag.drivers === 20 && s.diag.kinds.police === 13) &&
  g.started.demo === false &&
  g.trafficStart.totalHumans === 150 && g.trafficStart.onFoot === 130 &&
  g.trafficStart.kinds.civ === 120 && g.trafficStart.kinds.police === 10 &&
  g.trafficStart.drivers === 20 && g.trafficStart.traffic === 20 &&
  g.trafficStart.trafficKinds.mailtruck === 1 && g.trafficStart.trafficKinds.garbagetruck === 1 &&
  g.trafficStart.trafficKinds.squad === 2 && g.trafficStart.policeTotal === 12 &&
  g.trafficStart.playgroundKids === 7 && g.trafficStart.kids > 0 &&
  g.restarted.drivers === 20 && g.restarted.traffic === 20 &&
  g.grenade.grenades >= 1 && g.policeShotsObserved === true &&
  g.deniedClass === true && g.infectMiss.ringMissT > 0 &&
  g.infected.infected >= 1 && g.policeWarning.policeWarnT > 0 &&
  g.policeWarning.humanShots === 0 &&
  g.los.throughBuilding === false && g.los.openRoad === true &&
  g.losAfter.playerHp === g.los.shotThroughBuilding.hpBefore &&
  Number(g.damageArcOpacity) > 0 && g.mutated.mutateHighlights >= 1 &&
  g.infected.outbreakStarted === true &&
  (g.mutated.zombieClasses.infector || 0) >= 1 &&
  g.gameOver.over === true && g.overOverlayVisible === true &&
  g.restarted.totalHumans === 150 && g.restarted.infected === 0 &&
  mockSnaps.every(s => s.zone === 'mock-a' && s.hosts === 0 &&
    s.sceneChildren === 1 && s.cameraFov === 60 &&
    s.rendererInfo.geometries <= 5 && s.rendererInfo.textures <= 2 &&
    s.engineDiag.listeners === 1 && s.engineDiag.timers === 1) &&
  resSnaps.every(s => s.diag.totalHumans + s.diag.infected === 150 &&
    s.diag.playgroundKids === 7 &&
    s.engineDiag.listeners === 0 && s.engineDiag.timers === 0 &&
    s.engineDiag.resources === 1 && s.cameraFov === 55) &&
  results.shutdown === 'ok' && pageErrors.length === 0 &&
  results.afterShutdown.hosts === 0 && results.afterShutdown.sceneChildren === 0 &&
  results.afterMockA.shadowStartCard === null;
console.log('policeShotsObserved=' + g.policeShotsObserved);
console.log('playgroundKids=' + d.playgroundKids + ' slots=' + JSON.stringify(d.playgroundSlots) +
  ' kids=' + d.kids + ' policeTotal=' + d.policeTotal);
console.log(ok ? 'RESIDENTIAL CHROMIUM PASS' : 'RESIDENTIAL CHROMIUM FAIL');
process.exit(ok ? 0 : 1);
