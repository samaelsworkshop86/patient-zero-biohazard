// [JOHNNY FIVE] Zone 3 crew/occlusion/ring/Sergeant Chromium evidence.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','crew-occlusion-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9351,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=788,354',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let targets;
for(let i=0;i<60;i++){try{targets=await(await fetch(`http://127.0.0.1:${dbg}/json/list`)).json();break;}catch{await sleep(200);}}
const ws=new WebSocket(targets[0].webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let id=0;const pending=new Map(),pageErrors=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')pageErrors.push(m.params.exceptionDetails?.exception?.description||'exception');else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')pageErrors.push(m.params.entry.text);};
const send=(method,params={})=>new Promise(res=>{const n=++id;pending.set(n,res);ws.send(JSON.stringify({id:n,method,params}));});
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:788,height:354,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/index.html?zone=military-export&play=1`});
const evl=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1200));return r.result?.result?.value;};
for(let i=0;i<120;i++){if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='military-export'&&!!window.PatientZeroShell?.currentTestHooks?.()?.state?.()`))break;await sleep(400);}
await sleep(1200);
const H='window.PatientZeroShell.currentTestHooks()';
const shots=[];
async function shot(name){await sleep(650);const state=await evl(`${H}.state()`);const render=await evl(`${H}.renderInfo()`);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));shots.push({name,file:'evidence/crew-occlusion-2026-12-26/'+name+'.png',state,render});return state;}
const initial=await shot('01-spawn-ring-no-sergeant-before-severe');
await send('Emulation.setDeviceMetricsOverride',{width:354,height:788,deviceScaleFactor:1,mobile:false});
const portrait=await shot('01b-portrait-large-bubbles');
await send('Emulation.setDeviceMetricsOverride',{width:788,height:354,deviceScaleFactor:1,mobile:false});
// Ring on parade slab / HQ road / motor-pool concrete.
await evl(`${H}.setView('parade')`);const parade=await shot('02-parade-ring-sergeant');
await evl(`${H}.setView('hq')`);const hq=await shot('03-hq-ring');
await evl(`${H}.setView('motorpool')`);const motor=await shot('04-motorpool-ring-vehicles');
// Player north of a west tent, fixed camera south: tent occludes body.
await evl(`${H}.teleportPlayer(-27.5,-30)`);await evl(`${H}.stepSim(0.25)`);const occluded=await shot('05-player-behind-building-ghost');
// Sergeant close enough to identify, from south.
const sergeantPos=await evl(`(()=>{const s=${H}.state().sergeant;${H}.teleportPlayer(s.x,s.z+9);return s;})()`);
const sergeant=await shot('06-parade-no-sergeant-before-severe');
// Jeep crew infection: choose HQ jeep, stand beside it, INFECT whole crew.
const jeepBefore=await evl(`(()=>{const h=${H};const v=h.state().vehicles.find(v=>v.id==='veh_jeep_hq_1');h.teleportPlayer(v.x+3.4,v.z);return {vehicle:v,state:h.state()};})()`);
await sleep(300);
const jeepAttack=await evl(`${H}.attack()`);
const jeepAfter=await shot('07-jeep-crew-infected-exit');
// MP SUV deploy/chase: outbreak exists. Stand near gate SUV but outside
// player-infect vehicle preference, step through 1.4s deploy + chase.
const suvBefore=await evl(`(()=>{const h=${H};const v=h.state().vehicles.find(v=>v.id==='veh_mpsuv_gate');h.teleportPlayer(v.x+7,v.z+5);return {vehicle:v,state:h.state()};})()`);
const suvStep=await evl(`${H}.stepSim(4)`);
const suvAfter=await shot('08-mp-suv-crew-deployed-chase');
// Longer combat/audio/perf sample.
const combat=await evl(`${H}.stepSim(6)`);
const severeCombat=await evl(`(()=>{const h=${H};let attacks=0;for(let i=0;i<70&&h.state().counts.infected<42&&!h.state().player.dead;i++){const st=h.state();const target=st.records.find(r=>r.state==='human'&&r.role==='unarmed'&&!r.inVehicle&&!r.reserved)||st.records.find(r=>r.state==='human'&&!r.inVehicle&&!r.reserved);if(!target)break;h.teleportPlayer(target.x,target.z+0.8);const a=h.attack();if(a.ok)attacks++;h.stepSim(0.42);}return {attacks,state:h.state()};})()`);
await evl(`${H}.setView('parade')`);
const severe=await shot('09-severe-sergeants-and-converted-soldiers');
const final=severe;
const output={initial:{counts:initial.counts,vehicleCrewInVehicles:initial.vehicleCrewInVehicles,sergeant:initial.sergeant,playerRing:initial.playerRing},parade:{counts:parade.counts,sergeant:parade.sergeant,playerRing:parade.playerRing},hq:{playerRing:hq.playerRing},motor:{playerRing:motor.playerRing,vehicles:motor.vehicles.filter(v=>v.crew.length)},occluded:{player:occluded.player,playerOccluded:occluded.playerOccluded,playerGhostVisible:occluded.playerGhostVisible,fadedBuildings:occluded.fadedBuildings,threatLabel:occluded.threatLabel,treeCount:occluded.treeCount,playerRing:occluded.playerRing,camera:occluded.camera},sergeantPos,sergeant:{squad:sergeant.squad,sergeant:sergeant.sergeant},jeepBefore:{vehicle:jeepBefore.vehicle,counts:jeepBefore.state.counts},jeepAttack,jeepAfter:{counts:jeepAfter.counts,vehicle:jeepAfter.vehicles.find(v=>v.id==='veh_jeep_hq_1'),audio:jeepAfter.audio},suvBefore:{vehicle:suvBefore.vehicle,counts:suvBefore.state.counts},suvStep,suvAfter:{counts:suvAfter.counts,vehicle:suvAfter.vehicles.find(v=>v.id==='veh_mpsuv_gate'),shotsFired:suvAfter.shotsFired,audio:suvAfter.audio},combat,severeCombat,severe:{counts:severe.counts,threat:severe.threat,threatLabel:severe.threatLabel,sergeantsDeployed:severe.sergeantsDeployed,sergeantDeployReason:severe.sergeantDeployReason,reservedSergeants:severe.reservedSergeants,sergeant:severe.sergeant,squad:severe.squad,severeEligibleUnarmed:severe.severeEligibleUnarmed,severeConversionTarget:severe.severeConversionTarget,severeConvertedCount:severe.severeConvertedCount,severeConvertedIds:severe.severeConvertedIds,shotsFired:severe.shotsFired,audio:severe.audio},final:{counts:final.counts,shotsFired:final.shotsFired,shotsHit:final.shotsHit,audio:final.audio},shots:shots.map(s=>({name:s.name,file:s.file,render:s.render})),pageErrors,note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(output,null,2));
const jeepV=output.jeepAfter.vehicle,suvV=output.suvAfter.vehicle;
const ok=pageErrors.length===0&&severe.sergeantsDeployed&&severe.sergeant.labelVisible&&severe.reservedSergeants===0&&severe.severeConvertedCount===Math.floor(severe.severeEligibleUnarmed*0.55)&&severe.severeConvertedIds.length===severe.severeConvertedCount&&severe.counts.humans+severe.counts.infected+severe.counts.dead===150&&initial.counts.humans===150&&initial.vehicleCrewInVehicles===26&&!initial.sergeant.labelVisible&&initial.reservedSergeants===13&&!initial.sergeantsDeployed&&occluded.playerOccluded&&!occluded.playerGhostVisible&&occluded.fadedBuildings.some(b=>b.opacity<=0.2)&&occluded.playerRing.visible&&occluded.playerRing.depthTest===true&&occluded.playerRing.opacity===0.55&&occluded.treeCount===24&&jeepAttack.converted===2&&jeepV.crew.every(c=>c.state==='infected'&&!c.inVehicle)&&jeepV.crewMeshVisible===false&&suvV.crew.every(c=>c.state==='human'&&!c.inVehicle&&c.deployedChase);
console.log(JSON.stringify(output,null,2));console.log(ok?'ZONE3 CREW OCCLUSION CHROMIUM PASS':'ZONE3 CREW OCCLUSION CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
