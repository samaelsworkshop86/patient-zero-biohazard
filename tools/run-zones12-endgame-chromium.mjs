// [JOHNNY FIVE] Zones 1/2 endgame cleanup proof, 2026-12-26.
// At 12 humans (4 foot + fleeing traffic driver + squad crew 2 +
// parked SWAT-van driver 1 + jeep crew 2 + 2 extra foot = 12 via
// 4 foot kept incl. armed kinds as spawned), every hidden person must
// deploy on foot, be minimap-marked, and the zone must reach a win.
// Lose/restart regression included. Headless SwiftShader only;
// Aaron's WP36 verdict governs phone feel/FPS.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'zones12-endgame-2026-12-26');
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
const dbg = 9365;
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
const evl=async expr=>{ const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
  if(r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,1600));
  return r.result?.result?.value; };
async function shot(name){ await sleep(650);
  const s=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));
  return 'evidence/zones12-endgame-2026-12-26/'+name+'.png'; }
const H='window.PatientZeroShell.currentTestHooks()';
const deepText=`(()=>{let t=document.body.innerText||'';const walk=r=>{for(const e of r.querySelectorAll('*')){if(e.shadowRoot){t+=' '+(e.shadowRoot.textContent||'');walk(e.shadowRoot);}}};walk(document);return t.slice(0,6000);})()`;
const D='window.PatientZeroShell.currentDiagnostics()';
const results={};
for (const zone of ['city','residential']) {
  const url=`http://127.0.0.1:${server.address().port}/index.html?zone=${zone}&play=1`;
  await send('Page.navigate',{url});
  let ready=false;
  for(let i=0;i<140;i++){
    if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='${zone}'&&!!window.PatientZeroShell?.currentTestHooks?.()?.seedCleanupEndgame`)){ready=true;break;}
    await sleep(400);
  }
  if(!ready) throw new Error(zone+' not ready');
  await sleep(1500);
  const start=await evl(D);
  const startShot=await shot(zone+'-01-start-150');
  const seed=await evl(`${H}.seedCleanupEndgame()`);
  const seedDiag=await evl(D);
  const seedShot=await shot(zone+'-02-cleanup-seed-markers');
  // Step in chunks until hidden people all deploy, then until win.
  let deployed=null, seconds=0, last=null;
  for(let chunk=0;chunk<90;chunk++){
    last=await evl(`${H}.stepSim(1)`);
    seconds+=1;
    const d=await evl(D);
    if(!deployed && d.hiddenPeople===0 && d.totalHumans>0)
      deployed={seconds,totalHumans:d.totalHumans,onFoot:d.onFoot,hiddenPeople:d.hiddenPeople,vehicleCrew:d.vehicleCrew,endgameActive:d.endgameActive};
    if(d.totalHumans<=0 || d.over) break;
  }
  const endDiag=await evl(D);
  const hud=await evl(deepText);
  const winShot=await shot(zone+'-03-cleanup-win');
  // Lose/restart regression on a fresh load.
  await send('Page.navigate',{url});
  for(let i=0;i<140;i++){
    if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='${zone}'&&!!window.PatientZeroShell?.currentTestHooks?.()?.setPlayerHp`)) break;
    await sleep(400);
  }
  await sleep(1200);
  await evl(`${H}.hurtPlayerFrom(0,0,999)`);
  await sleep(800);
  const loseDiag=await evl(D);
  const loseHud=await evl(deepText);
  const loseShot=await shot(zone+'-04-lose');
  await evl(`(()=>{let b=document.getElementById('btnRestart');const walk=r=>{for(const e of r.querySelectorAll('*')){if(e.id==='btnRestart')b=e;if(e.shadowRoot)walk(e.shadowRoot);}};walk(document);b?.click();return !!b;})()`);
  await sleep(1500);
  const restartDiag=await evl(D);
  results[zone]={
    start:{totalHumans:start.totalHumans,onFoot:start.onFoot,drivers:start.drivers,demo:start.demo},
    seed,seedDiag:{totalHumans:seedDiag.totalHumans,onFoot:seedDiag.onFoot,hiddenPeople:seedDiag.hiddenPeople,vehicleCrew:seedDiag.vehicleCrew,endgameActive:seedDiag.endgameActive,infected:seedDiag.infected},
    deployed,seconds,last,
    end:{totalHumans:endDiag.totalHumans,onFoot:endDiag.onFoot,hiddenPeople:endDiag.hiddenPeople,vehicleCrew:endDiag.vehicleCrew,over:endDiag.over,infected:endDiag.infected,endgameDeployedVehicles:endDiag.endgameDeployedVehicles},
    winHud:/DISTRICT TAKEN|ZONE 2 TAKEN/i.test(hud),hudExcerpt:hud.slice(0,500),
    lose:{playerHp:loseDiag.playerHp,over:loseDiag.over,hud:/YOU FELL/i.test(loseHud)},
    restart:{totalHumans:restartDiag.totalHumans,over:restartDiag.over,playerHp:restartDiag.playerHp},
    screenshots:{startShot,seedShot,winShot,loseShot}
  };
}
const checks={};
for(const zone of ['city','residential']){
  const r=results[zone];
  checks[zone+'Start150']=r.start.totalHumans===150;
  checks[zone+'Seed12']=r.seed.totalHumans===12&&r.seed.endgameActive===true;
  checks[zone+'SeedHidden']=r.seedDiag.hiddenPeople===6&&r.seedDiag.vehicleCrew===5;
  checks[zone+'AllDeploy']=!!r.deployed&&r.deployed.hiddenPeople===0;
  checks[zone+'Win']=r.end.totalHumans===0&&r.end.hiddenPeople===0&&r.end.over===true;
  checks[zone+'Lose']=r.lose.over===true;
  checks[zone+'Restart150']=r.restart.totalHumans===150&&r.restart.over===false;
}
checks.pageErrors=pageErrors.length===0;
const out={checks,results,pageErrors};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(out,null,2));
console.log(JSON.stringify(out,null,2));
const pass=Object.values(checks).every(Boolean);
console.log(pass?'ZONES12 ENDGAME CHROMIUM PASS':'ZONES12 ENDGAME CHROMIUM FAIL');
proc.kill(); server.close();
process.exit(pass?0:1);
