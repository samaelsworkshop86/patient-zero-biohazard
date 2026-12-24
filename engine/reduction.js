'use strict';
/* Builder-level segment reduction (derived gameplay variants, staging).
   Intercepts THREE geometry constructors DURING the original approved builder
   call and caps segment parameters. Radii/lengths/positions/materials/rig
   hierarchy/animation/equipment roots are the builder's own, unchanged.
   No vertex clustering, no recreation. Original TS sources untouched. */
var PROFILES={
  suv:     {sphere:[6,4],capsule:[1,5],cylinder:6,cone:6,torus:[3,7],lathe:6,tube:[4,4],extrudeCurve:1,extrudeBevel:0,circle:7,drop:0.05,openCyl:true,extrudeBoxMax:0.6},
  unarmed: {sphere:[6,4],capsule:[1,5],cylinder:5,cone:5,torus:[3,6],lathe:6,tube:[4,4],extrudeCurve:1,extrudeBevel:0,circle:7,drop:0.055,openCyl:true},
  jeep:    {sphere:[6,4],capsule:[1,5],cylinder:6,cone:5,torus:[3,8],lathe:6,tube:[4,4],extrudeCurve:1,extrudeBevel:0,circle:7,drop:0.05,openCyl:true},
  soldier: {sphere:[6,4],capsule:[1,5],cylinder:5,cone:5,torus:[3,6],lathe:6,tube:[4,4],extrudeCurve:1,extrudeBevel:0,circle:7,drop:0.05,openCyl:true},
  sergeant:{sphere:[6,4],capsule:[1,5],cylinder:5,cone:5,torus:[3,6],lathe:6,tube:[4,4],extrudeCurve:1,extrudeBevel:0,circle:7,drop:0.05,openCyl:true},
  mp:      {sphere:[6,4],capsule:[1,5],cylinder:5,cone:5,torus:[3,6],lathe:6,tube:[4,4],extrudeCurve:1,extrudeBevel:0,circle:7,drop:0.065,openCyl:true}
};
function cappedBuilder(key,buildFn){
  var p=PROFILES[key];if(!p)throw new Error('no profile '+key);
  var T=THREE,saved={},stats={capped:0,byType:{}};
  function wrap(name,fn){saved[name]=T[name];
    var Orig=saved[name];
    function W(){var args=fn(Array.prototype.slice.call(arguments));
      if(args&&args.isBufferGeometry)return args;
      stats.capped++;stats.byType[name]=(stats.byType[name]||0)+1;
      return Reflect.construct(Orig,args);}
    W.prototype=Orig.prototype;T[name]=W;}
  function cap(v,max,min){return v==null?max:Math.max(min||3,Math.min(v,max));}
  wrap('SphereGeometry',function(a){a[1]=cap(a[1],p.sphere[0],5);a[2]=cap(a[2],p.sphere[1],4);return a;});
  wrap('CapsuleGeometry',function(a){a[2]=cap(a[2],p.capsule[0],1);a[3]=cap(a[3],p.capsule[1],5);return a;});
  wrap('CylinderGeometry',function(a){a[3]=cap(a[3],p.cylinder,5);a[4]=1;
    if(p.openCyl&&a[5]==null)a[5]=true;return a;});
  wrap('ConeGeometry',function(a){a[2]=cap(a[2],p.cone,5);a[3]=1;return a;});
  wrap('TorusGeometry',function(a){a[2]=cap(a[2],p.torus[0],3);a[3]=cap(a[3],p.torus[1],6);return a;});
  wrap('LatheGeometry',function(a){a[1]=cap(a[1],p.lathe,6);return a;});
  wrap('TubeGeometry',function(a){a[1]=cap(a[1],p.tube[0],4);a[3]=cap(a[3],p.tube[1],4);return a;});
  wrap('CircleGeometry',function(a){a[1]=cap(a[1],p.circle,6);return a;});
  wrap('RingGeometry',function(a){a[2]=cap(a[2],p.circle,6);a[3]=1;return a;});
  wrap('PlaneGeometry',function(a){a[2]=1;a[3]=1;return a;});
  wrap('BoxGeometry',function(a){a[3]=1;a[4]=1;a[5]=1;return a;});
  wrap('ExtrudeGeometry',function(a){var o=a[1]||{};
    if(p.extrudeBoxMax){try{var pts=a[0].getPoints(1);
      var xs=pts.map(function(q){return q.x;}),ys=pts.map(function(q){return q.y;});
      var w=Math.max.apply(null,xs)-Math.min.apply(null,xs),
          h=Math.max.apply(null,ys)-Math.min.apply(null,ys),d=o.depth||0.1;
      if(Math.max(w,h,d)<p.extrudeBoxMax){
        var bg=new saved.BoxGeometry(w,h,d);
        bg.translate((Math.max.apply(null,xs)+Math.min.apply(null,xs))/2,
                     (Math.max.apply(null,ys)+Math.min.apply(null,ys))/2,d/2);
        stats.capped++;stats.byType.ExtrudeToBox=(stats.byType.ExtrudeToBox||0)+1;
        return bg;}}catch(e){}}
    a[1]=Object.assign({},o,{
    curveSegments:Math.min(o.curveSegments==null?12:o.curveSegments,p.extrudeCurve),
    bevelSegments:Math.min(o.bevelSegments==null?2:o.bevelSegments,p.extrudeBevel),bevelEnabled:p.extrudeBevel>0?o.bevelEnabled:false,
    steps:1});return a;});
  try{var handle=buildFn();handle.__capStats=stats;return handle;}
  finally{Object.keys(saved).forEach(function(n){THREE[n]=saved[n];});}
}
/* Blank/flat-face pass (Aaron, Dec 24 2026): Sergeant + his soldiers get
   blank faces like Zones 1/2 soldier/MP; soldier/MP/unarmed checked for
   consistency. Removes only separate facial-feature meshes (brows, eyes,
   pupils, catchlights, nose parts, mouth/lips, unarmed skin brow ridge)
   that are DIRECT children of an identified head group. Head-group
   identification: a group with >=6 direct-child meshes matching the
   builder's known face-feature local-position window AND containing the
   builder's cranium/head anchor mesh at its known local position
   (beret/helmet/cap subgroups match at most 2 features and have no
   cranium anchor; Sergeant MP6 rifle groups match the feature window
   but have no cranium anchor and >24 children, so rifles, headgear,
   beret flash/badge, helmet mount and cap visors are never touched).
   Skull/jaw/chin/ears/hair/headgear,
   rig pivots and animation are preserved; Sergeant brow meshes removed
   from the tree still exist as objects, so pose code updating them is
   harmless. Original approved sources untouched. */
