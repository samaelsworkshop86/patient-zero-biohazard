// [JOHNNY FIVE] Zone 3 environment dark-grade proof, 2026-12-26.
// Aaron: entire environment darker, everything washed out.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const outDir = path.join(root, 'evidence', 'environment-dark-2026-12-26');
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
const dbg = 9367;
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
  return 'evidence/environment-dark-2026-12-26/'+name+'.png'; }
const H='window.PatientZeroShell.currentTestHooks()';
const shots={}, states={};
for (const zone of ['city','residential','military-export']) {
  await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/index.html?zone=${zone}&play=1`});
  let ready=false;
  for(let i=0;i<140;i++){ if(await evl(`window.PatientZeroShell?.currentZoneId?.()==='${zone}'&&!!window.PatientZeroShell?.currentTestHooks?.()`)){ready=true;break;} await sleep(400); }
  if(!ready) throw new Error(zone+' not ready');
  await sleep(1500);
  if(zone!=='military-export'){ shots[zone]=await shot(zone==='city'?'01-zone1-environment':'02-zone2-environment'); continue; }
  for(const view of ['spawn','parade','hq','motorpool','helipad','overview']){
    await evl(`${H}.setView('${view}'); ${H}.stepSim(0.5,1/30)`);
    states[view]=await evl(`${H}.state()`); states[view].render=await evl(`${H}.renderInfo()`);
    shots[view]=await shot('zone3-'+view+'-after');
  }
  await evl(`${H}.teleportPlayer(0,-24); ${H}.stepSim(1.2,1/30)`);
  states.hqFade=await evl(`${H}.state()`);
  shots.hqFade=await shot('zone3-hq-fade-player-dark');
}
const py=`
from PIL import Image,ImageDraw
import os,json,colorsys
root=${JSON.stringify(root)}; out=os.path.join(root,'evidence/environment-dark-2026-12-26')
panels=[('ZONE 1 CITY',os.path.join(out,'01-zone1-environment.png')),('ZONE 2 RESIDENTIAL',os.path.join(out,'02-zone2-environment.png')),('ZONE 3 BEFORE',os.path.join(root,'evidence/player-dark-2026-12-26/04-zone3-player-after.png')),('ZONE 3 AFTER',os.path.join(out,'zone3-spawn-after.png'))]
W,H=420,360; sheet=Image.new('RGB',(W*4,H+54),(18,22,20)); d=ImageDraw.Draw(sheet); stats={}
for i,(label,p) in enumerate(panels):
 im=Image.open(p).convert('RGB'); crop=im.crop((0,54,im.width,im.height)).resize((W,H)); sheet.paste(crop,(i*W,54)); d.rectangle((i*W,0,(i+1)*W,54),fill=(28,36,32)); d.text((i*W+18,18),label,fill=(255,255,255))
 px=list(im.crop((0,54,im.width,im.height)).resize((211,168)).getdata())
 lum=sum(.2126*r+.7152*g+.0722*b for r,g,b in px)/len(px)
 sat=sum(colorsys.rgb_to_hsv(r/255,g/255,b/255)[1] for r,g,b in px)/len(px)
 stats[label]={'meanLuminance':round(lum,2),'meanSaturation':round(sat,4)}
# District contact sheet after.
views=['spawn','parade','hq','motorpool','helipad','overview']; sheet2=Image.new('RGB',(W*3,(H+54)*2),(18,22,20)); d2=ImageDraw.Draw(sheet2)
for i,v in enumerate(views):
 im=Image.open(os.path.join(out,'zone3-'+v+'-after.png')).convert('RGB').crop((0,54,1688,780)).resize((W,H)); x=(i%3)*W; y=(i//3)*(H+54); sheet2.paste(im,(x,y+54)); d2.rectangle((x,y,x+W,y+54),fill=(28,36,32)); d2.text((x+18,y+18),'ZONE 3 '+v.upper()+' AFTER',fill=(255,255,255))
sheet.save(os.path.join(out,'03-environment-side-by-side.png')); sheet2.save(os.path.join(out,'04-zone3-districts-after.png')); print(json.dumps(stats))
`;
const comp=spawnSync('python3',['-c',py],{encoding:'utf8'}); if(comp.status!==0) throw new Error('composite '+comp.stderr);
const pixelStats=JSON.parse(comp.stdout.trim().split('\n').pop());
const st=states.spawn, mats=st.playerMaterials||[], nonVein=mats.filter(m=>m.emissive==='000000');
const checks={pageErrors:pageErrors.length===0,population150:st.counts.humans===150,
 gradeExact:st.environmentGrade.exposure===1.18&&st.environmentGrade.hemi===1.45&&st.environmentGrade.sun===3.05&&st.environmentGrade.fill===0.72,
 darkerThanBefore:pixelStats['ZONE 3 AFTER'].meanLuminance<pixelStats['ZONE 3 BEFORE'].meanLuminance,
 saturationNotLower:pixelStats['ZONE 3 AFTER'].meanSaturation>=pixelStats['ZONE 3 BEFORE'].meanSaturation,
 playerDarkPreserved:nonVein.length>=1&&nonVein.every(m=>m.emissiveIntensity===1||m.emissiveIntensity===0),
 hqTransparentNotInvisible:states.hqFade.fadedBuildings.some(b=>b.id.startsWith('col_hq')&&b.opacity>=0.1&&b.opacity<=0.25),
 playerNotGhost:states.hqFade.playerGhostVisible===false,
 readableNotBlack:pixelStats['ZONE 3 AFTER'].meanLuminance>55};
const result={generatedAt:new Date().toISOString(),checks,pageErrors,pixelStats,environmentGrade:st.environmentGrade,
 lightingComparison:{zone1:'ACES 1.35 calm, hemi 1.85, sun 3.4, fill 1.15, fog 0x9ed7f7 90-210, darker saturated authored palette',zone2:'ACES 1.24, warm hemi 1.55, sun 3.55, fill 0.85, fog 95-225',zone3Before:'ACES 1.30, hemi 1.85, sun 3.25, fill 1.15, fog 0x9ed7f7 90-210, pale exported palette',zone3After:'ACES 1.18, hemi 1.45, sun 3.05, fill 0.72, fog/sky 0x86c6ee 105-240, environment materials lightness x0.86 saturation x1.18; exact geometry/design/player preserved'},
 render:Object.fromEntries(Object.entries(states).map(([k,v])=>[k,v.render||v.renderer||null])),
 hqFade:{faded:states.hqFade.fadedBuildings,ghost:states.hqFade.playerGhostVisible},
 screenshots:{...shots,sideBySide:'evidence/environment-dark-2026-12-26/03-environment-side-by-side.png',districts:'evidence/environment-dark-2026-12-26/04-zone3-districts-after.png'},
 caveat:'Headless SwiftShader supporting proof only; Aaron WP36 verdict governs phone color/readability/FPS. No Zones1/2/public/publish/unlock changes.'};
fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(result,null,2)); console.log(JSON.stringify(result,null,2));
ws.close(); proc.kill('SIGKILL'); server.close();
const ok=Object.values(checks).every(Boolean); console.log(ok?'ZONE3 ENVIRONMENT DARK CHROMIUM PASS':'ZONE3 ENVIRONMENT DARK CHROMIUM FAIL'); if(!ok)process.exit(1);
