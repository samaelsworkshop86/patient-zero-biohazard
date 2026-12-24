// [JOHNNY FIVE] Legacy Zones 1/2 player + zombie builders — STAGING ONLY.
// VERBATIM slices extracted mechanically from game/zones/city.js
// (identical builders in residential.js) on Dec 24, 2026:
//   city.js lines 1762-1818 sha256 6ba05ee6b497a500d8fcb7edbbe6a55dba84dcb8dbedc5ee71b378949feea692
//   city.js lines 2897-3098 sha256 d8a187c89e7c0e009514c3afe34b822b88a0a0f9e4dd042181cc79c6b0c3f703
//   city.js lines 3100-3364 sha256 0796003d56da43a8d1068df2e931f196bf507fc6e0fa3b538ccf2356a881789d
//   city.js lines 3785-3860 sha256 c42638b7f2ef275d1ff15ab7144c4a21be84be20bfba2d53da91fe98cc6d15e3
//   city.js lines 3861-4374 sha256 1e87242dffbdee24e79e6e1cdbf3c45ecaef680841be3e82b5029c1f85880c29
//   city.js lines 4375-5429 sha256 0fbe82b40cde1c0eca7f74f557ec0c0870cf72e8c5984049d13444891a34f7be
//   city.js lines 5478-5494 sha256 cfc6dc222811680f2a9f9707f45e3b1afb93d17f62eca032f607bcbeeea7aff5
// Adaptations (only these): wrapped in IIFE exposing window.PZLegacy;
// `renderer` shim variable set via PZLegacy.init(renderer) for Mutator
// texture anisotropy; BufferGeometryUtils.mergeGeometries shim below
// (three.min.js r158 standalone has no addons; shim merges
// position/normal/uv non-indexed, same result for these parts).
// No builder geometry/material/animation code was rewritten.
(function(){
'use strict';
var renderer = null;
if (!THREE.BufferGeometryUtils) {
  THREE.BufferGeometryUtils = { mergeGeometries: function(geos){
    var pos=[],nor=[],uv=[];
    geos.forEach(function(g){
      var ng = g.index ? g.toNonIndexed() : g;
      var p=ng.attributes.position,n=ng.attributes.normal,u=ng.attributes.uv;
      for(var i=0;i<p.count;i++){
        pos.push(p.getX(i),p.getY(i),p.getZ(i));
        if(n)nor.push(n.getX(i),n.getY(i),n.getZ(i));else nor.push(0,1,0);
        if(u)uv.push(u.getX(i),u.getY(i));else uv.push(0,0);
      }
      if(ng!==g)ng.dispose();
    });
    var out=new THREE.BufferGeometry();
    out.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
    out.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));
    out.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));
    return out;
  }};
}
var _labelMatCache = {};
function getLabelMat(text, color, isFloat){
  var key = text + '|' + color;
  if (_labelMatCache[key]){
    return isFloat ? _labelMatCache[key].clone() : _labelMatCache[key];
  }
  var c = document.createElement('canvas'); c.width = 256; c.height = 64;
  var g = c.getContext('2d');
  g.font = '800 30px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 8;
  g.fillStyle = color; g.fillText(text, 128, 32);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  _labelMatCache[key] = mat;
  return isFloat ? mat.clone() : mat;
}
function makeLabelSprite(text, color, isFloat){
  var sp = new THREE.Sprite(getLabelMat(text, color, isFloat));
  sp.scale.set(3.4, 0.85, 1);
  return sp;
}
var _hpBgMat = null, _hpFgMats = null;
function getHpBarMats(){
  if (_hpBgMat) return;
  _hpBgMat = new THREE.SpriteMaterial({ color: 0x111111, transparent: true, opacity: .75, depthWrite: false });
  _hpFgMats = {
    0x57e389: new THREE.SpriteMaterial({ color: 0x57e389, transparent: true, depthWrite: false }),
    0xff5a4e: new THREE.SpriteMaterial({ color: 0xff5a4e, transparent: true, depthWrite: false }),
    0x9fc2ff: new THREE.SpriteMaterial({ color: 0x9fc2ff, transparent: true, depthWrite: false }),
    0xffd166: new THREE.SpriteMaterial({ color: 0xffd166, transparent: true, depthWrite: false })
  };
}
function makeHpBar(w){
  getHpBarMats();
  var grp = new THREE.Group();
  var bg = new THREE.Sprite(_hpBgMat);
  bg.scale.set(w, 0.22, 1);
  var fg = new THREE.Sprite(_hpFgMats[0x57e389]);
  fg.scale.set(w, 0.14, 1);
  grp.add(bg); grp.add(fg); grp.userData.fg = fg; grp.userData.w = w; grp.userData.col = 0x57e389;
  grp.visible = false;
  return grp;
}
function setHpBar(grp, frac, color){
  var vis = frac < 0.999;
  if (grp.visible !== vis) grp.visible = vis;
  if (!vis) return;
  var fg = grp.userData.fg, w = grp.userData.w;
  fg.scale.x = Math.max(0.01, w * Math.max(0, frac));
  fg.position.x = -(w - fg.scale.x) / 2;
  if (color && grp.userData.col !== color){
    grp.userData.col = color;
    getHpBarMats();
    fg.material = _hpFgMats[color] || (_hpFgMats[color] = new THREE.SpriteMaterial({ color: color, transparent: true, depthWrite: false }));
  }
}
function _bakePart(geo, x, y, z, sx, sy, sz, rx, ry, rz){
  if (sx !== undefined && (sx !== 1 || sy !== 1 || sz !== 1)) geo.scale(sx, sy, sz);
  if (rx) geo.rotateX(rx);
  if (ry) geo.rotateY(ry);
  if (rz) geo.rotateZ(rz);
  if (x || y || z) geo.translate(x || 0, y || 0, z || 0);
  return geo;
}
function _mergeParts(geos){
  var m = THREE.BufferGeometryUtils ? THREE.BufferGeometryUtils.mergeGeometries(geos) : geos[0];
  if (THREE.BufferGeometryUtils){
    for (var i = 0; i < geos.length; i++) if (geos[i] !== m && geos[i].dispose) geos[i].dispose();
  }
  return m;
}
var _rigGeoCache = {};
var _rigDefaultMats = null;
function getRigDefaultMats(){
  if (_rigDefaultMats) return _rigDefaultMats;
  _rigDefaultMats = {
    shoeMat: new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: .85 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x1b1815, roughness: .7 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x171a1f })
  };
  return _rigDefaultMats;
}
function getRigGeos(wMul, armMul, legMul, noHeadMerge){
  var key = wMul + '|' + armMul + '|' + legMul + '|' + (noHeadMerge ? '1' : '0');
  if (_rigGeoCache[key]) return _rigGeoCache[key];
  var g = {};
  var pel = new THREE.SphereGeometry(0.185 * wMul, 7, 5);
  pel.scale(1.08, 0.72, 0.78);
  g.pelvis = pel;
  g.hipLimb = _mergeParts([
    new THREE.SphereGeometry(0.088 * legMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.078 * legMul, 0.28, 2, 5), 0, -0.21, 0)
  ]);
  g.kneeLimb = _mergeParts([
    new THREE.SphereGeometry(0.070 * legMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.064 * legMul, 0.28, 2, 5), 0, -0.20, 0)
  ]);
  g.ankleFoot = _mergeParts([
    new THREE.SphereGeometry(0.056 * legMul, 5, 4),
    _bakePart(new THREE.BoxGeometry(0.115 * legMul, 0.06, 0.22), 0, -0.03, 0.045)
  ]);
  g.sole = _bakePart(new THREE.BoxGeometry(0.12 * legMul, 0.018, 0.228), 0, -0.051, 0.045);
  g.torso = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.165 * wMul, 0.16, 2, 6), 0, 0.14, 0, 1.04, 1, 0.72),
    _bakePart(new THREE.CapsuleGeometry(0.195 * wMul, 0.22, 2, 6), 0, 0.36, 0, 1.12, 1, 0.74)
  ]);
  g.belt = _bakePart(new THREE.CylinderGeometry(0.175 * wMul, 0.18 * wMul, 0.055, 8), 0, 0.03, 0, 1.04, 1, 0.74);
  g.neck = _mergeParts([
    new THREE.SphereGeometry(0.075, 5, 4),
    _bakePart(new THREE.CylinderGeometry(0.062, 0.072, 0.15, 6), 0, 0.06, 0)
  ]);
  if (!noHeadMerge){
    g.head = _mergeParts([
      _bakePart(new THREE.SphereGeometry(0.155, 8, 6), 0, 0.045, 0, 0.95, 1.08, 0.98),
      _bakePart(new THREE.SphereGeometry(0.095, 6, 4), 0, -0.045, 0.035, 0.95, 0.75, 0.92),
      _bakePart(new THREE.BoxGeometry(0.026, 0.042, 0.036), 0, 0.035, 0.145),
      _bakePart(new THREE.SphereGeometry(0.032, 5, 4), -0.145, 0.04, -0.01, 0.45, 1.0, 0.75),
      _bakePart(new THREE.SphereGeometry(0.032, 5, 4),  0.145, 0.04, -0.01, 0.45, 1.0, 0.75)
    ]);
    g.headWithNeck = _mergeParts([
      _bakePart(g.neck.clone(), 0, -0.17, 0),
      g.head.clone()
    ]);
    g.eyes = _mergeParts([
      _bakePart(new THREE.SphereGeometry(0.021, 5, 4), -0.052, 0.06, 0.132),
      _bakePart(new THREE.SphereGeometry(0.021, 5, 4),  0.052, 0.06, 0.132)
    ]);
  }
  g.shArm = _mergeParts([
    new THREE.SphereGeometry(0.074 * armMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.058 * armMul, 0.19, 2, 5), 0, -0.135, 0)
  ]);
  g.elArm = _mergeParts([
    new THREE.SphereGeometry(0.058 * armMul, 5, 4),
    _bakePart(new THREE.CapsuleGeometry(0.050 * armMul, 0.19, 2, 5), 0, -0.135, 0)
  ]);
  g.wristBall = new THREE.SphereGeometry(0.046 * armMul, 5, 4);
  g.elArmWithCuff = _mergeParts([
    g.elArm.clone(),
    _bakePart(g.wristBall.clone(), 0, -0.26, 0)
  ]);
  g.hand = _bakePart(new THREE.SphereGeometry(0.050 * armMul, 5, 4), 0, -0.045, 0.008, 0.85, 1.15, 0.95);
  _rigGeoCache[key] = g;
  return g;
}
function buildArticulatedRig(cfg){
  var grp = new THREE.Group();
  var inner = new THREE.Group();
  var sc = cfg.scale || 1;
  inner.scale.set(sc, sc, sc);
  grp.add(inner); grp.userData.inner = inner;

  var wMul = cfg.wMul || 1;
  var armMul = cfg.armMul || 1;
  var legMul = cfg.legMul || 1;
  var torsoTilt = cfg.torsoTilt || 0;
  var neckTilt = cfg.neckTilt || 0;
  var defs = getRigDefaultMats();

  var upperMat = cfg.upperMat;
  var sleeveMat = cfg.sleeveMat || upperMat;
  var legMat = cfg.legMat;
  var skinMat = cfg.skinMat;
  var handMat = cfg.handMat || skinMat;
  var shoeMat = cfg.shoeMat || defs.shoeMat;
  var soleMat = cfg.soleMat || null;
  var beltMat = cfg.beltMat || defs.beltMat;
  var eyeMat = cfg.eyeMat || defs.eyeMat;
  var g = getRigGeos(wMul, armMul, legMul, !!cfg.noHeadMerge);

  var HIPY = 0.90;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);
  hips.add(new THREE.Mesh(g.pelvis, legMat));

  // Legs: hip -> knee -> flat foot at y = 0 (merge ankle directly into knee unless keepAnklePivot)
  function makeLeg(side){
    var hip = new THREE.Group(); hip.position.set(0.115 * wMul * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(g.hipLimb, legMat));
    var knee = new THREE.Group(); knee.position.set(0, -0.42, 0); hip.add(knee);
    knee.add(new THREE.Mesh(g.kneeLimb, legMat));
    var footMesh = new THREE.Mesh(g.ankleFoot, shoeMat);
    if (cfg.keepAnklePivot){
      var ankle = new THREE.Group(); ankle.position.set(0, -0.40, 0); knee.add(ankle);
      ankle.add(footMesh);
      if (soleMat) ankle.add(new THREE.Mesh(g.sole, soleMat));
      return { hip: hip, knee: knee, ankle: ankle };
    } else {
      footMesh.position.set(0, -0.40, 0); knee.add(footMesh);
      if (soleMat){
        var soleMesh = new THREE.Mesh(g.sole, soleMat);
        soleMesh.position.set(0, -0.40, 0); knee.add(soleMesh);
      }
      return { hip: hip, knee: knee, ankle: null };
    }
  }
  var legL = makeLeg(-1), legR = makeLeg(1);

  // Torso (anchored into pelvis)
  var torso = new THREE.Group(); torso.position.set(0, 0.04, 0); torso.rotation.x = torsoTilt; hips.add(torso);
  var chest = new THREE.Mesh(g.torso, upperMat);
  torso.add(chest);
  if (cfg.belt !== false) torso.add(new THREE.Mesh(g.belt, beltMat));

  // Neck + Head (merged into 1 mesh when head is merged & neckTilt is 0)
  var mergeHeadNeck = !cfg.noHeadMerge && neckTilt === 0;
  var neck = new THREE.Group(); neck.position.set(0, 0.56, 0.01); neck.rotation.x = neckTilt; torso.add(neck);
  if (!mergeHeadNeck) neck.add(new THREE.Mesh(g.neck, skinMat));

  var headG = new THREE.Group(); headG.position.set(0, 0.17, 0.01); neck.add(headG);
  if (cfg.noHeadMerge){
    var headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8), skinMat);
    headSphere.position.y = 0.045; headSphere.scale.set(0.95, 1.08, 0.98); headG.add(headSphere);
    var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 5), skinMat);
    jaw.position.set(0, -0.045, 0.035); jaw.scale.set(0.95, 0.75, 0.92); headG.add(jaw);
    var nose = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.042, 0.036), skinMat);
    nose.position.set(0, 0.035, 0.145); headG.add(nose);
    [-1, 1].forEach(function(sd){
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), skinMat);
      ear.position.set(sd * 0.145, 0.04, -0.01); ear.scale.set(0.45, 1.0, 0.75); headG.add(ear);
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 6, 5), eyeMat);
      eye.position.set(sd * 0.052, 0.06, 0.132); headG.add(eye);
    });
  } else {
    var headMesh = new THREE.Mesh(mergeHeadNeck ? g.headWithNeck : g.head, skinMat);
    headG.add(headMesh);
    headG.add(new THREE.Mesh(g.eyes, eyeMat));
  }

  // Arms: shoulder -> elbow -> wrist -> hand (merge cuff into elArm when cuffMat === sleeveMat)
  var cuffMat = cfg.cuffMat || sleeveMat;
  var mergeCuff = (cuffMat === sleeveMat);
  function makeArm(side){
    var sh = new THREE.Group(); sh.position.set((0.235 * wMul + 0.02 * armMul) * side, 0.48, 0); torso.add(sh);
    sh.add(new THREE.Mesh(g.shArm, sleeveMat));
    var el = new THREE.Group(); el.position.set(0, -0.27, 0); sh.add(el);
    el.add(new THREE.Mesh(mergeCuff ? g.elArmWithCuff : g.elArm, sleeveMat));
    var wrist = new THREE.Group(); wrist.position.set(0, -0.26, 0); el.add(wrist);
    if (!mergeCuff) wrist.add(new THREE.Mesh(g.wristBall, cuffMat));
    var hand = new THREE.Mesh(g.hand, handMat);
    wrist.add(hand);
    return { sh: sh, el: el, wrist: wrist, hand: hand };
  }
  var armL = makeArm(-1), armR = makeArm(1);

  grp.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  grp.userData.upper = torso; grp.userData.hipsG = hips; grp.userData.hipY = HIPY;
  grp.userData.baseTorsoX = torsoTilt;
  grp.userData.baseElbowL = cfg.baseElbowL || -0.18;
  grp.userData.baseElbowR = cfg.baseElbowR || -0.18;
  armL.el.rotation.x = grp.userData.baseElbowL;
  armR.el.rotation.x = grp.userData.baseElbowR;
  grp.userData.sub = {
    elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck
  };
  grp.userData._rig = { hips: hips, torso: torso, chest: chest, waist: chest, neck: neck, headG: headG, armL: armL, armR: armR, legL: legL, legR: legR };
  return grp;
}
/* ============================================================
   [JOHNNY FIVE] EXACT Zone 2 (Residential) Patient Zero character.
   Aaron chose the exact Studio character over the recreation
   (2026-12-16). Everything below this header is VERBATIM from
   the Studio Zone 2 export snapshot "Dec 13, 2026 8:14:55 PM"
   (Zone 2 v1.7, index.html 13,627 lines, sha256
   6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a),
   lines 4862-5108: the Approved Turnaround Model comment,
   _pzMats/_pzGeos, makeNeutralCharcoalSuitMat() (sha256
   328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392), getPatientZeroAssets() (sha256
   17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd) and makePatientZeroMesh() (sha256
   4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323). Do not hand-edit: regenerate from a fresh
   Zone 2 export. Dependencies buildArticulatedRig/V3/
   _bakePart/_mergeParts are byte-identical in City and Zone 2
   (hash-verified), so no other transplant is needed. Zone 2
   buildPlayerVisual() (no beacon, YOU label) is byte-identical
   to the City build's after beacon removal.
   ============================================================ */
