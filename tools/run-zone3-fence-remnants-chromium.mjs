// [JOHNNY FIVE] Zone 3 internal fence/gate remnants proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','fence-remnants-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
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
async function shot(name,x,z){if(x!==undefined)await evl(`${H}.teleportPlayer(${x},${z});${H}.stepSim(0.25)`);await sleep(650);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));return{file:'evidence/fence-remnants-2026-12-26/'+name+'.png',render:await evl(`${H}.renderInfo()`)};}
const state0=await evl(`${H}.state()`);
// Former internal fence lines must now be directly crossable (no fence,
// no collider, no nav wall) at several points per district.
const crossings={
 ptSouth:[-90,-54,-90,-45],ptEast:[-56,-61,-47,-61],
 firingSouth:[-45,-54,-45,-45],firingEast:[0,-55,9,-55],
 supplySouth:[20,-54,20,-45],supplyWest:[3,-55,12,-55],
 commsEast:[82,-35,93,-35],commsSouth:[67,-14,67,-5],
 motorpoolSouth:[56,34,56,43],motorpoolWest:[44,20,53,20],
 fuelNorth:[65,54,65,45],fuelEast:[92,61,100,61]};
const cross={};for(const[k,v]of Object.entries(crossings))cross[k]=await evl(`${H}.navProof(${v.join(',')})`);
// Perimeter + south gate stay solid.
const perimeter={
 north:await evl(`${H}.navProof(0,-68,0,-76)`),
 west:await evl(`${H}.navProof(-98,0,-106,0)`),
 east:await evl(`${H}.navProof(98,0,106,0)`),
 southGate:await evl(`${H}.navProof(0,68,0,76)`)};
// Traffic loop: 300 sim-seconds, sample every 5s.
const track={};let minPair=1e9,headOn=0,samples=[];
const active0=state0.vehicles.filter(v=>v.activePatrol);
for(const v of active0)track[v.id]={dist:0,lastX:v.x,lastZ:v.z,stillDrive:0,maxStillDrive:0,parkedReturns:0,wasParked:true,states:{}};
for(let t=0;t<60;t+=5){
 await evl(`${H}.stepSim(5)`);
 const st=await evl(`${H}.state()`);
 const act=st.vehicles.filter(v=>v.activePatrol);
 for(const v of act){const tr=track[v.id];const d=Math.hypot(v.x-tr.lastX,v.z-tr.lastZ);tr.dist+=d;
  if(v.state==='drive'&&d<0.05){tr.stillDrive+=5;tr.maxStillDrive=Math.max(tr.maxStillDrive,tr.stillDrive);}else tr.stillDrive=0;
  if(v.state==='parked'&&!tr.wasParked)tr.parkedReturns++;
  tr.wasParked=v.state==='parked';tr.states[v.state]=(tr.states[v.state]||0)+1;tr.lastX=v.x;tr.lastZ=v.z;}
 for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){
  const a=act[i],b=act[j],d=Math.hypot(a.x-b.x,a.z-b.z);minPair=Math.min(minPair,d);
  const dot=Math.sin(a.yaw)*Math.sin(b.yaw)+Math.cos(a.yaw)*Math.cos(b.yaw);
  if(d<9&&dot<-0.8&&a.state==='drive'&&b.state==='drive')headOn++;}
 if(t%60===0)samples.push({t,vehicles:act.map(v=>({id:v.id,x:v.x,z:v.z,yaw:v.yaw,wpIdx:v.wpIdx,blockedT:v.blockedT,blockerInfo:v.blockerInfo,speed:v.speed,state:v.state}))});
}
const state1=await evl(`${H}.state()`);
const shots=[];
const views=[
 ['01-pt-yard',-75,-42],['02-firing-range',-22,-42],['03-supply-depot',30,-42],
 ['04-comms-radar',67,-2],['05-motorpool',67,42],['06-fuel-depot',67,58],
 ['07-hq-parade',0,2],['08-barracks-tents',-70,20],['09-medical-helipad',78,-42],
 ['10-south-gate-perimeter',0,62],['11-intersection',0,36]];
for(const [name,x,z] of views)shots.push({label:name,...await shot(name,x,z)});
await evl(`${H}.setView('overview');${H}.stepSim(0.5)`);
shots.push({label:'overview',...await shot('12-overview-no-internal-fence')});
const internalFenceColliders=state0.fenceColliderList.filter(c=>
 !(Math.abs(c.cz)>=70||Math.abs(c.cx)>=100||c.id==='south_gate_closed'));
const out={fenceInfo:state0.fenceInfo,fenceGates:state0.fenceGates,
 fenceColliders:state0.fenceColliders,fenceColliderList:state0.fenceColliderList,
 internalFenceColliders,cross,perimeter,track,minPair:+minPair.toFixed(2),headOnSamples:headOn,
 samples,shots,counts:state1.counts,pageErrors,
 note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs FPS/heat/feel.'};
out.checks={pageErrors:pageErrors.length===0,population150:state0.counts.humans===150,
 noInternalFenceColliders:internalFenceColliders.length===0,
 noFenceGates:state0.fenceGates.length===0,noGatePosts:(state0.fenceInfo?.posts||0)===0,
 perimeterFenceOnly:state0.fenceInfo?.segments===7&&state0.fenceInfo?.triangles===14,
 internalFrameRemoved:(state0.fenceInfo?.internalFrameTrianglesRemoved||0)>0,
 internalFrameRemainingZero:state0.fenceInfo?.internalFrameTrianglesRemaining===0,
 internalPanelsRemoved:state0.fenceInfo?.internalPanelTrianglesRemoved===156,
 crossingsDirectClear:Object.values(cross).every(n=>n.directClear===true),
 perimeterSolid:Object.values(perimeter).every(n=>n.directClear===false),
 southGateClosed:state0.gateClosed===true,
 everyPatrolDrove:Object.values(track).every(tr=>tr.dist>20),
 noLongStuck:Object.values(track).every(tr=>tr.maxStillDrive<=20),
 noHeadOn:headOn===0,minPairOk:minPair>2.2,
 renderBudget:shots.filter(s=>s.label!=='overview').every(s=>s.render.calls<=70&&s.render.triangles<=60000)};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify({checks:out.checks,track,minPair:out.minPair,headOn,
 cross:Object.fromEntries(Object.entries(cross).map(([k,v])=>[k,v.directClear])),
 perimeter:Object.fromEntries(Object.entries(perimeter).map(([k,v])=>[k,v.directClear])),
 fenceColliders:state0.fenceColliderList.map(c=>c.id),
 shots:shots.map(s=>({label:s.label,render:s.render}))},null,2));
const ok=Object.values(out.checks).every(Boolean);
console.log(ok?'ZONE3 FENCE REMNANTS CHROMIUM PASS':'ZONE3 FENCE REMNANTS CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
