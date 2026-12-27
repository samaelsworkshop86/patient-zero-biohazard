// [JOHNNY FIVE] Comic viewer v2.1 proof, 2026-12-26 (Aaron go-ahead).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'comic-v21-2026-12-26');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.glb':'model/gltf-binary', '.jpg':'image/jpeg', '.webp':'image/webp' };
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p,(e,d)=>{ if(e){res.writeHead(404);res.end('nf');}
    else { res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}); res.end(d); } });
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const dbg = 9377;
const proc = spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox',
  '--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars',
  '--window-size=844,390',`--remote-debugging-port=${dbg}`,'about:blank'],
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
await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:2,mobile:true});
const evl=async expr=>{ const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
  if(r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1600));
  return r.result?.result?.value; };
async function shot(name){ await sleep(650);
  const s=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));
  return 'evidence/comic-v21-2026-12-26/'+name+'.png'; }
const out={};

// 1) Fresh load: menu has STORY button + v2.1
await send('Page.navigate',{url:base});
await sleep(2500);
out.menu = await evl(`({storyBtn:!!document.getElementById('camp-story'), status:document.getElementById('camp-status').textContent, title:document.title, comicHidden:document.getElementById('comicOverlay').classList.contains('hidden')})`);
out.shots=[await shot('01-menu-story-button')];

// 2) Tap Zone 1 -> comic opens at Opening panel 1
await evl(`document.getElementById('camp-city').click(); 'ok'`);
await sleep(1200);
out.panel1 = await evl(`({hidden:document.getElementById('comicOverlay').classList.contains('hidden'), title:document.getElementById('comicTitle').textContent, cap:document.getElementById('comicCaption').textContent, count:document.getElementById('comicCount').textContent, img:document.getElementById('comicImg').getAttribute('src'), dots:document.querySelectorAll('.cdot').length})`);
out.shots.push(await shot('02-comic-opening-panel1'));

// 3) Advance through all 9 panels -> comic closes and Zone 1 loads
for(let i=0;i<9;i++){ await evl(`document.getElementById('comicFrame').click(); 'ok'`); await sleep(450); }
out.afterComic = await evl(`({comicHidden:document.getElementById('comicOverlay').classList.contains('hidden'), seen:JSON.parse(localStorage.getItem('pz_comic_v21')||'{}')})`);
let zoneReady=false;
for(let i=0;i<60;i++){ if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='city'`)) { zoneReady=true; break; } await sleep(400); }
out.zone1Loaded = zoneReady;
out.shots.push(await shot('03-after-comic-zone1'));

// 4) Back at menu: STORY replay opens comic, SKIP returns to menu
await send('Page.navigate',{url:base});
await sleep(2200);
await evl(`document.getElementById('camp-story').click(); 'ok'`);
await sleep(900);
out.storyOpen = await evl(`({hidden:document.getElementById('comicOverlay').classList.contains('hidden'), count:document.getElementById('comicCount').textContent})`);
await evl(`document.getElementById('comicSkip').click(); 'ok'`);
await sleep(500);
out.afterSkip = await evl(`({comicHidden:document.getElementById('comicOverlay').classList.contains('hidden'), menuVisible:getComputedStyle(document.getElementById('campaign')).display})`);

// 5) Second Zone 1 entry: no comic (seen flag), straight to zone
await evl(`document.getElementById('camp-city').click(); 'ok'`);
await sleep(1200);
out.secondEntry = await evl(`({comicHidden:document.getElementById('comicOverlay').classList.contains('hidden')})`);

out.pageErrors = pageErrors;
console.log(JSON.stringify(out,null,2));
proc.kill(); server.close(); process.exit(0);
