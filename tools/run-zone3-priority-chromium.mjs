// [JOHNNY FIVE] Zone 3 priority-list gameplay proof, 2026-12-26.
// Endgame cleanup/win, damage direction, 44px HUD, projectiles, SUV crew,
// HQ transparency/player color, pathing/traffic, detailed tiers, hedges.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'priority-2026-12-26');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.glb':'model/gltf-binary' };
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p,(e,d)=>{ if(e){res.writeHead(404);res.end('nf');}
    else { res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}); res.end(d); } });
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg = 9364;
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
const url=`http://127.0.0.1:${server.address().port}/index.html?zone=military-export&play=1`;
await send('Page.navigate',{url});
const evl=async expr=>{ const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
  if(r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1600));
  return r.result?.result?.value; };
async function waitReady(){ for(let i=0;i<140;i++){
  if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='military-export'&&!!window.PatientZeroShell?.currentTestHooks?.()?.state?.()`)) return;
  await sleep(400); } throw new Error('Zone3 not ready'); }
await waitReady(); await sleep(1200);
const H='window.PatientZeroShell.currentTestHooks()';
async function shot(name){ await sleep(650);
  const s=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));
  return {file:'evidence/priority-2026-12-26/'+name+'.png',render:await evl(`${H}.renderInfo()`)};
}
const initial=await evl(`${H}.state()`);
const hudButtons=await evl(`[...document.querySelectorAll('.z3-hbtn')].map(e=>{const r=e.getBoundingClientRect();return{id:e.id,w:r.width,h:r.height,text:e.textContent}})`);
const startShot=await shot('01-start-hud-44px');
// SUV crew close proof: pool SUV home from state, stand south of it.
const suv0=initial.vehicles.find(v=>v.id==='veh_mp_suv_pool_1');
await evl(`${H}.teleportPlayer(${suv0.x},${suv0.z+4.2})`);
const suvState=await evl(`${H}.state()`);
const suvShot=await shot('02-mp-suv-crew-clean');
// HQ transparency: player north of HQ, camera south through HQ.
await evl(`${H}.teleportPlayer(0,-24); ${H}.stepSim(1.2,1/30)`);
const hqState=await evl(`${H}.state()`);
const hqShot=await shot('03-hq-transparent-player-color');
// Hedge/environment + detailed personnel at parade.
await evl(`${H}.teleportPlayer(-21,31); ${H}.stepSim(0.5,1/30)`);
const paradeState=await evl(`${H}.state()`);
const paradeShot=await shot('04-parade-detailed-hedges');
// Projectile flight + damage arc, third person.
const projStart=await evl(`${H}.projectileProof('mil',false)`);
await evl(`${H}.stepSim(0.12,1/60)`);
const projMid=await evl(`${H}.state()`);
const projShot=await shot('05-projectile-in-flight');
await evl(`${H}.stepSim(0.25,1/60)`);
const projHit=await evl(`${H}.state()`);
const dmgShot=await shot('06-damage-direction-third');
// First-person arc from east.
await evl(`${H}.setViewMode('fp'); ${H}.hurtPlayerFrom(12,31,4); ${H}.stepSim(0.05,1/60)`);
const fpDmg=await evl(`${H}.state()`);
const fpShot=await shot('07-damage-direction-first');
await evl(`${H}.setViewMode('third')`);
// Wall impact: shot from HQ center toward player north of HQ.
const wallStart=await evl(`${H}.projectileProof('police',true)`);
await evl(`${H}.stepSim(0.8,1/60)`);
const wallEnd=await evl(`${H}.state()`);
// Traffic: fresh reload, 180 sim-seconds, no outbreak.
await send('Page.navigate',{url}); await waitReady(); await sleep(900);
const trafficBefore=await evl(`${H}.state()`);
const trafficSim=await evl(`${H}.stepSim(180,1/20)`);
const trafficAfter=await evl(`${H}.state()`);
const trafficMoved=trafficAfter.vehicles.filter((v,i)=>{
  const b=trafficBefore.vehicles[i]; return Math.hypot(v.x-b.x,v.z-b.z)>3; }).length;
const trafficMaxBlocked=Math.max(...trafficAfter.vehicles.map(v=>v.blockedT||0));
const trafficShot=await shot('08-traffic-after-180s');
// Pathing/clumping + perf at 100/120/140 infected.
const perf=[];
for(const n of [100,120,140]){
  await evl(`${H}.seedEndgame(${n})`);
  const timed=await evl(`(()=>{const t0=performance.now();const r=${H}.stepSim(10,1/30);return{ms:performance.now()-t0,result:r}})()`);
  const st=await evl(`${H}.state()`);
  const inf=st.records.filter(r=>r.state==='infected');
  let minPair=1e9, closePairs=0;
  for(let i=0;i<inf.length;i++) for(let j=i+1;j<inf.length;j++){
    const d=Math.hypot(inf[i].x-inf[j].x,inf[i].z-inf[j].z);
    if(d<minPair)minPair=d; if(d<0.45)closePairs++;
  }
  perf.push({infected:n,simMs:+timed.ms.toFixed(1),msPerFrame:+(timed.ms/300).toFixed(2),
    counts:st.counts,detailed:st.detailed,detailedCap:st.detailedCap,
    detailedRange:st.detailedRange,farHumans:st.farHumans,farZombies:st.farZombies,
    legacyZombies:st.legacyZombies,minZombiePair:+minPair.toFixed(3),closePairs,
    render:await evl(`${H}.renderInfo()`),breakdown:await evl(`${H}.renderBreakdown()`)});
}
const endgameShot=await shot('09-endgame-140-detailed');
// Cleanup win: 12 humans incl crews + reserved squad.
const cleanupSeed=await evl(`${H}.seedCleanupEndgame()`);
const cleanupStart=await evl(`${H}.state()`);
const cleanupShot0=await shot('10-cleanup-start-markers');
let cleanupEnd=cleanupStart, cleanupSeconds=0;
for(let i=0;i<24;i++){
  await evl(`${H}.stepSim(5,1/30)`); cleanupSeconds+=5;
  cleanupEnd=await evl(`${H}.state()`);
  if(cleanupEnd.counts.humans<=0) break;
  // Keep player alive/near action; zombies do cleanup, player infects if close.
  await evl(`${H}.giveBiomass(100)`);
}
const cleanupShot=await shot('11-cleanup-win');
// Lose + restart surface on fresh load.
await send('Page.navigate',{url}); await waitReady(); await sleep(900);
const lose=await evl(`${H}.damagePlayer(999)`);
const loseState=await evl(`${H}.state()`);
const loseShot=await shot('12-lose-eliminated');
const checks={
  pageErrors:pageErrors.length===0,
  population150:initial.counts.humans===150&&initial.records.length===150,
  hud44:hudButtons.length>=4&&hudButtons.every(b=>b.w>=44&&b.h>=44),
  suvCrewVisible:suvState.vehicles.find(v=>v.id==='veh_mp_suv_pool_1').crewMeshVisible===true,
  hqTransparentNotInvisible:hqState.fadedBuildings.some(b=>b.id.startsWith('col_hq')&&b.opacity>=0.1&&b.opacity<=0.25),
  playerNotGhost:hqState.playerGhostVisible===false,
  hedgeTops:paradeState.hedgeTopCount>0,
  projectileTravels:projStart.shot.vz>20&&projMid.projectiles.length===1&&projMid.player.hp===100,
  projectileHitsAndArc:projHit.player.hp<100&&projHit.projectileStats.impacts>=1&&projHit.damageDirection.opacity>0,
  fpArc:fpDmg.damageDirection.opacity>0&&!!fpDmg.damageDirection.transform,
  wallBlocks:wallEnd.player.hp===100&&wallEnd.projectileStats.wallHits>=1,
  trafficMoves:trafficMoved>=4,
  trafficNoPermanentBlock:trafficMaxBlocked<12,
  perfBudgets:perf.every(p=>p.render.calls<=72&&p.render.triangles<=66000),
  detailedFarther:perf.every(p=>p.detailedRange>=42&&p.detailedCap>=5),
  cleanupSeed12:cleanupSeed.counts.humans===12&&cleanupStart.endgame.active,
  cleanupMarkers:cleanupStart.endgame.markerCount===12,
  cleanupDeploysCrews:cleanupEnd.endgame.occupiedVehicles===0&&cleanupEnd.endgame.vehicleHumans===0,
  cleanupNoReserved:cleanupEnd.endgame.reservedHumans===0,
  cleanupWin:cleanupEnd.counts.humans===0&&cleanupEnd.hudText.includes('ZONE 3 COMPLETE'),
  lose:lose.hp===0&&lose.dead&&loseState.hudText.includes('YOU WERE ELIMINATED')
};
const result={generatedAt:new Date().toISOString(),checks,pageErrors,hudButtons,
  initialCounts:initial.counts,suv:{before:suv0,state:suvState.vehicles.find(v=>v.id==='veh_mp_suv_pool_1')},
  hq:{faded:hqState.fadedBuildings,playerOccluded:hqState.playerOccluded,ghost:hqState.playerGhostVisible},
  parade:{detailed:paradeState.detailed,cap:paradeState.detailedCap,range:paradeState.detailedRange,hedgeTops:paradeState.hedgeTopCount},
  projectile:{start:projStart,mid:{projectiles:projMid.projectiles,hp:projMid.player.hp,stats:projMid.projectileStats},
    hit:{hp:projHit.player.hp,stats:projHit.projectileStats,arc:projHit.damageDirection},
    fpArc:fpDmg.damageDirection,wall:{start:wallStart,hp:wallEnd.player.hp,stats:wallEnd.projectileStats}},
  traffic:{moved:trafficMoved,maxBlocked:trafficMaxBlocked,sim:trafficSim,
    vehicles:trafficAfter.vehicles.map(v=>({id:v.id,state:v.state,x:v.x,z:v.z,speed:v.speed,blockedT:v.blockedT,blockerInfo:v.blockerInfo}))},
  perf,cleanup:{seed:cleanupSeed,start:cleanupStart.endgame,seconds:cleanupSeconds,
    end:cleanupEnd.endgame,counts:cleanupEnd.counts},
  lose,screenshots:{startShot,suvShot,hqShot,paradeShot,projShot,dmgShot,fpShot,trafficShot,endgameShot,cleanupShot0,cleanupShot,loseShot},
  caveat:'Headless SwiftShader supporting proof only; Aaron WP36 phone verdict governs FPS/heat/touch/sound/visual acceptance. No campaign/publish/unlock.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({checks,hudButtons,projectile:result.projectile,traffic:{moved:trafficMoved,maxBlocked:trafficMaxBlocked},perf,cleanup:result.cleanup,pageErrors},null,2));
ws.close(); proc.kill('SIGKILL'); server.close();
const ok=Object.values(checks).every(Boolean);
console.log(ok?'ZONE3 PRIORITY CHROMIUM PASS':'ZONE3 PRIORITY CHROMIUM FAIL');
if(!ok)process.exit(1);