var BLANK_FACE_WINDOWS={
  sergeant:{yMin:-0.03,yMax:0.11,zMin:0.11,xMax:0.06,maxDim:0.09,
    anchor:{x:0,y:0.068,z:0,minDim:0.20}},
  soldier: {yMin:0.07, yMax:0.20,zMin:0.06,xMax:0.045,maxDim:0.06,
    anchor:{x:0,y:0.16,z:0,minDim:0.15}},
  mp:      {yMin:0.10, yMax:0.21,zMin:0.085,xMax:0.045,maxDim:0.06,
    anchor:{x:0,y:0.168,z:0.012,minDim:0.15}},
  unarmed: {yMin:-0.055,yMax:0.045,zMin:0.07,xMax:0.04,maxDim:0.10,
    anchor:{x:0,y:0,z:0,minDim:0.15}}
};
function blankFacePass(key,root){
  var w=BLANK_FACE_WINDOWS[key];
  if(!w)return{applied:false,removedMeshes:0,removedTriangles:0,headGroups:0};
  function localMaxDim(m){
    m.geometry.computeBoundingBox();
    var sz=m.geometry.boundingBox.getSize(new THREE.Vector3());
    return Math.max(sz.x*Math.abs(m.scale.x),sz.y*Math.abs(m.scale.y),
      sz.z*Math.abs(m.scale.z));}
  function isFeature(m){
    if(!m.isMesh)return false;
    var p=m.position;
    if(p.y<w.yMin||p.y>w.yMax||p.z<w.zMin||Math.abs(p.x)>w.xMax)return false;
    return localMaxDim(m)<=w.maxDim;}
  function hasCraniumAnchor(parent){
    return parent.children.some(function(m){
      if(!m.isMesh)return false;
      var p=m.position,a=w.anchor;
      return Math.abs(p.x-a.x)<=0.02&&Math.abs(p.y-a.y)<=0.02&&
        Math.abs(p.z-a.z)<=0.02&&localMaxDim(m)>=a.minDim;});}
  var parents=[];root.traverse(function(o){parents.push(o);});
  var removals=[],headGroups=0;
  parents.forEach(function(parent){
    if(parent.children.length>24||!hasCraniumAnchor(parent))return;
    var feats=parent.children.filter(isFeature);
    if(feats.length>=6){headGroups++;removals=removals.concat(feats);}});
  var removedTriangles=0,orphans=new Set();
  removals.forEach(function(m){removedTriangles+=triCount(m.geometry);
    orphans.add(m.geometry);if(m.parent)m.parent.remove(m);});
  /* dispose removed geometries only if no remaining mesh shares them */
  var stillUsed=new Set();meshList(root).forEach(function(m){stillUsed.add(m.geometry);});
  orphans.forEach(function(g){if(!stillUsed.has(g))g.dispose();});
  return{applied:true,removedMeshes:removals.length,
    removedTriangles:removedTriangles,headGroups:headGroups};
}

