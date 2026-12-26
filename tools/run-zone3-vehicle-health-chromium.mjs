// [JOHNNY FIVE] Zone 3 vehicle health bar / Brute wreck proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','vehicle-health-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9363,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=412,915',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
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
async function shot(name){await sleep(700);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));return{file:'evidence/vehicle-health-2026-12-26/'+name+'.png',render:await evl(`${H}.renderInfo()`)};}
const initial=await evl(`${H}.state()`);
const jeep1=await evl(`${H}.vehicleBruteProof('jeep',1)`);
const jeepDamagedShot=await shot('01-jeep-health-bar-after-1-slam');
const jeepRest=await evl(`${H}.vehicleBruteProof('jeep',3)`);
const jeepWreckShot=await shot('02-jeep-wrecked-by-brute');
const suv1=await evl(`${H}.vehicleBruteProof('mp_suv',1)`);
const suvDamagedShot=await shot('03-mp-suv-health-bar-after-1-slam');
const suvRest=await evl(`${H}.vehicleBruteProof('mp_suv',3)`);
const suvWreckShot=await shot('04-mp-suv-wrecked-by-brute');
const final=await evl(`${H}.state()`);
const jeepSlams=[...jeep1.slams,...jeepRest.slams];
const suvSlams=[...suv1.slams,...suvRest.slams];
const checks={
 pageErrors:pageErrors.length===0,
 initialPopulation150:initial.counts.humans+initial.counts.infected+initial.counts.dead===150,
 jeepHp390:jeep1.before.hp===390&&jeep1.before.maxhp===390,
 suvHp300:suv1.before.hp===300&&suv1.before.maxhp===300,
 jeepSlamDamage130:jeepSlams.map(s=>s.hp).join(',')==='260,130,0',
 suvSlamDamage130:suvSlams.map(s=>s.hp).join(',')==='170,40,0',
 barsVisibleDamaged:jeepSlams[0].barVisible&&suvSlams[0].barVisible&&Math.abs(jeepSlams[0].barFrac-260/390)<0.01&&Math.abs(suvSlams[0].barFrac-170/300)<0.01,
 wreckedThirdSlam:jeepSlams[2].wrecked&&suvSlams[2].wrecked&&!jeepSlams[1].wrecked&&!suvSlams[1].wrecked,
 crewTurnedNoDuplicates:jeepSlams[2].crewStates.every(s=>s==='infected')&&suvSlams[2].crewStates.every(s=>s==='infected')&&final.records.length===150,
 wreckFx:jeepRest.wreckFx&&suvRest.wreckFx&&jeepRest.crewMeshVisible===false&&suvRest.crewMeshVisible===false,
 renderBudget:[jeepDamagedShot,jeepWreckShot,suvDamagedShot,suvWreckShot].every(s=>s.render.calls<=70&&s.render.triangles<=65000)
};
const result={generatedAt:new Date().toISOString(),audit:{zones12:{mpSuvHp:300,jeepHp:390,bruteSlamVehicleDamage:130,slamsToWreck:3,bar:{mpSuv:{w:1.9,y:2.1},jeep:{w:2.0,y:2.3},trackHeight:0.22,fillHeight:0.14,fillColor:'0x9fc2ff',hiddenUntilDamaged:true},crew:'climbs out turned',biomassBonus:10,wreck:'charred hull, scorch, ember, flames, smoke'}},
 initialCounts:initial.counts,jeep:{first:jeep1,rest:jeepRest,slams:jeepSlams},suv:{first:suv1,rest:suvRest,slams:suvSlams},
 screenshots:{jeepDamagedShot,jeepWreckShot,suvDamagedShot,suvWreckShot},finalCounts:final.counts,checks,pageErrors,
 caveat:'Headless SwiftShader proof; Aaron WP36 phone verdict governs bar readability, wreck look, FPS/heat. Fixture holds crew deployment to isolate wreck crew outcome; normal play may deploy crew before wreck, remaining human records with no duplicates.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({checks,jeepSlams,suvSlams,shots:result.screenshots,pageErrors},null,2));
ws.close();proc.kill('SIGKILL');server.close();
const ok=Object.values(checks).every(Boolean);
console.log(ok?'ZONE3 VEHICLE HEALTH CHROMIUM PASS':'ZONE3 VEHICLE HEALTH CHROMIUM FAIL');
if(!ok)process.exit(1);
