// [JOHNNY FIVE] Zone 3 main-character dark-color proof, 2026-12-26.
// Aaron: player colors darker, not washed out. Captures Zones 1/2/3,
// Zone 3 before/after composite, HQ fade, and exact player materials.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'player-dark-2026-12-26');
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
const dbg = 9366;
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
async function shot(name){ await sleep(700);
  const s=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(s.result.data,'base64'));
  return 'evidence/player-dark-2026-12-26/'+name+'.png'; }
const H='window.PatientZeroShell.currentTestHooks()';
const shots={}; let zone3State=null, hqState=null;
for (const zone of ['city','residential','military-export']) {
  const url=`http://127.0.0.1:${server.address().port}/index.html?zone=${zone}&play=1`;
  await send('Page.navigate',{url});
  let ready=false;
  for(let i=0;i<140;i++){
    if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='${zone}'&&!!window.PatientZeroShell?.currentTestHooks?.()`)){ready=true;break;}
    await sleep(400);
  }
  if(!ready) throw new Error(zone+' not ready');
  await sleep(1500);
  shots[zone]=await shot(zone==='city'?'01-zone1-player':zone==='residential'?'02-zone2-player':'04-zone3-player-after');
  if(zone==='military-export'){
    zone3State=await evl(`${H}.state()`);
    await evl(`${H}.teleportPlayer(0,-24); ${H}.stepSim(1.2,1/30)`);
    hqState=await evl(`${H}.state()`);
    shots.hq=await shot('05-zone3-hq-fade-player-dark');
  }
}
// Composite Zone1 | Zone2 | Zone3 before | Zone3 after, player-centered crops.
const py = `
from PIL import Image, ImageDraw
import os, json
root=${JSON.stringify(root)}
out=os.path.join(root,'evidence/player-dark-2026-12-26')
panels=[
 ('ZONE 1 CITY', os.path.join(out,'01-zone1-player.png')),
 ('ZONE 2 RESIDENTIAL', os.path.join(out,'02-zone2-player.png')),
 ('ZONE 3 BEFORE', os.path.join(root,'evidence/priority-2026-12-26/01-start-hud-44px.png')),
 ('ZONE 3 AFTER', os.path.join(out,'04-zone3-player-after.png')),
]
W,H=420,520
sheet=Image.new('RGB',(W*4,H+54),(18,22,20))
d=ImageDraw.Draw(sheet)
stats={}
for i,(label,p) in enumerate(panels):
    im=Image.open(p).convert('RGB')
    # Player is screen-centered in all zones; crop around YOU/player.
    cx,cy=im.width//2, int(im.height*0.53)
    crop=im.crop((cx-210,cy-260,cx+210,cy+260)).resize((W,H))
    sheet.paste(crop,(i*W,54))
    d.rectangle((i*W,0,(i+1)*W,54),fill=(28,36,32))
    d.text((i*W+18,18),label,fill=(255,255,255))
    # Tight torso sample around player center for before/after luminance.
    box=im.crop((cx-22,cy-28,cx+22,cy+42))
    px=list(box.getdata())
    lum=sum(0.2126*r+0.7152*g+0.0722*b for r,g,b in px)/len(px)
    stats[label]={'torsoMeanLuminance':round(lum,2),'size':im.size}
sheet.save(os.path.join(out,'03-player-side-by-side.png'))
print(json.dumps(stats))
`;
const comp=spawnSync('python3',['-c',py],{encoding:'utf8'});
if(comp.status!==0) throw new Error('composite failed '+comp.stderr);
const pixelStats=JSON.parse(comp.stdout.trim().split('\n').pop());
const mats=zone3State.playerMaterials||[];
const nonVein=mats.filter(m=>m.emissive==='000000');
const vein=mats.filter(m=>m.emissive && m.emissive!=='000000');
const checks={
  pageErrors:pageErrors.length===0,
  population150:zone3State.counts.humans===150,
  noEmissiveLift:nonVein.length>=1&&nonVein.every(m=>m.emissiveIntensity===1||m.emissiveIntensity===0),
  exactRoughnessPreserved:nonVein.some(m=>Math.abs(m.roughness-0.8)<0.001),
  veinEmissivePreserved:vein.length>=1&&vein.every(m=>['22e34d','52ff78'].includes(m.emissive)),
  darkerThanBefore:pixelStats['ZONE 3 AFTER'].torsoMeanLuminance < pixelStats['ZONE 3 BEFORE'].torsoMeanLuminance,
  hqTransparentNotInvisible:hqState.fadedBuildings.some(b=>b.id.startsWith('col_hq')&&b.opacity>=0.1&&b.opacity<=0.25),
  playerNotGhost:hqState.playerGhostVisible===false
};
const result={generatedAt:new Date().toISOString(),checks,pageErrors,pixelStats,
  playerMaterials:mats,
  lightingComparison:{
    zone1:'ACES 1.35 calm, hemi 0xeef7ff/0x8fa088 1.85, sun 0xfff8e6 3.4, fill 0xbad8ff 1.15',
    zone2:'ACES 1.24, hemi 0xffcda3/0x5c4f3d 1.55, sun 0xff9b48 3.55, fill 0xa385bd 0.85',
    zone3:'ACES 1.30, hemi 0xeef7ff/0x8fa088 1.85, sun 0xfff8e6 3.25, fill 0xbad8ff 1.15',
    exactPlayerColors:'suit 0x2f3338 rough .80, trim 0x23262b, skin 0x5b6150, mask 0x2c313a, hair 0x191b20, eyes 0x6dff8c, veins 0x34f560/0x22e34d and 0x8cff9f/0x52ff78',
    rootCause:'Zone 3-only emissive lift plus roughness cap washed charcoal suit green-gray; removed, exact legacy materials preserved.'},
  hq:{faded:hqState.fadedBuildings,playerOccluded:hqState.playerOccluded,ghost:hqState.playerGhostVisible},
  screenshots:{...shots,sideBySide:'evidence/player-dark-2026-12-26/03-player-side-by-side.png'},
  caveat:'Headless SwiftShader supporting proof only; Aaron WP36 verdict governs phone color/FPS. No Zones1/2/public/publish/unlock changes.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
ws.close(); proc.kill('SIGKILL'); server.close();
const ok=Object.values(checks).every(Boolean);
console.log(ok?'ZONE3 PLAYER DARK CHROMIUM PASS':'ZONE3 PLAYER DARK CHROMIUM FAIL');
if(!ok)process.exit(1);
