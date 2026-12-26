// [JOHNNY FIVE] Zone 3 HQ transparency/hedges/Zone2 controls proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=process.env.CHROME||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir=path.join(root,'evidence','hq-trees-fences-2026-12-26');fs.mkdirSync(outDir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,rel==='/'?'index.html':rel);if(!p.startsWith(root)){res.writeHead(403);res.end();return;}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('nf');}else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dbg=9354,proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--window-size=412,915',`--remote-debugging-port=${dbg}`,'about:blank'],{stdio:['ignore','pipe','pipe']});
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
async function controls(){return evl(`(()=>{const ids=['z3-stick','z3-knob','z3-grenade','z3-brute','z3-mutator','z3-runner','z3-infector','z3-attack','z3-minimap'];return{viewport:{w:innerWidth,h:innerHeight},items:Object.fromEntries(ids.map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return[id,{x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height,text:e.textContent.trim()}];}))};})()`);}
async function shot(name){await sleep(650);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));return{file:'evidence/hq-trees-fences-2026-12-26/'+name+'.png',state:await evl(`${H}.state()`),render:await evl(`${H}.renderInfo()`),controls:await controls()};}
const portrait=await shot('01-portrait-spawn-trees');
await evl(`${H}.teleportPlayer(0,-34)`);await evl(`${H}.stepSim(1.0)`);
const hq=await shot('02-hq-all-transparent-player-color');
await evl(`${H}.setView('overview')`);await evl(`${H}.stepSim(0.6)`);
const parking=await shot('03-hq-parking-lot-no-trees');
await evl(`${H}.setView('parade')`);await evl(`${H}.stepSim(1.2)`);
const restored=await shot('04-hq-restored');
await evl(`${H}.teleportPlayer(24,50)`);await evl(`${H}.stepSim(0.6)`);
const tree=await shot('05-relocated-tree-visible-trunk');
async function drive(key,ms){await evl(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}'}))`);await sleep(ms);await evl(`window.dispatchEvent(new KeyboardEvent('keyup',{key:'${key}'}))`);return evl(`${H}.state()`);}
await evl(`${H}.teleportPlayer(88,-24)`);await evl(`${H}.stepSim(0.3)`);
const commsOpening=await drive('a',3500);
const commsShot=await shot('06-comms-east-opening');
await evl(`${H}.teleportPlayer(44,-24)`);await evl(`${H}.stepSim(0.3)`);
const commsFence=await drive('d',3500);
await evl(`${H}.teleportPlayer(-46,-24)`);await evl(`${H}.stepSim(0.3)`);
const unfenced=await drive('a',3500);
const fenceShot=await shot('07-unfenced-barracks-no-invisible-wall');
const out={portrait,hq,parking,restored,tree,commsOpening,commsShot,commsFence,unfenced,fenceShot,pageErrors,note:'Headless Chromium/SwiftShader only; Aaron WP36 verdict governs.'};
const placements=portrait.state.treePlacements||[];
out.checks={pageErrors:pageErrors.length===0,
 hqTransparent:hq.state.playerOccluded&&hq.state.fadedBuildings.some(b=>b.id==='col_hq_main'&&b.opacity>=0.08&&b.opacity<=0.12)&&['col_hq_main','col_hq_annex_west','col_hq_annex_east','col_hq_forecourt_details'].every(id=>hq.state.fadedBuildings.some(b=>b.id===id&&b.opacity<=0.12)),
 hqDetailFadeMeshes:hq.state.buildingFadeDebug.materials.some(m=>m.root==='Zone3TerrainMerged'&&m.z3Fade&&m.hasPatch&&m.depthWrite===false&&m.renderOrder===5),
 restored:restored.state.fadedBuildings.length===0,
 treeCount:portrait.state.treeCount===24&&placements.length===24,
 relocated:portrait.state.relocatedParkingLotTrees===4&&!placements.some(p=>p.z===-35&&Math.abs(p.x)<=40)&&[[-24,57],[24,57],[-22,64],[22,64]].every(d=>placements.some(p=>p.x===d[0]&&p.z===d[1])),
 exactVisibleFences:portrait.state.fenceColliderList.filter(c=>c.id.startsWith('visible_fence_')).length===15&&!portrait.state.fenceColliderList.some(c=>/west_barracks|west_tents|medical_facility|east_motor_pool|northeast_helipad/.test(c.id)),
 commsOpening:commsOpening.player.x<86,
 commsVisibleFenceSolid:commsFence.player.x<48.2,
 unfencedCrossing:unfenced.player.x<-50,
 renderBudget:portrait.render.calls<=70&&portrait.render.triangles<=60000};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify(out.checks));const ok=Object.values(out.checks).every(Boolean);console.log(ok?'ZONE3 HQ/TREES/FENCES CHROMIUM PASS':'ZONE3 HQ/TREES/FENCES CHROMIUM FAIL');
ws.close();proc.kill('SIGKILL');server.close();process.exit(ok?0:1);
