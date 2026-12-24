// [ORIN] Zone 3 staging-only visual and death-state Chromium evidence.
// This runs against the exact branch checkout in CI. It does NOT publish or
// unlock Zone 3. Desktop SwiftShader screenshots are layout evidence only;
// WP36 Pro touch/performance approval remains Aaron's manual gate.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME ||
  (process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const outDir = path.join(root, 'evidence', 'zone3-staging');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end('nf'); }
    else { res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'text/plain' }); res.end(d); }
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const dbg = 9347;
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu-sandbox',
  '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--force-device-scale-factor=1', '--window-size=788,354',
  `--remote-debugging-port=${dbg}`, 'about:blank'],
  { stdio: ['ignore', 'pipe', 'pipe'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getJSON = async u => (await fetch(u)).json();
let targets;
for (let i = 0; i < 60; i++) {
  try { targets = await getJSON(`http://127.0.0.1:${dbg}/json/list`); break; }
  catch { await sleep(200); }
}
if (!targets?.[0]) throw new Error('Chromium DevTools endpoint did not start');
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0;
const pending = new Map();
const pageErrors = [];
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
await send('Page.navigate', {
  url: `http://127.0.0.1:${server.address().port}/index.html?zone=procedural-zone3-mixed`
});
async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error('page evaluation: ' +
    JSON.stringify(r.result.exceptionDetails).slice(0, 700));
  return r.result?.result?.value;
}
async function waitFor(label, expression, timeout = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const v = await evalJs(expression);
    if (v) return v;
    await sleep(400);
  }
  throw new Error('timeout waiting for ' + label);
}
await waitFor('Zone 3 active', `(() => window.PatientZeroShell?.currentZoneId?.() ===
  'procedural-zone3-mixed' && window.PatientZeroShell?.currentTestHooks?.()?.state?.())()`);
await sleep(1200);
const snap = async () => evalJs(`(() => {
  const shell = window.PatientZeroShell;
  const h = shell.currentTestHooks();
  const state = h.state();
  const render = h.renderInfo();
  const hud = document.getElementById('mixed-host');
  return { zone: shell.currentZoneId(), diag: shell.currentDiagnostics(),
    state, render, hudText: hud?.textContent.replace(/\\s+/g,' ').trim(),
    hudRect: (() => { const e=hud?.querySelector('#mixed-hud'); if(!e)return null;
      const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })(),
    controls: ['mx-stick','mx-actions','mx-hud'].map(id => {
      const e=hud?.querySelector('#'+id); if(!e)return null;
      const r=e.getBoundingClientRect(); return {id,x:r.x,y:r.y,w:r.width,h:r.height};
    }) };
})()`);
const screenshots = [];
async function capture(name) {
  await sleep(700);
  const result = await snap();
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  if (!shot.result?.data) throw new Error('screenshot capture failed: ' + name);
  fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(shot.result.data, 'base64'));
  screenshots.push({ name, file: 'evidence/zone3-staging/' + name + '.png', result });
}
const hooks = 'window.PatientZeroShell.currentTestHooks()';
await capture('01-spawn');
await evalJs(`${hooks}.setView('gate')`); await capture('02-gate');
await evalJs(`${hooks}.setView('parade')`); await capture('03-parade');
await evalJs(`${hooks}.setView('motorpool')`); await capture('04-motorpool');
await evalJs(`${hooks}.teleportPlayer(window.PZZone3Map.s(-62), window.PZZone3Map.s(-35))`);
await capture('05-obstacle-course');
await evalJs(`${hooks}.teleportPlayer(window.PZZone3Map.s(-60), window.PZZone3Map.s(55))`);
await capture('06-fuel-depot');
await evalJs(`${hooks}.teleportPlayer(window.PZZone3Map.s(62), window.PZZone3Map.s(-56))`);
await capture('07-helipad');
await evalJs(`${hooks}.teleportPlayer(window.PZZone3Map.s(-87), window.PZZone3Map.s(-2.5))`);
await capture('08-barracks-05');
await evalJs(`${hooks}.teleportPlayer(window.PZZone3Map.s(-75), window.PZZone3Map.s(20))`);
await capture('09-field-tents');
const beforeDeath = await evalJs(`${hooks}.state()`);
const lethal = await evalJs(`${hooks}.damagePlayer(100)`);
await sleep(200);
const death = await evalJs(`(() => ({ state:${hooks}.state(),
  overlay:getComputedStyle(document.querySelector('#mixed-host #mx-death')).display }))()`);
const afterDeathStep = await evalJs(`${hooks}.stepSim(3)`);
const afterDeath = await evalJs(`${hooks}.state()`);
const output = { viewport: await evalJs('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})'),
  screenshots, beforeDeath, lethal, death, afterDeathStep, afterDeath, pageErrors,
  note: 'Desktop headless Chromium/SwiftShader only. WP36 Pro manual validation is not performed.' };
fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(output, null, 2));
console.log(JSON.stringify({ viewport: output.viewport,
  captures: screenshots.map(s => s.name),
  final: { hp: afterDeath?.player?.hp, dead: afterDeath?.player?.dead,
    deathOverlay: death?.overlay, render: screenshots[0]?.result?.render },
  pageErrors }, null, 2));
const ok = screenshots.length === 9 && pageErrors.length === 0 &&
  lethal?.hp === 0 && lethal?.dead === true && lethal?.frozen === true &&
  death?.state?.player?.dead === true && death?.overlay === 'flex' &&
  afterDeath?.player?.hp === 0 && afterDeath?.player?.dead === true &&
  afterDeath?.player?.x === beforeDeath?.player?.x &&
  afterDeath?.player?.z === beforeDeath?.player?.z;
ws.close(); proc.kill('SIGKILL'); server.close();
console.log(ok ? 'ZONE 3 STAGING CHROMIUM PASS' : 'ZONE 3 STAGING CHROMIUM FAIL');
process.exit(ok ? 0 : 1);
