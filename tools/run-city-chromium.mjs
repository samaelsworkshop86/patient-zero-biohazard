// [JOHNNY FIVE] Real Chromium evidence for City extraction.
// Serves this staging package, boots index.html?zone=city in headless
// Chromium, verifies the real City runtime diagnostics (150 composition),
// transitions City -> Mock A -> City, shuts down, writes
// evidence/city-chromium-results.json + evidence/city-chromium.png.
// Honest limit: desktop headless Chromium (SwiftShader), not Aaron's phone.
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
const url = `http://127.0.0.1:${server.address().port}/index.html?zone=city`;
const dbg = 9341;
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
let id = 0; const pending = new Map(); const pageErrors = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown')
    pageErrors.push(m.params.exceptionDetails?.exception?.description || 'exception');
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
    pageErrors.push(m.params.entry.text);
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
const snap = () => evalJs(`({
  status: document.getElementById('status')?.textContent,
  state: window.PatientZeroShell?.engine?.state,
  zone: window.PatientZeroShell?.currentZoneId?.(),
  diag: window.PatientZeroShell?.currentDiagnostics?.(),
  engineDiag: window.PatientZeroShell?.engine?.diagnostics?.(),
  cityActiveClass: document.body.classList.contains('city-active'),
  shadowStartCard: (() => {
    const host = document.querySelector('.city-zone-host');
    const sr = host && host.shadowRoot;
    const el = sr && sr.getElementById('startOverlay');
    return el ? el.textContent.replace(/\\s+/g,' ').slice(0,120) : null;
  })(),
  shadowHumans: (() => {
    const host = document.querySelector('.city-zone-host');
    const sr = host && host.shadowRoot;
    const el = sr && sr.getElementById('humansNum');
    return el ? el.textContent : null;
  })()
})`);

const results = { url, chrome: version.Browser, files: {} };
for (const f of ['index.html', 'engine/core.js', 'engine/shell.js', 'zones/mock.js', 'zones/city.js'])
  results.files[f] = sha256(f);

await sleep(6000);
results.cityBoot = await snap();
const shot = await send('Page.captureScreenshot', { format: 'png' });
fs.mkdirSync(path.join(root, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(root, 'evidence', 'city-chromium.png'),
  Buffer.from(shot.result.data, 'base64'));

await evalJs(`window.PatientZeroShell.load(window.MockZones.A)`);
await sleep(1500);
results.afterMockA = await snap();

await evalJs(`window.PatientZeroShell.load(window.CityZone)`);
await sleep(5000);
results.cityReload = await snap();

results.shutdown = await evalJs(
  `window.PatientZeroShell.shutdown().then(() => 'ok', e => 'err:' + e.message)`);
await sleep(500);
results.afterShutdown = await evalJs(`({
  state: window.PatientZeroShell.engine.state,
  shell: window.PatientZeroShell.diagnostics(),
  hosts: document.querySelectorAll('.city-zone-host').length,
  hostHtmlLengths: [...document.querySelectorAll('.city-zone-host')]
    .map(h => h.shadowRoot ? h.shadowRoot.innerHTML.length : h.innerHTML.length)
})`);
results.pageErrors = pageErrors;
fs.writeFileSync(path.join(root, 'evidence', 'city-chromium-results.json'),
  JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
ws.close(); proc.kill(); server.close();

const d = results.cityBoot.diag || {};
// Demo attract mode plays itself, so by snapshot time it may already have
// infected someone: humans + infected must still total exactly 150.
const ok = results.cityBoot.state === 'active' && results.cityBoot.zone === 'city' &&
  d.totalHumans + d.infected === 150 && d.drivers === 15 && d.frames > 0 &&
  d.kinds.police === 13 &&
  results.afterMockA.zone === 'mock-a' &&
  results.cityReload.zone === 'city' &&
  results.cityReload.diag.totalHumans + results.cityReload.diag.infected === 150 &&
  results.shutdown === 'ok' && pageErrors.length === 0 &&
  results.afterShutdown.hosts === 0 &&
  results.afterMockA.shadowStartCard === null;
console.log(ok ? 'CITY CHROMIUM PASS' : 'CITY CHROMIUM FAIL');
process.exit(ok ? 0 : 1);
