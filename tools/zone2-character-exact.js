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
    scale: 1.13,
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