/* ============================================================
   PATIENT ZERO — Approved Turnaround Model:
   Commanding ~13% larger scale, plain dark GRAY suit (no
   patterns or extra gear/armor), rolled-up sleeves, V-neck
   chest opening, folded collar, messy dark hair, half-face
   mask with glowing green eyes, darkened infected flesh on
   exposed skin, and pulsating green veins on arms/hands,
   V-neck chest, neck, and brighter back-of-neck veins.
   ============================================================ */
var _pzMats = null, _pzGeos = null;
function makeNeutralCharcoalSuitMat(hex, roughness, metalness){
  var mat = new THREE.MeshStandardMaterial({ color: hex, roughness: roughness, metalness: metalness });
  mat.customProgramCacheKey = function(){ return 'pz_neutral_charcoal_v1'; };
  mat.onBeforeCompile = function(shader){
    if (shader.fragmentShader.indexOf('#include <opaque_fragment>') !== -1){
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'float _pzLuma = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );\n' +
        'outgoingLight = mix( outgoingLight, vec3( _pzLuma ), 0.95 );\n' +
        '#include <opaque_fragment>'
      );
    }
  };
  return mat;
}
function getPatientZeroAssets(){
  if (_pzMats && _pzGeos) return { m: _pzMats, g: _pzGeos };
  _pzMats = {
    suitMat: makeNeutralCharcoalSuitMat(0x2f3338, 0.80, 0.04),
    suitTrimMat: makeNeutralCharcoalSuitMat(0x23262b, 0.86, 0.05),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x2d323a, roughness: 0.72, metalness: 0.08 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x525863, roughness: 0.82 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0x5b6150, roughness: 0.66, metalness: 0.02 }),
    browMat: new THREE.MeshStandardMaterial({ color: 0x363b30, roughness: 0.75 }),
    maskMat: new THREE.MeshStandardMaterial({ color: 0x2c313a, roughness: 0.56, metalness: 0.12 }),
    maskTrimMat: new THREE.MeshStandardMaterial({ color: 0x454c59, roughness: 0.50, metalness: 0.16 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.86 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x6dff8c }),
    veinMat: new THREE.MeshStandardMaterial({ color: 0x34f560, roughness: 0.24, emissive: 0x22e34d, emissiveIntensity: 1.55 }),
    backNeckVeinMat: new THREE.MeshStandardMaterial({ color: 0x8cff9f, roughness: 0.18, emissive: 0x52ff78, emissiveIntensity: 2.30 })
  };

  var g = {};

  // Torso V-neck infected chest skin + framing suit lapels + low folded collar (exposes back of neck)
  var vShape = new THREE.Shape();
  vShape.moveTo(-0.116, 0.552);
  vShape.lineTo(0.116, 0.552);
  vShape.lineTo(0.0, 0.305);
  vShape.closePath();
  var vGeo = new THREE.ExtrudeGeometry(vShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2
  });
  vGeo.rotateX(-0.045);
  vGeo.translate(0, 0, 0.146);
  g.vNeckSkin = vGeo;

  g.torsoTrim = _mergeParts([
    // Left & right V-neck collar lapels
    _bakePart(new THREE.BoxGeometry(0.044, 0.265, 0.042), -0.068, 0.435, 0.153, 1, 1, 1, -0.045, 0, 0.42),
    _bakePart(new THREE.BoxGeometry(0.044, 0.265, 0.042),  0.068, 0.435, 0.153, 1, 1, 1, -0.045, 0, -0.42),
    // Low folded-down suit collar around neck base (dips down at back so nape is clear)
    _bakePart(new THREE.TorusGeometry(0.138, 0.038, 6, 12), 0, 0.525, -0.006, 1.05, 1.0, 0.92, Math.PI / 2 + 0.22),
    // Plain belt buckle (clean utility suit, no pouches/armor)
    _bakePart(new THREE.BoxGeometry(0.072, 0.052, 0.026), 0, 0.03, 0.152)
  ]);

  // V-neck chest veins (glowing green, flush on V-neck skin)
  g.chestVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.0, 0.335, 0.172), V3(-0.012, 0.42, 0.170), V3(-0.045, 0.525, 0.164)]), 5, 0.010, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.005, 0.355, 0.172), V3(0.022, 0.44, 0.169), V3(0.058, 0.530, 0.164)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.010, 0.435, 0.170), V3(0.016, 0.485, 0.167), V3(0.004, 0.542, 0.163)]), 5, 0.0085, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.045, 0.485, 0.166), V3(-0.082, 0.530, 0.162)]), 4, 0.008, 4, false)
  ]);

  // Muscular infected neck + front/side veins + brighter back-of-neck veins
  g.neckSkin = _bakePart(new THREE.CylinderGeometry(0.073, 0.085, 0.175, 8), 0, 0.068, 0);
  g.neckFrontVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.052, -0.01, 0.055), V3(-0.066, 0.055, 0.042), V3(-0.058, 0.125, 0.028)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.050, -0.01, 0.055), V3(0.065, 0.055, 0.042), V3(0.056, 0.125, 0.028)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.022, 0.005, 0.076), V3(-0.036, 0.068, 0.068)]), 4, 0.008, 4, false)
  ]);
  g.neckBackVein = _mergeParts([
    // Central spinal/nape trunk + bilateral branches (brighter material)
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.0, -0.022, -0.084), V3(0.004, 0.055, -0.080), V3(-0.002, 0.132, -0.077)]), 5, 0.0135, 5, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.008, 0.010, -0.082), V3(-0.042, 0.068, -0.068), V3(-0.060, 0.122, -0.048)]), 5, 0.0105, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.008, 0.012, -0.082), V3(0.044, 0.070, -0.067), V3(0.062, 0.124, -0.046)]), 5, 0.0105, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.028, 0.050, -0.074), V3(-0.018, 0.118, -0.074)]), 4, 0.009, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.028, 0.052, -0.074), V3(0.020, 0.118, -0.074)]), 4, 0.009, 4, false)
  ]);

  // Head: fierce brows, half-face mask + straps, messy dark hair (leaving back of neck clear)
  g.brows = _mergeParts([
    _bakePart(new THREE.BoxGeometry(0.050, 0.016, 0.022), -0.052, 0.092, 0.140, 1, 1, 1, 0, 0, 0.18),
    _bakePart(new THREE.BoxGeometry(0.050, 0.016, 0.022),  0.052, 0.092, 0.140, 1, 1, 1, 0, 0, -0.18)
  ]);
  g.maskBody = _mergeParts([
    // Wrap-around lower-face shell covering mouth, cheeks, jaw (clears eyes above)
    _bakePart(new THREE.CylinderGeometry(0.144, 0.120, 0.126, 10, 1, false, -Math.PI * 0.44, Math.PI * 0.88), 0, -0.034, 0.028),
    // Solid front nose/chin shell so skin never pokes through
    _bakePart(new THREE.SphereGeometry(0.108, 8, 6), 0, -0.034, 0.064, 0.96, 0.92, 0.88),
    // Contoured nose bridge piece
    _bakePart(new THREE.BoxGeometry(0.048, 0.044, 0.050), 0, 0.022, 0.136, 1, 1, 1, -0.35, 0, 0)
  ]);
  g.maskTrim = _mergeParts([
    // Nose bridge / center ridge & upper edge rim
    _bakePart(new THREE.BoxGeometry(0.016, 0.092, 0.020), 0, -0.018, 0.158),
    _bakePart(new THREE.BoxGeometry(0.122, 0.013, 0.026), 0, 0.026, 0.144, 1, 1, 1, 0.15, 0, 0),
    // Slim wrap-around side straps hugging behind ears
    _bakePart(new THREE.BoxGeometry(0.014, 0.022, 0.14), -0.144, 0.012, -0.025, 1, 1, 1, 0, 0.15, 0),
    _bakePart(new THREE.BoxGeometry(0.014, 0.022, 0.14),  0.144, 0.012, -0.025, 1, 1, 1, 0, -0.15, 0),
    _bakePart(new THREE.BoxGeometry(0.24, 0.022, 0.016), 0, 0.012, -0.142)
  ]);
  g.hair = _mergeParts([
    // Upper crown hair dome
    _bakePart(new THREE.SphereGeometry(0.163, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), 0, 0.068, -0.012, 1.0, 1.02, 1.02, -0.14),
    // Upper-back hair volume (stops cleanly above nape so back-of-neck veins remain fully exposed)
    _bakePart(new THREE.SphereGeometry(0.146, 8, 6), 0, 0.058, -0.052, 0.98, 0.80, 0.82),
    // Side temple hair sweeps
    _bakePart(new THREE.BoxGeometry(0.040, 0.088, 0.105), -0.138, 0.095, 0.015, 1, 1, 1, -0.12, 0, 0.10),
    _bakePart(new THREE.BoxGeometry(0.040, 0.088, 0.105),  0.138, 0.095, 0.015, 1, 1, 1, -0.12, 0, -0.10),
    // Messy parted bangs sweeping over forehead (matching turnaround)
    _bakePart(new THREE.ConeGeometry(0.036, 0.105, 5), -0.065, 0.140, 0.125, 1, 1, 0.6, 0.88, 0, 0.35),
    _bakePart(new THREE.ConeGeometry(0.034, 0.100, 5),  0.060, 0.142, 0.125, 1, 1, 0.6, 0.88, 0, -0.32),
    _bakePart(new THREE.ConeGeometry(0.028, 0.088, 5), -0.018, 0.132, 0.136, 1, 1, 0.6, 1.02, 0, 0.22),
    _bakePart(new THREE.ConeGeometry(0.026, 0.082, 5),  0.022, 0.134, 0.134, 1, 1, 0.6, 1.02, 0, -0.24)
  ]);

  // Rolled-up sleeve cuffs + exposed infected forearms + forearm/hand veins (left & right)
  g.rolledCuff = _mergeParts([
    _bakePart(new THREE.TorusGeometry(0.068, 0.024, 6, 10), 0, -0.020, 0, 1, 1, 1, Math.PI / 2),
    _bakePart(new THREE.CylinderGeometry(0.072, 0.074, 0.042, 8), 0, -0.005, 0)
  ]);
  g.forearmSkin = _mergeParts([
    new THREE.SphereGeometry(0.064, 6, 5),
    _bakePart(new THREE.CylinderGeometry(0.060, 0.049, 0.255, 7), 0, -0.130, 0)
  ]);
  g.handSkin = _mergeParts([
    new THREE.SphereGeometry(0.050, 6, 5),
    _bakePart(new THREE.SphereGeometry(0.058, 7, 5), 0, -0.052, 0.008, 0.88, 1.24, 1.02)
  ]);
  g.bootCuff = _bakePart(new THREE.CylinderGeometry(0.072, 0.074, 0.085, 8), 0, -0.355, 0);

  g.forearmVeins = [];
  g.handVeins = [];
  [-1, 1].forEach(function(side, idx){
    g.forearmVeins[idx] = _mergeParts([
      // Outer arm vein
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.057, -0.036, 0.008), V3(side * 0.056, -0.135, 0.014), V3(side * 0.048, -0.254, 0.006)]), 5, 0.0095, 4, false),
      // Front forearm branching vein
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.018, -0.042, 0.055), V3(side * 0.024, -0.145, 0.052), V3(side * 0.016, -0.250, 0.045)]), 5, 0.009, 4, false),
      // Rear-outer forearm vein (clearly visible from 3rd-person follow cam)
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.044, -0.045, -0.038), V3(side * 0.044, -0.145, -0.036), V3(side * 0.036, -0.248, -0.030)]), 5, 0.009, 4, false),
      // Cross-branch
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.054, -0.115, 0.012), V3(side * 0.024, -0.175, 0.048)]), 4, 0.0075, 4, false)
    ]);
    g.handVeins[idx] = _mergeParts([
      // Outer/dorsal hand veins extending down onto fingers
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.046, 0.002, 0.005), V3(side * 0.049, -0.050, 0.016), V3(side * 0.038, -0.098, 0.022)]), 4, 0.0085, 4, false),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.032, -0.010, -0.028), V3(side * 0.040, -0.055, -0.022), V3(side * 0.032, -0.094, -0.010)]), 4, 0.008, 4, false),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.014, -0.012, 0.044), V3(side * 0.022, -0.062, 0.050), V3(side * 0.016, -0.098, 0.038)]), 4, 0.008, 4, false)
    ]);
  });

  _pzGeos = g;
  return { m: _pzMats, g: _pzGeos };
}

