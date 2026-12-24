'use strict';
var A=window.PZAssets;
function triCount(g){return Math.round(g.index?g.index.count/3:g.attributes.position.count/3);}
function meshList(root){var a=[];root.traverse(function(o){if(o.isMesh)a.push(o);});return a;}
var TEX_KEYS=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','bumpMap'];
function buildAsset(key,ns){var A=ns||window.PZAssets;
  if(key==='unarmed'){var t=A.unarmedTex(4),r=A.buildPersonnelCharacter(t);
    return{root:r.group,rig:r,update:function(dt){r.updateAnimation(dt,'walking');},dispose:function(){r.dispose();t.dispose();}};}
  if(key==='soldier'){var t2=A.soldierTex(4),s=A.createSoldier(t2),rifle=A.createMP6Rifle(t2.muzzleStarMap);
    var g=new THREE.Group();g.add(s.root);g.add(rifle.root);
    var c=new A.SoldierAnimationController(s,rifle);c.setMode('walk');if(c.reset)c.reset();
    return{root:g,rig:s,controller:c,setMode:function(m){c.setMode(m);},update:function(dt){c.update(dt);},dispose:function(){s.dispose();rifle.dispose();t2.dispose();}};}
  if(key==='sergeant'){var t3=A.createSergeantTextures(4),sq=A.buildSquad(t3);sq.setPhase(0,true);
    return{root:sq.group,rig:sq,squad:sq,update:function(dt){sq.update(dt);},dispose:function(){disposeTree(sq.group);if(t3.dispose)t3.dispose();}};}
  if(key==='mp'){var h=A.createMilitaryPoliceOfficer(4);
    return{root:h.root,rig:h.rig,officer:h,update:function(dt){h.advance(dt,'WALK',false);},dispose:function(){h.dispose();}};}
  if(key==='jeep'){var t4=A.jeepTex(4),j=A.buildJeep(t4),d=A.buildDriver(t4),gt=A.buildGunnerAndTurret(t4);
    j.bodyGroup.add(d.root);j.bodyGroup.add(gt.root);
    return{root:j.root,rig:j,update:function(dt){j.wheelMeshes.forEach(function(w){w.rotation.x+=dt*3;});gt.yawGroup.rotation.y=Math.sin(performance.now()*0.0006)*0.7;},
      dispose:function(){disposeTree(j.root);t4.dispose();}};}
  if(key==='suv'){var t5=A.createSuvTextures(4),m=A.createSuvMaterials(t5),root=A.buildMilitaryPoliceSUV(m);
    return{root:root,rig:null,update:function(){},dispose:function(){disposeTree(root);if(m.dispose)m.dispose();if(t5.dispose)t5.dispose();}};}
  throw new Error('unknown asset '+key);
}
function disposeTree(root){var gs=new Set(),ms=new Set(),ts=new Set();
  meshList(root).forEach(function(m){gs.add(m.geometry);
    (Array.isArray(m.material)?m.material:[m.material]).forEach(function(mat){ms.add(mat);TEX_KEYS.forEach(function(k){if(mat[k])ts.add(mat[k]);});});});
  gs.forEach(function(g){g.dispose();});ms.forEach(function(m){m.dispose();});ts.forEach(function(t){t.dispose();});}
function audit(root){
  var meshes=meshList(root),geos=new Set(),mats=new Set(),texs=new Set(),tris=0,trisVis=0,types={},matTypes={},nodes=0,named=0,transparent=0,cast=0;
  root.traverse(function(o){nodes++;if(o.name)named++;});
  meshes.forEach(function(m){geos.add(m.geometry);var t=triCount(m.geometry);tris+=t;
    var vis=true,p=m;while(p){if(!p.visible){vis=false;break;}p=p.parent;}
    if(vis)trisVis+=t;
    types[m.geometry.type]=(types[m.geometry.type]||0)+t;
    if(m.castShadow)cast++;
    (Array.isArray(m.material)?m.material:[m.material]).forEach(function(mat){mats.add(mat);matTypes[mat.type]=(matTypes[mat.type]||0)+1;
      if(mat.transparent)transparent++;TEX_KEYS.forEach(function(k){if(mat[k])texs.add(mat[k]);});});});
  var box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3());
  // merge potential
  var parents=[];root.traverse(function(o){parents.push(o);});
  var groups=0,saved=0;
  parents.forEach(function(parent){var kids=parent.children.filter(function(c){return c.isMesh&&!Array.isArray(c.material)&&!c.material.transparent;});
    var by=new Map();kids.forEach(function(m){var k=m.material.uuid+'|'+m.visible;by.set(k,(by.get(k)||0)+1);});
    by.forEach(function(n){if(n>1){groups++;saved+=n-1;}});});
  return{meshes:meshes.length,geometries:geos.size,materials:mats.size,textures:texs.size,
    trianglesTotal:tris,trianglesVisible:trisVis,nodes:nodes,namedNodes:named,transparentRefs:transparent,castShadowMeshes:cast,
    geoTypeTriangles:types,matTypes:matTypes,mergeGroups:groups,mergeSavedDrawCalls:saved,
    mergedMeshEstimate:meshes.length-saved,
    bboxSize:[+size.x.toFixed(3),+size.y.toFixed(3),+size.z.toFixed(3)],
    bboxMin:[+box.min.x.toFixed(3),+box.min.y.toFixed(3),+box.min.z.toFixed(3)]};}
