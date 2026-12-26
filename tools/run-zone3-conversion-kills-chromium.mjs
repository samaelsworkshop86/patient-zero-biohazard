// [JOHNNY FIVE] Zone 3 conversion/zombie-kill/dense-render proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','conversion-kills-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9355,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=412,915',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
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

async function shot(name){await sleep(650);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));const state=await evl(`${H}.state()`);return{file:'evidence/conversion-kills-2026-12-26/'+name+'.png',counts:state.counts,threat:state.threatLabel,player:state.player,conversionBaseline:state.conversionBaseline,conversionCounts:state.conversionCounts,severeConvertedCount:state.severeConvertedCount,sergeantsDeployed:state.sergeantsDeployed,reservedSergeants:state.reservedSergeants,shotsFired:state.shotsFired,shotsHit:state.shotsHit,zombieDeaths:state.zombieDeaths,locked:state.locked,render:await evl(`${H}.renderInfo()`),breakdown:await evl(`${H}.renderBreakdown()`)};}
async function infectOne(){return evl(`(()=>{const h=${H};const st=h.state();const t=(st.counts.infected>=30?st.records.find(r=>r.state==='human'&&r.role!=='unarmed'&&!r.inVehicle&&!r.reserved):null)||st.records.find(r=>r.state==='human'&&r.role==='unarmed'&&!r.inVehicle&&!r.reserved);if(!t)return null;h.teleportPlayer(t.x,t.z+0.8);const a=h.attack();h.stepSim(0.39);return a;})()`);}
const suvAngles=[];
async function suvShot(label,dx,dz){const v=await evl(`(()=>{const h=${H};const v=h.state().vehicles.find(v=>v.id==='veh_mp_suv_pool_1');h.teleportPlayer(v.x+${dx},v.z+${dz});h.stepSim(0.25);return h.state().vehicles.find(v=>v.id==='veh_mp_suv_pool_1');})()`);const s=await shot(label);suvAngles.push({label,vehicle:v,...s});return s;}
await suvShot('00a-suv-close-front',3.2,4.2);
await suvShot('00b-suv-close-side',5.2,0.4);
await suvShot('00c-suv-close-rear',-3.4,-4.4);
const rotateText=await evl(`document.body.innerText.includes('ROTATE TO LANDSCAPE')||!!document.getElementById('z3-rotate')`);
const stages=[];
async function infectUntil(target,label){let guard=0,st=await evl(`${H}.state()`);while(st.counts.infected<target&&guard++<120&&!st.player.dead){await infectOne();st=await evl(`${H}.state()`);}await evl(`${H}.stepSim(0.2)`);const s=await shot(label);stages.push({target,...s});return s;}
const moderate=await infectUntil(10,'01-moderate-25-conversion');
const high=await infectUntil(20,'02-high-45-conversion');
const modHigh=await infectUntil(30,'03-moderately-high-65-conversion');
const severe=await infectUntil(40,'04-severe-80-conversion-sergeants');
await evl(`${H}.setView('parade')`);await evl(`${H}.stepSim(0.8)`);
const dense=await shot('05-dense-severe-render');
const spread=await evl(`(()=>{const z=${H}.state().records.filter(r=>r.state==='infected');let nearest=[];z.forEach(a=>{let m=1e9;z.forEach(b=>{if(a!==b)m=Math.min(m,Math.hypot(a.x-b.x,a.z-b.z));});if(m<1e8)nearest.push(m);});return{infected:z.length,avgNearest:nearest.length?nearest.reduce((a,b)=>a+b,0)/nearest.length:0,minNearest:nearest.length?Math.min(...nearest):0,clumped:nearest.filter(x=>x<0.7).length};})()`);
await evl(`${H}.setView('overview')`);await evl(`${H}.stepSim(0.5)`);
const spreadShot=await shot('05b-dense-zombie-spread-overview');
await evl(`${H}.setView('parade')`);
const combat=await evl(`${H}.combatSim(20)`);
const after=await shot('06-after-combat-zombie-kills');
const guide=await evl(`document.querySelector('#z3-guide')?.textContent.replace(/\\s+/g,' ').trim()`);
const out={suvAngles,rotateText,stages,dense,spread,spreadShot,combat,after,guide,pageErrors,note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs FPS/heat/balance.'};
const total=st=>st.counts.humans+st.counts.infected+st.counts.dead;
out.checks={pageErrors:pageErrors.length===0,population150:[moderate,high,modHigh,severe,after].every(x=>total(x)===150),
 conversionIncreasing:moderate.severeConvertedCount>0&&high.severeConvertedCount>moderate.severeConvertedCount&&modHigh.severeConvertedCount>high.severeConvertedCount&&severe.severeConvertedCount>modHigh.severeConvertedCount,
 conversion80:severe.severeConvertedCount>=Math.floor(severe.conversionBaseline*0.8)-2||severe.counts.unarmed===0,
 sergeantSevere:severe.sergeantsDeployed&&severe.reservedSergeants===0,
 zombieKills:after.zombieDeaths>0,shots:after.shotsFired>0&&after.shotsHit>0,
 playerNotInstaKilled:!after.player.dead&&combat.hpMin>0,
 denseBudget:dense.render.calls<=70&&dense.render.triangles<=60000,spread:spread.avgNearest>=0.75&&spread.clumped<=spread.infected*0.35,
 rotateRemoved:!rotateText,suvCrewVisible:suvAngles.every(x=>x.vehicle.crewMeshVisible===true&&x.vehicle.crew.every(c=>c.inVehicle)),guide:guide.includes('cumulative 25% at Moderate, 45% at High, 65% at Moderately High, and 80% at Severe')&&guide.includes('MP 5, soldier 7, Sergeant 8, jeep 9')};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify({checks:out.checks,stages:stages.map(x=>({target:x.target,counts:x.counts,converted:x.severeConvertedCount,render:x.render})),dense:dense.render,combat,after:{counts:after.counts,player:after.player,zombieDeaths:after.zombieDeaths,shotsFired:after.shotsFired,shotsHit:after.shotsHit,render:after.render}},null,2));
const ok=Object.values(out.checks).every(Boolean);console.log(ok?'ZONE3 CONVERSION/KILLS CHROMIUM PASS':'ZONE3 CONVERSION/KILLS CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