function makePatientZeroMesh(){
  var a = getPatientZeroAssets(), m = a.m, g = a.g;

  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.12,
    armMul: 1.12,
    legMul: 1.08,
    torsoTilt: 0.04,
    neckTilt: 0,
    baseElbowL: -0.24,
    baseElbowR: -0.24,
    upperMat: m.suitMat,
    sleeveMat: m.suitMat,
    cuffMat: m.skinMat,
    legMat: m.suitMat,
    skinMat: m.skinMat,
    handMat: m.skinMat,
    shoeMat: m.bootMat,
    soleMat: m.soleMat,
    beltMat: m.suitTrimMat,
    eyeMat: m.eyeMat,
    belt: true,
    noHeadMerge: true
  });

  var rig = grp.userData._rig;
  var torso = rig.torso, neck = rig.neck, headG = rig.headG;
  if (rig.chest) rig.chest.castShadow = true;

  // Torso: V-neck infected chest opening, suit lapels & low folded collar, chest veins
  torso.add(new THREE.Mesh(g.vNeckSkin, m.skinMat));
  torso.add(new THREE.Mesh(g.torsoTrim, m.suitTrimMat));
  torso.add(new THREE.Mesh(g.chestVein, m.veinMat));

  // Neck: muscular infected neck + front/side veins + brighter back-of-neck veins
  neck.add(new THREE.Mesh(g.neckSkin, m.skinMat));
  neck.add(new THREE.Mesh(g.neckFrontVein, m.veinMat));
  neck.add(new THREE.Mesh(g.neckBackVein, m.backNeckVeinMat));

  // Head: adjust eyes slightly larger/proud for clear glow above mask, add brows, mask, messy dark hair
  for (var hci = 0; hci < headG.children.length; hci++){
    var ch = headG.children[hci];
    if (ch.material === m.eyeMat){
      ch.scale.set(1.18, 1.12, 1.18);
      ch.position.z = 0.138;
    }
  }
  headG.add(new THREE.Mesh(g.brows, m.browMat));
  headG.add(new THREE.Mesh(g.maskBody, m.maskMat));
  headG.add(new THREE.Mesh(g.maskTrim, m.maskTrimMat));
  var hairMesh = new THREE.Mesh(g.hair, m.hairMat);
  hairMesh.castShadow = true;
  headG.add(hairMesh);

  // Arms: replace full-length forearm sleeve with rolled-up sleeve cuff + exposed infected veined forearms & hands
  [rig.armL, rig.armR].forEach(function(arm, idx){
    if (arm.el.children.length > 0) arm.el.remove(arm.el.children[0]);
    arm.el.add(new THREE.Mesh(g.rolledCuff, m.suitTrimMat));
    arm.el.add(new THREE.Mesh(g.forearmSkin, m.skinMat));
    arm.el.add(new THREE.Mesh(g.forearmVeins[idx], m.veinMat));

    while (arm.wrist.children.length > 0) arm.wrist.remove(arm.wrist.children[0]);
    arm.wrist.add(new THREE.Mesh(g.handSkin, m.skinMat));
    arm.wrist.add(new THREE.Mesh(g.handVeins[idx], m.veinMat));
  });

  // Boots: smooth cuff connecting dark charcoal boots into plain dark gray pants
  rig.legL.knee.add(new THREE.Mesh(g.bootCuff, m.bootMat));
  rig.legR.knee.add(new THREE.Mesh(g.bootCuff, m.bootMat));

  grp.userData.veinMat = m.veinMat;
  grp.userData.backNeckVeinMat = m.backNeckVeinMat;
  return grp;
}
var _stdZomMats = null;
function makeStandardZombieMesh(){
  if (!_stdZomMats){
    _stdZomMats = {
      shirtMat: new THREE.MeshStandardMaterial({ color: 0x56774b, roughness: .82 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: 0x374932, roughness: .88 }),
      skinMat: new THREE.MeshStandardMaterial({ color: 0x7ba868, roughness: .65 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: 0x222921, roughness: .88 }),
      eyeMat: new THREE.MeshBasicMaterial({ color: 0xd8ffd0 })
    };
  }
  var grp = buildArticulatedRig({
    scale: 1.0,
    wMul: 0.96,
    armMul: 0.94,
    legMul: 0.96,
    torsoTilt: 0.10,
    baseElbowL: -0.52,
    baseElbowR: -0.52,
    upperMat: _stdZomMats.shirtMat,
    sleeveMat: _stdZomMats.shirtMat,
    legMat: _stdZomMats.pantsMat,
    skinMat: _stdZomMats.skinMat,
    handMat: _stdZomMats.skinMat,
    shoeMat: _stdZomMats.shoeMat,
    eyeMat: _stdZomMats.eyeMat
  });
  return grp;
}

function makePerson(opts){
  opts = opts || {};
  if (opts.hood) return makePatientZeroMesh();
  if (opts.cap) return makePoliceMesh();
  if (opts.helmet) return makeMilitaryMesh(opts.scale);
  if (opts.eyes) return makeStandardZombieMesh();
  return makeCivilianMesh(opts.body);
}
/* ---- Part helpers for the two viewer-approved mutation models ---- */
function partSph(r, mat, x, y, z, sx, sy, sz, parent){
  var m = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), mat);
  m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1);
  if (parent) parent.add(m);
  return m;
}
function partCone(r, h, mat, x, y, z, parent){
  var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
function partTube(pts, r, mat, parent){
  var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, r, 5, false), mat);
  if (parent) parent.add(m);
  return m;
}
function V3(x, y, z){ return new THREE.Vector3(x, y, z); }
var _crackTexCache = null;
function makeCrackTexture(){
  if (_crackTexCache) return _crackTexCache;
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.strokeStyle = 'rgba(14,9,6,0.92)'; g.lineCap = 'round';
  for (var i = 0; i < 9; i++){
    var a = (i / 9) * Math.PI * 2 + 0.3, x = 128, y = 128, len = 62 + ((i * 37) % 42);
    g.lineWidth = 4; g.beginPath(); g.moveTo(x, y);
    for (var s = 1; s <= 3; s++){
      x += Math.cos(a + (s - 2) * 0.16) * len * 0.36;
      y += Math.sin(a + (s - 2) * 0.16) * len * 0.36;
      g.lineTo(x, y); g.lineWidth = Math.max(1, 4 - s * 1.2);
    }
    g.stroke();
  }
  _crackTexCache = new THREE.CanvasTexture(c);
  return _crackTexCache;
}
/* ============================================================
   INFECTOR — merged static per-bone geometry + shared materials
   ============================================================ */
var _infMats = null, _infGeos = null;
function getInfectorAssets(){
  if (_infMats && _infGeos) return { m: _infMats, g: _infGeos };
  _infMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0x626f4a, roughness: .62 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x39442f, roughness: .74 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x7e2f27, roughness: .52 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d2ba, roughness: .82 }),
    claw: new THREE.MeshStandardMaterial({ color: 0x2b2620, roughness: .28, metalness: .35 }),
    sac: new THREE.MeshStandardMaterial({ color: 0x7ed321, roughness: .32, emissive: 0x46b814, emissiveIntensity: .85 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xff2a1a })
  };
  var g = { legSkin: [], legDark: [], legClaw: [], armSkin: [], armDark: [], armBone: [], armClaw: [] };
  [-1, 1].forEach(function(side, idx){
    g.legSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.11, 7, 5),
      _bakePart(new THREE.CylinderGeometry(0.085, 0.105, 0.5, 6), 0, -0.25, 0),
      _bakePart(new THREE.SphereGeometry(0.085, 6, 5), 0.01 * side, -0.49, 0.005),
      _bakePart(new THREE.SphereGeometry(0.07, 6, 5), 0.02 * side, -0.97, 0.07, 1.05, 0.5, 1.7)
    ]);
    g.legDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.055, 0.07, 0.44, 6), 0.02 * side, -0.72, 0.01),
      _bakePart(new THREE.SphereGeometry(0.065, 6, 4), 0.02 * side, -0.94, 0.015)
    ]);
    var lc = [];
    for (var ci = 0; ci < 3; ci++) lc.push(_bakePart(new THREE.ConeGeometry(0.022, 0.24, 4), -0.045 + ci * 0.045, -1.0, 0.2, 1, 1, 1, Math.PI / 2 + 0.3));
    g.legClaw[idx] = _mergeParts(lc);

    g.armSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.095, 6, 5),
      _bakePart(new THREE.CylinderGeometry(0.062, 0.085, 0.40, 6), 0.05 * side, -0.20, 0.015),
      _bakePart(new THREE.SphereGeometry(0.072, 6, 4), 0.07 * side, -0.39, 0.03),
      _bakePart(new THREE.SphereGeometry(0.065, 6, 4), 0.11 * side, -0.80, 0.07, 1.1, 0.8, 1.3)
    ]);
    g.armDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.045, 0.062, 0.38, 6), 0.09 * side, -0.59, 0.05),
      _bakePart(new THREE.SphereGeometry(0.056, 5, 4), 0.11 * side, -0.77, 0.065)
    ]);
    g.armBone[idx] = _bakePart(new THREE.ConeGeometry(0.035, 0.2, 4), 0.02 * side, -0.36, -0.07, 1, 1, 1, -0.6, 0, 0.6 * side);
    var ac = [];
    for (var cj = 0; cj < 4; cj++) ac.push(_bakePart(new THREE.ConeGeometry(0.026, 0.4, 4), 0.11 * side - 0.055 + cj * 0.037, -1.02, 0.12, 1, 1, 1, 0.22, 0, Math.PI + (cj - 1.5) * 0.1));
    g.armClaw[idx] = _mergeParts(ac);
  });
  g.upDark = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.30, 7, 5), 0, 0.02, 0, 1.15, 0.82, 0.9),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0.30, -0.24), V3(0, 0.46, -0.26), V3(0, 0.60, -0.24)]), 6, 0.06, 5, false)
  ]);
  g.upSkin = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.27, 7, 5), 0, 0.27, 0.01, 1.05, 0.95, 0.85),
    _bakePart(new THREE.SphereGeometry(0.33, 8, 6), 0, 0.52, 0.02, 1.28, 1.0, 0.92)
  ]);
  g.upMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.17, 6, 5), -0.16, 0.52, 0.24, 1, 0.85, 0.7),
    _bakePart(new THREE.SphereGeometry(0.16, 6, 5),  0.17, 0.54, 0.23, 1, 0.85, 0.7)
  ]);
  var upB = [];
  [0.38, 0.5, 0.62].forEach(function(y, i){
    upB.push(_bakePart(new THREE.TorusGeometry(0.30 - i * 0.015, 0.028, 4, 10), 0, y, 0.01, 1.15, 0.9, 1, Math.PI / 2));
  });
  for (var spi = 0; spi < 5; spi++){
    var tt = spi / 4;
    upB.push(_bakePart(new THREE.ConeGeometry(0.05 - tt * 0.01, 0.26 - tt * 0.04, 4), 0, 0.34 + tt * 0.34, -0.27 - tt * 0.02, 1, 1, 1, -Math.PI / 2 + 0.3));
  }
  g.upBone = _mergeParts(upB);
  g.sacGeo = new THREE.SphereGeometry(1, 7, 5);
  g.hdSkin = _mergeParts([
    new THREE.CylinderGeometry(0.09, 0.11, 0.16, 6),
    _bakePart(new THREE.SphereGeometry(0.185, 8, 6), 0, 0.24, 0.02, 0.92, 1.08, 0.98)
  ]);
  g.hdMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.11, 6, 5), -0.05, 0.40, 0, 1, 0.6, 1.1),
    _bakePart(new THREE.SphereGeometry(0.095, 6, 5), 0.07, 0.41, -0.03, 1, 0.58, 1)
  ]);
  g.hdDark = _bakePart(new THREE.SphereGeometry(0.12, 6, 5), 0, 0.06, 0.06, 1.15, 0.6, 1.1);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.028, 5, 4), -0.07, 0.26, 0.185),
    _bakePart(new THREE.SphereGeometry(0.028, 5, 4),  0.07, 0.26, 0.185)
  ]);
  var tth = [];
  for (var ti = 0; ti < 5; ti++) tth.push(_bakePart(new THREE.ConeGeometry(0.013, 0.06, 4), -0.08 + ti * 0.04, 0.13, 0.19, 1, 1, 1, Math.PI));
  g.hdBone = _mergeParts(tth);
  _infGeos = g;
  return { m: _infMats, g: _infGeos };
}
function makeInfectorMesh(){
  var a = getInfectorAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); grp.add(inner); grp.userData.inner = inner;
  var HIP = 1.02;
  function leg(side, idx){
    var lg = new THREE.Group(); lg.position.set(0.17 * side, HIP, 0); inner.add(lg);
    lg.add(new THREE.Mesh(g.legSkin[idx], m.skin));
    lg.add(new THREE.Mesh(g.legDark[idx], m.dark));
    lg.add(new THREE.Mesh(g.legClaw[idx], m.claw));
    return lg;
  }
  var legL = leg(-1, 0), legR = leg(1, 1);
  var upper = new THREE.Group(); upper.position.y = HIP; inner.add(upper);
  upper.add(new THREE.Mesh(g.upDark, m.dark));
  var infChest = new THREE.Mesh(g.upSkin, m.skin); infChest.castShadow = true; upper.add(infChest);
  upper.add(new THREE.Mesh(g.upMuscle, m.muscle));
  upper.add(new THREE.Mesh(g.upBone, m.bone));
  var sacs = [];
  [[-0.26, 0.58, -0.24, 0.17], [0.26, 0.58, -0.24, 0.16], [-0.30, 0.38, -0.26, 0.14],
   [0.30, 0.38, -0.26, 0.15], [0, 0.68, -0.22, 0.13], [-0.40, 0.50, -0.10, 0.11],
   [0.40, 0.50, -0.10, 0.12]].forEach(function(s){
    var pod = new THREE.Mesh(g.sacGeo, m.sac);
    pod.position.set(s[0], s[1], s[2]); pod.scale.set(s[3], s[3] * 0.95, s[3]);
    pod.userData.baseScale = pod.scale.clone();
    upper.add(pod); sacs.push(pod);
  });
  var headG = new THREE.Group(); headG.position.set(0, 0.68, 0.01); upper.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdMuscle, m.muscle));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  function arm(side, idx){
    var ag = new THREE.Group(); ag.position.set(0.36 * side, 0.56, 0); upper.add(ag);
    ag.add(new THREE.Mesh(g.armSkin[idx], m.skin));
    ag.add(new THREE.Mesh(g.armDark[idx], m.dark));
    ag.add(new THREE.Mesh(g.armBone[idx], m.bone));
    ag.add(new THREE.Mesh(g.armClaw[idx], m.claw));
    return ag;
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  grp.userData.parts = { armL: armL, armR: armR, legL: legL, legR: legR, head: headG, torso: upper };
  grp.userData.upper = upper; grp.userData.hipY = HIP;
  grp.userData.sacs = sacs; grp.userData.sacMat = m.sac;
  return grp;
}
/* ============================================================
   BRUTAL / BRUTE — merged static per-bone geometry + shared base materials
   ============================================================ */
