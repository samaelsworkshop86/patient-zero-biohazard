// [JOHNNY FIVE] BIOGRENADE bubble label proof, 2026-12-26.
// Aaron: bubble must read BIOGRENADE with 5 underneath (READY/cooldown
// replace the 5), readable and unclipped in portrait and landscape.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'biogrenade-label-2026-12-26');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.glb':'model/gltf-binary', '.jpg':'image/jpeg' };
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p,(e,d)=>{ if(e){res.writeHead(404);res.end('nf');}
    else { res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}); res.end(d); } });
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base = `http://127.0.0.1:${server.address().port}/index.html?zone=military-export&play=1`;
const dbg = 9372;
const proc = spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox',
  '--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars',
  '--window-size=390,844',`--remote-debugging-port=${dbg}`,'about:blank'],
  {stdio:['ignore','pipe','pipe']});
const sleep = ms=>new Promise(r=>setTimeout(r,ms));
let targets;
for (let i=0;i<60;i++){ try{ targets=await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); break; }catch{ await sleep(200); } }
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((res,rej)=>{ ws.onopen=res; ws.onerror=rej; });
let id=0; const pending=new Map(), pageErrors=[];
ws.onmessage=ev=>{ const m=JSON.parse(ev.data);
  if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
  else if(m.method==='Runtime.exceptionThrown') pageErrors.push(m.params.exceptionDetails?.exception?.description||'exception');
  else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error') pageErrors.push(m.params.entry.text); };
const send=(method,params={})=>new Promise(res=>{const n=++id;pending.set(n,res);ws.send(JSON.stringify({id:n,method,params}));});
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const evl=async expr=>{ const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
  if(r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1600));
  return r.result?.result?.value; };
async function shot(name){ await sleep(650);
  const s=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));
  return 'evidence/biogrenade-label-2026-12-26/'+name+'.png'; }
const H='window.PatientZeroShell.currentTestHooks()';
async function waitZone(){ for(let i=0;i<140;i++){
  if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='military-export'&&typeof window.PatientZeroShell?.currentTestHooks?.()?.state==='function'`)) return true;
  await sleep(400); } return false; }
const measure = () => evl(`(() => {
  const b=document.getElementById('z3-grenade'), r=b.getBoundingClientRect();
  const cost=b.querySelector('.z3-cost'), cr=cost.getBoundingClientRect();
  const cs=getComputedStyle(b);
  // Measure the BIOGRENADE text node itself for clipping.
  const range=document.createRange(); range.selectNodeContents(b.childNodes[0]);
  const tr=range.getBoundingClientRect();
  return { text:b.innerText.replace(/\\n/g,' / '), main:b.childNodes[0].textContent,
    sub:cost.textContent, aria:b.getAttribute('aria-label'),
    rect:{x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),
      right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1)},
    textRect:{x:+tr.x.toFixed(1),w:+tr.width.toFixed(1),right:+tr.right.toFixed(1)},
    subRect:{y:+cr.y.toFixed(1),h:+cr.height.toFixed(1)},
    fontSize:cs.fontSize, scrollW:b.scrollWidth, clientW:b.clientWidth,
    scrollH:b.scrollHeight, clientH:b.clientHeight,
    insideViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
    textInsideBubble:tr.left>=r.left&&tr.right<=r.right,
    subUnderMain:cr.top>=tr.bottom-1,
    viewport:{w:innerWidth,h:innerHeight},
    classes:b.className };
})()`);

// Portrait, no Biomass: BIOGRENADE / 5 (Aaron's screenshot state).
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:base});
if(!await waitZone()) throw new Error('zone3 not ready');
await sleep(1500);
const portraitNoBio = await measure();
const portraitShot = await shot('01-portrait-biogrenade-5');
// Affordable: BIOGRENADE / READY.
await evl(`${H}.giveBiomass(100); ${H}.stepSim(0.2,1/30)`);
await sleep(400);
const portraitReady = await measure();
const readyShot = await shot('02-portrait-biogrenade-ready');
// Cooldown: BIOGRENADE / x.xs.
await evl(`${H}.mutate('grenade'); ${H}.stepSim(0.2,1/30)`);
await sleep(400);
const portraitCooldown = await measure();
const cooldownShot = await shot('03-portrait-biogrenade-cooldown');
// Landscape, fresh load, no Biomass again.
await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:base});
if(!await waitZone()) throw new Error('zone3 landscape not ready');
await sleep(1500);
const landscapeNoBio = await measure();
const landscapeShot = await shot('04-landscape-biogrenade-5');
const counts = await evl(`${H}.state().counts`);

const fits = m => m.main==='BIOGRENADE' && m.insideViewport && m.textInsideBubble &&
  m.subUnderMain && m.scrollW<=m.clientW+1 && m.scrollH<=m.clientH+1;
const checks = {
  pageErrors: pageErrors.length===0,
  portraitNoBioExact: fits(portraitNoBio) && portraitNoBio.sub==='5',
  portraitReady: fits(portraitReady) && portraitReady.sub==='READY',
  portraitCooldown: fits(portraitCooldown) && /^\d\.\ds$/.test(portraitCooldown.sub),
  landscapeNoBioExact: fits(landscapeNoBio) && landscapeNoBio.sub==='5',
  population150: counts.humans===150,
};
const result = { generatedAt:new Date().toISOString(), checks, pageErrors,
  portraitNoBio, portraitReady, portraitCooldown, landscapeNoBio, counts,
  shots:{portraitShot,readyShot,cooldownShot,landscapeShot} };
fs.writeFileSync(path.join(outDir,'results.json'), JSON.stringify(result,null,2));
console.log(JSON.stringify({checks,portraitNoBio,portraitReady,portraitCooldown,landscapeNoBio},null,2));
ws.close(); proc.kill(); server.close();
if (!Object.values(checks).every(Boolean)) process.exit(1);