/* Round flat-face pass (Aaron, Dec 24 2026): boxy heads looked mushed
   together/flattened; blank detailed-feature removal alone left marshmallow
   heads. Replace ONLY derived cranium/jaw/chin skin geometry with a smooth
   round/oval loft whose front is clipped to a flat blank face plane:
   curved crown/cheeks/jaw, Zones 1/2-consistent, no facial features. Head-group identification reuses the blank-face
   guard (>=6 face-feature children + cranium anchor + <=24 children), so
   rifles/headgear are never touched. Combined cranium/jaw/chin bounding
   box top/bottom (height) preserved; width slightly widened on the narrow
   soldier/MP/unarmed heads, depth slightly flattened. Ears/sideburns are
   nudged outward to the new side plane so they stay visible. Beret,
   helmets, caps, hair, chevrons, rifles, uniforms, rig pivots/animation
   preserved. Original approved sources untouched. */
var BOXY_HEAD_PARTS={ /* name kept for harness compatibility */
  sergeant:{skinColor:'#d4a17a',widthMul:0.96,depthMul:0.96,topFrac:0.96},
  soldier: {skinColor:'#e3baa0',widthMul:1.12,depthMul:0.98,topFrac:0.92},
  mp:      {skinColor:null,     widthMul:1.12,depthMul:0.98,topFrac:0.92},
  unarmed: {skinColor:'#d19f7d',widthMul:1.14,depthMul:0.96,topFrac:0.93}
};
function boxyHeadGeometry(w,h,d){
  /* Smooth oval loft, front clipped flat. Sections bottom->top
     [yFrac,wFrac,dFrac,zFrac]: rounded jaw, full cheeks, domed crown.
     10 points/ring, indexed + smooth normals = round read, not boxy;
     z clamp creates the flat blank face plane (no features). */
  var sections=[[-0.50,0.52,0.58,0.04],[-0.40,0.78,0.82,0.03],
    [-0.22,0.94,0.96,0.01],[0.02,1.00,1.00,0],[0.24,0.96,0.97,-0.01],
    [0.40,0.80,0.84,-0.02],[0.50,0.48,0.55,-0.03]];
  var N=10,pos=[],uv=[],idx=[];
  sections.forEach(function(s,r){
    var hw=w*s[1]/2,hd=d*s[2]/2,y=h*s[0],zc=d*s[3],flatZ=zc+hd*0.74;
    for(var i=0;i<N;i++){var a=(i/N)*Math.PI*2;
      var x=Math.sin(a)*hw,z=zc+Math.cos(a)*hd;
      if(z>flatZ)z=flatZ; /* flat blank face */
      pos.push(x,y,z);uv.push(i/N,r/(sections.length-1));}});
  for(var r=0;r<sections.length-1;r++)for(var i=0;i<N;i++){var j=(i+1)%N;
    var a0=r*N+i,b0=r*N+j,c0=(r+1)*N+j,d0=(r+1)*N+i;
    idx.push(a0,b0,c0,a0,c0,d0);}
  /* caps */
  var topC=pos.length/3;pos.push(0,h*0.52,-d*0.03);uv.push(0.5,1);
  var botC=pos.length/3;pos.push(0,-h*0.52,d*0.04);uv.push(0.5,0);
  var top0=(sections.length-1)*N;
  for(var i=0;i<N;i++){var j=(i+1)%N;idx.push(top0+i,top0+j,topC);idx.push(j,i,botC);}
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals(); /* smooth round shading */
  return g;
}
function boxyHeadPass(key,root){
  var w=BLANK_FACE_WINDOWS[key],cfg=BOXY_HEAD_PARTS[key];
  if(!w||!cfg)return{applied:false,headGroups:0,replacedMeshes:0,removedMeshes:0};
  function localDims(m){m.geometry.computeBoundingBox();
    var sz=m.geometry.boundingBox.getSize(new THREE.Vector3());
    return[sz.x*Math.abs(m.scale.x),sz.y*Math.abs(m.scale.y),sz.z*Math.abs(m.scale.z)];}
  function localMaxDim(m){return Math.max.apply(null,localDims(m));}
  function isFeature(m){if(!m.isMesh)return false;var p=m.position;
    return p.y>=w.yMin&&p.y<=w.yMax&&p.z>=w.zMin&&Math.abs(p.x)<=w.xMax&&
      localMaxDim(m)<=w.maxDim;}
  function anchorMesh(parent){return parent.children.find(function(m){
    if(!m.isMesh)return false;var p=m.position,a=w.anchor;
    return Math.abs(p.x-a.x)<=0.02&&Math.abs(p.y-a.y)<=0.02&&
      Math.abs(p.z-a.z)<=0.02&&localMaxDim(m)>=a.minDim;});}
  function skinHex(m){var mat=Array.isArray(m.material)?m.material[0]:m.material;
    return mat&&mat.color?'#'+mat.color.getHexString():null;}
  var parents=[];root.traverse(function(o){parents.push(o);});
  var groups=[];
  parents.forEach(function(parent){
    if(parent.children.length>24)return;
    var anchor=anchorMesh(parent);if(!anchor)return;
    if(parent.children.filter(isFeature).length<6)return;
    groups.push({parent:parent,anchor:anchor});});
  var replaced=0,removed=0,orphans=new Set(),details=[];
  groups.forEach(function(gr){
    var parent=gr.parent,anchor=gr.anchor;
    /* Skin cranium/jaw/chin: direct-child meshes sharing anchor skin colour
       (MP skin is textured white), centred near x=0, not ears (x offset),
       not hair/headgear (different colour), height >= 0.04. */
    var skin=parent.children.filter(function(m){
      if(!m.isMesh||Math.abs(m.position.x)>0.01)return false;
      if(m.geometry.type==='CylinderGeometry')return false; /* neck stays */
      if(localDims(m)[1]<0.04)return false;
      if(cfg.skinColor)return skinHex(m)===cfg.skinColor;
      var mat=Array.isArray(m.material)?m.material[0]:m.material;
      return !!(mat&&mat.map)&&skinHex(m)==='#ffffff';});
    if(skin.indexOf(anchor)<0)skin=[anchor];
    var min=new THREE.Vector3(1e9,1e9,1e9),max=new THREE.Vector3(-1e9,-1e9,-1e9);
    skin.forEach(function(m){var d=localDims(m);
      min.x=Math.min(min.x,m.position.x-d[0]/2);max.x=Math.max(max.x,m.position.x+d[0]/2);
      min.y=Math.min(min.y,m.position.y-d[1]/2);max.y=Math.max(max.y,m.position.y+d[1]/2);
      min.z=Math.min(min.z,m.position.z-d[2]/2);max.z=Math.max(max.z,m.position.z+d[2]/2);});
    var size=max.clone().sub(min),center=min.clone().add(max).multiplyScalar(0.5);
    var bw=size.x*cfg.widthMul,bd=size.z*cfg.depthMul;
    /* crown top lowered under headgear; chin/bottom and asset height kept */
    var bh=size.y*(cfg.topFrac||1);center.y=min.y+bh/2;
    orphans.add(anchor.geometry);
    anchor.geometry=boxyHeadGeometry(bw,bh,bd);
    anchor.position.copy(center);anchor.scale.set(1,1,1);anchor.rotation.set(0,0,0);
    anchor.name=(anchor.name||'Head')+'RoundFlat';
    replaced++;
    skin.forEach(function(m){if(m!==anchor){orphans.add(m.geometry);
      parent.remove(m);removed++;}});
    /* ears/sideburns: nudge outward to the new side plane if buried */
    parent.children.forEach(function(m){
      if(!m.isMesh)return;var d=localDims(m);
      var isEar=cfg.skinColor?skinHex(m)===cfg.skinColor:
        !!((Array.isArray(m.material)?m.material[0]:m.material).map);
      if(isEar&&d[0]<=0.035&&d[1]>=0.03&&d[1]<=0.09&&Math.abs(m.position.x)>0.05&&
         Math.abs(m.position.x)<bw/2+0.004)
        m.position.x=Math.sign(m.position.x)*(bw/2+d[0]/2-0.006);});
    details.push({skinParts:skin.length,
      beforeSize:[+size.x.toFixed(3),+size.y.toFixed(3),+size.z.toFixed(3)],
      afterSize:[+bw.toFixed(3),+bh.toFixed(3),+bd.toFixed(3)],
      centerY:+center.y.toFixed(3)});});
  var stillUsed=new Set();meshList(root).forEach(function(m){stillUsed.add(m.geometry);});
  orphans.forEach(function(g){if(!stillUsed.has(g))g.dispose();});
  return{applied:true,headGroups:groups.length,replacedMeshes:replaced,
    removedMeshes:removed,details:details};
}

