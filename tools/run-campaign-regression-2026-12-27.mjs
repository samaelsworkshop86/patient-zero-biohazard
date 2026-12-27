// [JOHNNY FIVE] Campaign v2.1 merged-path regression, 2026-12-27 (Orin Dec 27 audit item 4).
// Replaces the v1.6-era run-campaign-chromium.mjs expectations (version 1.6, 2 zones,
// no comic) with the actual v2.1 campaign: menu gating -> comic (first Zone 1 entry,
// SKIP) -> Zone 1 -> win -> Zone 2 -> win -> Zone 3 (military-export) -> population
// exactly 150 -> persistence -> reload -> dev mode -> zero page errors.
// Headless Chromium/SwiftShader: a functional regression, NOT a phone/FPS test.
// Run: node tools/run-campaign-regression-2026-12-27.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from "node:url";
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||(process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const p=path.join(root,req.url==='/'?'index.html':decodeURIComponent(req.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'text/plain'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}/index.html`;
const dbg=9349; const proc=spawn(chrome,['--headless=new','--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader',`--remote-debugging-port=${dbg}`,'--window-size=1280,800','about:blank'],{stdio:['ignore','pipe','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let targets;
for(let i=0;i<50;i++){try{targets=await(await fetch(`http://127.0.0.1:${dbg}/json/list`)).json();break;}catch{await sleep(200);}}
const ws=new WebSocket(targets[0].webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let id=0;const pending=new Map();const pageErrors=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')pageErrors.push(m.params.exceptionDetails?.exception?.description||'exception');};
const send=(method,params={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
const evl=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails));return r.result?.result?.value;};
const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});const d=path.join(root,'evidence','campaign-regression-2026-12-27');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,name),Buffer.from(r.result.data,'base64'));};
await send('Page.enable');await send('Runtime.enable');
await send('Page.navigate',{url});await sleep(2500);
await evl(`localStorage.clear()`);
await send('Page.navigate',{url});await sleep(3500);
const out={};
const vis=id=>evl(`getComputedStyle(document.getElementById('${id}')).display!=='none'`);
out.menuVisible=await evl(`!document.getElementById('campaign').classList.contains('hidden')`);
out.cityVisible=await vis('camp-city');
out.resHidden=!(await vis('camp-residential'));
out.militaryHidden=!(await vis('camp-military'));
out.visibleZonesStart=await evl(`window.PatientZeroCampaign.visibleZones().join(',')`);
out.version=await evl(`window.PatientZeroCampaign.version`);
await shot('01-menu.png');
// Zone 1 entry: comic opens first (v2.1), SKIP it, then the zone starts.
await evl(`document.getElementById('camp-city').click()`);await sleep(2500);
out.comicShown=await evl(`!!document.querySelector('#comicOverlay:not(.hidden), .comic-overlay:not(.hidden)')||!!document.getElementById('comicSkip')`);
await evl(`(document.getElementById('comicSkip')||[...document.querySelectorAll('button')].find(b=>/SKIP/i.test(b.textContent))||{click(){}}).click()`);
await sleep(5000);
out.cityZone=await evl(`window.PatientZeroShell.currentZoneId()`);
out.cityHumans=await evl(`window.PatientZeroShell.currentDiagnostics()&&window.PatientZeroShell.currentDiagnostics().totalHumans`);
await shot('02-zone1.png');
await evl(`window.PatientZeroCampaign.complete('city');window.PatientZeroCampaign.showWin('city')`);await sleep(600);
out.cityWinTitle=await evl(`document.getElementById('camp-win-title').textContent`);
out.resUnlocked=await evl(`!document.getElementById('camp-residential').disabled`);
out.persistedCity=await evl(`JSON.parse(localStorage.getItem('pz_campaign_v15')).city===true`);
// Continue to Zone 2.
await evl(`document.getElementById('camp-next').click()`);await sleep(6000);
out.resZone=await evl(`window.PatientZeroShell.currentZoneId()`);
out.resHumans=await evl(`window.PatientZeroShell.currentDiagnostics()&&window.PatientZeroShell.currentDiagnostics().totalHumans`);
await shot('03-zone2.png');
await evl(`window.PatientZeroCampaign.complete('residential');window.PatientZeroCampaign.showWin('residential')`);await sleep(600);
out.resWinTitle=await evl(`document.getElementById('camp-win-title').textContent`);
out.resWinNextVisible=await vis('camp-next');
// Continue to Zone 3 — the campaign route must load military-export.
await evl(`document.getElementById('camp-next').click()`);await sleep(14000);
out.zone3Zone=await evl(`window.PatientZeroShell.currentZoneId()`);
out.zone3Humans=await evl(`window.PatientZeroShell.currentDiagnostics()&&window.PatientZeroShell.currentDiagnostics().totalHumans`);
await shot('04-zone3.png');
out.persistedRes=await evl(`JSON.parse(localStorage.getItem('pz_campaign_v15')).residential===true`);
await send('Page.navigate',{url});await sleep(3000);
out.persistAfterReload=await evl(`!document.getElementById('camp-residential').disabled`);
out.militaryVisibleAfterReload=await vis('camp-military');
await send('Page.navigate',{url:url+'?dev=1'});await sleep(3000);
out.devVisibleZones=await evl(`window.PatientZeroCampaign.visibleZones().join(',')`);
out.pageErrors=pageErrors;
const d=path.join(root,'evidence','campaign-regression-2026-12-27');fs.mkdirSync(d,{recursive:true});
fs.writeFileSync(path.join(d,'results.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify(out,null,2));
const ok=out.menuVisible&&out.cityVisible&&out.resHidden&&out.militaryHidden&&out.visibleZonesStart==='city'&&out.version==='2.1'&&out.cityZone==='city'&&out.cityHumans>=140&&out.cityHumans<=150&&out.cityWinTitle==='ZONE 1 COMPLETE!'&&out.resUnlocked&&out.persistedCity&&out.resZone==='residential'&&out.resHumans>=140&&out.resHumans<=150&&out.resWinNextVisible&&out.zone3Zone==='military-export'&&out.zone3Humans===150&&out.persistedRes&&out.persistAfterReload&&out.militaryVisibleAfterReload&&out.devVisibleZones==='city,residential,military,biocorp'&&pageErrors.length===0;
console.log(ok?'CAMPAIGN REGRESSION 2026-12-27 PASS':'CAMPAIGN REGRESSION 2026-12-27 FAIL');
proc.kill();server.close();process.exit(ok?0:1);