function simplifyGeometry(geo,cell){
  var g=geo.index?geo.toNonIndexed():geo,pos=g.attributes.position,uv=g.attributes.uv;
  var sums=new Map(),key2idx=new Map(),verts=[],uvs=[],idx=[];
  function key(i){return Math.round(pos.getX(i)/cell)+','+Math.round(pos.getY(i)/cell)+','+Math.round(pos.getZ(i)/cell);}
  for(var i=0;i<pos.count;i++){var k=key(i),sm=sums.get(k)||{sx:0,sy:0,sz:0,n:0};
    sm.sx+=pos.getX(i);sm.sy+=pos.getY(i);sm.sz+=pos.getZ(i);sm.n++;sums.set(k,sm);}
  function vid(i){var k=key(i);if(key2idx.has(k))return key2idx.get(k);
    var id=verts.length/3;key2idx.set(k,id);verts.push(0,0,0);uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);return id;}
  for(var j=0;j<pos.count;j+=3){var a=vid(j),b=vid(j+1),c=vid(j+2);if(a!==b&&b!==c&&a!==c)idx.push(a,b,c);}
  key2idx.forEach(function(id,k){var sm=sums.get(k);verts[id*3]=sm.sx/sm.n;verts[id*3+1]=sm.sy/sm.n;verts[id*3+2]=sm.sz/sm.n;});
  var out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  out.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  out.setIndex(idx);out.computeVertexNormals();return out;}
/* Budget pass: cluster meshes over minTri; drop sub-dropSize detail meshes
   (buttons/bolts/stitching scale) except transparent identity planes.
   Rig parents/materials/transforms untouched. Originals preserved. */
function budgetPass(root,cell,minTri,dropSize){
  var before=0,after=0,dropped=0,droppedTris=0,orphans=[],removals=[];
  root.updateMatrixWorld(true);
  meshList(root).forEach(function(m){
    var t=triCount(m.geometry);before+=t;
    var vis=true,p=m;while(p){if(!p.visible){vis=false;break;}p=p.parent;}
    if(!vis){after+=t;return;}
    m.geometry.computeBoundingBox();
    var sz=m.geometry.boundingBox.getSize(new THREE.Vector3());
    var ws=sz.multiply(m.getWorldScale(new THREE.Vector3()));
    var maxDim=Math.max(ws.x,ws.y,ws.z);
    var isTransparent=Array.isArray(m.material)?m.material.some(function(x){return x.transparent;}):m.material.transparent;
    if(dropSize>0&&maxDim<dropSize&&!isTransparent){removals.push(m);dropped++;droppedTris+=t;return;}
    if(cell>0&&t>minTri){var ng=simplifyGeometry(m.geometry,cell);orphans.push(m.geometry);m.geometry=ng;after+=triCount(ng);}
    else after+=t;});
  removals.forEach(function(m){if(m.parent)m.parent.remove(m);orphans.push(m.geometry);});
  orphans.forEach(function(g){g.dispose();});
  return{before:before,after:after,droppedMeshes:dropped,droppedTriangles:droppedTris};}
function mergeGeometries(list){
  var parts=list.map(function(m){m.updateMatrix();
    var g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrix);if(!g.attributes.uv){var n=g.attributes.position.count;
      g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));}
    if(!g.attributes.normal)g.computeVertexNormals();return g;});
  var total=0;parts.forEach(function(g){total+=g.attributes.position.count;});
  var out=new THREE.BufferGeometry();
  ['position','normal','uv'].forEach(function(name){
    var itemSize=parts[0].attributes[name].itemSize,arr=new Float32Array(total*itemSize),off=0;
    parts.forEach(function(g){arr.set(g.attributes[name].array,off);off+=g.attributes.position.count*itemSize;});
    out.setAttribute(name,new THREE.BufferAttribute(arr,itemSize));});
  parts.forEach(function(g){g.dispose();});return out;}
function mergePass(root){
  var parents=[];root.traverse(function(o){parents.push(o);});var orphans=new Set();
  parents.forEach(function(parent){
    var kids=parent.children.filter(function(c){return c.isMesh&&!Array.isArray(c.material)&&!c.material.transparent;});
    if(kids.length<2)return;var by=new Map();
    kids.forEach(function(m){var k=m.material.uuid+'|'+m.visible+'|'+m.castShadow;
      if(!by.has(k))by.set(k,[]);by.get(k).push(m);});
    by.forEach(function(group){if(group.length<2)return;
      var merged=new THREE.Mesh(mergeGeometries(group),group[0].material);
      merged.castShadow=group[0].castShadow;merged.receiveShadow=group[0].receiveShadow;merged.visible=group[0].visible;
      group.forEach(function(m){orphans.add(m.geometry);parent.remove(m);});parent.add(merged);});});
  orphans.forEach(function(g){g.dispose();});}
