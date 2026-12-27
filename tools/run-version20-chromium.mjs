// [JOHNNY FIVE] Zone 3 public release proof, 2026-12-26.
// Aaron explicit merge/publish/unlock Dec 26: chronological Zone1-2-3,
// no campaign flag. Locked before Zone2, unlocked after, v2.0/cache proof.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'version20-2026-12-26');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.glb':'model/gltf-binary', '.jpg':'image/jpeg' };
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!p.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p,(e,d)=>{ if(e){res.writeHead(404);res.end('nf');}
    else { res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}); res.end(d); } });
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const dbg = 9371;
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
  return 'evidence/version20-2026-12-26/'+name+'.png'; }
const H='window.PatientZeroShell.currentTestHooks()';
async function waitZone(z){ for(let i=0;i<140;i++){
  if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='${z}'&&typeof window.PatientZeroShell?.currentTestHooks?.()?.state==='function'`)) return true;
  await sleep(400); } return false; }

// 1) Public behavior: fresh progress -> Zone3 locked/hidden until Zone2.
await send('Page.navigate',{url:base});
await sleep(2500);
const publicMenu = await evl(`({militaryHidden:document.getElementById('camp-military').classList.contains('hidden'),
  visibleZones:window.PatientZeroCampaign.visibleZones(), version:window.PatientZeroCampaign.version, status:document.getElementById('camp-status').textContent, scriptSrcs:[...document.scripts].map(x=>x.getAttribute('src')).filter(Boolean), title:document.title, meta:[...document.querySelectorAll('meta')].map(m=>m.getAttribute('content')||'').join(' | ')})`);
const publicShot = await shot('01-public-menu-zone3-locked');

// 2) Mutator hitch profile: infect, grant biomass, time mutate + next frames.
await send('Page.navigate',{url:base+'?zone=military-export&play=1'});
if(!await waitZone('military-export')) throw new Error('zone3 not ready');
await sleep(1500);
const poolAtLoad = await evl(`${H}.state().zombiePool`);
// Seed a standard zombie beside player via cleanup-free route: teleport to
// a foot human and attack until infected, then time each special mutation.
const mutProfile = await evl(`(async () => {
  const H = window.PatientZeroShell.currentTestHooks();
  const out = {};
  for (const kind of ['mutator','infector','runner','brute']) {
    for (let i=0;i<10;i++){
      const st=H.state();
      if (st.records.some(r=>r.state==='infected'&&r.mutation==='standard'&&Math.hypot(r.x-st.player.x,r.z-st.player.z)<3.2)) break;
      const t=st.records.find(r=>r.state==='human'&&r.role==='unarmed'&&!r.inVehicle&&!r.reserved);
      if(!t) break;
      H.teleportPlayer(t.x,t.z+0.8); H.attack(); H.stepSim(0.42,1/30);
    }
    const std=H.state().records.find(r=>r.state==='infected'&&r.mutation==='standard'); if(std) H.teleportPlayer(std.x,std.z+0.8);
    H.giveBiomass(100);
    const poolBefore = H.state().zombiePool;
    const t0 = performance.now();
    const res = H.mutate(kind);
    const tMutate = performance.now()-t0;
    const frameMs = [];
    for (let f=0; f<6; f++){
      const tf = performance.now();
      H.stepSim(1/30, 1/30);
      frameMs.push(+(performance.now()-tf).toFixed(2));
    }
    out[kind] = { res, poolBefore, builtDuringTap: H.state().zombiePool.built-poolBefore.built, reusedDuringTap: H.state().zombiePool.reused-poolBefore.reused, mutateMs:+tMutate.toFixed(2), frameMs,
      maxFrameMs:Math.max(...frameMs), pool:H.state().zombiePool,
      counts:H.state().counts };
  }
  return out;
})()`);
const mutShot = await shot('02-mutator-no-hitch');
const render = await evl(`${H}.renderInfo()`);

// 3) Public campaign: no flag, Zone2 complete -> Zone3 button, start, win,
//    play again, back to menu. Progress seeded via campaign API (staging).
await send('Page.navigate',{url:base+'?v=20261226v20'});
await sleep(2500);
await evl(`localStorage.setItem('pz_campaign_v15', JSON.stringify({city:true,residential:true,military:false}))`);
await send('Page.navigate',{url:base+'?v=20261226v20'});
await sleep(2500);
const campMenu = await evl(`({militaryHidden:document.getElementById('camp-military').classList.contains('hidden'),
  militaryDisabled:document.getElementById('camp-military').disabled,
  sub:document.getElementById('camp-military-sub').textContent,
  visibleZones:window.PatientZeroCampaign.visibleZones()})`);
const campShot = await shot('03-campaign-menu-zone3-unlocked');
await evl(`document.getElementById('camp-military').click()`);
const started = await waitZone('military-export');
await sleep(1200);
const startState = await evl(`${H}.state().counts`);
const startShot = await shot('04-campaign-zone3-start');
// Win via cleanup seed, then campaign win screen + play again.
await evl(`${H}.seedCleanupEndgame()`);
let winCounts=null;
for(let i=0;i<24;i++){ await evl(`${H}.stepSim(5,1/30)`); await evl(`${H}.giveBiomass(100)`);
  winCounts = await evl(`${H}.state().counts`); if(winCounts.humans<=0) break; }
await sleep(4200); // campCheckWin poll + 2.5s beat
const winScreen = await evl(`({title:document.getElementById('camp-win-title').textContent,
  againSub:document.getElementById('camp-again-sub').textContent,
  menuHidden:document.getElementById('campaign').classList.contains('hidden'),
  camp:window.PatientZeroCampaign.state()})`);
const winShot = await shot('05-campaign-zone3-win');
await evl(`document.getElementById('camp-again').click()`);
let restarted=false, restartCounts=null;
for(let i=0;i<60;i++){ await sleep(500);
  try{ const c=await evl(`${H}.state().counts`);
    if(c && c.humans===150){ restarted=true; restartCounts=c; break; } }catch(e){}
}
const restartShot = await shot('06-campaign-zone3-play-again');

const checks = {
  pageErrors: pageErrors.length===0,
  publicZone3Locked: publicMenu.militaryHidden && !publicMenu.visibleZones.includes('military'),
  versionCache: publicMenu.title.includes('v2.0') && publicMenu.meta.includes('Campaign v2.0') && publicMenu.meta.includes('og-image.jpg?v=20261226v20') && !/v1\.[89]/.test(publicMenu.title+' '+publicMenu.meta+' '+publicMenu.status) && publicMenu.version==='2.0' && publicMenu.status.includes('v2.0') && publicMenu.scriptSrcs.filter(x=>x.includes('?v=')).every(x=>x.includes('20261226v20')),
  poolPrewarmed: poolAtLoad && poolAtLoad.prewarmed===5,
  mutatorOk: mutProfile.mutator.res.ok===true,
  mutatorNoBuildOnTap: mutProfile.mutator.builtDuringTap===0 && mutProfile.mutator.reusedDuringTap>=1,
  mutatorFrameFast: mutProfile.mutator.maxFrameMs < 120,
  allSpecialsOk: ['infector','runner','brute'].every(k=>mutProfile[k].res.ok),
  campaignUnlockVisible: !campMenu.militaryHidden && !campMenu.militaryDisabled && campMenu.visibleZones.includes('military'),
  campaignStart150: started && startState.humans===150,
  campaignWin: winCounts && winCounts.humans===0 && winScreen.title==='ZONE 3 COMPLETE!' && winScreen.camp.military===true,
  playAgain150: restarted && restartCounts.humans===150,
};
const result = { generatedAt:new Date().toISOString(), checks, pageErrors,
  publicMenu, poolAtLoad, mutProfile, render, campMenu, startState,
  winCounts, winScreen, restartCounts,
  shots:{publicShot,mutShot,campShot,startShot,winShot,restartShot} };
fs.writeFileSync(path.join(outDir,'results.json'), JSON.stringify(result,null,2));
console.log(JSON.stringify({checks, mutator:mutProfile.mutator, poolAtLoad, render},null,2));
ws.close(); proc.kill(); server.close();
if (!Object.values(checks).every(Boolean)) process.exit(1);