var _brutMats = null, _brutGeos = null;
function getBrutalAssets(){
  if (_brutMats && _brutGeos) return { m: _brutMats, g: _brutGeos };
  _brutMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: .58 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: .72 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: .48 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9cdb4, roughness: .82 }),
    claw: new THREE.MeshStandardMaterial({ color: 0x2b201c, roughness: .26, metalness: .3 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xffc21a })
  };
  var g = { legSkin: [], legDark: [], legClaw: [], armSkin: [], armDark: [], armBone: [], armClaw: [], armVein: [] };
  [-1, 1].forEach(function(side, idx){
    g.legSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.16, 7, 5),
      _bakePart(new THREE.CylinderGeometry(0.13, 0.16, 0.58, 6), 0, -0.29, 0),
      _bakePart(new THREE.SphereGeometry(0.13, 6, 5), 0.015 * side, -0.57, 0.01),
      _bakePart(new THREE.SphereGeometry(0.11, 6, 5), 0.03 * side, -1.13, 0.10, 1.25, 0.55, 2.0)
    ]);
    g.legDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 6), 0.03 * side, -0.83, 0.02),
      _bakePart(new THREE.SphereGeometry(0.10, 6, 4), 0.03 * side, -1.08, 0.03),
      _bakePart(new THREE.SphereGeometry(0.13, 6, 4), 0.11 * side, -0.58, -0.06)
    ]);
    var lc = [];
    for (var ci = 0; ci < 3; ci++) lc.push(_bakePart(new THREE.ConeGeometry(0.03, 0.3, 4), -0.06 + ci * 0.06, -1.16, 0.28, 1, 1, 1, Math.PI / 2 + 0.25));
    g.legClaw[idx] = _mergeParts(lc);

    var oversized = side > 0, thick = oversized ? 0.20 : 0.13;
    g.armSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(thick * 0.92, 6, 5),
      _bakePart(new THREE.CylinderGeometry(thick * 0.8, thick, 0.52, 6), 0.08 * side, -0.26, 0.02),
      _bakePart(new THREE.SphereGeometry(thick * 0.82, 6, 4), 0.11 * side, -0.52, 0.04),
      _bakePart(new THREE.SphereGeometry(oversized ? 0.13 : 0.09, 6, 4), 0.17 * side, -1.05, 0.09, 1.1, 0.85, 1.3)
    ]);
    g.armDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(oversized ? 0.13 : 0.08, oversized ? 0.17 : 0.10, 0.5, 6), 0.14 * side, -0.77, 0.06),
      _bakePart(new THREE.SphereGeometry(oversized ? 0.14 : 0.09, 6, 4), 0.17 * side, -1.01, 0.08)
    ]);
    g.armBone[idx] = _bakePart(new THREE.ConeGeometry(0.05, 0.28, 4), 0.03 * side, -0.47, -0.1, 1, 1, 1, -0.6, 0, 0.6 * side);
    var n = oversized ? 3 : 4, clen = oversized ? 0.85 : 0.38, ac = [];
    for (var cj = 0; cj < n; cj++){
      ac.push(_bakePart(new THREE.ConeGeometry(oversized ? 0.055 : 0.032, clen, 4),
        0.17 * side - 0.07 + cj * (oversized ? 0.07 : 0.045), -1.05 - clen / 2 - 0.04, 0.15, 1, 1, 1, 0.2, 0, Math.PI + (cj - (n - 1) / 2) * 0.14));
    }
    g.armClaw[idx] = _mergeParts(ac);
    g.armVein[idx] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, thick * 0.7), V3(0.08 * side, -0.3, 0.1), V3(0.13 * side, -0.55, 0.12)]), 6, 0.026, 4, false);
  });
  var upD = [_bakePart(new THREE.SphereGeometry(0.42, 7, 5), 0, 0.02, 0, 1.2, 0.85, 0.95)];
  [[-0.3, 0.55, -0.38, 0.16], [0.28, 0.78, -0.36, 0.13], [-0.12, 0.9, -0.34, 0.11], [0.36, 0.35, -0.3, 0.12]].forEach(function(s){
    upD.push(_bakePart(new THREE.SphereGeometry(s[3], 6, 4), s[0], s[1], s[2], 1, 0.9, 1));
  });
  g.upDark = _mergeParts(upD);
  g.upSkin = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.40, 7, 5), 0, 0.34, 0.01, 1.15, 0.95, 0.9),
    _bakePart(new THREE.SphereGeometry(0.50, 8, 6), 0, 0.68, 0.02, 1.35, 1.05, 0.95)
  ]);
  g.upMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.24, 6, 5), -0.22, 0.68, 0.32, 1, 0.85, 0.65),
    _bakePart(new THREE.SphereGeometry(0.23, 6, 5),  0.24, 0.70, 0.31, 1, 0.85, 0.65)
  ]);
  var upB = [];
  [0.52, 0.66, 0.80].forEach(function(y, i){ upB.push(_bakePart(new THREE.TorusGeometry(0.44 - i * 0.02, 0.04, 4, 10), 0, y, 0.02, 1.2, 0.92, 1, Math.PI / 2)); });
  for (var spi = 0; spi < 6; spi++){
    var tt = spi / 5;
    upB.push(_bakePart(new THREE.ConeGeometry(0.085 - tt * 0.02, 0.44 - tt * 0.08, 4), 0, 0.30 + tt * 0.62, -0.40 - tt * 0.03, 1, 1, 1, -Math.PI / 2 - 0.3));
  }
  g.upBone = _mergeParts(upB);
  g.upVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.34, 0.86, 0.36), V3(-0.42, 0.6, 0.28), V3(-0.3, 0.34, 0.3)]), 6, 0.035, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.36, 0.88, 0.35), V3(0.44, 0.62, 0.27), V3(0.28, 0.36, 0.3)]), 6, 0.035, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.1, 0.95, 0.34), V3(0, 0.7, 0.42), V3(0.08, 0.42, 0.34)]), 6, 0.03, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.44, 0.72, 0.1), V3(-0.46, 0.72, -0.2), V3(-0.3, 0.8, -0.36)]), 6, 0.028, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.44, 0.74, 0.1), V3(0.46, 0.74, -0.2), V3(0.3, 0.82, -0.36)]), 6, 0.028, 4, false)
  ]);
  g.hdSkin = _mergeParts([
    new THREE.CylinderGeometry(0.15, 0.17, 0.2, 6),
    _bakePart(new THREE.SphereGeometry(0.24, 8, 6), 0, 0.28, 0.02, 0.95, 1.05, 1.0)
  ]);
  g.hdMuscle = _bakePart(new THREE.SphereGeometry(0.13, 6, 5), -0.06, 0.46, 0, 1, 0.6, 1.1);
  g.hdDark = _bakePart(new THREE.SphereGeometry(0.16, 6, 5), 0, 0.08, 0.07, 1.2, 0.62, 1.1);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.032, 5, 4), -0.085, 0.30, 0.225),
    _bakePart(new THREE.SphereGeometry(0.032, 5, 4),  0.085, 0.30, 0.225)
  ]);
  var hb = [];
  for (var ti = 0; ti < 5; ti++) hb.push(_bakePart(new THREE.ConeGeometry(0.016, 0.08, 4), -0.09 + ti * 0.045, 0.15, 0.23, 1, 1, 1, Math.PI));
  [-0.12, 0, 0.12].forEach(function(x){ hb.push(_bakePart(new THREE.ConeGeometry(0.03, 0.16, 4), x, 0.44, 0.16, 1, 1, 1, 0.5)); });
  g.hdBone = _mergeParts(hb);
  g.hdVein = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.1, 0.05, 0.05), V3(-0.14, 0.22, 0.14), V3(-0.08, 0.36, 0.1)]), 6, 0.025, 4, false);
  g.shSkin = _bakePart(new THREE.SphereGeometry(0.30, 7, 5), 0, 0, 0, 1.15, 0.95, 1.1);
  g.shDark = _bakePart(new THREE.SphereGeometry(0.20, 6, 4), -0.1, 0.12, -0.05);
  g.shMuscle = _bakePart(new THREE.SphereGeometry(0.15, 6, 4), 0.08, -0.05, 0.1);
  var shB = [];
  [[-0.18, 0.22, 0, 0.34], [0, 0.3, -0.08, 0.42], [0.16, 0.2, 0.05, 0.3], [-0.05, 0.26, 0.16, 0.26], [0.1, 0.28, -0.18, 0.28]].forEach(function(s){
    shB.push(_bakePart(new THREE.ConeGeometry(0.06, s[3], 4), s[0], s[1], s[2], 1, 1, 1, s[2] * 1.2, 0, s[0] * -1.2));
  });
  g.shBone = _mergeParts(shB);
  g.shVein = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.2, 0, 0.18), V3(0, 0.14, 0.24), V3(0.18, 0.02, 0.16)]), 6, 0.03, 4, false);
  g.crack = _bakePart(new THREE.PlaneGeometry(3.0, 3.0), 0, 0.03, 0, 1, 1, 1, -Math.PI / 2);
  _brutGeos = g;
  return { m: _brutMats, g: _brutGeos };
}
function makeBrutalMesh(){
  var a = getBrutalAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); grp.add(inner); grp.userData.inner = inner;
  var veinMat = new THREE.MeshStandardMaterial({ color: 0x69b81e, roughness: .3, emissive: 0x46b814, emissiveIntensity: .9 });
  var HIP = 1.25;
  function leg(side, idx){
    var lg = new THREE.Group(); lg.position.set(0.26 * side, HIP, 0); inner.add(lg);
    lg.add(new THREE.Mesh(g.legSkin[idx], m.skin));
    lg.add(new THREE.Mesh(g.legDark[idx], m.dark));
    lg.add(new THREE.Mesh(g.legClaw[idx], m.claw));
    return lg;
  }
  var legL = leg(-1, 0), legR = leg(1, 1);
  var upper = new THREE.Group(); upper.position.y = HIP; inner.add(upper);
  upper.add(new THREE.Mesh(g.upDark, m.dark));
  var brChest = new THREE.Mesh(g.upSkin, m.skin); brChest.castShadow = true; upper.add(brChest);
  upper.add(new THREE.Mesh(g.upMuscle, m.muscle));
  upper.add(new THREE.Mesh(g.upBone, m.bone));
  var veinGroup = new THREE.Group(); upper.add(veinGroup);
  veinGroup.add(new THREE.Mesh(g.upVein, veinMat));
  var headG = new THREE.Group(); headG.position.set(0, 1.03, 0.02); upper.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdMuscle, m.muscle));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  headG.add(new THREE.Mesh(g.hdVein, veinMat));
  var shG = new THREE.Group(); shG.position.set(-0.58, 0.77, 0); upper.add(shG);
  shG.add(new THREE.Mesh(g.shSkin, m.skin));
  shG.add(new THREE.Mesh(g.shDark, m.dark));
  shG.add(new THREE.Mesh(g.shMuscle, m.muscle));
  shG.add(new THREE.Mesh(g.shBone, m.bone));
  shG.add(new THREE.Mesh(g.shVein, veinMat));
  function arm(side, idx){
    var ag = new THREE.Group(); ag.position.set(0.54 * side, 0.73, 0); upper.add(ag);
    ag.add(new THREE.Mesh(g.armSkin[idx], m.skin));
    ag.add(new THREE.Mesh(g.armDark[idx], m.dark));
    ag.add(new THREE.Mesh(g.armBone[idx], m.bone));
    ag.add(new THREE.Mesh(g.armClaw[idx], m.claw));
    ag.add(new THREE.Mesh(g.armVein[idx], veinMat));
    return ag;
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  var crackMat = new THREE.MeshBasicMaterial({ map: makeCrackTexture(), transparent: true, opacity: .35, depthWrite: false });
  var crack = new THREE.Mesh(g.crack, crackMat); crack.renderOrder = 2; grp.add(crack);
  grp.userData.parts = { armL: armL, armR: armR, legL: legL, legR: legR, head: headG, torso: upper };
  grp.userData.upper = upper; grp.userData.hipY = HIP;
  grp.userData.veinMat = veinMat; grp.userData.veinGroup = veinGroup; grp.userData.crackMat = crackMat;
  return grp;
}
/* ============================================================
   STRIDER — merged static per-bone geometry + shared base materials
   ============================================================ */
