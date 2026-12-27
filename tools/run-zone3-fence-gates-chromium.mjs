// [JOHNNY FIVE] Zone 3 fence entrances/exits audit proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','fence-gates-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9361,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=412,915',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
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
async function shot(name,x,z){if(x!==undefined)await evl(`${H}.teleportPlayer(${x},${z});${H}.stepSim(0.25)`);await sleep(650);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));return{file:'evidence/fence-gates-2026-12-26/'+name+'.png',render:await evl(`${H}.renderInfo()`),player:(await evl(`${H}.state()`)).player};}
const state=await evl(`${H}.state()`);
const shots=[];
shots.push({label:'intersection',...await shot('01-intersection-gate-paths',0,-4)});
shots.push({label:'pt',...await shot('02-pt-yard-entrance',-75,-42)});
shots.push({label:'firing',...await shot('03-firing-range-entrance',-45,-42)});
shots.push({label:'supply',...await shot('04-supply-depot-entrance',31,-42)});
shots.push({label:'comms-south',...await shot('05-comms-south-entrance',67,-2)});
shots.push({label:'radar-east',...await shot('06-radar-stairs-east-gate',93,-15)});
shots.push({label:'motorpool',...await shot('07-motorpool-vehicle-exit',67,46)});
shots.push({label:'fuel',...await shot('08-fuel-depot-vehicle-entrance',53,44)});
await evl(`${H}.setView('overview');${H}.stepSim(0.5)`);
shots.push({label:'overview',...await shot('09-overview-fence-map')});
// Inside -> outside navigation for every fenced district (people/zombies).
const routes={
 pt:[-75,-55,-75,-42],firing:[-45,-60,-45,-42],supply:[31,-57,31,-42],
 commsSouth:[60,-24,67,-2],radarEast:[60,-24,93,-24],
 motorpool:[67,20,67,46],fuel:[53,60,53,42],
 ptToFiring:[-75,-55,-22,-60],supplyToHelipad:[31,-55,78,-54]};
const nav={};for(const[k,v]of Object.entries(routes))nav[k]=await evl(`${H}.navProof(${v.join(',')})`);
// Fence (away from gates) must block; gate centre must be clear.
const solid={
 ptFence:await evl(`${H}.navProof(-90,-54,-90,-45)`),
 firingFence:await evl(`${H}.navProof(-20,-54,-20,-45)`),
 supplyFence:await evl(`${H}.navProof(20,-54,20,-45)`),
 commsEastFence:await evl(`${H}.navProof(82,-35,93,-35)`),
 motorpoolFence:await evl(`${H}.navProof(56,34,56,43)`),
 fuelFence:await evl(`${H}.navProof(80,54,80,45)`)};
const gateClear={};for(const g of state.fenceGates){
 const dx=g.axis==='x'?0:1.8,dz=g.axis==='x'?1.8:0;
 gateClear[g.id]=await evl(`${H}.navProof(${g.x-dx},${g.z-dz},${g.x+dx},${g.z+dz})`);}
// Unfenced districts stay open (no invisible walls).
const open={
 barracks:await evl(`${H}.navProof(-67,-24,-67,-2)`),
 tents:await evl(`${H}.navProof(-67,20,-43,20)`),
 medical:await evl(`${H}.navProof(-74,60,-74,42)`),
 helipad:await evl(`${H}.navProof(78,-52,78,-42)`),
 hq:await evl(`${H}.navProof(0,-6,0,8)`),
 parade:await evl(`${H}.navProof(-21,20,0,20)`)};
const audit=state.districts.map(d=>({id:d.id,name:d.name,fenced:d.fenced,
 gates:state.fenceGates.filter(g=>g.districtId===d.id).map(g=>g.label+' @'+g.x+','+g.z+' w'+g.width)}));
const out={fenceInfo:state.fenceInfo,gates:state.fenceGates,audit,shots,nav,solid,gateClear,open,
 fenceColliders:state.fenceColliders,counts:state.counts,pageErrors,
 note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs FPS/heat/feel.'};
out.checks={pageErrors:pageErrors.length===0,population150:state.counts.humans===150,
 gates19:state.fenceGates.length===19,posts38:state.fenceInfo?.posts===38,
 everyFencedDistrictHasGate:audit.filter(d=>d.fenced&&d.id!=='south_gate').every(d=>d.gates.length>=1),
 southGateClosed:state.gateClosed===true,
 routesAllPath:Object.values(nav).every(n=>n.points>0&&!n.startBlocked&&!n.endBlocked),
 fencesSolid:Object.values(solid).every(n=>n.directClear===false),
 gatesClear:Object.values(gateClear).every(n=>n.directClear===true),
 unfencedOpen:Object.values(open).every(n=>n.points>0),
 renderBudget:shots.filter(s=>s.label!=='overview').every(s=>s.render.calls<=70&&s.render.triangles<=60000)};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify({checks:out.checks,audit,nav:Object.fromEntries(Object.entries(nav).map(([k,v])=>[k,v.points])),
 solid:Object.fromEntries(Object.entries(solid).map(([k,v])=>[k,v.directClear])),
 gateClear:Object.fromEntries(Object.entries(gateClear).map(([k,v])=>[k,v.directClear])),
 shots:shots.map(s=>({label:s.label,render:s.render}))},null,2));
const ok=Object.values(out.checks).every(Boolean);console.log(ok?'ZONE3 FENCE GATES CHROMIUM PASS':'ZONE3 FENCE GATES CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
