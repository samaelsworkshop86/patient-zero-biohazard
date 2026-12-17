// [JOHNNY FIVE] Aaron Dec 17 fix evidence: City edge barrier gaps around
// edge buildings + Residential SCHOOL sign moved inward off sidewalk.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||(process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((req,res)=>{const p=path.join(root,req.url==='/'?'index.html':req.url.split('?')[0]);fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'text/plain'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}/index.html`;
const dbg=9349; const proc=spawn(chrome,['--headless=new','--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader',`--remote-debugging-port=${dbg}`,'--window-size=540,960','about:blank'],{stdio:['ignore','pipe','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let targets;
for(let i=0;i<50;i++){try{targets=await(await fetch(`http://127.0.0.1:${dbg}/json/list`)).json();break;}catch{await sleep(200);}}
const ws=new WebSocket(targets[0].webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let id=0;const pending=new Map();const pageErrors=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')pageErrors.push(m.params.exceptionDetails?.exception?.description||'exception');};
const send=(method,params={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
const evl=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails));return r.result?.result?.value;};
const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.mkdirSync(path.join(root,'evidence'),{recursive:true});fs.writeFileSync(path.join(root,'evidence',name),Buffer.from(r.result.data,'base64'));};
await send('Page.enable');await send('Runtime.enable');
const out={};
// City east edge: buildings flush to WORLD.w; barrier must gap around them.
await send('Page.navigate',{url:base+'?zone=city'});await sleep(4500);
await evl(`document.querySelector('.city-zone-host').shadowRoot.getElementById('btnStart').click()`);await sleep(1200);
out.cityTeleport=await evl(`window.PatientZeroShell.currentTestHooks().teleportPlayerTo(4140,760)`);await sleep(2500);
await evl(`window.PatientZeroShell.currentTestHooks().teleportPlayerTo(4140,760)`);await sleep(1500);
await shot('city-edge-barrier.png');
out.cityZone=await evl(`window.PatientZeroShell.currentZoneId()`);
// Residential school sign centered on grass strip at (1118,1012) behind bike racks; player south centered looking north.
await send('Page.navigate',{url:base+'?zone=residential'});await sleep(5000);
await evl(`document.querySelector('.residential-zone-host').shadowRoot.getElementById('btnStart').click()`);await sleep(1200);
out.resTeleport=await evl(`window.PatientZeroShell.currentTestHooks().teleportPlayerTo(1118,1270)`);await sleep(2500);
await evl(`window.PatientZeroShell.currentTestHooks().teleportPlayerTo(1118,1270)`);await sleep(1500);
await shot('residential-school-sign.png');
out.resZone=await evl(`window.PatientZeroShell.currentZoneId()`);
out.pageErrors=pageErrors;
console.log(JSON.stringify(out));
const ok=out.cityZone==='city'&&out.resZone==='residential'&&pageErrors.length===0;
console.log(ok?'FIX SCREENSHOTS PASS':'FIX SCREENSHOTS FAIL');
proc.kill();server.close();process.exit(ok?0:1);
