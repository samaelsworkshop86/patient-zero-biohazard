// [JOHNNY FIVE] Zone 3 exact-export staging Chromium evidence.
// Hidden direct route only; does not publish or unlock Zone 3.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME ||
  (process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const outDir = path.join(root, 'evidence', 'zone3-export-staging');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!p.startsWith(root)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end('nf'); }
    else { res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' }); res.end(d); }
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const dbg = 9348;
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu-sandbox',
  '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--force-device-scale-factor=1', '--window-size=788,354',
  `--remote-debugging-port=${dbg}`, 'about:blank'],
  { stdio: ['ignore', 'pipe', 'pipe'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); break; }
  catch { await sleep(200); }
}
if (!targets?.[0]) throw new Error('Chromium DevTools endpoint did not start');
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0;
const pending = new Map(), pageErrors = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown')
    pageErrors.push(m.params.exceptionDetails?.exception?.description || 'page exception');
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
    pageErrors.push(m.params.entry.text);
};
const send = (method, params = {}) => new Promise(resolve => {
  const n = ++id; pending.set(n, resolve); ws.send(JSON.stringify({ id: n, method, params }));
});
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 788, height: 354, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', {
  url: `http://127.0.0.1:${server.address().port}/index.html?zone=military-export&play=1`
});
async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error('page evaluation: ' +
    JSON.stringify(r.result.exceptionDetails).slice(0, 1000));
  return r.result?.result?.value;
}
async function waitFor(label, expression, timeout = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const v = await evalJs(expression);
    if (v) return v;
    await sleep(400);
  }
  throw new Error('timeout waiting for ' + label + '; pageErrors=' + JSON.stringify(pageErrors));
}
await waitFor('Zone 3 export active', `(() => window.PatientZeroShell?.currentZoneId?.() ===
  'military-export' && window.PatientZeroShell?.currentTestHooks?.()?.state?.())()`);
await sleep(1500);
const hooks = 'window.PatientZeroShell.currentTestHooks()';
const screenshots = [];
async function capture(name) {
  await sleep(700);
  const result = await evalJs(`(() => ({ zone: window.PatientZeroShell.currentZoneId(),
    diag: window.PatientZeroShell.currentDiagnostics(), state: ${hooks}.state(),
    render: ${hooks}.renderInfo(), breakdown: ${hooks}.renderBreakdown(), hud: (() => { const root = document.querySelector('#zone3-export-host'); const ids = ['#z3-life','#z3-bio','#z3-threat','#z3-hum','#z3-inf','#z3-stick','#z3-attack','#z3-infector','#z3-runner','#z3-mutator','#z3-brute','#z3-grenade']; const nodes = ids.map(id => root?.querySelector(id)); const rects = nodes.map(n => n ? (() => { const r=n.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })() : null); return {present: nodes.every(Boolean), ids, rects, rotatePrompt:getComputedStyle(root.querySelector('#z3-rotate')).display, debug:!!root.querySelector('#z3-fps,#z3-draws,#z3-view,#z3-hide'), text:root.innerText}; })() }))()`);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  if (!shot.result?.data) throw new Error('screenshot capture failed: ' + name);
  fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(shot.result.data, 'base64'));
  screenshots.push({ name, file: 'evidence/zone3-export-staging/' + name + '.png', result });
}
await capture('01-spawn-gate');
// [ORIN] Exercise live orientation changes without reloading the page.
const rotationChecks = [];
async function rotateViewport(width, height, expectedPrompt) {
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: false
  });
  await sleep(500);
  const check = await evalJs(`(() => {
    const host = document.querySelector('#zone3-export-host');
    const prompt = host?.querySelector('#z3-rotate');
    const ids = ['#z3-stick','#z3-attack','#z3-grenade','#z3-infector','#z3-runner','#z3-mutator','#z3-brute'];
    return {
      viewport: { width: innerWidth, height: innerHeight },
      prompt: prompt ? getComputedStyle(prompt).display : 'missing',
      pointerEvents: prompt ? getComputedStyle(prompt).pointerEvents : 'missing',
      controls: ids.every(id => !!host?.querySelector(id)),
      active: window.PatientZeroShell?.currentZoneId?.() === 'military-export' &&
        !!window.PatientZeroShell?.currentTestHooks?.()?.state?.()
    };
  })()`);
  rotationChecks.push({ expected: expectedPrompt, ...check });
  if (check.prompt !== expectedPrompt || check.pointerEvents !== 'none' ||
      !check.controls || !check.active) throw new Error('orientation transition failed: ' + JSON.stringify(check));
}
await rotateViewport(354, 788, 'flex');
await rotateViewport(788, 354, 'none');
await rotateViewport(354, 788, 'flex');
await rotateViewport(788, 354, 'none');
await rotateViewport(354, 788, 'flex');
await capture('09-portrait-spawn');
await rotateViewport(788, 354, 'none');
await evalJs(`${hooks}.setView('parade')`); await capture('02-parade-squad');
await evalJs(`${hooks}.setView('hq')`); await capture('03-headquarters');
await evalJs(`${hooks}.setView('motorpool')`); await capture('04-motor-pool');
await evalJs(`${hooks}.setView('helipad')`); await capture('05-helipad');
await evalJs(`${hooks}.setView('overview')`); await capture('06-overview');
const sim = await evalJs(`${hooks}.stepSim(5)`);
const squadAttack = await evalJs(`(() => {
  const h = ${hooks}; h.setView('parade');
  const leader = h.state().squad.find(r => r.squadRole === 'leader');
  h.teleportPlayer(leader.x, leader.z + 1);
  const beforeSevere = h.state(); const reservedAttack = h.attack();
  let attacks = 0;
  for (let i = 0; i < 70 && h.state().counts.infected < 42 && !h.state().player.dead; i++) {
    const st = h.state();
    const target = st.records.find(r => r.state === 'human' && r.role === 'unarmed' && !r.inVehicle && !r.reserved) ||
      st.records.find(r => r.state === 'human' && !r.inVehicle && !r.reserved);
    if (!target) break;
    h.teleportPlayer(target.x, target.z + 0.8);
    if (h.attack().ok) attacks++;
    h.stepSim(0.42);
  }
  const deployed = h.state();
  const deployedLeader = deployed.squad.find(r => r.squadRole === 'leader');
  h.teleportPlayer(deployedLeader.x, deployedLeader.z + 1);
  const before = h.state(); const attack = h.attack(); const after = h.state();
  return { beforeSevere: beforeSevere.counts, reservedAttack,
    reservedSergeants: beforeSevere.reservedSergeants, attacks,
    deployed: { counts: deployed.counts, sergeantsDeployed: deployed.sergeantsDeployed,
      severeEligibleUnarmed: deployed.severeEligibleUnarmed,
      severeConvertedCount: deployed.severeConvertedCount },
    before: before.counts, attack, after: after.counts, squad: after.squad,
    zombies: h.zombieList() };
})()`);
await capture('07-squad-infected');
const mutations = await evalJs(`(() => {
  const h = ${hooks}; const z = h.zombieList()[0]; if (z) h.teleportPlayer(z.x, z.z); h.giveBiomass(100);
  const out = {};
  for (const kind of ['infector','runner','mutator','brute']) {
    h.giveBiomass(100); out[kind] = h.mutate(kind);
  }
  return { out, state: h.state(), zombies: h.zombieList() };
})()`);
await capture('08-specials');
const sustained = await (async () => {
  await evalJs(`${hooks}.setView('parade')`);
  await evalJs(`(() => { window.__z3Frames = 0; window.__z3Start = performance.now();
    const tick = () => { window.__z3Frames++; if (performance.now() - window.__z3Start < 10000) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); return true; })()`);
  await sleep(10500);
  return evalJs(`(() => ({ seconds: (performance.now() - window.__z3Start) / 1000,
    frames: window.__z3Frames,
    fps: window.__z3Frames / ((performance.now() - window.__z3Start) / 1000),
    render: ${hooks}.renderInfo(), state: ${hooks}.state() }))()`);
})();
const beforeDeath = await evalJs(`${hooks}.state()`);
const lethal = await evalJs(`${hooks}.damagePlayer(100)`);
await sleep(200);
const death = await evalJs(`(() => ({ state:${hooks}.state(),
  overlay:getComputedStyle(document.querySelector('#zone3-export-host #z3-end')).display }))()`);
