// [JOHNNY FIVE] Zone 3 screenshot parity: ring/tree/building fade/threat.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','screenshot-parity-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9352,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=354,788',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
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
await sleep(1200);
const H='window.PatientZeroShell.currentTestHooks()';const shots=[];
async function shot(name){await sleep(700);const state=await evl(`${H}.state()`);const render=await evl(`${H}.renderInfo()`);const hud=await evl(`(()=>{const t=document.querySelector('#z3-threat');const chip=document.querySelector('.z3-threat');const mm=document.querySelector('#z3-minimap');const r=mm.getBoundingClientRect();return{threat:t?.textContent,level:chip?.getAttribute('data-lvl'),color:t?getComputedStyle(t).color:null,minimap:{x:r.x,y:r.y,w:r.width,h:r.height},grenade:document.querySelector('#z3-grenade')?.textContent,grenadeClass:document.querySelector('#z3-grenade')?.className,mutations:[...document.querySelectorAll('.z3-mut')].map(e=>({id:e.id,text:e.textContent,class:e.className}))};})()`);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));const out={name,file:'evidence/screenshot-parity-2026-12-26/'+name+'.png',counts:state.counts,threat:state.threat,threatLabel:state.threatLabel,player:state.player,playerRing:state.playerRing,playerOccluded:state.playerOccluded,playerGhostVisible:state.playerGhostVisible,fadedBuildings:state.fadedBuildings,treeCount:state.treeCount,grenades:state.grenades,gasClouds:state.gasClouds,parts:state.parts,sergeantsDeployed:state.sergeantsDeployed,reservedSergeants:state.reservedSergeants,severeConvertedCount:state.severeConvertedCount,hud,render};shots.push(out);return out;}
const initial=await shot('01-portrait-spawn-ring-hud');
// Grenade exact Zones 1/2: 5 BIO unaffordable -> READY -> arc/target ring -> gas cloud + seconds cooldown.
const grenadeReady=await evl(`(()=>{const h=${H};h.giveBiomass(5);return document.querySelector('#z3-grenade').textContent;})()`);
const grenadeThrow=await evl(`${H}.mutate('grenade')`);
await evl(`${H}.stepSim(0.42)`);
const grenadeArc=await shot('01b-portrait-grenade-arc-target-ring-cooldown');
await evl(`${H}.stepSim(0.5)`);
const grenadeGas=await shot('01c-portrait-grenade-gas-cloud-cooldown');
// Exported tree at (-36,-35): stand south so fixed camera frames rounded crown + ring.
await evl(`${H}.teleportPlayer(-36,-27)`);await evl(`${H}.stepSim(0.3)`);
const tree=await shot('02-portrait-zone1-tree-ring');
// Building fade: player north of HQ west annex; camera south, annex occludes.
await send('Emulation.setDeviceMetricsOverride',{width:788,height:354,deviceScaleFactor:1,mobile:false});
await evl(`${H}.teleportPlayer(-27.5,-30)`);await evl(`${H}.stepSim(0.6)`);
const faded=await shot('03-landscape-building-transparent');
// Restore: open parade, step long enough for opacity smoothing to return 1.
await evl(`${H}.setView('parade')`);await evl(`${H}.stepSim(1.2)`);
const restored=await shot('04-landscape-building-restored');
// Threat thresholds by real attacks; zombies may add infections, labels checked by count.
const thresholds=[];
async function infectUntil(target,label){
 let guard=0,before=await evl(`${H}.state()`);
 while(before.counts.infected<target&&guard++<90&&!before.player.dead){
  const step=await evl(`(()=>{const h=${H};const st=h.state();const t=st.records.find(r=>r.state==='human'&&r.role==='unarmed'&&!r.inVehicle&&!r.reserved)||st.records.find(r=>r.state==='human'&&!r.inVehicle&&!r.reserved);if(!t)return null;h.teleportPlayer(t.x,t.z+0.8);const a=h.attack();h.stepSim(0.42);return a;})()`);
  if(!step)break;before=await evl(`${H}.state()`);
 }
 await evl(`${H}.setView('parade')`);await evl(`${H}.stepSim(0.3)`);
 const s=await shot(label);thresholds.push({target,...s});return s;
}
const moderate=await infectUntil(10,'05-threat-moderate-10');
const high=await infectUntil(20,'06-threat-high-20');
const modHigh=await infectUntil(30,'07-threat-moderately-high-30');
const beforeSevere=modHigh;
const severe=await infectUntil(40,'08-threat-severe-40-sergeant-conversion');
const guide=await evl(`document.querySelector('#z3-guide')?.textContent.replace(/\\s+/g,' ').trim()`);
const expected=(n)=>n>=40?'Severe':n>=30?'Moderately High':n>=20?'High':n>=10?'Moderate':'Calm';
const output={initial,grenadeReady,grenadeThrow,grenadeArc,grenadeGas,tree,faded,restored,thresholds,guide,pageErrors,note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(output,null,2));
const ok=pageErrors.length===0&&initial.treeCount===24&&initial.playerRing.opacity===0.55&&initial.playerRing.depthTest===true&&initial.playerRing.renderOrder===4&&initial.playerRing.color==='57e389'&&initial.threatLabel==='Calm'&&initial.hud.grenade.includes('5 BIO')&&grenadeReady.includes('READY')&&grenadeThrow.ok&&grenadeArc.grenades.length===1&&grenadeArc.grenades[0].dur===0.85&&grenadeArc.grenades[0].targetRing&&/\d\.\ds/.test(grenadeArc.hud.grenade)&&grenadeGas.gasClouds.length===1&&grenadeGas.gasClouds[0].dur===4.5&&grenadeGas.gasClouds[0].puffs===6&&/\d\.\ds/.test(grenadeGas.hud.grenade)&&guide.includes('GRENADE')&&guide.includes('4s cooldown')&&faded.playerOccluded&&!faded.playerGhostVisible&&faded.fadedBuildings.some(b=>b.opacity<=0.2)&&restored.fadedBuildings.length===0&&thresholds.every(t=>t.counts.infected>=t.target&&t.threatLabel===expected(t.counts.infected)&&t.hud.threat===t.threatLabel)&&beforeSevere.counts.infected<40&&!beforeSevere.sergeantsDeployed&&severe.counts.infected>=40&&severe.sergeantsDeployed&&severe.reservedSergeants===0&&severe.severeConvertedCount>0&&guide.includes('Calm (0–9 infected) → Moderate (10) → High (20) → Moderately High (30) → Severe (40)')&&!guide.includes('Critical');
console.log(JSON.stringify(output,null,2));console.log(ok?'ZONE3 SCREENSHOT PARITY CHROMIUM PASS':'ZONE3 SCREENSHOT PARITY CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