/* Drop redundant sub-threshold detail meshes (buttons/bolts/stitching scale).
   Transparent identity planes (MP lettering etc.) always kept. */
function dropTinyDetail(root,dropSize){
  if(!dropSize)return{dropped:0,droppedTris:0};
  var removals=[],orphans=[],droppedTris=0;root.updateMatrixWorld(true);
  meshList(root).forEach(function(m){
    var vis=true,par=m;while(par){if(!par.visible){vis=false;break;}par=par.parent;}
    if(!vis)return;
    var isT=Array.isArray(m.material)?m.material.some(function(x){return x.transparent;}):m.material.transparent;
    if(isT)return;
    m.geometry.computeBoundingBox();
    var sz=m.geometry.boundingBox.getSize(new THREE.Vector3())
      .multiply(m.getWorldScale(new THREE.Vector3()));
    if(Math.max(sz.x,sz.y,sz.z)<dropSize){removals.push(m);droppedTris+=triCount(m.geometry);}});
  removals.forEach(function(m){if(m.parent)m.parent.remove(m);orphans.push(m.geometry);});
  orphans.forEach(function(g){g.dispose();});
  return{dropped:removals.length,droppedTris:droppedTris};
}
/* Material consolidation: dedupe materials with identical render-relevant
   properties so same-parent merge can group more parts. Textures preserved. */
