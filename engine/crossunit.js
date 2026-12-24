'use strict';
/* Cross-unit instanced rendering (staging, Dec 24 2026).
   Derived round-flat-face assets only. Each unit keeps its OWN rig handle
   (independent state/animation/identity); only rendering is shared:
   template parts are pivot-merged (rigid parts under one animated pivot,
   vertex-colour baked) and drawn as one InstancedMesh per group across
   all units of a category+tier. Sergeant = visual asset only. */
var CrossUnit=(function(){
  var NAMED_DYNAMIC=/shoulder|elbow|hand|hip|knee|ankle|foot|head|spine|pelvis|chest|turret|wheel|gun|rifle|pistol|flash|yaw|pitch|recoil|steering|neck/i;
  function nodesOf(root){var a=[];root.traverse(function(o){a.push(o);});return a;}
  function chainVisible(m){var p=m;while(p){if(!p.visible)return false;p=p.parent;}return true;}
  function localSig(o){return [o.position.x,o.position.y,o.position.z,
    o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w,
    o.scale.x,o.scale.y,o.scale.z].map(function(v){return v.toFixed(5);}).join(',');}
  /* Detect animated nodes by stepping the rig (walk update; Sergeant all
     4 phases). Named limb/equipment nodes are always dynamic boundaries,
     covering modes not sampled here (aim/shoot poses move those pivots). */
  function analyseDynamic(key,handle){
    var nodes=nodesOf(handle.root),dyn=new Set(),base=null;
    handle.__bindSnapshot=nodes.map(function(o){return{p:o.position.toArray(),
      q:o.quaternion.toArray(),s:o.scale.toArray(),v:o.visible};});
    nodes.forEach(function(o,i){if(o.name&&NAMED_DYNAMIC.test(o.name))dyn.add(i);});
    function sample(){if(!base){base=nodes.map(localSig);return;}
      nodes.forEach(function(o,i){if(localSig(o)!==base[i])dyn.add(i);});}
    if(key==='sergeant'&&handle.rig&&handle.rig.setPhase){
      for(var ph=0;ph<4;ph++){handle.rig.setPhase(ph,true);
        for(var w=0;w<20;w++)handle.update(1/30);
        base=null;sample();
        for(var s=0;s<60;s++){handle.update(1/30);sample();}}
      handle.rig.setPhase(0,true);
    }else{
      for(var w2=0;w2<30;w2++)handle.update(1/30);
      base=null;sample();
      for(var s2=0;s2<120;s2++){handle.update(1/30);sample();}
    }
    return dyn;
  }
  function meshWorldSize(m){
    m.geometry.computeBoundingBox();
    var sz=m.geometry.boundingBox.getSize(new THREE.Vector3())
      .multiply(m.getWorldScale(new THREE.Vector3()));
    return Math.max(Math.abs(sz.x),Math.abs(sz.y),Math.abs(sz.z));
  }
  var imgIds=new WeakMap(),imgSeq=0;
  function mapKey(mat){
    if(!mat.map)return'nomap';
    var img=mat.map.image;
    if(img&&(typeof img==='object')){
      if(!imgIds.has(img))imgIds.set(img,'img'+(++imgSeq));
      return imgIds.get(img)+':'+mat.map.wrapS+'/'+mat.map.wrapT;}
    return mat.map.uuid;}
  function matClass(m){
    var mat=m.material;
    return [mapKey(mat),mat.transparent?'t'+mat.opacity:'opaque',
      mat.emissive&&mat.emissive.getHex()?('e'+mat.emissive.getHexString()):'noem',
      mat.side].join('|');
  }
  function mergeGroupGeometries(items,pivot){
    /* items: {mesh,nodeIndex}; bake transform relative to pivot bind pose */
    pivot.updateWorldMatrix(true,false);
    var inv=new THREE.Matrix4().copy(pivot.matrixWorld).invert();
    var parts=items.map(function(it){
      var m=it.mesh;m.updateWorldMatrix(true,false);
      var g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
      var rel=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);
      g.applyMatrix4(rel);
      if(!g.attributes.uv){var n=g.attributes.position.count;
        g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));}
      if(!g.attributes.normal)g.computeVertexNormals();
      var c=m.material.color?m.material.color:new THREE.Color(1,1,1);
      var cnt=g.attributes.position.count,col=new Float32Array(cnt*3);
      for(var i=0;i<cnt;i++){col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
      g.setAttribute('color',new THREE.BufferAttribute(col,3));
      return g;});
    var total=0;parts.forEach(function(g){total+=g.attributes.position.count;});
    var out=new THREE.BufferGeometry();
    ['position','normal','uv','color'].forEach(function(name){
      var itemSize=parts[0].attributes[name].itemSize;
      var arr=new Float32Array(total*itemSize),off=0;
      parts.forEach(function(g){arr.set(g.attributes[name].array,off);
        off+=g.attributes.position.count*itemSize;});
      out.setAttribute(name,new THREE.BufferAttribute(arr,itemSize));});
    parts.forEach(function(g){g.dispose();});
    out.computeBoundingBox();out.computeBoundingSphere();
    return out;
  }
  function groupMaterial(sampleMesh){
    var m=sampleMesh.material;
    var mat=new THREE.MeshStandardMaterial({
      color:0xffffff,vertexColors:true,map:m.map||null,
      roughness:m.roughness==null?0.8:m.roughness,
      metalness:m.metalness==null?0:m.metalness,
      transparent:!!m.transparent,opacity:m.opacity==null?1:m.opacity,
      side:m.side,flatShading:!!m.flatShading});
    if(m.emissive&&m.emissive.getHex()){mat.emissive.copy(m.emissive);
      if(m.emissiveIntensity!=null)mat.emissiveIntensity=m.emissiveIntensity;}
    if(m.alphaTest)mat.alphaTest=m.alphaTest;
    mat.depthWrite=m.depthWrite!==false;
    return mat;
  }
  /* Build template catalogue for a category. opts.subtreeTopChild: only
     parts under root.children[n] (Sergeant person extraction). */
  function createTemplate(key,opts){
    opts=opts||{};
    var handle=buildDerived(key);
    var dyn=analyseDynamic(key,handle);
    /* PERF FIX: restore bind snapshot taken before analysis instead of
       building the whole derived rig a second time per template. */
    if(handle.__bindSnapshot){var bn=nodesOf(handle.root);
      bn.forEach(function(o,i){var t=handle.__bindSnapshot[i];if(!t)return;
        o.position.fromArray(t.p);o.quaternion.fromArray(t.q);o.scale.fromArray(t.s);o.visible=t.v;});
      delete handle.__bindSnapshot;}
    handle.root.position.set(0,0,0);handle.root.rotation.set(0,0,0);
    handle.root.updateMatrixWorld(true);
    var nodes=nodesOf(handle.root);
    var nodeIndex=new Map();nodes.forEach(function(o,i){nodeIndex.set(o,i);});
    var subtreeRoot=opts.subtreeTopChild!=null?handle.root.children[opts.subtreeTopChild]:null;
    function inSubtree(o){if(!subtreeRoot)return true;var p=o;
      while(p){if(p===subtreeRoot)return true;p=p.parent;}return false;}
    function pivotOf(mesh){
      var p=mesh;
      while(p&&p!==handle.root){
        if(dyn.has(nodeIndex.get(p)))return p;
        p=p.parent;}
      return handle.root;}
    function buildTier(minPartSize){
      var groups=new Map(),fx=[];
      meshList(handle.root).forEach(function(m){
        if(!inSubtree(m))return;
        if(!chainVisible(m)){fx.push(m);return;}
        if(minPartSize>0&&!m.material.transparent&&meshWorldSize(m)<minPartSize){
          /* never cull heads/headgear at distance (headless read) */
          var wp=new THREE.Vector3().setFromMatrixPosition(m.matrixWorld);
          var headish=wp.y>1.38,p2=m;
          while(p2){if(p2.name&&/head|cap|beret|helmet/i.test(p2.name))headish=true;p2=p2.parent;}
          if(!headish)return;}
        var pivot=pivotOf(m);
        var gk=nodeIndex.get(pivot)+'|'+matClass(m);
        if(!groups.has(gk))groups.set(gk,{pivot:pivot,pivotIndex:nodeIndex.get(pivot),items:[]});
        groups.get(gk).items.push({mesh:m});});
      var out=[];
      groups.forEach(function(gr){
        var geo=mergeGroupGeometries(gr.items,gr.pivot);
        var mat=groupMaterial(gr.items[0].mesh);
        var size=geo.boundingBox.getSize(new THREE.Vector3());
        out.push({geometry:geo,material:mat,pivotIndex:gr.pivotIndex,
          partCount:gr.items.length,triangles:triCount(geo),
          maxDim:Math.max(size.x,size.y,size.z),fx:false});});
      /* hidden-at-bind parts (muzzle flash, drawn pistol): individual
         instanced parts, per-unit visibility synced from the rig */
      fx.forEach(function(m){
        var chain='',pp=m;while(pp){chain+=' '+(pp.name||'');pp=pp.parent;}
        out.push({geometry:m.geometry,material:m.material,
          pivotIndex:nodeIndex.get(m),partCount:1,
          isFlash:/flash/i.test(chain),
          triangles:triCount(m.geometry),maxDim:meshWorldSize(m),fx:true});});
      return out;
    }
    var near=buildTier(0.045);
    var distant=buildTier(0.36);
    /* register merged resources centrally (template owner) */
    var holder=new THREE.Group();
    near.concat(distant).forEach(function(g){
      if(!g.fx)holder.add(new THREE.Mesh(g.geometry,g.material));});
    var reg=ResourceRegistry.acquire(holder);
    var template={key:key,handle:handle,nodeCount:nodes.length,
      dynamicNodes:dyn.size,near:near,distant:distant,registry:reg,holder:holder,
      subtreeTopChild:opts.subtreeTopChild==null?null:opts.subtreeTopChild,
      nearTris:near.filter(function(g){return !g.fx;}).reduce(function(a,g){return a+g.triangles;},0),
      distantTris:distant.filter(function(g){return !g.fx;}).reduce(function(a,g){return a+g.triangles;},0),
      visibleParts:meshList(handle.root).filter(function(m){return inSubtree(m)&&chainVisible(m);}).length};
    template.dispose=function(){
      ResourceRegistry.release(reg);
      handle.dispose();};
    return template;
  }

  /* Renderer: units keep independent rigs; rendering instanced per
     category+tier+group. Tiers by distance to focus + frustum. */
  function Renderer(scene,opts){
    opts=opts||{};
    this.scene=scene;this.templates={};this.units=[];this.frame=0;
    this.nearDist=opts.nearDist||28;this.farDist=opts.farDist||75;
    this.vehicleNearDist=opts.vehicleNearDist||this.nearDist;
    this.vehicleFarDist=opts.vehicleFarDist||this.farDist;
    this.rigsBuilt=0;this.rigBuildsThisFrame=0;
    this.maxDetailed=opts.maxDetailed||28;this.maxDistant=opts.maxDistant||48;
    this.shadowMode=opts.shadowMode||'blob';
    this.capacity=opts.capacity||160;
    if(this.shadowMode==='blob'){
      var bg=new THREE.CircleGeometry(1,18);bg.rotateX(-Math.PI/2);
      var bm=new THREE.MeshBasicMaterial({color:0x1a2416,transparent:true,opacity:0.34,depthWrite:false});
      this.blob=new THREE.InstancedMesh(bg,bm,this.capacity);
      this.blob.count=0;this.blob.frustumCulled=false;this.blob.renderOrder=1;
      this.blob.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(this.blob);}
    this.instanced={}; /* cat|tier -> [{mesh,group}] */
    this.stats=null;
  }
  Renderer.prototype.addTemplate=function(name,template){
    this.templates[name]=template;
    var self=this;
    var capByCat={unarmed:48,mp:30,soldier:30,sergeant:16,jeep:6,suv:6};
    var cap=Math.min(self.capacity,capByCat[name]||self.capacity);
    ['near','distant'].forEach(function(tier){
      self.instanced[name+'|'+tier]=template[tier].map(function(g){
        var im=new THREE.InstancedMesh(g.geometry,g.material,cap);
        im.count=0;im.frustumCulled=false;
        im.castShadow=((self.shadowMode==='real'||self.shadowMode==='dynamic'||self.shadowMode.indexOf('zone12')===0)&&tier==='near'&&!g.fx&&g.maxDim>=0.16);
        im.receiveShadow=(tier==='near');
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        self.scene.add(im);
        return{mesh:im,group:g};});});
  };
  /* PERF FIX: rigs are built lazily on first near/distant classification
     (max 3/frame) instead of building all ~155 derived rigs at boot.
     Culled records simulate without a rig. Record poseMode/state drive
     the rig once built; poseOverride in the zone wraps lazily too. */
  Renderer.prototype.ensureRig=function(unit){
    if(unit.handle)return true;
    if(this.rigBuildsThisFrame>=3)return false;
    this.rigBuildsThisFrame++;
    var template=this.templates[unit.cat];
    var handle=buildDerived(template.key);
    handle.root.visible=false;
    var nodes=nodesOf(handle.root);
    if(nodes.length!==template.nodeCount)
      throw new Error('rig node mismatch '+unit.cat+' '+nodes.length+' vs '+template.nodeCount);
    unit.handle=handle;unit.nodes=nodes;this.rigsBuilt++;
    if(unit.phase)handle.update(unit.phase);
    if(unit.onRigBuilt)unit.onRigBuilt(unit);
    return true;
  };
  Renderer.prototype.addUnit=function(cat,record){
    var template=this.templates[cat];
    if(!template)throw new Error('no template '+cat);
    var wrapper=new THREE.Group();
    wrapper.position.set(record.x||0,0,record.z||0);
    wrapper.rotation.y=record.yaw||0;
    if(record.scaleVec)wrapper.scale.set(record.scaleVec[0],record.scaleVec[1],record.scaleVec[2]);
    else if(record.scale)wrapper.scale.setScalar(record.scale);
    this.scene.add(wrapper);
    var unit={cat:cat,record:record,handle:null,wrapper:wrapper,nodes:null,
      tier:'culled',accum:0,phase:record.phase||0,onRigBuilt:null};
    this.units.push(unit);return unit;
  };
  Renderer.prototype.classify=function(unit,focus,frustum){
    var dx=unit.wrapper.position.x-focus.x,dz=unit.wrapper.position.z-focus.z;
    var d=Math.sqrt(dx*dx+dz*dz);unit._d=d;
    var sphere=CrossUnit._tmpSphere;
    sphere.center.set(unit.wrapper.position.x,1,unit.wrapper.position.z);
    sphere.radius=2.2;
    if(frustum&&!frustum.intersectsSphere(sphere))return'culled';
    var veh=(unit.cat==='jeep'||unit.cat==='suv');
    var near=veh?this.vehicleNearDist:this.nearDist;
    var far=veh?this.vehicleFarDist:this.farDist;
    if(unit.tier==='near'){near+=3;far+=5;}
    if(unit.tier==='distant'){far+=5;}
    if(d<=near)return'near';
    if(d<=far)return'distant';
    return'culled';
  };
  Renderer.prototype.update=function(dt,focus,camera){
    this.frame++;this.rigBuildsThisFrame=0;
    var frustum=null;
    if(camera){camera.updateMatrixWorld();
      frustum=new THREE.Frustum().setFromProjectionMatrix(
        new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));}
    var counts={near:0,distant:0,culled:0};
    var byCatTier={};
    var self=this;
    this.units.forEach(function(unit){unit._cand=self.classify(unit,focus,frustum);});
    var sorted=this.units.filter(function(u){return u._cand!=='culled';})
      .sort(function(a,b){return a._d-b._d;});
    var nNear=0,nDist=0;
    sorted.forEach(function(unit){
      if(unit._cand==='near'&&nNear<self.maxDetailed){unit.tier='near';nNear++;}
      else if(nDist<self.maxDistant){unit.tier='distant';nDist++;}
      else unit.tier='culled';});
    this.units.forEach(function(unit){
      if(unit._cand==='culled')unit.tier='culled';
      /* simulation record always advances; rig animation throttled by tier */
      if(unit.record.vx||unit.record.vz){
        unit.wrapper.position.x+=(unit.record.vx||0)*dt;
        unit.wrapper.position.z+=(unit.record.vz||0)*dt;}
      if(unit.tier!=='culled'&&!self.ensureRig(unit))unit.tier='culled';
      // Count the final tier after lazy-rig budget fallback, not the candidate tier.
      counts[unit.tier]++;
      if(unit.tier==='near'){unit.handle.update(dt+unit.accum);unit.accum=0;}
      else if(unit.tier==='distant'){
        unit.accum+=dt;
        if(self.frame%3===0){unit.handle.update(unit.accum);unit.accum=0;}}
      else unit.accum=0;
      if(unit.tier!=='culled'){
        unit.wrapper.updateMatrixWorld(true);
        unit.handle.root.updateMatrixWorld(true);
        var k=unit.cat+'|'+unit.tier;
        (byCatTier[k]=byCatTier[k]||[]).push(unit);}
    });
    var activeGroups=0,submittedTris=0,shadowGroups=0;
    Object.keys(this.instanced).forEach(function(k){
      var list=byCatTier[k]||[];
      self.instanced[k].forEach(function(entry){
        var im=entry.mesh,g=entry.group,n=0;
        list.forEach(function(unit){
          if(unit.record&&unit.record.legacyActive)return;
          var node=unit.nodes[g.pivotIndex];
          if(g.fx){var vis=true,p=node;
            while(p&&p!==unit.handle.root){if(!p.visible){vis=false;break;}p=p.parent;}
            if(!vis||!node.visible)return;}
          var mm=CrossUnit._tmpM4.multiplyMatrices(
            unit.wrapper.matrixWorld,node.matrixWorld);
          /* PERF/VISUAL FIX: muzzle flash shrunk to 45% about its pivot */
          if(g.isFlash)mm.multiply(CrossUnit._flashScale);
          im.setMatrixAt(n,mm);
          /* zombie green tint via instance colour (white = human) */
          if(im.setColorAt)im.setColorAt(n,unit.record&&unit.record.state==='infected'
            ?CrossUnit._zombieTint:CrossUnit._humanTint);
          n++;});
        im.count=n;im.visible=n>0;
        /* upload only live instances, not the whole capacity buffer */
        im.instanceMatrix.updateRange.offset=0;
        im.instanceMatrix.updateRange.count=n*16;
        im.instanceMatrix.needsUpdate=true;
        if(im.instanceColor){im.instanceColor.updateRange.offset=0;
          im.instanceColor.updateRange.count=n*3;
          im.instanceColor.needsUpdate=true;}
        if(n>0){activeGroups++;submittedTris+=g.triangles*n;
          if(im.castShadow)shadowGroups++;}});});
    if(this.blob){
      var bn=0,m4=new THREE.Matrix4(),q=new THREE.Quaternion(),
        e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
      this.units.forEach(function(unit){
        if(unit.tier==='culled')return;
        var veh=(unit.cat==='jeep'||unit.cat==='suv');
        e.set(0,unit.wrapper.rotation.y,0);q.setFromEuler(e);
        v.set(unit.wrapper.position.x,0.02,unit.wrapper.position.z);
        sc.set(veh?0.95:0.42,1,veh?1.55:0.42);
        m4.compose(v,q,sc);self.blob.setMatrixAt(bn++,m4);});
      this.blob.count=bn;this.blob.instanceMatrix.needsUpdate=true;}
    this.stats={units:this.units.length,rigsBuilt:this.rigsBuilt,near:counts.near,distant:counts.distant,
      culled:counts.culled,activeGroups:activeGroups,
      shadowGroups:shadowGroups,submittedTris:submittedTris};
    return this.stats;
  };
  Renderer.prototype.dispose=function(){
    var self=this;
    Object.keys(this.instanced).forEach(function(k){
      self.instanced[k].forEach(function(e){self.scene.remove(e.mesh);e.mesh.dispose();});});
    if(this.blob){this.scene.remove(this.blob);this.blob.dispose();
      this.blob.geometry.dispose();this.blob.material.dispose();this.blob=null;}
    this.units.forEach(function(u){self.scene.remove(u.wrapper);if(u.handle)u.handle.dispose();});
    this.units=[];this.instanced={};
  };
  /* Transactional template load: failure after acquire releases partial
     resources; capped-builder constructors restored even on throw. */
  function loadTemplateTransactional(key,opts,failAfterAcquire){
    var before=ResourceRegistry.size();
    var template=null;
    try{
      template=createTemplate(key,opts);
      if(failAfterAcquire)throw new Error('simulated load failure after acquire');
      return template;
    }catch(e){
      if(template)template.dispose();
      e.registryBefore=before;e.registryAfter=ResourceRegistry.size();
      throw e;}
  }
  function cappedBuilderThrowTest(){
    var saved={};['SphereGeometry','BoxGeometry','CylinderGeometry'].forEach(function(n){saved[n]=THREE[n];});
    var threw=false;
    try{cappedBuilder('mp',function(){
      var g=new THREE.SphereGeometry(1,32,24);g.dispose();
      throw new Error('simulated builder failure');});}
    catch(e){threw=true;}
    var restored=Object.keys(saved).every(function(n){return THREE[n]===saved[n];});
    return{threw:threw,constructorsRestored:restored};
  }

  /* Zones 1/2 shadow recipe (Aaron approved Dec 24): BasicShadowMap,
     autoUpdate=false, 60x60 local camera following focus, map refreshed
     every 6 frames (City) / 8 frames (Residential mobile) via
     needsUpdate -- NOT fully static. City 512, Residential mobile 768.
     'dynamic' = same casters/camera, 1024, autoUpdate every frame.
     'blob' = no shadow map. Morning sun: low east, long shadows. */
  var SUN_OFFSET={x:45,y:16,z:12};
  function configureShadows(renderer,sun,mode,focus){
    focus=focus||{x:0,z:0};
    renderer.shadowMap.type=THREE.BasicShadowMap;
    sun.castShadow=(mode!=='blob');
    sun.color.setHex(0xfff2d8);sun.intensity=3.0; /* bright morning (legacy City sun 3.4) */
    sun.position.set(focus.x+SUN_OFFSET.x,SUN_OFFSET.y,focus.z+SUN_OFFSET.z);
    sun.target.position.set(focus.x,0,focus.z);sun.target.updateMatrixWorld();
    var size=mode==='zone12-512'?512:mode==='zone12-768'?768:mode==='dynamic'?1024:512;
    if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);
      if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
    sun.shadow.camera.left=-30;sun.shadow.camera.right=30;
    sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;
    sun.shadow.camera.near=1;sun.shadow.camera.far=140;
    sun.shadow.bias=-0.0005;sun.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.enabled=(mode!=='blob');
    renderer.shadowMap.autoUpdate=(mode==='dynamic');
    renderer.shadowMap.needsUpdate=(mode!=='blob');
    return{mode:mode,mapSize:size,camera:'60x60',type:'BasicShadowMap',
      autoUpdate:renderer.shadowMap.autoUpdate,
      refreshEvery:mode.indexOf('zone12')===0?8:mode==='dynamic'?1:0,
      sunOffset:SUN_OFFSET,bias:-0.0005};
  }
  function tickShadows(renderer,sun,mode,focus,frame){
    if(mode==='blob')return false;
    if(focus){sun.position.set(focus.x+SUN_OFFSET.x,SUN_OFFSET.y,focus.z+SUN_OFFSET.z);
      sun.target.position.set(focus.x,0,focus.z);sun.target.updateMatrixWorld();}
    if(mode.indexOf('zone12')===0&&(frame%8)===0){
      renderer.shadowMap.needsUpdate=true;return true;}
    return mode==='dynamic';
  }
  var api={createTemplate:createTemplate,Renderer:Renderer,
    _zombieTint:new THREE.Color(0.45,1.0,0.45),_humanTint:new THREE.Color(1,1,1),
    _tmpSphere:new THREE.Sphere(new THREE.Vector3(),2.2),
    _tmpM4:new THREE.Matrix4(),
    _flashScale:new THREE.Matrix4().makeScale(0.45,0.45,0.45),
    configureShadows:configureShadows,tickShadows:tickShadows,
    loadTemplateTransactional:loadTemplateTransactional,
    cappedBuilderThrowTest:cappedBuilderThrowTest,nodesOf:nodesOf};
  return api;
})();
