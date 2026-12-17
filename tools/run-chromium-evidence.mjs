// [JOHNNY FIVE] Real Chromium evidence runner for the P2-C shell.
// Serves this package locally, drives the actual index.html in headless
// Chromium, and writes evidence/chromium-final-results.json +
// evidence/chromium-final.png. Base commit under test is recorded from
// argv[2] (the branch head this package corrects); sha256 of every tested
// file is recorded so the exact tested revision is identifiable.
// Honest limit: desktop headless Chromium, not Aaron's phone (WP36/WP56).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseCommit = process.argv[2] || 'e441a4e55db851aa580e58092fef88a9fc0e2104';
const chrome = process.env.CHROME ||
  (process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const testedFiles = ['index.html', 'engine/core.js', 'engine/shell.js',
  'engine/three.min.js', 'zones/mock.js'];
const sha256 = f => crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(root, f))).digest('hex');

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end('nf'); }
    else { res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'text/plain' }); res.end(d); }
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
// The public default is the Campaign v1.5 menu. Lifecycle harness uses the
// explicit dev shell so its Mock A/B controls and rollback checks are present.
const url = `http://127.0.0.1:${server.address().port}/index.html?dev=1`;
const dbg = 9334;
const proxyArgs = process.env.https_proxy ? [`--proxy-server=${process.env.https_proxy}`] : [];
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu-sandbox',
  '--use-gl=swiftshader', '--enable-unsafe-swiftshader', ...proxyArgs,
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
let id = 0; const pending = new Map(); const events = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else events.push(m);
};
const send = (method, params = {}) => new Promise(res => {
  const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Page.enable'); await send('Runtime.enable');
await send('Log.enable'); await send('Network.enable');
await send('Page.navigate', { url });
async function evalJs(expr) {
  const r = await send('Runtime.evaluate',
    { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails)
    throw new Error('page evaluate failed: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 600));
  return r.result?.result?.value;
}
const snap = async () => {
  await sleep(900);
  return evalJs(`({status:document.getElementById('status')?.textContent,
    diag:document.getElementById('diag')?.textContent,
    three:typeof THREE, rev:(typeof THREE!=='undefined'?THREE.REVISION:null),
    state:window.PatientZeroShell?.engine?.state,
    zone:window.PatientZeroShell?.engine?.diagnostics?.().zoneId})`);
};
const results = {};
await sleep(2500);
results.boot = await snap();
for (const [label, btn] of [['LOAD_B', 'b'], ['RELOAD', 'r'], ['FAILURE', 'f'],
  ['RECOVER', 'recover'], ['LOAD_A', 'a']]) {
  await evalJs(`document.getElementById('${btn}').click(); true`);
  results[label] = await snap();
}
// Texture + audio zone through the real shell/engine lifecycle.
results.textureAudioZone = await evalJs(`(async () => {
  const shell = window.PatientZeroShell;
  window.__ev = { textureDispose: 0, sourceStop: 0, sourceDisconnect: 0, heldCleaned: 0 };
  const def = { id: 'texture-audio', config: {}, build(ctx) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
    const g = canvas.getContext('2d'); g.fillStyle = '#66ff88'; g.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.addEventListener('dispose', () => { window.__ev.textureDispose++; });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2),
      new THREE.MeshBasicMaterial({ map: texture }));
    ctx.scene.add(mesh);
    ctx.registerResource(() => { ctx.scene.remove(mesh); mesh.geometry.dispose(); }, 'ta geometry');
    ctx.registerResource(() => { mesh.material.dispose(); }, 'ta material');
    ctx.registerResource(() => { texture.dispose(); }, 'ta texture');
    const audioCtx = ctx.audio.context();
    window.__ev.audioCtx = audioCtx;
    const osc = audioCtx.createOscillator();
    const stop = osc.stop.bind(osc), disc = osc.disconnect.bind(osc);
    osc.stop = (...a) => { window.__ev.sourceStop++; return stop(...a); };
    osc.disconnect = (...a) => { window.__ev.sourceDisconnect++; return disc(...a); };
    osc.connect(audioCtx.destination); osc.start();
    ctx.audio.registerSource(osc);
  }, update() {}, cleanup() {} };
  await shell.load(def);
  await new Promise(r => setTimeout(r, 700));
  return { state: shell.engine.state, zone: shell.engine.diagnostics().zoneId,
    textures: shell.renderer.info.memory.textures,
    geometries: shell.renderer.info.memory.geometries,
    audioState: window.__ev.audioCtx.state };
})()`);
const shotLive = await send('Page.captureScreenshot', { format: 'png' });
if (shotLive.result?.data) fs.writeFileSync(
  path.join(root, 'evidence/chromium-texture-zone.png'),
  Buffer.from(shotLive.result.data, 'base64'));
// Shutdown during a held transition with another request queued behind it.
results.shutdownRace = await evalJs(`(async () => {
  const shell = window.PatientZeroShell;
  let release; const gate = new Promise(r => { release = r; });
  const held = shell.load({ id: 'held', config: {}, build: async ctx => {
    ctx.registerCleanup(() => { window.__ev.heldCleaned++; });
    await gate;
  }, update() {}, cleanup() {} });
  held.catch(() => {});
  await new Promise(r => setTimeout(r, 300));
  const stateDuringHeld = shell.engine.state;
  const queued = shell.load(window.MockZones.B); queued.catch(() => {});
  const pendingBeforeShutdown = shell.queue.pending;
  const statusBefore = document.getElementById('status').textContent;
  let shutdownDone = false;
  const shutdownP = shell.shutdown().then(() => { shutdownDone = true; });
  await new Promise(r => setTimeout(r, 600));
  const shutdownResolvedWhileHeld = shutdownDone;
  release();
  await shutdownP;
  await shell.shutdown(); // idempotent
  return { stateDuringHeld, pendingBeforeShutdown, shutdownResolvedWhileHeld,
    statusUnchanged: document.getElementById('status').textContent === statusBefore,
    heldCleaned: window.__ev.heldCleaned,
    textureDispose: window.__ev.textureDispose,
    sourceStop: window.__ev.sourceStop,
    sourceDisconnect: window.__ev.sourceDisconnect,
    audioState: window.__ev.audioCtx.state,
    state: shell.engine.state, shell: shell.diagnostics(),
    queuePending: shell.queue.pending,
    rendererTextures: shell.renderer.info.memory.textures,
    rendererGeometries: shell.renderer.info.memory.geometries,
    buttonsDisabled: [...document.querySelectorAll('button')].every(b => b.disabled) };
})()`);
results.viewport = await evalJs(
  `({innerWidth, innerHeight, devicePixelRatio, userAgent: navigator.userAgent})`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) fs.writeFileSync(
  path.join(root, 'evidence/chromium-final.png'),
  Buffer.from(shot.result.data, 'base64'));
const consoleEvents = events
  .filter(e => ['Runtime.consoleAPICalled', 'Runtime.exceptionThrown', 'Log.entryAdded'].includes(e.method))
  .map(e => ({ method: e.method, type: e.params?.type || null,
    text: e.params?.entry?.text || e.params?.exceptionDetails?.text ||
      (e.params?.args || []).map(a => a.value || a.description).join(' ') }));
const consoleErrors = consoleEvents.filter(e => e.method === 'Runtime.consoleAPICalled' && e.type === 'error').length;
const httpErrors = events
  .filter(e => e.method === 'Network.responseReceived' && e.params?.response?.status >= 400)
  .map(e => ({ url: e.params.response.url, status: e.params.response.status }));
const pageErrors = events.filter(e => e.method === 'Runtime.exceptionThrown').length;
const out = {
  browser: version.Browser,
  os: `${os.type()} ${os.release()} ${os.arch()}`,
  viewport: results.viewport,
  baseCommitUnderTest: baseCommit,
  testedPackage: 'local correction package built on branch head ' + baseCommit +
    ' (engine/phase2-foundation); sha256 below identify the exact tested files',
  testedFiles: Object.fromEntries(testedFiles.map(f => [f, sha256(f)])),
  url, results, consoleEvents, consoleErrors, httpErrors, pageErrors,
  phoneTest: 'WP36/WP56 NOT RUN',
  screenshot: 'evidence/chromium-final.png captured after shutdown (frozen ' +
    'pre-shutdown frame; RAF cancelled, post-shutdown UI mutation suppressed). ' +
    'evidence/chromium-texture-zone.png captured live with the texture/audio zone active.'
};
fs.writeFileSync(path.join(root, 'evidence/chromium-final-results.json'),
  JSON.stringify(out, null, 2));
console.log(JSON.stringify({ browser: out.browser, os: out.os, viewport: out.viewport,
  boot: results.boot, textureAudioZone: results.textureAudioZone,
  shutdownRace: results.shutdownRace, httpErrors, pageErrors }, null, 2));
const r = results.shutdownRace;
const ok = pageErrors === 0 && consoleErrors === 0 && httpErrors.length === 0 &&
  results.boot.state === 'active' && results.boot.zone === 'mock-a' &&
  results.LOAD_B.state === 'active' && results.LOAD_B.zone === 'mock-b' &&
  results.RELOAD.state === 'active' && results.RELOAD.zone === 'mock-b' &&
  results.FAILURE.state === 'idle' && results.FAILURE.zone === null &&
  results.RECOVER.state === 'active' && results.RECOVER.zone === 'mock-a' &&
  results.LOAD_A.state === 'active' && results.LOAD_A.zone === 'mock-a' &&
  results.textureAudioZone.textures >= 1 && results.textureAudioZone.geometries >= 1 &&
  r.stateDuringHeld === 'loading' && r.pendingBeforeShutdown >= 2 &&
  r.shutdownResolvedWhileHeld === false && r.statusUnchanged &&
  r.heldCleaned === 1 && r.textureDispose === 1 && r.sourceStop === 1 &&
  r.sourceDisconnect === 1 && r.audioState === 'suspended' /* shared AudioContext is suspended, not closed, after zone teardown */ &&
  r.state === 'shutdown' && r.queuePending === 0 && r.buttonsDisabled &&
  r.shell.shellListeners === 0 && r.shell.engine.listeners === 0 &&
  r.shell.engine.timers === 0 && r.shell.engine.cleanups === 0 &&
  r.shell.engine.resources === 0 && r.rendererTextures === 0 && r.rendererGeometries === 0;
console.log(ok ? 'CHROMIUM EVIDENCE PASS' : 'CHROMIUM EVIDENCE FAIL');
ws.close(); proc.kill('SIGKILL'); server.close();
process.exit(ok ? 0 : 1);
