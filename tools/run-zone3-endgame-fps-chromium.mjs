// [JOHNNY FIVE] Zone 3 internal fence/gate remnants proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','endgame-fps-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9362,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=412,915',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let targets;
for(let i=0;i<60;i++){try{targets=await(await fetch(`http://127.0.0.1:${dbg}/json/list`)).json();break;}catch{await sleep(200);}}
const ws=new WebSocket(targets[0].webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let id=0;const pending=new Map(),pageErrors=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')pageErrors.push(m.params.exceptionDetails?.exception?.description||'exception');else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')pageErrors.push(m.params.entry.text);};
const send=(method,params={})=>new Promise(res=>{const n=++id;pending.set(n,res);ws.send(JSON.stringify({id:n,method,params}));});
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:412,height:915,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/index.html?zone=military-export&play=1`});
const evl=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1200));return r.result?.result?.value;};
for(let i=0;i<120;i++){if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='military-export'&&!!window.PatientZeroShell?.currentTestHooks?.()?.state?.()`))break;await sleep(400);}
await sleep(1000);const H='window.PatientZeroShell.currentTestHooks()';
async function shot(name,x,z){if(x!==undefined)await evl(`${H}.teleportPlayer(${x},${z});${H}.stepSim(0.25)`);await sleep(650);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));return{file:'evidence/endgame-fps-2026-12-26/'+name+'.png',render:await evl(`${H}.renderInfo()`)};}
const runs=[];
for(const wanted of [100,120,140]){
  const seed=await evl(`${H}.seedEndgame(${wanted})`);
  const chunks=[];
  for(let k=0;k<3;k++){
    chunks.push(await evl(`(()=>{const t0=performance.now();const r=${H}.stepSim(5,1/30);const ms=performance.now()-t0;const s=${H}.state();return{ms:+ms.toFixed(1),msPerFrame:+(ms/150).toFixed(2),counts:r.counts,parts:s.parts,infectBursts:s.infectBursts,legacyZombies:s.legacyZombies,farZombies:s.farZombies,detailed:s.detailed,render:${H}.renderInfo()}})()`));
  }
  if(wanted===120){await sleep(650);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,'endgame-120-infected.png'),Buffer.from(s.result.data,'base64'));}
  runs.push({wanted,seed,chunks});
}
const all=runs.flatMap(r=>r.chunks);
const sorted=all.map(c=>c.msPerFrame).sort((a,b)=>a-b);
const checks={
  pageErrors:pageErrors.length===0,
  seededExact:runs.every(r=>r.seed.counts.infected===r.wanted&&r.seed.counts.humans+r.seed.counts.infected===150),
  sustainedInfected:runs.every(r=>r.chunks.every(c=>c.counts.infected>=90)),
  medianFrameUnder8ms:sorted[Math.floor(sorted.length/2)]<8,
  worstChunkUnder12ms:Math.max(...all.map(c=>c.msPerFrame))<12,
  renderCalls70:all.every(c=>c.render.calls<=70),
  renderTriangles65k:all.every(c=>c.render.triangles<=65000),
  detailedNearPreserved:all.some(c=>c.legacyZombies>=7),
  particlesInstancedCap:all.every(c=>c.parts<=36)
};
const result={generatedAt:new Date().toISOString(),baseline:{note:'pre-fix 120 infected sustained chunks',msPerFrame:[14.12,12.85,14.44,27.34,15.14],renderCalls:[63,102,65,64,48],renderTriangles:[66884,62728,61304,61692,57798]},runs,medianMsPerFrame:sorted[Math.floor(sorted.length/2)],checks,pageErrors,
  caveat:'Headless SwiftShader CPU/sim + render counts only; Aaron WP36 sustained FPS/heat governs.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({medianMsPerFrame:result.medianMsPerFrame,checks,runs:runs.map(r=>({wanted:r.wanted,chunks:r.chunks.map(c=>({msPerFrame:c.msPerFrame,infected:c.counts.infected,humans:c.counts.humans,dead:c.counts.dead,calls:c.render.calls,triangles:c.render.triangles}))}))},null,2));
ws.close();proc.kill('SIGKILL');server.close();
const ok=Object.values(checks).every(Boolean);
console.log(ok?'ZONE3 ENDGAME FPS CHROMIUM PASS':'ZONE3 ENDGAME FPS CHROMIUM FAIL');
if(!ok)process.exit(1);
