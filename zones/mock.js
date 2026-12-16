window.MockZones={
 A:{id:'mock-a',config:{},build(ctx){ctx.scene.background=new THREE.Color(0x1a3a2a);const m=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.MeshBasicMaterial({color:0x66ff88}));ctx.scene.add(m);ctx.registerCleanup(()=>{ctx.scene.remove(m);m.geometry.dispose();m.material.dispose()});ctx._m=m},update(dt,ctx){if(ctx._m)ctx._m.rotation.y+=dt},cleanup(){}},
 B:{id:'mock-b',config:{},build(ctx){ctx.scene.background=new THREE.Color(0x2a1a3a);const m=new THREE.Mesh(new THREE.SphereGeometry(1.4,24,16),new THREE.MeshBasicMaterial({color:0xffaa33}));ctx.scene.add(m);ctx.registerCleanup(()=>{ctx.scene.remove(m);m.geometry.dispose();m.material.dispose()});ctx._m=m},update(dt,ctx){if(ctx._m)ctx._m.rotation.x+=dt},cleanup(){}},
 Fail:{id:'mock-fail',config:{},build(ctx){ctx.registerCleanup(()=>{});throw new Error('intentional partial-build failure')},cleanup(){}}
};