function consolidateMaterials(root){
  var seen=new Map(),replaced=0,orphans=new Set();
  function sig(m){return [m.type,m.color?m.color.getHexString():'',
    m.map?m.map.uuid:'',m.emissive?m.emissive.getHexString():'',
    m.emissiveMap?m.emissiveMap.uuid:'',m.roughness,m.metalness,
    m.transparent,m.opacity,m.side,m.flatShading].join('|');}
  meshList(root).forEach(function(mesh){
    if(Array.isArray(mesh.material))return;
    var s=sig(mesh.material);
    if(seen.has(s)){if(seen.get(s)!==mesh.material){orphans.add(mesh.material);mesh.material=seen.get(s);replaced++;}}
    else seen.set(s,mesh.material);});
  orphans.forEach(function(m){m.dispose();});
  return{uniqueMaterials:seen.size,replaced:replaced};
}
/* Central resource registry with refcounts. Shared variant resources are
   disposed only when the last owner releases them. */
var ResourceRegistry=(function(){
  var counts=new Map();
  function resourcesOf(root){var gs=new Set(),ms=new Set(),ts=new Set();
    meshList(root).forEach(function(m){gs.add(m.geometry);
      (Array.isArray(m.material)?m.material:[m.material]).forEach(function(mat){
        ms.add(mat);TEX_KEYS.forEach(function(k){if(mat[k])ts.add(mat[k]);});});});
    return{geometries:gs,materials:ms,textures:ts};}
  return{
    acquire:function(root){var r=resourcesOf(root);
      [r.geometries,r.materials,r.textures].forEach(function(set){
        set.forEach(function(res){counts.set(res,(counts.get(res)||0)+1);});});
      return r;},
    release:function(r){var disposed=0;
      [r.geometries,r.materials,r.textures].forEach(function(set){
        set.forEach(function(res){var n=(counts.get(res)||0)-1;
          if(n<=0){counts.delete(res);res.dispose();disposed++;}
          else counts.set(res,n);});});
      return disposed;},
    size:function(){return counts.size;},
    refcount:function(res){return counts.get(res)||0;}
  };
})();
/* Build a derived gameplay variant: capped builder + tiny-detail drop +
   material consolidation + same-parent merge. Registered for disposal. */
function buildDerived(key){
  var handle=cappedBuilder(key,function(){return buildAsset(key,window.PZAssetsDerived||window.PZAssets);});
  var boxyHead=boxyHeadPass(key,handle.root);
  var blankFace=blankFacePass(key,handle.root);
  var drop=dropTinyDetail(handle.root,PROFILES[key].drop);
  var mats=consolidateMaterials(handle.root);
  mergePass(handle.root);
  var reg=ResourceRegistry.acquire(handle.root);
  var origDispose=handle.dispose;
  handle.dispose=function(){ResourceRegistry.release(reg);};
  handle.__derived={profile:PROFILES[key],capStats:handle.__capStats,boxyHead:boxyHead,roundFlatHead:boxyHead,blankFace:blankFace,drop:drop,materials:mats,registry:reg};
  return handle;
}
