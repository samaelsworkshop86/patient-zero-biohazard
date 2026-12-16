(function(){
 const canvas=document.getElementById('c'),status=document.getElementById('status');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(60,1,0.1,100);camera.position.set(0,2,7);
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);resize();
 const engine=window.PatientZeroEngine?window.PatientZeroEngine.createEngine():null;
 // core.js exports for Node; browser fallback minimal lifecycle using same contract
 let current=null,last=performance.now();
 async function load(z){try{if(current&&current.cleanup)await current.cleanup({scene});scene.clear();const ctx={scene,registerCleanup:fn=>ctx._c.push(fn),_c:[]};await z.build(ctx);current={def:z,ctx};status.textContent='Loaded '+z.id}catch(e){status.textContent='Failure rollback: '+e.message;scene.clear();current=null}}
 document.getElementById('a').onclick=()=>load(MockZones.A);
 document.getElementById('b').onclick=()=>load(MockZones.B);
 document.getElementById('r').onclick=()=>current&&load(current.def);
 document.getElementById('f').onclick=()=>load(MockZones.Fail);
 function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;if(current&&current.def.update)current.def.update(dt,current.ctx);renderer.render(scene,camera);requestAnimationFrame(loop)}
 requestAnimationFrame(loop);load(MockZones.A);
})();