const afterDeathStep = await evalJs(`${hooks}.stepSim(3)`);
const afterDeath = await evalJs(`${hooks}.state()`);
const output = { viewport: await evalJs('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})'),
  rotationChecks, screenshots, sustained, sim, squadAttack, mutations, beforeDeath, lethal, death,
  afterDeathStep, afterDeath, pageErrors,
  note: 'Desktop headless Chromium/SwiftShader only. WP36 manual validation not performed.' };
fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(output, null, 2));
const first = screenshots[0].result;
const ok = screenshots.length === 9 && sustained.frames > 0 && rotationChecks.length === 6 &&
  rotationChecks.every(c => c.pointerEvents === 'none' && c.controls && c.active) && pageErrors.length === 0 &&
  first.state.counts.humans === 150 && first.state.counts.unarmed === 90 &&
  first.state.counts.mp === 25 && first.state.counts.soldier === 25 &&
  first.state.counts.sergeant === 10 &&
  first.hud.present && !first.hud.debug &&
  first.hud.text.includes('INFECT') && first.hud.text.includes('Guide') &&
  first.hud.text.includes('GRENADE') &&
  squadAttack.reservedAttack.ok === false && squadAttack.reservedSergeants === 13 && squadAttack.deployed.sergeantsDeployed && squadAttack.attack.converted === 4 && squadAttack.after.infected >= 4 &&
  lethal.hp === 0 && lethal.dead === true && lethal.frozen === true &&
  death.overlay === 'flex' && afterDeath.player.x === beforeDeath.player.x &&
  afterDeath.player.z === beforeDeath.player.z;
console.log(JSON.stringify({ captures: screenshots.map(s => s.name),
  initial: { counts: first.state.counts, render: first.render },
  sim, squadAttack: { attack: squadAttack.attack, after: squadAttack.after },
  mutations: mutations.out, sustained: { seconds: sustained.seconds, frames: sustained.frames, fps: sustained.fps, render: sustained.render }, lethal, pageErrors }, null, 2));
ws.close(); proc.kill('SIGKILL'); server.close();
console.log(ok ? 'ZONE 3 EXPORT STAGING CHROMIUM PASS' : 'ZONE 3 EXPORT STAGING CHROMIUM FAIL');
process.exit(ok ? 0 : 1);