var striderSkinTex = null;
function getStriderSkinTexture(){
  if (striderSkinTex) return striderSkinTex;
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.fillStyle = '#e9e9e2'; g.fillRect(0, 0, 256, 256);
  var i, x, y, r, gr, tone;
  for (i = 0; i < 420; i++){ /* pale mottling */
    x = Math.random()*256; y = Math.random()*256; r = 3 + Math.random()*20;
    tone = 165 + Math.floor(Math.random()*70);
    gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(' + tone + ',' + tone + ',' + (tone-8) + ',0.35)');
    gr.addColorStop(1, 'rgba(' + tone + ',' + tone + ',' + (tone-8) + ',0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (i = 0; i < 70; i++){ /* dark bruised patches */
    x = Math.random()*256; y = Math.random()*256; r = 4 + Math.random()*16;
    gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(88,74,64,0.4)'); gr.addColorStop(1, 'rgba(88,74,64,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(70,58,50,0.55)'; g.lineWidth = 1; /* cracks */
  for (i = 0; i < 46; i++){
    x = Math.random()*256; y = Math.random()*256;
    g.beginPath(); g.moveTo(x, y);
    var seg = 2 + Math.floor(Math.random()*3);
    for (var s2 = 0; s2 < seg; s2++){ x += (Math.random()-0.5)*22; y += (Math.random()-0.5)*22; g.lineTo(x, y); }
    g.stroke();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  if ('colorSpace' in t && THREE.SRGBColorSpace !== undefined) t.colorSpace = THREE.SRGBColorSpace;
  striderSkinTex = t;
  return t;
}
var _stridMats = null, _stridGeos = null;
function getStriderAssets(){
  if (_stridMats && _stridGeos) return { m: _stridMats, g: _stridGeos };
  var tex = getStriderSkinTexture();
  _stridMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0x86917c, roughness: .62, map: tex }),
    dark: new THREE.MeshStandardMaterial({ color: 0x59634e, roughness: .8, map: tex }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d2bd, roughness: .55 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x74302a, roughness: .5 }),
    vein: new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: .4, emissive: 0x39e75f, emissiveIntensity: 1.35 }),
    claw: new THREE.MeshStandardMaterial({ color: 0xe8e2cf, roughness: .4 }),
    eye: new THREE.MeshBasicMaterial({ color: 0x39e75f })
  };
  var g = { shSkin: [], shBone: [], elSkin: [], elBone: [], elMuscle: [], elVein: [], wrClaw: [], hipVein: [], kneeVein: [] };
  g.pelvis = _bakePart(new THREE.SphereGeometry(0.155, 7, 5), 0, 0, 0, 1.15, 0.8, 0.92);
  g.tBelly = _bakePart(new THREE.CapsuleGeometry(0.115, 0.16, 2, 5), 0, 0.08, 0);
  g.tChest = _bakePart(new THREE.CapsuleGeometry(0.15, 0.3, 2, 6), 0, 0.32, 0, 1.14, 1, 0.84);
  var tB = [];
  for (var ri2 = 0; ri2 < 4; ri2++){
    var rg = new THREE.TorusGeometry(0.16 - ri2 * 0.012, 0.013, 4, 8, Math.PI * 1.25);
    rg.scale(1, 1, 0.72);
    rg.rotateZ(Math.PI * 0.5 + 0.35); rg.rotateY(Math.PI * 0.88); rg.rotateX(0.25);
    rg.translate(0, 0.44 - ri2 * 0.075, 0.012);
    tB.push(rg);
  }
  for (var spi = 0; spi < 4; spi++) tB.push(_bakePart(new THREE.ConeGeometry(0.02, 0.09, 4), 0, 0.16 + spi * 0.11, -0.14, 1, 1, 1, -0.7));
  g.tBone = _mergeParts(tB);
  g.tMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.055, 5, 4), 0.085, 0.27, 0.1, 1.1, 1.3, 0.45),
    _bakePart(new THREE.SphereGeometry(0.04, 5, 4), -0.07, 0.13, 0.098, 1.2, 0.9, 0.4),
    _bakePart(new THREE.BoxGeometry(0.028, 0.085, 0.01), -0.115, 0.21, 0.1, 1, 1, 1, 0.2, 0, -0.15),
    _bakePart(new THREE.BoxGeometry(0.028, 0.085, 0.01),  0.115, 0.21, 0.1, 1, 1, 1, 0.2, 0,  0.15)
  ]);
  g.tVein = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.008, 0.13, 2, 4), -0.055, 0.38, 0.122, 1, 1, 1, 0.15, 0, 0.5),
    _bakePart(new THREE.CapsuleGeometry(0.008, 0.15, 2, 4),  0.06,  0.34, 0.125, 1, 1, 1, -0.1, 0, -0.45),
    _bakePart(new THREE.CapsuleGeometry(0.007, 0.1,  2, 4),  0.005, 0.29, 0.126, 1, 1, 1, 0.05, 0, 0.12),
    _bakePart(new THREE.CapsuleGeometry(0.007, 0.1,  2, 4), -0.03,  0.1,  0.11,  1, 1, 1, 0.1,  0, -0.3)
  ]);
  g.sacGeo = new THREE.SphereGeometry(1, 6, 4);
  g.neckSkin = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.054, 0.1, 2, 5), 0, 0.03, 0),
    new THREE.SphereGeometry(0.062, 5, 4)
  ]);
  g.neckVein = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.006, 0.07, 2, 4),  0.042, 0.03, 0.038, 1, 1, 1, 0.2, 0, 0.3),
    _bakePart(new THREE.CapsuleGeometry(0.006, 0.07, 2, 4), -0.042, 0.03, 0.038, 1, 1, 1, 0.2, 0, -0.3)
  ]);
  g.hdSkin = _bakePart(new THREE.SphereGeometry(0.115, 8, 6), 0, 0, 0, 0.92, 1.08, 0.98);
  g.hdDark = _mergeParts([
    _bakePart(new THREE.BoxGeometry(0.132, 0.071, 0.121), 0, -0.071, 0.025),
    _bakePart(new THREE.BoxGeometry(0.058, 0.015, 0.023), -0.041, 0.048, 0.092, 1, 1, 1, 0, 0, 0.35),
    _bakePart(new THREE.BoxGeometry(0.058, 0.015, 0.023),  0.041, 0.048, 0.092, 1, 1, 1, 0, 0, -0.35)
  ]);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.02, 5, 4), -0.041, 0.014, 0.094),
    _bakePart(new THREE.SphereGeometry(0.02, 5, 4),  0.041, 0.014, 0.094)
  ]);
  var hB = [
    _bakePart(new THREE.ConeGeometry(0.016, 0.07, 4), -0.065, 0.085, -0.02, 1, 1, 1, 0, 0, 0.55),
    _bakePart(new THREE.ConeGeometry(0.016, 0.07, 4),  0.065, 0.085, -0.02, 1, 1, 1, 0, 0, -0.55)
  ];
  for (var ti = 0; ti < 4; ti++) hB.push(_bakePart(new THREE.BoxGeometry(0.02, 0.045, 0.012), -0.045 + ti * 0.03, -0.048, 0.083));
  g.hdBone = _mergeParts(hB);
  g.wrDark = _mergeParts([
    new THREE.SphereGeometry(0.052, 5, 4),
    _bakePart(new THREE.SphereGeometry(0.05, 5, 4), 0, -0.025, 0, 0.9, 1.15, 0.95)
  ]);
  var wc = [];
  for (var ci = 0; ci < 3; ci++) wc.push(_bakePart(new THREE.ConeGeometry(0.016, 0.11, 4), (ci - 1) * 0.032, -0.048, 0.03, 1, 1, 1, Math.PI * 0.62));
  g.wrClaw = _mergeParts(wc);
  g.hipDark = new THREE.SphereGeometry(0.083, 6, 4);
  g.hipSkin = _bakePart(new THREE.CapsuleGeometry(0.064, 0.383, 2, 5), 0, -0.23, 0);
  g.hipMuscle = _bakePart(new THREE.SphereGeometry(0.05, 5, 4), 0.01, -0.2, 0.062, 1, 1.5, 0.45);
  g.hipVein = _bakePart(new THREE.CapsuleGeometry(0.007, 0.2, 2, 4), -0.025, -0.22, 0.068, 1, 1, 1, 0, 0, 0.1);
  g.kneeSkin = _mergeParts([
    new THREE.SphereGeometry(0.07, 5, 4),
    _bakePart(new THREE.SphereGeometry(0.0635, 5, 4), 0, -0.129, -0.035, 0.85, 1.7, 0.85)
  ]);
  g.kneeDark = _bakePart(new THREE.CapsuleGeometry(0.047, 0.404, 2, 5), 0, -0.23, 0);
  g.kneeBone = _bakePart(new THREE.ConeGeometry(0.017, 0.075, 4), 0, 0, 0.05, 1, 1, 1, Math.PI / 2);
  g.kneeVein = _bakePart(new THREE.CapsuleGeometry(0.006, 0.18, 2, 4), 0.015, -0.2, 0.052, 1, 1, 1, 0, 0, -0.08);
  g.ankDark = _mergeParts([
    new THREE.SphereGeometry(0.045, 5, 4),
    _bakePart(new THREE.BoxGeometry(0.09, 0.05, 0.23), 0, -0.025, 0.046)
  ]);
  g.ankBone = _bakePart(new THREE.ConeGeometry(0.014, 0.065, 4), 0, -0.005, -0.045, 1, 1, 1, -Math.PI / 2);
  var ac = [];
  for (var cj = 0; cj < 3; cj++) ac.push(_bakePart(new THREE.ConeGeometry(0.0136, 0.094, 4), (cj - 1) * 0.032, -0.012, 0.156, 1, 1, 1, Math.PI * 0.62));
  g.ankClaw = _mergeParts(ac);
  [-1, 1].forEach(function(side, idx){
    g.shSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.068, 5, 4),
      _bakePart(new THREE.CapsuleGeometry(0.047, 0.264, 2, 5), 0, -0.16, 0)
    ]);
    g.shBone[idx] = _bakePart(new THREE.ConeGeometry(0.02, 0.09, 4), side * 0.02, 0.045, -0.01, 1, 1, 1, 0, 0, -side * 0.45);
    g.elSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.058, 5, 4),
      _bakePart(new THREE.CapsuleGeometry(0.04, 0.252, 2, 5), 0, -0.15, 0)
    ]);
    g.elBone[idx] = _bakePart(new THREE.ConeGeometry(0.016, 0.075, 4), 0, 0, -0.048, 1, 1, 1, -Math.PI / 2);
    g.elMuscle[idx] = _bakePart(new THREE.SphereGeometry(0.038, 5, 4), 0, -0.1, 0.032, 0.9, 1.5, 0.5);
    g.elVein[idx] = _bakePart(new THREE.CapsuleGeometry(0.006, 0.16, 2, 4), side * 0.008, -0.15, 0.042, 1, 1, 1, 0, 0, side * 0.15);
  });
  _stridGeos = g;
  return { m: _stridMats, g: _stridGeos };
}
function makeStriderMesh(){
  var a = getStriderAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); inner.scale.set(1.00, 1.00, 1.00) /* Aaron 2026-12-23: Runner human height */; grp.add(inner); grp.userData.inner = inner;
  var sacMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: .35, emissive: 0x39e75f, emissiveIntensity: 1.5 });
  var sacs = [];
  function sacBall(r, x, y, z, parent){
    var s = new THREE.Mesh(g.sacGeo, sacMat);
    s.position.set(x, y, z); s.scale.set(r, r, r);
    s.userData.baseScale = s.scale.clone(); parent.add(s); sacs.push(s); return s;
  }
  var HIPY = 0.99;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);
  hips.add(new THREE.Mesh(g.pelvis, m.dark));
  var torso = new THREE.Group(); torso.position.y = 0.05; hips.add(torso);
  torso.add(new THREE.Mesh(g.tBelly, m.dark));
  var chest = new THREE.Mesh(g.tChest, m.skin); chest.castShadow = true; torso.add(chest);
  torso.add(new THREE.Mesh(g.tBone, m.bone));
  torso.add(new THREE.Mesh(g.tMuscle, m.muscle));
  torso.add(new THREE.Mesh(g.tVein, m.vein));
  sacBall(0.05, -0.085, 0.47, -0.13, torso);
  sacBall(0.05, 0.085, 0.47, -0.13, torso);
  sacBall(0.05, 0, 0.35, -0.13, torso);
  sacBall(0.04, 0, 0.16, -0.112, torso);
  sacBall(0.033, -0.07, 0.23, -0.105, torso);
  sacBall(0.033, 0.07, 0.23, -0.105, torso);
  var neck = new THREE.Group(); neck.position.y = 0.55; torso.add(neck);
  neck.add(new THREE.Mesh(g.neckSkin, m.skin));
  neck.add(new THREE.Mesh(g.neckVein, m.vein));
  var headG = new THREE.Group(); headG.position.y = 0.15; neck.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  function arm(side, idx){
    var sh = new THREE.Group(); sh.position.set(0.2 * side, 0.47, 0); torso.add(sh);
    sh.add(new THREE.Mesh(g.shSkin[idx], m.skin));
    sh.add(new THREE.Mesh(g.shBone[idx], m.bone));
    sh.rotation.z = side * 0.12;
    var el = new THREE.Group(); el.position.y = -0.32; sh.add(el);
    el.add(new THREE.Mesh(g.elSkin[idx], m.skin));
    el.add(new THREE.Mesh(g.elBone[idx], m.bone));
    el.add(new THREE.Mesh(g.elMuscle[idx], m.muscle));
    el.add(new THREE.Mesh(g.elVein[idx], m.vein));
    var wrist = new THREE.Group(); wrist.position.y = -0.3; el.add(wrist);
    wrist.add(new THREE.Mesh(g.wrDark, m.dark));
    wrist.add(new THREE.Mesh(g.wrClaw, m.claw));
    return { sh: sh, el: el, wrist: wrist };
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  function leg(side){
    var hip = new THREE.Group(); hip.position.set(0.1 * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(g.hipDark, m.dark));
    hip.add(new THREE.Mesh(g.hipSkin, m.skin));
    hip.add(new THREE.Mesh(g.hipMuscle, m.muscle));
    hip.add(new THREE.Mesh(g.hipVein, m.vein));
    var knee = new THREE.Group(); knee.position.y = -0.46; hip.add(knee);
    knee.add(new THREE.Mesh(g.kneeSkin, m.skin));
    knee.add(new THREE.Mesh(g.kneeDark, m.dark));
    knee.add(new THREE.Mesh(g.kneeBone, m.bone));
    knee.add(new THREE.Mesh(g.kneeVein, m.vein));
    sacBall(0.036, 0, -0.18, -0.06, knee);
    var ankle = new THREE.Group(); ankle.position.y = -0.46; knee.add(ankle);
    ankle.add(new THREE.Mesh(g.ankDark, m.dark));
    ankle.add(new THREE.Mesh(g.ankBone, m.bone));
    ankle.add(new THREE.Mesh(g.ankClaw, m.claw));
    return { hip: hip, knee: knee, ankle: ankle };
  }
  var legL = leg(-1), legR = leg(1);
  torso.rotation.x = 0.08;
  grp.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  grp.userData.upper = torso; grp.userData.hipsG = hips; grp.userData.hipY = HIPY;
  grp.userData.baseTorsoX = 0.08;
  grp.userData.sub = { elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck };
  grp.userData.sacs = sacs; grp.userData.sacMat = sacMat; grp.userData.veinMat = m.vein;
  return grp;
}
/* ============================================================
   THE MUTATOR — 3D Character Builder (1.80m hooded figure,
   lofted anatomy, tattered patched coat, evenly webbed pulsing
   neon-green/blue veins, glowing green eyes, forward palm plasma)
   ============================================================ */
