// [JOHNNY FIVE] Zone 3 next-fix proof: bubbles/gate/path/HQ/hunt/conversion/damage.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','next-fix-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9353,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=354,788',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let targets;
for(let i=0;i<60;i++){try{targets=await(await fetch(`http://127.0.0.1:${dbg}/json/list`)).json();break;}catch{await sleep(200);}}
const ws=new WebSocket(targets[0].webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let id=0;const pending=new Map(),pageErrors=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')pageErrors.push(m.params.exceptionDetails?.exception?.description||'exception');else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')pageErrors.push(m.params.entry.text);};
const send=(method,params={})=>new Promise(res=>{const n=++id;pending.set(n,res);ws.send(JSON.stringify({id:n,method,params}));});
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:354,height:788,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/index.html?zone=military-export&play=1`});
const evl=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1200));return r.result?.result?.value;};
for(let i=0;i<120;i++){if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='military-export'&&!!window.PatientZeroShell?.currentTestHooks?.()?.state?.()`))break;await sleep(400);}
await sleep(1000);
const H='window.PatientZeroShell.currentTestHooks()';const shots=[];
async function shot(name){await sleep(650);const state=await evl(`${H}.state()`);const render=await evl(`${H}.renderInfo()`);
 const bubbles=await evl(`(()=>{const ids=['z3-grenade','z3-brute','z3-mutator','z3-runner','z3-infector','z3-attack'];return{viewport:{w:innerWidth,h:innerHeight},buttons:ids.map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return{id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height,text:e.textContent};})};})()`);
 const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));
 const out={name,file:'evidence/next-fix-2026-12-26/'+name+'.png',counts:state.counts,threat:state.threat,threatLabel:state.threatLabel,player:state.player,locked:state.locked,gateClosed:state.gateClosed,fenceColliders:state.fenceColliders,navGridCells:state.navGridCells,conversionBaseline:state.conversionBaseline,conversionStage:state.conversionStage,conversionCounts:state.conversionCounts,severeConvertedCount:state.severeConvertedCount,sergeantsDeployed:state.sergeantsDeployed,reservedSergeants:state.reservedSergeants,fadedBuildings:state.fadedBuildings,buildingFadeDebug:state.buildingFadeDebug,playerOccluded:state.playerOccluded,shotsFired:state.shotsFired,shotsHit:state.shotsHit,vehicles:state.vehicles,bubbles,render};shots.push(out);return out;}
