(function(){
 const canvas=document.getElementById('c'),status=document.getElementById('status');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(60,1,0.1,100);camera.position.set(0,2,7);
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);resize();
 const engine=window.PatientZeroEngine.createEngine();let current=null,last=performance.now(),busy=false;
 async function load(def){if(busy)return;busy=true;try{if(engine.state==='active')await engine.unload();scene.clear();await engine.load({...def,build:ctx=>def.build({...ctx,scene}),update:(dt,ctx)=>def.update&&def.update(dt,{...ctx,scene}),cleanup:ctx=>def.cleanup&&def.cleanup({...ctx,scene})});current=def;status.textContent='Loaded '+def.id+' state='+engine.state}catch(e){status.textContent='Rollback: '+e.message+' state='+engine.state;scene.clear()}finally{busy=false}}
 document.getElementById('a').onclick=()=>load(MockZones.A);
 document.getElementById('b').onclick=()=>load(MockZones.B);
 document.getElementById('r').onclick=()=>current&&load(current);
 document.getElementById('f').onclick=()=>load(MockZones.Fail);
 function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;if(engine.update)engine.update(dt);renderer.render(scene,camera);requestAnimationFrame(loop)}
 requestAnimationFrame(loop);load(MockZones.A);
})();
// Diagnostic HUD + input: keys 1/2/R/F load zones; status shows state/listeners
addEventListener('keydown',e=>{const s=document.getElementById('status');if(s)s.textContent+=' key='+e.key});