function mulberry32(seed){
  var a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function createLoftedGeometry(rings, radialSegments, capTop, capBottom, seed){
  if (radialSegments === undefined) radialSegments = 8;
  if (capTop === undefined) capTop = true;
  if (capBottom === undefined) capBottom = true;
  if (seed === undefined) seed = 17;
  var rng = mulberry32(seed);
  var ringCount = rings.length;
  var minY = Infinity, maxY = -Infinity, ri;
  for (ri = 0; ri < ringCount; ri++){
    if (rings[ri].y < minY) minY = rings[ri].y;
    if (rings[ri].y > maxY) maxY = rings[ri].y;
  }
  var ySpan = (maxY - minY) || 1;
  var stride = radialSegments + 1;
  var positions = [], uvs = [], indices = [];
  for (ri = 0; ri < ringCount; ri++){
    var ring = rings[ri];
    var ox = ring.ox || 0, oz = ring.oz || 0, jit = ring.jitter || 0;
    var jVals = [];
    for (var s = 0; s < radialSegments; s++) jVals.push((rng() - 0.5) * 2 * jit);
    var v = (ring.y - minY) / ySpan;
    for (var c = 0; c <= radialSegments; c++){
      var u = c / radialSegments;
      var theta = u * Math.PI * 2;
      var jf = 1 + jVals[c % radialSegments];
      var x = ox - Math.sin(theta) * ring.rx * jf;
      var z = oz - Math.cos(theta) * ring.rz * jf;
      positions.push(x, ring.y, z);
      uvs.push(u, v);
    }
  }
  for (ri = 0; ri < ringCount - 1; ri++){
    for (var c2 = 0; c2 < radialSegments; c2++){
      var a = ri * stride + c2;
      var b = (ri + 1) * stride + c2;
      var cIdx = (ri + 1) * stride + (c2 + 1);
      var d = ri * stride + (c2 + 1);
      indices.push(a, b, cIdx, a, cIdx, d);
    }
  }
  if (capTop && ringCount > 0){
    var topR = rings[0];
    var topCenterIdx = positions.length / 3;
    positions.push(topR.ox || 0, topR.y, topR.oz || 0);
    uvs.push(0.5, 1);
    for (var ct = 0; ct < radialSegments; ct++){
      indices.push(topCenterIdx, ct, ct + 1);
    }
  }
  if (capBottom && ringCount > 0){
    var botR = rings[ringCount - 1];
    var botStart = (ringCount - 1) * stride;
    var botCenterIdx = positions.length / 3;
    positions.push(botR.ox || 0, botR.y, botR.oz || 0);
    uvs.push(0.5, 0);
    for (var cb = 0; cb < radialSegments; cb++){
      indices.push(botCenterIdx, botStart + cb + 1, botStart + cb);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTatteredCoatSkirtGeometry(){
  var rng = mulberry32(409);
  var radialSegments = 16;
  var rings = [
    { y: 0.06,  rx: 0.165, rz: 0.175, fold: 0.004, tatter: 0 },
    { y: -0.04, rx: 0.195, rz: 0.205, fold: 0.008, tatter: 0 },
    { y: -0.18, rx: 0.225, rz: 0.235, fold: 0.014, tatter: 0 },
    { y: -0.34, rx: 0.255, rz: 0.265, fold: 0.020, tatter: 0.015 },
    { y: -0.50, rx: 0.285, rz: 0.295, fold: 0.026, tatter: 0.085 }
  ];
  var positions = [], uvs = [], indices = [];
  var minY = -0.56, maxY = 0.06, ySpan = maxY - minY;
  var arcHalf = Math.PI * 0.80;
  var stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var wave = Math.sin(ci * 2.35 + ri * 0.6) * r.fold;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.35) * r.tatter * (0.65 + rng() * 0.7)) : 0;
      var x = Math.sin(theta) * (r.rx + wave);
      var z = -Math.cos(theta) * (r.rz + wave);
      var y = r.y + jag;
      positions.push(x, y, z);
      uvs.push(u, Math.max(0, Math.min(1, (y - minY) / ySpan)));
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2;
      var b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1;
      var d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createCoatLiningGeometry(){
  var radialSegments = 14;
  var rings = [
    { y: 0.05,  rx: 0.155, rz: 0.165 },
    { y: -0.14, rx: 0.202, rz: 0.212 },
    { y: -0.34, rx: 0.236, rz: 0.246 },
    { y: -0.45, rx: 0.258, rz: 0.268 }
  ];
  var positions = [], uvs = [], indices = [];
  var arcHalf = Math.PI * 0.78, stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var jag = (ri === rings.length - 1) ? ((ci % 2 === 0 ? -0.04 : 0.01)) : 0;
      positions.push(Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTatteredSleeveGeometry(){
  var rng = mulberry32(733);
  var radialSegments = 10;
  var rings = [
    { y: 0.04,  rx: 0.072, rz: 0.072, tatter: 0 },
    { y: -0.08, rx: 0.076, rz: 0.076, tatter: 0 },
    { y: -0.20, rx: 0.084, rz: 0.084, tatter: 0.015 },
    { y: -0.27, rx: 0.095, rz: 0.095, tatter: 0.048 }
  ];
  var positions = [], uvs = [], indices = [];
  var stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = u * Math.PI * 2;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.3) * r.tatter * (0.6 + rng() * 0.7)) : 0;
      positions.push(-Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, b, c, a, c, d);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTornShoulderGeometry(){
  var rng = mulberry32(911);
  var radialSegments = 14;
  var rings = [
    { y: 0.59, rx: 0.115, rz: 0.115, tatter: 0 },
    { y: 0.53, rx: 0.215, rz: 0.195, tatter: 0 },
    { y: 0.45, rx: 0.245, rz: 0.215, tatter: 0.015 },
    { y: 0.37, rx: 0.235, rz: 0.210, tatter: 0.065 }
  ];
  var positions = [], uvs = [], indices = [];
  var arcHalf = Math.PI * 0.86, stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.25) * r.tatter * (0.65 + rng() * 0.65)) : 0;
      positions.push(Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function drawVeinBranch(opts){
  var ctx = opts.ctx;
  var x = opts.x, y = opts.y, angle = opts.angle;
  var length = opts.length, width = opts.width;
  var color = opts.color;
  var glowColor = opts.glowColor || '#1f7a39';
  var glow = opts.glow !== undefined ? opts.glow : 0.18;
  var alpha = opts.alpha !== undefined ? opts.alpha : 0.9;
  var spread = opts.spread !== undefined ? opts.spread : 0.48;
  var stepLen = opts.stepLen !== undefined ? opts.stepLen : 10;
  var branchProb = opts.branchProb !== undefined ? opts.branchProb : 0.34;
  var rng = opts.rng;
  var wrapW = opts.wrapWidth || ctx.canvas.width;
  var steps = Math.max(2, Math.floor(length / stepLen));
  var curX = x, curY = y, curAng = angle;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (var i = 0; i < steps; i++){
    var t = i / steps;
    var w = Math.max(0.65, width * (1 - t * 0.55));
    curAng += (rng() - 0.5) * spread;
    var nx = curX + Math.cos(curAng) * stepLen;
    var ny = curY + Math.sin(curAng) * stepLen;
    var offsets = [0];
    if (curX < 28 || nx < 28) offsets.push(wrapW);
    if (curX > wrapW - 28 || nx > wrapW - 28) offsets.push(-wrapW);
    for (var oi = 0; oi < offsets.length; oi++){
      var ox = offsets[oi];
      if (glow > 0){
        ctx.save();
        ctx.globalAlpha = alpha * glow;
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = w * 2.5;
        ctx.beginPath(); ctx.moveTo(curX + ox, curY); ctx.lineTo(nx + ox, ny); ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(curX + ox, curY); ctx.lineTo(nx + ox, ny); ctx.stroke();
      ctx.restore();
    }
    if (i > 0 && i < steps - 1 && width > 0.85 && rng() < branchProb){
      var dirSign = rng() < 0.5 ? 1 : -1;
      drawVeinBranch({
        ctx: ctx, x: nx, y: ny, angle: curAng + dirSign * (0.35 + rng() * 0.48),
        length: length * 0.58, width: w * 0.68,
        color: color, glowColor: glowColor, glow: glow, alpha: alpha * 0.9,
        spread: spread, stepLen: stepLen, branchProb: branchProb * 0.72,
        rng: rng, wrapWidth: wrapW
      });
    }
    curX = nx; curY = ny;
    if (curX < 0) curX += wrapW;
    if (curX >= wrapW) curX -= wrapW;
  }
}

function createMutatorTextures(maxAnisotropy){
  var aniso = Math.max(1, Math.min(8, maxAnisotropy || 1));
  var SIZE = 256;
  var allTextures = [];
  function prepTex(canvas, repeatWrap){
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeatWrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = aniso;
    if ('colorSpace' in tex && THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    allTextures.push(tex);
    return tex;
  }
  function makeSkinPair(seed, primaryCol, primaryGlow, secondaryCol, secondaryGlow, secondaryChance, tipBlue){
    var rng = mulberry32(seed);
    var colCan = document.createElement('canvas'); colCan.width = colCan.height = SIZE;
    var cCtx = colCan.getContext('2d');
    var emCan = document.createElement('canvas'); emCan.width = emCan.height = SIZE;
    var eCtx = emCan.getContext('2d');

    cCtx.fillStyle = '#28362a';
    cCtx.fillRect(0, 0, SIZE, SIZE);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, SIZE, SIZE);

    // Organic dark grey-green skin mottling (wrapped horizontally)
    for (var mi = 0; mi < 110; mi++){
      var mx = rng() * SIZE, my = rng() * SIZE, mr = 6 + rng() * 18;
      var dark = rng() < 0.55;
      var grad = cCtx.createRadialGradient(mx, my, 0, mx, my, mr);
      grad.addColorStop(0, dark ? 'rgba(22,32,24,0.34)' : 'rgba(62,84,64,0.24)');
      grad.addColorStop(1, 'rgba(32,46,35,0)');
      cCtx.fillStyle = grad;
      cCtx.beginPath(); cCtx.arc(mx, my, mr, 0, Math.PI * 2); cCtx.fill();
      if (mx < mr){
        cCtx.beginPath(); cCtx.arc(mx + SIZE, my, mr, 0, Math.PI * 2); cCtx.fill();
      } else if (mx > SIZE - mr){
        cCtx.beginPath(); cCtx.arc(mx - SIZE, my, mr, 0, Math.PI * 2); cCtx.fill();
      }
    }

    // Evenly spaced grid of thin branching veins covering front, back, sides, top, bottom
    var cols = 5, rows = 5;
    var cw = SIZE / cols, ch = SIZE / rows;
    for (var gy = 0; gy < rows; gy++){
      for (var gx = 0; gx < cols; gx++){
        var ox = (gx + 0.18 + rng() * 0.64) * cw;
        var oy = (gy + 0.18 + rng() * 0.64) * ch;
        var rays = 2 + (rng() < 0.35 ? 1 : 0);
        for (var ri = 0; ri < rays; ri++){
          var useSec = rng() < secondaryChance;
          var vCol = useSec ? secondaryCol : primaryCol;
          var gCol = useSec ? secondaryGlow : primaryGlow;
          var ang = (ri / rays) * Math.PI * 2 + (rng() - 0.5) * 1.1;
          var len = 34 + rng() * 24;
          var w = 1.45 + rng() * 0.7;
          drawVeinBranch({
            ctx: cCtx, x: ox, y: oy, angle: ang, length: len, width: w,
            color: vCol, glowColor: gCol, glow: 0.18, alpha: 0.72,
            spread: 0.48, stepLen: 10, branchProb: 0.34, rng: rng, wrapWidth: SIZE
          });
          drawVeinBranch({
            ctx: eCtx, x: ox, y: oy, angle: ang, length: len, width: w * 0.95,
            color: vCol, glowColor: gCol, glow: 0.24, alpha: 0.92,
            spread: 0.48, stepLen: 10, branchProb: 0.34, rng: rng, wrapWidth: SIZE
          });
        }
      }
    }

    if (tipBlue){
      var tGradC = cCtx.createLinearGradient(0, SIZE * 0.65, 0, SIZE);
      tGradC.addColorStop(0, 'rgba(0,180,255,0)');
      tGradC.addColorStop(1, 'rgba(18,210,255,0.68)');
      cCtx.fillStyle = tGradC;
      cCtx.fillRect(0, SIZE * 0.65, SIZE, SIZE * 0.35);

      var tGradE = eCtx.createLinearGradient(0, SIZE * 0.68, 0, SIZE);
      tGradE.addColorStop(0, 'rgba(0,210,255,0)');
      tGradE.addColorStop(1, 'rgba(0,220,255,0.85)');
      eCtx.fillStyle = tGradE;
      eCtx.fillRect(0, SIZE * 0.68, SIZE, SIZE * 0.32);
    }

    return {
      map: prepTex(colCan, true),
      emissive: prepTex(emCan, true)
    };
  }

  var torsoPair = makeSkinPair(101, '#2aff66', '#1f7a39', '#14d8ff', '#0b5c7a', 0.22, false);
  var armPair   = makeSkinPair(202, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.30, false);
  var handPair  = makeSkinPair(303, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.32, true);
  var legPair   = makeSkinPair(404, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.30, false);
  var footPair  = makeSkinPair(505, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.32, true);

  // Coat map
  var coatCan = document.createElement('canvas'); coatCan.width = coatCan.height = SIZE;
  var cg = coatCan.getContext('2d');
  var cRng = mulberry32(606);
  cg.fillStyle = '#25272e'; cg.fillRect(0, 0, SIZE, SIZE);
  for (var wi = 0; wi < 120; wi++){
    cg.fillStyle = cRng() < 0.5 ? 'rgba(18,20,24,0.35)' : 'rgba(64,68,78,0.22)';
    cg.fillRect(cRng() * SIZE, cRng() * SIZE, 8 + cRng() * 28, 2 + cRng() * 6);
  }
  cg.strokeStyle = 'rgba(72,76,86,0.25)'; cg.lineWidth = 1;
  for (var li = 0; li < SIZE; li += 8){
    cg.beginPath(); cg.moveTo(0, li); cg.lineTo(SIZE, li); cg.stroke();
  }
  var fGrad = cg.createLinearGradient(0, SIZE * 0.72, 0, SIZE);
  fGrad.addColorStop(0, 'rgba(14,15,18,0)');
  fGrad.addColorStop(1, 'rgba(12,13,16,0.68)');
  cg.fillStyle = fGrad; cg.fillRect(0, SIZE * 0.72, SIZE, SIZE * 0.28);
  var coatMap = prepTex(coatCan, true);

  // Patch map
  var patCan = document.createElement('canvas'); patCan.width = patCan.height = 128;
  var pg = patCan.getContext('2d');
  pg.fillStyle = '#363a44'; pg.fillRect(0, 0, 128, 128);
  pg.strokeStyle = '#6f7785'; pg.lineWidth = 3; pg.setLineDash([7, 5]);
  pg.strokeRect(8, 8, 112, 112);
  var patchMap = prepTex(patCan, false);

  // Contact shadow map
  var shCan = document.createElement('canvas'); shCan.width = shCan.height = 128;
  var sg = shCan.getContext('2d');
  var sGrad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.55)');
  sGrad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = sGrad; sg.fillRect(0, 0, 128, 128);
  var contactShadowMap = prepTex(shCan, false);

  // Plasma glow map
  var plCan = document.createElement('canvas'); plCan.width = plCan.height = 128;
  var plg = plCan.getContext('2d');
  var pGrad = plg.createRadialGradient(64, 64, 2, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255,255,255,1)');
  pGrad.addColorStop(0.24, 'rgba(110,255,235,0.92)');
  pGrad.addColorStop(0.55, 'rgba(42,255,102,0.45)');
  pGrad.addColorStop(1, 'rgba(0,217,255,0)');
  plg.fillStyle = pGrad; plg.fillRect(0, 0, 128, 128);
  var plasmaGlowMap = prepTex(plCan, false);

  return {
    torsoMap: torsoPair.map, torsoEmissive: torsoPair.emissive,
    armMap: armPair.map, armEmissive: armPair.emissive,
    handMap: handPair.map, handEmissive: handPair.emissive,
    legMap: legPair.map, legEmissive: legPair.emissive,
    footMap: footPair.map, footEmissive: footPair.emissive,
    coatMap: coatMap, patchMap: patchMap,
    contactShadowMap: contactShadowMap, plasmaGlowMap: plasmaGlowMap,
    dispose: function(){
      for (var i = 0; i < allTextures.length; i++) allTextures[i].dispose();
    }
  };
}
var _mutatorTextures = null;
function getMutatorTextures(){
  if (_mutatorTextures) return _mutatorTextures;
  var maxAniso = (renderer && renderer.capabilities) ? renderer.capabilities.getMaxAnisotropy() : 1;
  _mutatorTextures = createMutatorTextures(maxAniso);
  return _mutatorTextures;
}

function createPlasmaEmitter(glowMap){
  var TENDRIL_COUNT = 6, TENDRIL_SEGMENTS = 10, ARC_COUNT = 6, ARC_SEGMENTS = 5, PARTICLE_COUNT = 36;
  var group = new THREE.Group();
  group.visible = false;
  var disposablesGeo = [], disposablesMat = [];

  var coreMat = new THREE.SpriteMaterial({
    map: glowMap, color: 0x00d9ff, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  disposablesMat.push(coreMat);
  var coreSprite = new THREE.Sprite(coreMat);
  coreSprite.scale.set(0.11, 0.11, 1);
  group.add(coreSprite);

  var haloMat = new THREE.SpriteMaterial({
    map: glowMap, color: 0x2aff66, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  disposablesMat.push(haloMat);
  var haloSprite = new THREE.Sprite(haloMat);
  haloSprite.scale.set(0.24, 0.24, 1);
  group.add(haloSprite);

  var tendrils = [];
  for (var ti = 0; ti < TENDRIL_COUNT; ti++){
    var tPos = new Float32Array(TENDRIL_SEGMENTS * 3);
    var tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    var tMat = new THREE.LineBasicMaterial({
      color: ti % 2 === 0 ? 0x2aff66 : 0x00d9ff,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    disposablesGeo.push(tGeo); disposablesMat.push(tMat);
    var tLine = new THREE.Line(tGeo, tMat);
    tLine.frustumCulled = false;
    group.add(tLine);
    tendrils.push({
      line: tLine, geo: tGeo, mat: tMat, arr: tPos,
      phase: (ti / TENDRIL_COUNT) * Math.PI * 2,
      freq: 2.2 + (ti % 3) * 0.7,
      radius: 0.045 + (ti % 4) * 0.022
    });
  }

  var arcs = [];
  for (var ai = 0; ai < ARC_COUNT; ai++){
    var aPos = new Float32Array(ARC_SEGMENTS * 3);
    var aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    var aMat = new THREE.LineBasicMaterial({
      color: ai % 2 === 0 ? 0x55ffff : 0x4dff88,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    disposablesGeo.push(aGeo); disposablesMat.push(aMat);
    var aLine = new THREE.Line(aGeo, aMat);
    aLine.frustumCulled = false;
    group.add(aLine);
    arcs.push({ line: aLine, geo: aGeo, mat: aMat, arr: aPos, timer: ai * 0.017 });
  }

  var pPos = new Float32Array(PARTICLE_COUNT * 3);
  var pCol = new Float32Array(PARTICLE_COUNT * 3);
  var pMeta = [];
  var pRng = mulberry32(1979);
  for (var pi = 0; pi < PARTICLE_COUNT; pi++){
    var isGreen = pi % 2 === 0;
    pCol[pi * 3]     = isGreen ? 0.17 : 0.0;
    pCol[pi * 3 + 1] = isGreen ? 1.0  : 0.85;
    pCol[pi * 3 + 2] = isGreen ? 0.42 : 1.0;
    pMeta.push({
      life: pRng(),
      speed: 1.1 + pRng() * 1.4,
      vx: (pRng() - 0.5) * 0.22,
      vy: (pRng() - 0.5) * 0.18
    });
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  var pMat = new THREE.PointsMaterial({
    map: glowMap, size: 0.095, vertexColors: true,
    transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  disposablesGeo.push(pGeo); disposablesMat.push(pMat);
  var points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  group.add(points);

  var arcSeed = 881;
  function update(time, dt, intensity){
    var safeDt = Math.min(0.05, Math.max(0.0001, dt || 0.016));
    var inten = Math.max(0, Math.min(1.5, intensity || 0));
    if (inten <= 0.015){
      group.visible = false;
      coreMat.opacity = 0;
      haloMat.opacity = 0;
      return;
    }
    group.visible = true;
    var lightPulse = inten * (1.35 + 0.35 * Math.sin(time * 16));
    coreMat.opacity = Math.min(1, 0.72 * lightPulse);
    var cs = 0.11 * (0.85 + 0.35 * lightPulse);
    coreSprite.scale.set(cs, cs, 1);
    haloMat.opacity = Math.min(0.75, 0.42 * lightPulse);
    var hs = 0.26 * (0.9 + 0.32 * lightPulse);
    haloSprite.scale.set(hs, hs, 1);

    // Streaming forward (+Z) tendrils
    var reach = 0.65 + 0.65 * inten;
    for (var ti2 = 0; ti2 < tendrils.length; ti2++){
      var td = tendrils[ti2];
      td.mat.opacity = Math.min(0.95, 0.68 * inten);
      var arr = td.arr;
      for (var s = 0; s < TENDRIL_SEGMENTS; s++){
        var frac = s / (TENDRIL_SEGMENTS - 1);
        var z = frac * reach;
        var taper = Math.sin(frac * Math.PI * 0.85);
        var ang = td.phase + frac * 5.2 - time * 11.5 * (td.freq * 0.45);
        var rad = td.radius * taper * (0.75 + 0.45 * inten);
        arr[s * 3]     = Math.cos(ang) * rad;
        arr[s * 3 + 1] = Math.sin(ang) * rad * 0.75;
        arr[s * 3 + 2] = z;
      }
      td.geo.attributes.position.needsUpdate = true;
    }

    // Crackling forward (+Z) plasma arcs
    for (var ai2 = 0; ai2 < arcs.length; ai2++){
      var ac = arcs[ai2];
      ac.timer -= safeDt;
      ac.mat.opacity = Math.min(1, 0.78 * inten);
      if (ac.timer <= 0){
        ac.timer = 0.035 + (ai2 % 3) * 0.014;
        arcSeed = (arcSeed * 1664525 + 1013904223) >>> 0;
        var r2 = mulberry32(arcSeed + ai2 * 31);
        var aReach = 0.48 + 0.56 * inten;
        var baseAng = r2() * Math.PI * 2;
        var aArr = ac.arr;
        for (var as = 0; as < ARC_SEGMENTS; as++){
          var af = as / (ARC_SEGMENTS - 1);
          var jit = Math.sin(af * Math.PI) * 0.095;
          aArr[as * 3]     = Math.cos(baseAng) * 0.05 * af + (r2() - 0.5) * jit;
          aArr[as * 3 + 1] = Math.sin(baseAng) * 0.05 * af + (r2() - 0.5) * jit;
          aArr[as * 3 + 2] = af * aReach;
        }
        ac.geo.attributes.position.needsUpdate = true;
      }
    }

    // Sparks streaming horizontally forward (+Z) out of the open palm
    pMat.opacity = Math.min(1, 0.88 * inten);
    for (var pi2 = 0; pi2 < PARTICLE_COUNT; pi2++){
      var pm = pMeta[pi2];
      pm.life = (pm.life + safeDt * pm.speed) % 1;
      var life = pm.life;
      var distF = life * 0.92 * (0.6 + 0.4 * inten);
      pPos[pi2 * 3]     = pm.vx * life;
      pPos[pi2 * 3 + 1] = pm.vy * life;
      pPos[pi2 * 3 + 2] = distF;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  function dispose(){
    for (var i = 0; i < disposablesGeo.length; i++) disposablesGeo[i].dispose();
    for (var j = 0; j < disposablesMat.length; j++) disposablesMat[j].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}

var _stdZombieHeight = null;
function getStandardZombieHeight(){
  if (_stdZombieHeight !== null) return _stdZombieHeight;
  var stdMesh = makeStandardZombieMesh();
  stdMesh.updateMatrixWorld(true);
  var box = new THREE.Box3().setFromObject(stdMesh);
  _stdZombieHeight = box.max.y - box.min.y;
  return _stdZombieHeight;
}

function buildMutator(textures){
  var group = new THREE.Group();
  var inner = new THREE.Group();
  group.add(inner);
  group.userData.inner = inner;

  var localGeos = [], localMats = [];
  function trackGeo(g){ localGeos.push(g); return g; }
  function trackMat(m){ localMats.push(m); return m; }

  var torsoSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.torsoMap, emissiveMap: textures.torsoEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var skinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.armMap, emissiveMap: textures.armEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var legSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.legMap, emissiveMap: textures.legEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var handSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.handMap, emissiveMap: textures.handEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var footSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.footMap, emissiveMap: textures.footEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var skinMat2 = trackMat(new THREE.MeshStandardMaterial({
    map: textures.torsoMap, emissiveMap: textures.torsoEmissive,
    emissive: 0x1e6f42, emissiveIntensity: 0.6,
    roughness: 0.96, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var coatMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.coatMap, color: 0xffffff, emissive: 0x3b3b42, emissiveIntensity: 0.08,
    roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide, envMapIntensity: 0.34
  }));
  var liningMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x15161a, roughness: 0.9, metalness: 0.04, side: THREE.DoubleSide
  }));
  var patchMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.patchMap, color: 0xffffff, roughness: 0.85, metalness: 0.05
  }));
  var eyeGlowMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x003a1f, emissive: 0x33ff66, emissiveIntensity: 2.2, roughness: 0.3, metalness: 0.0
  }));
  var pupilGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xb8ffcf }));
  var shadowFaceMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x080c09, roughness: 0.98, metalness: 0.0
  }));
  var mouthMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x050806, roughness: 0.95
  }));
  var teethMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x9aa896, roughness: 0.7
  }));
  var fingerTipMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x14a8e8, emissive: 0x00d9ff, emissiveIntensity: 1.15, roughness: 0.72, flatShading: true
  }));
  var toeTipMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x14d25e, emissive: 0x00ff44, emissiveIntensity: 1.15, roughness: 0.75, flatShading: true
  }));

  var HIPY = 0.88;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);

  // Single pelvis under torso bridging hips & legs
  var pelvisGeo = trackGeo(createLoftedGeometry([
    { y:  0.055, rx: 0.135, rz: 0.145 },
    { y:  0.000, rx: 0.155, rz: 0.140 },
    { y: -0.065, rx: 0.125, rz: 0.115 },
    { y: -0.105, rx: 0.075, rz: 0.078 }
  ], 10, true, true, 23));
  var pelvisMesh = new THREE.Mesh(pelvisGeo, skinMat2);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Connected legs (hip -> thigh -> knee -> shin -> ankle -> foot + blue/green toes)
  var hipBallGeo = trackGeo(new THREE.SphereGeometry(0.074, 7, 5));
  var thighGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.074, rz: 0.076 },
    { y: -0.18, rx: 0.068, rz: 0.070, jitter: 0.04 },
    { y: -0.41, rx: 0.055, rz: 0.058 }
  ], 8, true, true, 31));
  var kneeBallGeo = trackGeo(new THREE.SphereGeometry(0.058, 7, 5));
  var shinGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.058, rz: 0.060 },
    { y: -0.16, rx: 0.054, rz: 0.058, jitter: 0.04 },
    { y: -0.39, rx: 0.042, rz: 0.045 }
  ], 8, true, true, 37));
  var ankleBallGeo = trackGeo(new THREE.SphereGeometry(0.044, 6, 4));
  var footGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.056, 0.21));
  var toeGeo = trackGeo(new THREE.ConeGeometry(0.016, 0.052, 5));

  function makeLeg(side){
    var hip = new THREE.Group(); hip.position.set(0.102 * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(hipBallGeo, legSkinMat));
    var thigh = new THREE.Mesh(thighGeo, legSkinMat); thigh.castShadow = true; hip.add(thigh);
    var knee = new THREE.Group(); knee.position.set(0, -0.41, 0); hip.add(knee);
    knee.add(new THREE.Mesh(kneeBallGeo, legSkinMat));
    var shin = new THREE.Mesh(shinGeo, legSkinMat); shin.castShadow = true; knee.add(shin);
    var ankle = new THREE.Group(); ankle.position.set(0, -0.39, 0); knee.add(ankle);
    ankle.add(new THREE.Mesh(ankleBallGeo, footSkinMat));
    var foot = new THREE.Mesh(footGeo, footSkinMat);
    foot.position.set(0, -0.032, 0.045); ankle.add(foot);
    for (var ti = 0; ti < 3; ti++){
      var toe = new THREE.Mesh(toeGeo, toeTipMat);
      toe.rotation.x = Math.PI / 2;
      toe.position.set((ti - 1) * 0.026, -0.036, 0.165);
      ankle.add(toe);
    }
    return { hip: hip, knee: knee, ankle: ankle };
  }
  var legL = makeLeg(-1), legR = makeLeg(1);

  // Torso (exact verbatim loft rings)
  var torso = new THREE.Group(); torso.position.set(0, 0.03, 0); hips.add(torso);
  var torsoGeo = trackGeo(createLoftedGeometry([
    { y:  0.61,  rx: 0.06,  rz: 0.085 },
    { y:  0.57,  rx: 0.13,  rz: 0.16 },
    { y:  0.48,  rx: 0.175, rz: 0.19 },
    { y:  0.36,  rx: 0.185, rz: 0.21 },
    { y:  0.24,  rx: 0.185, rz: 0.205 },
    { y:  0.09,  rx: 0.17,  rz: 0.185 },
    { y:  0.0,   rx: 0.14,  rz: 0.15 },
    { y: -0.075, rx: 0.095, rz: 0.105 }
  ], 10, true, true, 41));
  var chestMesh = new THREE.Mesh(torsoGeo, torsoSkinMat);
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Tattered coat skirt + lining + patches + torn shoulder mantle + collar flaps
  var coat = new THREE.Mesh(trackGeo(createTatteredCoatSkirtGeometry()), coatMat);
  coat.position.y = 0.015;
  coat.castShadow = true;
  torso.add(coat);

  var coatLining = new THREE.Mesh(trackGeo(createCoatLiningGeometry()), liningMat);
  coatLining.position.y = 0.015;
  torso.add(coatLining);

  var shoulderMantle = new THREE.Mesh(trackGeo(createTornShoulderGeometry()), coatMat);
  shoulderMantle.castShadow = true;
  torso.add(shoulderMantle);

  var patchGeo = trackGeo(new THREE.BoxGeometry(0.082, 0.076, 0.009));
  [
    { p: [-0.21, -0.18,  0.12], ry: -0.95, rx:  0.10 },
    { p: [ 0.21, -0.22,  0.11], ry:  0.95, rx:  0.08 },
    { p: [-0.14, -0.32, -0.19], ry: -0.58, rx: -0.12 },
    { p: [ 0.12, -0.14, -0.20], ry:  0.45, rx: -0.08 },
    { p: [ 0.00, -0.35, -0.25], ry:  0.05, rx: -0.14 },
    { p: [-0.19,  0.42, -0.12], ry: -0.95, rx: -0.10 }
  ].forEach(function(ps){
    var pm = new THREE.Mesh(patchGeo, patchMat);
    pm.position.set(ps.p[0], ps.p[1], ps.p[2]);
    pm.rotation.set(ps.rx, ps.ry, 0);
    torso.add(pm);
  });

  var collarGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.18, 4));
  [
    { p: [-0.135, 0.565,  0.03], rx:  0.28, rz:  0.52 },
    { p: [ 0.135, 0.565,  0.03], rx:  0.28, rz: -0.52 },
    { p: [-0.08,  0.575, -0.11], rx: -0.45, rz:  0.30 },
    { p: [ 0.08,  0.575, -0.11], rx: -0.45, rz: -0.30 }
  ].forEach(function(cf){
    var cm = new THREE.Mesh(collarGeo, coatMat);
    cm.position.set(cf.p[0], cf.p[1], cf.p[2]);
    cm.rotation.set(cf.rx, 0, cf.rz);
    torso.add(cm);
  });

  // Neck + Head + Pointed Hood + Shadowed Face + Mouth + Glowing Green Eyes
  var neck = new THREE.Group(); neck.position.set(0, 0.57, 0.01); torso.add(neck);
  var neckMesh = new THREE.Mesh(trackGeo(createLoftedGeometry([
    { y:  0.14, rx: 0.064, rz: 0.068 },
    { y:  0.05, rx: 0.062, rz: 0.066 },
    { y: -0.04, rx: 0.072, rz: 0.078 }
  ], 8, true, true, 53)), torsoSkinMat);
  neck.add(neckMesh);

  var headG = new THREE.Group(); headG.position.set(0, 0.21, 0.015); neck.add(headG);
  var headGeo = trackGeo(createLoftedGeometry([
    { y:  0.08,  rx: 0.12,  rz: 0.1 },
    { y:  0.045, rx: 0.135, rz: 0.135 },
    { y:  0.0,   rx: 0.125, rz: 0.14 },
    { y: -0.05,  rx: 0.12,  rz: 0.135 },
    { y: -0.11,  rx: 0.1,   rz: 0.11 },
    { y: -0.16,  rx: 0.07,  rz: 0.075 }
  ], 10, true, true, 61));
  var headMesh = new THREE.Mesh(headGeo, skinMat2);
  headMesh.castShadow = true;
  headG.add(headMesh);

  // Shadowed face recess inside hood
  var faceShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.165, 0.17)), shadowFaceMat);
  faceShadow.position.set(0, -0.02, 0.124);
  headG.add(faceShadow);

  // Visible mouth + teeth slit
  var mouth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.074, 0.026, 0.022)), mouthMat);
  mouth.position.set(0, -0.082, 0.126);
  headG.add(mouth);
  for (var mt = 0; mt < 4; mt++){
    var tooth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.011, 0.011, 0.012)), teethMat);
    tooth.position.set(-0.022 + mt * 0.015, -0.074, 0.136);
    headG.add(tooth);
  }

  // Glowing green eyes + bright pupils
  var eyeGeo = trackGeo(new THREE.SphereGeometry(0.022, 7, 5));
  var pupilGeo = trackGeo(new THREE.SphereGeometry(0.010, 5, 4));
  [-1, 1].forEach(function(sd){
    var eye = new THREE.Mesh(eyeGeo, eyeGlowMat);
    eye.position.set(sd * 0.042, -0.008, 0.130);
    eye.scale.set(1.15, 0.72, 0.75);
    headG.add(eye);
    var pup = new THREE.Mesh(pupilGeo, pupilGlowMat);
    pup.position.set(sd * 0.042, -0.008, 0.144);
    headG.add(pup);
  });

  // Pointed hood (verbatim ConeGeometry(0.21, 0.4, 6, 1, false) scaled (1.4, 1, 0.6) + tip ConeGeometry(0.09, 0.5, 8))
  var hood = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.21, 0.4, 6, 1, false)), coatMat);
  hood.scale.set(1.4, 1, 0.6);
  hood.position.set(0, 0.02, -0.025);
  hood.rotation.x = -0.34;
  hood.castShadow = true;
  headG.add(hood);

  var hoodTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.5, 8)), coatMat);
  hoodTip.position.set(0, 0.09, -0.21);
  hoodTip.rotation.x = -1.28;
  hoodTip.castShadow = true;
  headG.add(hoodTip);

  var hoodBacking = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.118, 0.022, 6, 12)), liningMat);
  hoodBacking.position.set(0, -0.022, 0.072);
  hoodBacking.scale.set(0.92, 1.04, 0.65);
  headG.add(hoodBacking);

  // Connected arms with tattered sleeves, articulated hands, blue-tipped fingers, and palm plasma emitters
  var shBallGeo = trackGeo(new THREE.SphereGeometry(0.064, 7, 5));
  var upperArmGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.058, rz: 0.058 },
    { y: -0.14, rx: 0.052, rz: 0.052, jitter: 0.04 },
    { y: -0.26, rx: 0.044, rz: 0.044 }
  ], 8, true, true, 71));
  var sleeveGeo = trackGeo(createTatteredSleeveGeometry());
  var elBallGeo = trackGeo(new THREE.SphereGeometry(0.048, 6, 5));
  var forearmGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.048, rz: 0.048 },
    { y: -0.12, rx: 0.044, rz: 0.044, jitter: 0.04 },
    { y: -0.24, rx: 0.036, rz: 0.038 }
  ], 8, true, true, 79));
  var wrBallGeo = trackGeo(new THREE.SphereGeometry(0.038, 6, 4));
  var palmGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.082, 0.034));
  var fingerBaseGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.011, 0.044, 5));
  var fingerTipGeo = trackGeo(new THREE.ConeGeometry(0.0095, 0.034, 5));

  function makeArm(side){
    var sh = new THREE.Group(); sh.position.set(0.205 * side, 0.50, 0); torso.add(sh);
    sh.add(new THREE.Mesh(shBallGeo, skinMat));
    var sleeve = new THREE.Mesh(sleeveGeo, coatMat); sleeve.castShadow = true; sh.add(sleeve);
    var uArm = new THREE.Mesh(upperArmGeo, skinMat); uArm.castShadow = true; sh.add(uArm);
    var el = new THREE.Group(); el.position.set(0, -0.26, 0); sh.add(el);
    el.add(new THREE.Mesh(elBallGeo, skinMat));
    var fArm = new THREE.Mesh(forearmGeo, skinMat); fArm.castShadow = true; el.add(fArm);
    var wrist = new THREE.Group(); wrist.position.set(0, -0.24, 0); el.add(wrist);
    wrist.add(new THREE.Mesh(wrBallGeo, handSkinMat));
    var hand = new THREE.Mesh(palmGeo, handSkinMat);
    hand.position.set(0, -0.042, 0);
    wrist.add(hand);
    for (var fi = 0; fi < 4; fi++){
      var fx = (fi - 1.5) * 0.016;
      var fb = new THREE.Mesh(fingerBaseGeo, handSkinMat);
      fb.position.set(fx, -0.10, 0.004);
      fb.rotation.x = 0.22;
      wrist.add(fb);
      var ft = new THREE.Mesh(fingerTipGeo, fingerTipMat);
      ft.position.set(fx, -0.132, 0.014);
      ft.rotation.x = Math.PI + 0.35;
      wrist.add(ft);
    }
    var thumbB = new THREE.Mesh(fingerBaseGeo, handSkinMat);
    thumbB.position.set(-side * 0.038, -0.055, 0.022);
    thumbB.rotation.z = side * 0.55;
    wrist.add(thumbB);
    var thumbT = new THREE.Mesh(fingerTipGeo, fingerTipMat);
    thumbT.position.set(-side * 0.052, -0.082, 0.028);
    thumbT.rotation.set(Math.PI + 0.2, 0, side * 0.55);
    wrist.add(thumbT);

    var plasma = createPlasmaEmitter(textures.plasmaGlowMap);
    plasma.group.position.set(0, -0.062, 0.028);
    plasma.group.rotation.x = Math.PI / 2;
    wrist.add(plasma.group);

    return { sh: sh, el: el, wrist: wrist, hand: hand, plasma: plasma };
  }
  var armL = makeArm(-1), armR = makeArm(1);

  var baseTorsoX = 0.06;
  torso.rotation.x = baseTorsoX;
  armL.el.rotation.x = -0.26;
  armR.el.rotation.x = -0.26;

  // Scale exact total height to equal the Standard Zombie's height with feet planted at y = 0
  var targetH = getStandardZombieHeight();
  group.updateMatrixWorld(true);
  var bbox = new THREE.Box3().setFromObject(inner);
  var rawH = bbox.max.y - bbox.min.y;
  if (rawH > 0.1){
    var normScale = targetH / rawH;
    inner.scale.set(normScale, normScale, normScale);
    inner.position.y = -bbox.min.y * normScale;
  }

  group.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  group.userData.upper = torso;
  group.userData.hipsG = hips;
  group.userData.hipY = HIPY;
  group.userData.baseTorsoX = baseTorsoX;
  group.userData.baseElbowL = -0.26;
  group.userData.baseElbowR = -0.26;
  group.userData.sub = {
    elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck
  };

  var rightPlasmaLevel = 0, leftPlasmaLevel = 0;
  var rightRaiseMix = 0, leftRaiseMix = 0;

  function update(mode, time, dt, walkPhase, isMoving){
    var safeDt = Math.min(0.05, Math.max(0.0001, dt || 0.016));
    var t = time || 0;
    var targetRightPlasma = (mode === 'MUTATION_ONE_HAND' || mode === 'MUTATION_TWO_HAND') ? 1.0 : 0.0;
    var targetLeftPlasma  = (mode === 'MUTATION_TWO_HAND') ? 1.0 : 0.0;

    rightPlasmaLevel = THREE.MathUtils.damp(rightPlasmaLevel, targetRightPlasma, 9.0, safeDt);
    leftPlasmaLevel  = THREE.MathUtils.damp(leftPlasmaLevel,  targetLeftPlasma,  9.0, safeDt);
    rightRaiseMix    = THREE.MathUtils.damp(rightRaiseMix,    targetRightPlasma, 8.5, safeDt);
    leftRaiseMix     = THREE.MathUtils.damp(leftRaiseMix,     targetLeftPlasma,  8.5, safeDt);

    // Pulsating / fading neon veins across body
    var channelBoost = Math.max(rightPlasmaLevel, leftPlasmaLevel);
    var veinPulse = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 3.1));
    var emInt = 0.52 + veinPulse * 0.62 + channelBoost * 0.75;
    torsoSkinMat.emissiveIntensity = emInt;
    skinMat.emissiveIntensity = emInt;
    legSkinMat.emissiveIntensity = emInt;
    handSkinMat.emissiveIntensity = emInt;
    footSkinMat.emissiveIntensity = emInt;
    skinMat2.emissiveIntensity = 0.40 + veinPulse * 0.42 + channelBoost * 0.45;
    eyeGlowMat.emissiveIntensity = 1.9 + 0.55 * Math.sin(t * 4.2) + channelBoost * 0.8;

    // Torso lean & idle breathing
    var breath = Math.sin(t * 2.4) * 0.025;
    var torsoPitch = baseTorsoX + 0.14 * Math.max(rightRaiseMix, leftRaiseMix) + breath * 0.5;
    torso.rotation.x = torsoPitch;
    headG.rotation.x = -0.06 * Math.max(rightRaiseMix, leftRaiseMix) + Math.sin(t * 1.9) * 0.03;

    // Legs (walking stride when moving, planted stance when channeling or idle)
    var w = walkPhase || 0;
    var moveMix = isMoving && channelBoost < 0.25 ? 1 : 0;
    var legSwing = Math.sin(w) * 0.52 * moveMix;
    legL.hip.rotation.x = -legSwing;
    legR.hip.rotation.x =  legSwing;
    legL.knee.rotation.x = Math.max(0, -Math.sin(w)) * 0.52 * moveMix + 0.06;
    legR.knee.rotation.x = Math.max(0,  Math.sin(w)) * 0.52 * moveMix + 0.06;

    // Arms: blend smoothly between relaxed/walking pose and raised forward (+Z) palm channeling pose
    var idleArmL = legSwing * 0.8 - 0.10 + breath;
    var idleArmR = -legSwing * 0.8 - 0.10 - breath;
    var idleElb  = -0.26 - moveMix * 0.18;

    var castShX = -1.42 - torsoPitch + Math.sin(t * 8.0) * 0.03 * channelBoost;
    var castElX = -0.15;

    armL.sh.rotation.x = THREE.MathUtils.lerp(idleArmL, castShX, leftRaiseMix);
    armL.sh.rotation.z = THREE.MathUtils.lerp(0.08, -0.12, leftRaiseMix);
    armL.el.rotation.x = THREE.MathUtils.lerp(idleElb, castElX, leftRaiseMix);
    armL.wrist.rotation.x = THREE.MathUtils.lerp(0, 0.0, leftRaiseMix);

    armR.sh.rotation.x = THREE.MathUtils.lerp(idleArmR, castShX, rightRaiseMix);
    armR.sh.rotation.z = THREE.MathUtils.lerp(-0.08, 0.12, rightRaiseMix);
    armR.el.rotation.x = THREE.MathUtils.lerp(idleElb, castElX, rightRaiseMix);
    armR.wrist.rotation.x = THREE.MathUtils.lerp(0, 0.0, rightRaiseMix);

    // Cancel cumulative X pitch so plasma emitter local +Z ALWAYS points horizontally forward (+Z), never upward
    var totalLeftPitch  = torso.rotation.x + armL.sh.rotation.x + armL.el.rotation.x + armL.wrist.rotation.x;
    var totalRightPitch = torso.rotation.x + armR.sh.rotation.x + armR.el.rotation.x + armR.wrist.rotation.x;
    armL.plasma.group.rotation.x = -totalLeftPitch;
    armR.plasma.group.rotation.x = -totalRightPitch;

    armR.plasma.update(t, safeDt, rightPlasmaLevel);
    armL.plasma.update(t, safeDt, leftPlasmaLevel);
  }

  function dispose(){
    armL.plasma.dispose();
    armR.plasma.dispose();
    for (var i = 0; i < localGeos.length; i++) localGeos[i].dispose();
    for (var j = 0; j < localMats.length; j++) localMats[j].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}