const portrait=await shot('01-portrait-bubbles-aligned');
await send('Emulation.setDeviceMetricsOverride',{width:788,height:354,deviceScaleFactor:1,mobile:false});
const landscape=await shot('02-landscape-bubbles-aligned');
await send('Emulation.setDeviceMetricsOverride',{width:354,height:788,deviceScaleFactor:1,mobile:false});
// HQ fully transparent behind player, then restore on parade.
await evl(`${H}.teleportPlayer(0,-34)`);await evl(`${H}.stepSim(0.8)`);
const hq=await shot('03-hq-fully-transparent');
await evl(`${H}.setView('parade')`);await evl(`${H}.stepSim(1.2)`);
const restored=await shot('04-hq-restored-parade');
// Closed south gate: real keyboard movement south into bars.
await evl(`${H}.teleportPlayer(0,68)`);
const gateBefore=await evl(`${H}.state()`);
await evl(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'s'}))`);
for(let i=0;i<40;i++){await sleep(250);const st=await evl(`${H}.state()`);if(st.player.z>71.4)break;}
await evl(`window.dispatchEvent(new KeyboardEvent('keyup',{key:'s'}))`);
const gate=await shot('05-south-gate-solid');
const suvBefore=await evl(`(()=>{const h=${H};const v=h.state().vehicles.find(v=>v.id==='veh_mp_suv_pool_1');h.teleportPlayer(v.x,v.z+6);h.stepSim(0.05);return h.state().vehicles.find(v=>v.id==='veh_mp_suv_pool_1');})()`);
const suvBeforeShot=await shot('05b-mp-suv-crew-visible-closeup');
// Infect one, then vehicle crews deploy/hunt close (jeep HQ + SUV gate sampled).
async function infectOne(){return evl(`(()=>{const h=${H};const st=h.state();const t=st.records.find(r=>r.state==='human'&&r.role==='unarmed'&&!r.inVehicle&&!r.reserved);if(!t)return null;h.teleportPlayer(t.x,t.z+0.8);const a=h.attack();h.stepSim(0.12);const st2=h.state();return {...a,parts:st2.parts,partColors:st2.partColors,infectBursts:st2.infectBursts,audio:st2.audio};})()`);}
const infectFx=await infectOne();
const infectFxShot=await shot('06c-player-infect-green-balls');
const jeepDeploy=await evl(`(()=>{const h=${H};const v=h.state().vehicles.find(v=>v.id==='veh_jeep_hq_1');h.teleportPlayer(v.x+10,v.z);h.stepSim(2.2);return h.state().vehicles.find(v=>v.id==='veh_jeep_hq_1');})()`);
const jeepShot=await shot('06-jeep-crew-deployed-hunt');
const suvDeploy=await evl(`(()=>{const h=${H};const v=h.state().vehicles.find(v=>v.id==='veh_mp_suv_pool_1');h.teleportPlayer(v.x,v.z+10);h.stepSim(2.4);return h.state().vehicles.find(v=>v.id==='veh_mp_suv_pool_1');})()`);
const suvAfterShot=await shot('06b-mp-suv-crew-deployed-no-ghost');
// Pathing: place player across HQ from infected horde and simulate; record infected displacement/no gate crossing.
const pathBefore=await evl(`${H}.state()`);
await evl(`${H}.teleportPlayer(0,-34)`);await evl(`${H}.stepSim(8)`);
const pathAfter=await evl(`${H}.state()`);
const pathShot=await shot('07-zombie-pathing-around-hq');
// Staged conversion + hunting + damage challenge through thresholds.
const stages=[];
async function infectUntil(target,label){let guard=0,st=await evl(`${H}.state()`);
 while(st.counts.infected<target&&guard++<100&&!st.player.dead){await infectOne();st=await evl(`${H}.state()`);}
 await evl(`${H}.stepSim(1.0)`);const s=await shot(label);stages.push({target,...s});return s;}
const moderate=await infectUntil(10,'08-moderate-staged-conversion-hunt');
const high=await infectUntil(20,'09-high-staged-conversion-hunt');
const modHigh=await infectUntil(30,'10-moderately-high-staged-conversion');
const severe=await infectUntil(40,'11-severe-sergeant-conversion-damage');
const combat=await evl(`${H}.combatSim(12)`);
const combatShot=await shot('12-combat-challenge-damage');
const guide=await evl(`document.querySelector('#z3-guide')?.textContent.replace(/\\s+/g,' ').trim()`);
const bubbleOk=b=>b.buttons.every(x=>x.x>=0&&x.y>=0&&x.right<=b.viewport.w&&x.bottom<=b.viewport.h);
const output={portrait,landscape,hq,restored,gateBefore:{player:gateBefore.player},gate,infectFx,infectFxShot,suvBefore,suvBeforeShot,jeepDeploy,jeepShot,suvDeploy,suvAfterShot,pathBefore:{counts:pathBefore.counts},pathAfter:{counts:pathAfter.counts,records:pathAfter.records.filter(r=>r.state==='infected')},pathShot,stages,combat,combatShot,guide,pageErrors,note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(output,null,2));
const ok=pageErrors.length===0&&bubbleOk(portrait.bubbles)&&bubbleOk(landscape.bubbles)&&
 hq.playerOccluded&&hq.fadedBuildings.some(b=>b.id==='col_hq_main'&&b.opacity<=0.05)&&restored.fadedBuildings.length===0&&
 gate.gateClosed&&gate.player.z<72.2&&gate.fenceColliders>20&&gate.navGridCells>7000&&
 jeepDeploy.crew.every(c=>!c.inVehicle&&c.deployedChase)&&infectFx.infectBursts>=1&&suvBefore.crewMeshVisible===true&&suvBefore.crew.every(c=>c.inVehicle)&&suvDeploy.crewMeshVisible===false&&suvDeploy.crew.every(c=>!c.inVehicle&&c.deployedChase)&&
 moderate.conversionCounts[1]>0&&high.conversionCounts[2]>0&&modHigh.conversionCounts[3]>0&&
 severe.sergeantsDeployed&&severe.reservedSergeants===0&&severe.severeConvertedCount>0&&
 severe.locked.damage.mp===4&&severe.locked.damage.soldier===6&&severe.locked.damage.sergeant===7&&severe.locked.damage.jeep===8&&
 severe.locked.burst.soldier===5&&severe.locked.burst.sergeant===5&&severe.locked.burst.jeep===6&&
 guide.includes('MP 4, soldier 6, Sergeant 7, jeep gunner 8 per hit')&&guide.includes('cumulative 15% at Moderate');
output.checks={pageErrors:pageErrors.length===0,bubbles:bubbleOk(portrait.bubbles)&&bubbleOk(landscape.bubbles),hq:hq.playerOccluded&&hq.fadedBuildings.some(b=>b.id==='col_hq_main'&&b.opacity<=0.05),restored:restored.fadedBuildings.length===0,gate:gate.gateClosed&&gate.player.z<72.2&&gate.fenceColliders>20&&gate.navGridCells>7000,jeep:jeepDeploy.crew.every(c=>!c.inVehicle&&c.deployedChase),infectFx:(infectFx.partColors['57e389']||0)>=14&&(infectFx.partColors['a8ff6b']||0)>=10&&infectFx.infectBursts>=1,suvCrew:suvBefore.crewMeshVisible===true&&suvDeploy.crewMeshVisible===false&&suvDeploy.crew.every(c=>!c.inVehicle&&c.deployedChase),conversion:moderate.conversionCounts[1]>0&&high.conversionCounts[2]>0&&modHigh.conversionCounts[3]>0,severe:severe.sergeantsDeployed&&severe.reservedSergeants===0&&severe.severeConvertedCount>0,damage:severe.locked.damage.mp===4&&severe.locked.damage.soldier===6&&severe.locked.damage.sergeant===7&&severe.locked.damage.jeep===8,bursts:severe.locked.burst.soldier===5&&severe.locked.burst.sergeant===5&&severe.locked.burst.jeep===6,guide:guide.includes('MP 4, soldier 6, Sergeant 7, jeep gunner 8 per hit')&&guide.includes('cumulative 15% at Moderate')};fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(output,null,2));console.log(JSON.stringify(output.checks));console.log(ok?'ZONE3 NEXT-FIX CHROMIUM PASS':'ZONE3 NEXT-FIX CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