function animatePerson(mesh, walk, speedFactor){
  var p = mesh.userData.parts; if (!p || !p.armL) return;
  var sf = speedFactor || 1;
  var sw = Math.sin(walk) * 0.55 * sf;
  p.armL.rotation.x = sw; p.armR.rotation.x = -sw;
  p.legL.rotation.x = -sw; p.legR.rotation.x = sw;
  var sub = mesh.userData.sub;
  if (sub && sub.kneeL){
    var s1 = Math.sin(walk);
    sub.kneeL.rotation.x = Math.max(0, -s1) * 0.55 * sf + 0.04;
    sub.kneeR.rotation.x = Math.max(0,  s1) * 0.55 * sf + 0.04;
    var bElL = mesh.userData.baseElbowL !== undefined ? mesh.userData.baseElbowL : -0.18;
    var bElR = mesh.userData.baseElbowR !== undefined ? mesh.userData.baseElbowR : -0.18;
    if (sub.elbowL) sub.elbowL.rotation.x = bElL - Math.max(0, -sw) * 0.28;
    if (sub.elbowR) sub.elbowR.rotation.x = bElR - Math.max(0,  sw) * 0.28;
  }
}
window.PZLegacy = {
  init: function(r){ renderer = r; },
  makePlayer: makePatientZeroMesh,
  makeLabel: makeLabelSprite,
  makeHpBar: makeHpBar, setHpBar: setHpBar,
  animatePerson: animatePerson,
  makeZombie: function(cls){
    if (cls==='brute'||cls==='brutal'){ var b=makeBrutalMesh();
      var l1=makeLabelSprite('BRUTE','#ff8a7a'); l1.position.y=3.55; b.add(l1); return b; }
    if (cls==='infector'){ var l=makeInfectorMesh();
      var l2=makeLabelSprite('INFECTOR','#a8ff6b'); l2.position.y=2.55; l2.scale.set(2.6,.65,1); l.add(l2); return l; }
    if (cls==='runner'){ var r=makeStriderMesh();
      var l3=makeLabelSprite('RUNNER','#ffe27a'); l3.position.y=2.42; l3.scale.set(2.4,.6,1); r.add(l3); return r; }
    if (cls==='mutator'){ var mut=buildMutator(getMutatorTextures());
      var l4=makeLabelSprite('MUTATOR','#5cffb0'); l4.position.y=2.45; l4.scale.set(2.5,.62,1);
      mut.group.add(l4); mut.group.userData.mutatorCtrl=mut; return mut.group; }
    return makeStandardZombieMesh();
  }
};
})();
