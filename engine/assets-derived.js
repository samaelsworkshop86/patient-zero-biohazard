(() => {
  var __create = Object.create;
  var __getProtoOf = Object.getPrototypeOf;
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toESMCache_node;
  var __toESMCache_esm;
  var __toESM = (mod, isNodeMode, target) => {
    var canCache = mod != null && typeof mod === "object";
    if (canCache) {
      var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
      var cached = cache.get(mod);
      if (cached)
        return cached;
    }
    target = mod != null ? __create(__getProtoOf(mod)) : {};
    const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
    if (mod && typeof mod === "object" || typeof mod === "function") {
      for (let key of __getOwnPropNames(mod))
        if (!__hasOwnProp.call(to, key))
          __defProp(to, key, {
            get: __accessProp.bind(mod, key),
            enumerable: true
          });
    }
    if (canCache)
      cache.set(mod, to);
    return to;
  };
  var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);

  // shim:three
  var require_three = __commonJS(function(exports, module) {
    module.exports = window.THREE;
  });

  // derived-src/unarmed/character.ts
  var THREE = __toESM(require_three());
  var WALK_DURATION = 4;
  var IDLE_DURATION = 3;
  var AUTO_CYCLE_DURATION = WALK_DURATION + IDLE_DURATION;
  var THIGH_LEN = 0.41;
  var SHIN_LEN = 0.415;
  var HIP_OFFSET_X = 0.104;
  var HIP_OFFSET_Y = -0.015;
  var BOOT_SOLE_Y = -0.115;
  var BOOT_HEEL_Z = -0.064;
  var BOOT_TOE_Z = 0.145;
  var STRIDE_PERIOD = 1.02;
  var HALF_STRIDE_Z = 0.285;
  var SWING_PEAK_LIFT = 0.215;
  var _leftProbeWorld = new THREE.Vector3;
  var _rightProbeWorld = new THREE.Vector3;
  var _leftHeelWorld = new THREE.Vector3;
  var _leftToeWorld = new THREE.Vector3;
  var _rightHeelWorld = new THREE.Vector3;
  var _rightToeWorld = new THREE.Vector3;
  function smoothstep01(x) {
    const t = THREE.MathUtils.clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  }
  function getBootLowestY(worldPitch) {
    const cosP = Math.cos(worldPitch);
    const sinP = Math.sin(worldPitch);
    const heelY = BOOT_SOLE_Y * cosP - BOOT_HEEL_Z * sinP;
    const toeY = BOOT_SOLE_Y * cosP - BOOT_TOE_Z * sinP;
    return Math.min(heelY, toeY);
  }
  function sampleWalkLegTarget(legPhase) {
    const p = (legPhase % 1 + 1) % 1;
    if (p < 0.5) {
      const s = p / 0.5;
      const ankleZ = THREE.MathUtils.lerp(HALF_STRIDE_Z, -HALF_STRIDE_Z, s);
      let footWorldPitch = 0;
      if (s < 0.24) {
        footWorldPitch = THREE.MathUtils.lerp(-0.3, 0, smoothstep01(s / 0.24));
      } else if (s > 0.7) {
        footWorldPitch = THREE.MathUtils.lerp(0, 0.28, smoothstep01((s - 0.7) / 0.3));
      }
      const lowestY = getBootLowestY(footWorldPitch);
      return {
        ankleZ,
        ankleY: -lowestY,
        footWorldPitch,
        liftHeight: 0
      };
    }
    const s = (p - 0.5) / 0.5;
    const forwardEase = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
    const ankleZ = THREE.MathUtils.lerp(-HALF_STRIDE_Z, HALF_STRIDE_Z, forwardEase);
    const arc = Math.pow(Math.sin(s * Math.PI), 0.72);
    const liftHeight = SWING_PEAK_LIFT * arc;
    let footWorldPitch = 0;
    if (s < 0.42) {
      footWorldPitch = THREE.MathUtils.lerp(0.28, -0.04, smoothstep01(s / 0.42));
    } else {
      footWorldPitch = THREE.MathUtils.lerp(-0.04, -0.3, smoothstep01((s - 0.42) / 0.58));
    }
    const lowestY = getBootLowestY(footWorldPitch);
    return {
      ankleZ,
      ankleY: -lowestY + liftHeight,
      footWorldPitch,
      liftHeight
    };
  }
  function solveLegIK(hipY, hipZ, targetAnkleY, targetAnkleZ, footWorldPitch) {
    const dy = targetAnkleY - hipY;
    const dz = targetAnkleZ - hipZ;
    const minReach = Math.abs(THIGH_LEN - SHIN_LEN) + 0.05;
    const maxReach = THIGH_LEN + SHIN_LEN - 0.004;
    const d = THREE.MathUtils.clamp(Math.hypot(dy, dz), minReach, maxReach);
    const cosKnee = THREE.MathUtils.clamp((d * d - THIGH_LEN * THIGH_LEN - SHIN_LEN * SHIN_LEN) / (2 * THIGH_LEN * SHIN_LEN), -1, 1);
    const kneeX = Math.acos(cosKnee);
    const baseAngle = Math.atan2(dz, -dy);
    const cosAlpha = THREE.MathUtils.clamp((THIGH_LEN * THIGH_LEN + d * d - SHIN_LEN * SHIN_LEN) / (2 * THIGH_LEN * d), -1, 1);
    const alpha = Math.acos(cosAlpha);
    const hipX = -(baseAngle + alpha);
    const ankleX = footWorldPitch - (hipX + kneeX);
    return { hipX, kneeX, ankleX };
  }
  function createOrganicLimbGeometry(profile, radialSegments = 20) {
    const points = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
    const geo = new THREE.LatheGeometry(points, radialSegments);
    geo.computeVertexNormals();
    return geo;
  }
  function enableShadows(obj, cast = true, receive = true) {
    obj.traverse((child) => {
      if (child.isMesh) {
        const mesh = child;
        mesh.castShadow = cast;
        mesh.receiveShadow = receive;
      }
    });
  }
  function buildBoot(side, bootLeatherMat, bootDarkLeatherMat, soleMat, laceMat, eyeletMat, geometries) {
    const bootGroup = new THREE.Group;
    const sign = side === "left" ? 1 : -1;
    const shaftGeo = new THREE.CylinderGeometry(0.056, 0.059, 0.135, 18);
    geometries.push(shaftGeo);
    const shaft = new THREE.Mesh(shaftGeo, bootLeatherMat);
    shaft.position.set(0, -0.02, -0.005);
    shaft.scale.set(0.95, 1, 1.08);
    bootGroup.add(shaft);
    const collarGeo = new THREE.TorusGeometry(0.055, 0.011, 10, 20);
    geometries.push(collarGeo);
    const collar = new THREE.Mesh(collarGeo, bootDarkLeatherMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.scale.set(0.95, 1.08, 0.85);
    collar.position.set(0, 0.048, -0.005);
    bootGroup.add(collar);
    const heelCupGeo = new THREE.SphereGeometry(0.058, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65);
    geometries.push(heelCupGeo);
    const heelCup = new THREE.Mesh(heelCupGeo, bootDarkLeatherMat);
    heelCup.scale.set(0.92, 0.95, 1.04);
    heelCup.position.set(0, -0.068, -0.018);
    bootGroup.add(heelCup);
    const vampGeo = new THREE.CapsuleGeometry(0.048, 0.115, 8, 16);
    geometries.push(vampGeo);
    const vamp = new THREE.Mesh(vampGeo, bootLeatherMat);
    vamp.rotation.x = Math.PI * 0.5;
    vamp.scale.set(1.04, 1, 0.78);
    vamp.position.set(0, -0.078, 0.055);
    bootGroup.add(vamp);
    const toeGeo = new THREE.SphereGeometry(0.052, 16, 12);
    geometries.push(toeGeo);
    const toe = new THREE.Mesh(toeGeo, bootDarkLeatherMat);
    toe.scale.set(0.98, 0.62, 1.08);
    toe.position.set(0, -0.082, 0.112);
    bootGroup.add(toe);
    const tongueGeo = new THREE.BoxGeometry(0.044, 0.095, 0.022);
    geometries.push(tongueGeo);
    const tongue = new THREE.Mesh(tongueGeo, bootDarkLeatherMat);
    tongue.position.set(0, -0.012, 0.048);
    tongue.rotation.x = 0.22;
    bootGroup.add(tongue);
    const laceBarGeo = new THREE.BoxGeometry(0.042, 0.006, 0.008);
    const eyeletGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.005, 8);
    geometries.push(laceBarGeo, eyeletGeo);
    for (let i = 0;i < 4; i++) {
      const t = i / 3;
      const ly = -0.05 + t * 0.068;
      const lz = 0.066 - t * 0.018;
      const bar = new THREE.Mesh(laceBarGeo, laceMat);
      bar.position.set(0, ly, lz);
      bar.rotation.x = 0.22;
      bootGroup.add(bar);
      for (const ex of [-0.023, 0.023]) {
        const eyelet = new THREE.Mesh(eyeletGeo, eyeletMat);
        eyelet.rotation.z = Math.PI * 0.5;
        eyelet.position.set(ex, ly, lz - 0.005);
        bootGroup.add(eyelet);
      }
    }
    const soleShape = new THREE.Shape;
    soleShape.moveTo(-0.046, -0.075);
    soleShape.quadraticCurveTo(0, -0.088, 0.046, -0.075);
    soleShape.lineTo(0.052, 0.085);
    soleShape.quadraticCurveTo(0.056, 0.145, 0, 0.158);
    soleShape.quadraticCurveTo(-0.056, 0.145, -0.052, 0.085);
    soleShape.closePath();
    const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 12
    });
    soleGeo.rotateX(Math.PI * 0.5);
    geometries.push(soleGeo);
    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.set(sign * 0.002, -0.095, 0.012);
    bootGroup.add(sole);
    const heelBlockGeo = new THREE.BoxGeometry(0.086, 0.018, 0.078);
    geometries.push(heelBlockGeo);
    const heelBlock = new THREE.Mesh(heelBlockGeo, soleMat);
    heelBlock.position.set(0, -0.106, -0.025);
    bootGroup.add(heelBlock);
    const forePadGeo = new THREE.BoxGeometry(0.09, 0.01, 0.115);
    geometries.push(forePadGeo);
    const forePad = new THREE.Mesh(forePadGeo, soleMat);
    forePad.position.set(0, -0.11, 0.088);
    bootGroup.add(forePad);
    const soleProbe = new THREE.Object3D;
    soleProbe.position.set(0, BOOT_SOLE_Y, 0.032);
    bootGroup.add(soleProbe);
    const heelProbe = new THREE.Object3D;
    heelProbe.position.set(0, BOOT_SOLE_Y, BOOT_HEEL_Z);
    bootGroup.add(heelProbe);
    const toeProbe = new THREE.Object3D;
    toeProbe.position.set(0, BOOT_SOLE_Y, BOOT_TOE_Z);
    bootGroup.add(toeProbe);
    return { bootGroup, soleProbe, heelProbe, toeProbe };
  }
  function buildUnarmedHand(side, skinMat, geometries) {
    const hand = new THREE.Group;
    const sign = side === "left" ? 1 : -1;
    const palmGeo = new THREE.BoxGeometry(0.036, 0.078, 0.068);
    geometries.push(palmGeo);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, -0.04, 0.002);
    hand.add(palm);
    const wristGeo = new THREE.CylinderGeometry(0.026, 0.028, 0.032, 14);
    geometries.push(wristGeo);
    const wrist = new THREE.Mesh(wristGeo, skinMat);
    wrist.scale.set(0.85, 1, 1.08);
    wrist.position.set(0, -0.004, 0);
    hand.add(wrist);
    const fingerLen = [0.062, 0.072, 0.067, 0.054];
    const fingerZ = [0.025, 0.008, -0.009, -0.024];
    for (let i = 0;i < 4; i++) {
      const fGroup = new THREE.Group;
      fGroup.position.set(sign * -0.004, -0.075, fingerZ[i]);
      fGroup.rotation.z = sign * -0.18;
      const seg1Geo = new THREE.CapsuleGeometry(0.0085, fingerLen[i] * 0.45, 5, 10);
      geometries.push(seg1Geo);
      const seg1 = new THREE.Mesh(seg1Geo, skinMat);
      seg1.position.set(0, -fingerLen[i] * 0.25, 0);
      fGroup.add(seg1);
      const seg2Geo = new THREE.CapsuleGeometry(0.0076, fingerLen[i] * 0.36, 5, 10);
      geometries.push(seg2Geo);
      const seg2 = new THREE.Mesh(seg2Geo, skinMat);
      seg2.position.set(sign * -0.007, -fingerLen[i] * 0.66, 0);
      seg2.rotation.z = sign * -0.22;
      fGroup.add(seg2);
      hand.add(fGroup);
    }
    const thumbGroup = new THREE.Group;
    thumbGroup.position.set(sign * -0.008, -0.036, 0.036);
    thumbGroup.rotation.x = 0.42;
    thumbGroup.rotation.z = sign * -0.22;
    const thumbGeo = new THREE.CapsuleGeometry(0.0095, 0.038, 5, 10);
    geometries.push(thumbGeo);
    const thumb = new THREE.Mesh(thumbGeo, skinMat);
    thumb.position.set(0, -0.02, 0);
    thumbGroup.add(thumb);
    hand.add(thumbGroup);
    return hand;
  }
  function buildPatrolCap(camoHatMat, camoVisorMat, geometries) {
    const cap = new THREE.Group;
    const crownGeo = new THREE.CylinderGeometry(0.098, 0.104, 0.072, 28);
    geometries.push(crownGeo);
    const crown = new THREE.Mesh(crownGeo, camoHatMat);
    crown.scale.set(0.95, 1, 1.09);
    crown.position.set(0, 0.036, -0.002);
    cap.add(crown);
    const topLipGeo = new THREE.TorusGeometry(0.096, 0.006, 8, 28);
    geometries.push(topLipGeo);
    const topLip = new THREE.Mesh(topLipGeo, camoVisorMat);
    topLip.rotation.x = Math.PI * 0.5;
    topLip.scale.set(0.95, 1.09, 0.75);
    topLip.position.set(0, 0.071, -0.002);
    cap.add(topLip);
    const bandGeo = new THREE.CylinderGeometry(0.1045, 0.106, 0.014, 28);
    geometries.push(bandGeo);
    const band = new THREE.Mesh(bandGeo, camoVisorMat);
    band.scale.set(0.95, 1, 1.09);
    band.position.set(0, 0.007, -0.002);
    cap.add(band);
    const visorShape = new THREE.Shape;
    visorShape.moveTo(-0.088, 0);
    visorShape.quadraticCurveTo(-0.092, 0.056, -0.068, 0.088);
    visorShape.quadraticCurveTo(0, 0.108, 0.068, 0.088);
    visorShape.quadraticCurveTo(0.092, 0.056, 0.088, 0);
    visorShape.quadraticCurveTo(0, 0.028, -0.088, 0);
    const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
      depth: 0.006,
      bevelEnabled: true,
      bevelThickness: 0.0018,
      bevelSize: 0.0018,
      bevelSegments: 2,
      curveSegments: 16
    });
    visorGeo.rotateX(Math.PI * 0.5);
    const posAttr = visorGeo.attributes.position;
    for (let i = 0;i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const curveDrop = -(x * x) * 2.15;
      const tipSlope = -z * 0.14;
      posAttr.setY(i, y + curveDrop + tipSlope);
    }
    visorGeo.computeVertexNormals();
    geometries.push(visorGeo);
    const visor = new THREE.Mesh(visorGeo, camoVisorMat);
    visor.position.set(0, 0.015, 0.072);
    cap.add(visor);
    return cap;
  }
  function buildPersonnelCharacter(textures) {
    const geometries = [];
    const materials = [];
    const camoPantsMat = new THREE.MeshStandardMaterial({
      map: textures.camoMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.0045,
      roughness: 0.88,
      metalness: 0
    });
    const camoHatMat = new THREE.MeshStandardMaterial({
      map: textures.camoHatMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.0038,
      roughness: 0.86,
      metalness: 0
    });
    const camoVisorMat = new THREE.MeshStandardMaterial({
      map: textures.camoHatMap,
      color: 15132384,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.004,
      roughness: 0.9,
      metalness: 0
    });
    const shirtMat = new THREE.MeshStandardMaterial({
      map: textures.shirtMap,
      bumpMap: textures.shirtBumpMap,
      bumpScale: 0.0028,
      roughness: 0.94,
      metalness: 0
    });
    const shirtCollarMat = new THREE.MeshStandardMaterial({
      color: 12033912,
      bumpMap: textures.shirtBumpMap,
      bumpScale: 0.0032,
      roughness: 0.95,
      metalness: 0
    });
    const beltMat = new THREE.MeshStandardMaterial({
      color: 8088142,
      roughness: 0.92,
      metalness: 0
    });
    const buckleMat = new THREE.MeshStandardMaterial({
      color: 4999746,
      roughness: 0.36,
      metalness: 0.82
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 13737853,
      roughness: 0.62,
      metalness: 0
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 3023644,
      roughness: 0.88,
      metalness: 0
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 15724008,
      roughness: 0.25,
      metalness: 0
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: 3877920,
      roughness: 0.18,
      metalness: 0
    });
    const bootLeatherMat = new THREE.MeshStandardMaterial({
      color: 7030573,
      bumpMap: textures.leatherBumpMap,
      bumpScale: 0.0032,
      roughness: 0.5,
      metalness: 0.04
    });
    const bootDarkLeatherMat = new THREE.MeshStandardMaterial({
      color: 5387295,
      bumpMap: textures.leatherBumpMap,
      bumpScale: 0.0038,
      roughness: 0.44,
      metalness: 0.05
    });
    const soleMat = new THREE.MeshStandardMaterial({
      color: 2367002,
      roughness: 0.92,
      metalness: 0
    });
    const laceMat = new THREE.MeshStandardMaterial({
      color: 4008476,
      roughness: 0.9,
      metalness: 0
    });
    const eyeletMat = new THREE.MeshStandardMaterial({
      color: 5589311,
      roughness: 0.35,
      metalness: 0.85
    });
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.68
    });
    materials.push(camoPantsMat, camoHatMat, camoVisorMat, shirtMat, shirtCollarMat, beltMat, buckleMat, skinMat, hairMat, scleraMat, irisMat, bootLeatherMat, bootDarkLeatherMat, soleMat, laceMat, eyeletMat, shadowMat);
    const group = new THREE.Group;
    group.name = "UnarmedBasePersonnel";
    const STAND_ROOT_Y = 0.953;
    const bodyRoot = new THREE.Group;
    bodyRoot.position.y = STAND_ROOT_Y;
    group.add(bodyRoot);
    const pelvisGeo = createOrganicLimbGeometry([
      [0.105, -0.095],
      [0.148, -0.06],
      [0.158, -0.015],
      [0.152, 0.045],
      [0.144, 0.092],
      [0.132, 0.102]
    ], 24);
    geometries.push(pelvisGeo);
    const pelvis = new THREE.Mesh(pelvisGeo, camoPantsMat);
    pelvis.scale.set(1.06, 1, 0.78);
    bodyRoot.add(pelvis);
    const beltGeo = new THREE.CylinderGeometry(0.149, 0.152, 0.036, 28);
    geometries.push(beltGeo);
    const belt = new THREE.Mesh(beltGeo, beltMat);
    belt.scale.set(1.065, 1, 0.8);
    belt.position.set(0, 0.078, 0);
    bodyRoot.add(belt);
    const buckleGeo = new THREE.BoxGeometry(0.056, 0.04, 0.014);
    geometries.push(buckleGeo);
    const buckle = new THREE.Mesh(buckleGeo, buckleMat);
    buckle.position.set(0, 0.078, 0.123);
    bodyRoot.add(buckle);
    const loopGeo = new THREE.BoxGeometry(0.014, 0.048, 0.012);
    geometries.push(loopGeo);
    for (const angle of [0.55, 1.45, 2.6, -2.6, -1.45, -0.55]) {
      const loop = new THREE.Mesh(loopGeo, camoPantsMat);
      const rx = Math.sin(angle) * 0.158;
      const rz = Math.cos(angle) * 0.12;
      loop.position.set(rx, 0.078, rz);
      loop.rotation.y = angle;
      bodyRoot.add(loop);
    }
    const torsoPivot = new THREE.Group;
    torsoPivot.position.set(0, 0.092, 0);
    bodyRoot.add(torsoPivot);
    const chestGeo = createOrganicLimbGeometry([
      [0.132, -0.015],
      [0.145, 0.01],
      [0.143, 0.075],
      [0.152, 0.17],
      [0.176, 0.28],
      [0.19, 0.36],
      [0.175, 0.425],
      [0.115, 0.455],
      [0.068, 0.468]
    ], 28);
    geometries.push(chestGeo);
    const chestMesh = new THREE.Mesh(chestGeo, shirtMat);
    chestMesh.scale.set(1.06, 1, 0.72);
    torsoPivot.add(chestMesh);
    const hemGeo = new THREE.TorusGeometry(0.144, 0.008, 8, 28);
    geometries.push(hemGeo);
    const hem = new THREE.Mesh(hemGeo, shirtCollarMat);
    hem.rotation.x = Math.PI * 0.5;
    hem.scale.set(1.055, 0.73, 0.8);
    hem.position.set(0, 0.002, 0);
    torsoPivot.add(hem);
    const collarRingGeo = new THREE.TorusGeometry(0.073, 0.012, 10, 24);
    geometries.push(collarRingGeo);
    const collarRing = new THREE.Mesh(collarRingGeo, shirtCollarMat);
    collarRing.rotation.x = Math.PI * 0.5 + 0.1;
    collarRing.scale.set(1.04, 0.96, 1);
    collarRing.position.set(0, 0.462, 0.004);
    torsoPivot.add(collarRing);
    const trapGeo = new THREE.SphereGeometry(0.115, 20, 12);
    geometries.push(trapGeo);
    const trap = new THREE.Mesh(trapGeo, shirtMat);
    trap.scale.set(1.42, 0.36, 0.86);
    trap.position.set(0, 0.432, -0.004);
    torsoPivot.add(trap);
    const headPivot = new THREE.Group;
    headPivot.position.set(0, 0.48, 0.006);
    torsoPivot.add(headPivot);
    const neckGeo = new THREE.CylinderGeometry(0.056, 0.064, 0.1, 18);
    geometries.push(neckGeo);
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.set(0, 0.026, -0.002);
    headPivot.add(neck);
    const headGroup = new THREE.Group;
    headGroup.position.set(0, 0.145, 0.012);
    headPivot.add(headGroup);
    const headGeo = createOrganicLimbGeometry([
      [0.001, -0.105],
      [0.036, -0.095],
      [0.064, -0.068],
      [0.078, -0.028],
      [0.088, 0.018],
      [0.092, 0.058],
      [0.084, 0.095],
      [0.058, 0.118],
      [0.001, 0.125]
    ], 24);
    geometries.push(headGeo);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.scale.set(0.95, 1, 1.06);
    headGroup.add(headMesh);
    const chinGeo = new THREE.SphereGeometry(0.036, 14, 10);
    geometries.push(chinGeo);
    const chin = new THREE.Mesh(chinGeo, skinMat);
    chin.scale.set(0.95, 0.72, 1.02);
    chin.position.set(0, -0.072, 0.045);
    headGroup.add(chin);
    const noseGeo = new THREE.ConeGeometry(0.016, 0.046, 10);
    geometries.push(noseGeo);
    const nose = new THREE.Mesh(noseGeo, skinMat);
    nose.rotation.x = Math.PI * 0.44;
    nose.scale.set(0.76, 1, 0.85);
    nose.position.set(0, -0.004, 0.092);
    headGroup.add(nose);
    const browGeo = new THREE.BoxGeometry(0.092, 0.016, 0.026);
    geometries.push(browGeo);
    const brow = new THREE.Mesh(browGeo, skinMat);
    brow.position.set(0, 0.032, 0.076);
    headGroup.add(brow);
    const scleraGeo = new THREE.SphereGeometry(0.0115, 10, 10);
    const irisGeo = new THREE.SphereGeometry(0.0062, 10, 10);
    const eyebrowGeo = new THREE.BoxGeometry(0.028, 0.007, 0.01);
    geometries.push(scleraGeo, irisGeo, eyebrowGeo);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(scleraGeo, scleraMat);
      eye.position.set(sx * 0.029, 0.014, 0.081);
      headGroup.add(eye);
      const iris = new THREE.Mesh(irisGeo, irisMat);
      iris.position.set(sx * 0.029, 0.014, 0.089);
      headGroup.add(iris);
      const eyebrow = new THREE.Mesh(eyebrowGeo, hairMat);
      eyebrow.position.set(sx * 0.03, 0.032, 0.086);
      eyebrow.rotation.z = sx * -0.08;
      headGroup.add(eyebrow);
    }
    const earGeo = new THREE.SphereGeometry(0.022, 10, 10);
    geometries.push(earGeo);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.scale.set(0.45, 1.15, 0.72);
      ear.position.set(sx * 0.087, 0.006, -0.002);
      ear.rotation.z = sx * -0.08;
      headGroup.add(ear);
    }
    const mouthGeo = new THREE.BoxGeometry(0.036, 0.0045, 0.008);
    geometries.push(mouthGeo);
    const mouth = new THREE.Mesh(mouthGeo, bootLeatherMat);
    mouth.position.set(0, -0.044, 0.082);
    headGroup.add(mouth);
    const hairBackGeo = new THREE.CylinderGeometry(0.086, 0.075, 0.075, 22, 1, false, Math.PI * 0.58, Math.PI * 1.84);
    geometries.push(hairBackGeo);
    const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
    hairBack.scale.set(0.96, 1, 1.07);
    hairBack.position.set(0, 0.02, -0.012);
    headGroup.add(hairBack);
    const sideburnGeo = new THREE.BoxGeometry(0.012, 0.038, 0.024);
    geometries.push(sideburnGeo);
    for (const sx of [-1, 1]) {
      const sideburn = new THREE.Mesh(sideburnGeo, hairMat);
      sideburn.position.set(sx * 0.081, 0.018, 0.016);
      headGroup.add(sideburn);
    }
    const patrolCap = buildPatrolCap(camoHatMat, camoVisorMat, geometries);
    patrolCap.position.set(0, 0.052, 0.004);
    patrolCap.rotation.x = -0.05;
    headGroup.add(patrolCap);
    function buildArm(side) {
      const sign = side === "left" ? 1 : -1;
      const shoulderPivot = new THREE.Group;
      shoulderPivot.position.set(sign * 0.215, 0.398, 0);
      torsoPivot.add(shoulderPivot);
      const deltoidGeo = new THREE.SphereGeometry(0.068, 18, 14);
      geometries.push(deltoidGeo);
      const deltoid = new THREE.Mesh(deltoidGeo, shirtMat);
      deltoid.scale.set(0.98, 1.05, 0.96);
      deltoid.position.set(0, -0.006, 0);
      shoulderPivot.add(deltoid);
      const sleeveGeo = createOrganicLimbGeometry([
        [0.059, -0.175],
        [0.062, -0.14],
        [0.065, -0.06],
        [0.064, 0],
        [0.05, 0.02]
      ], 18);
      geometries.push(sleeveGeo);
      const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
      shoulderPivot.add(sleeve);
      const sleeveHemGeo = new THREE.TorusGeometry(0.059, 0.0065, 8, 20);
      geometries.push(sleeveHemGeo);
      const sleeveHem = new THREE.Mesh(sleeveHemGeo, shirtCollarMat);
      sleeveHem.rotation.x = Math.PI * 0.5;
      sleeveHem.position.set(0, -0.174, 0);
      shoulderPivot.add(sleeveHem);
      const upperArmSkinGeo = createOrganicLimbGeometry([
        [0.042, -0.292],
        [0.048, -0.24],
        [0.052, -0.165]
      ], 16);
      geometries.push(upperArmSkinGeo);
      const upperArmSkin = new THREE.Mesh(upperArmSkinGeo, skinMat);
      shoulderPivot.add(upperArmSkin);
      const elbowPivot = new THREE.Group;
      elbowPivot.position.set(0, -0.285, 0);
      shoulderPivot.add(elbowPivot);
      const elbowJointGeo = new THREE.SphereGeometry(0.041, 14, 12);
      geometries.push(elbowJointGeo);
      const elbowJoint = new THREE.Mesh(elbowJointGeo, skinMat);
      elbowPivot.add(elbowJoint);
      const forearmGeo = createOrganicLimbGeometry([
        [0.027, -0.258],
        [0.031, -0.2],
        [0.042, -0.1],
        [0.044, -0.03],
        [0.04, 0]
      ], 16);
      geometries.push(forearmGeo);
      const forearm = new THREE.Mesh(forearmGeo, skinMat);
      elbowPivot.add(forearm);
      const hand = buildUnarmedHand(side, skinMat, geometries);
      hand.position.set(0, -0.258, 0.002);
      elbowPivot.add(hand);
      return { shoulderPivot, elbowPivot };
    }
    const leftArm = buildArm("left");
    const rightArm = buildArm("right");
    function buildLeg(side) {
      const sign = side === "left" ? 1 : -1;
      const hipPivot = new THREE.Group;
      hipPivot.position.set(sign * HIP_OFFSET_X, HIP_OFFSET_Y, 0);
      bodyRoot.add(hipPivot);
      const hipCapGeo = new THREE.SphereGeometry(0.09, 16, 12);
      geometries.push(hipCapGeo);
      const hipCap = new THREE.Mesh(hipCapGeo, camoPantsMat);
      hipCap.scale.set(1, 0.96, 1.02);
      hipCap.position.set(0, 0.005, 0);
      hipPivot.add(hipCap);
      const thighGeo = createOrganicLimbGeometry([
        [0.073, -0.405],
        [0.077, -0.34],
        [0.088, -0.19],
        [0.094, -0.06],
        [0.09, 0]
      ], 22);
      geometries.push(thighGeo);
      const thigh = new THREE.Mesh(thighGeo, camoPantsMat);
      thigh.scale.set(0.98, 1, 1.04);
      hipPivot.add(thigh);
      const pocketGeo = new THREE.BoxGeometry(0.022, 0.135, 0.105);
      const flapGeo = new THREE.BoxGeometry(0.026, 0.036, 0.11);
      geometries.push(pocketGeo, flapGeo);
      const pocket = new THREE.Mesh(pocketGeo, camoPantsMat);
      pocket.position.set(sign * 0.082, -0.22, 0.005);
      pocket.rotation.z = sign * 0.04;
      hipPivot.add(pocket);
      const flap = new THREE.Mesh(flapGeo, camoPantsMat);
      flap.position.set(sign * 0.084, -0.165, 0.005);
      flap.rotation.z = sign * 0.04;
      hipPivot.add(flap);
      const kneePivot = new THREE.Group;
      kneePivot.position.set(0, -THIGH_LEN, 0);
      hipPivot.add(kneePivot);
      const kneeGeo = new THREE.SphereGeometry(0.074, 16, 12);
      geometries.push(kneeGeo);
      const knee = new THREE.Mesh(kneeGeo, camoPantsMat);
      knee.scale.set(0.98, 1.05, 1.04);
      kneePivot.add(knee);
      const shinGeo = createOrganicLimbGeometry([
        [0.06, -0.37],
        [0.076, -0.355],
        [0.081, -0.315],
        [0.076, -0.23],
        [0.078, -0.12],
        [0.075, -0.02],
        [0.073, 0]
      ], 22);
      geometries.push(shinGeo);
      const shin = new THREE.Mesh(shinGeo, camoPantsMat);
      shin.scale.set(0.98, 1, 1.04);
      kneePivot.add(shin);
      const anklePivot = new THREE.Group;
      anklePivot.position.set(0, -SHIN_LEN, 0);
      kneePivot.add(anklePivot);
      const { bootGroup, soleProbe, heelProbe, toeProbe } = buildBoot(side, bootLeatherMat, bootDarkLeatherMat, soleMat, laceMat, eyeletMat, geometries);
      anklePivot.add(bootGroup);
      return { hipPivot, kneePivot, anklePivot, soleProbe, heelProbe, toeProbe };
    }
    const leftLeg = buildLeg("left");
    const rightLeg = buildLeg("right");
    enableShadows(bodyRoot, true, true);
    const contactGeo = new THREE.PlaneGeometry(0.36, 0.48);
    contactGeo.rotateX(-Math.PI * 0.5);
    geometries.push(contactGeo);
    const leftContactShadow = new THREE.Mesh(contactGeo, shadowMat.clone());
    leftContactShadow.position.set(HIP_OFFSET_X, 0.003, 0.03);
    leftContactShadow.renderOrder = 1;
    materials.push(leftContactShadow.material);
    group.add(leftContactShadow);
    const rightContactShadow = new THREE.Mesh(contactGeo, shadowMat.clone());
    rightContactShadow.position.set(-HIP_OFFSET_X, 0.003, 0.03);
    rightContactShadow.renderOrder = 1;
    materials.push(rightContactShadow.material);
    group.add(rightContactShadow);
    let animTime = 0;
    let walkCycleTime = 0.72 * STRIDE_PERIOD;
    let autoCycleTime = 0;
    let walkBlend = 1;
    let currentPhase = "WALKING";
    const applyPose = (dtSeconds, mode) => {
      const safeDt = Math.min(Math.max(dtSeconds, 0), 0.1);
      animTime += safeDt;
      let targetPhase;
      if (mode === "walking") {
        targetPhase = "WALKING";
      } else if (mode === "standing") {
        targetPhase = "STANDING / IDLE";
      } else {
        autoCycleTime = (autoCycleTime + safeDt) % AUTO_CYCLE_DURATION;
        targetPhase = autoCycleTime < WALK_DURATION ? "WALKING" : "STANDING / IDLE";
      }
      currentPhase = targetPhase;
      const targetBlend = targetPhase === "WALKING" ? 1 : 0;
      const blendRate = targetBlend === 1 ? 8 : 7;
      walkBlend = THREE.MathUtils.damp(walkBlend, targetBlend, blendRate, safeDt);
      if (Math.abs(walkBlend - targetBlend) < 0.002) {
        walkBlend = targetBlend;
      }
      if (walkBlend > 0.01) {
        walkCycleTime += safeDt * Math.max(0.35, walkBlend);
      }
      const cyclePhaseL = walkCycleTime / STRIDE_PERIOD % 1;
      const cyclePhaseR = (walkCycleTime / STRIDE_PERIOD + 0.5) % 1;
      const theta = cyclePhaseL * Math.PI * 2;
      const targetL = sampleWalkLegTarget(cyclePhaseL);
      const targetR = sampleWalkLegTarget(cyclePhaseR);
      const bobWave = -Math.cos(theta * 2);
      const walkHipWorldY = 0.896 + bobWave * 0.018;
      const stanceShiftX = Math.sin(theta) * 0.022;
      const walkHipYaw = Math.sin(theta) * 0.072;
      const walkHipRoll = Math.cos(theta) * 0.028;
      const standHipWorldY = 0.935;
      const standAnkleY = -BOOT_SOLE_Y;
      const hipWorldY = THREE.MathUtils.lerp(standHipWorldY, walkHipWorldY, walkBlend);
      const hipZ = 0;
      const blendAnkleYL = THREE.MathUtils.lerp(standAnkleY, targetL.ankleY, walkBlend);
      const blendAnkleZL = THREE.MathUtils.lerp(0, targetL.ankleZ, walkBlend);
      const blendPitchL = THREE.MathUtils.lerp(0, targetL.footWorldPitch, walkBlend);
      const blendAnkleYR = THREE.MathUtils.lerp(standAnkleY, targetR.ankleY, walkBlend);
      const blendAnkleZR = THREE.MathUtils.lerp(0, targetR.ankleZ, walkBlend);
      const blendPitchR = THREE.MathUtils.lerp(0, targetR.footWorldPitch, walkBlend);
      const ikL = solveLegIK(hipWorldY, hipZ, blendAnkleYL, blendAnkleZL, blendPitchL);
      const ikR = solveLegIK(hipWorldY, hipZ, blendAnkleYR, blendAnkleZR, blendPitchR);
      const footYawOut = THREE.MathUtils.lerp(0.085, 0.035, walkBlend);
      const stanceHipZ = THREE.MathUtils.lerp(0.012, 0, walkBlend);
      leftLeg.hipPivot.rotation.set(ikL.hipX, footYawOut, -stanceHipZ);
      leftLeg.kneePivot.rotation.set(ikL.kneeX, 0, 0);
      leftLeg.anklePivot.rotation.set(ikL.ankleX, 0, 0);
      rightLeg.hipPivot.rotation.set(ikR.hipX, -footYawOut, stanceHipZ);
      rightLeg.kneePivot.rotation.set(ikR.kneeX, 0, 0);
      rightLeg.anklePivot.rotation.set(ikR.ankleX, 0, 0);
      const armPhase = Math.sin(theta - 0.15);
      const walkShoulderXL = -armPhase * 0.44;
      const walkShoulderXR = armPhase * 0.44;
      const walkElbowL = -0.22 - Math.max(0, -walkShoulderXL) * 0.62;
      const walkElbowR = -0.22 - Math.max(0, -walkShoulderXR) * 0.62;
      const breathWave = Math.sin(animTime * 2.1);
      const idleChestScale = 1 + breathWave * 0.018;
      const idleHeadYaw = Math.sin(animTime * 0.95) * 0.16;
      const idleHeadPitch = Math.sin(animTime * 0.72 + 0.5) * 0.04;
      const idleHeadRoll = Math.sin(animTime * 0.58) * 0.03;
      const idleSwayX = Math.sin(animTime * 0.85) * 0.008;
      const armOutZ = THREE.MathUtils.lerp(0.085, 0.068, walkBlend) + breathWave * 0.01 * (1 - walkBlend);
      leftArm.shoulderPivot.rotation.set(THREE.MathUtils.lerp(0.03, walkShoulderXL, walkBlend), 0, armOutZ);
      rightArm.shoulderPivot.rotation.set(THREE.MathUtils.lerp(0.03, walkShoulderXR, walkBlend), 0, -armOutZ);
      leftArm.elbowPivot.rotation.set(THREE.MathUtils.lerp(-0.14, walkElbowL, walkBlend), 0, 0);
      rightArm.elbowPivot.rotation.set(THREE.MathUtils.lerp(-0.14, walkElbowR, walkBlend), 0, 0);
      const walkTorsoYaw = -Math.sin(theta) * 0.105;
      const walkTorsoLean = 0.05;
      const walkHeadYaw = Math.sin(theta) * 0.035;
      const walkHeadPitch = -0.025;
      bodyRoot.position.set(THREE.MathUtils.lerp(idleSwayX, stanceShiftX, walkBlend), hipWorldY - HIP_OFFSET_Y + breathWave * 0.003 * (1 - walkBlend), 0);
      bodyRoot.rotation.set(0, THREE.MathUtils.lerp(0, walkHipYaw, walkBlend), THREE.MathUtils.lerp(0, walkHipRoll, walkBlend));
      torsoPivot.rotation.set(THREE.MathUtils.lerp(0.01, walkTorsoLean, walkBlend), THREE.MathUtils.lerp(0, walkTorsoYaw, walkBlend), THREE.MathUtils.lerp(idleSwayX * 1.4, -walkHipRoll * 0.9, walkBlend));
      chestMesh.scale.set(1.06 * idleChestScale, 1, 0.72 * (1 + breathWave * 0.022));
      headPivot.rotation.set(THREE.MathUtils.lerp(idleHeadPitch, walkHeadPitch, walkBlend), THREE.MathUtils.lerp(idleHeadYaw, walkHeadYaw, walkBlend), THREE.MathUtils.lerp(idleHeadRoll, -walkHipRoll * 0.45, walkBlend));
      group.updateMatrixWorld(true);
      leftLeg.heelProbe.getWorldPosition(_leftHeelWorld);
      leftLeg.toeProbe.getWorldPosition(_leftToeWorld);
      rightLeg.heelProbe.getWorldPosition(_rightHeelWorld);
      rightLeg.toeProbe.getWorldPosition(_rightToeWorld);
      const minWorldY = Math.min(_leftHeelWorld.y, _leftToeWorld.y, _rightHeelWorld.y, _rightToeWorld.y);
      bodyRoot.position.y -= minWorldY;
      group.updateMatrixWorld(true);
      leftLeg.soleProbe.getWorldPosition(_leftProbeWorld);
      rightLeg.soleProbe.getWorldPosition(_rightProbeWorld);
      leftLeg.heelProbe.getWorldPosition(_leftHeelWorld);
      leftLeg.toeProbe.getWorldPosition(_leftToeWorld);
      rightLeg.heelProbe.getWorldPosition(_rightHeelWorld);
      rightLeg.toeProbe.getWorldPosition(_rightToeWorld);
      const leftGroundGap = Math.max(0, Math.min(_leftHeelWorld.y, _leftToeWorld.y));
      const rightGroundGap = Math.max(0, Math.min(_rightHeelWorld.y, _rightToeWorld.y));
      leftContactShadow.position.set(_leftProbeWorld.x, 0.003, _leftProbeWorld.z + 0.015);
      rightContactShadow.position.set(_rightProbeWorld.x, 0.003, _rightProbeWorld.z + 0.015);
      const leftScale = 1 + leftGroundGap * 2.2;
      const rightScale = 1 + rightGroundGap * 2.2;
      leftContactShadow.scale.set(leftScale, 1, leftScale);
      rightContactShadow.scale.set(rightScale, 1, rightScale);
      leftContactShadow.material.opacity = THREE.MathUtils.clamp(0.72 - leftGroundGap * 2.8, 0.12, 0.72);
      rightContactShadow.material.opacity = THREE.MathUtils.clamp(0.72 - rightGroundGap * 2.8, 0.12, 0.72);
      return currentPhase;
    };
    applyPose(0, "auto");
    return {
      group,
      bodyRoot,
      torsoPivot,
      chestMesh,
      headPivot,
      leftShoulderPivot: leftArm.shoulderPivot,
      rightShoulderPivot: rightArm.shoulderPivot,
      leftElbowPivot: leftArm.elbowPivot,
      rightElbowPivot: rightArm.elbowPivot,
      leftHipPivot: leftLeg.hipPivot,
      rightHipPivot: rightLeg.hipPivot,
      leftKneePivot: leftLeg.kneePivot,
      rightKneePivot: rightLeg.kneePivot,
      leftAnklePivot: leftLeg.anklePivot,
      rightAnklePivot: rightLeg.anklePivot,
      leftSoleProbe: leftLeg.soleProbe,
      rightSoleProbe: rightLeg.soleProbe,
      leftContactShadow,
      rightContactShadow,
      updateAnimation: applyPose,
      dispose: () => {
        for (const geo of geometries)
          geo.dispose();
        for (const mat of materials)
          mat.dispose();
      }
    };
  }

  // derived-src/unarmed/textures.ts
  var THREE2 = __toESM(require_three());
  function createRng(seed) {
    let state = seed >>> 0;
    return () => {
      state |= 0;
      state = state + 1831565813 | 0;
      let t = Math.imul(state ^ state >>> 15, 1 | state);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function drawOrganicBlotch(ctx, cx, cy, rx, ry, rotation, rng, color) {
    const points = 9 + Math.floor(rng() * 5);
    const verts = [];
    for (let i = 0;i < points; i++) {
      const angle = i / points * Math.PI * 2;
      const wobble = 0.62 + rng() * 0.68;
      const px = Math.cos(angle) * rx * wobble;
      const py = Math.sin(angle) * ry * wobble;
      verts.push({ x: px, y: py });
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    const last = verts[verts.length - 1];
    const first = verts[0];
    ctx.moveTo((last.x + first.x) * 0.5, (last.y + first.y) * 0.5);
    for (let i = 0;i < verts.length; i++) {
      const curr = verts[i];
      const next = verts[(i + 1) % verts.length];
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawTiledBlotch(ctx, size, cx, cy, rx, ry, rotation, rng, color) {
    const shapeSeed = Math.floor(rng() * 4294967295);
    for (let ox = -1;ox <= 1; ox++) {
      for (let oy = -1;oy <= 1; oy++) {
        const tx = cx + ox * size;
        const ty = cy + oy * size;
        if (tx + rx * 1.4 < 0 || tx - rx * 1.4 > size || ty + ry * 1.4 < 0 || ty - ry * 1.4 > size) {
          continue;
        }
        drawOrganicBlotch(ctx, tx, ty, rx, ry, rotation, createRng(shapeSeed), color);
      }
    }
  }
  function generateCamoCanvas(size, seed, repeatX, repeatY, maxAnisotropy) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng(seed);
    ctx.fillStyle = "#5c6640";
    ctx.fillRect(0, 0, size, size);
    const layers = [
      { color: "#b59f74", count: 28, minR: size * 0.06, maxR: size * 0.14, aspectMin: 0.48, aspectMax: 0.85 },
      { color: "#6b4d34", count: 30, minR: size * 0.055, maxR: size * 0.13, aspectMin: 0.42, aspectMax: 0.8 },
      { color: "#4d5833", count: 20, minR: size * 0.05, maxR: size * 0.11, aspectMin: 0.5, aspectMax: 0.85 },
      { color: "#2f3a23", count: 26, minR: size * 0.04, maxR: size * 0.1, aspectMin: 0.38, aspectMax: 0.72 },
      { color: "#c1ac82", count: 14, minR: size * 0.025, maxR: size * 0.06, aspectMin: 0.5, aspectMax: 0.85 },
      { color: "#583d28", count: 14, minR: size * 0.025, maxR: size * 0.06, aspectMin: 0.45, aspectMax: 0.8 }
    ];
    for (const layer of layers) {
      for (let i = 0;i < layer.count; i++) {
        const cx = rng() * size;
        const cy = rng() * size;
        const rx = layer.minR + rng() * (layer.maxR - layer.minR);
        const ry = rx * (layer.aspectMin + rng() * (layer.aspectMax - layer.aspectMin));
        const rot = rng() * Math.PI * 2;
        drawTiledBlotch(ctx, size, cx, cy, rx, ry, rot, rng, layer.color);
      }
    }
    ctx.strokeStyle = "rgba(0, 0, 0, 0.055)";
    ctx.lineWidth = 1;
    const gridStep = 16;
    for (let i = 0;i < size; i += gridStep) {
      ctx.beginPath();
      ctx.moveTo(i + 0.5, 0);
      ctx.lineTo(i + 0.5, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i + 0.5);
      ctx.lineTo(size, i + 0.5);
      ctx.stroke();
    }
    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    for (let i = 0;i < d.length; i += 4) {
      const grain = (rng() - 0.5) * 10;
      d[i] = Math.min(255, Math.max(0, d[i] + grain));
      d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + grain));
      d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + grain));
    }
    ctx.putImageData(imgData, 0, 0);
    const texture = new THREE2.CanvasTexture(canvas);
    texture.colorSpace = THREE2.SRGBColorSpace;
    texture.wrapS = THREE2.RepeatWrapping;
    texture.wrapT = THREE2.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = maxAnisotropy;
    texture.needsUpdate = true;
    return texture;
  }
  function generateRipstopBumpMap(size, maxAnisotropy) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng(9182);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    for (let i = -size;i < size * 2; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.2;
    for (let i = 0;i < size; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    for (let i = 0;i < d.length; i += 4) {
      const n = (rng() - 0.5) * 16;
      const v = Math.min(255, Math.max(0, d[i] + n));
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(imgData, 0, 0);
    const texture = new THREE2.CanvasTexture(canvas);
    texture.wrapS = THREE2.RepeatWrapping;
    texture.wrapT = THREE2.RepeatWrapping;
    texture.repeat.set(3, 3);
    texture.anisotropy = maxAnisotropy;
    texture.needsUpdate = true;
    return texture;
  }
  function generateShirtTextures(size, maxAnisotropy) {
    const albedoCanvas = document.createElement("canvas");
    albedoCanvas.width = size;
    albedoCanvas.height = size;
    const ctx = albedoCanvas.getContext("2d");
    const rng = createRng(4410);
    ctx.fillStyle = "#c5ad86";
    ctx.fillRect(0, 0, size, size);
    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    for (let y = 0;y < size; y++) {
      for (let x = 0;x < size; x++) {
        const idx = (y * size + x) * 4;
        const knit = Math.sin(x * 1.15) * 2.2 + Math.sin(y * 1.6) * 1.6;
        const noise = (rng() - 0.5) * 5;
        const delta = knit + noise;
        d[idx] = Math.min(255, Math.max(0, d[idx] + delta));
        d[idx + 1] = Math.min(255, Math.max(0, d[idx + 1] + delta));
        d[idx + 2] = Math.min(255, Math.max(0, d[idx + 2] + delta * 0.9));
      }
    }
    ctx.putImageData(imgData, 0, 0);
    const map = new THREE2.CanvasTexture(albedoCanvas);
    map.colorSpace = THREE2.SRGBColorSpace;
    map.wrapS = THREE2.RepeatWrapping;
    map.wrapT = THREE2.RepeatWrapping;
    map.repeat.set(2, 2);
    map.anisotropy = maxAnisotropy;
    map.needsUpdate = true;
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext("2d");
    const bData = bCtx.createImageData(size, size);
    const bd = bData.data;
    for (let y = 0;y < size; y++) {
      for (let x = 0;x < size; x++) {
        const idx = (y * size + x) * 4;
        const v = Math.min(255, Math.max(0, 128 + Math.sin(x * 1.55) * 26 + Math.cos(y * 1.55) * 22 + (rng() - 0.5) * 14));
        bd[idx] = v;
        bd[idx + 1] = v;
        bd[idx + 2] = v;
        bd[idx + 3] = 255;
      }
    }
    bCtx.putImageData(bData, 0, 0);
    const bump = new THREE2.CanvasTexture(bumpCanvas);
    bump.wrapS = THREE2.RepeatWrapping;
    bump.wrapT = THREE2.RepeatWrapping;
    bump.repeat.set(4, 4);
    bump.anisotropy = maxAnisotropy;
    bump.needsUpdate = true;
    return { map, bump };
  }
  function generateLeatherBumpMap(size, maxAnisotropy) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng(7721);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 1600; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 1.2 + rng() * 2.8;
      const shade = 95 + Math.floor(rng() * 75);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE2.CanvasTexture(canvas);
    tex.wrapS = THREE2.RepeatWrapping;
    tex.wrapT = THREE2.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
    return tex;
  }
  function generateGroundDiscTextures(size, maxAnisotropy) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng(3059);
    const c = size * 0.5;
    const grad = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.5);
    grad.addColorStop(0, "#cfd5d9");
    grad.addColorStop(0.68, "#c2c9ce");
    grad.addColorStop(0.94, "#b3bbc2");
    grad.addColorStop(1, "#9fa8b0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const ringRadii = [0.22, 0.36, 0.455, 0.482];
    ctx.strokeStyle = "rgba(52, 62, 70, 0.14)";
    ctx.lineWidth = 2;
    for (const rFrac of ringRadii) {
      ctx.beginPath();
      ctx.arc(c, c, size * rFrac, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(52, 62, 70, 0.12)";
    ctx.lineWidth = 1.5;
    for (let i = 0;i < 36; i++) {
      const angle = i / 36 * Math.PI * 2;
      const inner = i % 3 === 0 ? size * 0.44 : size * 0.462;
      const outer = size * 0.48;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
      ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
      ctx.stroke();
    }
    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    for (let i = 0;i < d.length; i += 4) {
      const grain = (rng() - 0.5) * 6;
      d[i] = Math.min(255, Math.max(0, d[i] + grain));
      d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + grain));
      d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + grain));
    }
    ctx.putImageData(imgData, 0, 0);
    const map = new THREE2.CanvasTexture(canvas);
    map.colorSpace = THREE2.SRGBColorSpace;
    map.anisotropy = maxAnisotropy;
    map.needsUpdate = true;
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = 256;
    bumpCanvas.height = 256;
    const bCtx = bumpCanvas.getContext("2d");
    const bData = bCtx.createImageData(256, 256);
    for (let i = 0;i < bData.data.length; i += 4) {
      const v = 120 + Math.floor(rng() * 18);
      bData.data[i] = v;
      bData.data[i + 1] = v;
      bData.data[i + 2] = v;
      bData.data[i + 3] = 255;
    }
    bCtx.putImageData(bData, 0, 0);
    const bump = new THREE2.CanvasTexture(bumpCanvas);
    bump.wrapS = THREE2.RepeatWrapping;
    bump.wrapT = THREE2.RepeatWrapping;
    bump.repeat.set(4, 4);
    bump.anisotropy = maxAnisotropy;
    bump.needsUpdate = true;
    return { map, bump };
  }
  function generateContactShadowTexture(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const c = size * 0.5;
    const grad = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.5);
    grad.addColorStop(0, "rgba(28, 34, 38, 0.52)");
    grad.addColorStop(0.45, "rgba(28, 34, 38, 0.24)");
    grad.addColorStop(0.75, "rgba(28, 34, 38, 0.06)");
    grad.addColorStop(1, "rgba(28, 34, 38, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE2.CanvasTexture(canvas);
    tex.colorSpace = THREE2.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }
  function createProceduralTextures(maxAnisotropy) {
    const camoMap = generateCamoCanvas(512, 202612, 1.35, 1.5, maxAnisotropy);
    const camoHatMap = generateCamoCanvas(512, 202699, 1.4, 0.75, maxAnisotropy);
    const fabricBumpMap = generateRipstopBumpMap(256, maxAnisotropy);
    const shirt = generateShirtTextures(256, maxAnisotropy);
    const leatherBumpMap = generateLeatherBumpMap(256, maxAnisotropy);
    const ground = generateGroundDiscTextures(1024, maxAnisotropy);
    const contactShadowMap = generateContactShadowTexture(256);
    return {
      camoMap,
      camoHatMap,
      fabricBumpMap,
      shirtMap: shirt.map,
      shirtBumpMap: shirt.bump,
      leatherBumpMap,
      groundDiscMap: ground.map,
      groundBumpMap: ground.bump,
      contactShadowMap,
      dispose: () => {
        camoMap.dispose();
        camoHatMap.dispose();
        fabricBumpMap.dispose();
        shirt.map.dispose();
        shirt.bump.dispose();
        leatherBumpMap.dispose();
        ground.map.dispose();
        ground.bump.dispose();
        contactShadowMap.dispose();
      }
    };
  }

  // derived-src/soldier/createSoldier.ts
  var THREE3 = __toESM(require_three());
  var _targetInUpperParent = new THREE3.Vector3;
  var _toTarget = new THREE3.Vector3;
  var _dir = new THREE3.Vector3;
  var _pole = new THREE3.Vector3;
  var _bendAxis = new THREE3.Vector3;
  var _bendDir = new THREE3.Vector3;
  var _upperDir = new THREE3.Vector3;
  var _lowerDir = new THREE3.Vector3;
  var _upY = new THREE3.Vector3(0, -1, 0);
  var _sideX = new THREE3.Vector3;
  var _rotMat = new THREE3.Matrix4;
  var _parentWorldQuatInv = new THREE3.Quaternion;
  var _desiredWorldQuat = new THREE3.Quaternion;
  var _localQuat = new THREE3.Quaternion;
  function solveArmIKWorld(arm, targetWorld, poleWorld, blendWeight) {
    if (blendWeight <= 0.0001 || !arm.upperPivot.parent)
      return;
    arm.upperPivot.parent.updateWorldMatrix(true, false);
    const parentWorldPos = _targetInUpperParent.copy(arm.upperPivot.position);
    arm.upperPivot.parent.localToWorld(parentWorldPos);
    _toTarget.copy(targetWorld).sub(parentWorldPos);
    const L1 = arm.upperLength;
    const L2 = arm.lowerLength;
    const rawDist = _toTarget.length();
    const minDist = Math.abs(L1 - L2) + 0.015;
    const maxDist = L1 + L2 - 0.008;
    const dist = THREE3.MathUtils.clamp(rawDist, minDist, maxDist);
    if (rawDist < 0.00001)
      return;
    _dir.copy(_toTarget).divideScalar(rawDist);
    const cosAngle = THREE3.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));
    _pole.copy(poleWorld).sub(parentWorldPos);
    const poleProj = _pole.dot(_dir);
    _pole.addScaledVector(_dir, -poleProj);
    if (_pole.lengthSq() < 0.000001) {
      _pole.set(0, -1, -0.5);
    }
    _pole.normalize();
    _upperDir.copy(_dir).multiplyScalar(cosAngle).addScaledVector(_pole, sinAngle).normalize();
    const elbowWorldX = parentWorldPos.x + _upperDir.x * L1;
    const elbowWorldY = parentWorldPos.y + _upperDir.y * L1;
    const elbowWorldZ = parentWorldPos.z + _upperDir.z * L1;
    _lowerDir.set(parentWorldPos.x + _dir.x * dist - elbowWorldX, parentWorldPos.y + _dir.y * dist - elbowWorldY, parentWorldPos.z + _dir.z * dist - elbowWorldZ).normalize();
    _bendAxis.crossVectors(_upperDir, _pole);
    if (_bendAxis.lengthSq() < 0.000001) {
      _bendAxis.set(1, 0, 0);
    } else {
      _bendAxis.normalize();
    }
    _upY.copy(_upperDir).negate();
    _bendDir.crossVectors(_bendAxis, _upY).normalize();
    _rotMat.makeBasis(_bendAxis, _upY, _bendDir);
    _desiredWorldQuat.setFromRotationMatrix(_rotMat);
    arm.upperPivot.parent.getWorldQuaternion(_parentWorldQuatInv).invert();
    _localQuat.copy(_parentWorldQuatInv).multiply(_desiredWorldQuat);
    if (blendWeight >= 0.9999) {
      arm.upperPivot.quaternion.copy(_localQuat);
    } else {
      arm.upperPivot.quaternion.slerp(_localQuat, blendWeight);
    }
    arm.upperPivot.updateWorldMatrix(true, false);
    arm.upperPivot.getWorldQuaternion(_parentWorldQuatInv).invert();
    _sideX.crossVectors(_lowerDir, _bendAxis);
    if (_sideX.lengthSq() < 0.000001) {
      _sideX.set(0, 0, 1);
    } else {
      _sideX.normalize();
    }
    _bendDir.crossVectors(_bendAxis, _upY.copy(_lowerDir).negate()).normalize();
    _rotMat.makeBasis(_bendAxis, _upY, _bendDir);
    _desiredWorldQuat.setFromRotationMatrix(_rotMat);
    _localQuat.copy(_parentWorldQuatInv).multiply(_desiredWorldQuat);
    if (blendWeight >= 0.9999) {
      arm.lowerPivot.quaternion.copy(_localQuat);
    } else {
      arm.lowerPivot.quaternion.slerp(_localQuat, blendWeight);
    }
  }
  function solveLegIKWorld(leg, ankleTargetWorld, poleWorld) {
    if (!leg.upperPivot.parent)
      return;
    leg.upperPivot.parent.updateWorldMatrix(true, false);
    const hipWorldPos = _targetInUpperParent.copy(leg.upperPivot.position);
    leg.upperPivot.parent.localToWorld(hipWorldPos);
    _toTarget.copy(ankleTargetWorld).sub(hipWorldPos);
    const L1 = leg.upperLength;
    const L2 = leg.lowerLength;
    const rawDist = _toTarget.length();
    const minDist = Math.abs(L1 - L2) + 0.02;
    const maxDist = L1 + L2 - 0.008;
    const dist = THREE3.MathUtils.clamp(rawDist, minDist, maxDist);
    if (rawDist < 0.00001)
      return;
    _dir.copy(_toTarget).divideScalar(rawDist);
    const cosAngle = THREE3.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));
    _pole.copy(poleWorld).sub(hipWorldPos);
    _pole.addScaledVector(_dir, -_pole.dot(_dir));
    if (_pole.lengthSq() < 0.000001) {
      _pole.set(0, 0, 1);
    }
    _pole.normalize();
    _upperDir.copy(_dir).multiplyScalar(cosAngle).addScaledVector(_pole, sinAngle).normalize();
    const kneeX = hipWorldPos.x + _upperDir.x * L1;
    const kneeY = hipWorldPos.y + _upperDir.y * L1;
    const kneeZ = hipWorldPos.z + _upperDir.z * L1;
    _lowerDir.set(hipWorldPos.x + _dir.x * dist - kneeX, hipWorldPos.y + _dir.y * dist - kneeY, hipWorldPos.z + _dir.z * dist - kneeZ).normalize();
    _bendAxis.crossVectors(_pole, _upperDir);
    if (_bendAxis.lengthSq() < 0.000001) {
      _bendAxis.set(1, 0, 0);
    } else {
      _bendAxis.normalize();
    }
    _upY.copy(_upperDir).negate();
    _bendDir.crossVectors(_bendAxis, _upY).normalize();
    _rotMat.makeBasis(_bendAxis, _upY, _bendDir);
    _desiredWorldQuat.setFromRotationMatrix(_rotMat);
    leg.upperPivot.parent.getWorldQuaternion(_parentWorldQuatInv).invert();
    _localQuat.copy(_parentWorldQuatInv).multiply(_desiredWorldQuat);
    leg.upperPivot.quaternion.copy(_localQuat);
    leg.upperPivot.updateWorldMatrix(true, false);
    leg.upperPivot.getWorldQuaternion(_parentWorldQuatInv).invert();
    _upY.copy(_lowerDir).negate();
    _bendDir.crossVectors(_bendAxis, _upY).normalize();
    _rotMat.makeBasis(_bendAxis, _upY, _bendDir);
    _desiredWorldQuat.setFromRotationMatrix(_rotMat);
    _localQuat.copy(_parentWorldQuatInv).multiply(_desiredWorldQuat);
    leg.lowerPivot.quaternion.copy(_localQuat);
  }
  function createSoldier(textures) {
    const root = new THREE3.Group;
    root.name = "RegularSoldier";
    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };
    const matCamoJacket = trackMat(new THREE3.MeshStandardMaterial({
      map: textures.camoJacketMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.02
    }));
    const matCamoPants = trackMat(new THREE3.MeshStandardMaterial({
      map: textures.camoPantsMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.008,
      roughness: 0.9,
      metalness: 0.02
    }));
    const matCamoCap = trackMat(new THREE3.MeshStandardMaterial({
      map: textures.camoCapMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.007,
      roughness: 0.86,
      metalness: 0.02
    }));
    const matOliveTrim = trackMat(new THREE3.MeshStandardMaterial({
      color: 3883308,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.005,
      roughness: 0.84,
      metalness: 0.04
    }));
    const matBeltWebbing = trackMat(new THREE3.MeshStandardMaterial({
      color: 3090978,
      roughness: 0.82,
      metalness: 0.08
    }));
    const matBuckleMetal = trackMat(new THREE3.MeshStandardMaterial({
      color: 3356475,
      roughness: 0.32,
      metalness: 0.82
    }));
    const matBootLeather = trackMat(new THREE3.MeshStandardMaterial({
      color: 2891799,
      roughness: 0.48,
      metalness: 0.1
    }));
    const matBootBlackCuff = trackMat(new THREE3.MeshStandardMaterial({
      color: 1710102,
      roughness: 0.56,
      metalness: 0.08
    }));
    const matBootSole = trackMat(new THREE3.MeshStandardMaterial({
      color: 1315862,
      roughness: 0.92,
      metalness: 0.04
    }));
    const matSkin = trackMat(new THREE3.MeshStandardMaterial({
      color: 13212794,
      roughness: 0.68,
      metalness: 0.02
    }));
    const matHair = trackMat(new THREE3.MeshStandardMaterial({
      color: 2826779,
      roughness: 0.85,
      metalness: 0.04
    }));
    const matEye = trackMat(new THREE3.MeshStandardMaterial({
      color: 1710620,
      roughness: 0.25,
      metalness: 0.1
    }));
    const matSling = trackMat(new THREE3.MeshStandardMaterial({
      color: 2237725,
      roughness: 0.86,
      metalness: 0.05
    }));
    const addMesh = (geo, mat, parent, castShadow = true) => {
      trackGeo(geo);
      const mesh = new THREE3.Mesh(geo, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const pelvis = new THREE3.Group;
    pelvis.name = "Pelvis";
    pelvis.position.set(0, 0.94, 0);
    root.add(pelvis);
    const pelvisShape = new THREE3.Shape;
    pelvisShape.absellipse(0, 0, 0.165, 0.102, 0, Math.PI * 2, false, 0);
    const pelvisGeo = new THREE3.ExtrudeGeometry(pelvisShape, {
      depth: 0.145,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.015,
      bevelSegments: 3,
      curveSegments: 20
    });
    pelvisGeo.rotateX(Math.PI / 2);
    pelvisGeo.translate(0, 0.085, 0);
    addMesh(pelvisGeo, matCamoPants, pelvis);
    const belt = addMesh(new THREE3.CylinderGeometry(0.184, 0.182, 0.05, 24), matBeltWebbing, pelvis);
    belt.scale.set(1, 1, 0.68);
    belt.position.set(0, 0.092, 0);
    const buckle = addMesh(new THREE3.BoxGeometry(0.068, 0.054, 0.024), matBuckleMetal, pelvis);
    buckle.position.set(0, 0.092, 0.128);
    const pouchL = addMesh(new THREE3.BoxGeometry(0.062, 0.092, 0.072), matOliveTrim, pelvis);
    pouchL.position.set(0.186, 0.064, -0.008);
    pouchL.rotation.z = -0.08;
    const pouchR = addMesh(new THREE3.BoxGeometry(0.056, 0.086, 0.066), matOliveTrim, pelvis);
    pouchR.position.set(-0.184, 0.062, 0.024);
    pouchR.rotation.z = 0.08;
    const canteen = addMesh(new THREE3.CylinderGeometry(0.044, 0.04, 0.098, 12), matOliveTrim, pelvis);
    canteen.scale.set(1.15, 1, 0.72);
    canteen.position.set(-0.11, 0.068, -0.128);
    const spine = new THREE3.Group;
    spine.name = "Spine";
    spine.position.set(0, 0.11, 0);
    pelvis.add(spine);
    const hem = addMesh(new THREE3.CylinderGeometry(0.174, 0.194, 0.12, 24), matCamoJacket, spine);
    hem.scale.set(1, 1, 0.67);
    hem.position.set(0, 0.015, 0);
    const torsoGeo = new THREE3.CylinderGeometry(0.214, 0.172, 0.43, 28);
    torsoGeo.scale(1.02, 1, 0.65);
    const torso = addMesh(torsoGeo, matCamoJacket, spine);
    torso.position.set(0, 0.25, 0);
    const yoke = addMesh(new THREE3.SphereGeometry(0.218, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), matCamoJacket, spine);
    yoke.scale.set(1.05, 0.46, 0.68);
    yoke.position.set(0, 0.415, 0);
    const placket = addMesh(new THREE3.BoxGeometry(0.036, 0.43, 0.014), matCamoJacket, spine);
    placket.position.set(0, 0.22, 0.132);
    const buttonGeo = trackGeo(new THREE3.CylinderGeometry(0.006, 0.006, 0.008, 8));
    buttonGeo.rotateX(Math.PI / 2);
    for (let i = 0;i < 4; i++) {
      const btn = new THREE3.Mesh(buttonGeo, matOliveTrim);
      btn.position.set(0, 0.075 + i * 0.095, 0.14);
      spine.add(btn);
    }
    for (const side of [-1, 1]) {
      const chestPocket = addMesh(new THREE3.BoxGeometry(0.095, 0.102, 0.018), matCamoJacket, spine);
      chestPocket.position.set(side * 0.095, 0.31, 0.125);
      chestPocket.rotation.y = side * -0.18;
      chestPocket.rotation.z = side * -0.06;
      const flap = addMesh(new THREE3.BoxGeometry(0.098, 0.028, 0.022), matOliveTrim, spine);
      flap.position.set(side * 0.095, 0.352, 0.128);
      flap.rotation.y = side * -0.18;
      flap.rotation.z = side * -0.06;
      const ep = addMesh(new THREE3.BoxGeometry(0.072, 0.014, 0.038), matOliveTrim, spine);
      ep.position.set(side * 0.165, 0.478, 0);
      ep.rotation.z = side * -0.22;
    }
    const collar = addMesh(new THREE3.TorusGeometry(0.088, 0.022, 10, 22), matCamoJacket, spine);
    collar.rotation.x = Math.PI / 2 + 0.08;
    collar.position.set(0, 0.492, 0);
    const backSlingGroup = new THREE3.Group;
    backSlingGroup.name = "BackSling";
    spine.add(backSlingGroup);
    const slingCurveFront = new THREE3.CatmullRomCurve3([
      new THREE3.Vector3(-0.125, 0.47, -0.08),
      new THREE3.Vector3(-0.105, 0.47, 0.06),
      new THREE3.Vector3(-0.02, 0.32, 0.145),
      new THREE3.Vector3(0.115, 0.13, 0.138),
      new THREE3.Vector3(0.175, 0.06, 0),
      new THREE3.Vector3(0.145, 0.08, -0.125)
    ]);
    const slingFront = addMesh(new THREE3.TubeGeometry(slingCurveFront, 28, 0.014, 6, false), matSling, backSlingGroup, true);
    slingFront.scale.set(1, 1, 0.98);
    const head = new THREE3.Group;
    head.name = "Head";
    head.position.set(0, 0.51, 0.006);
    spine.add(head);
    const matFaceSkin = trackMat(new THREE3.MeshStandardMaterial({
      color: 14924448,
      roughness: 0.72,
      metalness: 0.02
    }));
    const matFaceBlack = trackMat(new THREE3.MeshStandardMaterial({
      color: 1052948,
      roughness: 0.65,
      metalness: 0.04
    }));
    const matEyePupil = trackMat(new THREE3.MeshStandardMaterial({
      color: 789776,
      roughness: 0.2,
      metalness: 0.05
    }));
    const matMouthLine = trackMat(new THREE3.MeshStandardMaterial({
      color: 2496274,
      roughness: 0.75,
      metalness: 0.02
    }));
    const neck = addMesh(new THREE3.CylinderGeometry(0.05, 0.06, 0.105, 16), matFaceSkin, head);
    neck.position.set(0, 0.02, -0.004);
    const headCenterY = 0.16;
    const headRx = 0.088;
    const headRy = 0.118;
    const headRz = 0.095;
    const headGeo = new THREE3.SphereGeometry(1, 32, 24);
    const hPos = headGeo.attributes.position;
    for (let i = 0;i < hPos.count; i++) {
      const nx = hPos.getX(i);
      const ny = hPos.getY(i);
      const nz = hPos.getZ(i);
      const lowerT = Math.max(0, -ny);
      const jawScaleX = 1 - 0.24 * Math.pow(lowerT, 1.35);
      const jawScaleZ = 1 - 0.12 * Math.pow(lowerT, 1.45);
      const cheekBoost = 1 + 0.035 * Math.exp(-Math.pow((ny + 0.14) / 0.28, 2));
      hPos.setXYZ(i, nx * headRx * jawScaleX * cheekBoost, ny * headRy, nz * headRz * jawScaleZ * (nz > 0 ? 0.99 : 1));
    }
    headGeo.computeVertexNormals();
    const faceHead = addMesh(headGeo, matFaceSkin, head);
    faceHead.name = "HeadRounded";
    faceHead.position.set(0, headCenterY, 0);
    const roundedScale = (y) => {
      const ny = THREE3.MathUtils.clamp((y - headCenterY) / headRy, -0.98, 0.98);
      const lowerT = Math.max(0, -ny);
      const cheekBoost = 1 + 0.035 * Math.exp(-Math.pow((ny + 0.14) / 0.28, 2));
      return {
        ny,
        rxAtY: headRx * (1 - 0.24 * Math.pow(lowerT, 1.35)) * cheekBoost,
        rzAtY: headRz * (1 - 0.12 * Math.pow(lowerT, 1.45))
      };
    };
    const faceZ = (x, y) => {
      const { ny, rxAtY, rzAtY } = roundedScale(y);
      const nx = x / rxAtY;
      const inside = Math.max(0, 1 - ny * ny - nx * nx);
      return rzAtY * Math.sqrt(inside) * 0.99;
    };
    const sideXAt = (y, z) => {
      const { ny, rxAtY, rzAtY } = roundedScale(y);
      const nz = z / rzAtY;
      const inside = Math.max(0, 1 - ny * ny - nz * nz);
      return rxAtY * Math.sqrt(inside);
    };
    for (const side of [-1, 1]) {
      const earY = 0.14;
      const earZ = -0.008;
      const ear = addMesh(new THREE3.SphereGeometry(0.022, 12, 10), matFaceSkin, head);
      ear.scale.set(0.45, 1.08, 0.72);
      ear.position.set(side * (sideXAt(earY, earZ) + 0.004), earY, earZ);
      const sideburnY = 0.174;
      const sideburnZ = 0.022;
      const sideburn = addMesh(new THREE3.BoxGeometry(0.012, 0.076, 0.032), matFaceBlack, head, false);
      sideburn.position.set(side * (sideXAt(sideburnY, sideburnZ) + 0.001), sideburnY, sideburnZ);
      sideburn.rotation.y = side * -0.24;
    }
    const hairBack = addMesh(new THREE3.CylinderGeometry(0.088, 0.082, 0.076, 20, 1, false, Math.PI * 0.48, Math.PI * 1.04), matFaceBlack, head);
    hairBack.scale.set(0.98, 1, 1.05);
    hairBack.position.set(0, 0.184, -0.002);
    const browY = 0.186;
    const browX = 0.03;
    const browZ = faceZ(browX, browY);
    for (const side of [-1, 1]) {
      const brow = addMesh(new THREE3.BoxGeometry(0.044, 0.013, 0.014), matFaceBlack, head, false);
      brow.position.set(side * browX, browY, browZ - 0.001);
      brow.rotation.y = side * 0.24;
    }
    const matEyeWhiteBright = trackMat(new THREE3.MeshStandardMaterial({
      color: 16777215,
      emissive: 16777215,
      emissiveIntensity: 0.24,
      roughness: 0.35,
      metalness: 0
    }));
    const eyeY = 0.155;
    const eyeX = 0.031;
    const eyeZ = faceZ(eyeX, eyeY);
    for (const side of [-1, 1]) {
      const eyeYaw = side * 0.24;
      const sclera = addMesh(new THREE3.BoxGeometry(0.044, 0.026, 0.012), matEyeWhiteBright, head, false);
      sclera.position.set(side * eyeX, eyeY, eyeZ - 0.0015);
      sclera.rotation.y = eyeYaw;
      const pupil = addMesh(new THREE3.BoxGeometry(0.013, 0.013, 0.006), matEyePupil, head, false);
      pupil.position.set(side * (eyeX + Math.sin(0.24) * 0.0048), eyeY, eyeZ - 0.0015 + Math.cos(0.24) * 0.0048);
      pupil.rotation.y = eyeYaw;
    }
    const matNoseShade = trackMat(new THREE3.MeshStandardMaterial({
      color: 13540735,
      roughness: 0.72,
      metalness: 0.02
    }));
    const matNoseUnder = trackMat(new THREE3.MeshStandardMaterial({
      color: 10252117,
      roughness: 0.85,
      metalness: 0.02
    }));
    const noseShape = new THREE3.Shape;
    noseShape.moveTo(0, 0.017);
    noseShape.lineTo(0, -0.014);
    noseShape.lineTo(0.032, -0.012);
    noseShape.closePath();
    const noseGeo = new THREE3.ExtrudeGeometry(noseShape, {
      depth: 0.022,
      bevelEnabled: false
    });
    noseGeo.rotateY(-Math.PI / 2);
    noseGeo.translate(0.011, 0, 0);
    const noseY = 0.123;
    const noseBaseZ = faceZ(0, noseY) - 0.004;
    const nose = addMesh(noseGeo, matNoseShade, head, true);
    nose.name = "Nose";
    nose.position.set(0, noseY, noseBaseZ);
    const noseUnder = addMesh(new THREE3.BoxGeometry(0.02, 0.004, 0.027), matNoseUnder, head, false);
    noseUnder.position.set(0, noseY - 0.014, noseBaseZ + 0.0145);
    const mouthY = 0.088;
    const mouth = addMesh(new THREE3.BoxGeometry(0.034, 0.0062, 0.012), matMouthLine, head, false);
    mouth.name = "Mouth";
    mouth.position.set(0, mouthY, faceZ(0, mouthY) - 0.0015);
    const capGroup = new THREE3.Group;
    capGroup.name = "PatrolCap";
    capGroup.position.set(0, 0.212, 0.002);
    capGroup.rotation.x = -0.08;
    head.add(capGroup);
    const capCrown = addMesh(new THREE3.CylinderGeometry(0.106, 0.109, 0.09, 28), matCamoCap, capGroup);
    capCrown.scale.set(0.95, 1, 1.04);
    capCrown.position.set(0, 0.042, 0);
    const capTopRim = addMesh(new THREE3.TorusGeometry(0.102, 0.011, 8, 28), matCamoCap, capGroup);
    capTopRim.rotation.x = Math.PI / 2;
    capTopRim.scale.set(0.95, 1.04, 0.85);
    capTopRim.position.set(0, 0.084, 0);
    const capTop = addMesh(new THREE3.CylinderGeometry(0.1, 0.1, 0.014, 24), matCamoCap, capGroup);
    capTop.scale.set(0.95, 1, 1.04);
    capTop.position.set(0, 0.084, 0);
    const capBand = addMesh(new THREE3.CylinderGeometry(0.111, 0.111, 0.016, 28), matOliveTrim, capGroup);
    capBand.scale.set(0.95, 1, 1.04);
    capBand.position.set(0, 0.002, 0);
    const visorShape = new THREE3.Shape;
    visorShape.moveTo(-0.088, 0);
    visorShape.quadraticCurveTo(0, 0.095, 0.088, 0);
    visorShape.lineTo(0.082, -0.02);
    visorShape.quadraticCurveTo(0, 0.015, -0.082, -0.02);
    visorShape.closePath();
    const visorGeo = new THREE3.ExtrudeGeometry(visorShape, {
      depth: 0.007,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
      curveSegments: 20
    });
    const vPos = visorGeo.attributes.position;
    for (let i = 0;i < vPos.count; i++) {
      const vx = vPos.getX(i);
      const vy = vPos.getY(i);
      vPos.setZ(i, vPos.getZ(i) - vx * vx * 2.1 - Math.max(0, vy) * 0.12);
    }
    visorGeo.computeVertexNormals();
    visorGeo.rotateX(Math.PI / 2 + 0.12);
    visorGeo.translate(0, 0.006, 0.098);
    addMesh(visorGeo, matCamoCap, capGroup);
    const buildLeg = (side) => {
      const upperPivot = new THREE3.Group;
      upperPivot.name = side === 1 ? "LeftHip" : "RightHip";
      upperPivot.position.set(side * 0.1, -0.045, 0);
      pelvis.add(upperPivot);
      const thigh = addMesh(new THREE3.CylinderGeometry(0.088, 0.072, 0.43, 20), matCamoPants, upperPivot);
      thigh.position.set(0, -0.215, 0);
      const cargo = addMesh(new THREE3.BoxGeometry(0.026, 0.145, 0.118), matCamoPants, upperPivot);
      cargo.position.set(side * 0.082, -0.22, -0.008);
      const cargoFlap = addMesh(new THREE3.BoxGeometry(0.03, 0.034, 0.122), matOliveTrim, upperPivot);
      cargoFlap.position.set(side * 0.083, -0.145, -0.008);
      const lowerPivot = new THREE3.Group;
      lowerPivot.name = side === 1 ? "LeftKnee" : "RightKnee";
      lowerPivot.position.set(0, -0.43, 0);
      upperPivot.add(lowerPivot);
      const kneeSphere = addMesh(new THREE3.SphereGeometry(0.072, 16, 12), matCamoPants, lowerPivot);
      kneeSphere.scale.set(0.96, 1, 1.02);
      const kneePad = addMesh(new THREE3.BoxGeometry(0.086, 0.105, 0.024), matOliveTrim, lowerPivot);
      kneePad.position.set(0, -0.015, 0.064);
      const shin = addMesh(new THREE3.CylinderGeometry(0.072, 0.068, 0.31, 20), matCamoPants, lowerPivot);
      shin.position.set(0, -0.155, -0.004);
      const cuff = addMesh(new THREE3.TorusGeometry(0.066, 0.014, 8, 20), matCamoPants, lowerPivot);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.285, -0.004);
      const endPivot = new THREE3.Group;
      endPivot.name = side === 1 ? "LeftAnkle" : "RightAnkle";
      endPivot.position.set(0, -0.37, 0);
      lowerPivot.add(endPivot);
      const bootShaft = addMesh(new THREE3.CylinderGeometry(0.062, 0.064, 0.135, 18), matBootBlackCuff, endPivot);
      bootShaft.position.set(0, 0.048, -0.008);
      const laceStrip = addMesh(new THREE3.BoxGeometry(0.036, 0.115, 0.022), matBootLeather, endPivot);
      laceStrip.position.set(0, 0.035, 0.05);
      laceStrip.rotation.x = -0.14;
      const vamp = addMesh(new THREE3.BoxGeometry(0.102, 0.074, 0.195), matBootLeather, endPivot);
      vamp.position.set(0, -0.034, 0.048);
      const toeCap = addMesh(new THREE3.SphereGeometry(0.052, 16, 12), matBootBlackCuff, endPivot);
      toeCap.scale.set(0.98, 0.72, 1.32);
      toeCap.position.set(0, -0.039, 0.132);
      const heelCounter = addMesh(new THREE3.BoxGeometry(0.104, 0.088, 0.088), matBootBlackCuff, endPivot);
      heelCounter.position.set(0, -0.028, -0.026);
      const soleMain = addMesh(new THREE3.BoxGeometry(0.112, 0.026, 0.258), matBootSole, endPivot);
      soleMain.position.set(0, -0.082, 0.062);
      const heelLug = addMesh(new THREE3.BoxGeometry(0.11, 0.014, 0.082), matBootSole, endPivot);
      heelLug.position.set(0, -0.088, -0.024);
      return {
        upperPivot,
        lowerPivot,
        endPivot,
        upperLength: 0.43,
        lowerLength: 0.37
      };
    };
    const buildArm = (side) => {
      const upperPivot = new THREE3.Group;
      upperPivot.name = side === 1 ? "LeftShoulder" : "RightShoulder";
      upperPivot.position.set(side * 0.235, 0.405, 0);
      spine.add(upperPivot);
      const shoulderCap = addMesh(new THREE3.SphereGeometry(0.072, 16, 12), matCamoJacket, upperPivot);
      shoulderCap.scale.set(0.96, 1.04, 0.96);
      const upperArm = addMesh(new THREE3.CylinderGeometry(0.066, 0.056, 0.3, 18), matCamoJacket, upperPivot);
      upperArm.position.set(0, -0.15, 0);
      const armPocket = addMesh(new THREE3.BoxGeometry(0.018, 0.092, 0.064), matOliveTrim, upperPivot);
      armPocket.position.set(side * 0.06, -0.125, 0);
      const lowerPivot = new THREE3.Group;
      lowerPivot.name = side === 1 ? "LeftElbow" : "RightElbow";
      lowerPivot.position.set(0, -0.3, 0);
      upperPivot.add(lowerPivot);
      const elbowCap = addMesh(new THREE3.SphereGeometry(0.054, 14, 10), matCamoJacket, lowerPivot);
      elbowCap.scale.set(0.96, 0.96, 1.02);
      const forearm = addMesh(new THREE3.CylinderGeometry(0.054, 0.044, 0.25, 18), matCamoJacket, lowerPivot);
      forearm.position.set(0, -0.125, 0);
      const wristCuff = addMesh(new THREE3.CylinderGeometry(0.048, 0.046, 0.028, 16), matOliveTrim, lowerPivot);
      wristCuff.position.set(0, -0.242, 0);
      const endPivot = new THREE3.Group;
      endPivot.name = side === 1 ? "LeftHand" : "RightHand";
      endPivot.position.set(0, -0.27, 0);
      lowerPivot.add(endPivot);
      const palm = addMesh(new THREE3.BoxGeometry(0.036, 0.072, 0.064), matSkin, endPivot);
      palm.position.set(0, -0.028, 0);
      const fingers = addMesh(new THREE3.BoxGeometry(0.032, 0.054, 0.058), matSkin, endPivot);
      fingers.position.set(-side * 0.008, -0.078, 0.004);
      fingers.rotation.z = side * -0.26;
      const thumb = addMesh(new THREE3.BoxGeometry(0.022, 0.044, 0.022), matSkin, endPivot);
      thumb.position.set(0, -0.036, 0.036);
      thumb.rotation.x = 0.42;
      return {
        upperPivot,
        lowerPivot,
        endPivot,
        upperLength: 0.3,
        lowerLength: 0.27
      };
    };
    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);
    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);
    return {
      root,
      pelvis,
      spine,
      head,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      backSlingGroup,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
      }
    };
  }

  // derived-src/soldier/createMP6Rifle.ts
  var THREE4 = __toESM(require_three());
  function createMP6Rifle(muzzleStarMap) {
    const root = new THREE4.Group;
    root.name = "MP6_AssaultRifle";
    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };
    const matReceiver = trackMat(new THREE4.MeshStandardMaterial({
      color: 1974565,
      roughness: 0.36,
      metalness: 0.68
    }));
    const matBarrel = trackMat(new THREE4.MeshStandardMaterial({
      color: 1514014,
      roughness: 0.24,
      metalness: 0.88
    }));
    const matPolymer = trackMat(new THREE4.MeshStandardMaterial({
      color: 1447963,
      roughness: 0.72,
      metalness: 0.12
    }));
    const matRubber = trackMat(new THREE4.MeshStandardMaterial({
      color: 1052947,
      roughness: 0.92,
      metalness: 0.04
    }));
    const matAccentMetal = trackMat(new THREE4.MeshStandardMaterial({
      color: 3488578,
      roughness: 0.3,
      metalness: 0.85
    }));
    const addMesh = (geo, mat, parent = root, castShadow = true) => {
      trackGeo(geo);
      const mesh = new THREE4.Mesh(geo, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const upperShape = new THREE4.Shape;
    upperShape.moveTo(-0.02, 0);
    upperShape.lineTo(0.02, 0);
    upperShape.lineTo(0.022, 0.042);
    upperShape.lineTo(0.014, 0.056);
    upperShape.lineTo(-0.014, 0.056);
    upperShape.lineTo(-0.022, 0.042);
    upperShape.closePath();
    const upperGeo = new THREE4.ExtrudeGeometry(upperShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2
    });
    upperGeo.translate(0, -0.012, -0.095);
    addMesh(upperGeo, matReceiver);
    const lowerGeo = new THREE4.BoxGeometry(0.036, 0.038, 0.175);
    const lower = addMesh(lowerGeo, matReceiver);
    lower.position.set(0, -0.024, -0.012);
    const magWellGeo = new THREE4.BoxGeometry(0.034, 0.05, 0.068);
    const magWell = addMesh(magWellGeo, matReceiver);
    magWell.position.set(0, -0.038, 0.072);
    magWell.rotation.x = 0.08;
    const port = addMesh(new THREE4.BoxGeometry(0.006, 0.018, 0.066), matAccentMetal);
    port.position.set(-0.021, 0.024, 0.025);
    const deflector = addMesh(new THREE4.BoxGeometry(0.01, 0.016, 0.018), matReceiver);
    deflector.position.set(-0.023, 0.022, -0.018);
    const chStem = addMesh(new THREE4.BoxGeometry(0.014, 0.008, 0.032), matAccentMetal);
    chStem.position.set(0, 0.041, -0.105);
    const chTab = addMesh(new THREE4.BoxGeometry(0.044, 0.01, 0.012), matAccentMetal);
    chTab.position.set(0, 0.041, -0.118);
    const selector = addMesh(new THREE4.BoxGeometry(0.044, 0.008, 0.018), matAccentMetal);
    selector.position.set(0, -0.018, -0.056);
    selector.rotation.x = -0.35;
    const topRail = addMesh(new THREE4.BoxGeometry(0.024, 0.008, 0.365), matBarrel);
    topRail.position.set(0, 0.051, 0.07);
    const railSlotGeo = trackGeo(new THREE4.BoxGeometry(0.026, 0.004, 0.007));
    for (let i = 0;i < 18; i++) {
      const notch = new THREE4.Mesh(railSlotGeo, matAccentMetal);
      notch.position.set(0, 0.056, -0.095 + i * 0.0195);
      notch.castShadow = false;
      root.add(notch);
    }
    const rearBase = addMesh(new THREE4.BoxGeometry(0.028, 0.026, 0.04), matBarrel);
    rearBase.position.set(0, 0.068, -0.062);
    const rearHoodL = addMesh(new THREE4.BoxGeometry(0.005, 0.024, 0.022), matBarrel);
    rearHoodL.position.set(0.01, 0.088, -0.062);
    const rearHoodR = addMesh(new THREE4.BoxGeometry(0.005, 0.024, 0.022), matBarrel);
    rearHoodR.position.set(-0.01, 0.088, -0.062);
    const rearHoodTop = addMesh(new THREE4.BoxGeometry(0.025, 0.005, 0.022), matBarrel);
    rearHoodTop.position.set(0, 0.098, -0.062);
    const opticBase = addMesh(new THREE4.BoxGeometry(0.026, 0.014, 0.052), matReceiver);
    opticBase.position.set(0, 0.063, 0.028);
    const opticTube = addMesh(new THREE4.CylinderGeometry(0.016, 0.016, 0.056, 16), matBarrel);
    opticTube.rotation.x = Math.PI / 2;
    opticTube.position.set(0, 0.08, 0.028);
    const opticLensMat = trackMat(new THREE4.MeshStandardMaterial({
      color: 2242632,
      roughness: 0.1,
      metalness: 0.9,
      emissive: 1057328,
      emissiveIntensity: 0.4
    }));
    const lensGeo = trackGeo(new THREE4.CircleGeometry(0.0125, 16));
    const frontLens = new THREE4.Mesh(lensGeo, opticLensMat);
    frontLens.position.set(0, 0.08, 0.0565);
    root.add(frontLens);
    const rearLens = new THREE4.Mesh(lensGeo, opticLensMat);
    rearLens.rotation.y = Math.PI;
    rearLens.position.set(0, 0.08, -0.0005);
    root.add(rearLens);
    const hgShape = new THREE4.Shape;
    hgShape.moveTo(-0.015, -0.026);
    hgShape.lineTo(0.015, -0.026);
    hgShape.lineTo(0.026, -0.014);
    hgShape.lineTo(0.026, 0.018);
    hgShape.lineTo(0.017, 0.032);
    hgShape.lineTo(-0.017, 0.032);
    hgShape.lineTo(-0.026, 0.018);
    hgShape.lineTo(-0.026, -0.014);
    hgShape.closePath();
    const hgGeo = new THREE4.ExtrudeGeometry(hgShape, {
      depth: 0.215,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.0025,
      bevelSegments: 2
    });
    hgGeo.translate(0, 0.012, 0.125);
    addMesh(hgGeo, matPolymer);
    const botRail = addMesh(new THREE4.BoxGeometry(0.02, 0.009, 0.195), matBarrel);
    botRail.position.set(0, -0.02, 0.232);
    const sideRailL = addMesh(new THREE4.BoxGeometry(0.008, 0.016, 0.17), matBarrel);
    sideRailL.position.set(0.03, 0.012, 0.235);
    const sideRailR = addMesh(new THREE4.BoxGeometry(0.008, 0.016, 0.17), matBarrel);
    sideRailR.position.set(-0.03, 0.012, 0.235);
    const ventGeo = trackGeo(new THREE4.BoxGeometry(0.056, 0.006, 0.016));
    for (let i = 0;i < 6; i++) {
      const vent = new THREE4.Mesh(ventGeo, matRubber);
      vent.position.set(0, 0.029, 0.155 + i * 0.03);
      vent.castShadow = false;
      root.add(vent);
    }
    const stubShape = new THREE4.Shape;
    stubShape.moveTo(0, 0);
    stubShape.lineTo(0.046, 0);
    stubShape.lineTo(0.026, -0.048);
    stubShape.lineTo(-0.004, -0.044);
    stubShape.closePath();
    const stubGeo = new THREE4.ExtrudeGeometry(stubShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2
    });
    stubGeo.rotateY(Math.PI / 2);
    stubGeo.translate(-0.012, -0.022, 0.25);
    addMesh(stubGeo, matRubber);
    const barrel = addMesh(new THREE4.CylinderGeometry(0.0095, 0.0115, 0.26, 16), matBarrel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.018, 0.415);
    const gasTube = addMesh(new THREE4.CylinderGeometry(0.0045, 0.0045, 0.25, 10), matAccentMetal);
    gasTube.rotation.x = Math.PI / 2;
    gasTube.position.set(0, 0.038, 0.27);
    const gasBlock = addMesh(new THREE4.BoxGeometry(0.022, 0.046, 0.032), matBarrel);
    gasBlock.position.set(0, 0.026, 0.372);
    const fsShape = new THREE4.Shape;
    fsShape.moveTo(-0.016, 0);
    fsShape.lineTo(0.018, 0);
    fsShape.lineTo(0.007, 0.056);
    fsShape.lineTo(-0.006, 0.056);
    fsShape.closePath();
    const fsGeo = new THREE4.ExtrudeGeometry(fsShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.0015,
      bevelSize: 0.0015,
      bevelSegments: 1
    });
    fsGeo.rotateY(Math.PI / 2);
    fsGeo.translate(-0.007, 0.04, 0.372);
    addMesh(fsGeo, matBarrel);
    const fsEarL = addMesh(new THREE4.BoxGeometry(0.003, 0.018, 0.016), matBarrel);
    fsEarL.position.set(0.0085, 0.098, 0.372);
    const fsEarR = addMesh(new THREE4.BoxGeometry(0.003, 0.018, 0.016), matBarrel);
    fsEarR.position.set(-0.0085, 0.098, 0.372);
    const fsPost = addMesh(new THREE4.CylinderGeometry(0.0015, 0.002, 0.014, 8), matAccentMetal);
    fsPost.position.set(0, 0.097, 0.372);
    const muzzleBase = addMesh(new THREE4.CylinderGeometry(0.0135, 0.0125, 0.056, 12), matBarrel);
    muzzleBase.rotation.x = Math.PI / 2;
    muzzleBase.position.set(0, 0.018, 0.562);
    const muzzleRing = addMesh(new THREE4.TorusGeometry(0.013, 0.0028, 8, 16), matAccentMetal);
    muzzleRing.position.set(0, 0.018, 0.588);
    const bore = addMesh(new THREE4.CircleGeometry(0.0065, 12), trackMat(new THREE4.MeshBasicMaterial({ color: 328966 })), root, false);
    bore.position.set(0, 0.018, 0.591);
    const magShape = new THREE4.Shape;
    magShape.moveTo(0, 0);
    magShape.lineTo(0.056, 0);
    magShape.quadraticCurveTo(0.068, -0.095, 0.096, -0.175);
    magShape.lineTo(0.044, -0.188);
    magShape.quadraticCurveTo(0.016, -0.098, 0, 0);
    const magGeo = new THREE4.ExtrudeGeometry(magShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2
    });
    magGeo.rotateY(-Math.PI / 2);
    magGeo.translate(0.012, -0.048, 0.046);
    addMesh(magGeo, matPolymer);
    const magPlate = addMesh(new THREE4.BoxGeometry(0.028, 0.01, 0.058), matRubber);
    magPlate.position.set(0, -0.23, 0.115);
    magPlate.rotation.x = -0.26;
    const gripShape = new THREE4.Shape;
    gripShape.moveTo(-0.018, 0);
    gripShape.lineTo(0.022, 0);
    gripShape.lineTo(0.006, -0.105);
    gripShape.lineTo(-0.036, -0.102);
    gripShape.closePath();
    const gripGeo = new THREE4.ExtrudeGeometry(gripShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.0025,
      bevelSegments: 2
    });
    gripGeo.rotateY(-Math.PI / 2);
    gripGeo.translate(0.012, -0.036, -0.032);
    addMesh(gripGeo, matRubber);
    const guardBot = addMesh(new THREE4.BoxGeometry(0.01, 0.005, 0.05), matReceiver);
    guardBot.position.set(0, -0.072, 0.012);
    const guardFront = addMesh(new THREE4.BoxGeometry(0.01, 0.034, 0.006), matReceiver);
    guardFront.position.set(0, -0.057, 0.035);
    const trigger = addMesh(new THREE4.BoxGeometry(0.005, 0.024, 0.006), matAccentMetal);
    trigger.position.set(0, -0.054, 0.002);
    trigger.rotation.x = 0.25;
    const bufferTube = addMesh(new THREE4.CylinderGeometry(0.016, 0.016, 0.175, 16), matBarrel);
    bufferTube.rotation.x = Math.PI / 2;
    bufferTube.position.set(0, 0.016, -0.185);
    const stockShape = new THREE4.Shape;
    stockShape.moveTo(0, 0.036);
    stockShape.lineTo(0.145, 0.036);
    stockShape.lineTo(0.15, -0.088);
    stockShape.lineTo(0.105, -0.088);
    stockShape.lineTo(0.01, -0.018);
    stockShape.lineTo(0, 0);
    stockShape.closePath();
    const stockGeo = new THREE4.ExtrudeGeometry(stockShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2
    });
    stockGeo.rotateY(Math.PI / 2);
    stockGeo.translate(-0.014, 0, -0.148);
    addMesh(stockGeo, matPolymer);
    const cheek = addMesh(new THREE4.BoxGeometry(0.036, 0.012, 0.115), matRubber);
    cheek.position.set(0, 0.038, -0.232);
    const pad = addMesh(new THREE4.BoxGeometry(0.038, 0.132, 0.018), matRubber);
    pad.position.set(0, -0.026, -0.304);
    const rearSwivel = addMesh(new THREE4.TorusGeometry(0.009, 0.0022, 6, 12), matAccentMetal);
    rearSwivel.rotation.y = Math.PI / 2;
    rearSwivel.position.set(0.018, -0.048, -0.268);
    const frontSwivel = addMesh(new THREE4.TorusGeometry(0.009, 0.0022, 6, 12), matAccentMetal);
    frontSwivel.rotation.y = Math.PI / 2;
    frontSwivel.position.set(0.02, -0.002, 0.365);
    const muzzleFlashGroup = new THREE4.Group;
    muzzleFlashGroup.name = "MP6_MuzzleFlash";
    muzzleFlashGroup.position.set(0, 0.018, 0.598);
    muzzleFlashGroup.visible = false;
    root.add(muzzleFlashGroup);
    const outerConeMat = trackMat(new THREE4.MeshBasicMaterial({
      color: 16743188,
      transparent: true,
      opacity: 0.9,
      blending: THREE4.AdditiveBlending,
      depthWrite: false,
      side: THREE4.DoubleSide,
      toneMapped: false
    }));
    const innerConeMat = trackMat(new THREE4.MeshBasicMaterial({
      color: 16770140,
      transparent: true,
      opacity: 0.96,
      blending: THREE4.AdditiveBlending,
      depthWrite: false,
      side: THREE4.DoubleSide,
      toneMapped: false
    }));
    const coreConeMat = trackMat(new THREE4.MeshBasicMaterial({
      color: 16776160,
      transparent: true,
      opacity: 1,
      blending: THREE4.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    const starMat = trackMat(new THREE4.MeshBasicMaterial({
      map: muzzleStarMap,
      color: 16763989,
      transparent: true,
      opacity: 0.98,
      blending: THREE4.AdditiveBlending,
      depthWrite: false,
      side: THREE4.DoubleSide,
      toneMapped: false
    }));
    const outerConeGeo = trackGeo(new THREE4.ConeGeometry(0.088, 0.34, 12, 1, true));
    outerConeGeo.rotateX(Math.PI / 2);
    outerConeGeo.translate(0, 0, 0.16);
    const outerCone = new THREE4.Mesh(outerConeGeo, outerConeMat);
    muzzleFlashGroup.add(outerCone);
    const innerConeGeo = trackGeo(new THREE4.ConeGeometry(0.052, 0.22, 10, 1, true));
    innerConeGeo.rotateX(Math.PI / 2);
    innerConeGeo.translate(0, 0, 0.1);
    const innerCone = new THREE4.Mesh(innerConeGeo, innerConeMat);
    muzzleFlashGroup.add(innerCone);
    const coreConeGeo = trackGeo(new THREE4.ConeGeometry(0.028, 0.12, 8));
    coreConeGeo.rotateX(Math.PI / 2);
    coreConeGeo.translate(0, 0, 0.055);
    const coreCone = new THREE4.Mesh(coreConeGeo, coreConeMat);
    muzzleFlashGroup.add(coreCone);
    const frontStarGeo = trackGeo(new THREE4.PlaneGeometry(0.29, 0.29));
    const frontStar = new THREE4.Mesh(frontStarGeo, starMat);
    frontStar.position.set(0, 0, 0.015);
    muzzleFlashGroup.add(frontStar);
    const sideStarGeo = trackGeo(new THREE4.PlaneGeometry(0.32, 0.18));
    const sideStarA = new THREE4.Mesh(sideStarGeo, starMat);
    sideStarA.rotation.y = Math.PI / 2;
    sideStarA.position.set(0, 0, 0.1);
    muzzleFlashGroup.add(sideStarA);
    const sideStarB = new THREE4.Mesh(sideStarGeo, starMat);
    sideStarB.rotation.z = Math.PI / 2;
    sideStarB.rotation.y = Math.PI / 2;
    sideStarB.position.set(0, 0, 0.1);
    muzzleFlashGroup.add(sideStarB);
    const flashLight = new THREE4.PointLight(16753720, 0, 4.8, 2);
    flashLight.position.set(0, 0.02, 0.68);
    root.add(flashLight);
    const setMuzzleFlash = (intensity, shotSeed) => {
      const clamped = THREE4.MathUtils.clamp(intensity, 0, 1);
      if (clamped <= 0.02) {
        muzzleFlashGroup.visible = false;
        flashLight.intensity = 0;
        return;
      }
      muzzleFlashGroup.visible = true;
      const scaleJitter = 0.88 + Math.sin(shotSeed * 19.7) * 0.24;
      const zLen = (0.72 + clamped * 0.58) * scaleJitter;
      const xySpread = (0.68 + clamped * 0.52) * scaleJitter;
      muzzleFlashGroup.scale.set(xySpread, xySpread, zLen);
      muzzleFlashGroup.rotation.z = shotSeed * 2.39996;
      outerConeMat.opacity = 0.92 * clamped;
      innerConeMat.opacity = 0.98 * clamped;
      coreConeMat.opacity = clamped;
      starMat.opacity = 0.98 * clamped;
      flashLight.intensity = 16 * clamped * clamped;
    };
    return {
      root,
      rightGripLocal: new THREE4.Vector3(0, -0.088, -0.045),
      leftGripLocal: new THREE4.Vector3(0, -0.015, 0.235),
      stockPadLocal: new THREE4.Vector3(0, 0.008, -0.305),
      muzzleTipLocal: new THREE4.Vector3(0, 0.018, 0.598),
      setMuzzleFlash,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
      }
    };
  }

  // derived-src/soldier/animationController.ts
  var THREE5 = __toESM(require_three());
  var PHASE_DURATIONS = {
    walk: 4,
    toShoot: 1.05,
    shoot: 4,
    toWalk: 1.05
  };
  var TOTAL_LOOP_DURATION = PHASE_DURATIONS.walk + PHASE_DURATIONS.toShoot + PHASE_DURATIONS.shoot + PHASE_DURATIONS.toWalk;
  var SHOT_INTERVAL = 0.56;
  var FLASH_DURATION = 0.1;
  var STRIDE_HALF = 0.255;
  var SWING_LIFT_HEIGHT = 0.23;
  var WALK_CYCLE_RATE = 1.05;
  var FOOT_SOLE_DROP = 0.095;
  var HEEL_Z = -0.065;
  var TOE_Z = 0.155;
  var HEEL_PITCH = -0.27;
  var TOE_PITCH = 0.34;
  var _backPosLocal = new THREE5.Vector3(0.01, 0.275, -0.186);
  var _backQuatLocal = new THREE5.Quaternion;
  var _shootPosRoot = new THREE5.Vector3(-0.13, 1.405, 0.295);
  var _shootQuatRoot = new THREE5.Quaternion;
  var _rZ = new THREE5.Vector3;
  var _rX = new THREE5.Vector3;
  var _rY = new THREE5.Vector3;
  var _basisMat = new THREE5.Matrix4;
  var _backPosWorld = new THREE5.Vector3;
  var _backQuatWorld = new THREE5.Quaternion;
  var _spineWorldQuat = new THREE5.Quaternion;
  var _shootPosWorld = new THREE5.Vector3;
  var _shootQuatWorld = new THREE5.Quaternion;
  var _rootWorldQuat = new THREE5.Quaternion;
  var _currPosWorld = new THREE5.Vector3;
  var _currQuatWorld = new THREE5.Quaternion;
  var _recoilQuat = new THREE5.Quaternion;
  var _axisX = new THREE5.Vector3(1, 0, 0);
  var _axisY = new THREE5.Vector3(0, 1, 0);
  var _arcOffsetRoot = new THREE5.Vector3;
  var _rightGripWorld = new THREE5.Vector3;
  var _leftGripWorld = new THREE5.Vector3;
  var _rightElbowPole = new THREE5.Vector3;
  var _leftElbowPole = new THREE5.Vector3;
  var _handLeftLocal = new THREE5.Vector3(0, -0.015, 0.18);
  var _footTargetWorld = new THREE5.Vector3;
  var _kneePoleWorld = new THREE5.Vector3;
  var _lowerWorldQuatInv = new THREE5.Quaternion;
  var _desiredFootWorldQuat = new THREE5.Quaternion;
  var _pitchQuat = new THREE5.Quaternion;
  var _yawQuat = new THREE5.Quaternion;
  function initializeFixedPoses() {
    _rZ.set(0.62, -0.785, -0.025).normalize();
    _rX.set(-0.03, -0.02, -0.999).normalize();
    _rY.crossVectors(_rZ, _rX).normalize();
    _rX.crossVectors(_rY, _rZ).normalize();
    _basisMat.makeBasis(_rX, _rY, _rZ);
    _backQuatLocal.setFromRotationMatrix(_basisMat);
    _shootQuatRoot.identity();
  }
  initializeFixedPoses();
  function easeInOutCubic(t) {
    const x = THREE5.MathUtils.clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function smoothstep(edge0, edge1, x) {
    const t = THREE5.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function sampleWalkFoot(rawU) {
    const u = (rawU % 1 + 1) % 1;
    if (u < 0.5) {
      const s = u / 0.5;
      const z = THREE5.MathUtils.lerp(STRIDE_HALF, -STRIDE_HALF, s);
      let pitch = 0;
      let ankleY = FOOT_SOLE_DROP;
      if (s < 0.14) {
        const k = 1 - s / 0.14;
        pitch = HEEL_PITCH * k;
        ankleY = FOOT_SOLE_DROP * Math.cos(pitch) + HEEL_Z * Math.sin(pitch);
      } else if (s > 0.78) {
        const k = (s - 0.78) / 0.22;
        pitch = TOE_PITCH * smoothstep(0, 1, k);
        ankleY = FOOT_SOLE_DROP * Math.cos(pitch) + TOE_Z * Math.sin(pitch);
      }
      const stanceHeight = 1 - Math.abs(s - 0.5) * 2;
      return { z, ankleY, pitch, stanceHeight };
    }
    const s = (u - 0.5) / 0.5;
    const z = THREE5.MathUtils.lerp(-STRIDE_HALF, STRIDE_HALF, smoothstep(0, 1, s));
    const lift = Math.sin(s * Math.PI);
    const groundLift = lift * SWING_LIFT_HEIGHT;
    let pitch;
    if (s < 0.35) {
      pitch = THREE5.MathUtils.lerp(TOE_PITCH, 0.06, smoothstep(0, 0.35, s));
    } else if (s < 0.72) {
      pitch = THREE5.MathUtils.lerp(0.06, -0.06, (s - 0.35) / 0.37);
    } else {
      pitch = THREE5.MathUtils.lerp(-0.06, HEEL_PITCH, smoothstep(0.72, 1, s));
    }
    const clearanceOffset = pitch >= 0 ? FOOT_SOLE_DROP * Math.cos(pitch) + TOE_Z * Math.sin(pitch) : FOOT_SOLE_DROP * Math.cos(pitch) + HEEL_Z * Math.sin(pitch);
    return {
      z,
      ankleY: clearanceOffset + groundLift,
      pitch,
      stanceHeight: 0
    };
  }
  function applyFootWorldOrientation(soldierRoot, leg, pitch, yaw) {
    if (!leg.lowerPivot.parent)
      return;
    leg.lowerPivot.updateWorldMatrix(true, false);
    leg.lowerPivot.getWorldQuaternion(_lowerWorldQuatInv).invert();
    soldierRoot.getWorldQuaternion(_rootWorldQuat);
    _yawQuat.setFromAxisAngle(_axisY, yaw);
    _pitchQuat.setFromAxisAngle(_axisX, pitch);
    _desiredFootWorldQuat.copy(_rootWorldQuat).multiply(_yawQuat).multiply(_pitchQuat);
    leg.endPivot.quaternion.copy(_lowerWorldQuatInv).multiply(_desiredFootWorldQuat);
  }

  class SoldierAnimationController {
    soldier;
    rifle;
    onPhaseChange;
    autoElapsed = 0;
    gaitTime = 0;
    shootClock = 0;
    shootBlend = 0;
    mode = "auto";
    paused = false;
    recoilKick = 0;
    lastShotIndex = -1;
    currentFlash = 0;
    currentShotSeed = 0;
    lastLabel = "";
    constructor(soldier, rifle, onPhaseChange) {
      this.soldier = soldier;
      this.rifle = rifle;
      this.onPhaseChange = onPhaseChange;
    }
    getMode() {
      return this.mode;
    }
    isPaused() {
      return this.paused;
    }
    setMode(nextMode) {
      this.mode = nextMode;
      if (nextMode === "auto") {
        if (this.shootBlend > 0.5) {
          this.autoElapsed = PHASE_DURATIONS.walk + PHASE_DURATIONS.toShoot;
        } else {
          this.autoElapsed = 0;
        }
        this.lastShotIndex = -1;
      } else if (nextMode === "shoot") {
        this.shootClock = 0;
        this.lastShotIndex = -1;
      }
      this.emitStatus(true);
    }
    setPaused(nextPaused) {
      if (this.paused === nextPaused)
        return;
      this.paused = nextPaused;
      this.emitStatus(true);
    }
    reset() {
      this.autoElapsed = 0;
      this.gaitTime = 0.22;
      this.shootClock = 0;
      this.shootBlend = 0;
      this.mode = "auto";
      this.paused = false;
      this.recoilKick = 0;
      this.lastShotIndex = -1;
      this.currentFlash = 0;
      this.currentShotSeed = 0;
      this.lastLabel = "";
      this.applyPose(0);
      this.emitStatus(true);
    }
    update(delta) {
      if (this.paused) {
        return;
      }
      const dt = Math.min(delta, 0.05);
      this.applyPose(dt);
      this.emitStatus(false);
    }
    getCurrentPhase() {
      if (this.mode === "auto") {
        const t1 = PHASE_DURATIONS.walk;
        const t2 = t1 + PHASE_DURATIONS.toShoot;
        const t3 = t2 + PHASE_DURATIONS.shoot;
        if (this.autoElapsed < t1)
          return "walk";
        if (this.autoElapsed < t2)
          return "toShoot";
        if (this.autoElapsed < t3)
          return "shoot";
        return "toWalk";
      }
      if (this.mode === "walk") {
        return this.shootBlend <= 0.02 ? "walk" : "toWalk";
      }
      return this.shootBlend >= 0.98 ? "shoot" : "toShoot";
    }
    resolveLabel(phase) {
      if (this.paused)
        return "PAUSED";
      switch (phase) {
        case "walk":
          return "WALK - GUN ON BACK";
        case "toShoot":
          return "READYING WEAPON";
        case "shoot":
          return "ATTACK / SHOOT";
        case "toWalk":
          return "STOWING WEAPON";
      }
    }
    emitStatus(force) {
      const phase = this.getCurrentPhase();
      const label = this.resolveLabel(phase);
      if (!force && label === this.lastLabel)
        return;
      this.lastLabel = label;
      this.onPhaseChange?.({
        phase,
        mode: this.mode,
        paused: this.paused,
        label
      });
    }
    applyPose(dt) {
      this.gaitTime += dt * WALK_CYCLE_RATE;
      let targetBlend = 0;
      let isActivelyShooting = false;
      if (this.mode === "auto") {
        this.autoElapsed = (this.autoElapsed + dt) % TOTAL_LOOP_DURATION;
        const t1 = PHASE_DURATIONS.walk;
        const t2 = t1 + PHASE_DURATIONS.toShoot;
        const t3 = t2 + PHASE_DURATIONS.shoot;
        if (this.autoElapsed < t1) {
          this.shootBlend = 0;
          targetBlend = 0;
        } else if (this.autoElapsed < t2) {
          const p = (this.autoElapsed - t1) / PHASE_DURATIONS.toShoot;
          this.shootBlend = easeInOutCubic(p);
          targetBlend = 1;
        } else if (this.autoElapsed < t3) {
          this.shootBlend = 1;
          targetBlend = 1;
          isActivelyShooting = true;
        } else {
          const p = (this.autoElapsed - t3) / PHASE_DURATIONS.toWalk;
          this.shootBlend = 1 - easeInOutCubic(p);
          targetBlend = 0;
        }
      } else if (this.mode === "walk") {
        targetBlend = 0;
        if (dt > 0) {
          const step = dt / 0.72;
          this.shootBlend = Math.max(0, this.shootBlend - step);
        }
      } else {
        targetBlend = 1;
        if (dt > 0) {
          const step = dt / 0.72;
          this.shootBlend = Math.min(1, this.shootBlend + step);
        }
        if (this.shootBlend >= 0.96) {
          isActivelyShooting = true;
        }
      }
      const shootWeight = smoothstep(0, 1, this.shootBlend);
      const walkWeight = 1 - shootWeight;
      const isTransitioning = this.shootBlend > 0.01 && this.shootBlend < 0.99;
      const arcWeight = isTransitioning ? Math.sin(this.shootBlend * Math.PI) : 0;
      let flashIntensity = 0;
      let shotSeed = this.currentShotSeed;
      if (isActivelyShooting) {
        if (this.mode === "auto") {
          const t2 = PHASE_DURATIONS.walk + PHASE_DURATIONS.toShoot;
          this.shootClock = Math.max(0, this.autoElapsed - t2);
        } else {
          this.shootClock += dt;
        }
        const shotIdx = Math.floor((this.shootClock + 0.001) / SHOT_INTERVAL);
        const timeSinceShot = this.shootClock - shotIdx * SHOT_INTERVAL;
        if (shotIdx > this.lastShotIndex) {
          if (this.lastShotIndex >= 0 || timeSinceShot < 0.12) {
            this.recoilKick = 1;
          }
          this.lastShotIndex = shotIdx;
        }
        if (timeSinceShot >= 0 && timeSinceShot < FLASH_DURATION) {
          const flashT = 1 - timeSinceShot / FLASH_DURATION;
          flashIntensity = Math.pow(flashT, 0.55);
          shotSeed = shotIdx % 17 + 1.37;
        }
      } else {
        this.lastShotIndex = -1;
        if (targetBlend === 0) {
          this.shootClock = 0;
        }
      }
      this.currentFlash = flashIntensity;
      this.currentShotSeed = shotSeed;
      const dampFactor = dt > 0 ? Math.exp(-15 * dt) : 1;
      this.recoilKick *= dampFactor;
      if (this.recoilKick < 0.002)
        this.recoilKick = 0;
      const { pelvis, spine, head, leftLeg, rightLeg, leftArm, rightArm, backSlingGroup } = this.soldier;
      const uL = this.gaitTime % 1;
      const uR = (this.gaitTime + 0.5) % 1;
      const leftFoot = sampleWalkFoot(uL);
      const rightFoot = sampleWalkFoot(uR);
      const activeStanceH = Math.max(leftFoot.stanceHeight, rightFoot.stanceHeight);
      const walkPelvisY = 0.875 + activeStanceH * 0.04;
      const walkPhaseRad = uL * Math.PI * 2;
      const walkSwayX = Math.cos(walkPhaseRad) * 0.022;
      const strideWave = Math.cos(walkPhaseRad);
      const walkHipRotY = strideWave * 0.09;
      const walkHipRotZ = -walkSwayX * 0.7;
      const walkSpineRotY = -strideWave * 0.11;
      const walkSpineRotX = 0.045;
      const walkLeftShoulderX = strideWave * 0.42;
      const walkRightShoulderX = -strideWave * 0.42;
      const walkLeftElbowX = -0.24 - Math.max(0, -strideWave) * 0.28;
      const walkRightElbowX = -0.24 - Math.max(0, strideWave) * 0.28;
      const breath = Math.sin(this.gaitTime * 2.1) * 0.005;
      const shootPelvisY = 0.905 + breath;
      const shootHipRotY = -0.26;
      const shootSpineRotY = -0.22;
      const shootSpineRotX = 0.1 - this.recoilKick * 0.045;
      pelvis.position.set(THREE5.MathUtils.lerp(walkSwayX, 0, shootWeight), THREE5.MathUtils.lerp(walkPelvisY, shootPelvisY, shootWeight), THREE5.MathUtils.lerp(0, -0.02, shootWeight));
      pelvis.rotation.set(0, THREE5.MathUtils.lerp(walkHipRotY, shootHipRotY, shootWeight), THREE5.MathUtils.lerp(walkHipRotZ, 0, shootWeight));
      spine.rotation.set(THREE5.MathUtils.lerp(walkSpineRotX, shootSpineRotX, shootWeight), THREE5.MathUtils.lerp(walkSpineRotY, shootSpineRotY, shootWeight), THREE5.MathUtils.lerp(0, -0.04, shootWeight));
      head.rotation.set(THREE5.MathUtils.lerp(-0.02, -0.03 + this.recoilKick * 0.03, shootWeight), THREE5.MathUtils.lerp(strideWave * 0.025, 0.46, shootWeight), THREE5.MathUtils.lerp(0, 0.075, shootWeight));
      leftArm.upperPivot.rotation.set(walkLeftShoulderX * walkWeight, 0, 0.13);
      leftArm.lowerPivot.rotation.set(walkLeftElbowX * walkWeight - 0.14 * shootWeight, 0, 0);
      leftArm.endPivot.rotation.set(0, 0, 0);
      rightArm.upperPivot.rotation.set(walkRightShoulderX * walkWeight, 0, -0.13);
      rightArm.lowerPivot.rotation.set(walkRightElbowX * walkWeight - 0.14 * shootWeight, 0, 0);
      rightArm.endPivot.rotation.set(0, 0, 0);
      backSlingGroup.visible = shootWeight < 0.35;
      this.soldier.root.updateMatrixWorld(true);
      const leftAnkleX = THREE5.MathUtils.lerp(0.105, 0.14, shootWeight);
      const leftAnkleY = THREE5.MathUtils.lerp(leftFoot.ankleY, FOOT_SOLE_DROP, shootWeight);
      const leftAnkleZ = THREE5.MathUtils.lerp(leftFoot.z, 0.21, shootWeight);
      const leftFootPitch = THREE5.MathUtils.lerp(leftFoot.pitch, 0, shootWeight);
      const leftFootYaw = THREE5.MathUtils.lerp(0.03, -0.06, shootWeight);
      _footTargetWorld.set(leftAnkleX, leftAnkleY, leftAnkleZ);
      this.soldier.root.localToWorld(_footTargetWorld);
      _kneePoleWorld.set(leftAnkleX + 0.03, 0.56, leftAnkleZ + 0.85);
      this.soldier.root.localToWorld(_kneePoleWorld);
      solveLegIKWorld(leftLeg, _footTargetWorld, _kneePoleWorld);
      applyFootWorldOrientation(this.soldier.root, leftLeg, leftFootPitch, leftFootYaw);
      const rightAnkleX = THREE5.MathUtils.lerp(-0.105, -0.15, shootWeight);
      const rightAnkleY = THREE5.MathUtils.lerp(rightFoot.ankleY, FOOT_SOLE_DROP, shootWeight);
      const rightAnkleZ = THREE5.MathUtils.lerp(rightFoot.z, -0.19, shootWeight);
      const rightFootPitch = THREE5.MathUtils.lerp(rightFoot.pitch, 0, shootWeight);
      const rightFootYaw = THREE5.MathUtils.lerp(-0.03, -0.34, shootWeight);
      _footTargetWorld.set(rightAnkleX, rightAnkleY, rightAnkleZ);
      this.soldier.root.localToWorld(_footTargetWorld);
      _kneePoleWorld.set(rightAnkleX - 0.03, 0.56, rightAnkleZ + 0.85);
      this.soldier.root.localToWorld(_kneePoleWorld);
      solveLegIKWorld(rightLeg, _footTargetWorld, _kneePoleWorld);
      applyFootWorldOrientation(this.soldier.root, rightLeg, rightFootPitch, rightFootYaw);
      _backPosWorld.copy(_backPosLocal);
      spine.localToWorld(_backPosWorld);
      spine.getWorldQuaternion(_spineWorldQuat);
      _backQuatWorld.copy(_spineWorldQuat).multiply(_backQuatLocal);
      _shootPosWorld.copy(_shootPosRoot);
      if (this.recoilKick > 0) {
        _shootPosWorld.z -= this.recoilKick * 0.048;
        _shootPosWorld.y += this.recoilKick * 0.012;
      }
      _shootPosWorld.y += breath * 0.4;
      this.soldier.root.localToWorld(_shootPosWorld);
      this.soldier.root.getWorldQuaternion(_rootWorldQuat);
      _recoilQuat.setFromAxisAngle(_axisX, -this.recoilKick * 0.075);
      _shootQuatWorld.copy(_rootWorldQuat).multiply(_shootQuatRoot).multiply(_recoilQuat);
      _currPosWorld.lerpVectors(_backPosWorld, _shootPosWorld, shootWeight);
      if (arcWeight > 0.001) {
        _arcOffsetRoot.set(-0.34 * arcWeight, 0.075 * arcWeight, 0.04 * arcWeight);
        _arcOffsetRoot.applyQuaternion(_rootWorldQuat);
        _currPosWorld.add(_arcOffsetRoot);
      }
      _currQuatWorld.slerpQuaternions(_backQuatWorld, _shootQuatWorld, shootWeight);
      this.rifle.root.position.copy(_currPosWorld);
      this.rifle.root.quaternion.copy(_currQuatWorld);
      this.rifle.root.updateMatrixWorld(true);
      const ikRightWeight = smoothstep(0.18, 0.72, shootWeight);
      const ikLeftWeight = smoothstep(0.42, 0.88, shootWeight);
      if (ikRightWeight > 0.001) {
        _rightGripWorld.copy(this.rifle.rightGripLocal);
        this.rifle.root.localToWorld(_rightGripWorld);
        _rightElbowPole.set(-0.48, 1.12, -0.05);
        this.soldier.root.localToWorld(_rightElbowPole);
        solveArmIKWorld(rightArm, _rightGripWorld, _rightElbowPole, ikRightWeight);
        rightArm.endPivot.rotation.set(0.2 * ikRightWeight, 0, -0.25 * ikRightWeight);
      }
      if (ikLeftWeight > 0.001) {
        _leftGripWorld.copy(_handLeftLocal);
        this.rifle.root.localToWorld(_leftGripWorld);
        _leftElbowPole.set(0.32, 1.04, 0.25);
        this.soldier.root.localToWorld(_leftElbowPole);
        solveArmIKWorld(leftArm, _leftGripWorld, _leftElbowPole, ikLeftWeight);
        leftArm.endPivot.rotation.set(0.15 * ikLeftWeight, -0.25 * ikLeftWeight, 0.6 * ikLeftWeight);
      }
      this.rifle.setMuzzleFlash(this.currentFlash, this.currentShotSeed);
    }
  }

  // derived-src/soldier/textures.ts
  var THREE6 = __toESM(require_three());
  function createRng2(seed) {
    let state = seed >>> 0;
    return () => {
      state += 1831565813;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function drawWrappedBlotch(ctx, size, cx, cy, rx, ry, rotation, color, rng) {
    const lobes = 7 + Math.floor(rng() * 5);
    const points = [];
    for (let i = 0;i < lobes; i++) {
      const angle = i / lobes * Math.PI * 2;
      const radiusScale = 0.62 + rng() * 0.62;
      const lx = Math.cos(angle) * rx * radiusScale;
      const ly = Math.sin(angle) * ry * radiusScale;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      points.push({
        x: lx * cosR - ly * sinR,
        y: lx * sinR + ly * cosR
      });
    }
    ctx.fillStyle = color;
    for (let ox = -1;ox <= 1; ox++) {
      for (let oy = -1;oy <= 1; oy++) {
        const px = cx + ox * size;
        const py = cy + oy * size;
        if (px < -rx * 2.2 || px > size + rx * 2.2 || py < -ry * 2.2 || py > size + ry * 2.2) {
          continue;
        }
        ctx.beginPath();
        const last = points[points.length - 1];
        const first = points[0];
        ctx.moveTo(px + (last.x + first.x) * 0.5, py + (last.y + first.y) * 0.5);
        for (let i = 0;i < points.length; i++) {
          const curr = points[i];
          const next = points[(i + 1) % points.length];
          ctx.quadraticCurveTo(px + curr.x, py + curr.y, px + (curr.x + next.x) * 0.5, py + (curr.y + next.y) * 0.5);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  function createCamoCanvas(size, seed) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng2(seed);
    ctx.fillStyle = "#5e6b43";
    ctx.fillRect(0, 0, size, size);
    const layers = [
      { color: "#8f845e", count: 26, minR: 34, maxR: 72, stretch: 1.55 },
      { color: "#4f3d28", count: 28, minR: 28, maxR: 62, stretch: 1.65 },
      { color: "#2b3922", count: 24, minR: 26, maxR: 58, stretch: 1.5 },
      { color: "#727c51", count: 16, minR: 20, maxR: 46, stretch: 1.4 },
      { color: "#242c1c", count: 18, minR: 16, maxR: 38, stretch: 1.8 },
      { color: "#a09369", count: 14, minR: 14, maxR: 32, stretch: 1.6 }
    ];
    for (const layer of layers) {
      for (let i = 0;i < layer.count; i++) {
        const cx = rng() * size;
        const cy = rng() * size;
        const rx = layer.minR + rng() * (layer.maxR - layer.minR);
        const ry = rx / (0.85 + rng() * layer.stretch);
        const rotation = rng() * Math.PI;
        drawWrappedBlotch(ctx, size, cx, cy, rx, ry, rotation, layer.color, rng);
      }
    }
    ctx.strokeStyle = "rgba(0, 0, 0, 0.065)";
    ctx.lineWidth = 1;
    const ripStep = 16;
    for (let i = 0;i < size; i += ripStep) {
      ctx.beginPath();
      ctx.moveTo(i + 0.5, 0);
      ctx.lineTo(i + 0.5, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i + 0.5);
      ctx.lineTo(size, i + 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
    for (let y = 0;y < size; y += 4) {
      for (let x = y / 4 % 2 === 0 ? 0 : 2;x < size; x += 4) {
        ctx.fillRect(x, y, 2, 1);
      }
    }
    return canvas;
  }
  function createFabricBumpCanvas(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng2(99173);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0;y < size; y += 2) {
      for (let x = 0;x < size; x += 2) {
        const n = ((x + y) % 4 === 0 ? 18 : -16) + Math.floor((rng() - 0.5) * 14);
        const v = Math.max(0, Math.min(255, 128 + n));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.strokeStyle = "rgba(205, 205, 205, 0.45)";
    ctx.lineWidth = 1.5;
    for (let i = 0;i < size; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    return canvas;
  }
  function createGroundDiscCanvas(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size * 0.5;
    const cy = size * 0.5;
    const r = size * 0.5;
    const rng = createRng2(4411);
    const grad = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
    grad.addColorStop(0, "#c6cdd5");
    grad.addColorStop(0.55, "#b6bec7");
    grad.addColorStop(0.9, "#a5aeb8");
    grad.addColorStop(1, "#98a2ad");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 4800; i++) {
      const px = rng() * size;
      const py = rng() * size;
      const shade = rng() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(20,28,36,0.04)";
      ctx.fillStyle = shade;
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.strokeStyle = "rgba(30, 42, 54, 0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(30, 42, 54, 0.22)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0;i < 72; i++) {
      const a = i / 72 * Math.PI * 2;
      const isMajor = i % 9 === 0;
      const innerR = r * (isMajor ? 0.83 : 0.855);
      const outerR = r * 0.88;
      ctx.strokeStyle = isMajor ? "rgba(30, 42, 54, 0.28)" : "rgba(30, 42, 54, 0.13)";
      ctx.lineWidth = isMajor ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(40, 52, 66, 0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.12, cy);
    ctx.lineTo(cx + r * 0.12, cy);
    ctx.moveTo(cx, cy - r * 0.12);
    ctx.lineTo(cx, cy + r * 0.12);
    ctx.stroke();
    return canvas;
  }
  function createGroundRoughnessCanvas(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rng = createRng2(7723);
    ctx.fillStyle = "#cfcfcf";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 2400; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rad = 3 + rng() * 14;
      const v = 185 + Math.floor(rng() * 55);
      ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }
  function createContactShadowCanvas(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size * 0.5;
    const cy = size * 0.5;
    const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.48);
    grad.addColorStop(0, "rgba(18, 22, 26, 0.58)");
    grad.addColorStop(0.42, "rgba(18, 22, 26, 0.28)");
    grad.addColorStop(0.75, "rgba(18, 22, 26, 0.07)");
    grad.addColorStop(1, "rgba(18, 22, 26, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return canvas;
  }
  function createMuzzleStarCanvas(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size * 0.5;
    const cy = size * 0.5;
    ctx.clearRect(0, 0, size, size);
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.48);
    halo.addColorStop(0, "rgba(255, 250, 210, 1)");
    halo.addColorStop(0.18, "rgba(255, 210, 75, 0.95)");
    halo.addColorStop(0.42, "rgba(255, 118, 16, 0.55)");
    halo.addColorStop(0.78, "rgba(255, 72, 0, 0.14)");
    halo.addColorStop(1, "rgba(255, 50, 0, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    const drawRay = (angle, length, width, alpha) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const rg = ctx.createLinearGradient(0, 0, length, 0);
      rg.addColorStop(0, `rgba(255, 255, 230, ${alpha})`);
      rg.addColorStop(0.35, `rgba(255, 198, 54, ${alpha * 0.9})`);
      rg.addColorStop(0.75, `rgba(255, 96, 12, ${alpha * 0.45})`);
      rg.addColorStop(1, "rgba(255, 60, 0, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, -width * 0.55);
      ctx.quadraticCurveTo(length * 0.45, -width * 0.18, length, 0);
      ctx.quadraticCurveTo(length * 0.45, width * 0.18, 0, width * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    for (let i = 0;i < 4; i++) {
      drawRay(i * Math.PI / 2, size * 0.48, size * 0.11, 0.98);
    }
    for (let i = 0;i < 4; i++) {
      drawRay(i * Math.PI / 2 + Math.PI / 4, size * 0.34, size * 0.08, 0.85);
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.12);
    core.addColorStop(0, "rgba(255, 255, 255, 1)");
    core.addColorStop(0.7, "rgba(255, 240, 175, 0.8)");
    core.addColorStop(1, "rgba(255, 190, 60, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }
  function createProceduralTextures2(maxAnisotropy) {
    const camoCanvas = createCamoCanvas(512, 1337);
    const camoJacketMap = new THREE6.CanvasTexture(camoCanvas);
    camoJacketMap.colorSpace = THREE6.SRGBColorSpace;
    camoJacketMap.wrapS = THREE6.RepeatWrapping;
    camoJacketMap.wrapT = THREE6.RepeatWrapping;
    camoJacketMap.repeat.set(1.25, 1.25);
    camoJacketMap.anisotropy = maxAnisotropy;
    const camoPantsMap = new THREE6.CanvasTexture(camoCanvas);
    camoPantsMap.colorSpace = THREE6.SRGBColorSpace;
    camoPantsMap.wrapS = THREE6.RepeatWrapping;
    camoPantsMap.wrapT = THREE6.RepeatWrapping;
    camoPantsMap.repeat.set(1.05, 1.45);
    camoPantsMap.offset.set(0.32, 0.18);
    camoPantsMap.anisotropy = maxAnisotropy;
    const camoCapMap = new THREE6.CanvasTexture(camoCanvas);
    camoCapMap.colorSpace = THREE6.SRGBColorSpace;
    camoCapMap.wrapS = THREE6.RepeatWrapping;
    camoCapMap.wrapT = THREE6.RepeatWrapping;
    camoCapMap.repeat.set(0.85, 0.55);
    camoCapMap.offset.set(0.57, 0.41);
    camoCapMap.anisotropy = maxAnisotropy;
    const fabricBumpMap = new THREE6.CanvasTexture(createFabricBumpCanvas(256));
    fabricBumpMap.wrapS = THREE6.RepeatWrapping;
    fabricBumpMap.wrapT = THREE6.RepeatWrapping;
    fabricBumpMap.repeat.set(4, 4);
    fabricBumpMap.anisotropy = maxAnisotropy;
    const groundDiscMap = new THREE6.CanvasTexture(createGroundDiscCanvas(1024));
    groundDiscMap.colorSpace = THREE6.SRGBColorSpace;
    groundDiscMap.anisotropy = maxAnisotropy;
    const groundRoughnessMap = new THREE6.CanvasTexture(createGroundRoughnessCanvas(512));
    groundRoughnessMap.wrapS = THREE6.RepeatWrapping;
    groundRoughnessMap.wrapT = THREE6.RepeatWrapping;
    groundRoughnessMap.anisotropy = maxAnisotropy;
    const contactShadowMap = new THREE6.CanvasTexture(createContactShadowCanvas(256));
    contactShadowMap.colorSpace = THREE6.SRGBColorSpace;
    const muzzleStarMap = new THREE6.CanvasTexture(createMuzzleStarCanvas(256));
    muzzleStarMap.colorSpace = THREE6.SRGBColorSpace;
    return {
      camoJacketMap,
      camoPantsMap,
      camoCapMap,
      fabricBumpMap,
      groundDiscMap,
      groundRoughnessMap,
      contactShadowMap,
      muzzleStarMap,
      dispose: () => {
        camoJacketMap.dispose();
        camoPantsMap.dispose();
        camoCapMap.dispose();
        fabricBumpMap.dispose();
        groundDiscMap.dispose();
        groundRoughnessMap.dispose();
        contactShadowMap.dispose();
        muzzleStarMap.dispose();
      }
    };
  }

  // derived-src/sergeant/sergeant.ts
  var THREE8 = __toESM(require_three());

  // derived-src/sergeant/rifle.ts
  var THREE7 = __toESM(require_three());
  function enableShadows2(obj, cast = true, receive = true) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = cast;
        child.receiveShadow = receive;
      }
    });
  }
  function buildMP6(muzzleFlashTexture) {
    const group = new THREE7.Group;
    group.name = "SergeantMP6";
    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };
    const mattePolymerMat = trackMat(new THREE7.MeshStandardMaterial({
      color: 1711393,
      roughness: 0.74,
      metalness: 0.12,
      flatShading: true
    }));
    const anodizedMetalMat = trackMat(new THREE7.MeshStandardMaterial({
      color: 2501426,
      roughness: 0.36,
      metalness: 0.78,
      flatShading: true
    }));
    const gunmetalSteelMat = trackMat(new THREE7.MeshStandardMaterial({
      color: 4081232,
      roughness: 0.26,
      metalness: 0.9,
      flatShading: true
    }));
    const rubberMat = trackMat(new THREE7.MeshStandardMaterial({
      color: 1053205,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true
    }));
    const redAccentMat = trackMat(new THREE7.MeshStandardMaterial({
      color: 12073004,
      roughness: 0.5,
      metalness: 0.15
    }));
    const upperShape = new THREE7.Shape;
    upperShape.moveTo(-0.115, 0.004);
    upperShape.lineTo(0.175, 0.004);
    upperShape.lineTo(0.175, 0.056);
    upperShape.lineTo(0.16, 0.068);
    upperShape.lineTo(-0.102, 0.068);
    upperShape.lineTo(-0.115, 0.056);
    upperShape.closePath();
    const upperGeo = trackGeo(new THREE7.ExtrudeGeometry(upperShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 1
    }));
    upperGeo.translate(0, 0, -0.026);
    upperGeo.rotateY(-Math.PI / 2);
    const upperReceiver = new THREE7.Mesh(upperGeo, anodizedMetalMat);
    group.add(upperReceiver);
    const lowerShape = new THREE7.Shape;
    lowerShape.moveTo(-0.112, -0.042);
    lowerShape.lineTo(0.032, -0.042);
    lowerShape.lineTo(0.042, -0.068);
    lowerShape.lineTo(0.128, -0.068);
    lowerShape.lineTo(0.138, 0.006);
    lowerShape.lineTo(-0.112, 0.006);
    lowerShape.closePath();
    const lowerGeo = trackGeo(new THREE7.ExtrudeGeometry(lowerShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 1
    }));
    lowerGeo.translate(0, 0, -0.025);
    lowerGeo.rotateY(-Math.PI / 2);
    const lowerReceiver = new THREE7.Mesh(lowerGeo, mattePolymerMat);
    group.add(lowerReceiver);
    for (const side of [-1, 1]) {
      const rib = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.008, 0.024, 0.19)), gunmetalSteelMat);
      rib.position.set(side * 0.029, 0.032, 0.035);
      group.add(rib);
    }
    const ejectionPort = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.012, 0.024, 0.068)), gunmetalSteelMat);
    ejectionPort.position.set(-0.028, 0.036, 0.068);
    group.add(ejectionPort);
    const chargeSlot = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.01, 0.012, 0.088)), rubberMat);
    chargeSlot.position.set(0.029, 0.048, 0.215);
    group.add(chargeSlot);
    const chargeKnob = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.008, 0.008, 0.026, 8)), gunmetalSteelMat);
    chargeKnob.rotation.z = Math.PI / 2;
    chargeKnob.position.set(0.042, 0.052, 0.242);
    group.add(chargeKnob);
    const selector = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.008, 0.008, 0.064, 6)), gunmetalSteelMat);
    selector.rotation.z = Math.PI / 2;
    selector.position.set(0, -0.022, -0.056);
    group.add(selector);
    const fireMarker = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.006, 0.008, 0.008)), redAccentMat);
    fireMarker.position.set(0.031, -0.012, -0.045);
    group.add(fireMarker);
    const magBody = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.036, 0.168, 0.058)), anodizedMetalMat);
    magBody.position.set(0, -0.132, 0.086);
    group.add(magBody);
    const magBandGeo = trackGeo(new THREE7.BoxGeometry(0.041, 0.012, 0.063));
    for (const by of [-0.088, -0.138, -0.188]) {
      const band = new THREE7.Mesh(magBandGeo, gunmetalSteelMat);
      band.position.set(0, by, 0.086);
      group.add(band);
    }
    const magFloor = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.042, 0.018, 0.066)), rubberMat);
    magFloor.position.set(0, -0.215, 0.086);
    group.add(magFloor);
    const gripShape = new THREE7.Shape;
    gripShape.moveTo(-0.086, -0.036);
    gripShape.lineTo(-0.04, -0.036);
    gripShape.lineTo(-0.068, -0.155);
    gripShape.lineTo(-0.116, -0.146);
    gripShape.closePath();
    const gripGeo = trackGeo(new THREE7.ExtrudeGeometry(gripShape, {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 1
    }));
    gripGeo.translate(0, 0, -0.017);
    gripGeo.rotateY(-Math.PI / 2);
    const pistolGrip = new THREE7.Mesh(gripGeo, rubberMat);
    group.add(pistolGrip);
    const triggerGuard = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.014, 0.01, 0.066)), anodizedMetalMat);
    triggerGuard.position.set(0, -0.072, -0.012);
    group.add(triggerGuard);
    const triggerBlade = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.009, 0.024, 0.009)), gunmetalSteelMat);
    triggerBlade.position.set(0, -0.056, -0.014);
    triggerBlade.rotation.x = 0.25;
    group.add(triggerBlade);
    const handguard = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.056, 0.074, 0.165)), mattePolymerMat);
    handguard.position.set(0, 0.016, 0.228);
    group.add(handguard);
    for (const side of [-1, 1]) {
      const sideRail = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.012, 0.022, 0.132)), gunmetalSteelMat);
      sideRail.position.set(side * 0.032, 0.018, 0.232);
      group.add(sideRail);
    }
    const bottomRail = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.028, 0.012, 0.13)), anodizedMetalMat);
    bottomRail.position.set(0, -0.024, 0.232);
    group.add(bottomRail);
    const vGripMount = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.038, 0.02, 0.044)), anodizedMetalMat);
    vGripMount.position.set(0, -0.036, 0.232);
    group.add(vGripMount);
    const vGripBody = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.018, 0.02, 0.118, 8)), rubberMat);
    vGripBody.position.set(0, -0.098, 0.232);
    group.add(vGripBody);
    const ringGeo = trackGeo(new THREE7.CylinderGeometry(0.0215, 0.0215, 0.009, 8));
    for (const ry of [-0.068, -0.098, -0.128]) {
      const r = new THREE7.Mesh(ringGeo, anodizedMetalMat);
      r.position.set(0, ry, 0.232);
      group.add(r);
    }
    const vGripCap = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.021, 0.017, 0.016, 8)), gunmetalSteelMat);
    vGripCap.position.set(0, -0.158, 0.232);
    group.add(vGripCap);
    const barrel = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.014, 0.016, 0.105, 8)), gunmetalSteelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.022, 0.34);
    group.add(barrel);
    const muzzleBrake = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.021, 0.021, 0.064, 8)), anodizedMetalMat);
    muzzleBrake.rotation.x = Math.PI / 2;
    muzzleBrake.position.set(0, 0.022, 0.402);
    group.add(muzzleBrake);
    const brakeCollar = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.0235, 0.0235, 0.014, 8)), gunmetalSteelMat);
    brakeCollar.rotation.x = Math.PI / 2;
    brakeCollar.position.set(0, 0.022, 0.376);
    group.add(brakeCollar);
    const brakeSlotGeo = trackGeo(new THREE7.BoxGeometry(0.046, 0.01, 0.014));
    for (const sz of [0.396, 0.416]) {
      const slot = new THREE7.Mesh(brakeSlotGeo, rubberMat);
      slot.position.set(0, 0.022, sz);
      group.add(slot);
    }
    const boreTip = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.0105, 0.0105, 0.008, 8)), rubberMat);
    boreTip.rotation.x = Math.PI / 2;
    boreTip.position.set(0, 0.022, 0.435);
    group.add(boreTip);
    const handleShape = new THREE7.Shape;
    handleShape.moveTo(-0.072, 0.066);
    handleShape.lineTo(0.155, 0.066);
    handleShape.lineTo(0.125, 0.122);
    handleShape.lineTo(-0.056, 0.122);
    handleShape.closePath();
    const handleHole = new THREE7.Path;
    handleHole.moveTo(-0.032, 0.072);
    handleHole.lineTo(0.112, 0.072);
    handleHole.lineTo(0.095, 0.103);
    handleHole.lineTo(-0.022, 0.103);
    handleHole.closePath();
    handleShape.holes.push(handleHole);
    const handleGeo = trackGeo(new THREE7.ExtrudeGeometry(handleShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 1
    }));
    handleGeo.translate(0, 0, -0.014);
    handleGeo.rotateY(-Math.PI / 2);
    const carryHandle = new THREE7.Mesh(handleGeo, mattePolymerMat);
    group.add(carryHandle);
    const handleTopRail = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.022, 0.008, 0.145)), gunmetalSteelMat);
    handleTopRail.position.set(0, 0.127, 0.036);
    group.add(handleTopRail);
    const rearSightBase = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.036, 0.024, 0.032)), anodizedMetalMat);
    rearSightBase.position.set(0, 0.124, -0.048);
    group.add(rearSightBase);
    const rearDrum = new THREE7.Mesh(trackGeo(new THREE7.CylinderGeometry(0.014, 0.014, 0.026, 8)), gunmetalSteelMat);
    rearDrum.rotation.z = Math.PI / 2;
    rearDrum.position.set(0, 0.136, -0.048);
    group.add(rearDrum);
    const frontSightBase = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.026, 0.036, 0.034)), anodizedMetalMat);
    frontSightBase.position.set(0, 0.068, 0.285);
    group.add(frontSightBase);
    const frontHood = new THREE7.Mesh(trackGeo(new THREE7.TorusGeometry(0.021, 0.0045, 6, 10)), gunmetalSteelMat);
    frontHood.position.set(0, 0.104, 0.285);
    group.add(frontHood);
    const frontPostPin = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.006, 0.022, 0.006)), redAccentMat);
    frontPostPin.position.set(0, 0.095, 0.285);
    group.add(frontPostPin);
    const stockCap = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.062, 0.088, 0.028)), anodizedMetalMat);
    stockCap.position.set(0, 0.018, -0.124);
    group.add(stockCap);
    const stockRailGeo = trackGeo(new THREE7.BoxGeometry(0.011, 0.014, 0.152));
    for (const side of [-1, 1]) {
      const rail = new THREE7.Mesh(stockRailGeo, gunmetalSteelMat);
      rail.position.set(side * 0.028, 0.024, -0.2);
      group.add(rail);
    }
    const stockButt = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.056, 0.116, 0.026)), rubberMat);
    stockButt.position.set(0, 0.002, -0.278);
    group.add(stockButt);
    const stockTopCheek = new THREE7.Mesh(trackGeo(new THREE7.BoxGeometry(0.044, 0.016, 0.125)), mattePolymerMat);
    stockTopCheek.position.set(0, 0.052, -0.195);
    group.add(stockTopCheek);
    enableShadows2(group, true, true);
    const muzzleFlashGroup = new THREE7.Group;
    muzzleFlashGroup.position.set(0, 0.022, 0.448);
    muzzleFlashGroup.visible = false;
    const flashCoreMat = trackMat(new THREE7.MeshBasicMaterial({
      color: 16774600,
      transparent: true,
      opacity: 0.96,
      blending: THREE7.AdditiveBlending,
      depthWrite: false,
      side: THREE7.DoubleSide
    }));
    const flashOuterMat = trackMat(new THREE7.MeshBasicMaterial({
      color: 16745496,
      transparent: true,
      opacity: 0.85,
      blending: THREE7.AdditiveBlending,
      depthWrite: false,
      side: THREE7.DoubleSide
    }));
    const flashConeGeo = trackGeo(new THREE7.ConeGeometry(0.06, 0.25, 6));
    flashConeGeo.rotateX(Math.PI / 2);
    flashConeGeo.translate(0, 0, 0.12);
    muzzleFlashGroup.add(new THREE7.Mesh(flashConeGeo, flashOuterMat));
    const flashCoreGeo = trackGeo(new THREE7.ConeGeometry(0.032, 0.145, 6));
    flashCoreGeo.rotateX(Math.PI / 2);
    flashCoreGeo.translate(0, 0, 0.07);
    muzzleFlashGroup.add(new THREE7.Mesh(flashCoreGeo, flashCoreMat));
    const spriteMat = trackMat(new THREE7.MeshBasicMaterial({
      map: muzzleFlashTexture,
      transparent: true,
      opacity: 0.95,
      blending: THREE7.AdditiveBlending,
      depthWrite: false,
      side: THREE7.DoubleSide
    }));
    const starGeo = trackGeo(new THREE7.PlaneGeometry(0.28, 0.28));
    const starFront = new THREE7.Mesh(starGeo, spriteMat);
    starFront.position.z = 0.04;
    muzzleFlashGroup.add(starFront);
    const starSide = new THREE7.Mesh(starGeo, spriteMat);
    starSide.rotation.y = Math.PI / 2;
    starSide.position.z = 0.09;
    starSide.scale.set(1.2, 0.78, 1);
    muzzleFlashGroup.add(starSide);
    const starTop = new THREE7.Mesh(starGeo, spriteMat);
    starTop.rotation.x = Math.PI / 2;
    starTop.position.z = 0.09;
    starTop.scale.set(0.78, 1.2, 1);
    muzzleFlashGroup.add(starTop);
    const muzzleLight = new THREE7.PointLight(16754744, 0, 3, 2);
    muzzleLight.position.set(0, 0.02, 0.14);
    muzzleFlashGroup.add(muzzleLight);
    group.add(muzzleFlashGroup);
    return {
      group,
      rightGripLocal: new THREE7.Vector3(0, -0.092, -0.068),
      leftGripLocal: new THREE7.Vector3(0, -0.095, 0.232),
      leftCarryGripLocal: new THREE7.Vector3(0, -0.088, -0.062),
      stockButtLocal: new THREE7.Vector3(0, 0.008, -0.278),
      sightEyeLocal: new THREE7.Vector3(0, 0.132, -0.05),
      muzzleFlashGroup,
      muzzleLight,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
      }
    };
  }

  // derived-src/sergeant/sergeant.ts
  var PHASE_DURATION = 3;
  var POSE_BLEND_DURATION = 0.42;
  var MOVE_TRANSITION_DURATION = 1.25;
  var GAIT_STANCE_END = 0.56;
  var GAIT_HALF_STRIDE = 0.33;
  var GAIT_LIFT_HEIGHT = 0.17;
  var GAIT_MARCH_CYCLE_HZ = 0.9;
  var FOOT_SOLE_Y = 0.085;
  var FOOT_TOE_Z = 0.172;
  var FOOT_HEEL_Z = 0.082;
  var HIP_OFFSET_X2 = 0.118;
  var HIP_OFFSET_Y2 = -0.045;
  var SERGEANT_SHOTS = [0.46, 0.58, 0.7, 0.82, 1.56, 1.68, 1.8, 1.92];
  var TROOPER_SHOT_SETS = [
    [0.54, 0.66, 0.78, 1.48, 1.6, 1.72, 1.84],
    [0.42, 0.54, 0.66, 0.78, 1.62, 1.74, 1.86],
    [0.62, 0.74, 0.86, 1.52, 1.64, 1.76]
  ];
  var THIGH_LEN2 = 0.43;
  var SHIN_LEN2 = 0.41;
  var UPPER_ARM_LEN = 0.295;
  var FOREARM_LEN = 0.285;
  var _vA = new THREE8.Vector3;
  var _vB = new THREE8.Vector3;
  var _vDir = new THREE8.Vector3;
  var _vPerp = new THREE8.Vector3;
  var _vSide = new THREE8.Vector3;
  var _vX = new THREE8.Vector3;
  var _vY = new THREE8.Vector3;
  var _vZ = new THREE8.Vector3;
  var _mat4 = new THREE8.Matrix4;
  var _parentInvQuat = new THREE8.Quaternion;
  var _qTemp = new THREE8.Quaternion;
  var _qTemp2 = new THREE8.Quaternion;
  var _euler = new THREE8.Euler;
  var _soleL = new THREE8.Vector3;
  var _soleR = new THREE8.Vector3;
  var _heelL = new THREE8.Vector3;
  var _heelR = new THREE8.Vector3;
  var _toeL = new THREE8.Vector3;
  var _toeR = new THREE8.Vector3;
  var _kneeLPt = new THREE8.Vector3;
  var _shoulderW = new THREE8.Vector3;
  var _elbowW = new THREE8.Vector3;
  var _sideW = new THREE8.Vector3;
  var _targetR = new THREE8.Vector3;
  var _targetL = new THREE8.Vector3;
  var _poleR = new THREE8.Vector3;
  var _poleL = new THREE8.Vector3;
  function createPoseState() {
    return {
      pelvisPos: new THREE8.Vector3,
      pelvisRot: new THREE8.Vector3,
      spineRot: new THREE8.Vector3,
      neckRot: new THREE8.Vector3,
      lHipRot: new THREE8.Vector3,
      lKneeX: 0,
      lAnkleRot: new THREE8.Vector3,
      rHipRot: new THREE8.Vector3,
      rKneeX: 0,
      rAnkleRot: new THREE8.Vector3,
      gunPos: new THREE8.Vector3,
      gunQuat: new THREE8.Quaternion,
      rHandPointMode: 0,
      rPointTarget: new THREE8.Vector3,
      rPole: new THREE8.Vector3,
      lPole: new THREE8.Vector3,
      lCarrySingleMode: 0,
      lArmFreeMode: 0,
      lFreeHandTarget: new THREE8.Vector3(0.28, 1.15, 0.05),
      browRaise: 0,
      browTilt: 0.24
    };
  }
  var _poseMove = createPoseState();
  var _poseOut = createPoseState();
  function copyPoseState(src, dst) {
    dst.pelvisPos.copy(src.pelvisPos);
    dst.pelvisRot.copy(src.pelvisRot);
    dst.spineRot.copy(src.spineRot);
    dst.neckRot.copy(src.neckRot);
    dst.lHipRot.copy(src.lHipRot);
    dst.lKneeX = src.lKneeX;
    dst.lAnkleRot.copy(src.lAnkleRot);
    dst.rHipRot.copy(src.rHipRot);
    dst.rKneeX = src.rKneeX;
    dst.rAnkleRot.copy(src.rAnkleRot);
    dst.gunPos.copy(src.gunPos);
    dst.gunQuat.copy(src.gunQuat);
    dst.rHandPointMode = src.rHandPointMode;
    dst.rPointTarget.copy(src.rPointTarget);
    dst.rPole.copy(src.rPole);
    dst.lPole.copy(src.lPole);
    dst.lCarrySingleMode = src.lCarrySingleMode;
    dst.lArmFreeMode = src.lArmFreeMode;
    dst.lFreeHandTarget.copy(src.lFreeHandTarget);
    dst.browRaise = src.browRaise;
    dst.browTilt = src.browTilt;
  }
  function smoothstep012(t) {
    const c = THREE8.MathUtils.clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  }
  function blendPoses(a, b, t, out) {
    out.pelvisPos.lerpVectors(a.pelvisPos, b.pelvisPos, t);
    out.pelvisRot.lerpVectors(a.pelvisRot, b.pelvisRot, t);
    out.spineRot.lerpVectors(a.spineRot, b.spineRot, t);
    out.neckRot.lerpVectors(a.neckRot, b.neckRot, t);
    out.lHipRot.lerpVectors(a.lHipRot, b.lHipRot, t);
    out.lKneeX = THREE8.MathUtils.lerp(a.lKneeX, b.lKneeX, t);
    out.lAnkleRot.lerpVectors(a.lAnkleRot, b.lAnkleRot, t);
    out.rHipRot.lerpVectors(a.rHipRot, b.rHipRot, t);
    out.rKneeX = THREE8.MathUtils.lerp(a.rKneeX, b.rKneeX, t);
    out.rAnkleRot.lerpVectors(a.rAnkleRot, b.rAnkleRot, t);
    out.gunPos.lerpVectors(a.gunPos, b.gunPos, t);
    out.gunQuat.slerpQuaternions(a.gunQuat, b.gunQuat, t);
    out.rHandPointMode = THREE8.MathUtils.lerp(a.rHandPointMode, b.rHandPointMode, t);
    out.rPointTarget.lerpVectors(a.rPointTarget, b.rPointTarget, t);
    out.rPole.lerpVectors(a.rPole, b.rPole, t).normalize();
    out.lPole.lerpVectors(a.lPole, b.lPole, t).normalize();
    out.lCarrySingleMode = THREE8.MathUtils.lerp(a.lCarrySingleMode, b.lCarrySingleMode, t);
    out.lArmFreeMode = THREE8.MathUtils.lerp(a.lArmFreeMode, b.lArmFreeMode, t);
    out.lFreeHandTarget.lerpVectors(a.lFreeHandTarget, b.lFreeHandTarget, t);
    out.browRaise = THREE8.MathUtils.lerp(a.browRaise, b.browRaise, t);
    out.browTilt = THREE8.MathUtils.lerp(a.browTilt, b.browTilt, t);
  }
  function setGunQuatLooking(dirX, dirY, dirZ, upX, upY, upZ, rollRad, out) {
    _vZ.set(dirX, dirY, dirZ).normalize();
    _vSide.set(upX, upY, upZ);
    _vX.crossVectors(_vSide, _vZ).normalize();
    _vY.crossVectors(_vZ, _vX).normalize();
    _mat4.makeBasis(_vX, _vY, _vZ);
    out.setFromRotationMatrix(_mat4);
    if (Math.abs(rollRad) > 0.0001) {
      _qTemp2.setFromAxisAngle(_vZ, rollRad);
      out.premultiply(_qTemp2);
    }
  }
  function alignBoneDownY(bone, worldDir, worldSideHint) {
    _vY.copy(worldDir).normalize().negate();
    _vZ.crossVectors(worldSideHint, _vY);
    if (_vZ.lengthSq() < 0.000001) {
      _vZ.set(0, 0, 1);
    } else {
      _vZ.normalize();
    }
    _vX.crossVectors(_vY, _vZ).normalize();
    _mat4.makeBasis(_vX, _vY, _vZ);
    _qTemp.setFromRotationMatrix(_mat4);
    if (bone.parent) {
      bone.parent.getWorldQuaternion(_parentInvQuat).invert();
      bone.quaternion.copy(_parentInvQuat).multiply(_qTemp);
    } else {
      bone.quaternion.copy(_qTemp);
    }
  }
  function solveArmIK(shoulder, elbow, len1, len2, targetWorld, poleWorld, sideHintWorld) {
    shoulder.parent.updateMatrixWorld(true);
    shoulder.getWorldPosition(_shoulderW);
    _vDir.subVectors(targetWorld, _shoulderW);
    const maxReach = len1 + len2 - 0.006;
    const minReach = Math.abs(len1 - len2) + 0.05;
    const dist = THREE8.MathUtils.clamp(_vDir.length(), minReach, maxReach);
    if (_vDir.lengthSq() < 0.00000001) {
      _vDir.set(0, -1, 0);
    } else {
      _vDir.normalize();
    }
    const proj = poleWorld.dot(_vDir);
    _vPerp.copy(poleWorld).addScaledVector(_vDir, -proj);
    if (_vPerp.lengthSq() < 0.000001) {
      _vPerp.set(0, -1, -0.3);
      const p2 = _vPerp.dot(_vDir);
      _vPerp.addScaledVector(_vDir, -p2);
    }
    _vPerp.normalize();
    const cosA = THREE8.MathUtils.clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    _elbowW.copy(_shoulderW).addScaledVector(_vDir, len1 * cosA).addScaledVector(_vPerp, len1 * sinA);
    _vA.subVectors(_elbowW, _shoulderW);
    alignBoneDownY(shoulder, _vA, sideHintWorld);
    shoulder.updateMatrixWorld(true);
    _vB.subVectors(targetWorld, _elbowW);
    alignBoneDownY(elbow, _vB, sideHintWorld);
    elbow.updateMatrixWorld(true);
  }
  function createSharedMaterials(textures) {
    const camo = new THREE8.MeshStandardMaterial({
      map: textures.camoColor,
      bumpMap: textures.camoBump,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.02,
      flatShading: true
    });
    const oliveAccent = new THREE8.MeshStandardMaterial({
      color: 3884075,
      roughness: 0.84,
      metalness: 0.04,
      flatShading: true
    });
    const patchBack = new THREE8.MeshStandardMaterial({
      color: 1579798,
      roughness: 0.9,
      metalness: 0.04,
      flatShading: true
    });
    const gold = new THREE8.MeshPhysicalMaterial({
      color: 16041038,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      emissive: 4533504,
      emissiveIntensity: 0.16,
      flatShading: false
    });
    const belt = new THREE8.MeshStandardMaterial({
      color: 1447964,
      roughness: 0.62,
      metalness: 0.14,
      flatShading: true
    });
    const buckleMetal = new THREE8.MeshStandardMaterial({
      color: 13160150,
      roughness: 0.2,
      metalness: 0.94,
      flatShading: false
    });
    const pouch = new THREE8.MeshStandardMaterial({
      color: 2040616,
      roughness: 0.82,
      metalness: 0.06,
      flatShading: true
    });
    const bootLeather = new THREE8.MeshStandardMaterial({
      color: 1513757,
      roughness: 0.42,
      metalness: 0.15,
      flatShading: true
    });
    const bootSole = new THREE8.MeshStandardMaterial({
      color: 987412,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: true
    });
    const lace = new THREE8.MeshStandardMaterial({
      color: 3488063,
      roughness: 0.88,
      metalness: 0.04
    });
    const beret = new THREE8.MeshStandardMaterial({
      color: 1382171,
      roughness: 0.88,
      metalness: 0.03,
      flatShading: true
    });
    const beretBand = new THREE8.MeshStandardMaterial({
      color: 1053205,
      roughness: 0.36,
      metalness: 0.22,
      flatShading: true
    });
    const helmetTrim = new THREE8.MeshStandardMaterial({
      color: 2501918,
      roughness: 0.72,
      metalness: 0.12,
      flatShading: true
    });
    const skin = new THREE8.MeshStandardMaterial({
      color: 13934970,
      roughness: 0.7,
      metalness: 0.02,
      flatShading: false
    });
    const hair = new THREE8.MeshStandardMaterial({
      color: 2300951,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: false
    });
    const sclera = new THREE8.MeshStandardMaterial({
      color: 16052974,
      roughness: 0.32,
      metalness: 0
    });
    const iris = new THREE8.MeshStandardMaterial({
      color: 1711394,
      roughness: 0.14,
      metalness: 0.08
    });
    const catchlight = new THREE8.MeshBasicMaterial({ color: 16777215 });
    const mouth = new THREE8.MeshStandardMaterial({
      color: 7751482,
      roughness: 0.78,
      metalness: 0
    });
    const glove = new THREE8.MeshStandardMaterial({
      color: 1908772,
      roughness: 0.78,
      metalness: 0.06,
      flatShading: true
    });
    const all = [
      camo,
      oliveAccent,
      patchBack,
      gold,
      belt,
      buckleMetal,
      pouch,
      bootLeather,
      bootSole,
      lace,
      beret,
      beretBand,
      helmetTrim,
      skin,
      hair,
      sclera,
      iris,
      catchlight,
      mouth,
      glove
    ];
    return {
      camo,
      oliveAccent,
      patchBack,
      gold,
      belt,
      buckleMetal,
      pouch,
      bootLeather,
      bootSole,
      lace,
      beret,
      beretBand,
      helmetTrim,
      skin,
      hair,
      sclera,
      iris,
      catchlight,
      mouth,
      glove,
      dispose: () => all.forEach((m) => m.dispose())
    };
  }
  function createChevronPatch(side, trackGeo, mats) {
    const group = new THREE8.Group;
    const plateShape = new THREE8.Shape;
    plateShape.moveTo(-0.062, -0.074);
    plateShape.lineTo(0.062, -0.074);
    plateShape.lineTo(0.064, 0.028);
    plateShape.lineTo(0, 0.088);
    plateShape.lineTo(-0.064, 0.028);
    plateShape.closePath();
    const plateGeo = trackGeo(new THREE8.ExtrudeGeometry(plateShape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1
    }));
    const plateMesh = new THREE8.Mesh(plateGeo, mats.patchBack);
    plateMesh.castShadow = true;
    group.add(plateMesh);
    const stripeShape = new THREE8.Shape;
    const halfW = 0.05;
    const peakY = 0.022;
    const tipY = -0.015;
    const thick = 0.0155;
    stripeShape.moveTo(0, peakY);
    stripeShape.lineTo(halfW, tipY);
    stripeShape.lineTo(halfW, tipY - thick);
    stripeShape.lineTo(0, peakY - thick);
    stripeShape.lineTo(-halfW, tipY - thick);
    stripeShape.lineTo(-halfW, tipY);
    stripeShape.closePath();
    const stripeGeo = trackGeo(new THREE8.ExtrudeGeometry(stripeShape, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.001,
      bevelSegments: 1
    }));
    for (const oy of [0.045, 0.01, -0.025]) {
      const stripe = new THREE8.Mesh(stripeGeo, mats.gold);
      stripe.position.set(0, oy, 0.007);
      stripe.castShadow = false;
      group.add(stripe);
    }
    group.rotation.y = side === 1 ? Math.PI / 2 - 0.88 : -Math.PI / 2 + 0.88;
    return group;
  }
  function createCombatBoot(trackGeo, mats) {
    const boot = new THREE8.Group;
    const soleShape = new THREE8.Shape;
    soleShape.moveTo(-0.056, -0.085);
    soleShape.lineTo(0.056, -0.085);
    soleShape.lineTo(0.06, 0.11);
    soleShape.lineTo(0.044, 0.175);
    soleShape.lineTo(-0.044, 0.175);
    soleShape.lineTo(-0.06, 0.11);
    soleShape.closePath();
    const soleGeo = trackGeo(new THREE8.ExtrudeGeometry(soleShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 1
    }));
    soleGeo.rotateX(Math.PI / 2);
    const sole = new THREE8.Mesh(soleGeo, mats.bootSole);
    sole.position.y = -0.051;
    boot.add(sole);
    const heel = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.108, 0.022, 0.085)), mats.bootSole);
    heel.position.set(0, -0.068, -0.045);
    boot.add(heel);
    for (let i = 0;i < 3; i++) {
      const lug = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.122, 0.014, 0.026)), mats.bootSole);
      lug.position.set(0, -0.077, 0.04 + i * 0.042);
      boot.add(lug);
    }
    const upperShape = new THREE8.Shape;
    upperShape.moveTo(-0.052, -0.07);
    upperShape.lineTo(0.052, -0.07);
    upperShape.lineTo(0.054, 0.095);
    upperShape.lineTo(0.038, 0.16);
    upperShape.lineTo(-0.038, 0.16);
    upperShape.lineTo(-0.054, 0.095);
    upperShape.closePath();
    const upperGeo = trackGeo(new THREE8.ExtrudeGeometry(upperShape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.006,
      bevelSegments: 1
    }));
    upperGeo.rotateX(Math.PI / 2);
    const upper = new THREE8.Mesh(upperGeo, mats.bootLeather);
    upper.position.y = 0.008;
    boot.add(upper);
    const toeCap = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.092, 0.054, 0.072)), mats.bootLeather);
    toeCap.position.set(0, -0.025, 0.128);
    toeCap.rotation.x = 0.24;
    boot.add(toeCap);
    const shaft = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.068, 0.062, 0.165, 8)), mats.bootLeather);
    shaft.position.set(0, 0.058, -0.014);
    boot.add(shaft);
    const tongue = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.044, 0.145, 0.022)), mats.bootSole);
    tongue.position.set(0, 0.052, 0.044);
    tongue.rotation.x = -0.14;
    boot.add(tongue);
    const laceGeo = trackGeo(new THREE8.BoxGeometry(0.054, 0.009, 0.012));
    for (let i = 0;i < 4; i++) {
      const lace = new THREE8.Mesh(laceGeo, mats.lace);
      lace.position.set(0, 0.008 + i * 0.032, 0.056 - i * 0.004);
      boot.add(lace);
    }
    return boot;
  }
  function buildSeriousHead(headgear, isDetailed, trackGeo, mats) {
    const head = new THREE8.Group;
    head.position.set(0, 0.112, 0.008);
    const cranium = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.132, isDetailed ? 20 : 14, isDetailed ? 16 : 12)), mats.skin);
    cranium.scale.set(1.06, 0.99, 1.02);
    cranium.position.set(0, 0.068, 0);
    head.add(cranium);
    const jaw = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.106, isDetailed ? 16 : 12, isDetailed ? 12 : 9)), mats.skin);
    jaw.scale.set(1.06, 0.8, 0.96);
    jaw.position.set(0, -0.022, 0.014);
    head.add(jaw);
    const chin = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.044, 10, 8)), mats.skin);
    chin.scale.set(1.22, 0.72, 0.9);
    chin.position.set(0, -0.068, 0.064);
    head.add(chin);
    const hairCap = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.131, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)), mats.hair);
    hairCap.scale.set(1.05, 0.97, 1.02);
    hairCap.position.set(0, 0.072, -0.012);
    hairCap.rotation.x = -0.4;
    head.add(hairCap);
    for (const side of [-1, 1]) {
      const ear = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.027, 8, 7)), mats.skin);
      ear.scale.set(0.54, 1.08, 0.78);
      ear.position.set(side * 0.136, 0.052, -0.004);
      head.add(ear);
    }
    const eyebrows = [];
    for (const side of [-1, 1]) {
      const eyebrow = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.064, 0.021, 0.022)), mats.hair);
      eyebrow.position.set(side * 0.047, 0.098, 0.125);
      eyebrow.rotation.y = side * -0.26;
      eyebrow.rotation.z = side * 0.28;
      head.add(eyebrow);
      eyebrows.push(eyebrow);
      const eyeWhite = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.023, 10, 8)), mats.sclera);
      eyeWhite.scale.set(1.18, 0.64, 0.5);
      eyeWhite.position.set(side * 0.046, 0.067, 0.125);
      eyeWhite.rotation.y = side * -0.22;
      head.add(eyeWhite);
      const pupil = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.0135, 8, 7)), mats.iris);
      pupil.scale.set(0.95, 1, 0.48);
      pupil.position.set(side * 0.045, 0.067, 0.133);
      head.add(pupil);
      if (isDetailed) {
        const catchlight = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.0045, 6, 5)), mats.catchlight);
        catchlight.position.set(side * 0.045 + 0.004, 0.071, 0.138);
        head.add(catchlight);
      }
    }
    const noseBridge = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.013, 0.019, 0.052, 8)), mats.skin);
    noseBridge.position.set(0, 0.042, 0.133);
    noseBridge.rotation.x = 0.26;
    head.add(noseBridge);
    const noseTip = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.022, 8, 7)), mats.skin);
    noseTip.scale.set(1.06, 0.78, 0.92);
    noseTip.position.set(0, 0.02, 0.144);
    head.add(noseTip);
    const mouthLine = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.068, 0.014, 0.016)), mats.mouth);
    mouthLine.position.set(0, -0.012, 0.128);
    head.add(mouthLine);
    if (headgear === "beret") {
      const beretGroup = new THREE8.Group;
      beretGroup.position.set(-0.014, 0.144, -0.004);
      beretGroup.rotation.set(-0.06, 0.04, -0.22);
      head.add(beretGroup);
      const beretBand = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.126, 0.124, 0.019, 20)), mats.beretBand);
      beretBand.scale.set(1.06, 1, 1.06);
      beretGroup.add(beretBand);
      const beretDisc = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.148, 0.132, 0.03, 22)), mats.beret);
      beretDisc.scale.set(1.12, 1, 1.08);
      beretDisc.position.set(-0.022, 0.022, 0);
      beretDisc.rotation.z = -0.08;
      beretGroup.add(beretDisc);
      const beretTop = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.148, 18, 10)), mats.beret);
      beretTop.scale.set(1.12, 0.16, 1.08);
      beretTop.position.set(-0.022, 0.035, 0);
      beretTop.rotation.z = -0.08;
      beretGroup.add(beretTop);
      const beretFlap = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.082, 10, 8)), mats.beret);
      beretFlap.scale.set(1.08, 0.34, 1.15);
      beretFlap.position.set(-0.106, 0.014, -0.004);
      beretFlap.rotation.z = -0.45;
      beretGroup.add(beretFlap);
      const beretFlash = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.044, 0.04, 0.012)), mats.patchBack);
      beretFlash.position.set(0.056, 0.02, 0.132);
      beretFlash.rotation.y = 0.36;
      beretFlash.rotation.x = -0.18;
      beretGroup.add(beretFlash);
      const capBadge = new THREE8.Mesh(trackGeo(new THREE8.OctahedronGeometry(0.017, 0)), mats.gold);
      capBadge.scale.set(0.9, 1.12, 0.42);
      capBadge.position.set(0.059, 0.021, 0.14);
      capBadge.rotation.y = 0.36;
      beretGroup.add(capBadge);
    } else {
      const helmetGroup = new THREE8.Group;
      helmetGroup.position.set(0, 0.102, -0.004);
      helmetGroup.rotation.x = -0.06;
      head.add(helmetGroup);
      const shell = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.152, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)), mats.camo);
      shell.scale.set(1.08, 0.94, 1.08);
      helmetGroup.add(shell);
      const rim = new THREE8.Mesh(trackGeo(new THREE8.TorusGeometry(0.15, 0.012, 6, 16)), mats.helmetTrim);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.08, 1.07, 1);
      rim.position.y = 0.004;
      helmetGroup.add(rim);
      const mount = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.044, 0.036, 0.02)), mats.pouch);
      mount.position.set(0, 0.056, 0.152);
      mount.rotation.x = -0.35;
      helmetGroup.add(mount);
      const band = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.15, 0.153, 0.018, 16)), mats.oliveAccent);
      band.scale.set(1.08, 1, 1.07);
      band.position.y = 0.028;
      helmetGroup.add(band);
      for (const side of [-1, 1]) {
        const strap = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.012, 0.135, 0.014)), mats.helmetTrim);
        strap.position.set(side * 0.118, -0.066, 0.022);
        strap.rotation.z = side * -0.22;
        strap.rotation.x = -0.16;
        helmetGroup.add(strap);
      }
    }
    return { head, eyebrows };
  }
  function buildSoldierRig(config, textures, mats) {
    const root = new THREE8.Group;
    const model = new THREE8.Group;
    model.scale.setScalar(config.scale);
    root.add(model);
    const geometries = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const pelvis = new THREE8.Group;
    pelvis.position.set(0, 0.94, 0);
    model.add(pelvis);
    const pelvisMesh = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.185, 0.168, 0.21, 8)), mats.camo);
    pelvisMesh.scale.set(1.16, 1, 0.78);
    pelvisMesh.position.y = 0.02;
    pelvis.add(pelvisMesh);
    const beltGroup = new THREE8.Group;
    beltGroup.position.set(0, 0.105, 0);
    pelvis.add(beltGroup);
    const beltStrap = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.205, 0.205, 0.072, 10)), mats.belt);
    beltStrap.scale.set(1.14, 1, 0.79);
    beltGroup.add(beltStrap);
    const buckleGroup = new THREE8.Group;
    buckleGroup.position.set(0, 0, 0.168);
    beltGroup.add(buckleGroup);
    buckleGroup.add(new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.098, 0.076, 0.018)), mats.buckleMetal));
    buckleGroup.add(new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.068, 0.044, 0.022)), mats.belt));
    buckleGroup.add(new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.012, 0.056, 0.028)), mats.buckleMetal));
    const createPouch = (w, h, d, x, z, ry) => {
      const p = new THREE8.Group;
      p.add(new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(w, h, d)), mats.pouch));
      const flap = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(w + 0.008, h * 0.36, d + 0.008)), mats.belt);
      flap.position.y = h * 0.34;
      p.add(flap);
      const snap = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.016, 0.018, 0.012)), mats.buckleMetal);
      snap.position.set(0, h * 0.16, d * 0.54);
      p.add(snap);
      p.position.set(x, -0.024, z);
      p.rotation.y = ry;
      beltGroup.add(p);
    };
    createPouch(0.088, 0.12, 0.058, 0.15, 0.125, 0.72);
    createPouch(0.082, 0.115, 0.056, -0.15, 0.125, -0.72);
    createPouch(0.092, 0.135, 0.064, 0.242, -0.01, Math.PI / 2);
    createPouch(0.085, 0.135, 0.064, -0.242, -0.015, -Math.PI / 2);
    createPouch(0.21, 0.125, 0.078, 0, -0.18, Math.PI);
    const spine = new THREE8.Group;
    spine.position.set(0, 0.13, 0);
    pelvis.add(spine);
    const jacketSkirt = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.198, 0.215, 0.13, 8)), mats.camo);
    jacketSkirt.scale.set(1.13, 1, 0.78);
    jacketSkirt.position.y = 0.03;
    spine.add(jacketSkirt);
    const chest = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.238, 0.19, 0.42, 8)), mats.camo);
    chest.scale.set(1.14, 1, 0.74);
    chest.position.y = 0.27;
    spine.add(chest);
    const placket = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.055, 0.44, 0.02)), mats.oliveAccent);
    placket.position.set(0, 0.26, 0.165);
    spine.add(placket);
    const buttonGeo = trackGeo(new THREE8.CylinderGeometry(0.009, 0.009, 0.012, 6));
    buttonGeo.rotateX(Math.PI / 2);
    for (let i = 0;i < 4; i++) {
      const btn = new THREE8.Mesh(buttonGeo, mats.belt);
      btn.position.set(0, 0.1 + i * 0.1, 0.177);
      spine.add(btn);
    }
    for (const side of [-1, 1]) {
      const pocket = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.105, 0.11, 0.022)), mats.oliveAccent);
      pocket.position.set(side * 0.115, 0.305, 0.16);
      pocket.rotation.y = side * 0.18;
      pocket.rotation.z = side * -0.05;
      spine.add(pocket);
      const pFlap = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.11, 0.032, 0.028)), mats.camo);
      pFlap.position.set(side * 0.115, 0.352, 0.165);
      pFlap.rotation.y = side * 0.18;
      spine.add(pFlap);
    }
    const isSergeantInsignia = config.role === "sergeant" && config.headgear === "beret" && config.hasChevrons;
    if (isSergeantInsignia) {
      const rankPin = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.054, 0.018, 0.01)), mats.gold);
      rankPin.position.set(0.115, 0.388, 0.166);
      rankPin.rotation.y = 0.18;
      spine.add(rankPin);
    }
    for (const side of [-1, 1]) {
      const epaulette = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.12, 0.022, 0.054)), mats.oliveAccent);
      epaulette.position.set(side * 0.185, 0.482, 0);
      epaulette.rotation.z = side * -0.16;
      spine.add(epaulette);
      if (isSergeantInsignia) {
        const epButton = new THREE8.Mesh(buttonGeo, mats.gold);
        epButton.position.set(side * 0.138, 0.492, 0);
        spine.add(epButton);
      }
    }
    const collarRing = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.112, 0.132, 0.068, 8)), mats.oliveAccent);
    collarRing.position.set(0, 0.495, -0.005);
    spine.add(collarRing);
    const neck = new THREE8.Group;
    neck.position.set(0, 0.515, 0.008);
    spine.add(neck);
    const neckCyl = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.066, 0.076, 0.088, 8)), mats.skin);
    neckCyl.position.y = 0.036;
    neck.add(neckCyl);
    const { head: realHead, eyebrows: realBrows } = buildSeriousHead(config.headgear, config.role === "sergeant", trackGeo, mats);
    neck.add(realHead);
    const createLeg = (side) => {
      const hip = new THREE8.Group;
      hip.position.set(side * 0.118, -0.045, 0);
      pelvis.add(hip);
      const thigh = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.104, 0.088, THIGH_LEN2, 8)), mats.camo);
      thigh.position.y = -THIGH_LEN2 * 0.5;
      hip.add(thigh);
      const cargoPocket = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.026, 0.16, 0.115)), mats.oliveAccent);
      cargoPocket.position.set(side * 0.095, -0.22, 0.008);
      hip.add(cargoPocket);
      const knee = new THREE8.Group;
      knee.position.set(0, -THIGH_LEN2, 0);
      hip.add(knee);
      const kneeCap = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.108, 0.1, 0.042)), mats.pouch);
      kneeCap.position.set(0, -0.005, 0.072);
      knee.add(kneeCap);
      const shin = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.088, 0.084, SHIN_LEN2 * 0.85, 8)), mats.camo);
      shin.position.y = -SHIN_LEN2 * 0.42;
      knee.add(shin);
      const blouseFold = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.094, 0.08, 0.068, 8)), mats.camo);
      blouseFold.position.y = -SHIN_LEN2 + 0.095;
      knee.add(blouseFold);
      const ankle = new THREE8.Group;
      ankle.position.set(0, -SHIN_LEN2, 0);
      knee.add(ankle);
      ankle.add(createCombatBoot(trackGeo, mats));
      return {
        hip,
        knee,
        ankle,
        soleCenter: new THREE8.Vector3(0, -0.085, 0.03),
        heelPoint: new THREE8.Vector3(0, -0.085, -0.082),
        toePoint: new THREE8.Vector3(0, -0.085, 0.172),
        kneeRestPt: new THREE8.Vector3(0, -0.055, 0.072)
      };
    };
    const leftLeg = createLeg(1);
    const rightLeg = createLeg(-1);
    const createArm = (side) => {
      const shoulder = new THREE8.Group;
      shoulder.position.set(side * 0.258, 0.435, -0.004);
      spine.add(shoulder);
      const deltoid = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.082, 8, 6)), mats.camo);
      deltoid.scale.set(0.95, 1.05, 0.92);
      deltoid.position.set(side * 0.006, -0.02, 0);
      shoulder.add(deltoid);
      const upperArm = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.078, 0.068, UPPER_ARM_LEN, 8)), mats.camo);
      upperArm.position.y = -UPPER_ARM_LEN * 0.5;
      shoulder.add(upperArm);
      if (isSergeantInsignia) {
        const chevrons = createChevronPatch(side, trackGeo, mats);
        chevrons.position.set(side * 0.056, -0.112, 0.052);
        shoulder.add(chevrons);
      }
      const elbow = new THREE8.Group;
      elbow.position.set(0, -UPPER_ARM_LEN, 0);
      shoulder.add(elbow);
      elbow.add(new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.062, 7, 5)), mats.camo));
      const forearm = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.068, 0.056, FOREARM_LEN * 0.88, 8)), mats.camo);
      forearm.position.y = -FOREARM_LEN * 0.44;
      elbow.add(forearm);
      const cuff = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.058, 0.052, 0.042, 8)), mats.oliveAccent);
      cuff.position.y = -FOREARM_LEN + 0.036;
      elbow.add(cuff);
      const hand = new THREE8.Group;
      hand.position.set(0, -FOREARM_LEN, 0);
      elbow.add(hand);
      hand.add(new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.068, 0.072, 0.054)), mats.glove)).position.y = -0.022;
      const knuckles = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.072, 0.032, 0.062)), mats.belt);
      knuckles.position.set(0, -0.034, 0.018);
      hand.add(knuckles);
      const thumb = new THREE8.Mesh(trackGeo(new THREE8.BoxGeometry(0.024, 0.042, 0.026)), mats.glove);
      thumb.position.set(side * -0.036, -0.014, 0.022);
      thumb.rotation.z = side * 0.45;
      hand.add(thumb);
      let pointFinger;
      if (side === -1 && config.role === "sergeant") {
        pointFinger = new THREE8.Group;
        pointFinger.position.set(0.02, -0.044, 0.01);
        const fingerSeg = new THREE8.Mesh(trackGeo(new THREE8.CylinderGeometry(0.0115, 0.0145, 0.112, 6)), mats.glove);
        fingerSeg.position.y = -0.056;
        pointFinger.add(fingerSeg);
        const fingerTip = new THREE8.Mesh(trackGeo(new THREE8.SphereGeometry(0.0115, 6, 5)), mats.glove);
        fingerTip.position.y = -0.112;
        pointFinger.add(fingerTip);
        hand.add(pointFinger);
      }
      return { shoulder, elbow, hand, pointFinger };
    };
    const leftArm = createArm(1);
    const rightArm = createArm(-1);
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    const weapon = buildMP6(textures.muzzleFlash);
    model.add(weapon.group);
    const shadowAnchor = new THREE8.Vector3;
    function applyPose(pose, flashStrength, shotIdx, phaseT) {
      pelvis.position.copy(pose.pelvisPos);
      pelvis.rotation.set(pose.pelvisRot.x, pose.pelvisRot.y, pose.pelvisRot.z);
      spine.rotation.set(pose.spineRot.x, pose.spineRot.y, pose.spineRot.z);
      neck.rotation.set(pose.neckRot.x, pose.neckRot.y, pose.neckRot.z);
      realBrows[0].position.y = 0.095 + pose.browRaise;
      realBrows[1].position.y = 0.095 + pose.browRaise;
      realBrows[0].rotation.z = -1 * pose.browTilt;
      realBrows[1].rotation.z = 1 * pose.browTilt;
      leftLeg.hip.rotation.set(pose.lHipRot.x, pose.lHipRot.y, pose.lHipRot.z);
      leftLeg.knee.rotation.set(pose.lKneeX, 0, 0);
      leftLeg.ankle.rotation.set(pose.lAnkleRot.x, pose.lAnkleRot.y, pose.lAnkleRot.z);
      rightLeg.hip.rotation.set(pose.rHipRot.x, pose.rHipRot.y, pose.rHipRot.z);
      rightLeg.knee.rotation.set(pose.rKneeX, 0, 0);
      rightLeg.ankle.rotation.set(pose.rAnkleRot.x, pose.rAnkleRot.y, pose.rAnkleRot.z);
      model.position.y = 0;
      root.updateMatrixWorld(true);
      _heelL.copy(leftLeg.heelPoint).applyMatrix4(leftLeg.ankle.matrixWorld);
      _toeL.copy(leftLeg.toePoint).applyMatrix4(leftLeg.ankle.matrixWorld);
      _heelR.copy(rightLeg.heelPoint).applyMatrix4(rightLeg.ankle.matrixWorld);
      _toeR.copy(rightLeg.toePoint).applyMatrix4(rightLeg.ankle.matrixWorld);
      _kneeLPt.copy(leftLeg.kneeRestPt).applyMatrix4(leftLeg.knee.matrixWorld);
      const minY = Math.min(_heelL.y, _toeL.y, _heelR.y, _toeR.y, _kneeLPt.y);
      model.position.y = -minY / config.scale;
      root.updateMatrixWorld(true);
      _soleL.copy(leftLeg.soleCenter).applyMatrix4(leftLeg.ankle.matrixWorld);
      _soleR.copy(rightLeg.soleCenter).applyMatrix4(rightLeg.ankle.matrixWorld);
      shadowAnchor.set((_soleL.x + _soleR.x) * 0.5, 0, (_soleL.z + _soleR.z) * 0.5);
      weapon.group.position.copy(pose.gunPos);
      weapon.group.quaternion.copy(pose.gunQuat);
      root.updateMatrixWorld(true);
      const s = config.scale;
      _sideW.set(1, 0, 0).applyQuaternion(spine.getWorldQuaternion(_qTemp2)).normalize();
      _targetR.copy(weapon.rightGripLocal).applyMatrix4(weapon.group.matrixWorld);
      _vA.copy(pose.rPointTarget).multiplyScalar(s).add(root.position);
      _vA.y += model.position.y * s;
      _targetR.lerp(_vA, pose.rHandPointMode);
      _poleR.copy(pose.rPole);
      solveArmIK(rightArm.shoulder, rightArm.elbow, UPPER_ARM_LEN * s, FOREARM_LEN * s, _targetR, _poleR, _sideW);
      _vA.copy(weapon.leftGripLocal).applyMatrix4(weapon.group.matrixWorld);
      _vB.copy(weapon.leftCarryGripLocal).applyMatrix4(weapon.group.matrixWorld);
      _targetL.lerpVectors(_vA, _vB, pose.lCarrySingleMode);
      if (pose.lArmFreeMode > 0.001) {
        _vA.copy(pose.lFreeHandTarget).multiplyScalar(s).add(root.position);
        _vA.y += model.position.y * s;
        _targetL.lerp(_vA, pose.lArmFreeMode);
      }
      _poleL.copy(pose.lPole);
      solveArmIK(leftArm.shoulder, leftArm.elbow, UPPER_ARM_LEN * s, FOREARM_LEN * s, _targetL, _poleL, _sideW);
      if (rightArm.pointFinger) {
        const p = pose.rHandPointMode;
        rightArm.pointFinger.visible = p > 0.25;
        rightArm.pointFinger.scale.set(0.85 + p * 0.35, 0.6 + p * 0.72, 0.85 + p * 0.35);
        rightArm.pointFinger.rotation.x = THREE8.MathUtils.lerp(1.1, 0, p);
      }
      rightArm.hand.rotation.set(THREE8.MathUtils.lerp(0.18, 0, pose.rHandPointMode), 0, THREE8.MathUtils.lerp(-0.1, 0, pose.rHandPointMode));
      const lHoldRx = THREE8.MathUtils.lerp(-0.32, 0.14, pose.lCarrySingleMode);
      const lHoldRz = THREE8.MathUtils.lerp(0.16, 0.06, pose.lCarrySingleMode);
      leftArm.hand.rotation.set(THREE8.MathUtils.lerp(lHoldRx, 0, pose.lArmFreeMode), 0, THREE8.MathUtils.lerp(lHoldRz, 0, pose.lArmFreeMode));
      if (flashStrength > 0.01) {
        weapon.muzzleFlashGroup.visible = true;
        weapon.muzzleFlashGroup.rotation.z = ((shotIdx + 1) * 2.1 + phaseT * 32) % (Math.PI * 2);
        const sc = 0.6 + flashStrength * 0.66;
        weapon.muzzleFlashGroup.scale.set(sc, sc, 0.72 + flashStrength * 0.52);
        weapon.muzzleLight.intensity = flashStrength * (config.role === "sergeant" ? 9.5 : 6);
      } else {
        weapon.muzzleFlashGroup.visible = false;
        weapon.muzzleLight.intensity = 0;
      }
    }
    return {
      root,
      model,
      weapon,
      scale: config.scale,
      shadowAnchor,
      applyPose,
      dispose: () => {
        weapon.dispose();
        geometries.forEach((g) => g.dispose());
      }
    };
  }
  function computeBurstRecoil(phaseT, shots) {
    let kick = 0;
    let flash = 0;
    let shotIdx = -1;
    for (let i = 0;i < shots.length; i++) {
      const dt = phaseT - shots[i];
      if (dt >= 0 && dt < 0.16) {
        const snap = smoothstep012(dt / 0.02);
        const decay = Math.exp(-Math.max(0, dt - 0.02) * 26);
        const k = snap * decay;
        if (k > kick) {
          kick = k;
          shotIdx = i;
        }
      }
      if (dt >= 0 && dt < 0.065) {
        const f = 1 - dt / 0.065;
        if (f > flash) {
          flash = f;
          shotIdx = i;
        }
      }
    }
    return { kick, flash, shotIdx };
  }
  var _footSample = { z: 0, ankleY: FOOT_SOLE_Y, footPitch: 0 };
  function sampleGaitFoot(pRaw, halfStride, liftHeight) {
    const p = (pRaw % 1 + 1) % 1;
    let z;
    let footPitch;
    let ankleY;
    if (p < GAIT_STANCE_END) {
      const t = p / GAIT_STANCE_END;
      z = halfStride * (1 - 2 * t);
      if (p < 0.08) {
        const w = smoothstep012(p / 0.08);
        footPitch = -0.26 * (1 - w);
        ankleY = FOOT_SOLE_Y * Math.cos(footPitch) - FOOT_HEEL_Z * Math.sin(footPitch);
      } else if (p < 0.39) {
        footPitch = 0;
        ankleY = FOOT_SOLE_Y;
      } else {
        const w = smoothstep012((p - 0.39) / (GAIT_STANCE_END - 0.39));
        footPitch = 0.48 * w;
        ankleY = FOOT_SOLE_Y * Math.cos(footPitch) + FOOT_TOE_Z * Math.sin(footPitch);
      }
    } else {
      const s = (p - GAIT_STANCE_END) / (1 - GAIT_STANCE_END);
      z = -halfStride + 2 * halfStride * smoothstep012(s);
      if (s < 0.22) {
        const w = smoothstep012(s / 0.22);
        footPitch = 0.48 * (1 - w) + 0.18 * w;
      } else if (s < 0.72) {
        const w = smoothstep012((s - 0.22) / 0.5);
        footPitch = 0.18 * (1 - w) + -0.2 * w;
      } else {
        const w = smoothstep012((s - 0.72) / 0.28);
        footPitch = -0.2 * (1 - w) + -0.26 * w;
      }
      const baseAnkleY = footPitch >= 0 ? FOOT_SOLE_Y * Math.cos(footPitch) + FOOT_TOE_Z * Math.sin(footPitch) : FOOT_SOLE_Y * Math.cos(footPitch) - FOOT_HEEL_Z * Math.sin(footPitch);
      ankleY = baseAnkleY + liftHeight * Math.pow(Math.sin(s * Math.PI), 0.76);
    }
    _footSample.z = z;
    _footSample.ankleY = ankleY;
    _footSample.footPitch = footPitch;
    return _footSample;
  }
  function solveSagittalLegIK(hipY, hipZ, ankleY, ankleZ, footPitch, hipOut, ankleOut, outSide) {
    const dz = ankleZ - hipZ;
    const dy = ankleY - hipY;
    const maxReach = THIGH_LEN2 + SHIN_LEN2 - 0.002;
    const dist = THREE8.MathUtils.clamp(Math.hypot(dz, dy), 0.28, maxReach);
    const cosAlpha = THREE8.MathUtils.clamp((THIGH_LEN2 * THIGH_LEN2 + dist * dist - SHIN_LEN2 * SHIN_LEN2) / (2 * THIGH_LEN2 * dist), -1, 1);
    const alpha = Math.acos(cosAlpha);
    const cosBeta = THREE8.MathUtils.clamp((THIGH_LEN2 * THIGH_LEN2 + SHIN_LEN2 * SHIN_LEN2 - dist * dist) / (2 * THIGH_LEN2 * SHIN_LEN2), -1, 1);
    const kneeX = Math.PI - Math.acos(cosBeta);
    const targetAngle = Math.atan2(dz, -dy);
    const hipX = -(targetAngle + alpha);
    const ankleX = footPitch - hipX - kneeX;
    hipOut.set(hipX, outSide * 0.04, outSide * 0.025);
    ankleOut.set(ankleX, 0, outSide * -0.025);
    return kneeX;
  }
  function evalSharedWalkGait(cycleU, strideScale, liftHeight, leanX, includeArms, out) {
    const uR = (cycleU % 1 + 1) % 1;
    const uL = (uR + 0.5) % 1;
    const halfStride = GAIT_HALF_STRIDE * strideScale;
    const twoPiU = Math.PI * 2 * uR;
    const swing = Math.cos(Math.PI * 2 * (uR - 0.93));
    const bob = Math.cos(4 * Math.PI * (uR - 0.28));
    const pelX = -Math.sin(twoPiU) * 0.026;
    const pelY = 0.938 + bob * 0.022;
    const pelRotY = swing * 0.1 * strideScale;
    const pelRotZ = -Math.sin(twoPiU) * 0.036;
    out.pelvisPos.set(pelX, pelY, 0);
    out.pelvisRot.set(0, pelRotY, pelRotZ);
    const spineRotY = -swing * 0.19 * strideScale;
    const spineRotZ = -pelRotZ * 0.65;
    out.spineRot.set(leanX + Math.abs(Math.cos(twoPiU)) * 0.02, spineRotY, spineRotZ);
    out.neckRot.set(-leanX * 0.72, -(pelRotY + spineRotY), -(pelRotZ + spineRotZ) * 0.85);
    const hipY = pelY + HIP_OFFSET_Y2;
    const sinPelY = Math.sin(pelRotY);
    const rHipZ = HIP_OFFSET_X2 * sinPelY;
    const lHipZ = -HIP_OFFSET_X2 * sinPelY;
    const rFoot = sampleGaitFoot(uR, halfStride, liftHeight);
    out.rKneeX = solveSagittalLegIK(hipY, rHipZ, rFoot.ankleY, rFoot.z, rFoot.footPitch, out.rHipRot, out.rAnkleRot, -1);
    const lFoot = sampleGaitFoot(uL, halfStride, liftHeight);
    out.lKneeX = solveSagittalLegIK(hipY, lHipZ, lFoot.ankleY, lFoot.z, lFoot.footPitch, out.lHipRot, out.lAnkleRot, 1);
    if (includeArms) {
      out.lArmFreeMode = 1;
      out.lCarrySingleMode = 0;
      out.lFreeHandTarget.set(0.28 - Math.max(0, swing) * 0.06 + Math.max(0, -swing) * 0.03, 1.08 + Math.max(0, swing) * 0.24 - Math.max(0, -swing) * 0.01 + bob * 0.014, 0.01 + swing * 0.33);
      out.lPole.set(0.38, -0.82, -0.44).normalize();
      out.gunPos.set(-0.33, 1.12 - swing * 0.055 + bob * 0.014, 0.12 - swing * 0.1);
      setGunQuatLooking(0.08, -0.32 - swing * 0.11, 0.937, 0, 1, 0, -0.06 + swing * 0.04, out.gunQuat);
      out.rHandPointMode = 0;
      out.rPointTarget.set(-0.18, 1.3, 0.45);
      out.rPole.set(-0.42, -0.84, -0.34).normalize();
      out.browRaise = 0;
      out.browTilt = 0.24;
    }
  }
  function evalMarchPose(cycleU, out) {
    evalSharedWalkGait(cycleU, 1, GAIT_LIFT_HEIGHT, 0.055, true, out);
  }
  function evalTrooperMoveOutPose(phaseT, phaseOffset, out) {
    const readyBob = Math.sin(phaseT * 4.5 + phaseOffset) * 0.012;
    out.pelvisPos.set(0, 0.89 + readyBob, 0);
    out.pelvisRot.set(0, -0.14, 0.01);
    out.spineRot.set(0.14, -0.12, 0.02);
    out.neckRot.set(-0.1, 0.22, 0.02);
    out.lHipRot.set(-0.34, 0.12, 0.06);
    out.lKneeX = 0.46;
    out.lAnkleRot.set(-0.12, 0, -0.06);
    out.rHipRot.set(0.24, -0.2, -0.06);
    out.rKneeX = 0.26;
    out.rAnkleRot.set(-0.5, 0, 0.06);
    out.gunPos.set(-0.08, 1.28 + readyBob, 0.3);
    setGunQuatLooking(0.14, -0.12, 0.98, 0, 1, 0, -0.06, out.gunQuat);
    out.rHandPointMode = 0;
    out.rPointTarget.set(-0.18, 1.3, 0.45);
    out.rPole.set(-0.9, -0.62, -0.38).normalize();
    out.lPole.set(0.35, -0.85, -0.25).normalize();
    out.lCarrySingleMode = 0;
    out.lArmFreeMode = 0;
    out.browRaise = -0.004;
    out.browTilt = 0.26;
  }
  function evalTrooperAttackPose(phaseT, phaseOffset, out) {
    const tense = Math.sin(phaseT * 6 + phaseOffset) * 0.012;
    out.pelvisPos.set(0, 0.77 + tense, 0.04);
    out.pelvisRot.set(0, -0.14, 0.01);
    out.spineRot.set(0.28 + tense * 0.4, -0.1, 0.02);
    out.neckRot.set(-0.24, 0.2, 0.02);
    out.lHipRot.set(-0.66, 0.12, 0.07);
    out.lKneeX = 0.84;
    out.lAnkleRot.set(-0.18, 0, -0.07);
    out.rHipRot.set(0.38, -0.22, -0.07);
    out.rKneeX = 0.34;
    out.rAnkleRot.set(-0.72, 0, 0.07);
    out.gunPos.set(-0.11, 1.32 + tense, 0.34);
    setGunQuatLooking(0.06, 0.05, 0.996, 0, 1, 0, -0.03, out.gunQuat);
    out.rHandPointMode = 0;
    out.rPointTarget.set(-0.18, 1.3, 0.45);
    out.rPole.set(-0.92, -0.62, -0.4).normalize();
    out.lPole.set(0.3, -0.88, -0.22).normalize();
    out.lCarrySingleMode = 0;
    out.lArmFreeMode = 0;
    out.browRaise = -0.007;
    out.browTilt = 0.32;
  }
  function evalSergeantPointMoveOutPose(phaseT, out) {
    const pump1 = Math.exp(-Math.pow((phaseT - 0.72) * 5, 2));
    const pump2 = Math.exp(-Math.pow((phaseT - 1.65) * 5, 2));
    const pump = Math.min(1, pump1 + pump2 * 1.15);
    out.pelvisPos.set(0, 0.91 - pump * 0.014, 0);
    out.pelvisRot.set(0, 0.08, -0.012);
    out.spineRot.set(pump * 0.055, 0.1, -0.018);
    out.neckRot.set(-0.05 - pump * 0.03, -(out.pelvisRot.y + out.spineRot.y), 0);
    out.lHipRot.set(-0.18, 0.14, 0.06);
    out.lKneeX = 0.24;
    out.lAnkleRot.set(-0.06, 0, -0.06);
    out.rHipRot.set(0.14, -0.14, -0.06);
    out.rKneeX = 0.12;
    out.rAnkleRot.set(-0.26, 0, 0.06);
    out.gunPos.set(0.345, 1.01 + pump * 0.016, 0.08);
    setGunQuatLooking(0.1, -0.28, 0.955, 0.18, 0.98, 0, 0.06, out.gunQuat);
    out.rHandPointMode = 1;
    out.rPointTarget.set(-0.48 - pump * 0.025, 1.56 + pump * 0.05, 0.54 + pump * 0.055);
    out.rPole.set(-0.12, -0.98, -0.12).normalize();
    out.lPole.set(0.85, -0.5, -0.35).normalize();
    out.lCarrySingleMode = 1;
    out.lArmFreeMode = 0;
    out.browRaise = -0.002;
    out.browTilt = 0.28;
  }
  function evalSergeantAttackPose(phaseT, out) {
    const tense = Math.sin(phaseT * 6.5) * 0.01;
    out.pelvisPos.set(0, 0.8 + tense, 0.03);
    out.pelvisRot.set(0, 0.06, -0.01);
    out.spineRot.set(0.24 + tense * 0.5, 0.14, -0.02);
    out.neckRot.set(-0.22, -(out.pelvisRot.y + out.spineRot.y), 0.02);
    out.lHipRot.set(-0.58, 0.12, 0.07);
    out.lKneeX = 0.72;
    out.lAnkleRot.set(-0.14, 0, -0.07);
    out.rHipRot.set(0.34, -0.2, -0.07);
    out.rKneeX = 0.32;
    out.rAnkleRot.set(-0.66, 0, 0.07);
    out.gunPos.set(0.36, 1.15 + tense, 0.22);
    setGunQuatLooking(0.05, 0.1, 0.994, 0.14, 0.99, 0, 0.08, out.gunQuat);
    out.rHandPointMode = 1;
    out.rPointTarget.set(-0.51, 1.43 + tense, 0.6);
    out.rPole.set(-0.76, -0.62, -0.18).normalize();
    out.lPole.set(0.75, -0.75, -0.25).normalize();
    out.lCarrySingleMode = 1;
    out.lArmFreeMode = 0;
    out.browRaise = -0.008;
    out.browTilt = 0.34;
  }
  function evalAimShootStandingPose(kick, out) {
    out.pelvisPos.set(0, 0.895 - kick * 0.01, 0);
    out.pelvisRot.set(0, -0.2, 0.02);
    out.spineRot.set(0.095 - kick * 0.045, -0.16, 0.04);
    out.neckRot.set(0.04 - kick * 0.028, 0.34, 0.14);
    out.lHipRot.set(-0.34, 0.12, 0.06);
    out.lKneeX = 0.46;
    out.lAnkleRot.set(-0.12, 0, -0.06);
    out.rHipRot.set(0.24, -0.22, -0.08);
    out.rKneeX = 0.28;
    out.rAnkleRot.set(-0.52, 0, 0.08);
    const recoilBack = kick * 0.052;
    const recoilRise = kick * 0.012;
    out.gunPos.set(-0.125, 1.525 + recoilRise, 0.225 - recoilBack);
    _euler.set(-kick * 0.08, 0.02, -0.02, "YXZ");
    out.gunQuat.setFromEuler(_euler);
    out.rHandPointMode = 0;
    out.rPointTarget.set(-0.18, 1.4, 0.5);
    out.rPole.set(-0.92, -0.62, -0.45).normalize();
    out.lPole.set(0.24, -0.88, -0.22).normalize();
    out.lCarrySingleMode = 0;
    out.lArmFreeMode = 0;
    out.browRaise = -0.005;
    out.browTilt = 0.28;
  }
  function evalAimShootKneelingPose(kick, out) {
    out.pelvisPos.set(0, 0.58 - kick * 0.008, 0);
    out.pelvisRot.set(0, -0.22, 0.02);
    out.spineRot.set(0.11 - kick * 0.04, -0.14, 0.04);
    out.neckRot.set(0.01 - kick * 0.025, 0.34, 0.13);
    out.lHipRot.set(-1.35, 0.14, 0.05);
    out.lKneeX = 1.35;
    out.lAnkleRot.set(0, 0, -0.05);
    out.rHipRot.set(0.28, -0.2, -0.05);
    out.rKneeX = 1.32;
    out.rAnkleRot.set(-0.55, 0, 0.05);
    const recoilBack = kick * 0.05;
    const recoilRise = kick * 0.011;
    out.gunPos.set(-0.125, 1.21 + recoilRise, 0.23 - recoilBack);
    _euler.set(-kick * 0.075, 0.02, -0.02, "YXZ");
    out.gunQuat.setFromEuler(_euler);
    out.rHandPointMode = 0;
    out.rPointTarget.set(-0.18, 1.1, 0.5);
    out.rPole.set(-0.9, -0.62, -0.45).normalize();
    out.lPole.set(0.24, -0.88, -0.22).normalize();
    out.lCarrySingleMode = 0;
    out.lArmFreeMode = 0;
    out.browRaise = -0.005;
    out.browTilt = 0.28;
  }
  var FORMATIONS = [
    [
      [-0.14, 0.38],
      [-0.84, -0.24],
      [1.02, -0.24],
      [0.5, -0.92]
    ],
    [
      [-0.14, 0.16],
      [-0.9, 0.72],
      [1.06, 0.68],
      [0.52, -0.28]
    ],
    [
      [-0.14, 0.12],
      [-0.94, 0.96],
      [1.08, 0.92],
      [0.54, -0.2]
    ],
    [
      [-0.14, 0.15],
      [-0.9, 0.84],
      [1.04, 0.8],
      [0.52, -0.22]
    ]
  ];
  var PHASE_LABELS = [
    "MARCH",
    "POINT / MOVE OUT",
    "ATTACK",
    "AIM / SHOOT"
  ];
  function buildSquad(textures) {
    const group = new THREE8.Group;
    group.name = "SergeantSquad";
    const mats = createSharedMaterials(textures);
    const sergeant = buildSoldierRig({ role: "sergeant", scale: 1.06, headgear: "beret", hasChevrons: true }, textures, mats);
    const troopers = [
      buildSoldierRig({ role: "trooper", scale: 0.94, headgear: "helmet", hasChevrons: false }, textures, mats),
      buildSoldierRig({ role: "trooper", scale: 0.94, headgear: "helmet", hasChevrons: false }, textures, mats),
      buildSoldierRig({ role: "trooper", scale: 0.92, headgear: "helmet", hasChevrons: false }, textures, mats)
    ];
    const allSoldiers = [sergeant, ...troopers];
    allSoldiers.forEach((s) => group.add(s.root));
    const squadGaitOffsets = [0, 0.025, -0.02, 0.035];
    const trooperAimKneels = [true, true, false];
    const snapshotPoses = allSoldiers.map(() => createPoseState());
    const targetPoses = allSoldiers.map(() => createPoseState());
    const currentPoses = allSoldiers.map(() => createPoseState());
    const fromPositions = FORMATIONS[0].map(([x, z]) => [x, z]);
    const prevPositions = FORMATIONS[0].map(([x, z]) => [x, z]);
    const walkPhases = squadGaitOffsets.map((o) => (0.88 + o + 1) % 1);
    const moveGaitBlends = [0, 0, 0, 0];
    let animTime = 0;
    let lastDt = 0;
    let phaseIdx = 0;
    let phaseT = 0;
    let isAutoLoop = true;
    let isPaused = false;
    let hasActiveTransition = false;
    let poseBlendElapsed = POSE_BLEND_DURATION;
    let moveElapsed = MOVE_TRANSITION_DURATION;
    function evalSoldierPhasePose(soldierIdx, targetPhaseIdx, localPhaseT, continuousElapsed, out) {
      if (soldierIdx === 0) {
        switch (targetPhaseIdx) {
          case 0:
            evalMarchPose(walkPhases[0], out);
            break;
          case 1:
            evalSergeantPointMoveOutPose(localPhaseT, out);
            break;
          case 2:
            evalSergeantAttackPose(continuousElapsed, out);
            break;
          default: {
            const { kick } = computeBurstRecoil(localPhaseT, SERGEANT_SHOTS);
            evalAimShootStandingPose(kick, out);
            break;
          }
        }
      } else {
        const ti = soldierIdx - 1;
        const offset = squadGaitOffsets[soldierIdx] * 6;
        switch (targetPhaseIdx) {
          case 0:
            evalMarchPose(walkPhases[soldierIdx], out);
            break;
          case 1:
            evalTrooperMoveOutPose(continuousElapsed, offset, out);
            break;
          case 2:
            evalTrooperAttackPose(continuousElapsed, offset, out);
            break;
          default: {
            const { kick } = computeBurstRecoil(localPhaseT, TROOPER_SHOT_SETS[ti]);
            if (trooperAimKneels[ti]) {
              evalAimShootKneelingPose(kick, out);
            } else {
              evalAimShootStandingPose(kick, out);
            }
            break;
          }
        }
      }
    }
    function beginTransition(nextPhaseIdx, nextPhaseT) {
      const clampedIdx = Math.max(0, Math.min(3, nextPhaseIdx));
      for (let i = 0;i < allSoldiers.length; i++) {
        fromPositions[i][0] = allSoldiers[i].root.position.x;
        fromPositions[i][1] = allSoldiers[i].root.position.z;
        copyPoseState(currentPoses[i], snapshotPoses[i]);
      }
      phaseIdx = clampedIdx;
      phaseT = nextPhaseT;
      poseBlendElapsed = 0;
      moveElapsed = 0;
      hasActiveTransition = true;
    }
    function renderCurrentState() {
      for (let i = 0;i < allSoldiers.length; i++) {
        const soldier = allSoldiers[i];
        const [currX, currZ] = FORMATIONS[phaseIdx][i];
        const moveRatio = hasActiveTransition ? smoothstep012(moveElapsed / MOVE_TRANSITION_DURATION) : 1;
        const x = THREE8.MathUtils.lerp(fromPositions[i][0], currX, moveRatio);
        const z = THREE8.MathUtils.lerp(fromPositions[i][1], currZ, moveRatio);
        soldier.root.position.set(x, 0, z);
        const ds = Math.hypot(x - prevPositions[i][0], z - prevPositions[i][1]);
        prevPositions[i][0] = x;
        prevPositions[i][1] = z;
        const instSpeed = lastDt > 0.0001 ? ds / lastDt : 0;
        if (!isPaused && lastDt > 0) {
          const strideScale = phaseIdx === 0 ? 1 : 0.92;
          const strideWorld = 2 * GAIT_HALF_STRIDE * strideScale * soldier.scale;
          if (phaseIdx === 0) {
            if (instSpeed > 0.14) {
              walkPhases[i] = (walkPhases[i] + ds * GAIT_STANCE_END / strideWorld) % 1;
            } else {
              walkPhases[i] = (walkPhases[i] + lastDt * GAIT_MARCH_CYCLE_HZ) % 1;
              if (i > 0) {
                const targetU = (walkPhases[0] + squadGaitOffsets[i] + 1) % 1;
                let err = targetU - walkPhases[i];
                if (err > 0.5)
                  err -= 1;
                if (err < -0.5)
                  err += 1;
                walkPhases[i] = (walkPhases[i] + err * Math.min(1, lastDt * 2.2) + 1) % 1;
              }
            }
          } else if (ds > 0.0001) {
            walkPhases[i] = (walkPhases[i] + ds * GAIT_STANCE_END / strideWorld) % 1;
          }
          const moveTarget = phaseIdx !== 0 && hasActiveTransition && moveElapsed < MOVE_TRANSITION_DURATION ? smoothstep012(instSpeed / 0.16) : 0;
          const rate = moveTarget > moveGaitBlends[i] ? 10 : 7;
          moveGaitBlends[i] = THREE8.MathUtils.lerp(moveGaitBlends[i], moveTarget, Math.min(1, lastDt * rate));
        }
        evalSoldierPhasePose(i, phaseIdx, phaseT, animTime, targetPoses[i]);
        if (hasActiveTransition && poseBlendElapsed < POSE_BLEND_DURATION) {
          const w = smoothstep012(poseBlendElapsed / POSE_BLEND_DURATION);
          blendPoses(snapshotPoses[i], targetPoses[i], w, _poseOut);
        } else {
          copyPoseState(targetPoses[i], _poseOut);
        }
        if (phaseIdx !== 0 && moveGaitBlends[i] > 0.02) {
          const gw = moveGaitBlends[i];
          const leanX = phaseIdx === 2 ? 0.16 : 0.1;
          evalSharedWalkGait(walkPhases[i], 0.92, GAIT_LIFT_HEIGHT * 0.88, leanX, false, _poseMove);
          _poseOut.lHipRot.lerp(_poseMove.lHipRot, gw);
          _poseOut.lKneeX = THREE8.MathUtils.lerp(_poseOut.lKneeX, _poseMove.lKneeX, gw);
          _poseOut.lAnkleRot.lerp(_poseMove.lAnkleRot, gw);
          _poseOut.rHipRot.lerp(_poseMove.rHipRot, gw);
          _poseOut.rKneeX = THREE8.MathUtils.lerp(_poseOut.rKneeX, _poseMove.rKneeX, gw);
          _poseOut.rAnkleRot.lerp(_poseOut.rAnkleRot, gw);
          _poseOut.pelvisPos.x = THREE8.MathUtils.lerp(_poseOut.pelvisPos.x, _poseMove.pelvisPos.x, gw);
          _poseOut.pelvisPos.y = THREE8.MathUtils.lerp(_poseOut.pelvisPos.y, _poseMove.pelvisPos.y, gw);
          _poseOut.pelvisRot.lerp(_poseMove.pelvisRot, gw * 0.85);
          _poseOut.spineRot.y = THREE8.MathUtils.lerp(_poseOut.spineRot.y, _poseMove.spineRot.y, gw * 0.85);
          _poseOut.spineRot.z = THREE8.MathUtils.lerp(_poseOut.spineRot.z, _poseMove.spineRot.z, gw * 0.85);
          _poseOut.neckRot.y = THREE8.MathUtils.lerp(_poseOut.neckRot.y, _poseMove.neckRot.y, gw * 0.85);
        }
        copyPoseState(_poseOut, currentPoses[i]);
        let flash = 0;
        let shotIdx = -1;
        const aimReady = !hasActiveTransition || poseBlendElapsed >= POSE_BLEND_DURATION * 0.8;
        if (phaseIdx === 3 && aimReady) {
          const shots = i === 0 ? SERGEANT_SHOTS : TROOPER_SHOT_SETS[i - 1];
          const r = computeBurstRecoil(phaseT, shots);
          flash = r.flash;
          shotIdx = r.shotIdx;
        }
        soldier.applyPose(_poseOut, flash, shotIdx, phaseT);
      }
      if (hasActiveTransition && poseBlendElapsed >= POSE_BLEND_DURATION && moveElapsed >= MOVE_TRANSITION_DURATION) {
        hasActiveTransition = false;
      }
    }
    function update(deltaSeconds) {
      if (!isPaused) {
        const dt = Math.min(Math.max(deltaSeconds, 0), 0.05);
        lastDt = dt;
        animTime += dt;
        phaseT += dt;
        if (hasActiveTransition) {
          poseBlendElapsed += dt;
          moveElapsed += dt;
        }
        if (isAutoLoop) {
          while (phaseT >= PHASE_DURATION) {
            beginTransition((phaseIdx + 1) % 4, phaseT - PHASE_DURATION);
          }
        } else if (phaseT >= PHASE_DURATION) {
          phaseT = phaseT % PHASE_DURATION;
        }
      } else {
        lastDt = 0;
      }
      renderCurrentState();
      return PHASE_LABELS[phaseIdx];
    }
    for (let i = 0;i < allSoldiers.length; i++) {
      soldierInit(i);
    }
    function soldierInit(i) {
      const [x, z] = FORMATIONS[0][i];
      allSoldiers[i].root.position.set(x, 0, z);
      prevPositions[i][0] = x;
      prevPositions[i][1] = z;
      evalSoldierPhasePose(i, 0, 0, 0, currentPoses[i]);
      copyPoseState(currentPoses[i], snapshotPoses[i]);
      copyPoseState(currentPoses[i], targetPoses[i]);
    }
    renderCurrentState();
    return {
      group,
      update,
      setPhase: (nextIdx, autoLoop = false) => {
        isAutoLoop = autoLoop;
        isPaused = false;
        const clamped = Math.max(0, Math.min(3, nextIdx));
        if (clamped !== phaseIdx) {
          beginTransition(clamped, 0);
        }
        renderCurrentState();
      },
      setAutoLoop: (autoLoop) => {
        isAutoLoop = autoLoop;
      },
      setPaused: (paused) => {
        isPaused = paused;
      },
      getPhaseIndex: () => phaseIdx,
      shadowAnchors: allSoldiers.map((s) => s.shadowAnchor),
      boundingWidth: 2.58,
      boundingHeight: 2.12,
      centerX: 0.07,
      centerY: 0.98,
      frontZ: 0.96,
      dispose: () => {
        allSoldiers.forEach((s) => s.dispose());
        mats.dispose();
      }
    };
  }

  // derived-src/sergeant/textures.ts
  var THREE9 = __toESM(require_three());
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function drawCamoBlob(ctx, x, y, rx, ry, rotation, color, rand, size) {
    const lobes = 7;
    const pts = [];
    for (let i = 0;i < lobes; i++) {
      const angle = i / lobes * Math.PI * 2;
      const radMod = 0.68 + rand() * 0.62;
      const lx = Math.cos(angle) * rx * radMod;
      const ly = Math.sin(angle) * ry * radMod;
      pts.push({
        px: lx * Math.cos(rotation) - ly * Math.sin(rotation),
        py: lx * Math.sin(rotation) + ly * Math.cos(rotation)
      });
    }
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const cx = x + ox;
        const cy = y + oy;
        if (cx < -rx * 2.2 || cx > size + rx * 2.2 || cy < -ry * 2.2 || cy > size + ry * 2.2) {
          continue;
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        const firstMidX = (pts[pts.length - 1].px + pts[0].px) * 0.5 + cx;
        const firstMidY = (pts[pts.length - 1].py + pts[0].py) * 0.5 + cy;
        ctx.moveTo(firstMidX, firstMidY);
        for (let i = 0;i < pts.length; i++) {
          const curr = pts[i];
          const next = pts[(i + 1) % pts.length];
          const midX = (curr.px + next.px) * 0.5 + cx;
          const midY = (curr.py + next.py) * 0.5 + cy;
          ctx.quadraticCurveTo(curr.px + cx, curr.py + cy, midX, midY);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  function createCamoColorTexture(maxAnisotropy) {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = mulberry32(42071);
    ctx.fillStyle = "#4e5d38";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 28; i++) {
      drawCamoBlob(ctx, rand() * size, rand() * size, 44 + rand() * 52, 26 + rand() * 34, rand() * Math.PI, i % 2 === 0 ? "#657145" : "#3d4c2a", rand, size);
    }
    for (let i = 0;i < 32; i++) {
      drawCamoBlob(ctx, rand() * size, rand() * size, 36 + rand() * 44, 20 + rand() * 28, rand() * Math.PI, i % 3 === 0 ? "#6b4f35" : "#563e29", rand, size);
    }
    for (let i = 0;i < 26; i++) {
      drawCamoBlob(ctx, rand() * size, rand() * size, 26 + rand() * 38, 14 + rand() * 22, rand() * Math.PI, "#1e221b", rand, size);
    }
    for (let i = 0;i < 16; i++) {
      drawCamoBlob(ctx, rand() * size, rand() * size, 20 + rand() * 26, 12 + rand() * 18, rand() * Math.PI, "#807a56", rand, size);
    }
    ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
    ctx.lineWidth = 1;
    for (let p = 0;p < size; p += 16) {
      ctx.beginPath();
      ctx.moveTo(p + 0.5, 0);
      ctx.lineTo(p + 0.5, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p + 0.5);
      ctx.lineTo(size, p + 0.5);
      ctx.stroke();
    }
    const texture = new THREE9.CanvasTexture(canvas);
    texture.colorSpace = THREE9.SRGBColorSpace;
    texture.wrapS = THREE9.RepeatWrapping;
    texture.wrapT = THREE9.RepeatWrapping;
    texture.repeat.set(1.15, 1.15);
    texture.anisotropy = maxAnisotropy;
    texture.needsUpdate = true;
    return texture;
  }
  function createCamoBumpTexture(maxAnisotropy) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = mulberry32(99173);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    const img = ctx.getImageData(0, 0, size, size);
    const data = img.data;
    for (let y = 0;y < size; y++) {
      for (let x = 0;x < size; x++) {
        const idx = (y * size + x) * 4;
        const twill = ((x + y) % 4 === 0 ? 10 : -6) + (rand() - 0.5) * 18;
        const ripstop = x % 16 === 0 || y % 16 === 0 ? 14 : 0;
        const v = Math.max(0, Math.min(255, 128 + twill + ripstop));
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const texture = new THREE9.CanvasTexture(canvas);
    texture.wrapS = THREE9.RepeatWrapping;
    texture.wrapT = THREE9.RepeatWrapping;
    texture.repeat.set(2.5, 2.5);
    texture.anisotropy = maxAnisotropy;
    texture.needsUpdate = true;
    return texture;
  }
  function createContactShadowTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.04, size * 0.5, size * 0.5, size * 0.5);
    grad.addColorStop(0, "rgba(20, 24, 28, 0.52)");
    grad.addColorStop(0.32, "rgba(20, 24, 28, 0.28)");
    grad.addColorStop(0.65, "rgba(20, 24, 28, 0.08)");
    grad.addColorStop(1, "rgba(20, 24, 28, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE9.CanvasTexture(canvas);
    texture.colorSpace = THREE9.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }
  function createMuzzleFlashTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size * 0.5;
    const cy = size * 0.5;
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    halo.addColorStop(0, "rgba(255, 250, 210, 1.0)");
    halo.addColorStop(0.22, "rgba(255, 200, 75, 0.92)");
    halo.addColorStop(0.55, "rgba(255, 110, 20, 0.45)");
    halo.addColorStop(1, "rgba(255, 70, 0, 0.0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.translate(cx, cy);
    const spikes = 6;
    for (let i = 0;i < spikes; i++) {
      ctx.rotate(Math.PI * 2 / spikes);
      const spikeGrad = ctx.createLinearGradient(0, 0, size * 0.46, 0);
      spikeGrad.addColorStop(0, "rgba(255, 255, 235, 0.95)");
      spikeGrad.addColorStop(0.45, "rgba(255, 185, 55, 0.65)");
      spikeGrad.addColorStop(1, "rgba(255, 100, 10, 0.0)");
      ctx.fillStyle = spikeGrad;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(size * 0.46, 0);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    const texture = new THREE9.CanvasTexture(canvas);
    texture.colorSpace = THREE9.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }
  function createSergeantTextures(maxAnisotropy) {
    const safeAniso = Math.max(1, maxAnisotropy);
    const camoColor = createCamoColorTexture(safeAniso);
    const camoBump = createCamoBumpTexture(safeAniso);
    const contactShadow = createContactShadowTexture();
    const muzzleFlash = createMuzzleFlashTexture();
    return {
      camoColor,
      camoBump,
      contactShadow,
      muzzleFlash,
      dispose: () => {
        camoColor.dispose();
        camoBump.dispose();
        contactShadow.dispose();
        muzzleFlash.dispose();
      }
    };
  }

  // derived-src/mp/createMilitaryPoliceOfficer.ts
  var THREE12 = __toESM(require_three());

  // derived-src/mp/materials.ts
  var THREE10 = __toESM(require_three());
  function createOfficerMaterials(textures) {
    const navyShirt = new THREE10.MeshStandardMaterial({
      map: textures.navyFabricMap,
      bumpMap: textures.navyFabricBump,
      bumpScale: 0.004,
      roughness: 0.86,
      metalness: 0
    });
    const navyTrousers = new THREE10.MeshStandardMaterial({
      map: textures.navyTrouserMap,
      bumpMap: textures.navyFabricBump,
      bumpScale: 0.0045,
      roughness: 0.88,
      metalness: 0
    });
    const navySeamDark = new THREE10.MeshStandardMaterial({
      color: 396572,
      roughness: 0.9,
      metalness: 0
    });
    const vestBody = new THREE10.MeshStandardMaterial({
      map: textures.vestNylonMap,
      bumpMap: textures.vestNylonBump,
      bumpScale: 0.008,
      roughness: 0.78,
      metalness: 0.03
    });
    const vestWebbing = new THREE10.MeshStandardMaterial({
      color: 789776,
      bumpMap: textures.vestNylonBump,
      bumpScale: 0.006,
      roughness: 0.68,
      metalness: 0.05
    });
    const vestPouch = new THREE10.MeshStandardMaterial({
      color: 1052948,
      bumpMap: textures.vestNylonBump,
      bumpScale: 0.007,
      roughness: 0.74,
      metalness: 0.04
    });
    const vestFrontMpPatch = new THREE10.MeshStandardMaterial({
      map: textures.vestFrontMpPatch,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const vestBackMpPatch = new THREE10.MeshStandardMaterial({
      map: textures.vestBackMpPatch,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const capCrown = new THREE10.MeshStandardMaterial({
      map: textures.capFabricMap,
      bumpMap: textures.navyFabricBump,
      bumpScale: 0.003,
      roughness: 0.8,
      metalness: 0.03
    });
    const capBrimUnder = new THREE10.MeshStandardMaterial({
      color: 329225,
      roughness: 0.94,
      metalness: 0
    });
    const capMpPatch = new THREE10.MeshStandardMaterial({
      map: textures.capMpPatch,
      roughness: 0.72,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const sleevePatch = new THREE10.MeshStandardMaterial({
      map: textures.sleeveMpPatch,
      transparent: true,
      alphaTest: 0.25,
      roughness: 0.76,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const skin = new THREE10.MeshStandardMaterial({
      map: textures.skinMap,
      roughness: 0.64,
      metalness: 0
    });
    const lip = new THREE10.MeshStandardMaterial({
      color: 11630949,
      roughness: 0.56,
      metalness: 0
    });
    const hair = new THREE10.MeshStandardMaterial({
      color: 2234901,
      roughness: 0.92,
      metalness: 0
    });
    const eyeBrow = new THREE10.MeshStandardMaterial({
      color: 2300436,
      roughness: 0.88,
      metalness: 0
    });
    const eye = new THREE10.MeshStandardMaterial({
      map: textures.eyeIrisMap,
      roughness: 0.16,
      metalness: 0
    });
    const eyelid = new THREE10.MeshStandardMaterial({
      color: 10251604,
      roughness: 0.66,
      metalness: 0
    });
    const beltLeather = new THREE10.MeshStandardMaterial({
      color: 1184534,
      bumpMap: textures.leatherBump,
      bumpScale: 0.005,
      roughness: 0.42,
      metalness: 0.08
    });
    const buckleSilver = new THREE10.MeshStandardMaterial({
      color: 13686494,
      roughness: 0.24,
      metalness: 0.92
    });
    const polymerBlack = new THREE10.MeshStandardMaterial({
      color: 1908774,
      roughness: 0.46,
      metalness: 0.12
    });
    const radioScreen = new THREE10.MeshStandardMaterial({
      color: 2241322,
      roughness: 0.22,
      metalness: 0.35
    });
    const bootLeather = new THREE10.MeshStandardMaterial({
      color: 1118741,
      bumpMap: textures.leatherBump,
      bumpScale: 0.004,
      roughness: 0.36,
      metalness: 0.08
    });
    const bootLace = new THREE10.MeshStandardMaterial({
      color: 658189,
      roughness: 0.9,
      metalness: 0
    });
    const bootSole = new THREE10.MeshStandardMaterial({
      color: 1316120,
      bumpMap: textures.rubberSoleBump,
      bumpScale: 0.009,
      roughness: 0.86,
      metalness: 0
    });
    const watchStrap = new THREE10.MeshStandardMaterial({
      color: 1184792,
      roughness: 0.52,
      metalness: 0.15
    });
    const brassButton = new THREE10.MeshStandardMaterial({
      color: 12755282,
      roughness: 0.3,
      metalness: 0.88
    });
    const all = [
      navyShirt,
      navyTrousers,
      navySeamDark,
      vestBody,
      vestWebbing,
      vestPouch,
      vestFrontMpPatch,
      vestBackMpPatch,
      capCrown,
      capBrimUnder,
      capMpPatch,
      sleevePatch,
      skin,
      lip,
      hair,
      eyeBrow,
      eye,
      eyelid,
      beltLeather,
      buckleSilver,
      polymerBlack,
      radioScreen,
      bootLeather,
      bootLace,
      bootSole,
      watchStrap,
      brassButton
    ];
    return {
      navyShirt,
      navyTrousers,
      navySeamDark,
      vestBody,
      vestWebbing,
      vestPouch,
      vestFrontMpPatch,
      vestBackMpPatch,
      capCrown,
      capBrimUnder,
      capMpPatch,
      sleevePatch,
      skin,
      lip,
      hair,
      eyeBrow,
      eye,
      eyelid,
      beltLeather,
      buckleSilver,
      polymerBlack,
      radioScreen,
      bootLeather,
      bootLace,
      bootSole,
      watchStrap,
      brassButton,
      dispose: () => {
        for (const mat of all) {
          mat.dispose();
        }
      }
    };
  }

  // derived-src/mp/textures.ts
  var THREE11 = __toESM(require_three());
  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not acquire 2D canvas context");
    }
    return [canvas, ctx];
  }
  function mulberry322(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function finalizeTexture(canvas, isColor, anisotropy, repeatX = 1, repeatY = 1) {
    const tex = new THREE11.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE11.SRGBColorSpace : THREE11.NoColorSpace;
    tex.anisotropy = anisotropy;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE11.RepeatWrapping;
      tex.wrapT = THREE11.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    return tex;
  }
  function drawTwillFabric(baseColor, darkTone, lightTone, seed, addCreaseShadows) {
    const size = 256;
    const [cColor, ctxC] = makeCanvas(size, size);
    const [cBump, ctxB] = makeCanvas(size, size);
    const rand = mulberry322(seed);
    ctxC.fillStyle = baseColor;
    ctxC.fillRect(0, 0, size, size);
    ctxB.fillStyle = "#808080";
    ctxB.fillRect(0, 0, size, size);
    ctxC.lineWidth = 1;
    ctxB.lineWidth = 1;
    for (let i = -size;i < size * 2; i += 4) {
      ctxC.strokeStyle = i % 8 === 0 ? lightTone : darkTone;
      ctxC.beginPath();
      ctxC.moveTo(i, 0);
      ctxC.lineTo(i + size, size);
      ctxC.stroke();
      ctxB.strokeStyle = i % 8 === 0 ? "rgba(205,205,205,0.28)" : "rgba(65,65,65,0.28)";
      ctxB.beginPath();
      ctxB.moveTo(i, 0);
      ctxB.lineTo(i + size, size);
      ctxB.stroke();
    }
    for (let i = 0;i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 1 + rand() * 3;
      const bright = rand() > 0.5;
      ctxC.fillStyle = bright ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.04)";
      ctxC.fillRect(x, y, w, 1);
      ctxB.fillStyle = bright ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
      ctxB.fillRect(x, y, w, 1);
    }
    if (addCreaseShadows) {
      const grad = ctxC.createLinearGradient(0, 0, size, 0);
      grad.addColorStop(0, "rgba(0,0,0,0.08)");
      grad.addColorStop(0.24, "rgba(255,255,255,0.03)");
      grad.addColorStop(0.5, "rgba(0,0,0,0.06)");
      grad.addColorStop(0.76, "rgba(255,255,255,0.03)");
      grad.addColorStop(1, "rgba(0,0,0,0.08)");
      ctxC.fillStyle = grad;
      ctxC.fillRect(0, 0, size, size);
      for (let y = 24;y < size; y += 52) {
        const fGrad = ctxC.createLinearGradient(0, y - 10, 0, y + 10);
        fGrad.addColorStop(0, "rgba(0,0,0,0)");
        fGrad.addColorStop(0.5, "rgba(0,0,0,0.09)");
        fGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctxC.fillStyle = fGrad;
        ctxC.fillRect(0, y - 10, size, 20);
      }
    }
    return { color: cColor, bump: cBump };
  }
  function drawBallisticNylon() {
    const size = 256;
    const [cColor, ctxC] = makeCanvas(size, size);
    const [cBump, ctxB] = makeCanvas(size, size);
    const rand = mulberry322(4207);
    ctxC.fillStyle = "#121315";
    ctxC.fillRect(0, 0, size, size);
    ctxB.fillStyle = "#787878";
    ctxB.fillRect(0, 0, size, size);
    const step = 4;
    for (let y = 0;y < size; y += step) {
      for (let x = 0;x < size; x += step) {
        const odd = (x / step + y / step) % 2 === 0;
        const jitter = (rand() - 0.5) * 8;
        if (odd) {
          ctxC.fillStyle = `rgba(255,255,255,${0.032 + Math.max(0, jitter * 0.002)})`;
          ctxB.fillStyle = "rgba(215,215,215,0.45)";
        } else {
          ctxC.fillStyle = "rgba(0,0,0,0.12)";
          ctxB.fillStyle = "rgba(65,65,65,0.45)";
        }
        ctxC.fillRect(x, y, step - 0.5, step - 0.5);
        ctxB.fillRect(x, y, step - 0.5, step - 0.5);
      }
    }
    return { color: cColor, bump: cBump };
  }
  function drawMpPatch(width, height, bgHex, fontSize, letterSpacingRatio, borderWidth, borderColor, includeLoopTexture) {
    const [canvas, ctx] = makeCanvas(width, height);
    const rand = mulberry322(991);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);
    if (includeLoopTexture) {
      for (let i = 0;i < 3200; i++) {
        const x = rand() * width;
        const y = rand() * height;
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(x, y, 2, 2);
      }
    }
    if (borderWidth > 0) {
      const inset = Math.round(height * 0.055);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
      ctx.save();
      ctx.setLineDash([Math.max(4, borderWidth * 2.2), Math.max(3, borderWidth * 1.4)]);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = Math.max(1.5, borderWidth * 0.35);
      ctx.strokeRect(inset + borderWidth * 1.4, inset + borderWidth * 1.4, width - (inset + borderWidth * 1.4) * 2, height - (inset + borderWidth * 1.4) * 2);
      ctx.restore();
    }
    ctx.save();
    ctx.font = `800 ${fontSize}px "Arial Black", "Impact", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cx = width / 2;
    const cy = height / 2 + fontSize * 0.035;
    const offset = fontSize * letterSpacingRatio;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillText("M", cx - offset, cy + 4);
    ctx.fillText("P", cx + offset, cy + 4);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("M", cx - offset, cy);
    ctx.fillText("P", cx + offset, cy);
    ctx.restore();
    return canvas;
  }
  function drawSleevePatch() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(size * 0.16, size * 0.1);
    ctx.lineTo(size * 0.84, size * 0.1);
    ctx.lineTo(size * 0.84, size * 0.56);
    ctx.quadraticCurveTo(size * 0.84, size * 0.82, size * 0.5, size * 0.93);
    ctx.quadraticCurveTo(size * 0.16, size * 0.82, size * 0.16, size * 0.56);
    ctx.closePath();
    ctx.fillStyle = "#121822";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#c9a64c";
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 84px "Arial Black", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MP", size * 0.5, size * 0.5);
    return canvas;
  }
  function drawCapFabric() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    const rand = mulberry322(1802);
    ctx.fillStyle = "#091122";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(x, y, 2, 1);
    }
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 2;
    for (let x = 0;x < size; x += size / 4) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    return canvas;
  }
  function drawSkinMap() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    const rand = mulberry322(731);
    ctx.fillStyle = "#d4a382";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 45; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 18 + rand() * 38;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const warm = rand() > 0.45;
      g.addColorStop(0, warm ? "rgba(186,118,86,0.07)" : "rgba(235,198,168,0.06)");
      g.addColorStop(1, "rgba(212,163,130,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0;i < 1800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,240,225,0.03)" : "rgba(110,65,45,0.03)";
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    return canvas;
  }
  function drawLeatherBump() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    const rand = mulberry322(551);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 2.2;
      const v = 100 + Math.floor(rand() * 55);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }
  function drawRubberSoleBump() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    ctx.fillStyle = "#555555";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#c8c8c8";
    for (let y = 8;y < size; y += 28) {
      ctx.fillRect(10, y, size - 20, 14);
    }
    return canvas;
  }
  function drawContactShadow() {
    const size = 512;
    const [canvas, ctx] = makeCanvas(size, size);
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);
    const wide = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.48);
    wide.addColorStop(0, "rgba(30, 36, 48, 0.30)");
    wide.addColorStop(0.42, "rgba(30, 36, 48, 0.14)");
    wide.addColorStop(0.75, "rgba(30, 36, 48, 0.04)");
    wide.addColorStop(1, "rgba(30, 36, 48, 0.0)");
    ctx.fillStyle = wide;
    ctx.fillRect(0, 0, size, size);
    for (const dx of [-58, 58]) {
      const boot = ctx.createRadialGradient(cx + dx, cy + 6, 4, cx + dx, cy + 6, 72);
      boot.addColorStop(0, "rgba(20, 24, 34, 0.34)");
      boot.addColorStop(0.55, "rgba(20, 24, 34, 0.10)");
      boot.addColorStop(1, "rgba(20, 24, 34, 0.0)");
      ctx.fillStyle = boot;
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + 6, 62, 86, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }
  function drawEyeIris() {
    const size = 128;
    const [canvas, ctx] = makeCanvas(size, size);
    const c = size / 2;
    ctx.fillStyle = "#e7e4df";
    ctx.fillRect(0, 0, size, size);
    const irisR = 29;
    const irisGrad = ctx.createRadialGradient(c, c, 8, c, c, irisR);
    irisGrad.addColorStop(0, "#16110d");
    irisGrad.addColorStop(0.45, "#3b2c20");
    irisGrad.addColorStop(0.82, "#5a432e");
    irisGrad.addColorStop(1, "#1e1814");
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(c, c, irisR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0d0d0f";
    ctx.beginPath();
    ctx.arc(c, c, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(c - 7, c - 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }
  function createProceduralTextures3(maxAnisotropy) {
    const aniso = Math.max(1, maxAnisotropy);
    const shirt = drawTwillFabric("#0c1830", "rgba(2,5,12,0.28)", "rgba(38,66,118,0.09)", 101, false);
    const trousers = drawTwillFabric("#0a152b", "rgba(2,4,10,0.30)", "rgba(34,58,106,0.08)", 203, true);
    const nylon = drawBallisticNylon();
    const navyFabricMap = finalizeTexture(shirt.color, true, aniso, 2.5, 2.5);
    const navyFabricBump = finalizeTexture(shirt.bump, false, aniso, 2.5, 2.5);
    const navyTrouserMap = finalizeTexture(trousers.color, true, aniso, 1.5, 2);
    const vestNylonMap = finalizeTexture(nylon.color, true, aniso, 2, 2);
    const vestNylonBump = finalizeTexture(nylon.bump, false, aniso, 2, 2);
    const vestFrontMpPatch = finalizeTexture(drawMpPatch(1024, 512, "#0d0e11", 360, 0.215, 8, "rgba(255,255,255,0.10)", true), true, aniso);
    const vestBackMpPatch = finalizeTexture(drawMpPatch(1024, 512, "#0d0e11", 360, 0.215, 8, "rgba(255,255,255,0.10)", true), true, aniso);
    const capMpPatch = finalizeTexture(drawMpPatch(512, 256, "#091122", 180, 0.22, 0, "transparent", false), true, aniso);
    const sleeveMpPatch = finalizeTexture(drawSleevePatch(), true, aniso);
    const capFabricMap = finalizeTexture(drawCapFabric(), true, aniso, 2, 1);
    const skinMap = finalizeTexture(drawSkinMap(), true, aniso, 1, 1);
    const leatherBump = finalizeTexture(drawLeatherBump(), false, aniso, 2, 2);
    const rubberSoleBump = finalizeTexture(drawRubberSoleBump(), false, aniso, 1, 2);
    const contactShadowMap = finalizeTexture(drawContactShadow(), true, aniso);
    const eyeIrisMap = finalizeTexture(drawEyeIris(), true, aniso);
    const all = [
      navyFabricMap,
      navyFabricBump,
      navyTrouserMap,
      vestNylonMap,
      vestNylonBump,
      vestFrontMpPatch,
      vestBackMpPatch,
      capMpPatch,
      sleeveMpPatch,
      capFabricMap,
      skinMap,
      leatherBump,
      rubberSoleBump,
      contactShadowMap,
      eyeIrisMap
    ];
    return {
      navyFabricMap,
      navyFabricBump,
      navyTrouserMap,
      vestNylonMap,
      vestNylonBump,
      vestFrontMpPatch,
      vestBackMpPatch,
      capMpPatch,
      sleeveMpPatch,
      capFabricMap,
      skinMap,
      leatherBump,
      rubberSoleBump,
      contactShadowMap,
      eyeIrisMap,
      dispose: () => {
        for (const tex of all) {
          tex.dispose();
        }
      }
    };
  }

  // derived-src/mp/createMilitaryPoliceOfficer.ts
  var _vS = new THREE12.Vector3;
  var _vT = new THREE12.Vector3;
  var _vDir2 = new THREE12.Vector3;
  var _vU = new THREE12.Vector3;
  var _vPole = new THREE12.Vector3;
  var _vOut = new THREE12.Vector3;
  var _vUpper = new THREE12.Vector3;
  var _vElbow = new THREE12.Vector3;
  var _vFore = new THREE12.Vector3;
  var _vX2 = new THREE12.Vector3;
  var _vY2 = new THREE12.Vector3;
  var _vZ2 = new THREE12.Vector3;
  var _mBasis = new THREE12.Matrix4;
  var _qTarget = new THREE12.Quaternion;
  var _qBlend = new THREE12.Quaternion;
  var _eTmp = new THREE12.Euler(0, 0, 0, "XYZ");
  var ARM_L1 = 0.262;
  var ARM_L2 = 0.312;
  var LEG_L1 = 0.395;
  var LEG_L2 = 0.295;
  var FOOT_SOLE_OFFSET = 0.2;
  var FOOT_HEEL_Z2 = -0.07;
  var FOOT_TOE_Z2 = 0.166;
  function smoothstep013(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }
  function solveLegIK2(hip, knee, ankle, hipWorldY, footZ, footClearY, footPitch, hipRollZ) {
    const heelY = -FOOT_SOLE_OFFSET * Math.cos(footPitch) - FOOT_HEEL_Z2 * Math.sin(footPitch);
    const toeY = -FOOT_SOLE_OFFSET * Math.cos(footPitch) - FOOT_TOE_Z2 * Math.sin(footPitch);
    const ankleTargetY = footClearY + Math.max(-heelY, -toeY);
    const dy = ankleTargetY - hipWorldY;
    const dz = footZ;
    const rawDist = Math.hypot(dz, dy);
    const minDist = Math.abs(LEG_L1 - LEG_L2) + 0.04;
    const maxDist = LEG_L1 + LEG_L2 - 0.008;
    const dist = THREE12.MathUtils.clamp(rawDist, minDist, maxDist);
    const cosKnee = THREE12.MathUtils.clamp((LEG_L1 * LEG_L1 + LEG_L2 * LEG_L2 - dist * dist) / (2 * LEG_L1 * LEG_L2), -1, 1);
    const kneeFlex = Math.PI - Math.acos(cosKnee);
    const baseAngle = Math.atan2(dz, -dy);
    const cosAlpha = THREE12.MathUtils.clamp((LEG_L1 * LEG_L1 + dist * dist - LEG_L2 * LEG_L2) / (2 * LEG_L1 * dist), -1, 1);
    const alpha = Math.acos(cosAlpha);
    const thighAngle = baseAngle + alpha;
    const hipX = -thighAngle;
    const kneeX = kneeFlex;
    const ankleX = footPitch - (hipX + kneeX);
    hip.rotation.set(hipX, 0, hipRollZ);
    knee.rotation.set(kneeX, 0, 0);
    ankle.rotation.set(ankleX, 0, -hipRollZ * 0.7);
  }
  function evalGaitFoot(phase01, strideHalf, liftHeight) {
    const p = (phase01 % 1 + 1) % 1;
    if (p < 0.5) {
      const u = p / 0.5;
      const z = THREE12.MathUtils.lerp(strideHalf, -strideHalf, u);
      let pitch = 0;
      if (u < 0.16) {
        pitch = THREE12.MathUtils.lerp(-0.18, 0, smoothstep013(u / 0.16));
      } else if (u > 0.72) {
        pitch = THREE12.MathUtils.lerp(0, 0.28, smoothstep013((u - 0.72) / 0.28));
      }
      return { z, clearY: 0, pitch };
    }
    const u = (p - 0.5) / 0.5;
    const zProg = 0.28 * u + 0.72 * smoothstep013(u);
    const z = THREE12.MathUtils.lerp(-strideHalf, strideHalf, zProg);
    const clearY = liftHeight * Math.pow(Math.sin(u * Math.PI), 0.8);
    let pitch = 0;
    if (u < 0.28) {
      pitch = THREE12.MathUtils.lerp(0.28, -0.04, smoothstep013(u / 0.28));
    } else if (u < 0.72) {
      pitch = THREE12.MathUtils.lerp(-0.04, -0.1, (u - 0.28) / 0.44);
    } else {
      pitch = THREE12.MathUtils.lerp(-0.1, -0.18, smoothstep013((u - 0.72) / 0.28));
    }
    return { z, clearY, pitch };
  }
  function solveArmIK2(shoulder, elbow, targetInSpine, elbowPoleDir, outQuat) {
    _vS.copy(shoulder.position);
    _vT.copy(targetInSpine);
    _vDir2.subVectors(_vT, _vS);
    const rawDist = _vDir2.length();
    const minDist = Math.abs(ARM_L1 - ARM_L2) + 0.015;
    const maxDist = ARM_L1 + ARM_L2 - 0.006;
    const dist = THREE12.MathUtils.clamp(rawDist, minDist, maxDist);
    if (rawDist > 0.00001) {
      _vU.copy(_vDir2).divideScalar(rawDist);
    } else {
      _vU.set(0, -1, 0);
    }
    _vPole.copy(elbowPoleDir);
    _vOut.copy(_vPole).addScaledVector(_vU, -_vPole.dot(_vU));
    if (_vOut.lengthSq() < 0.000001) {
      _vOut.set(0, -1, 0);
    }
    _vOut.normalize();
    const cosAlpha = THREE12.MathUtils.clamp((ARM_L1 * ARM_L1 + dist * dist - ARM_L2 * ARM_L2) / (2 * ARM_L1 * dist), -1, 1);
    const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
    const cosGamma = THREE12.MathUtils.clamp((ARM_L1 * ARM_L1 + ARM_L2 * ARM_L2 - dist * dist) / (2 * ARM_L1 * ARM_L2), -1, 1);
    const elbowBend = Math.PI - Math.acos(cosGamma);
    _vUpper.copy(_vU).multiplyScalar(cosAlpha).addScaledVector(_vOut, sinAlpha).normalize();
    _vElbow.copy(_vS).addScaledVector(_vUpper, ARM_L1);
    _vFore.copy(_vS).addScaledVector(_vU, dist).sub(_vElbow).normalize();
    _vY2.copy(_vUpper).negate();
    _vZ2.copy(_vFore).addScaledVector(_vUpper, -_vFore.dot(_vUpper));
    if (_vZ2.lengthSq() < 0.000001) {
      _vZ2.copy(_vOut).negate();
    }
    _vZ2.normalize();
    _vX2.crossVectors(_vY2, _vZ2).normalize();
    _vZ2.crossVectors(_vX2, _vY2).normalize();
    _mBasis.makeBasis(_vX2, _vY2, _vZ2);
    outQuat.setFromRotationMatrix(_mBasis);
    shoulder.quaternion.copy(outQuat);
    elbow.rotation.set(-elbowBend, 0, 0);
    return elbowBend;
  }
  function createRoundedPlateGeometry(width, height, depth, radius, bevelSize = 0.006, bevelThickness = 0.006) {
    const w = width / 2;
    const h = height / 2;
    const r = Math.min(radius, w * 0.45, h * 0.45);
    const shape = new THREE12.Shape;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);
    const geo = new THREE12.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, depth - bevelThickness * 2),
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize,
      bevelThickness
    });
    geo.center();
    return geo;
  }
  function createCarrierPlateGeometry(width, height, depth) {
    const hw = width / 2;
    const hh = height / 2;
    const cutX = hw * 0.62;
    const cutY = hh * 0.56;
    const r = 0.022;
    const shape = new THREE12.Shape;
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, cutY);
    shape.quadraticCurveTo(hw, cutY + 0.025, hw - 0.015, cutY + 0.042);
    shape.lineTo(cutX, hh - 0.008);
    shape.quadraticCurveTo(cutX - 0.015, hh, cutX - 0.032, hh);
    shape.lineTo(-cutX + 0.032, hh);
    shape.quadraticCurveTo(-cutX + 0.015, hh, -cutX, hh - 0.008);
    shape.lineTo(-hw + 0.015, cutY + 0.042);
    shape.quadraticCurveTo(-hw, cutY + 0.025, -hw, cutY);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const geo = new THREE12.ExtrudeGeometry(shape, {
      depth: depth - 0.018,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.012
    });
    geo.center();
    return geo;
  }
  function createSculptedHeadGeometry() {
    const geo = new THREE12.SphereGeometry(0.1, 36, 28);
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      x *= 0.84;
      y *= 1.17;
      z *= 0.99;
      const yn = y / 0.117;
      if (yn < 0.05) {
        const t = Math.min(1, (0.05 - yn) / 1.05);
        const jawTaper = 1 - t * 0.3;
        x *= jawTaper;
        if (z > 0) {
          z += (1 - Math.abs(x / 0.07)) * Math.sin(t * Math.PI) * 0.007;
        } else {
          z *= 1 - t * 0.28;
        }
      }
      if (yn > -0.35 && yn < 0.45 && Math.abs(x) > 0.05) {
        x *= 0.95;
      }
      if (z > 0.02) {
        const faceMask = Math.exp(-Math.pow(x / 0.068, 2));
        if (yn > 0.18 && yn < 0.46) {
          z += 0.0055 * faceMask * Math.sin((yn - 0.18) / 0.28 * Math.PI);
        } else if (yn > -0.02 && yn < 0.16) {
          const eyeX = Math.exp(-Math.pow((Math.abs(x) - 0.031) / 0.022, 2));
          z -= 0.006 * eyeX * Math.sin((yn + 0.02) / 0.18 * Math.PI);
        }
      }
      if (z < 0 && yn > -0.15 && yn < 0.72) {
        z -= 0.008 * Math.sin((yn + 0.15) / 0.87 * Math.PI);
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function createCapVisorGeometry() {
    const width = 0.194;
    const length = 0.128;
    const thickness = 0.0095;
    const geo = new THREE12.BoxGeometry(width, thickness, length, 24, 1, 10);
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      let z = pos.getZ(i);
      const zn = (z + length / 2) / length;
      const xn = x / (width / 2);
      const curveBack = Math.pow(Math.abs(xn), 2.45) * 0.03 * zn;
      z -= curveBack;
      const archY = -Math.pow(Math.abs(xn), 2.1) * 0.008 * (0.3 + 0.7 * zn);
      x *= 1 - zn * 0.07;
      const slopeY = -zn * 0.005;
      pos.setXYZ(i, x, y + archY + slopeY, z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function createTaperedFootShape(scaleX = 1, scaleZ = 1) {
    const sx = (v) => v * scaleX;
    const sz = (v) => v * scaleZ;
    const s = new THREE12.Shape;
    s.moveTo(0, sz(0.07));
    s.bezierCurveTo(sx(0.031), sz(0.07), sx(0.036), sz(0.044), sx(0.033), sz(0.012));
    s.bezierCurveTo(sx(0.03), sz(-0.022), sx(0.043), sz(-0.062), sx(0.041), sz(-0.098));
    s.bezierCurveTo(sx(0.038), sz(-0.132), sx(0.024), sz(-0.162), 0, sz(-0.166));
    s.bezierCurveTo(sx(-0.024), sz(-0.162), sx(-0.038), sz(-0.132), sx(-0.041), sz(-0.098));
    s.bezierCurveTo(sx(-0.043), sz(-0.062), sx(-0.03), sz(-0.022), sx(-0.033), sz(0.012));
    s.bezierCurveTo(sx(-0.036), sz(0.044), sx(-0.031), sz(0.07), 0, sz(0.07));
    return s;
  }
  function createCurvedPatchGeometry(width, height, curveRadius) {
    const geo = new THREE12.PlaneGeometry(width, height, 12, 4);
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const theta = x / curveRadius;
      const nx = Math.sin(theta) * curveRadius;
      const nz = (Math.cos(theta) - 1) * curveRadius;
      const nyCurve = -Math.pow(y / (height * 0.5), 2) * 0.002;
      pos.setXYZ(i, nx, y, nz + nyCurve);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function setShadowFlags(obj) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }
  function buildHand(materials, sideSign) {
    const hand = new THREE12.Group;
    const palm = new THREE12.Mesh(createRoundedPlateGeometry(0.036, 0.082, 0.072, 0.012, 0.006, 0.006), materials.skin);
    palm.position.set(0, -0.044, 0.004);
    hand.add(palm);
    const knuckles = new THREE12.Mesh(new THREE12.CapsuleGeometry(0.014, 0.046, 4, 8), materials.skin);
    knuckles.rotation.x = Math.PI / 2;
    knuckles.position.set(-sideSign * 0.003, -0.082, 0.004);
    hand.add(knuckles);
    const fingerLengths = [0.056, 0.062, 0.058, 0.045];
    const fingerZ = [0.026, 0.009, -0.008, -0.025];
    for (let f = 0;f < 4; f++) {
      const fGroup = new THREE12.Group;
      fGroup.position.set(-sideSign * 0.004, -0.083, fingerZ[f]);
      fGroup.rotation.z = sideSign * 0.19;
      const seg1 = new THREE12.Mesh(new THREE12.CapsuleGeometry(0.0078, fingerLengths[f] * 0.55, 4, 8), materials.skin);
      seg1.position.y = -fingerLengths[f] * 0.34;
      fGroup.add(seg1);
      const seg2 = new THREE12.Mesh(new THREE12.CapsuleGeometry(0.007, fingerLengths[f] * 0.42, 4, 8), materials.skin);
      seg2.position.set(sideSign * 0.004, -fingerLengths[f] * 0.72, 0);
      seg2.rotation.z = sideSign * 0.25;
      fGroup.add(seg2);
      hand.add(fGroup);
    }
    const thumb = new THREE12.Group;
    thumb.position.set(-sideSign * 0.008, -0.036, 0.036);
    thumb.rotation.x = 0.46;
    thumb.rotation.z = sideSign * 0.22;
    const thumbMesh = new THREE12.Mesh(new THREE12.CapsuleGeometry(0.0092, 0.036, 4, 8), materials.skin);
    thumbMesh.position.y = -0.018;
    thumb.add(thumbMesh);
    hand.add(thumb);
    return hand;
  }
  function buildCombatBoot(materials) {
    const boot = new THREE12.Group;
    const soleShape = createTaperedFootShape(1.03, 1.02);
    const soleGeo = new THREE12.ExtrudeGeometry(soleShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.003,
      bevelThickness: 0.003
    });
    soleGeo.rotateX(-Math.PI / 2);
    const soleMesh = new THREE12.Mesh(soleGeo, materials.bootSole);
    soleMesh.position.y = -0.197;
    boot.add(soleMesh);
    const heelShape = new THREE12.Shape;
    heelShape.moveTo(0, 0.068);
    heelShape.bezierCurveTo(0.031, 0.068, 0.035, 0.044, 0.032, 0.014);
    heelShape.lineTo(-0.032, 0.014);
    heelShape.bezierCurveTo(-0.035, 0.044, -0.031, 0.068, 0, 0.068);
    const heelGeo = new THREE12.ExtrudeGeometry(heelShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002
    });
    heelGeo.rotateX(-Math.PI / 2);
    const heelMesh = new THREE12.Mesh(heelGeo, materials.bootSole);
    heelMesh.position.y = -0.198;
    boot.add(heelMesh);
    const vampShape = createTaperedFootShape(0.93, 0.96);
    const vampGeo = new THREE12.ExtrudeGeometry(vampShape, {
      depth: 0.034,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.006,
      bevelThickness: 0.012
    });
    vampGeo.rotateX(-Math.PI / 2);
    const vampMesh = new THREE12.Mesh(vampGeo, materials.bootLeather);
    vampMesh.position.y = -0.162;
    boot.add(vampMesh);
    const toeDome = new THREE12.Mesh(new THREE12.SphereGeometry(0.038, 22, 16), materials.bootLeather);
    toeDome.scale.set(0.9, 0.62, 1.56);
    toeDome.position.set(0, -0.144, 0.098);
    toeDome.rotation.x = 0.06;
    boot.add(toeDome);
    const toeTip = new THREE12.Mesh(new THREE12.SphereGeometry(0.029, 18, 12), materials.bootLeather);
    toeTip.scale.set(0.92, 0.64, 1.38);
    toeTip.position.set(0, -0.15, 0.13);
    boot.add(toeTip);
    const instepBridge = new THREE12.Mesh(new THREE12.CylinderGeometry(0.038, 0.044, 0.095, 20), materials.bootLeather);
    instepBridge.scale.set(0.84, 1, 1.05);
    instepBridge.position.set(0, -0.112, 0.032);
    instepBridge.rotation.x = 0.56;
    boot.add(instepBridge);
    const heelCounter = new THREE12.Mesh(new THREE12.CylinderGeometry(0.038, 0.041, 0.092, 18), materials.bootLeather);
    heelCounter.scale.set(0.88, 1, 1.06);
    heelCounter.position.set(0, -0.122, -0.026);
    boot.add(heelCounter);
    const shaft = new THREE12.Mesh(new THREE12.CylinderGeometry(0.048, 0.041, 0.162, 20), materials.bootLeather);
    shaft.scale.set(0.88, 1, 1.04);
    shaft.position.set(0, -0.056, -0.008);
    boot.add(shaft);
    const collar = new THREE12.Mesh(new THREE12.TorusGeometry(0.046, 0.009, 10, 22), materials.bootLeather);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(0.88, 1.06, 1);
    collar.position.set(0, 0.02, -0.008);
    boot.add(collar);
    const tongue = new THREE12.Mesh(createRoundedPlateGeometry(0.034, 0.138, 0.015, 0.007, 0.0025, 0.0025), materials.bootLace);
    tongue.position.set(0, -0.068, 0.038);
    tongue.rotation.x = -0.22;
    boot.add(tongue);
    for (let i = 0;i < 6; i++) {
      const t = i / 5;
      const ly = -0.116 + t * 0.11;
      const lz = 0.06 - t * 0.022;
      const laceA = new THREE12.Mesh(new THREE12.BoxGeometry(0.034, 0.004, 0.0045), materials.bootLace);
      laceA.position.set(0, ly, lz);
      laceA.rotation.z = 0.28;
      boot.add(laceA);
      const laceB = new THREE12.Mesh(new THREE12.BoxGeometry(0.034, 0.004, 0.0045), materials.bootLace);
      laceB.position.set(0, ly, lz);
      laceB.rotation.z = -0.28;
      boot.add(laceB);
      for (const s of [-1, 1]) {
        const eyelet = new THREE12.Mesh(new THREE12.CylinderGeometry(0.0028, 0.0028, 0.004, 8), materials.buckleSilver);
        eyelet.rotation.x = Math.PI / 2;
        eyelet.position.set(s * 0.018, ly, lz - 0.001);
        boot.add(eyelet);
      }
    }
    return boot;
  }
  function createMilitaryPoliceOfficer(maxAnisotropy) {
    const textures = createProceduralTextures3(maxAnisotropy);
    const materials = createOfficerMaterials(textures);
    const root = new THREE12.Group;
    root.name = "MilitaryPoliceOfficer";
    const pelvis = new THREE12.Group;
    pelvis.position.set(0, 0.94, 0);
    root.add(pelvis);
    const hipShape = new THREE12.Mesh(createRoundedPlateGeometry(0.328, 0.15, 0.212, 0.065, 0.022, 0.022), materials.navyTrousers);
    hipShape.position.set(0, 0.008, 0);
    pelvis.add(hipShape);
    const flyFlap = new THREE12.Mesh(new THREE12.BoxGeometry(0.032, 0.11, 0.008), materials.navySeamDark);
    flyFlap.position.set(0, -0.008, 0.105);
    pelvis.add(flyFlap);
    const waistBand = new THREE12.Mesh(new THREE12.CylinderGeometry(0.156, 0.162, 0.052, 28), materials.navyTrousers);
    waistBand.scale.set(1.06, 1, 0.69);
    waistBand.position.set(0, 0.062, 0);
    pelvis.add(waistBand);
    const dutyBelt = new THREE12.Mesh(new THREE12.CylinderGeometry(0.164, 0.165, 0.056, 32), materials.beltLeather);
    dutyBelt.scale.set(1.07, 1, 0.72);
    dutyBelt.position.set(0, 0.062, 0.002);
    pelvis.add(dutyBelt);
    for (const angle of [-2.4, -0.82, 0.82, 2.4]) {
      const keeper = new THREE12.Mesh(new THREE12.BoxGeometry(0.015, 0.062, 0.014), materials.beltLeather);
      keeper.position.set(Math.sin(angle) * 0.175, 0.062, Math.cos(angle) * 0.12);
      keeper.rotation.y = angle;
      pelvis.add(keeper);
    }
    const buckleGroup = new THREE12.Group;
    buckleGroup.position.set(0, 0.062, 0.124);
    const bucklePlate = new THREE12.Mesh(createRoundedPlateGeometry(0.072, 0.052, 0.014, 0.006, 0.002, 0.002), materials.buckleSilver);
    buckleGroup.add(bucklePlate);
    const buckleInner = new THREE12.Mesh(new THREE12.BoxGeometry(0.052, 0.032, 0.016), materials.beltLeather);
    buckleGroup.add(buckleInner);
    const buckleBar = new THREE12.Mesh(new THREE12.CylinderGeometry(0.0032, 0.0032, 0.036, 10), materials.buckleSilver);
    buckleBar.position.set(0.002, 0, 0.008);
    buckleGroup.add(buckleBar);
    pelvis.add(buckleGroup);
    const holsterGroup = new THREE12.Group;
    holsterGroup.position.set(-0.194, 0.015, 0.006);
    holsterGroup.rotation.z = -0.08;
    holsterGroup.rotation.y = -0.14;
    const holsterHanger = new THREE12.Mesh(createRoundedPlateGeometry(0.022, 0.085, 0.064, 0.006, 0.002, 0.002), materials.polymerBlack);
    holsterHanger.position.set(0.018, 0.04, 0);
    holsterGroup.add(holsterHanger);
    const holsterBody = new THREE12.Mesh(createRoundedPlateGeometry(0.048, 0.165, 0.076, 0.012, 0.004, 0.004), materials.polymerBlack);
    holsterBody.position.set(-0.008, -0.045, 0.008);
    holsterBody.rotation.x = 0.08;
    holsterGroup.add(holsterBody);
    const holsterGuard = new THREE12.Mesh(createRoundedPlateGeometry(0.054, 0.024, 0.084, 0.005, 0.002, 0.002), materials.beltLeather);
    holsterGuard.position.set(-0.008, 0.03, 0.002);
    holsterGroup.add(holsterGuard);
    const holsteredPistol = new THREE12.Group;
    const grip = new THREE12.Mesh(createRoundedPlateGeometry(0.026, 0.068, 0.044, 0.006, 0.003, 0.003), materials.polymerBlack);
    grip.position.set(-0.012, 0.065, -0.018);
    grip.rotation.x = -0.28;
    holsteredPistol.add(grip);
    const gripSlide = new THREE12.Mesh(new THREE12.BoxGeometry(0.024, 0.026, 0.062), materials.polymerBlack);
    gripSlide.position.set(-0.012, 0.056, 0.022);
    holsteredPistol.add(gripSlide);
    holsterGroup.add(holsteredPistol);
    pelvis.add(holsterGroup);
    const radioGroup = new THREE12.Group;
    radioGroup.position.set(0.188, 0.072, 0.018);
    radioGroup.rotation.z = 0.07;
    radioGroup.rotation.y = 0.18;
    const radioCase = new THREE12.Mesh(createRoundedPlateGeometry(0.042, 0.122, 0.058, 0.008, 0.003, 0.003), materials.polymerBlack);
    radioGroup.add(radioCase);
    const radioScreen = new THREE12.Mesh(new THREE12.BoxGeometry(0.004, 0.034, 0.036), materials.radioScreen);
    radioScreen.position.set(0.021, 0.02, 0);
    radioGroup.add(radioScreen);
    const radioKnob = new THREE12.Mesh(new THREE12.CylinderGeometry(0.007, 0.008, 0.018, 12), materials.polymerBlack);
    radioKnob.position.set(0, 0.069, -0.014);
    radioGroup.add(radioKnob);
    const radioAntenna = new THREE12.Mesh(new THREE12.CylinderGeometry(0.0036, 0.0055, 0.145, 10), materials.polymerBlack);
    radioAntenna.position.set(0, 0.132, 0.014);
    radioGroup.add(radioAntenna);
    pelvis.add(radioGroup);
    const magPouch = new THREE12.Mesh(createRoundedPlateGeometry(0.068, 0.088, 0.038, 0.008, 0.003, 0.003), materials.beltLeather);
    magPouch.position.set(0.105, 0.056, 0.118);
    magPouch.rotation.y = 0.52;
    pelvis.add(magPouch);
    const magFlapSnap = new THREE12.Mesh(new THREE12.CylinderGeometry(0.0045, 0.0045, 0.006, 10), materials.buckleSilver);
    magFlapSnap.rotation.x = Math.PI / 2;
    magFlapSnap.position.set(0.114, 0.064, 0.136);
    magFlapSnap.rotation.z = 0.52;
    pelvis.add(magFlapSnap);
    const rightBeltPouch = new THREE12.Mesh(createRoundedPlateGeometry(0.056, 0.082, 0.036, 0.008, 0.003, 0.003), materials.beltLeather);
    rightBeltPouch.position.set(-0.108, 0.056, 0.114);
    rightBeltPouch.rotation.y = -0.52;
    pelvis.add(rightBeltPouch);
    for (const px of [-0.075, 0.075]) {
      const rearPouch = new THREE12.Mesh(createRoundedPlateGeometry(0.076, 0.078, 0.042, 0.01, 0.003, 0.003), materials.beltLeather);
      rearPouch.position.set(px, 0.058, -0.125);
      pelvis.add(rearPouch);
    }
    const spine = new THREE12.Group;
    spine.position.set(0, 0.09, 0);
    pelvis.add(spine);
    const chestBreath = new THREE12.Group;
    spine.add(chestBreath);
    const shirtLower = new THREE12.Mesh(new THREE12.CylinderGeometry(0.168, 0.152, 0.14, 28), materials.navyShirt);
    shirtLower.scale.set(1.06, 1, 0.72);
    shirtLower.position.set(0, 0.055, 0);
    chestBreath.add(shirtLower);
    const shirtUpper = new THREE12.Mesh(new THREE12.CylinderGeometry(0.195, 0.168, 0.3, 32), materials.navyShirt);
    shirtUpper.scale.set(1.09, 1, 0.73);
    shirtUpper.position.set(0, 0.255, 0);
    chestBreath.add(shirtUpper);
    const shoulderBridge = new THREE12.Mesh(new THREE12.CapsuleGeometry(0.088, 0.32, 8, 20), materials.navyShirt);
    shoulderBridge.rotation.z = Math.PI / 2;
    shoulderBridge.scale.set(1, 1, 1.04);
    shoulderBridge.position.set(0, 0.375, 0);
    chestBreath.add(shoulderBridge);
    const shirtCollar = new THREE12.Mesh(new THREE12.CylinderGeometry(0.078, 0.095, 0.068, 24), materials.navyShirt);
    shirtCollar.position.set(0, 0.432, -0.002);
    chestBreath.add(shirtCollar);
    const collarFoldLeft = new THREE12.Mesh(createRoundedPlateGeometry(0.058, 0.045, 0.014, 0.006, 0.002, 0.002), materials.navySeamDark);
    collarFoldLeft.position.set(0.048, 0.432, 0.068);
    collarFoldLeft.rotation.set(-0.35, 0.55, 0.28);
    chestBreath.add(collarFoldLeft);
    const collarFoldRight = new THREE12.Mesh(createRoundedPlateGeometry(0.058, 0.045, 0.014, 0.006, 0.002, 0.002), materials.navySeamDark);
    collarFoldRight.position.set(-0.048, 0.432, 0.068);
    collarFoldRight.rotation.set(-0.35, -0.55, -0.28);
    chestBreath.add(collarFoldRight);
    const frontPlate = new THREE12.Mesh(createCarrierPlateGeometry(0.325, 0.382, 0.074), materials.vestBody);
    frontPlate.position.set(0, 0.242, 0.112);
    chestBreath.add(frontPlate);
    const frontPlateCore = new THREE12.Mesh(createRoundedPlateGeometry(0.286, 0.275, 0.032, 0.022, 0.008, 0.008), materials.vestBody);
    frontPlateCore.position.set(0, 0.245, 0.14);
    chestBreath.add(frontPlateCore);
    const backPlate = new THREE12.Mesh(createCarrierPlateGeometry(0.325, 0.388, 0.07), materials.vestBody);
    backPlate.position.set(0, 0.244, -0.106);
    chestBreath.add(backPlate);
    const backPlateCore = new THREE12.Mesh(createRoundedPlateGeometry(0.282, 0.282, 0.028, 0.022, 0.008, 0.008), materials.vestBody);
    backPlateCore.position.set(0, 0.246, -0.132);
    chestBreath.add(backPlateCore);
    for (const s of [-1, 1]) {
      const cummerbund = new THREE12.Mesh(createRoundedPlateGeometry(0.052, 0.185, 0.232, 0.016, 0.006, 0.006), materials.vestWebbing);
      cummerbund.position.set(s * 0.172, 0.155, 0.004);
      chestBreath.add(cummerbund);
      for (let r = 0;r < 3; r++) {
        const molle = new THREE12.Mesh(new THREE12.BoxGeometry(0.01, 0.024, 0.222), materials.vestPouch);
        molle.position.set(s * 0.198, 0.105 + r * 0.048, 0.004);
        chestBreath.add(molle);
      }
      const shoulderStrap = new THREE12.Mesh(createRoundedPlateGeometry(0.08, 0.046, 0.272, 0.014, 0.006, 0.006), materials.vestWebbing);
      shoulderStrap.position.set(s * 0.122, 0.448, 0.004);
      chestBreath.add(shoulderStrap);
      const srBuckle = new THREE12.Mesh(new THREE12.BoxGeometry(0.046, 0.036, 0.022), materials.polymerBlack);
      srBuckle.position.set(s * 0.122, 0.408, 0.138);
      srBuckle.rotation.x = -0.18;
      chestBreath.add(srBuckle);
      const strapDown = new THREE12.Mesh(new THREE12.BoxGeometry(0.042, 0.072, 0.016), materials.vestWebbing);
      strapDown.position.set(s * 0.122, 0.392, 0.142);
      chestBreath.add(strapDown);
    }
    for (let r = 0;r < 2; r++) {
      const strip = new THREE12.Mesh(new THREE12.BoxGeometry(0.285, 0.02, 0.012), materials.vestWebbing);
      strip.position.set(0, 0.085 + r * 0.038, 0.152);
      chestBreath.add(strip);
    }
    for (const px of [-0.094, 0, 0.094]) {
      const pouch = new THREE12.Mesh(createRoundedPlateGeometry(0.078, 0.102, 0.042, 0.01, 0.004, 0.004), materials.vestPouch);
      pouch.position.set(px, 0.118, 0.168);
      chestBreath.add(pouch);
      const pouchFlap = new THREE12.Mesh(createRoundedPlateGeometry(0.076, 0.036, 0.046, 0.006, 0.003, 0.003), materials.vestWebbing);
      pouchFlap.position.set(px, 0.15, 0.169);
      chestBreath.add(pouchFlap);
      const pouchPull = new THREE12.Mesh(new THREE12.BoxGeometry(0.016, 0.028, 0.008), materials.vestWebbing);
      pouchPull.position.set(px, 0.13, 0.193);
      chestBreath.add(pouchPull);
    }
    const frontMpGeo = new THREE12.PlaneGeometry(0.242, 0.124);
    const frontMpMesh = new THREE12.Mesh(frontMpGeo, materials.vestFrontMpPatch);
    frontMpMesh.position.set(0, 0.278, 0.159);
    chestBreath.add(frontMpMesh);
    const frontMpRim = new THREE12.Mesh(createRoundedPlateGeometry(0.254, 0.136, 0.008, 0.006, 0.002, 0.002), materials.vestWebbing);
    frontMpRim.position.set(0, 0.278, 0.154);
    chestBreath.add(frontMpRim);
    const backMpGeo = new THREE12.PlaneGeometry(0.242, 0.124);
    const backMpMesh = new THREE12.Mesh(backMpGeo, materials.vestBackMpPatch);
    backMpMesh.position.set(0, 0.278, -0.149);
    backMpMesh.rotation.y = Math.PI;
    chestBreath.add(backMpMesh);
    const backMpRim = new THREE12.Mesh(createRoundedPlateGeometry(0.254, 0.136, 0.008, 0.006, 0.002, 0.002), materials.vestWebbing);
    backMpRim.position.set(0, 0.278, -0.144);
    chestBreath.add(backMpRim);
    const mic = new THREE12.Mesh(createRoundedPlateGeometry(0.036, 0.048, 0.024, 0.006, 0.002, 0.002), materials.polymerBlack);
    mic.position.set(0.138, 0.414, 0.148);
    mic.rotation.y = 0.2;
    chestBreath.add(mic);
    const cordCurve = new THREE12.CatmullRomCurve3([
      new THREE12.Vector3(0.15, 0.396, 0.142),
      new THREE12.Vector3(0.195, 0.295, 0.118),
      new THREE12.Vector3(0.208, 0.18, 0.072),
      new THREE12.Vector3(0.196, 0.065, 0.028)
    ]);
    const cordGeo = new THREE12.TubeGeometry(cordCurve, 20, 0.0045, 6, false);
    const cordMesh = new THREE12.Mesh(cordGeo, materials.polymerBlack);
    chestBreath.add(cordMesh);
    const headGroup = new THREE12.Group;
    headGroup.position.set(0, 0.44, 0.004);
    spine.add(headGroup);
    const neck = new THREE12.Mesh(new THREE12.CylinderGeometry(0.056, 0.066, 0.105, 22), materials.skin);
    neck.position.set(0, 0.036, 0);
    headGroup.add(neck);
    const headMesh = new THREE12.Mesh(createSculptedHeadGeometry(), materials.skin);
    headMesh.position.set(0, 0.168, 0.012);
    headGroup.add(headMesh);
    for (const s of [-1, 1]) {
      const ear = new THREE12.Mesh(new THREE12.SphereGeometry(0.024, 14, 12), materials.skin);
      ear.scale.set(0.45, 1.15, 0.72);
      ear.position.set(s * 0.083, 0.164, 0.002);
      ear.rotation.y = -s * 0.22;
      ear.rotation.z = s * 0.08;
      headGroup.add(ear);
    }
    const faceZ = 0.098;
    for (const s of [-1, 1]) {
      const eyeSphere = new THREE12.Mesh(new THREE12.SphereGeometry(0.0122, 18, 14), materials.eye);
      eyeSphere.position.set(s * 0.03, 0.176, faceZ - 0.006);
      eyeSphere.rotation.y = -Math.PI / 2;
      headGroup.add(eyeSphere);
      const upperLid = new THREE12.Mesh(new THREE12.TorusGeometry(0.0128, 0.0026, 8, 14, Math.PI), materials.eyelid);
      upperLid.position.set(s * 0.03, 0.177, faceZ - 0.003);
      upperLid.rotation.x = 0.12;
      headGroup.add(upperLid);
      const brow = new THREE12.Mesh(createRoundedPlateGeometry(0.034, 0.0068, 0.01, 0.003, 0.001, 0.001), materials.eyeBrow);
      brow.position.set(s * 0.031, 0.197, faceZ + 0.001);
      brow.rotation.z = -s * 0.09;
      brow.rotation.y = s * 0.16;
      headGroup.add(brow);
    }
    const noseBridge = new THREE12.Mesh(new THREE12.BoxGeometry(0.016, 0.036, 0.022), materials.skin);
    noseBridge.position.set(0, 0.163, faceZ + 0.008);
    noseBridge.rotation.x = -0.26;
    headGroup.add(noseBridge);
    const noseTip = new THREE12.Mesh(new THREE12.SphereGeometry(0.013, 14, 12), materials.skin);
    noseTip.scale.set(1.05, 0.84, 1.15);
    noseTip.position.set(0, 0.145, faceZ + 0.019);
    headGroup.add(noseTip);
    for (const s of [-1, 1]) {
      const nostril = new THREE12.Mesh(new THREE12.SphereGeometry(0.0075, 10, 8), materials.skin);
      nostril.scale.set(1, 0.72, 1);
      nostril.position.set(s * 0.01, 0.142, faceZ + 0.012);
      headGroup.add(nostril);
    }
    const upperLip = new THREE12.Mesh(createRoundedPlateGeometry(0.044, 0.008, 0.014, 0.004, 0.0015, 0.0015), materials.lip);
    upperLip.position.set(0, 0.116, faceZ + 0.006);
    upperLip.rotation.x = -0.15;
    headGroup.add(upperLip);
    const lowerLip = new THREE12.Mesh(createRoundedPlateGeometry(0.04, 0.009, 0.014, 0.004, 0.0015, 0.0015), materials.lip);
    lowerLip.position.set(0, 0.109, faceZ + 0.005);
    lowerLip.rotation.x = 0.12;
    headGroup.add(lowerLip);
    const hairBack = new THREE12.Mesh(new THREE12.SphereGeometry(0.091, 24, 16, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.22, Math.PI * 0.58), materials.hair);
    hairBack.scale.set(0.95, 1.08, 1.12);
    hairBack.position.set(0, 0.168, 0.004);
    hairBack.rotation.y = Math.PI;
    headGroup.add(hairBack);
    const hairNape = new THREE12.Mesh(new THREE12.CylinderGeometry(0.072, 0.064, 0.056, 20), materials.hair);
    hairNape.scale.set(1.02, 1, 0.85);
    hairNape.position.set(0, 0.122, -0.042);
    headGroup.add(hairNape);
    for (const s of [-1, 1]) {
      const sideburn = new THREE12.Mesh(new THREE12.BoxGeometry(0.012, 0.042, 0.022), materials.hair);
      sideburn.position.set(s * 0.076, 0.174, 0.024);
      headGroup.add(sideburn);
    }
    const capGroup = new THREE12.Group;
    capGroup.position.set(0, 0.208, 0.009);
    capGroup.rotation.x = 0;
    headGroup.add(capGroup);
    const crownGeo = new THREE12.SphereGeometry(0.1, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const crownPos = crownGeo.attributes.position;
    for (let i = 0;i < crownPos.count; i++) {
      let x = crownPos.getX(i);
      let y = crownPos.getY(i);
      let z = crownPos.getZ(i);
      x *= 0.96;
      z *= 1.12;
      y *= 1.14;
      if (z > 0.015) {
        const frontT = Math.min(1, z / 0.11);
        const yT = Math.min(1, y / 0.114);
        y += Math.sin(yT * Math.PI * 0.72) * 0.018 * frontT;
        z += Math.sin(yT * Math.PI) * 0.012 * Math.pow(frontT, 0.7);
        const flatMask = Math.exp(-Math.pow(x / 0.072, 2));
        z += 0.005 * flatMask * (1 - yT * 0.6);
      }
      crownPos.setXYZ(i, x, y, z);
    }
    crownGeo.computeVertexNormals();
    const crownMesh = new THREE12.Mesh(crownGeo, materials.capCrown);
    capGroup.add(crownMesh);
    const capBand = new THREE12.Mesh(new THREE12.CylinderGeometry(0.095, 0.096, 0.024, 28), materials.capCrown);
    capBand.scale.set(0.96, 1, 1.11);
    capBand.position.set(0, 0.006, 0.004);
    capGroup.add(capBand);
    const brimSeam = new THREE12.Mesh(new THREE12.TorusGeometry(0.096, 0.0028, 8, 32), materials.navySeamDark);
    brimSeam.rotation.x = Math.PI / 2;
    brimSeam.scale.set(0.97, 1.12, 1);
    brimSeam.position.set(0, -0.002, 0.006);
    capGroup.add(brimSeam);
    const capButton = new THREE12.Mesh(new THREE12.CylinderGeometry(0.0095, 0.0105, 0.008, 14), materials.capBrimUnder);
    capButton.position.set(0, 0.118, -0.006);
    capGroup.add(capButton);
    const visorGeo = createCapVisorGeometry();
    const visorTop = new THREE12.Mesh(visorGeo, materials.capCrown);
    visorTop.position.set(0, 0.003, 0.15);
    capGroup.add(visorTop);
    const visorUnder = new THREE12.Mesh(visorGeo, materials.capBrimUnder);
    visorUnder.scale.set(0.992, 0.42, 0.992);
    visorUnder.position.set(0, -0.0015, 0.149);
    capGroup.add(visorUnder);
    const capMpGeo = createCurvedPatchGeometry(0.072, 0.038, 0.135);
    const capMpMesh = new THREE12.Mesh(capMpGeo, materials.capMpPatch);
    capMpMesh.position.set(0, 0.056, 0.115);
    capMpMesh.rotation.x = -0.18;
    capGroup.add(capMpMesh);
    function buildArm(sideSign) {
      const shoulder = new THREE12.Group;
      shoulder.position.set(sideSign * 0.242, 0.375, 0);
      shoulder.rotation.z = sideSign * 0.155;
      spine.add(shoulder);
      const shoulderCap = new THREE12.Mesh(new THREE12.SphereGeometry(0.072, 20, 16), materials.navyShirt);
      shoulderCap.scale.set(0.98, 1.08, 1);
      shoulder.add(shoulderCap);
      const upperArm = new THREE12.Mesh(new THREE12.CylinderGeometry(0.062, 0.053, 0.255, 22), materials.navyShirt);
      upperArm.position.set(0, -0.132, 0);
      shoulder.add(upperArm);
      const patch = new THREE12.Mesh(new THREE12.PlaneGeometry(0.058, 0.062), materials.sleevePatch);
      patch.position.set(sideSign * 0.064, -0.068, 0);
      patch.rotation.y = sideSign * (Math.PI / 2);
      shoulder.add(patch);
      const creaseRing = new THREE12.Mesh(new THREE12.TorusGeometry(0.051, 0.004, 8, 18), materials.navySeamDark);
      creaseRing.rotation.x = Math.PI / 2;
      creaseRing.position.set(0, -0.248, 0);
      shoulder.add(creaseRing);
      const elbow = new THREE12.Group;
      elbow.position.set(0, -0.262, 0);
      elbow.rotation.x = -0.14;
      shoulder.add(elbow);
      const elbowJoint = new THREE12.Mesh(new THREE12.SphereGeometry(0.052, 16, 12), materials.navyShirt);
      elbow.add(elbowJoint);
      const forearm = new THREE12.Mesh(new THREE12.CylinderGeometry(0.051, 0.041, 0.235, 20), materials.navyShirt);
      forearm.position.set(0, -0.12, 0);
      elbow.add(forearm);
      const cuff = new THREE12.Mesh(new THREE12.CylinderGeometry(0.042, 0.041, 0.032, 20), materials.navySeamDark);
      cuff.position.set(0, -0.228, 0);
      elbow.add(cuff);
      const cuffBtn = new THREE12.Mesh(new THREE12.CylinderGeometry(0.004, 0.004, 0.004, 8), materials.brassButton);
      cuffBtn.rotation.z = Math.PI / 2;
      cuffBtn.position.set(sideSign * 0.042, -0.228, -0.01);
      elbow.add(cuffBtn);
      if (sideSign === 1) {
        const strap = new THREE12.Mesh(new THREE12.CylinderGeometry(0.037, 0.037, 0.018, 18), materials.watchStrap);
        strap.position.set(0, -0.252, 0);
        elbow.add(strap);
        const watchBody = new THREE12.Mesh(createRoundedPlateGeometry(0.012, 0.03, 0.028, 0.005, 0.001, 0.001), materials.polymerBlack);
        watchBody.position.set(0.038, -0.252, 0.006);
        elbow.add(watchBody);
      }
      const wrist = new THREE12.Mesh(new THREE12.CylinderGeometry(0.032, 0.03, 0.042, 16), materials.skin);
      wrist.position.set(0, -0.255, 0);
      elbow.add(wrist);
      const hand = buildHand(materials, sideSign);
      hand.position.set(0, -0.268, 0);
      elbow.add(hand);
      return { shoulder, elbow };
    }
    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);
    function buildLeg(sideSign) {
      const hip = new THREE12.Group;
      hip.position.set(sideSign * 0.104, -0.05, 0);
      pelvis.add(hip);
      const thigh = new THREE12.Mesh(new THREE12.CylinderGeometry(0.092, 0.072, 0.405, 24), materials.navyTrousers);
      thigh.scale.set(0.98, 1, 1.05);
      thigh.position.set(0, -0.198, 0);
      hip.add(thigh);
      const thighCrease = new THREE12.Mesh(new THREE12.BoxGeometry(0.008, 0.36, 0.008), materials.navySeamDark);
      thighCrease.position.set(0, -0.198, 0.088);
      hip.add(thighCrease);
      const cargoPocket = new THREE12.Mesh(createRoundedPlateGeometry(0.028, 0.145, 0.118, 0.01, 0.004, 0.004), materials.navyTrousers);
      cargoPocket.position.set(sideSign * 0.082, -0.185, 0);
      cargoPocket.rotation.z = sideSign * 0.04;
      hip.add(cargoPocket);
      const cargoFlap = new THREE12.Mesh(createRoundedPlateGeometry(0.032, 0.038, 0.122, 0.006, 0.003, 0.003), materials.navySeamDark);
      cargoFlap.position.set(sideSign * 0.086, -0.128, 0);
      hip.add(cargoFlap);
      const knee = new THREE12.Group;
      knee.position.set(0, -0.395, 0);
      hip.add(knee);
      const kneeCap = new THREE12.Mesh(new THREE12.SphereGeometry(0.071, 20, 14), materials.navyTrousers);
      kneeCap.scale.set(0.96, 0.92, 1.02);
      knee.add(kneeCap);
      const shin = new THREE12.Mesh(new THREE12.CylinderGeometry(0.071, 0.064, 0.305, 22), materials.navyTrousers);
      shin.scale.set(0.96, 1, 1.02);
      shin.position.set(0, -0.15, -0.002);
      knee.add(shin);
      const shinCrease = new THREE12.Mesh(new THREE12.BoxGeometry(0.007, 0.27, 0.007), materials.navySeamDark);
      shinCrease.position.set(0, -0.15, 0.068);
      knee.add(shinCrease);
      const blousedFold = new THREE12.Mesh(new THREE12.TorusGeometry(0.06, 0.015, 10, 22), materials.navyTrousers);
      blousedFold.rotation.x = Math.PI / 2;
      blousedFold.scale.set(0.96, 1.06, 1);
      blousedFold.position.set(0, -0.272, -0.006);
      knee.add(blousedFold);
      const ankle = new THREE12.Group;
      ankle.position.set(0, -0.295, 0);
      knee.add(ankle);
      const boot = buildCombatBoot(materials);
      boot.rotation.y = sideSign * 0.09;
      ankle.add(boot);
      return { hip, knee, ankle };
    }
    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);
    const drawnPistol = new THREE12.Group;
    drawnPistol.visible = false;
    spine.add(drawnPistol);
    const pistolSlideMat = new THREE12.MeshStandardMaterial({
      color: 1974824,
      roughness: 0.34,
      metalness: 0.62
    });
    const pistolGripMat = new THREE12.MeshStandardMaterial({
      color: 1184791,
      roughness: 0.72,
      metalness: 0.08
    });
    const pScale = 1.15;
    const pSlide = new THREE12.Mesh(createRoundedPlateGeometry(0.028 * pScale, 0.032 * pScale, 0.185 * pScale, 0.004, 0.002, 0.002), pistolSlideMat);
    pSlide.position.set(0, 0.032 * pScale, 0.068 * pScale);
    drawnPistol.add(pSlide);
    const pFrame = new THREE12.Mesh(createRoundedPlateGeometry(0.025 * pScale, 0.02 * pScale, 0.165 * pScale, 0.004, 0.0015, 0.0015), pistolGripMat);
    pFrame.position.set(0, 0.012 * pScale, 0.06 * pScale);
    drawnPistol.add(pFrame);
    const pBarrel = new THREE12.Mesh(new THREE12.CylinderGeometry(0.0072 * pScale, 0.0072 * pScale, 0.028 * pScale, 12), materials.buckleSilver);
    pBarrel.rotation.x = Math.PI / 2;
    pBarrel.position.set(0, 0.03 * pScale, 0.162 * pScale);
    drawnPistol.add(pBarrel);
    const pGrip = new THREE12.Mesh(createRoundedPlateGeometry(0.028 * pScale, 0.105 * pScale, 0.044 * pScale, 0.006, 0.0025, 0.0025), pistolGripMat);
    pGrip.position.set(0, -0.028 * pScale, -0.002 * pScale);
    pGrip.rotation.x = -0.24;
    drawnPistol.add(pGrip);
    const pTriggerGuard = new THREE12.Mesh(new THREE12.BoxGeometry(0.012 * pScale, 0.024 * pScale, 0.042 * pScale), pistolGripMat);
    pTriggerGuard.position.set(0, -0.008 * pScale, 0.046 * pScale);
    drawnPistol.add(pTriggerGuard);
    const pFrontSight = new THREE12.Mesh(new THREE12.BoxGeometry(0.005 * pScale, 0.008 * pScale, 0.008 * pScale), pistolSlideMat);
    pFrontSight.position.set(0, 0.05 * pScale, 0.15 * pScale);
    drawnPistol.add(pFrontSight);
    const muzzleFlash = new THREE12.Group;
    muzzleFlash.position.set(0, 0.032 * pScale, 0.185 * pScale);
    muzzleFlash.visible = false;
    drawnPistol.add(muzzleFlash);
    const flashOuterMat = new THREE12.MeshBasicMaterial({
      color: 16747546,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE12.AdditiveBlending,
      side: THREE12.DoubleSide
    });
    const flashCoreMat = new THREE12.MeshBasicMaterial({
      color: 16774584,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      blending: THREE12.AdditiveBlending,
      side: THREE12.DoubleSide
    });
    const flashCone = new THREE12.Mesh(new THREE12.ConeGeometry(0.048, 0.17, 10), flashOuterMat);
    flashCone.rotation.x = Math.PI / 2;
    flashCone.position.z = 0.082;
    muzzleFlash.add(flashCone);
    const flashCore = new THREE12.Mesh(new THREE12.SphereGeometry(0.036, 12, 10), flashCoreMat);
    flashCore.scale.set(1, 1, 1.6);
    flashCore.position.z = 0.025;
    muzzleFlash.add(flashCore);
    for (let i = 0;i < 4; i++) {
      const spike = new THREE12.Mesh(new THREE12.PlaneGeometry(0.032, 0.19), flashOuterMat);
      spike.rotation.z = i * Math.PI / 4;
      spike.position.z = 0.02;
      muzzleFlash.add(spike);
    }
    setShadowFlags(root);
    muzzleFlash.traverse((obj) => {
      obj.castShadow = false;
      obj.receiveShadow = false;
    });
    const rig = {
      pelvis,
      spine,
      chestBreath,
      headGroup,
      leftShoulder: leftArm.shoulder,
      leftElbow: leftArm.elbow,
      rightShoulder: rightArm.shoulder,
      rightElbow: rightArm.elbow,
      leftHip: leftLeg.hip,
      leftKnee: leftLeg.knee,
      leftAnkle: leftLeg.ankle,
      rightHip: rightLeg.hip,
      rightKnee: rightLeg.knee,
      rightAnkle: rightLeg.ankle,
      holsteredPistol,
      drawnPistol,
      muzzleFlash
    };
    const _rightHandTarget = new THREE12.Vector3;
    const _leftHandTarget = new THREE12.Vector3;
    const _rightPole = new THREE12.Vector3(-0.62, -1, -0.35);
    const _leftPole = new THREE12.Vector3(0.62, -1, -0.35);
    const _holsterPosInSpine = new THREE12.Vector3(-0.2, -0.02, 0.03);
    const _aimPosInSpine = new THREE12.Vector3(0, 0.376, 0.482);
    const _qWalkL = new THREE12.Quaternion;
    const _qWalkR = new THREE12.Quaternion;
    const _qAimL = new THREE12.Quaternion;
    const _qAimR = new THREE12.Quaternion;
    const _qWalkHead = new THREE12.Quaternion;
    const _qAimHead = new THREE12.Quaternion;
    const _qCur = new THREE12.Quaternion;
    const WALK_STRIDE_HALF = 0.255;
    const WALK_LIFT_HEIGHT = 0.142;
    const WALK_CYCLES_PER_SEC = 0.96;
    const AUTO_LOOP_DUR = 9;
    const AUTO_WALK_END = 4;
    const AUTO_AIM_START = 4.7;
    const AUTO_AIM_END = 7.7;
    const AIM_YAW = 0.5;
    const SHOT_PERIOD = 0.8;
    let autoTime = 0;
    let walkCycle = 0.24;
    let aimSeqTime = 0;
    let aimBlend = 0;
    let lastPhase = "WALK";
    const evaluateAimRecoil = (tShot, allowFlash) => {
      const phaseInShot = (tShot % SHOT_PERIOD + SHOT_PERIOD) % SHOT_PERIOD;
      let recoil = 0;
      let flash = 0;
      if (phaseInShot < 0.48) {
        recoil = phaseInShot < 0.055 ? smoothstep013(phaseInShot / 0.055) : Math.pow(1 - (phaseInShot - 0.055) / 0.425, 2.2);
      }
      if (allowFlash && phaseInShot < 0.11) {
        flash = 1 - phaseInShot / 0.11;
      }
      return { recoil, flash };
    };
    const applyWalkAndBlendPose = (walkP, blend, tAim, isFiringWindow) => {
      const s = smoothstep013(blend);
      const walkWeight = 1 - s;
      const fL = evalGaitFoot(walkP, WALK_STRIDE_HALF, WALK_LIFT_HEIGHT);
      const fR = evalGaitFoot(walkP + 0.5, WALK_STRIDE_HALF, WALK_LIFT_HEIGHT);
      const walkPelvisY = 0.892 - 0.02 * Math.cos(walkP * Math.PI * 4);
      const walkPelvisX = -Math.sin(walkP * Math.PI * 2) * 0.022;
      const walkHipYaw = Math.cos(walkP * Math.PI * 2) * 0.095;
      const walkHipRoll = Math.sin(walkP * Math.PI * 2) * 0.036;
      const aimPelvisY = 0.865;
      const aimPelvisX = -0.015;
      const leftStanceZ = 0.21;
      const rightStanceZ = -0.18;
      root.rotation.y = AIM_YAW * s;
      const pelvisY = THREE12.MathUtils.lerp(walkPelvisY, aimPelvisY, s);
      rig.pelvis.position.set(THREE12.MathUtils.lerp(walkPelvisX, aimPelvisX, s), pelvisY, 0);
      rig.pelvis.rotation.set(0, walkHipYaw * walkWeight, walkHipRoll * walkWeight);
      const hipWorldY = pelvisY - 0.05;
      const lFootZ = THREE12.MathUtils.lerp(fL.z, leftStanceZ, s);
      const rFootZ = THREE12.MathUtils.lerp(fR.z, rightStanceZ, s);
      const lClearY = THREE12.MathUtils.lerp(fL.clearY, 0, s);
      const rClearY = THREE12.MathUtils.lerp(fR.clearY, 0, s);
      const lPitch = THREE12.MathUtils.lerp(fL.pitch, 0, s);
      const rPitch = THREE12.MathUtils.lerp(fR.pitch, 0, s);
      solveLegIK2(rig.leftHip, rig.leftKnee, rig.leftAnkle, hipWorldY, lFootZ, lClearY, lPitch, 0.05 * s);
      solveLegIK2(rig.rightHip, rig.rightKnee, rig.rightAnkle, hipWorldY, rFootZ, rClearY, rPitch, -0.05 * s);
      const { recoil, flash } = isFiringWindow && s > 0.92 ? evaluateAimRecoil(tAim, true) : { recoil: 0, flash: 0 };
      const walkSpineX = 0.075 + Math.abs(Math.sin(walkP * Math.PI * 2)) * 0.02;
      const walkSpineY = -walkHipYaw * 0.92;
      const walkSpineZ = -walkHipRoll * 0.72;
      rig.spine.rotation.set(THREE12.MathUtils.lerp(walkSpineX, 0.055 - recoil * 0.075, s), THREE12.MathUtils.lerp(walkSpineY, 0.04, s), THREE12.MathUtils.lerp(walkSpineZ, 0, s));
      const breath = (Math.sin(walkP * Math.PI * 2) + 1) * 0.5;
      rig.chestBreath.scale.set(1 + breath * 0.006 * walkWeight, 1 + breath * 0.008, 1 + breath * 0.015);
      _qWalkHead.setFromEuler(_eTmp.set(-0.04, -walkSpineY * 0.45, 0));
      _qAimHead.setFromEuler(_eTmp.set(-0.04 + recoil * 0.045, -0.04, 0));
      rig.headGroup.quaternion.copy(_qWalkHead).slerp(_qAimHead, s);
      const armWave = Math.cos(walkP * Math.PI * 2);
      const armAmp = 0.58;
      _qWalkL.setFromEuler(_eTmp.set(armWave * armAmp, 0, 0.21));
      _qWalkR.setFromEuler(_eTmp.set(-armWave * armAmp, 0, -0.21));
      const walkElbowL = -(0.3 + Math.max(0, -armWave) * 0.56);
      const walkElbowR = -(0.3 + Math.max(0, armWave) * 0.56);
      if (s < 0.02) {
        rig.holsteredPistol.visible = true;
        rig.drawnPistol.visible = false;
        rig.muzzleFlash.visible = false;
        rig.leftShoulder.quaternion.copy(_qWalkL);
        rig.rightShoulder.quaternion.copy(_qWalkR);
        rig.leftElbow.rotation.set(walkElbowL, 0, 0);
        rig.rightElbow.rotation.set(walkElbowR, 0, 0);
        return "WALK";
      }
      if (s < 0.36) {
        const d = smoothstep013((s - 0.02) / 0.34);
        rig.holsteredPistol.visible = true;
        rig.drawnPistol.visible = false;
        rig.muzzleFlash.visible = false;
        _rightHandTarget.set(THREE12.MathUtils.lerp(-0.28, _holsterPosInSpine.x, d), THREE12.MathUtils.lerp(-0.14, _holsterPosInSpine.y, d), THREE12.MathUtils.lerp(0.02, _holsterPosInSpine.z, d));
        solveArmIK2(rig.rightShoulder, rig.rightElbow, _rightHandTarget, _rightPole, _qAimR);
        const aimElbowR = rig.rightElbow.rotation.x;
        _leftHandTarget.set(THREE12.MathUtils.lerp(0.28, 0.16, d), THREE12.MathUtils.lerp(-0.12, 0.12, d), THREE12.MathUtils.lerp(0.02, 0.25, d));
        solveArmIK2(rig.leftShoulder, rig.leftElbow, _leftHandTarget, _leftPole, _qAimL);
        const aimElbowL = rig.leftElbow.rotation.x;
        rig.rightShoulder.quaternion.copy(_qWalkR).slerp(_qAimR, d);
        rig.leftShoulder.quaternion.copy(_qWalkL).slerp(_qAimL, d);
        rig.rightElbow.rotation.set(THREE12.MathUtils.lerp(walkElbowR, aimElbowR, d), 0, 0);
        rig.leftElbow.rotation.set(THREE12.MathUtils.lerp(walkElbowL, aimElbowL, d), 0, 0);
        return "WALK";
      }
      const d = smoothstep013((s - 0.36) / 0.64);
      rig.holsteredPistol.visible = false;
      rig.drawnPistol.visible = true;
      const aimBreath = Math.sin(tAim * 2.1) * 0.004;
      const gx = _aimPosInSpine.x;
      const gy = _aimPosInSpine.y + recoil * 0.058 + aimBreath;
      const gz = _aimPosInSpine.z - recoil * 0.052;
      _rightHandTarget.set(THREE12.MathUtils.lerp(_holsterPosInSpine.x, gx, d), THREE12.MathUtils.lerp(_holsterPosInSpine.y, gy, d), THREE12.MathUtils.lerp(_holsterPosInSpine.z, gz, d));
      _leftHandTarget.set(THREE12.MathUtils.lerp(0.16, gx + 0.015, d), THREE12.MathUtils.lerp(0.12, gy - 0.008, d), THREE12.MathUtils.lerp(0.25, gz - 0.008, d));
      solveArmIK2(rig.rightShoulder, rig.rightElbow, _rightHandTarget, _rightPole, _qCur);
      solveArmIK2(rig.leftShoulder, rig.leftElbow, _leftHandTarget, _leftPole, _qCur);
      rig.drawnPistol.position.copy(_rightHandTarget);
      rig.drawnPistol.rotation.set(THREE12.MathUtils.lerp(0.42, -recoil * 0.36, d), 0, 0);
      if (flash > 0.02) {
        rig.muzzleFlash.visible = true;
        const fScale = 0.75 + flash * 0.85;
        rig.muzzleFlash.scale.set(fScale, fScale, fScale * 1.15);
        rig.muzzleFlash.rotation.z = tAim * 23;
        flashOuterMat.opacity = Math.min(1, flash * 1.2);
        flashCoreMat.opacity = Math.min(1, flash * 1.4);
      } else {
        rig.muzzleFlash.visible = false;
      }
      return s > 0.55 ? "AIM / SHOOT" : "WALK";
    };
    const advance = (dt, mode, paused) => {
      const safeDt = paused ? 0 : Math.min(Math.max(dt, 0), 0.1);
      let targetBlend = 0;
      let isFiringWindow = false;
      if (mode === "AUTO") {
        autoTime = (autoTime + safeDt) % AUTO_LOOP_DUR;
        if (autoTime < AUTO_WALK_END) {
          targetBlend = 0;
          isFiringWindow = false;
          if (!paused)
            walkCycle = (walkCycle + safeDt * WALK_CYCLES_PER_SEC) % 1;
        } else if (autoTime < AUTO_AIM_START) {
          targetBlend = (autoTime - AUTO_WALK_END) / (AUTO_AIM_START - AUTO_WALK_END);
          isFiringWindow = false;
          aimSeqTime = 0.62;
        } else if (autoTime < AUTO_AIM_END) {
          targetBlend = 1;
          isFiringWindow = true;
          if (!paused)
            aimSeqTime += safeDt;
        } else {
          targetBlend = 1 - (autoTime - AUTO_AIM_END) / (AUTO_LOOP_DUR - AUTO_AIM_END);
          isFiringWindow = false;
        }
        const autoSpeed = 3.2;
        aimBlend = THREE12.MathUtils.damp(aimBlend, targetBlend, autoSpeed * 2.2, safeDt);
      } else if (mode === "WALK") {
        targetBlend = 0;
        isFiringWindow = false;
        if (!paused) {
          walkCycle = (walkCycle + safeDt * WALK_CYCLES_PER_SEC) % 1;
          aimBlend = Math.max(0, aimBlend - safeDt * 1.65);
        }
      } else {
        targetBlend = 1;
        isFiringWindow = true;
        if (!paused) {
          aimBlend = Math.min(1, aimBlend + safeDt * 1.85);
          if (aimBlend > 0.92) {
            aimSeqTime += safeDt;
          }
        }
      }
      lastPhase = applyWalkAndBlendPose(walkCycle, aimBlend, aimSeqTime, isFiringWindow);
      return lastPhase;
    };
    advance(0, "AUTO", true);
    const dispose = () => {
      const geometries = new Set;
      root.traverse((obj) => {
        if (obj.isMesh) {
          const mesh = obj;
          if (mesh.geometry) {
            geometries.add(mesh.geometry);
          }
        }
      });
      for (const geo of geometries) {
        geo.dispose();
      }
      pistolSlideMat.dispose();
      pistolGripMat.dispose();
      flashOuterMat.dispose();
      flashCoreMat.dispose();
      materials.dispose();
      textures.dispose();
    };
    return { root, rig, textures, materials, advance, dispose };
  }

  // derived-src/jeep/buildJeep.ts
  var THREE13 = __toESM(require_three());
  var JEEP_METRICS = {
    wheelRadius: 0.43,
    wheelWidth: 0.27,
    frontAxleZ: 1.18,
    rearAxleZ: -1.1,
    trackHalfX: 0.8,
    hoodTopY: 1.07,
    bedFloorY: 0.62,
    driverSeatX: 0.4,
    driverSeatZ: -0.04,
    driverSeatTopY: 0.72,
    turretPedestalX: 0,
    turretPedestalZ: -0.96
  };
  function createBevelBox(w, h, d, r = 0.025, bevel = 0.015) {
    const hw = w / 2 - r;
    const hd = d / 2 - r;
    const shape = new THREE13.Shape;
    shape.moveTo(-hw, -hd - r);
    shape.lineTo(hw, -hd - r);
    shape.quadraticCurveTo(hw + r, -hd - r, hw + r, -hd);
    shape.lineTo(hw + r, hd);
    shape.quadraticCurveTo(hw + r, hd + r, hw, hd + r);
    shape.lineTo(-hw, hd + r);
    shape.quadraticCurveTo(-hw - r, hd + r, -hw - r, hd);
    shape.lineTo(-hw - r, -hd);
    shape.quadraticCurveTo(-hw - r, -hd - r, -hw, -hd - r);
    const geo = new THREE13.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, h - bevel * 2),
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 4
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    return geo;
  }
  function buildJeep(textures) {
    const root = new THREE13.Group;
    root.name = "MilitaryJeep";
    const bodyGroup = new THREE13.Group;
    bodyGroup.name = "JeepBody";
    root.add(bodyGroup);
    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };
    const oliveMat = track(new THREE13.MeshStandardMaterial({
      color: 14209726,
      map: textures.oliveMap,
      roughnessMap: textures.oliveRoughness,
      bumpMap: textures.oliveBump,
      bumpScale: 0.014,
      roughness: 0.9,
      metalness: 0.08
    }));
    const oliveDarkMat = track(new THREE13.MeshStandardMaterial({
      color: 2895127,
      roughness: 0.88,
      metalness: 0.12
    }));
    const chassisMat = track(new THREE13.MeshStandardMaterial({
      color: 2500900,
      roughness: 0.65,
      metalness: 0.52
    }));
    const tireMat = track(new THREE13.MeshStandardMaterial({
      color: 1974306,
      bumpMap: textures.tireBump,
      bumpScale: 0.04,
      roughness: 0.92,
      metalness: 0.04
    }));
    const chromeMat = track(new THREE13.MeshStandardMaterial({
      color: 14212320,
      roughness: 0.22,
      metalness: 0.92
    }));
    const headlightLensMat = track(new THREE13.MeshStandardMaterial({
      color: 16775388,
      emissive: 16773312,
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.1
    }));
    const glassMat = track(new THREE13.MeshStandardMaterial({
      color: 14282231,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE13.DoubleSide
    }));
    const canvasSeatMat = track(new THREE13.MeshStandardMaterial({
      color: 7300929,
      bumpMap: textures.camoBump,
      bumpScale: 0.008,
      roughness: 0.95,
      metalness: 0.02
    }));
    const dashMat = track(new THREE13.MeshStandardMaterial({
      color: 16777215,
      map: textures.dashMap,
      roughness: 0.68,
      metalness: 0.2
    }));
    const tailRedMat = track(new THREE13.MeshStandardMaterial({
      color: 10036763,
      emissive: 5575178,
      emissiveIntensity: 0.3,
      roughness: 0.3,
      metalness: 0.1
    }));
    const amberMat = track(new THREE13.MeshStandardMaterial({
      color: 14191656,
      emissive: 8012296,
      emissiveIntensity: 0.25,
      roughness: 0.35,
      metalness: 0.1
    }));
    const jerryCanMat = track(new THREE13.MeshStandardMaterial({
      color: 3618845,
      roughness: 0.78,
      metalness: 0.18
    }));
    const woodMat = track(new THREE13.MeshStandardMaterial({
      color: 8150074,
      roughness: 0.88,
      metalness: 0.02
    }));
    const starMat = track(new THREE13.MeshStandardMaterial({
      color: 16777215,
      map: textures.hoodStarMap,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.72,
      metalness: 0.02,
      emissive: 16777215,
      emissiveIntensity: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    }));
    const addMesh = (parent, geo, mat, x, y, z, castShadow = true, receiveShadow = true) => {
      track(geo);
      const m = new THREE13.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = castShadow;
      m.receiveShadow = receiveShadow;
      parent.add(m);
      return m;
    };
    const shadowPlaneGeo = track(new THREE13.PlaneGeometry(3.2, 4.7));
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = track(new THREE13.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    }));
    const contactShadow = new THREE13.Mesh(shadowPlaneGeo, shadowPlaneMat);
    contactShadow.position.set(0, 0.016, 0.04);
    contactShadow.renderOrder = 1;
    root.add(contactShadow);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.11, 0.14, 3.38), chassisMat, -0.44, 0.48, 0.04);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.11, 0.14, 3.38), chassisMat, 0.44, 0.48, 0.04);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.98, 0.1, 0.12), chassisMat, 0, 0.47, 1.48);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.98, 0.1, 0.16), chassisMat, 0, 0.46, 0.3);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.98, 0.1, 0.12), chassisMat, 0, 0.47, -1.52);
    const axleGeo = new THREE13.CylinderGeometry(0.05, 0.05, 1.62, 12);
    axleGeo.rotateZ(Math.PI / 2);
    addMesh(bodyGroup, axleGeo.clone(), chassisMat, 0, JEEP_METRICS.wheelRadius, JEEP_METRICS.frontAxleZ);
    addMesh(bodyGroup, axleGeo, chassisMat, 0, JEEP_METRICS.wheelRadius, JEEP_METRICS.rearAxleZ);
    addMesh(bodyGroup, new THREE13.SphereGeometry(0.13, 12, 10), chassisMat, -0.14, JEEP_METRICS.wheelRadius, JEEP_METRICS.frontAxleZ);
    addMesh(bodyGroup, new THREE13.SphereGeometry(0.13, 12, 10), chassisMat, 0.1, JEEP_METRICS.wheelRadius, JEEP_METRICS.rearAxleZ);
    addMesh(bodyGroup, createBevelBox(1.56, 0.16, 0.14, 0.02, 0.015), chassisMat, 0, 0.56, 1.76);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.18, 0.14, 0.18), chassisMat, -0.44, 0.56, 1.68);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.18, 0.14, 0.18), chassisMat, 0.44, 0.56, 1.68);
    const shackleGeo = new THREE13.TorusGeometry(0.055, 0.018, 8, 14);
    addMesh(bodyGroup, shackleGeo.clone(), chassisMat, -0.5, 0.56, 1.84);
    addMesh(bodyGroup, shackleGeo, chassisMat, 0.5, 0.56, 1.84);
    addMesh(bodyGroup, createBevelBox(0.32, 0.18, 0.1, 0.02, 0.012), chassisMat, -0.56, 0.54, -1.72);
    addMesh(bodyGroup, createBevelBox(0.32, 0.18, 0.1, 0.02, 0.012), chassisMat, 0.56, 0.54, -1.72);
    const exhaustGeo = new THREE13.CylinderGeometry(0.032, 0.032, 0.42, 10);
    exhaustGeo.rotateX(Math.PI / 2);
    addMesh(bodyGroup, exhaustGeo, chassisMat, 0.62, 0.46, -1.48);
    addMesh(bodyGroup, new THREE13.BoxGeometry(1.42, 0.09, 2.26), oliveDarkMat, 0, 0.57, -0.52);
    addMesh(bodyGroup, createBevelBox(0.3, 0.18, 0.9, 0.04, 0.02), oliveDarkMat, 0, 0.66, 0.15);
    addMesh(bodyGroup, new THREE13.BoxGeometry(1.06, 0.48, 1.06), oliveMat, 0, 0.8, 1.08);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.08, 0.48, 1.12), oliveMat, -0.53, 0.8, 1.09);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.08, 0.48, 1.12), oliveMat, 0.53, 0.8, 1.09);
    const hoodGeo = createBevelBox(1.16, 0.1, 1.16, 0.04, 0.02);
    addMesh(bodyGroup, hoodGeo, oliveMat, 0, JEEP_METRICS.hoodTopY - 0.05, 1.09);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.035, 0.018, 1.08), oliveDarkMat, 0, JEEP_METRICS.hoodTopY + 0.004, 1.09);
    for (const sx of [-1, 1]) {
      addMesh(bodyGroup, new THREE13.BoxGeometry(0.04, 0.12, 0.06), chassisMat, sx * 0.58, 0.98, 1.46);
    }
    const starDecalGeo = track(new THREE13.PlaneGeometry(0.96, 0.96));
    starDecalGeo.rotateX(-Math.PI / 2);
    const starDecal = new THREE13.Mesh(starDecalGeo, starMat);
    starDecal.position.set(0, JEEP_METRICS.hoodTopY + 0.015, 1.11);
    starDecal.rotation.y = Math.PI;
    starDecal.renderOrder = 2;
    bodyGroup.add(starDecal);
    addMesh(bodyGroup, createBevelBox(1.42, 0.5, 0.24, 0.03, 0.015), oliveMat, 0, 0.82, 0.5);
    const grilleGroup = new THREE13.Group;
    grilleGroup.position.set(0, 0.81, 1.65);
    bodyGroup.add(grilleGroup);
    addMesh(grilleGroup, new THREE13.BoxGeometry(1.06, 0.44, 0.05), chassisMat, 0, 0, -0.03);
    addMesh(grilleGroup, createBevelBox(1.16, 0.1, 0.08, 0.02, 0.01), oliveMat, 0, 0.2, 0.01);
    addMesh(grilleGroup, new THREE13.BoxGeometry(1.16, 0.08, 0.08), oliveMat, 0, -0.2, 0.01);
    addMesh(grilleGroup, new THREE13.BoxGeometry(0.24, 0.48, 0.08), oliveMat, -0.46, 0, 0.01);
    addMesh(grilleGroup, new THREE13.BoxGeometry(0.24, 0.48, 0.08), oliveMat, 0.46, 0, 0.01);
    const slotSpan = 0.62;
    for (let i = 0;i <= 7; i++) {
      const x = -slotSpan / 2 + slotSpan / 7 * i;
      addMesh(grilleGroup, new THREE13.BoxGeometry(0.038, 0.36, 0.075), oliveMat, x, 0, 0.015);
    }
    for (const sx of [-1, 1]) {
      const hx = sx * 0.45;
      const hy = 0.05;
      const bezelGeo = new THREE13.TorusGeometry(0.11, 0.02, 10, 22);
      addMesh(grilleGroup, bezelGeo, chromeMat, hx, hy, 0.055);
      const lensGeo = new THREE13.CylinderGeometry(0.1, 0.1, 0.04, 20);
      lensGeo.rotateX(Math.PI / 2);
      addMesh(grilleGroup, lensGeo, headlightLensMat, hx, hy, 0.04);
      const markerGeo = new THREE13.CylinderGeometry(0.032, 0.032, 0.04, 12);
      markerGeo.rotateX(Math.PI / 2);
      addMesh(grilleGroup, markerGeo, amberMat, sx * 0.48, -0.14, 0.05);
    }
    for (const sx of [-1, 1]) {
      addMesh(bodyGroup, createBevelBox(0.32, 0.06, 0.88, 0.02, 0.012), oliveMat, sx * 0.72, 0.94, 1.18);
      addMesh(bodyGroup, new THREE13.BoxGeometry(0.32, 0.1, 0.06), oliveMat, sx * 0.72, 0.9, 1.6);
      const frontApron = addMesh(bodyGroup, new THREE13.BoxGeometry(0.3, 0.38, 0.06), oliveMat, sx * 0.72, 0.77, 0.66);
      frontApron.rotation.x = 0.45;
      addMesh(bodyGroup, new THREE13.BoxGeometry(0.24, 0.04, 0.72), chassisMat, sx * 0.74, 0.5, 0.18);
      addMesh(bodyGroup, new THREE13.BoxGeometry(0.14, 0.06, 0.92), oliveMat, sx * 0.79, 0.93, -1.1);
    }
    for (const sx of [-1, 1]) {
      addMesh(bodyGroup, createBevelBox(0.09, 0.5, 1.24, 0.02, 0.012), oliveMat, sx * 0.7, 0.83, -1.04);
      addMesh(bodyGroup, createBevelBox(0.09, 0.18, 0.82, 0.02, 0.012), oliveMat, sx * 0.7, 0.67, -0.02);
      addMesh(bodyGroup, createBevelBox(0.09, 0.44, 0.18, 0.02, 0.012), oliveMat, sx * 0.7, 0.8, 0.44);
      addMesh(bodyGroup, createBevelBox(0.28, 0.36, 0.94, 0.02, 0.015), oliveDarkMat, sx * 0.52, 0.78, -1.1);
    }
    const shovelGroup = new THREE13.Group;
    shovelGroup.position.set(-0.76, 0.84, 0.12);
    const handleGeo = new THREE13.CylinderGeometry(0.018, 0.018, 0.92, 8);
    handleGeo.rotateX(Math.PI / 2);
    addMesh(shovelGroup, handleGeo, woodMat, 0, 0, -0.05);
    addMesh(shovelGroup, new THREE13.BoxGeometry(0.025, 0.16, 0.22), chassisMat, 0, -0.02, 0.44);
    addMesh(shovelGroup, new THREE13.BoxGeometry(0.035, 0.06, 0.04), chassisMat, 0, 0, 0.16);
    addMesh(shovelGroup, new THREE13.BoxGeometry(0.035, 0.06, 0.04), chassisMat, 0, 0, -0.28);
    bodyGroup.add(shovelGroup);
    addMesh(bodyGroup, createBevelBox(1.48, 0.52, 0.09, 0.02, 0.012), oliveMat, 0, 0.82, -1.64);
    for (let i = -3;i <= 3; i++) {
      addMesh(bodyGroup, new THREE13.BoxGeometry(0.04, 0.02, 1.12), oliveDarkMat, i * 0.12, JEEP_METRICS.bedFloorY + 0.006, -1.04);
    }
    for (const sx of [-1, 1]) {
      const tlGeo = new THREE13.CylinderGeometry(0.055, 0.055, 0.04, 14);
      tlGeo.rotateX(Math.PI / 2);
      addMesh(bodyGroup, tlGeo, tailRedMat, sx * 0.58, 0.84, -1.69);
    }
    addMesh(bodyGroup, createBevelBox(0.32, 0.4, 0.16, 0.03, 0.015), jerryCanMat, 0.4, 0.85, -1.76);
    addMesh(bodyGroup, new THREE13.BoxGeometry(0.09, 0.04, 0.09), chassisMat, 0.34, 1.07, -1.76);
    const treadAltMat = track(new THREE13.MeshStandardMaterial({
      color: 3027251,
      roughness: 0.9,
      metalness: 0.05
    }));
    const rimDishDarkMat = track(new THREE13.MeshStandardMaterial({
      color: 2434853,
      roughness: 0.56,
      metalness: 0.58
    }));
    const rimSpokeMat = track(new THREE13.MeshStandardMaterial({
      color: 4605991,
      roughness: 0.58,
      metalness: 0.42
    }));
    const lugDarkSteelMat = track(new THREE13.MeshStandardMaterial({
      color: 1974560,
      roughness: 0.44,
      metalness: 0.72
    }));
    const buildWheelAssembly = (withSteerHub = false) => {
      const wheelGroup = new THREE13.Group;
      const halfW = JEEP_METRICS.wheelWidth * 0.5;
      const treadDrumGeo = new THREE13.CylinderGeometry(JEEP_METRICS.wheelRadius, JEEP_METRICS.wheelRadius, JEEP_METRICS.wheelWidth, 32);
      treadDrumGeo.rotateZ(Math.PI / 2);
      addMesh(wheelGroup, treadDrumGeo, tireMat, 0, 0, 0);
      const sidewallGeo = new THREE13.TorusGeometry(JEEP_METRICS.wheelRadius - 0.08, 0.082, 12, 28);
      sidewallGeo.rotateY(Math.PI / 2);
      addMesh(wheelGroup, sidewallGeo.clone(), tireMat, -JEEP_METRICS.wheelWidth * 0.3, 0, 0);
      addMesh(wheelGroup, sidewallGeo, tireMat, JEEP_METRICS.wheelWidth * 0.3, 0, 0);
      const lugCount = 12;
      const lugGeo = track(new THREE13.BoxGeometry(JEEP_METRICS.wheelWidth * 0.94, 0.036, 0.088));
      for (let i = 0;i < lugCount; i++) {
        const a = i / lugCount * Math.PI * 2;
        const treadPivot = new THREE13.Group;
        treadPivot.rotation.x = -a;
        const lug = new THREE13.Mesh(lugGeo, i % 2 === 0 ? treadAltMat : tireMat);
        lug.position.set(0, JEEP_METRICS.wheelRadius + 0.002, 0);
        lug.castShadow = true;
        treadPivot.add(lug);
        wheelGroup.add(treadPivot);
      }
      const dishGeo = new THREE13.CylinderGeometry(0.238, 0.238, JEEP_METRICS.wheelWidth - 0.04, 24);
      dishGeo.rotateZ(Math.PI / 2);
      addMesh(wheelGroup, dishGeo, rimDishDarkMat, 0, 0, 0);
      const rimLipGeo = track(new THREE13.TorusGeometry(0.238, 0.022, 10, 24));
      rimLipGeo.rotateY(Math.PI / 2);
      for (const sx of [-1, 1]) {
        const lip = new THREE13.Mesh(rimLipGeo, rimSpokeMat);
        lip.position.set(sx * (halfW - 0.006), 0, 0);
        wheelGroup.add(lip);
      }
      const spokeLen = 0.165;
      const spokeGeo = track(new THREE13.BoxGeometry(0.024, spokeLen, 0.056));
      const boltGeo = track(new THREE13.CylinderGeometry(0.017, 0.017, 0.026, 6));
      boltGeo.rotateZ(Math.PI / 2);
      for (const sx of [-1, 1]) {
        const faceX = sx * (halfW - 0.012);
        for (let i = 0;i < 5; i++) {
          const a = i / 5 * Math.PI * 2;
          const spokePivot = new THREE13.Group;
          spokePivot.rotation.x = -a;
          const spoke = new THREE13.Mesh(spokeGeo, rimSpokeMat);
          spoke.position.set(faceX, 0.15, 0);
          spokePivot.add(spoke);
          const bolt = new THREE13.Mesh(boltGeo, lugDarkSteelMat);
          bolt.position.set(sx * (halfW + 0.008), 0.106, 0);
          spokePivot.add(bolt);
          wheelGroup.add(spokePivot);
        }
      }
      const flangeGeo = new THREE13.CylinderGeometry(0.092, 0.092, JEEP_METRICS.wheelWidth + 0.01, 18);
      flangeGeo.rotateZ(Math.PI / 2);
      addMesh(wheelGroup, flangeGeo, rimSpokeMat, 0, 0, 0);
      const capGeo = new THREE13.CylinderGeometry(0.066, 0.072, JEEP_METRICS.wheelWidth + 0.036, 16);
      capGeo.rotateZ(Math.PI / 2);
      addMesh(wheelGroup, capGeo, withSteerHub ? rimDishDarkMat : oliveDarkMat, 0, 0, 0);
      return wheelGroup;
    };
    const spareWheel = buildWheelAssembly(false);
    spareWheel.rotation.y = Math.PI / 2;
    spareWheel.scale.setScalar(0.84);
    spareWheel.position.set(-0.22, 0.88, -1.8);
    bodyGroup.add(spareWheel);
    const windshieldGroup = new THREE13.Group;
    windshieldGroup.position.set(0, 1.07, 0.5);
    windshieldGroup.rotation.x = -0.25;
    bodyGroup.add(windshieldGroup);
    addMesh(windshieldGroup, new THREE13.BoxGeometry(0.065, 0.6, 0.065), oliveMat, -0.68, 0.3, 0);
    addMesh(windshieldGroup, new THREE13.BoxGeometry(0.065, 0.6, 0.065), oliveMat, 0.68, 0.3, 0);
    addMesh(windshieldGroup, new THREE13.BoxGeometry(1.42, 0.065, 0.065), oliveMat, 0, 0.58, 0);
    addMesh(windshieldGroup, new THREE13.BoxGeometry(1.42, 0.08, 0.07), oliveMat, 0, 0.04, 0);
    addMesh(windshieldGroup, new THREE13.BoxGeometry(0.036, 0.52, 0.055), oliveMat, 0, 0.31, 0);
    for (const wx of [-0.34, 0.34]) {
      const wiper = addMesh(windshieldGroup, new THREE13.BoxGeometry(0.018, 0.24, 0.02), chassisMat, wx, 0.43, 0.04);
      wiper.rotation.z = -0.22;
    }
    const glassPaneGeo = track(new THREE13.PlaneGeometry(0.62, 0.48));
    for (const gx of [-0.34, 0.34]) {
      const pane = new THREE13.Mesh(glassPaneGeo, glassMat);
      pane.position.set(gx, 0.31, 0.005);
      pane.renderOrder = 5;
      windshieldGroup.add(pane);
    }
    addMesh(bodyGroup, new THREE13.BoxGeometry(1.32, 0.26, 0.05), dashMat, 0, 0.94, 0.38);
    const grabGeo = new THREE13.TorusGeometry(0.11, 0.015, 8, 12, Math.PI);
    const grab = addMesh(bodyGroup, grabGeo, chassisMat, -0.4, 0.93, 0.32);
    grab.rotation.x = Math.PI / 2;
    const leverPositions = [
      { x: 0.05, z: 0.24, rx: -0.2 },
      { x: -0.06, z: 0.14, rx: 0.1 }
    ];
    for (const lp of leverPositions) {
      const lGeo = new THREE13.CylinderGeometry(0.014, 0.018, 0.38, 8);
      const lever = addMesh(bodyGroup, lGeo, chassisMat, lp.x, 0.86, lp.z);
      lever.rotation.x = lp.rx;
      addMesh(bodyGroup, new THREE13.SphereGeometry(0.032, 10, 8), chassisMat, lp.x, 1.04, lp.z + Math.sin(lp.rx) * 0.18);
    }
    for (const sx of [JEEP_METRICS.driverSeatX, -JEEP_METRICS.driverSeatX]) {
      const seatGroup = new THREE13.Group;
      seatGroup.position.set(sx, 0, JEEP_METRICS.driverSeatZ);
      addMesh(seatGroup, new THREE13.BoxGeometry(0.46, 0.1, 0.44), oliveDarkMat, 0, 0.62, 0);
      addMesh(seatGroup, createBevelBox(0.46, 0.11, 0.44, 0.04, 0.02), canvasSeatMat, 0, 0.68, 0);
      const back = addMesh(seatGroup, createBevelBox(0.45, 0.46, 0.1, 0.04, 0.02), canvasSeatMat, 0, 0.96, -0.2);
      back.rotation.x = -0.14;
      addMesh(seatGroup, new THREE13.BoxGeometry(0.48, 0.04, 0.04), oliveDarkMat, 0, 1.18, -0.24);
      bodyGroup.add(seatGroup);
    }
    const columnGeo = new THREE13.CylinderGeometry(0.026, 0.03, 0.44, 10);
    const col = addMesh(bodyGroup, columnGeo, chassisMat, JEEP_METRICS.driverSeatX, 1, 0.28);
    col.rotation.x = -0.84;
    const steeringWheel = new THREE13.Group;
    steeringWheel.name = "SteeringWheel";
    steeringWheel.position.set(JEEP_METRICS.driverSeatX, 1.13, 0.14);
    steeringWheel.rotation.x = -0.69;
    bodyGroup.add(steeringWheel);
    const rimGeo = new THREE13.TorusGeometry(0.18, 0.02, 10, 24);
    addMesh(steeringWheel, rimGeo, chassisMat, 0, 0, 0);
    const hubGeo = new THREE13.CylinderGeometry(0.045, 0.045, 0.04, 12);
    hubGeo.rotateX(Math.PI / 2);
    addMesh(steeringWheel, hubGeo, chassisMat, 0, 0, 0);
    for (let i = 0;i < 3; i++) {
      const angle = i * Math.PI * 2 / 3 + Math.PI / 6;
      const spoke = addMesh(steeringWheel, new THREE13.BoxGeometry(0.024, 0.16, 0.02), chassisMat, Math.cos(angle) * 0.08, Math.sin(angle) * 0.08, 0);
      spoke.rotation.z = angle - Math.PI / 2;
    }
    const leftHandTarget = new THREE13.Object3D;
    leftHandTarget.position.set(0.165, 0.07, 0.01);
    steeringWheel.add(leftHandTarget);
    const rightHandTarget = new THREE13.Object3D;
    rightHandTarget.position.set(-0.165, 0.07, 0.01);
    steeringWheel.add(rightHandTarget);
    const wheelMeshes = [];
    const frontWheelPivots = [];
    const wheelDefs = [
      { x: JEEP_METRICS.trackHalfX, z: JEEP_METRICS.frontAxleZ, front: true },
      { x: -JEEP_METRICS.trackHalfX, z: JEEP_METRICS.frontAxleZ, front: true },
      { x: JEEP_METRICS.trackHalfX, z: JEEP_METRICS.rearAxleZ, front: false },
      { x: -JEEP_METRICS.trackHalfX, z: JEEP_METRICS.rearAxleZ, front: false }
    ];
    for (const def of wheelDefs) {
      const wMesh = buildWheelAssembly(def.front);
      if (def.front) {
        const steerPivot = new THREE13.Group;
        steerPivot.position.set(def.x, JEEP_METRICS.wheelRadius, def.z);
        steerPivot.add(wMesh);
        root.add(steerPivot);
        frontWheelPivots.push(steerPivot);
      } else {
        wMesh.position.set(def.x, JEEP_METRICS.wheelRadius, def.z);
        root.add(wMesh);
      }
      wheelMeshes.push(wMesh);
    }
    return {
      root,
      bodyGroup,
      wheelMeshes,
      frontWheelPivots,
      steeringWheel,
      steeringHandTargets: {
        left: leftHandTarget,
        right: rightHandTarget
      },
      rearLeftTirePos: new THREE13.Vector3(JEEP_METRICS.trackHalfX, 0.12, JEEP_METRICS.rearAxleZ - 0.35),
      rearRightTirePos: new THREE13.Vector3(-JEEP_METRICS.trackHalfX, 0.12, JEEP_METRICS.rearAxleZ - 0.35),
      dispose: () => {
        for (const d of disposables)
          d.dispose();
      }
    };
  }

  // derived-src/jeep/buildSoldiers.ts
  var THREE14 = __toESM(require_three());
  function createSoldierMaterials(textures, track) {
    return {
      skin: track(new THREE14.MeshStandardMaterial({
        color: 14922892,
        roughness: 0.62,
        metalness: 0.02
      })),
      camo: track(new THREE14.MeshStandardMaterial({
        color: 16777215,
        map: textures.camoMap,
        bumpMap: textures.camoBump,
        bumpScale: 0.008,
        roughness: 0.86,
        metalness: 0.03
      })),
      helmet: track(new THREE14.MeshStandardMaterial({
        color: 14213072,
        map: textures.camoMap,
        roughness: 0.72,
        metalness: 0.14
      })),
      gear: track(new THREE14.MeshStandardMaterial({
        color: 4540207,
        roughness: 0.84,
        metalness: 0.08
      })),
      boot: track(new THREE14.MeshStandardMaterial({
        color: 3351577,
        roughness: 0.68,
        metalness: 0.08
      })),
      eyeDark: track(new THREE14.MeshStandardMaterial({
        color: 1709845,
        roughness: 0.25,
        metalness: 0.05
      })),
      eyeWhite: track(new THREE14.MeshBasicMaterial({
        color: 16777215
      })),
      mouth: track(new THREE14.MeshStandardMaterial({
        color: 10183762,
        roughness: 0.7,
        metalness: 0
      })),
      brass: track(new THREE14.MeshStandardMaterial({
        color: 13214537,
        roughness: 0.3,
        metalness: 0.86
      }))
    };
  }
  function createRoundedSoldierHead(mats, track, isHelmet = true) {
    const headGroup = new THREE14.Group;
    const neckGeo = track(new THREE14.CylinderGeometry(0.052, 0.06, 0.08, 12));
    const neck = new THREE14.Mesh(neckGeo, mats.skin);
    neck.position.set(0, 0.03, 0);
    neck.castShadow = true;
    headGroup.add(neck);
    const headGeo = track(new THREE14.SphereGeometry(0.132, 20, 16));
    headGeo.scale(0.96, 1.06, 0.98);
    const head = new THREE14.Mesh(headGeo, mats.skin);
    head.position.set(0, 0.165, 0);
    head.castShadow = true;
    head.receiveShadow = true;
    headGroup.add(head);
    const earGeo = track(new THREE14.SphereGeometry(0.028, 10, 8));
    earGeo.scale(0.65, 1.1, 0.85);
    for (const sx of [-1, 1]) {
      const ear = new THREE14.Mesh(earGeo, mats.skin);
      ear.position.set(sx * 0.125, 0.16, -0.01);
      headGroup.add(ear);
    }
    const noseGeo = track(new THREE14.SphereGeometry(0.021, 10, 8));
    noseGeo.scale(0.85, 0.85, 1.25);
    const nose = new THREE14.Mesh(noseGeo, mats.skin);
    nose.position.set(0, 0.15, 0.128);
    headGroup.add(nose);
    const eyeGeo = track(new THREE14.SphereGeometry(0.017, 10, 8));
    const glintGeo = track(new THREE14.SphereGeometry(0.006, 6, 6));
    const browGeo = track(new THREE14.BoxGeometry(0.042, 0.01, 0.012));
    for (const sx of [-1, 1]) {
      const eye = new THREE14.Mesh(eyeGeo, mats.eyeDark);
      eye.position.set(sx * 0.046, 0.176, 0.114);
      headGroup.add(eye);
      const glint = new THREE14.Mesh(glintGeo, mats.eyeWhite);
      glint.position.set(sx * 0.046 + 0.005, 0.181, 0.128);
      headGroup.add(glint);
      const brow = new THREE14.Mesh(browGeo, mats.boot);
      brow.position.set(sx * 0.046, 0.206, 0.11);
      brow.rotation.z = sx * -0.08;
      headGroup.add(brow);
    }
    const mouthGeo = track(new THREE14.BoxGeometry(0.048, 0.009, 0.012));
    const mouth = new THREE14.Mesh(mouthGeo, mats.mouth);
    mouth.position.set(0, 0.112, 0.112);
    headGroup.add(mouth);
    if (isHelmet) {
      const domeGeo = track(new THREE14.SphereGeometry(0.15, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56));
      domeGeo.scale(1, 1, 1.06);
      const dome = new THREE14.Mesh(domeGeo, mats.helmet);
      dome.position.set(0, 0.2, -0.005);
      dome.rotation.x = -0.1;
      dome.castShadow = true;
      headGroup.add(dome);
      const brimGeo = track(new THREE14.TorusGeometry(0.145, 0.016, 8, 22));
      brimGeo.rotateX(Math.PI / 2);
      brimGeo.scale(1, 1.08, 1);
      const brim = new THREE14.Mesh(brimGeo, mats.helmet);
      brim.position.set(0, 0.195, -0.004);
      brim.rotation.x = -0.1;
      brim.castShadow = true;
      headGroup.add(brim);
      const bandGeo = track(new THREE14.TorusGeometry(0.146, 0.01, 6, 22));
      bandGeo.rotateX(Math.PI / 2);
      bandGeo.scale(1, 1.06, 1);
      const band = new THREE14.Mesh(bandGeo, mats.gear);
      band.position.set(0, 0.228, -0.006);
      band.rotation.x = -0.1;
      headGroup.add(band);
      const strapGeo = track(new THREE14.TorusGeometry(0.118, 0.009, 6, 18, Math.PI));
      const strap = new THREE14.Mesh(strapGeo, mats.gear);
      strap.position.set(0, 0.145, 0.015);
      strap.rotation.x = 0.85;
      strap.rotation.z = Math.PI;
      headGroup.add(strap);
    }
    return headGroup;
  }
  function createArticulatedArm(mats, track, parent, shoulderLocal) {
    const upperGeo = track(new THREE14.CylinderGeometry(0.056, 0.064, 1, 12));
    const upper = new THREE14.Mesh(upperGeo, mats.camo);
    upper.castShadow = true;
    parent.add(upper);
    const elbowGeo = track(new THREE14.SphereGeometry(0.054, 10, 8));
    const elbow = new THREE14.Mesh(elbowGeo, mats.camo);
    elbow.castShadow = true;
    parent.add(elbow);
    const foreGeo = track(new THREE14.CylinderGeometry(0.048, 0.055, 1, 12));
    const fore = new THREE14.Mesh(foreGeo, mats.camo);
    fore.castShadow = true;
    parent.add(fore);
    const handGeo = track(new THREE14.SphereGeometry(0.048, 10, 8));
    const hand = new THREE14.Mesh(handGeo, mats.skin);
    hand.castShadow = true;
    parent.add(hand);
    return { upper, fore, elbow, hand, shoulderLocal: shoulderLocal.clone() };
  }
  var _up = new THREE14.Vector3(0, 1, 0);
  var _s = new THREE14.Vector3;
  var _h = new THREE14.Vector3;
  var _e = new THREE14.Vector3;
  var _dir2 = new THREE14.Vector3;
  var _mid = new THREE14.Vector3;
  var _bend = new THREE14.Vector3;
  var _side = new THREE14.Vector3;
  function createCamoTorso(mats, track) {
    const torso = new THREE14.Group;
    const bodyGeo = track(new THREE14.CylinderGeometry(0.18, 0.16, 0.44, 14));
    bodyGeo.scale(1.18, 1, 0.78);
    const body = new THREE14.Mesh(bodyGeo, mats.camo);
    body.position.set(0, 0.24, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    torso.add(body);
    const shGeo = track(new THREE14.SphereGeometry(0.088, 12, 10));
    for (const sx of [-1, 1]) {
      const sh = new THREE14.Mesh(shGeo, mats.camo);
      sh.position.set(sx * 0.2, 0.41, 0);
      sh.castShadow = true;
      torso.add(sh);
    }
    const collarGeo = track(new THREE14.TorusGeometry(0.085, 0.025, 8, 16));
    collarGeo.rotateX(Math.PI / 2);
    const collar = new THREE14.Mesh(collarGeo, mats.camo);
    collar.position.set(0, 0.455, 0);
    torso.add(collar);
    const beltGeo = track(new THREE14.CylinderGeometry(0.172, 0.172, 0.068, 16));
    beltGeo.scale(1.15, 1, 0.8);
    const belt = new THREE14.Mesh(beltGeo, mats.gear);
    belt.position.set(0, 0.055, 0);
    torso.add(belt);
    const buckleGeo = track(new THREE14.BoxGeometry(0.055, 0.045, 0.025));
    const buckle = new THREE14.Mesh(buckleGeo, mats.brass);
    buckle.position.set(0, 0.055, 0.138);
    torso.add(buckle);
    const strapGeo = track(new THREE14.BoxGeometry(0.046, 0.4, 0.022));
    for (const sx of [-1, 1]) {
      const fs = new THREE14.Mesh(strapGeo, mats.gear);
      fs.position.set(sx * 0.095, 0.26, 0.125);
      fs.rotation.x = 0.06;
      torso.add(fs);
      const bs = new THREE14.Mesh(strapGeo, mats.gear);
      bs.position.set(sx * 0.095, 0.26, -0.125);
      bs.rotation.x = -0.06;
      torso.add(bs);
      const pouchGeo = track(new THREE14.BoxGeometry(0.08, 0.09, 0.05));
      const pouch = new THREE14.Mesh(pouchGeo, mats.gear);
      pouch.position.set(sx * 0.145, 0.06, 0.115);
      pouch.rotation.y = sx * 0.35;
      torso.add(pouch);
    }
    return torso;
  }
  function buildDriver(textures) {
    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };
    const mats = createSoldierMaterials(textures, track);
    const root = new THREE14.Group;
    root.name = "DriverSoldier";
    root.position.set(JEEP_METRICS.driverSeatX, JEEP_METRICS.driverSeatTopY + 0.02, JEEP_METRICS.driverSeatZ - 0.03);
    const hipsGeo = track(new THREE14.SphereGeometry(0.16, 14, 12));
    hipsGeo.scale(1.18, 0.72, 0.92);
    const hips = new THREE14.Mesh(hipsGeo, mats.camo);
    hips.position.set(0, 0.06, 0);
    hips.castShadow = true;
    root.add(hips);
    const thighGeo = track(new THREE14.CylinderGeometry(0.072, 0.082, 0.34, 12));
    thighGeo.rotateX(Math.PI / 2);
    const kneeGeo = track(new THREE14.SphereGeometry(0.068, 10, 8));
    const calfGeo = track(new THREE14.CylinderGeometry(0.056, 0.066, 0.3, 12));
    const bootGeo = track(new THREE14.BoxGeometry(0.11, 0.08, 0.19));
    for (const sx of [-1, 1]) {
      const legX = sx * 0.115;
      const thigh = new THREE14.Mesh(thighGeo, mats.camo);
      thigh.position.set(legX, 0.08, 0.16);
      thigh.rotation.x = 0.06;
      thigh.castShadow = true;
      root.add(thigh);
      const knee = new THREE14.Mesh(kneeGeo, mats.camo);
      knee.position.set(legX, 0.06, 0.33);
      root.add(knee);
      const calf = new THREE14.Mesh(calfGeo, mats.camo);
      calf.position.set(legX, -0.07, 0.38);
      calf.rotation.x = -0.34;
      calf.castShadow = true;
      root.add(calf);
      const boot = new THREE14.Mesh(bootGeo, mats.boot);
      boot.position.set(legX, -0.17, 0.48);
      boot.rotation.x = 0.25;
      root.add(boot);
    }
    const torsoGroup = createCamoTorso(mats, track);
    torsoGroup.position.set(0, 0.09, -0.02);
    torsoGroup.rotation.x = 0.1;
    root.add(torsoGroup);
    const headGroup = createRoundedSoldierHead(mats, track, true);
    headGroup.position.set(0, 0.46, 0);
    headGroup.rotation.x = -0.08;
    torsoGroup.add(headGroup);
    const leftArm = createArticulatedArm(mats, track, torsoGroup, new THREE14.Vector3(0.21, 0.4, 0));
    const rightArm = createArticulatedArm(mats, track, torsoGroup, new THREE14.Vector3(-0.21, 0.4, 0));
    return {
      root,
      torsoGroup,
      headGroup,
      leftArm,
      rightArm,
      dispose: () => {
        for (const d of disposables)
          d.dispose();
      }
    };
  }
  function buildGunnerAndTurret(textures) {
    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };
    const mats = createSoldierMaterials(textures, track);
    const gunMetalMat = track(new THREE14.MeshStandardMaterial({
      color: 2830131,
      roughness: 0.34,
      metalness: 0.78
    }));
    const gunDarkMat = track(new THREE14.MeshStandardMaterial({
      color: 1908771,
      roughness: 0.46,
      metalness: 0.68
    }));
    const ammoOliveMat = track(new THREE14.MeshStandardMaterial({
      color: 3487516,
      roughness: 0.78,
      metalness: 0.18
    }));
    const gripMat = track(new THREE14.MeshStandardMaterial({
      color: 2760214,
      roughness: 0.78,
      metalness: 0.08
    }));
    const root = new THREE14.Group;
    root.name = "GunnerAndTurret";
    root.position.set(JEEP_METRICS.turretPedestalX, JEEP_METRICS.bedFloorY, JEEP_METRICS.turretPedestalZ);
    const basePlateGeo = track(new THREE14.CylinderGeometry(0.24, 0.28, 0.06, 18));
    const basePlate = new THREE14.Mesh(basePlateGeo, gunDarkMat);
    basePlate.position.set(0, 0.03, 0);
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    root.add(basePlate);
    const finGeo = track(new THREE14.BoxGeometry(0.03, 0.22, 0.14));
    for (let i = 0;i < 4; i++) {
      const fin = new THREE14.Mesh(finGeo, gunDarkMat);
      const a = i * Math.PI / 2 + Math.PI / 4;
      fin.position.set(Math.sin(a) * 0.12, 0.14, Math.cos(a) * 0.12);
      fin.rotation.y = a;
      fin.rotation.x = 0.28;
      root.add(fin);
    }
    const postGeo = track(new THREE14.CylinderGeometry(0.072, 0.098, 0.96, 16));
    const post = new THREE14.Mesh(postGeo, gunDarkMat);
    post.position.set(0, 0.5, 0);
    post.castShadow = true;
    root.add(post);
    const collarGeo = track(new THREE14.CylinderGeometry(0.105, 0.105, 0.1, 16));
    const collar = new THREE14.Mesh(collarGeo, gunMetalMat);
    collar.position.set(0, 0.96, 0);
    root.add(collar);
    const yawGroup = new THREE14.Group;
    yawGroup.name = "TurretYawGroup";
    yawGroup.position.set(0, 0, 0);
    root.add(yawGroup);
    const yokeBaseGeo = track(new THREE14.BoxGeometry(0.24, 0.06, 0.14));
    const yokeBase = new THREE14.Mesh(yokeBaseGeo, gunMetalMat);
    yokeBase.position.set(0, 1.04, 0);
    yokeBase.castShadow = true;
    yawGroup.add(yokeBase);
    const yokeArmGeo = track(new THREE14.BoxGeometry(0.04, 0.22, 0.1));
    for (const sx of [-1, 1]) {
      const ya = new THREE14.Mesh(yokeArmGeo, gunMetalMat);
      ya.position.set(sx * 0.105, 1.15, 0);
      ya.castShadow = true;
      yawGroup.add(ya);
    }
    const pitchGroup = new THREE14.Group;
    pitchGroup.name = "TurretPitchGroup";
    pitchGroup.position.set(0, 1.24, 0);
    yawGroup.add(pitchGroup);
    const recoilGroup = new THREE14.Group;
    recoilGroup.name = "GunRecoilGroup";
    pitchGroup.add(recoilGroup);
    const recvGeo = track(new THREE14.BoxGeometry(0.14, 0.15, 0.56));
    const recv = new THREE14.Mesh(recvGeo, gunMetalMat);
    recv.position.set(0, 0.04, 0.04);
    recv.castShadow = true;
    recoilGroup.add(recv);
    const topGeo = track(new THREE14.BoxGeometry(0.125, 0.036, 0.36));
    const topCover = new THREE14.Mesh(topGeo, gunDarkMat);
    topCover.position.set(0, 0.13, 0.06);
    recoilGroup.add(topCover);
    const sightGeo = track(new THREE14.BoxGeometry(0.055, 0.075, 0.02));
    const rearSight = new THREE14.Mesh(sightGeo, gunMetalMat);
    rearSight.position.set(0, 0.17, -0.14);
    recoilGroup.add(rearSight);
    const shroudGeo = track(new THREE14.CylinderGeometry(0.052, 0.056, 0.42, 14));
    shroudGeo.rotateX(Math.PI / 2);
    const shroud = new THREE14.Mesh(shroudGeo, gunDarkMat);
    shroud.position.set(0, 0.05, 0.52);
    shroud.castShadow = true;
    recoilGroup.add(shroud);
    const ringGeo = track(new THREE14.TorusGeometry(0.055, 0.008, 6, 14));
    for (let i = 0;i < 4; i++) {
      const r = new THREE14.Mesh(ringGeo, gunMetalMat);
      r.position.set(0, 0.05, 0.38 + i * 0.09);
      recoilGroup.add(r);
    }
    const barrelGeo = track(new THREE14.CylinderGeometry(0.024, 0.032, 0.66, 12));
    barrelGeo.rotateX(Math.PI / 2);
    const barrel = new THREE14.Mesh(barrelGeo, gunMetalMat);
    barrel.position.set(0, 0.05, 1);
    barrel.castShadow = true;
    recoilGroup.add(barrel);
    const hiderGeo = track(new THREE14.CylinderGeometry(0.038, 0.024, 0.09, 12));
    hiderGeo.rotateX(Math.PI / 2);
    const hider = new THREE14.Mesh(hiderGeo, gunDarkMat);
    hider.position.set(0, 0.05, 1.33);
    recoilGroup.add(hider);
    const ammoBoxGeo = track(new THREE14.BoxGeometry(0.16, 0.22, 0.28));
    const ammoBox = new THREE14.Mesh(ammoBoxGeo, ammoOliveMat);
    ammoBox.position.set(0.2, 0.01, 0.08);
    ammoBox.castShadow = true;
    recoilGroup.add(ammoBox);
    const bulletGeo = track(new THREE14.CylinderGeometry(0.01, 0.01, 0.065, 6));
    bulletGeo.rotateX(Math.PI / 2);
    for (let i = 0;i < 5; i++) {
      const b = new THREE14.Mesh(bulletGeo, mats.brass);
      b.position.set(0.08 + i * 0.024, 0.095 + Math.sin(i * 0.7) * 0.012, 0.08);
      recoilGroup.add(b);
    }
    const plateGeo = track(new THREE14.BoxGeometry(0.18, 0.14, 0.03));
    const backPlate = new THREE14.Mesh(plateGeo, gunDarkMat);
    backPlate.position.set(0, 0.04, -0.25);
    recoilGroup.add(backPlate);
    const gripGeo = track(new THREE14.CylinderGeometry(0.019, 0.02, 0.14, 10));
    for (const sx of [-1, 1]) {
      const g = new THREE14.Mesh(gripGeo, gripMat);
      g.position.set(sx * 0.11, 0.04, -0.28);
      recoilGroup.add(g);
    }
    const gripLeft = new THREE14.Object3D;
    gripLeft.position.set(0.11, 0.04, -0.28);
    recoilGroup.add(gripLeft);
    const gripRight = new THREE14.Object3D;
    gripRight.position.set(-0.11, 0.04, -0.28);
    recoilGroup.add(gripRight);
    const muzzleTip = new THREE14.Object3D;
    muzzleTip.position.set(0, 0.05, 1.38);
    recoilGroup.add(muzzleTip);
    const muzzleFlashGroup = new THREE14.Group;
    muzzleFlashGroup.name = "MuzzleFlash";
    muzzleFlashGroup.visible = false;
    muzzleTip.add(muzzleFlashGroup);
    const flashCoreMat = track(new THREE14.MeshBasicMaterial({
      color: 16776416,
      transparent: true,
      opacity: 0.95,
      blending: THREE14.AdditiveBlending,
      depthWrite: false
    }));
    const flashOuterMat = track(new THREE14.MeshBasicMaterial({
      color: 16747546,
      transparent: true,
      opacity: 0.88,
      blending: THREE14.AdditiveBlending,
      depthWrite: false
    }));
    const coneOuterGeo = track(new THREE14.ConeGeometry(0.19, 0.68, 8));
    coneOuterGeo.rotateX(Math.PI / 2);
    const coneOuter = new THREE14.Mesh(coneOuterGeo, flashOuterMat);
    coneOuter.position.set(0, 0, 0.34);
    muzzleFlashGroup.add(coneOuter);
    const coneCoreGeo = track(new THREE14.ConeGeometry(0.095, 0.42, 8));
    coneCoreGeo.rotateX(Math.PI / 2);
    const coneCore = new THREE14.Mesh(coneCoreGeo, flashCoreMat);
    coneCore.position.set(0, 0, 0.21);
    muzzleFlashGroup.add(coneCore);
    const spikeGeo = track(new THREE14.ConeGeometry(0.075, 0.38, 4));
    for (let i = 0;i < 6; i++) {
      const spike = new THREE14.Mesh(spikeGeo, i % 2 === 0 ? flashCoreMat : flashOuterMat);
      const a = i * Math.PI / 3;
      spike.rotation.z = a;
      spike.position.set(-Math.sin(a) * 0.16, Math.cos(a) * 0.16, 0.04);
      muzzleFlashGroup.add(spike);
    }
    const muzzleLight = new THREE14.PointLight(16755251, 0, 8.5, 2);
    muzzleLight.position.set(0, 0.05, 1.48);
    recoilGroup.add(muzzleLight);
    const gunnerRoot = new THREE14.Group;
    gunnerRoot.name = "GunnerSoldier";
    gunnerRoot.position.set(0, 0, -0.56);
    yawGroup.add(gunnerRoot);
    const bootGeo = track(new THREE14.BoxGeometry(0.115, 0.085, 0.21));
    const calfGeo = track(new THREE14.CylinderGeometry(0.058, 0.068, 0.4, 12));
    const thighGeo = track(new THREE14.CylinderGeometry(0.072, 0.084, 0.4, 12));
    for (const sx of [-1, 1]) {
      const lx = sx * 0.13;
      const boot = new THREE14.Mesh(bootGeo, mats.boot);
      boot.position.set(lx, 0.042, 0.03 + sx * 0.03);
      boot.castShadow = true;
      gunnerRoot.add(boot);
      const calf = new THREE14.Mesh(calfGeo, mats.camo);
      calf.position.set(lx, 0.27, sx * 0.02);
      calf.rotation.x = 0.05;
      calf.castShadow = true;
      gunnerRoot.add(calf);
      const thigh = new THREE14.Mesh(thighGeo, mats.camo);
      thigh.position.set(lx, 0.64, sx * 0.01);
      thigh.rotation.x = -0.05;
      thigh.castShadow = true;
      gunnerRoot.add(thigh);
    }
    const hipsGeo = track(new THREE14.SphereGeometry(0.155, 14, 12));
    hipsGeo.scale(1.18, 0.72, 0.88);
    const hips = new THREE14.Mesh(hipsGeo, mats.camo);
    hips.position.set(0, 0.83, 0);
    hips.castShadow = true;
    gunnerRoot.add(hips);
    const gunnerTorso = createCamoTorso(mats, track);
    gunnerTorso.position.set(0, 0.86, 0);
    gunnerTorso.rotation.x = 0.14;
    gunnerRoot.add(gunnerTorso);
    const gunnerHead = createRoundedSoldierHead(mats, track, true);
    gunnerHead.position.set(0, 0.46, 0);
    gunnerHead.rotation.x = -0.1;
    gunnerTorso.add(gunnerHead);
    const leftArm = createArticulatedArm(mats, track, gunnerTorso, new THREE14.Vector3(0.21, 0.4, 0));
    const rightArm = createArticulatedArm(mats, track, gunnerTorso, new THREE14.Vector3(-0.21, 0.4, 0));
    return {
      root,
      yawGroup,
      pitchGroup,
      recoilGroup,
      gunnerTorso,
      gunnerHead,
      muzzleTip,
      muzzleFlashGroup,
      muzzleLight,
      gripLeft,
      gripRight,
      leftArm,
      rightArm,
      dispose: () => {
        for (const d of disposables)
          d.dispose();
      }
    };
  }

  // derived-src/jeep/textures.ts
  var THREE15 = __toESM(require_three());
  function mulberry323(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function finalizeTexture2(canvas, isColor, maxAnisotropy, repeatX = 1, repeatY = 1) {
    const tex = new THREE15.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE15.SRGBColorSpace : THREE15.NoColorSpace;
    tex.anisotropy = Math.min(maxAnisotropy, 8);
    tex.wrapS = repeatX > 1 ? THREE15.RepeatWrapping : THREE15.ClampToEdgeWrapping;
    tex.wrapT = repeatY > 1 ? THREE15.RepeatWrapping : THREE15.ClampToEdgeWrapping;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    return tex;
  }
  function createOliveDrabSet(maxAnisotropy) {
    const size = 512;
    const rng = mulberry323(101);
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cctx = colorCanvas.getContext("2d");
    const roughCanvas = document.createElement("canvas");
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rctx = roughCanvas.getContext("2d");
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d");
    cctx.fillStyle = "#3d3e21";
    cctx.fillRect(0, 0, size, size);
    rctx.fillStyle = "#dcdcdc";
    rctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 180; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rad = 18 + rng() * 68;
      const shade = rng();
      const grad = cctx.createRadialGradient(x, y, 0, x, y, rad);
      if (shade < 0.45) {
        grad.addColorStop(0, "rgba(42, 43, 22, 0.28)");
        grad.addColorStop(1, "rgba(42, 43, 22, 0)");
      } else if (shade < 0.8) {
        grad.addColorStop(0, "rgba(72, 71, 38, 0.22)");
        grad.addColorStop(1, "rgba(72, 71, 38, 0)");
      } else {
        grad.addColorStop(0, "rgba(96, 84, 52, 0.16)");
        grad.addColorStop(1, "rgba(96, 84, 52, 0)");
      }
      cctx.fillStyle = grad;
      cctx.beginPath();
      cctx.arc(x, y, rad, 0, Math.PI * 2);
      cctx.fill();
      const rGrad = rctx.createRadialGradient(x, y, 0, x, y, rad);
      rGrad.addColorStop(0, shade > 0.65 ? "rgba(240,240,240,0.22)" : "rgba(205,205,205,0.2)");
      rGrad.addColorStop(1, "rgba(220,220,220,0)");
      rctx.fillStyle = rGrad;
      rctx.beginPath();
      rctx.arc(x, y, rad, 0, Math.PI * 2);
      rctx.fill();
    }
    for (let i = 0;i < 4500; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const v = rng();
      cctx.fillStyle = v > 0.5 ? "rgba(255,250,230,0.028)" : "rgba(18,22,8,0.04)";
      cctx.fillRect(x, y, 2, 2);
      bctx.fillStyle = v > 0.5 ? "rgba(150,150,150,0.16)" : "rgba(105,105,105,0.16)";
      bctx.fillRect(x, y, 2, 2);
    }
    cctx.strokeStyle = "rgba(32, 38, 14, 0.25)";
    cctx.lineWidth = 2;
    cctx.strokeRect(10, 10, size - 20, size - 20);
    bctx.strokeStyle = "rgba(70, 70, 70, 0.4)";
    bctx.lineWidth = 2;
    bctx.strokeRect(10, 10, size - 20, size - 20);
    return {
      oliveMap: finalizeTexture2(colorCanvas, true, maxAnisotropy, 1, 1),
      oliveRoughness: finalizeTexture2(roughCanvas, false, maxAnisotropy, 1, 1),
      oliveBump: finalizeTexture2(bumpCanvas, false, maxAnisotropy, 1, 1)
    };
  }
  function createHoodStarTexture(maxAnisotropy) {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size * 0.455;
    const ringWidth = size * 0.056;
    ctx.strokeStyle = "#fafaf5";
    ctx.lineWidth = ringWidth;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - ringWidth / 2, 0, Math.PI * 2);
    ctx.stroke();
    const starOuter = outerR - ringWidth - size * 0.028;
    const starInner = starOuter * 0.382;
    ctx.fillStyle = "#fafaf5";
    ctx.beginPath();
    for (let i = 0;i < 10; i++) {
      const r = i % 2 === 0 ? starOuter : starInner;
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0)
        ctx.moveTo(x, y);
      else
        ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    const rng = mulberry323(42);
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0;i < 140; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const w = 1 + rng() * 3;
      const h = 1 + rng() * 2;
      ctx.fillStyle = `rgba(0,0,0,${0.06 + rng() * 0.12})`;
      ctx.fillRect(x, y, w, h);
    }
    ctx.globalCompositeOperation = "source-over";
    return finalizeTexture2(canvas, true, maxAnisotropy);
  }
  function createCamoSet(maxAnisotropy) {
    const size = 512;
    const rng = mulberry323(303);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const bump = document.createElement("canvas");
    bump.width = size;
    bump.height = size;
    const bctx = bump.getContext("2d");
    ctx.fillStyle = "#8b7d53";
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    const palette = ["#485828", "#5c462b", "#2f381b", "#6d783d", "#a69468"];
    const drawBlob = (cx, cy, rx, ry, rot, color) => {
      for (let ox = -size;ox <= size; ox += size) {
        for (let oy = -size;oy <= size; oy += size) {
          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.rotate(rot);
          ctx.fillStyle = color;
          ctx.beginPath();
          const pts = 7;
          for (let p = 0;p <= pts; p++) {
            const a = p / pts * Math.PI * 2;
            const jitter = 0.72 + 0.36 * Math.sin(a * 3 + rot * 2.1);
            const px = Math.cos(a) * rx * jitter;
            const py = Math.sin(a) * ry * jitter;
            if (p === 0)
              ctx.moveTo(px, py);
            else
              ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    };
    for (let i = 0;i < 68; i++) {
      const color = palette[Math.floor(rng() * palette.length)];
      drawBlob(rng() * size, rng() * size, 26 + rng() * 58, 18 + rng() * 44, rng() * Math.PI * 2, color);
    }
    ctx.fillStyle = "rgba(0,0,0,0.035)";
    bctx.fillStyle = "rgba(105,105,105,0.28)";
    for (let y = 0;y < size; y += 4) {
      ctx.fillRect(0, y, size, 1);
      bctx.fillRect(0, y, size, 1);
    }
    for (let x = 0;x < size; x += 4) {
      ctx.fillRect(x, 0, 1, size);
      bctx.fillRect(x, 0, 1, size);
    }
    return {
      camoMap: finalizeTexture2(canvas, true, maxAnisotropy, 1.5, 1.5),
      camoBump: finalizeTexture2(bump, false, maxAnisotropy, 1.5, 1.5)
    };
  }
  function createTireBump(maxAnisotropy) {
    const w = 256;
    const h = 512;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#383838";
    ctx.fillRect(0, 0, w, h);
    const rows = 20;
    const step = h / rows;
    for (let i = 0;i < rows; i++) {
      const y = i * step;
      ctx.fillStyle = "#e5e5e5";
      ctx.beginPath();
      ctx.moveTo(14, y + 4);
      ctx.lineTo(w * 0.46, y + step * 0.34);
      ctx.lineTo(w * 0.46, y + step * 0.72);
      ctx.lineTo(14, y + step * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w - 14, y + step * 0.45);
      ctx.lineTo(w * 0.54, y + step * 0.12);
      ctx.lineTo(w * 0.54, y + step * 0.5);
      ctx.lineTo(w - 14, y + step * 0.86);
      ctx.closePath();
      ctx.fill();
    }
    return finalizeTexture2(canvas, false, maxAnisotropy, 1, 1);
  }
  function createDashboardTexture(maxAnisotropy) {
    const w = 512;
    const h = 128;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#36371c";
    ctx.fillRect(0, 0, w, h);
    const gauges = [
      { x: 90, r: 28, label: "MPH", needle: -0.4 },
      { x: 162, r: 19, label: "OIL", needle: 0.3 },
      { x: 214, r: 19, label: "TMP", needle: -0.1 },
      { x: 266, r: 19, label: "FUL", needle: 0.6 }
    ];
    for (const g of gauges) {
      ctx.fillStyle = "#1d201a";
      ctx.beginPath();
      ctx.arc(g.x, 66, g.r + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#dad4be";
      ctx.beginPath();
      ctx.arc(g.x, 66, g.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#242620";
      ctx.lineWidth = 2;
      for (let t = -2.2;t <= 2.2; t += 0.55) {
        const x1 = g.x + Math.sin(t) * (g.r - 3);
        const y1 = 66 - Math.cos(t) * (g.r - 3);
        const x2 = g.x + Math.sin(t) * (g.r - 8);
        const y2 = 66 - Math.cos(t) * (g.r - 8);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.strokeStyle = "#b93822";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(g.x, 66);
      ctx.lineTo(g.x + Math.sin(g.needle) * (g.r - 6), 66 - Math.cos(g.needle) * (g.r - 6));
      ctx.stroke();
    }
    ctx.fillStyle = "#a08c55";
    ctx.fillRect(350, 38, 92, 52);
    ctx.strokeStyle = "#40341a";
    ctx.lineWidth = 2;
    ctx.strokeRect(350, 38, 92, 52);
    ctx.fillStyle = "#2d2614";
    for (let i = 0;i < 4; i++) {
      ctx.fillRect(360, 48 + i * 9, 55 + i % 2 * 14, 3);
    }
    return finalizeTexture2(canvas, true, maxAnisotropy);
  }
  function createDirtGroundSet(maxAnisotropy) {
    const size = 1024;
    const rng = mulberry323(707);
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const ctx = colorCanvas.getContext("2d");
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d");
    const roughCanvas = document.createElement("canvas");
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rctx = roughCanvas.getContext("2d");
    ctx.fillStyle = "#c2a275";
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = "#e5e5e5";
    rctx.fillRect(0, 0, size, size);
    const drawPatch = (x, y, r, color, bColor) => {
      for (let ox = -size;ox <= size; ox += size) {
        for (let oy = -size;oy <= size; oy += size) {
          const px = x + ox;
          const py = y + oy;
          if (px + r < 0 || px - r > size || py + r < 0 || py - r > size)
            continue;
          const g = ctx.createRadialGradient(px, py, 0, px, py, r);
          g.addColorStop(0, color);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
          const bg = bctx.createRadialGradient(px, py, 0, px, py, r);
          bg.addColorStop(0, bColor);
          bg.addColorStop(1, "rgba(128,128,128,0)");
          bctx.fillStyle = bg;
          bctx.beginPath();
          bctx.arc(px, py, r, 0, Math.PI * 2);
          bctx.fill();
        }
      }
    };
    for (let i = 0;i < 160; i++) {
      const pick = rng();
      const color = pick < 0.45 ? "rgba(164, 132, 92, 0.24)" : pick < 0.8 ? "rgba(212, 184, 138, 0.22)" : "rgba(136, 108, 72, 0.20)";
      const bColor = pick < 0.5 ? "rgba(92,92,92,0.2)" : "rgba(168,168,168,0.2)";
      drawPatch(rng() * size, rng() * size, 30 + rng() * 110, color, bColor);
    }
    for (let i = 0;i < 12000; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const s = 1 + rng() * 2.8;
      const v = rng();
      if (v < 0.4) {
        ctx.fillStyle = "rgba(120, 96, 65, 0.26)";
        bctx.fillStyle = "rgba(70,70,70,0.45)";
      } else if (v < 0.82) {
        ctx.fillStyle = "rgba(225, 200, 158, 0.24)";
        bctx.fillStyle = "rgba(195,195,195,0.45)";
      } else {
        ctx.fillStyle = "rgba(95, 78, 56, 0.34)";
        bctx.fillStyle = "rgba(220,220,220,0.6)";
      }
      ctx.fillRect(x, y, s, s * (0.7 + rng() * 0.5));
      bctx.fillRect(x, y, s, s);
    }
    for (let i = 0;i < 240; i++) {
      const x = rng() * size;
      const y = rng() * size;
      ctx.fillStyle = "rgba(138, 128, 78, 0.24)";
      ctx.beginPath();
      ctx.ellipse(x, y, 5 + rng() * 12, 3 + rng() * 5, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    return {
      dirtMap: finalizeTexture2(colorCanvas, true, maxAnisotropy, 16, 16),
      dirtBump: finalizeTexture2(bumpCanvas, false, maxAnisotropy, 16, 16),
      dirtRoughness: finalizeTexture2(roughCanvas, false, maxAnisotropy, 16, 16)
    };
  }
  function createContactShadowTexture2(maxAnisotropy) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(28, 22, 14, 0.58)");
    grad.addColorStop(0.55, "rgba(28, 22, 14, 0.28)");
    grad.addColorStop(1, "rgba(28, 22, 14, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return finalizeTexture2(canvas, true, maxAnisotropy);
  }
  function createSoftDustTexture(maxAnisotropy) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(218, 194, 152, 0.85)");
    grad.addColorStop(0.45, "rgba(198, 170, 126, 0.42)");
    grad.addColorStop(1, "rgba(190, 162, 118, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return finalizeTexture2(canvas, true, maxAnisotropy);
  }
  function createProceduralTextures4(maxAnisotropy) {
    const { oliveMap, oliveRoughness, oliveBump } = createOliveDrabSet(maxAnisotropy);
    const hoodStarMap = createHoodStarTexture(maxAnisotropy);
    const { camoMap, camoBump } = createCamoSet(maxAnisotropy);
    const tireBump = createTireBump(maxAnisotropy);
    const dashMap = createDashboardTexture(maxAnisotropy);
    const { dirtMap, dirtBump, dirtRoughness } = createDirtGroundSet(maxAnisotropy);
    const contactShadowMap = createContactShadowTexture2(maxAnisotropy);
    const softDustMap = createSoftDustTexture(maxAnisotropy);
    const all = [
      oliveMap,
      oliveRoughness,
      oliveBump,
      hoodStarMap,
      camoMap,
      camoBump,
      tireBump,
      dashMap,
      dirtMap,
      dirtBump,
      dirtRoughness,
      contactShadowMap,
      softDustMap
    ];
    return {
      oliveMap,
      oliveRoughness,
      oliveBump,
      hoodStarMap,
      camoMap,
      camoBump,
      tireBump,
      dashMap,
      dirtMap,
      dirtBump,
      dirtRoughness,
      contactShadowMap,
      softDustMap,
      dispose: () => {
        for (const t of all)
          t.dispose();
      }
    };
  }

  // derived-src/suv/buildMilitaryPoliceSUV.ts
  var THREE16 = __toESM(require_three());
  var SUV_DIMS = {
    wheelRadius: 0.45,
    tireWidth: 0.305,
    frontAxleZ: 1.4,
    rearAxleZ: -1.4,
    trackHalfX: 0.905,
    archRadius: 0.525,
    bodyHalfW: 1,
    skirtBottomY: 0.4,
    beltYFront: 1.29,
    beltYRear: 1.37,
    roofHalfWFront: 0.785,
    roofHalfWRear: 0.715,
    roofZFront: 0.42,
    roofZRear: -1.86,
    roofYFront: 2.04,
    roofYRear: 1.95,
    splitZ: -0.78,
    frontHoodRearZ: 1.08,
    frontHoodFrontZ: 2.18,
    rearTailZ: -2.18
  };
  var {
    wheelRadius: WHEEL_R,
    tireWidth: TIRE_W,
    frontAxleZ: FRONT_Z,
    rearAxleZ: REAR_Z,
    trackHalfX: TRACK_X,
    archRadius: ARCH_R,
    bodyHalfW: BODY_HW,
    skirtBottomY: SKIRT_Y,
    beltYFront: BELT_F,
    beltYRear: BELT_R,
    roofHalfWFront: ROOF_HW_F,
    roofHalfWRear: ROOF_HW_R,
    roofZFront: ROOF_Z_F,
    roofZRear: ROOF_Z_R,
    roofYFront: ROOF_Y_F,
    roofYRear: ROOF_Y_R,
    splitZ: SPLIT_Z,
    frontHoodRearZ: HOOD_Z0,
    frontHoodFrontZ: HOOD_Z1,
    rearTailZ: TAIL_Z
  } = SUV_DIMS;
  function roofYAt(z) {
    const t = THREE16.MathUtils.clamp((ROOF_Z_F - z) / (ROOF_Z_F - ROOF_Z_R), 0, 1);
    const linear = THREE16.MathUtils.lerp(ROOF_Y_F, ROOF_Y_R, t);
    const arch = 0.036 * Math.sin(t * Math.PI);
    return linear + arch;
  }
  function roofHalfWAt(z) {
    const t = THREE16.MathUtils.clamp((ROOF_Z_F - z) / (ROOF_Z_F - ROOF_Z_R), 0, 1);
    return THREE16.MathUtils.lerp(ROOF_HW_F, ROOF_HW_R, Math.pow(t, 1.15));
  }
  function beltYAt(z) {
    const t = THREE16.MathUtils.clamp((HOOD_Z0 - z) / (HOOD_Z0 - TAIL_Z), 0, 1);
    return THREE16.MathUtils.lerp(BELT_F, BELT_R, t);
  }
  function sideHalfWAt(y, z) {
    let plan = BODY_HW;
    if (z > 1.72) {
      const t = THREE16.MathUtils.clamp((z - 1.72) / 0.56, 0, 1);
      plan -= 0.085 * t * t;
    } else if (z < -1.68) {
      const t = THREE16.MathUtils.clamp((-1.68 - z) / 0.56, 0, 1);
      plan -= 0.075 * t * t;
    }
    const yn = THREE16.MathUtils.clamp((y - SKIRT_Y) / (BELT_R - SKIRT_Y), 0, 1);
    const barrel = 0.022 * Math.sin(yn * Math.PI) - 0.032 * Math.pow(Math.max(0, yn - 0.62) / 0.38, 1.7);
    const fDist = Math.abs(z - FRONT_Z);
    const rDist = Math.abs(z - REAR_Z);
    const fHaunch = fDist < 0.68 ? 0.028 * Math.pow(Math.cos(fDist / 0.68 * (Math.PI / 2)), 1.5) : 0;
    const rHaunch = rDist < 0.72 ? 0.034 * Math.pow(Math.cos(rDist / 0.72 * (Math.PI / 2)), 1.5) : 0;
    return plan + barrel + (fHaunch + rHaunch) * (1 - yn * 0.45);
  }
  function hoodSurfaceY(x, z) {
    const t = THREE16.MathUtils.clamp((z - HOOD_Z0) / (HOOD_Z1 - HOOD_Z0), 0, 1);
    const baseLine = THREE16.MathUtils.lerp(1.315, 1.155, Math.pow(t, 1.08));
    const noseRoll = -0.095 * Math.pow(Math.max(0, (t - 0.72) / 0.28), 2);
    const ax = Math.abs(x);
    const crown = -0.038 * Math.pow(ax / 0.92, 2);
    const domeMask = THREE16.MathUtils.smoothstep(ax, 0.54, 0.32);
    const domeLong = Math.sin(Math.min(1, t * 1.06) * Math.PI);
    const dome = 0.026 * domeMask * Math.pow(domeLong, 0.7);
    return baseLine + noseRoll + crown + dome;
  }
  function sculptExtrudedBody(geo) {
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const targetHW = sideHalfWAt(y, z);
      const scaleX = targetHW / BODY_HW;
      const nx = x * scaleX;
      let nz = z;
      if (z < -2) {
        const rearFade = THREE16.MathUtils.clamp((-2 - z) / 0.22, 0, 1);
        const axNorm = Math.min(1, Math.abs(x) / BODY_HW);
        const hCrown = -0.068 * (1 - axNorm * axNorm);
        const yNorm = (y - 0.88) / 0.5;
        const vCrown = -0.032 * (1 - Math.min(1, yNorm * yNorm));
        nz = z + rearFade * (hCrown + vCrown);
      }
      pos.setXYZ(i, nx, y, nz);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  function createQuadGeometry(v0, v1, v2, v3) {
    const geo = new THREE16.BufferGeometry;
    const positions = new Float32Array([
      v0[0],
      v0[1],
      v0[2],
      v1[0],
      v1[1],
      v1[2],
      v2[0],
      v2[1],
      v2[2],
      v3[0],
      v3[1],
      v3[2]
    ]);
    const uvs = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
    geo.setAttribute("position", new THREE16.BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE16.BufferAttribute(uvs, 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.computeVertexNormals();
    return geo;
  }
  function createStrut(pBottom, pTop, widthX, depthZ, material, castShadow = true) {
    const hx = widthX / 2;
    const hz = depthZ / 2;
    const b0 = new THREE16.Vector3(pBottom[0] - hx, pBottom[1], pBottom[2] - hz);
    const b1 = new THREE16.Vector3(pBottom[0] + hx, pBottom[1], pBottom[2] - hz);
    const b2 = new THREE16.Vector3(pBottom[0] + hx, pBottom[1], pBottom[2] + hz);
    const b3 = new THREE16.Vector3(pBottom[0] - hx, pBottom[1], pBottom[2] + hz);
    const t0 = new THREE16.Vector3(pTop[0] - hx, pTop[1], pTop[2] - hz);
    const t1 = new THREE16.Vector3(pTop[0] + hx, pTop[1], pTop[2] - hz);
    const t2 = new THREE16.Vector3(pTop[0] + hx, pTop[1], pTop[2] + hz);
    const t3 = new THREE16.Vector3(pTop[0] - hx, pTop[1], pTop[2] + hz);
    const verts = [];
    const pushQuad = (a, b, c, d) => {
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      verts.push(a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
    };
    pushQuad(b3, b2, t2, t3);
    pushQuad(b1, b0, t0, t1);
    pushQuad(b2, b1, t1, t2);
    pushQuad(b0, b3, t3, t0);
    pushQuad(t3, t2, t1, t0);
    pushQuad(b0, b1, b2, b3);
    const geo = new THREE16.BufferGeometry;
    geo.setAttribute("position", new THREE16.Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    const mesh = new THREE16.Mesh(geo, material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    return mesh;
  }
  function createRoundedBox(width, height, depth, radius, bevel = 0.015) {
    const hw = width / 2;
    const hh = height / 2;
    const r = Math.min(radius, hw * 0.9, hh * 0.9);
    const shape = new THREE16.Shape;
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const innerDepth = Math.max(0.005, depth - bevel * 2);
    const geo = new THREE16.ExtrudeGeometry(shape, {
      depth: innerDepth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 10
    });
    geo.translate(0, 0, -innerDepth / 2);
    geo.computeVertexNormals();
    return geo;
  }
  function createWheelAssembly(side, mats) {
    const wheel = new THREE16.Group;
    const hw = TIRE_W / 2;
    const rimOuterR = 0.282;
    const rimInnerR = 0.258;
    const beadR = 0.276;
    const profile = [
      new THREE16.Vector2(rimInnerR, -hw + 0.016),
      new THREE16.Vector2(beadR, -hw + 0.01),
      new THREE16.Vector2(beadR + 0.028, -hw - 0.008),
      new THREE16.Vector2(0.375, -hw - 0.016),
      new THREE16.Vector2(0.432, -hw + 0.008),
      new THREE16.Vector2(WHEEL_R - 0.005, -hw + 0.032),
      new THREE16.Vector2(WHEEL_R, -hw + 0.06),
      new THREE16.Vector2(WHEEL_R, hw - 0.06),
      new THREE16.Vector2(WHEEL_R - 0.005, hw - 0.032),
      new THREE16.Vector2(0.432, hw - 0.008),
      new THREE16.Vector2(0.375, hw + 0.016),
      new THREE16.Vector2(beadR + 0.028, hw + 0.008),
      new THREE16.Vector2(beadR, hw - 0.01),
      new THREE16.Vector2(rimInnerR, hw - 0.016)
    ];
    const tireGeo = new THREE16.LatheGeometry(profile, 48);
    const uvAttr = tireGeo.attributes.uv;
    for (let i = 0;i < uvAttr.count; i++) {
      const u = uvAttr.getX(i);
      const v = uvAttr.getY(i);
      uvAttr.setXY(i, v, u);
    }
    uvAttr.needsUpdate = true;
    tireGeo.rotateZ(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    tireGeo.computeVertexNormals();
    const tireMesh = new THREE16.Mesh(tireGeo, mats.tireRubber);
    tireMesh.castShadow = true;
    tireMesh.receiveShadow = true;
    wheel.add(tireMesh);
    const barrelGeo = new THREE16.CylinderGeometry(rimInnerR + 0.005, rimInnerR + 0.005, TIRE_W * 0.84, 36, 1, true);
    barrelGeo.rotateZ(Math.PI / 2);
    const barrelMesh = new THREE16.Mesh(barrelGeo, mats.rimDarkBarrel);
    barrelMesh.receiveShadow = true;
    wheel.add(barrelMesh);
    const backDiscGeo = new THREE16.CircleGeometry(rimInnerR + 0.005, 32);
    backDiscGeo.rotateY(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    const backDisc = new THREE16.Mesh(backDiscGeo, mats.underbodyDark);
    backDisc.position.x = -side * (hw * 0.62);
    wheel.add(backDisc);
    const lipGeo = new THREE16.TorusGeometry(rimOuterR - 0.01, 0.017, 14, 48);
    lipGeo.rotateY(Math.PI / 2);
    const lipMesh = new THREE16.Mesh(lipGeo, mats.rimAlloy);
    lipMesh.position.x = side * (hw - 0.016);
    lipMesh.castShadow = true;
    wheel.add(lipMesh);
    const stepRingGeo = new THREE16.TorusGeometry(rimInnerR - 0.003, 0.01, 10, 40);
    stepRingGeo.rotateY(Math.PI / 2);
    const stepRing = new THREE16.Mesh(stepRingGeo, mats.rimDarkBarrel);
    stepRing.position.x = side * (hw - 0.042);
    wheel.add(stepRing);
    const spokeLen = rimOuterR - 0.068;
    const spokeGeo = createRoundedBox(0.028, spokeLen, 0.026, 0.007, 0.004);
    for (let i = 0;i < 5; i++) {
      const baseAngle = i / 5 * Math.PI * 2;
      for (const pairOffset of [-0.15, 0.15]) {
        const a = baseAngle + pairOffset * 0.62;
        const spoke = new THREE16.Mesh(spokeGeo, mats.rimAlloy);
        const midR = 0.072 + spokeLen / 2;
        spoke.position.set(side * (hw - 0.036), Math.cos(a) * midR, Math.sin(a) * midR);
        spoke.rotation.order = "XYZ";
        spoke.rotation.x = a;
        spoke.rotation.z = side * 0.14;
        spoke.castShadow = true;
        spoke.receiveShadow = true;
        wheel.add(spoke);
      }
    }
    const hubGeo = new THREE16.CylinderGeometry(0.078, 0.088, 0.052, 24);
    hubGeo.rotateZ(Math.PI / 2);
    const hub = new THREE16.Mesh(hubGeo, mats.rimAlloy);
    hub.position.x = side * (hw - 0.054);
    wheel.add(hub);
    const capGeo = new THREE16.CylinderGeometry(0.044, 0.046, 0.016, 24);
    capGeo.rotateZ(Math.PI / 2);
    const cap = new THREE16.Mesh(capGeo, mats.glossBlack);
    cap.position.x = side * (hw - 0.027);
    wheel.add(cap);
    const lugGeo = new THREE16.CylinderGeometry(0.0095, 0.011, 0.018, 6);
    lugGeo.rotateZ(Math.PI / 2);
    for (let i = 0;i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + 0.18;
      const lug = new THREE16.Mesh(lugGeo, mats.chrome);
      lug.position.set(side * (hw - 0.03), Math.cos(a) * 0.06, Math.sin(a) * 0.06);
      wheel.add(lug);
    }
    const rotorGeo = new THREE16.CylinderGeometry(0.205, 0.205, 0.026, 32);
    rotorGeo.rotateZ(Math.PI / 2);
    const rotor = new THREE16.Mesh(rotorGeo, mats.brakeDisc);
    rotor.position.x = side * 0.016;
    wheel.add(rotor);
    const hatGeo = new THREE16.CylinderGeometry(0.098, 0.108, 0.042, 24);
    hatGeo.rotateZ(Math.PI / 2);
    const hat = new THREE16.Mesh(hatGeo, mats.underbodyDark);
    hat.position.x = side * 0.024;
    wheel.add(hat);
    const caliperGeo = createRoundedBox(0.074, 0.15, 0.082, 0.02, 0.008);
    const caliper = new THREE16.Mesh(caliperGeo, mats.brakeCaliper);
    caliper.position.set(side * 0.028, 0.07, -0.148);
    wheel.add(caliper);
    return wheel;
  }
  function createCurvedRearHatchSkin(mats) {
    const segX = 6;
    const segY = 4;
    const geo = new THREE16.BufferGeometry;
    const pos = [];
    const idx = [];
    for (let iy = 0;iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE16.MathUtils.lerp(0.66, 1.37, v);
      const halfW = sideHalfWAt(y, -2.14) - 0.03;
      const vBulge = -0.082 * Math.sin(v * Math.PI);
      const vLean = 0.055 * Math.pow(v, 1.6);
      for (let ix = 0;ix <= segX; ix++) {
        const u = ix / segX;
        const xn = u * 2 - 1;
        const x = xn * halfW;
        const hWrap = 0.125 * Math.pow(Math.abs(xn), 2.4);
        const z = -2.185 + vBulge + vLean + hWrap;
        pos.push(x, y, z);
      }
    }
    for (let iy = 0;iy < segY; iy++) {
      for (let ix = 0;ix < segX; ix++) {
        const a = iy * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    geo.setAttribute("position", new THREE16.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE16.Mesh(geo, mats.blackChrome);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  function createCurvedRearQuarterSkin(side, mats) {
    const segZ = 5;
    const segY = 4;
    const geo = new THREE16.BufferGeometry;
    const pos = [];
    const idx = [];
    const zFront = SPLIT_Z - 0.01;
    const zRear = -2.16;
    for (let iz = 0;iz <= segZ; iz++) {
      const u = iz / segZ;
      const z = THREE16.MathUtils.lerp(zFront, zRear, u);
      const dz = z - REAR_Z;
      const yArch = Math.abs(dz) < ARCH_R ? WHEEL_R + Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dz * dz)) : SKIRT_Y + 0.05;
      const yTop = beltYAt(z) - 0.015;
      for (let iy = 0;iy <= segY; iy++) {
        const v = iy / segY;
        const y = THREE16.MathUtils.lerp(yArch, yTop, v);
        const baseX = sideHalfWAt(y, z) + 0.014;
        const rearTuck = u > 0.85 ? -0.022 * Math.pow((u - 0.85) / 0.15, 1.6) : 0;
        const shoulderWave = 0.022 * Math.sin(v * Math.PI) * (1 - 0.35 * Math.pow(u, 2));
        pos.push(side * (baseX + shoulderWave + rearTuck), y, z);
      }
    }
    for (let iz = 0;iz < segZ; iz++) {
      for (let iy = 0;iy < segY; iy++) {
        const a = iz * (segY + 1) + iy;
        const b = a + 1;
        const c = a + (segY + 1);
        const d = c + 1;
        if (side === 1) {
          idx.push(a, c, b, b, c, d);
        } else {
          idx.push(a, b, c, b, d, c);
        }
      }
    }
    geo.setAttribute("position", new THREE16.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE16.Mesh(geo, mats.blackChrome);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  function createCurvedBumper(isRear, material) {
    const segX = 6;
    const segY = 4;
    const geo = new THREE16.BufferGeometry;
    const pos = [];
    const idx = [];
    const yBot = isRear ? 0.345 : 0.335;
    const yTop = isRear ? 0.695 : 0.665;
    const zEdge = isRear ? -1.86 : 1.88;
    const zTip = isRear ? -2.28 : 2.3;
    for (let iy = 0;iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE16.MathUtils.lerp(yBot, yTop, v);
      const lipOut = Math.sin(v * Math.PI) * 0.045;
      for (let ix = 0;ix <= segX; ix++) {
        const u = ix / segX;
        const xn = u * 2 - 1;
        const absX = Math.abs(xn);
        const wrap = Math.pow(absX, 3);
        const halfW = BODY_HW + 0.048;
        const x = xn * halfW;
        const dir = isRear ? -1 : 1;
        const z = THREE16.MathUtils.lerp(zTip, zEdge, wrap) + dir * lipOut * (1 - wrap * 0.6);
        pos.push(x, y, z);
      }
    }
    for (let iy = 0;iy < segY; iy++) {
      for (let ix = 0;ix < segX; ix++) {
        const a = iy * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        if (isRear) {
          idx.push(a, c, b, b, c, d);
        } else {
          idx.push(a, b, c, b, d, c);
        }
      }
    }
    geo.setAttribute("position", new THREE16.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE16.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  function createMainBody(mats) {
    const group = new THREE16.Group;
    const bevel = 0.068;
    const innerSpan = BODY_HW * 2 - bevel * 2;
    const frontShape = new THREE16.Shape;
    frontShape.moveTo(2.08, 0.48);
    frontShape.lineTo(FRONT_Z + ARCH_R, 0.44);
    frontShape.absarc(FRONT_Z, WHEEL_R, ARCH_R, 0, Math.PI, false);
    frontShape.lineTo(SPLIT_Z + bevel, SKIRT_Y + 0.04);
    frontShape.lineTo(SPLIT_Z + bevel, beltYAt(SPLIT_Z) - 0.02);
    frontShape.lineTo(HOOD_Z0, BELT_F - 0.01);
    frontShape.lineTo(2.04, 1.11);
    frontShape.quadraticCurveTo(2.19, 1.04, 2.21, 0.88);
    frontShape.lineTo(2.21, 0.62);
    frontShape.quadraticCurveTo(2.18, 0.5, 2.08, 0.48);
    const frontGeo = new THREE16.ExtrudeGeometry(frontShape, {
      depth: innerSpan,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 24
    });
    frontGeo.rotateY(-Math.PI / 2);
    frontGeo.translate(innerSpan / 2, 0, 0);
    sculptExtrudedBody(frontGeo);
    const frontBody = new THREE16.Mesh(frontGeo, mats.bodyWhite);
    frontBody.castShadow = true;
    frontBody.receiveShadow = true;
    group.add(frontBody);
    const creaseGeo = createRoundedBox(0.028, 0.056, 1.8, 0.018, 0.01);
    for (const side of [1, -1]) {
      const upperCrease = new THREE16.Mesh(creaseGeo, mats.bodyWhite);
      upperCrease.position.set(side * (BODY_HW + 0.004), 1.17, 0.14);
      upperCrease.rotation.x = 0.036;
      upperCrease.castShadow = true;
      upperCrease.receiveShadow = true;
      group.add(upperCrease);
    }
    const rearShape = new THREE16.Shape;
    rearShape.moveTo(SPLIT_Z - bevel, SKIRT_Y + 0.04);
    rearShape.lineTo(REAR_Z + ARCH_R, SKIRT_Y + 0.04);
    rearShape.absarc(REAR_Z, WHEEL_R, ARCH_R, 0, Math.PI, false);
    rearShape.lineTo(-2.06, 0.48);
    rearShape.quadraticCurveTo(-2.14, 0.56, -2.14, 0.78);
    rearShape.lineTo(-2.08, 1.24);
    rearShape.quadraticCurveTo(-2.05, 1.34, -1.94, 1.36);
    rearShape.lineTo(SPLIT_Z - bevel, beltYAt(SPLIT_Z) - 0.02);
    rearShape.closePath();
    const rearGeo = new THREE16.ExtrudeGeometry(rearShape, {
      depth: innerSpan - 0.02,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 24
    });
    rearGeo.rotateY(-Math.PI / 2);
    rearGeo.translate((innerSpan - 0.02) / 2, 0, 0);
    sculptExtrudedBody(rearGeo);
    const rearBody = new THREE16.Mesh(rearGeo, mats.blackChrome);
    rearBody.castShadow = true;
    rearBody.receiveShadow = true;
    group.add(rearBody);
    group.add(createCurvedRearHatchSkin(mats));
    group.add(createCurvedRearQuarterSkin(1, mats));
    group.add(createCurvedRearQuarterSkin(-1, mats));
    for (const side of [1, -1]) {
      const divider = new THREE16.Mesh(createRoundedBox(0.032, 0.79, 0.028, 0.008, 0.004), mats.chrome);
      divider.position.set(side * (sideHalfWAt(0.96, SPLIT_Z) + 0.028), 0.96, SPLIT_Z);
      group.add(divider);
    }
    const wellGeo = new THREE16.CylinderGeometry(ARCH_R + 0.012, ARCH_R + 0.012, 0.46, 28, 1, true, 0, Math.PI);
    wellGeo.rotateZ(Math.PI / 2);
    const wellBackGeo = new THREE16.CircleGeometry(ARCH_R + 0.014, 24, 0, Math.PI);
    const wellMat = mats.underbodyDark.clone();
    wellMat.side = THREE16.DoubleSide;
    for (const axleZ of [FRONT_Z, REAR_Z]) {
      for (const side of [1, -1]) {
        const liner = new THREE16.Mesh(wellGeo, wellMat);
        liner.position.set(side * 0.78, WHEEL_R, axleZ);
        group.add(liner);
        const wall = new THREE16.Mesh(wellBackGeo, mats.underbodyDark);
        wall.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
        wall.position.set(side * 0.56, WHEEL_R, axleZ);
        group.add(wall);
      }
    }
    const chassis = new THREE16.Mesh(createRoundedBox(1.56, 0.16, 3.96, 0.05, 0.012), mats.underbodyDark);
    chassis.position.set(0, 0.44, 0.02);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);
    const rearAxleTube = new THREE16.Mesh(new THREE16.CylinderGeometry(0.048, 0.048, 1.48, 16), mats.underbodyDark);
    rearAxleTube.rotation.z = Math.PI / 2;
    rearAxleTube.position.set(0, WHEEL_R - 0.02, REAR_Z);
    group.add(rearAxleTube);
    const frontAxleTube = rearAxleTube.clone();
    frontAxleTube.position.set(0, WHEEL_R - 0.02, FRONT_Z);
    group.add(frontAxleTube);
    const segX = 6;
    const segZ = 5;
    const hoodGeo = new THREE16.BufferGeometry;
    const hPos = [];
    const hUv = [];
    const hIdx = [];
    for (let iz = 0;iz <= segZ; iz++) {
      const v = iz / segZ;
      const z = THREE16.MathUtils.lerp(HOOD_Z0, HOOD_Z1, v);
      const halfW = THREE16.MathUtils.lerp(0.92, 0.8, Math.pow(v, 1.25));
      for (let ix = 0;ix <= segX; ix++) {
        const u = ix / segX;
        const x = THREE16.MathUtils.lerp(-halfW, halfW, u);
        hPos.push(x, hoodSurfaceY(x, z), z);
        hUv.push(u, v);
      }
    }
    for (let iz = 0;iz < segZ; iz++) {
      for (let ix = 0;ix < segX; ix++) {
        const a = iz * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        hIdx.push(a, c, b, b, c, d);
      }
    }
    hoodGeo.setAttribute("position", new THREE16.Float32BufferAttribute(hPos, 3));
    hoodGeo.setAttribute("uv", new THREE16.Float32BufferAttribute(hUv, 2));
    hoodGeo.setIndex(hIdx);
    hoodGeo.computeVertexNormals();
    const hoodMesh = new THREE16.Mesh(hoodGeo, mats.bodyWhite);
    hoodMesh.castShadow = true;
    hoodMesh.receiveShadow = true;
    group.add(hoodMesh);
    const cowl = new THREE16.Mesh(createRoundedBox(1.82, 0.08, 0.14, 0.025, 0.01), mats.trimBlack);
    cowl.position.set(0, BELT_F + 0.02, HOOD_Z0 - 0.03);
    group.add(cowl);
    const buildRoofSkin = (zStart, zEnd, material) => {
      const rSegX = 6;
      const rSegZ = 5;
      const rGeo = new THREE16.BufferGeometry;
      const rPos = [];
      const rIdx = [];
      for (let iz = 0;iz <= rSegZ; iz++) {
        const z = THREE16.MathUtils.lerp(zStart, zEnd, iz / rSegZ);
        const hw = roofHalfWAt(z);
        const ry = roofYAt(z);
        for (let ix = 0;ix <= rSegX; ix++) {
          const u = ix / rSegX;
          const x = THREE16.MathUtils.lerp(-hw, hw, u);
          const latCrown = -0.044 * Math.pow(Math.abs(x) / hw, 2);
          rPos.push(x, ry + 0.025 + latCrown, z);
        }
      }
      for (let iz = 0;iz < rSegZ; iz++) {
        for (let ix = 0;ix < rSegX; ix++) {
          const a = iz * (rSegX + 1) + ix;
          const b = a + 1;
          const c = a + (rSegX + 1);
          const d = c + 1;
          rIdx.push(a, c, b, b, c, d);
        }
      }
      rGeo.setAttribute("position", new THREE16.Float32BufferAttribute(rPos, 3));
      rGeo.setIndex(rIdx);
      rGeo.computeVertexNormals();
      const m = new THREE16.Mesh(rGeo, material);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };
    group.add(buildRoofSkin(SPLIT_Z, ROOF_Z_F + 0.04, mats.bodyWhite));
    const frontRoofHeader = new THREE16.Mesh(createRoundedBox(ROOF_HW_F * 1.98, 0.09, ROOF_Z_F + 0.04 - SPLIT_Z, 0.075, 0.028), mats.bodyWhite);
    frontRoofHeader.position.set(0, roofYAt((SPLIT_Z + ROOF_Z_F) / 2) - 0.028, (SPLIT_Z + ROOF_Z_F + 0.04) / 2);
    frontRoofHeader.rotation.x = 0.04;
    frontRoofHeader.castShadow = true;
    frontRoofHeader.receiveShadow = true;
    group.add(frontRoofHeader);
    group.add(buildRoofSkin(ROOF_Z_R - 0.04, SPLIT_Z, mats.blackChrome));
    const rearRoofHeader = new THREE16.Mesh(createRoundedBox((ROOF_HW_F + ROOF_HW_R) / 2 * 2.02, 0.092, SPLIT_Z - (ROOF_Z_R - 0.04), 0.075, 0.03), mats.blackChrome);
    rearRoofHeader.position.set(0, roofYAt((SPLIT_Z + ROOF_Z_R) / 2) - 0.028, (SPLIT_Z + ROOF_Z_R - 0.04) / 2);
    rearRoofHeader.rotation.x = -0.055;
    rearRoofHeader.castShadow = true;
    rearRoofHeader.receiveShadow = true;
    group.add(rearRoofHeader);
    const roofSeam = new THREE16.Mesh(createRoundedBox(roofHalfWAt(SPLIT_Z) * 2.02, 0.022, 0.026, 0.006, 0.003), mats.chrome);
    roofSeam.position.set(0, roofYAt(SPLIT_Z) + 0.015, SPLIT_Z);
    group.add(roofSeam);
    const spoiler = new THREE16.Mesh(createRoundedBox(ROOF_HW_R * 2.02, 0.064, 0.34, 0.032, 0.022), mats.blackChrome);
    spoiler.position.set(0, ROOF_Y_R - 0.008, ROOF_Z_R - 0.14);
    spoiler.rotation.x = -0.11;
    spoiler.castShadow = true;
    spoiler.receiveShadow = true;
    group.add(spoiler);
    const chmsl = new THREE16.Mesh(createRoundedBox(0.5, 0.026, 0.044, 0.006, 0.003), mats.taillightLed);
    chmsl.position.set(0, ROOF_Y_R - 0.038, ROOF_Z_R - 0.285);
    group.add(chmsl);
    const hatchLip = new THREE16.Mesh(createRoundedBox(1.78, 0.088, 0.18, 0.032, 0.02), mats.blackChrome);
    hatchLip.position.set(0, BELT_R - 0.01, -2.08);
    hatchLip.castShadow = true;
    group.add(hatchLip);
    const floorCabin = new THREE16.Mesh(new THREE16.BoxGeometry(1.6, 0.28, 2.74), mats.interiorDark);
    floorCabin.position.set(0, 1.21, -0.46);
    group.add(floorCabin);
    const dash = new THREE16.Mesh(createRoundedBox(1.52, 0.26, 0.42, 0.04, 0.015), mats.interiorDark);
    dash.position.set(0, 1.38, 0.68);
    group.add(dash);
    for (const sx of [-0.4, 0.4]) {
      for (const sz of [0.1, -0.76]) {
        const seatBack = new THREE16.Mesh(createRoundedBox(0.46, 0.52, 0.15, 0.04, 0.01), mats.interiorDark);
        seatBack.position.set(sx, 1.47, sz);
        seatBack.rotation.x = -0.14;
        group.add(seatBack);
        const headrest = new THREE16.Mesh(createRoundedBox(0.25, 0.17, 0.11, 0.04, 0.01), mats.interiorDark);
        headrest.position.set(sx, 1.77, sz - 0.05);
        group.add(headrest);
      }
    }
    const steering = new THREE16.Mesh(new THREE16.TorusGeometry(0.145, 0.019, 10, 24), mats.interiorDark);
    steering.position.set(-0.4, 1.5, 0.48);
    steering.rotation.x = -0.36;
    group.add(steering);
    return group;
  }
  function createGreenhouse(mats) {
    const group = new THREE16.Group;
    const beltFrontZ = 1.06;
    const beltFrontY = BELT_F;
    const beltRearZ = -2.1;
    const beltRearY = BELT_R;
    const frontBeltW = 0.9;
    const rearBeltW = 0.875;
    const frontRoofW = ROOF_HW_F - 0.015;
    const rearRoofW = ROOF_HW_R - 0.015;
    const wsGlass = createQuadGeometry([-frontBeltW + 0.05, beltFrontY + 0.01, beltFrontZ], [frontBeltW - 0.05, beltFrontY + 0.01, beltFrontZ], [frontRoofW - 0.05, ROOF_Y_F - 0.025, ROOF_Z_F + 0.03], [-frontRoofW + 0.05, ROOF_Y_F - 0.025, ROOF_Z_F + 0.03]);
    group.add(new THREE16.Mesh(wsGlass, mats.windowGlass));
    const wsBottom = new THREE16.Mesh(createRoundedBox(1.68, 0.036, 0.048, 0.01, 0.005), mats.trimBlack);
    wsBottom.position.set(0, beltFrontY + 0.012, beltFrontZ + 0.01);
    group.add(wsBottom);
    const wsTop = new THREE16.Mesh(createRoundedBox(1.44, 0.034, 0.046, 0.01, 0.005), mats.trimBlack);
    wsTop.position.set(0, ROOF_Y_F - 0.026, ROOF_Z_F + 0.032);
    group.add(wsTop);
    for (const wx of [-0.36, 0.24]) {
      const wiperArm = new THREE16.Mesh(createRoundedBox(0.48, 0.018, 0.024, 0.004, 0.002), mats.trimBlack);
      wiperArm.position.set(wx, beltFrontY + 0.026, beltFrontZ + 0.026);
      wiperArm.rotation.z = 0.05;
      wiperArm.rotation.y = wx < 0 ? 0.06 : -0.04;
      group.add(wiperArm);
    }
    const rgGlass = createQuadGeometry([rearBeltW - 0.12, beltRearY, beltRearZ], [-rearBeltW + 0.12, beltRearY, beltRearZ], [-rearRoofW + 0.09, ROOF_Y_R - 0.03, ROOF_Z_R], [rearRoofW - 0.09, ROOF_Y_R - 0.03, ROOF_Z_R]);
    group.add(new THREE16.Mesh(rgGlass, mats.windowGlass));
    const rgTopTrim = new THREE16.Mesh(createRoundedBox(1.3, 0.042, 0.054, 0.01, 0.005), mats.trimBlack);
    rgTopTrim.position.set(0, ROOF_Y_R - 0.02, ROOF_Z_R - 0.01);
    group.add(rgTopTrim);
    const rgBotTrim = new THREE16.Mesh(createRoundedBox(1.56, 0.038, 0.05, 0.01, 0.005), mats.trimBlack);
    rgBotTrim.position.set(0, beltRearY + 0.012, beltRearZ - 0.012);
    group.add(rgBotTrim);
    const rearWiper = new THREE16.Mesh(createRoundedBox(0.4, 0.02, 0.026, 0.005, 0.002), mats.trimBlack);
    rearWiper.position.set(0.14, beltRearY + 0.085, beltRearZ + 0.02);
    rearWiper.rotation.x = -0.38;
    rearWiper.rotation.z = 0.08;
    group.add(rearWiper);
    for (const side of [1, -1]) {
      group.add(createStrut([side * (frontBeltW - 0.015), beltFrontY - 0.01, beltFrontZ - 0.02], [side * (frontRoofW - 0.015), ROOF_Y_F - 0.02, ROOF_Z_F + 0.02], 0.115, 0.13, mats.bodyWhite));
      group.add(createStrut([side * (rearBeltW - 0.045), beltRearY - 0.02, beltRearZ + 0.14], [side * (rearRoofW - 0.04), ROOF_Y_R - 0.02, ROOF_Z_R + 0.1], 0.185, 0.25, mats.blackChrome));
      const sideGlassGeo = side === 1 ? createQuadGeometry([side * (frontBeltW - 0.012), beltFrontY + 0.01, beltFrontZ - 0.08], [side * (rearBeltW - 0.032), beltRearY + 0.01, beltRearZ + 0.24], [side * (rearRoofW - 0.035), ROOF_Y_R - 0.028, ROOF_Z_R + 0.18], [side * (frontRoofW - 0.022), ROOF_Y_F - 0.028, ROOF_Z_F - 0.02]) : createQuadGeometry([side * (rearBeltW - 0.032), beltRearY + 0.01, beltRearZ + 0.24], [side * (frontBeltW - 0.012), beltFrontY + 0.01, beltFrontZ - 0.08], [side * (frontRoofW - 0.022), ROOF_Y_F - 0.028, ROOF_Z_F - 0.02], [side * (rearRoofW - 0.035), ROOF_Y_R - 0.028, ROOF_Z_R + 0.18]);
      group.add(new THREE16.Mesh(sideGlassGeo, mats.windowGlass));
      group.add(createStrut([side * (frontBeltW - 0.012), beltYAt(0.04), 0.04], [side * (roofHalfWAt(0) - 0.012), roofYAt(0) - 0.02, -0.02], 0.046, 0.12, mats.glossBlack, false));
      group.add(createStrut([side * (rearBeltW - 0.008), beltYAt(SPLIT_Z) - 0.01, SPLIT_Z], [side * (roofHalfWAt(SPLIT_Z - 0.06) - 0.01), roofYAt(SPLIT_Z - 0.06) - 0.02, SPLIT_Z - 0.06], 0.072, 0.125, mats.blackChrome, true));
      group.add(createStrut([side * (rearBeltW + 0.016), beltYAt(SPLIT_Z) - 0.01, SPLIT_Z + 0.06], [side * (roofHalfWAt(SPLIT_Z - 0.06) + 0.014), roofYAt(SPLIT_Z - 0.06) - 0.02, SPLIT_Z], 0.02, 0.02, mats.chrome, false));
      const bLen = Math.hypot(beltFrontZ - 0.02 - (beltRearZ + 0.14), beltRearY - beltFrontY);
      const beltStrip = new THREE16.Mesh(createRoundedBox(0.044, 0.036, bLen, 0.008, 0.004), mats.trimBlack);
      beltStrip.position.set(side * ((frontBeltW + rearBeltW) / 2 - 0.004), (beltFrontY + beltRearY) / 2 + 0.002, (beltFrontZ - 0.02 + beltRearZ + 0.14) / 2);
      beltStrip.rotation.x = Math.atan2(beltRearY - beltFrontY, beltFrontZ - 0.02 - (beltRearZ + 0.14));
      beltStrip.rotation.y = side * -0.01;
      group.add(beltStrip);
      const uLen = Math.hypot(ROOF_Z_F - ROOF_Z_R, ROOF_Y_F - ROOF_Y_R);
      const upperStrip = new THREE16.Mesh(createRoundedBox(0.048, 0.036, uLen - 0.04, 0.008, 0.004), mats.trimBlack);
      upperStrip.position.set(side * ((frontRoofW + rearRoofW) / 2), (ROOF_Y_F + ROOF_Y_R) / 2 - 0.018, (ROOF_Z_F + ROOF_Z_R) / 2);
      upperStrip.rotation.x = -Math.atan2(ROOF_Y_F - ROOF_Y_R, ROOF_Z_F - ROOF_Z_R);
      upperStrip.rotation.y = side * 0.028;
      group.add(upperStrip);
    }
    return group;
  }
  function createBumpersAndTrim(mats) {
    const group = new THREE16.Group;
    group.add(createCurvedBumper(false, mats.trimBlack));
    const frontSkid = new THREE16.Mesh(createRoundedBox(1.18, 0.105, 0.24, 0.035, 0.016), mats.glossBlack);
    frontSkid.position.set(0, 0.365, 2.2);
    frontSkid.castShadow = true;
    group.add(frontSkid);
    const intakeBack = new THREE16.Mesh(createRoundedBox(1.04, 0.145, 0.06, 0.026, 0.008), mats.underbodyDark);
    intakeBack.position.set(0, 0.505, 2.275);
    group.add(intakeBack);
    for (const sy of [0.465, 0.508, 0.55]) {
      const slat = new THREE16.Mesh(createRoundedBox(0.98, 0.014, 0.028, 0.004, 0.002), mats.trimBlack);
      slat.position.set(0, sy, 2.304);
      group.add(slat);
    }
    for (const side of [1, -1]) {
      const fogPocket = new THREE16.Mesh(createRoundedBox(0.24, 0.12, 0.06, 0.028, 0.008), mats.underbodyDark);
      fogPocket.position.set(side * 0.72, 0.535, 2.238);
      fogPocket.rotation.y = side * -0.24;
      group.add(fogPocket);
      const fogLens = new THREE16.Mesh(new THREE16.CylinderGeometry(0.036, 0.036, 0.026, 20), mats.headlightDrl);
      fogLens.rotation.x = Math.PI / 2;
      fogLens.rotation.z = side * 0.24;
      fogLens.position.set(side * 0.73, 0.535, 2.256);
      group.add(fogLens);
    }
    group.add(createCurvedBumper(true, mats.blackChrome));
    const rearCore = new THREE16.Mesh(createRoundedBox(BODY_HW * 1.94, 0.3, 0.34, 0.09, 0.036), mats.blackChrome);
    rearCore.position.set(0, 0.515, -2.07);
    rearCore.castShadow = true;
    rearCore.receiveShadow = true;
    group.add(rearCore);
    const rearSkid = new THREE16.Mesh(createRoundedBox(1.26, 0.095, 0.22, 0.032, 0.016), mats.blackChrome);
    rearSkid.position.set(0, 0.375, -2.2);
    rearSkid.castShadow = true;
    group.add(rearSkid);
    for (const side of [1, -1]) {
      const refl = new THREE16.Mesh(createRoundedBox(0.24, 0.042, 0.028, 0.01, 0.003), mats.taillightLed);
      refl.position.set(side * 0.7, 0.555, -2.248);
      refl.rotation.y = side * 0.16;
      group.add(refl);
    }
    const tipGeo = new THREE16.CylinderGeometry(0.05, 0.054, 0.2, 20, 1, true);
    tipGeo.rotateX(Math.PI / 2);
    const tipInnerGeo = new THREE16.CircleGeometry(0.048, 16);
    const tipMat = mats.chrome.clone();
    tipMat.side = THREE16.DoubleSide;
    for (const side of [1, -1]) {
      const tip = new THREE16.Mesh(tipGeo, tipMat);
      tip.position.set(side * 0.56, 0.355, -2.18);
      group.add(tip);
      const inner = new THREE16.Mesh(tipInnerGeo, mats.underbodyDark);
      inner.rotation.y = Math.PI;
      inner.position.set(side * 0.56, 0.355, -2.272);
      group.add(inner);
    }
    const archShape = new THREE16.Shape;
    const rIn = ARCH_R - 0.016;
    const rOut = ARCH_R + 0.088;
    archShape.absarc(0, 0, rOut, -0.15, Math.PI + 0.15, false);
    archShape.absarc(0, 0, rIn, Math.PI + 0.15, -0.15, true);
    archShape.closePath();
    const archGeo = new THREE16.ExtrudeGeometry(archShape, {
      depth: 0.115,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 3,
      curveSegments: 28
    });
    archGeo.rotateY(-Math.PI / 2);
    archGeo.translate(0.0575, 0, 0);
    archGeo.computeVertexNormals();
    for (const axleZ of [FRONT_Z, REAR_Z]) {
      for (const side of [1, -1]) {
        const flare = new THREE16.Mesh(archGeo, mats.trimBlack);
        flare.position.set(side * (BODY_HW + 0.016), WHEEL_R, axleZ);
        flare.castShadow = true;
        flare.receiveShadow = true;
        group.add(flare);
      }
    }
    const skirtLen = FRONT_Z - REAR_Z - ARCH_R * 2 + 0.18;
    const skirtMidZ = (FRONT_Z + REAR_Z) / 2;
    const skirtGeo = createRoundedBox(0.145, 0.165, skirtLen, 0.036, 0.022);
    const doorCladGeo = createRoundedBox(0.048, 0.135, skirtLen - 0.04, 0.02, 0.01);
    for (const side of [1, -1]) {
      const skirt = new THREE16.Mesh(skirtGeo, mats.trimBlack);
      skirt.position.set(side * (BODY_HW - 0.004), SKIRT_Y + 0.04, skirtMidZ);
      skirt.castShadow = true;
      skirt.receiveShadow = true;
      group.add(skirt);
      const lowerClad = new THREE16.Mesh(doorCladGeo, mats.trimBlack);
      lowerClad.position.set(side * (BODY_HW + 0.014), SKIRT_Y + 0.165, skirtMidZ);
      lowerClad.castShadow = true;
      lowerClad.receiveShadow = true;
      group.add(lowerClad);
    }
    for (const side of [1, -1]) {
      const mirror = new THREE16.Group;
      mirror.position.set(side * 0.92, 1.32, 0.84);
      const sail = new THREE16.Mesh(createRoundedBox(0.06, 0.145, 0.195, 0.022, 0.008), mats.trimBlack);
      sail.position.set(side * -0.01, 0.025, 0.04);
      mirror.add(sail);
      const stalk = new THREE16.Mesh(createRoundedBox(0.17, 0.05, 0.078, 0.015, 0.008), mats.trimBlack);
      stalk.position.set(side * 0.088, -0.005, 0);
      stalk.rotation.z = side * 0.16;
      mirror.add(stalk);
      const housing = new THREE16.Mesh(createRoundedBox(0.225, 0.16, 0.132, 0.048, 0.024), mats.trimBlack);
      housing.position.set(side * 0.192, 0.032, -0.026);
      housing.rotation.y = side * -0.18;
      housing.castShadow = true;
      mirror.add(housing);
      const glass = new THREE16.Mesh(createRoundedBox(0.188, 0.122, 0.012, 0.03, 0.003), mats.mirrorGlass);
      glass.position.set(side * 0.192, 0.032, -0.092);
      glass.rotation.y = side * -0.18;
      mirror.add(glass);
      const signal = new THREE16.Mesh(createRoundedBox(0.138, 0.016, 0.016, 0.004, 0.002), mats.amberMarker);
      signal.position.set(side * 0.202, 0.022, 0.042);
      signal.rotation.y = side * -0.18;
      mirror.add(signal);
      group.add(mirror);
    }
    for (const side of [1, -1]) {
      for (const hz of [0.24, -0.58]) {
        const cup = new THREE16.Mesh(createRoundedBox(0.018, 0.07, 0.17, 0.02, 0.004), mats.trimBlack);
        cup.position.set(side * (BODY_HW + 0.004), 1.13, hz);
        group.add(cup);
        const bar = new THREE16.Mesh(createRoundedBox(0.038, 0.032, 0.185, 0.012, 0.006), mats.glossBlack);
        bar.position.set(side * (BODY_HW + 0.026), 1.13, hz);
        bar.castShadow = true;
        group.add(bar);
      }
    }
    for (const side of [1, -1]) {
      const zR0 = -1.68;
      const zR1 = 0.26;
      const rLen = Math.hypot(zR1 - zR0, roofYAt(zR1) - roofYAt(zR0));
      const rail = new THREE16.Mesh(createRoundedBox(0.048, 0.04, rLen, 0.014, 0.007), mats.trimBlack);
      rail.position.set(side * ((roofHalfWAt(zR0) + roofHalfWAt(zR1)) / 2 - 0.105), (roofYAt(zR0) + roofYAt(zR1)) / 2 + 0.056, (zR0 + zR1) / 2);
      rail.rotation.x = -Math.atan2(roofYAt(zR1) - roofYAt(zR0), zR1 - zR0);
      rail.rotation.y = side * 0.028;
      rail.castShadow = true;
      group.add(rail);
      for (const mz of [0.18, -0.76, -1.62]) {
        const foot = new THREE16.Mesh(createRoundedBox(0.06, 0.052, 0.12, 0.012, 0.006), mats.trimBlack);
        foot.position.set(side * (roofHalfWAt(mz) - 0.105), roofYAt(mz) + 0.028, mz);
        group.add(foot);
      }
    }
    const finShape = new THREE16.Shape;
    finShape.moveTo(-0.1, 0);
    finShape.lineTo(0.09, 0);
    finShape.quadraticCurveTo(0.04, 0.07, -0.05, 0.095);
    finShape.lineTo(-0.1, 0.02);
    finShape.closePath();
    const finGeo = new THREE16.ExtrudeGeometry(finShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2
    });
    finGeo.rotateY(-Math.PI / 2);
    finGeo.translate(0.018, 0, 0);
    const fin = new THREE16.Mesh(finGeo, mats.glossBlack);
    fin.position.set(0, roofYAt(-1.6) + 0.022, -1.6);
    fin.castShadow = true;
    group.add(fin);
    return group;
  }
  function createFrontFascia(mats) {
    const group = new THREE16.Group;
    const grilleGroup = new THREE16.Group;
    grilleGroup.position.set(0, 0.9, 2.25);
    const outerFrame = new THREE16.Mesh(createRoundedBox(1.06, 0.36, 0.088, 0.065, 0.022), mats.glossBlack);
    grilleGroup.add(outerFrame);
    const meshBacking = new THREE16.Mesh(createRoundedBox(0.95, 0.285, 0.04, 0.045, 0.005), mats.grilleMesh);
    meshBacking.position.z = 0.026;
    grilleGroup.add(meshBacking);
    for (const by of [0.072, 0, -0.072]) {
      const bar = new THREE16.Mesh(createRoundedBox(0.91, 0.028, 0.034, 0.008, 0.004), mats.trimBlack);
      bar.position.set(0, by, 0.048);
      grilleGroup.add(bar);
    }
    const chromeTopBar = new THREE16.Mesh(createRoundedBox(0.95, 0.024, 0.03, 0.006, 0.004), mats.chrome);
    chromeTopBar.position.set(0, 0.142, 0.046);
    grilleGroup.add(chromeTopBar);
    const badgeOuter = new THREE16.Mesh(createRoundedBox(0.15, 0.076, 0.026, 0.036, 0.005), mats.chrome);
    badgeOuter.position.set(0, 0, 0.058);
    grilleGroup.add(badgeOuter);
    const badgeInner = new THREE16.Mesh(createRoundedBox(0.122, 0.052, 0.018, 0.024, 0.003), mats.glossBlack);
    badgeInner.position.set(0, 0, 0.066);
    grilleGroup.add(badgeInner);
    group.add(grilleGroup);
    const plateHolder = new THREE16.Mesh(createRoundedBox(0.34, 0.17, 0.032, 0.01, 0.005), mats.trimBlack);
    plateHolder.position.set(0, 0.6, 2.295);
    group.add(plateHolder);
    const frontPlate = new THREE16.Mesh(new THREE16.PlaneGeometry(0.305, 0.15), mats.plateFace);
    frontPlate.position.set(0, 0.6, 2.316);
    group.add(frontPlate);
    for (const side of [1, -1]) {
      const hl = new THREE16.Group;
      hl.position.set(side * 0.72, 0.96, 2.168);
      hl.rotation.y = side * 0.3;
      hl.rotation.z = side * 0.04;
      hl.add(new THREE16.Mesh(createRoundedBox(0.42, 0.19, 0.12, 0.05, 0.014), mats.headlightHousing));
      for (const px of [-0.078, 0.056]) {
        const bezel = new THREE16.Mesh(new THREE16.CylinderGeometry(0.055, 0.064, 0.048, 24), mats.chrome);
        bezel.rotation.x = Math.PI / 2;
        bezel.position.set(side * px, -0.005, 0.04);
        hl.add(bezel);
        const projectorCore = new THREE16.Mesh(new THREE16.SphereGeometry(0.036, 18, 14), mats.headlightDrl);
        projectorCore.scale.set(1, 1, 0.65);
        projectorCore.position.set(side * px, -0.005, 0.058);
        hl.add(projectorCore);
      }
      const drlTop = new THREE16.Mesh(createRoundedBox(0.36, 0.022, 0.024, 0.006, 0.003), mats.headlightDrl);
      drlTop.position.set(0, 0.068, 0.054);
      hl.add(drlTop);
      const drlLower = new THREE16.Mesh(createRoundedBox(0.27, 0.017, 0.02, 0.005, 0.002), mats.headlightDrl);
      drlLower.position.set(side * -0.03, -0.068, 0.052);
      hl.add(drlLower);
      const amber = new THREE16.Mesh(createRoundedBox(0.044, 0.115, 0.024, 0.01, 0.003), mats.amberMarker);
      amber.position.set(side * 0.17, 0, 0.048);
      hl.add(amber);
      const clearLens = new THREE16.Mesh(createRoundedBox(0.425, 0.195, 0.048, 0.05, 0.014), mats.headlightClearLens);
      clearLens.position.z = 0.064;
      clearLens.renderOrder = 3;
      hl.add(clearLens);
      group.add(hl);
    }
    return group;
  }
  function createRearFascia(mats) {
    const group = new THREE16.Group;
    const garnish = new THREE16.Mesh(createRoundedBox(1.06, 0.066, 0.044, 0.02, 0.01), mats.chrome);
    garnish.position.set(0, 1.13, -2.252);
    group.add(garnish);
    const garnishCenter = new THREE16.Mesh(createRoundedBox(0.9, 0.03, 0.024, 0.008, 0.003), mats.glossBlack);
    garnishCenter.position.set(0, 1.13, -2.27);
    group.add(garnishCenter);
    const recess = new THREE16.Mesh(createRoundedBox(0.54, 0.225, 0.04, 0.024, 0.008), mats.glossBlack);
    recess.position.set(0, 0.925, -2.268);
    group.add(recess);
    const plateRim = new THREE16.Mesh(createRoundedBox(0.355, 0.19, 0.02, 0.012, 0.003), mats.chrome);
    plateRim.position.set(0, 0.925, -2.286);
    group.add(plateRim);
    const rearPlate = new THREE16.Mesh(new THREE16.PlaneGeometry(0.33, 0.165), mats.plateFace);
    rearPlate.rotation.y = Math.PI;
    rearPlate.position.set(0, 0.925, -2.299);
    group.add(rearPlate);
    for (const side of [1, -1]) {
      const tl = new THREE16.Group;
      tl.position.set(side * 0.74, 1.145, -2.162);
      tl.rotation.y = side * -0.34;
      const chromeBezel = new THREE16.Mesh(createRoundedBox(0.43, 0.215, 0.115, 0.046, 0.012), mats.chrome);
      chromeBezel.position.z = 0.006;
      tl.add(chromeBezel);
      tl.add(new THREE16.Mesh(createRoundedBox(0.4, 0.19, 0.138, 0.042, 0.012), mats.underbodyDark));
      const lens = new THREE16.Mesh(createRoundedBox(0.41, 0.2, 0.064, 0.044, 0.014), mats.taillightLens);
      lens.position.z = -0.056;
      lens.renderOrder = 2;
      tl.add(lens);
      for (const ly of [0.056, -0.054]) {
        const ledBar = new THREE16.Mesh(createRoundedBox(0.335, 0.028, 0.024, 0.008, 0.003), mats.taillightLed);
        ledBar.position.set(0, ly, -0.074);
        tl.add(ledBar);
      }
      const vLed = new THREE16.Mesh(createRoundedBox(0.03, 0.14, 0.105, 0.008, 0.003), mats.taillightLed);
      vLed.position.set(side * 0.178, 0, -0.024);
      tl.add(vLed);
      const rev = new THREE16.Mesh(createRoundedBox(0.17, 0.04, 0.022, 0.006, 0.003), mats.reverseLight);
      rev.position.set(side * -0.052, 0, -0.076);
      tl.add(rev);
      group.add(tl);
    }
    return group;
  }
  function createEmergencyLightbar(mats) {
    const bar = new THREE16.Group;
    const zBar = 0.06;
    bar.position.set(0, roofYAt(zBar) + 0.088, zBar);
    for (const side of [1, -1]) {
      const pad = new THREE16.Mesh(createRoundedBox(0.105, 0.028, 0.18, 0.014, 0.005), mats.trimBlack);
      pad.position.set(side * 0.5, -0.08, 0);
      bar.add(pad);
      const stanchion = new THREE16.Mesh(createRoundedBox(0.056, 0.092, 0.135, 0.01, 0.005), mats.lightbarBase);
      stanchion.position.set(side * 0.5, -0.042, 0);
      stanchion.castShadow = true;
      bar.add(stanchion);
    }
    const chassis = new THREE16.Mesh(createRoundedBox(1.3, 0.03, 0.265, 0.05, 0.008), mats.lightbarBase);
    chassis.castShadow = true;
    bar.add(chassis);
    const topSpine = new THREE16.Mesh(createRoundedBox(1.28, 0.02, 0.255, 0.048, 0.006), mats.lightbarBase);
    topSpine.position.y = 0.092;
    topSpine.castShadow = true;
    bar.add(topSpine);
    const centerBlock = new THREE16.Mesh(createRoundedBox(0.2, 0.082, 0.262, 0.02, 0.006), mats.lightbarBase);
    centerBlock.position.y = 0.046;
    bar.add(centerBlock);
    for (const dir of [1, -1]) {
      for (const tx of [-0.048, 0.048]) {
        const tdPod = new THREE16.Mesh(createRoundedBox(0.058, 0.038, 0.022, 0.006, 0.002), mats.lightbarClearLed);
        tdPod.position.set(tx, 0.048, dir * 0.13);
        bar.add(tdPod);
      }
    }
    const sides = [
      { side: -1, lensMat: mats.lightbarBlueLens, ledMat: mats.lightbarBlueLed },
      { side: 1, lensMat: mats.lightbarRedLens, ledMat: mats.lightbarRedLed }
    ];
    for (const { side, lensMat, ledMat } of sides) {
      const cx = side * 0.355;
      const reflector = new THREE16.Mesh(createRoundedBox(0.46, 0.05, 0.085, 0.01, 0.004), mats.chrome);
      reflector.position.set(cx, 0.046, 0);
      bar.add(reflector);
      for (const faceDir of [1, -1]) {
        for (const offset of [-0.155, -0.052, 0.052, 0.155]) {
          const diode = new THREE16.Mesh(createRoundedBox(0.074, 0.034, 0.018, 0.005, 0.002), ledMat);
          diode.position.set(cx + offset, 0.048, faceDir * 0.055);
          bar.add(diode);
        }
      }
      const dome = new THREE16.Mesh(createRoundedBox(0.515, 0.08, 0.252, 0.032, 0.01), lensMat);
      dome.position.set(cx, 0.046, 0);
      dome.renderOrder = 4;
      bar.add(dome);
      const endCap = new THREE16.Mesh(createRoundedBox(0.056, 0.092, 0.262, 0.025, 0.008), mats.lightbarBase);
      endCap.position.set(side * 0.632, 0.046, 0);
      endCap.castShadow = true;
      bar.add(endCap);
      const alley = new THREE16.Mesh(createRoundedBox(0.016, 0.034, 0.078, 0.005, 0.002), mats.lightbarClearLed);
      alley.position.set(side * 0.662, 0.046, 0);
      bar.add(alley);
    }
    return bar;
  }
  function createDecalsAndSeams(mats) {
    const group = new THREE16.Group;
    const makeDoorMp = (side) => {
      const segU = 6;
      const segV = 4;
      const w = 0.86;
      const h = 0.43;
      const cz = 0.49;
      const cy = 0.9;
      const geo = new THREE16.BufferGeometry;
      const pos = [];
      const uv = [];
      const idx = [];
      for (let iv = 0;iv <= segV; iv++) {
        const v = iv / segV;
        const y = cy + (v - 0.5) * h;
        for (let iu = 0;iu <= segU; iu++) {
          const u = iu / segU;
          const z = side === 1 ? cz + (0.5 - u) * w : cz + (u - 0.5) * w;
          const x = side * (sideHalfWAt(y, z) + 0.012);
          pos.push(x, y, z);
          uv.push(u, v);
        }
      }
      for (let iv = 0;iv < segV; iv++) {
        for (let iu = 0;iu < segU; iu++) {
          const a = iv * (segU + 1) + iu;
          const b = a + 1;
          const c = a + (segU + 1);
          const d = c + 1;
          idx.push(a, b, c, b, d, c);
        }
      }
      geo.setAttribute("position", new THREE16.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE16.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const mesh = new THREE16.Mesh(geo, mats.mpDoorDecal);
      mesh.renderOrder = 1;
      return mesh;
    };
    group.add(makeDoorMp(1));
    group.add(makeDoorMp(-1));
    const hDecalW = 1.04;
    const hDecalL = 0.52;
    const hCenterZ = 1.6;
    const hSegX = 6;
    const hSegZ = 4;
    const hoodDecalGeo = new THREE16.BufferGeometry;
    const hdPos = [];
    const hdUv = [];
    const hdIdx = [];
    for (let iz = 0;iz <= hSegZ; iz++) {
      const v = iz / hSegZ;
      const z = THREE16.MathUtils.lerp(hCenterZ + hDecalL / 2, hCenterZ - hDecalL / 2, v);
      for (let ix = 0;ix <= hSegX; ix++) {
        const u = ix / hSegX;
        const x = THREE16.MathUtils.lerp(-hDecalW / 2, hDecalW / 2, u);
        hdPos.push(x, hoodSurfaceY(x, z) + 0.008, z);
        hdUv.push(u, v);
      }
    }
    for (let iz = 0;iz < hSegZ; iz++) {
      for (let ix = 0;ix < hSegX; ix++) {
        const a = iz * (hSegX + 1) + ix;
        const b = a + 1;
        const c = a + (hSegX + 1);
        const d = c + 1;
        hdIdx.push(a, b, c, b, d, c);
      }
    }
    hoodDecalGeo.setAttribute("position", new THREE16.Float32BufferAttribute(hdPos, 3));
    hoodDecalGeo.setAttribute("uv", new THREE16.Float32BufferAttribute(hdUv, 2));
    hoodDecalGeo.setIndex(hdIdx);
    hoodDecalGeo.computeVertexNormals();
    const hoodMp = new THREE16.Mesh(hoodDecalGeo, mats.mpHoodDecal);
    hoodMp.renderOrder = 1;
    group.add(hoodMp);
    const vSeamGeo = new THREE16.PlaneGeometry(0.01, 0.68);
    for (const side of [1, -1]) {
      for (const sz of [1.02, 0.04]) {
        const seam = new THREE16.Mesh(vSeamGeo, mats.panelSeam);
        seam.position.set(side * (sideHalfWAt(0.92, sz) + 0.008), 0.92, sz);
        seam.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
        group.add(seam);
      }
    }
    return group;
  }
  function buildMilitaryPoliceSUV(mats) {
    const suv = new THREE16.Group;
    suv.name = "MilitaryPoliceSUV";
    suv.add(createMainBody(mats));
    suv.add(createGreenhouse(mats));
    suv.add(createBumpersAndTrim(mats));
    suv.add(createFrontFascia(mats));
    suv.add(createRearFascia(mats));
    suv.add(createEmergencyLightbar(mats));
    suv.add(createDecalsAndSeams(mats));
    const wheelCoords = [
      [TRACK_X, FRONT_Z, 1],
      [-TRACK_X, FRONT_Z, -1],
      [TRACK_X, REAR_Z, 1],
      [-TRACK_X, REAR_Z, -1]
    ];
    for (const [wx, wz, side] of wheelCoords) {
      const w = createWheelAssembly(side, mats);
      w.position.set(wx, WHEEL_R, wz);
      suv.add(w);
    }
    return suv;
  }

  // derived-src/suv/suvMaterials.ts
  var THREE17 = __toESM(require_three());
  function createSuvMaterials(textures) {
    const bodyWhite = new THREE17.MeshPhysicalMaterial({
      color: 16054009,
      metalness: 0.08,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.055,
      envMapIntensity: 0.85
    });
    const blackChrome = new THREE17.MeshPhysicalMaterial({
      color: 3423306,
      metalness: 0.94,
      roughness: 0.13,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.45
    });
    const trimBlack = new THREE17.MeshStandardMaterial({
      color: 1843238,
      metalness: 0.06,
      roughness: 0.72,
      envMapIntensity: 0.65
    });
    const glossBlack = new THREE17.MeshPhysicalMaterial({
      color: 1185308,
      metalness: 0.16,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.15
    });
    const underbodyDark = new THREE17.MeshStandardMaterial({
      color: 1119257,
      metalness: 0.12,
      roughness: 0.9,
      envMapIntensity: 0.35
    });
    const interiorDark = new THREE17.MeshStandardMaterial({
      color: 1711653,
      metalness: 0,
      roughness: 0.88,
      envMapIntensity: 0.25
    });
    const windowGlass = new THREE17.MeshPhysicalMaterial({
      color: 725530,
      metalness: 0.12,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.45,
      transparent: true,
      opacity: 0.88
    });
    const mirrorGlass = new THREE17.MeshPhysicalMaterial({
      color: 13687010,
      metalness: 0.98,
      roughness: 0.05,
      clearcoat: 1,
      envMapIntensity: 1.2
    });
    const chrome = new THREE17.MeshStandardMaterial({
      color: 14870510,
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.15
    });
    const rimAlloy = new THREE17.MeshStandardMaterial({
      color: 13357787,
      metalness: 0.88,
      roughness: 0.22,
      envMapIntensity: 1.05
    });
    const rimDarkBarrel = new THREE17.MeshStandardMaterial({
      color: 2896443,
      metalness: 0.78,
      roughness: 0.4,
      envMapIntensity: 0.85
    });
    const brakeDisc = new THREE17.MeshStandardMaterial({
      color: 8094090,
      metalness: 0.84,
      roughness: 0.42,
      envMapIntensity: 0.8
    });
    const brakeCaliper = new THREE17.MeshStandardMaterial({
      color: 2435634,
      metalness: 0.42,
      roughness: 0.52,
      envMapIntensity: 0.6
    });
    const tireRubber = new THREE17.MeshStandardMaterial({
      color: 16777215,
      map: textures.tireTreadColor,
      bumpMap: textures.tireTreadBump,
      bumpScale: 0.018,
      roughnessMap: textures.tireTreadRoughness,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.45
    });
    const grilleMesh = new THREE17.MeshStandardMaterial({
      color: 16777215,
      map: textures.grilleMeshColor,
      bumpMap: textures.grilleMeshBump,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.22,
      envMapIntensity: 0.65
    });
    const headlightHousing = new THREE17.MeshStandardMaterial({
      color: 1448480,
      metalness: 0.55,
      roughness: 0.34,
      envMapIntensity: 0.85
    });
    const headlightClearLens = new THREE17.MeshPhysicalMaterial({
      color: 16054527,
      metalness: 0,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      envMapIntensity: 1.5
    });
    const headlightDrl = new THREE17.MeshStandardMaterial({
      color: 16317439,
      emissive: 15134975,
      emissiveIntensity: 0.9,
      roughness: 0.16,
      metalness: 0.05
    });
    const amberMarker = new THREE17.MeshStandardMaterial({
      color: 16093718,
      emissive: 14249480,
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.05
    });
    const taillightLens = new THREE17.MeshPhysicalMaterial({
      color: 12719650,
      metalness: 0.04,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.025,
      transparent: true,
      opacity: 0.86,
      envMapIntensity: 1.35
    });
    const taillightLed = new THREE17.MeshStandardMaterial({
      color: 16722742,
      emissive: 15078946,
      emissiveIntensity: 1.25,
      roughness: 0.15
    });
    const reverseLight = new THREE17.MeshStandardMaterial({
      color: 15462388,
      emissive: 14410734,
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.2
    });
    const lightbarBase = new THREE17.MeshStandardMaterial({
      color: 1448223,
      metalness: 0.42,
      roughness: 0.46,
      envMapIntensity: 0.75
    });
    const lightbarBlueLens = new THREE17.MeshPhysicalMaterial({
      color: 1005288,
      emissive: 670125,
      emissiveIntensity: 0.34,
      metalness: 0.04,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      envMapIntensity: 1.35
    });
    const lightbarRedLens = new THREE17.MeshPhysicalMaterial({
      color: 14228004,
      emissive: 10554645,
      emissiveIntensity: 0.34,
      metalness: 0.04,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      envMapIntensity: 1.35
    });
    const lightbarBlueLed = new THREE17.MeshStandardMaterial({
      color: 6071551,
      emissive: 1996031,
      emissiveIntensity: 1.35,
      roughness: 0.15
    });
    const lightbarRedLed = new THREE17.MeshStandardMaterial({
      color: 16734810,
      emissive: 16063516,
      emissiveIntensity: 1.35,
      roughness: 0.15
    });
    const lightbarClearLed = new THREE17.MeshStandardMaterial({
      color: 16317439,
      emissive: 14674687,
      emissiveIntensity: 0.7,
      roughness: 0.12
    });
    const mpDoorDecal = new THREE17.MeshBasicMaterial({
      color: 0,
      map: textures.mpDoorDecal,
      transparent: true,
      alphaTest: 0.05,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    });
    const mpHoodDecal = new THREE17.MeshBasicMaterial({
      color: 0,
      map: textures.mpHoodDecal,
      transparent: true,
      alphaTest: 0.05,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    });
    const panelSeam = new THREE17.MeshStandardMaterial({
      color: 8094606,
      roughness: 0.75,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const plateFace = new THREE17.MeshStandardMaterial({
      map: textures.plateTexture,
      roughness: 0.38,
      metalness: 0.12,
      envMapIntensity: 0.65
    });
    const contactShadow = new THREE17.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.92
    });
    const all = [
      bodyWhite,
      blackChrome,
      trimBlack,
      glossBlack,
      underbodyDark,
      interiorDark,
      windowGlass,
      mirrorGlass,
      chrome,
      rimAlloy,
      rimDarkBarrel,
      brakeDisc,
      brakeCaliper,
      tireRubber,
      grilleMesh,
      headlightHousing,
      headlightClearLens,
      headlightDrl,
      amberMarker,
      taillightLens,
      taillightLed,
      reverseLight,
      lightbarBase,
      lightbarBlueLens,
      lightbarRedLens,
      lightbarBlueLed,
      lightbarRedLed,
      lightbarClearLed,
      mpDoorDecal,
      mpHoodDecal,
      panelSeam,
      plateFace,
      contactShadow
    ];
    return {
      bodyWhite,
      blackChrome,
      trimBlack,
      glossBlack,
      underbodyDark,
      interiorDark,
      windowGlass,
      mirrorGlass,
      chrome,
      rimAlloy,
      rimDarkBarrel,
      brakeDisc,
      brakeCaliper,
      tireRubber,
      grilleMesh,
      headlightHousing,
      headlightClearLens,
      headlightDrl,
      amberMarker,
      taillightLens,
      taillightLed,
      reverseLight,
      lightbarBase,
      lightbarBlueLens,
      lightbarRedLens,
      lightbarBlueLed,
      lightbarRedLed,
      lightbarClearLed,
      mpDoorDecal,
      mpHoodDecal,
      panelSeam,
      plateFace,
      contactShadow,
      dispose: () => {
        for (const m of all)
          m.dispose();
      }
    };
  }

  // derived-src/suv/textures.ts
  var THREE18 = __toESM(require_three());
  function finalizeColorTexture(canvas, maxAnisotropy) {
    const tex = new THREE18.CanvasTexture(canvas);
    tex.colorSpace = THREE18.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE18.LinearMipmapLinearFilter;
    tex.magFilter = THREE18.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }
  function finalizeDataTexture(canvas, maxAnisotropy) {
    const tex = new THREE18.CanvasTexture(canvas);
    tex.colorSpace = THREE18.NoColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE18.LinearMipmapLinearFilter;
    tex.magFilter = THREE18.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }
  function createBoldMpCanvas(width, height, fontPx, scaleX, letterGap) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.fillStyle = "#0d1015";
    ctx.translate(width / 2, height / 2);
    ctx.scale(scaleX, 1);
    const h = fontPx;
    const halfH = h / 2;
    const stroke = h * 0.205;
    const mW = h * 0.94;
    const pW = h * 0.72;
    const gap = h * letterGap;
    const totalW = mW + gap + pW;
    const startX = -totalW / 2;
    const mx0 = startX;
    const mx1 = startX + mW;
    const myTop = -halfH;
    const myBot = halfH;
    const midX = (mx0 + mx1) / 2;
    const vInnerBot = myBot - h * 0.08;
    const vInnerTop = myTop + h * 0.42;
    ctx.beginPath();
    ctx.moveTo(mx0, myBot);
    ctx.lineTo(mx0, myTop);
    ctx.lineTo(mx0 + stroke * 1.15, myTop);
    ctx.lineTo(midX, vInnerTop);
    ctx.lineTo(mx1 - stroke * 1.15, myTop);
    ctx.lineTo(mx1, myTop);
    ctx.lineTo(mx1, myBot);
    ctx.lineTo(mx1 - stroke * 0.92, myBot);
    ctx.lineTo(mx1 - stroke * 0.92, myTop + h * 0.34);
    ctx.lineTo(midX + stroke * 0.28, vInnerBot);
    ctx.lineTo(midX - stroke * 0.28, vInnerBot);
    ctx.lineTo(mx0 + stroke * 0.92, myTop + h * 0.34);
    ctx.lineTo(mx0 + stroke * 0.92, myBot);
    ctx.closePath();
    ctx.fill();
    const px0 = mx1 + gap;
    const bowlTop = myTop;
    const bowlBot = myTop + h * 0.56;
    const bowlH = bowlBot - bowlTop;
    const bowlR = bowlH / 2;
    const bowlCenterY = (bowlTop + bowlBot) / 2;
    const flatEnd = px0 + pW - bowlR;
    ctx.beginPath();
    ctx.moveTo(px0, myBot);
    ctx.lineTo(px0, bowlTop);
    ctx.lineTo(flatEnd, bowlTop);
    ctx.arc(flatEnd, bowlCenterY, bowlR, -Math.PI / 2, Math.PI / 2, false);
    ctx.lineTo(px0 + stroke * 0.95, bowlBot);
    ctx.lineTo(px0 + stroke * 0.95, myBot);
    ctx.closePath();
    const innerTop = bowlTop + stroke * 0.78;
    const innerBot = bowlBot - stroke * 0.78;
    const innerR = Math.max(2, (innerBot - innerTop) / 2);
    const innerLeft = px0 + stroke * 0.95;
    ctx.moveTo(innerLeft, innerTop);
    ctx.lineTo(flatEnd - stroke * 0.1, innerTop);
    ctx.arc(flatEnd - stroke * 0.1, bowlCenterY, innerR, -Math.PI / 2, Math.PI / 2, false);
    ctx.lineTo(innerLeft, innerBot);
    ctx.closePath();
    ctx.fill("evenodd");
    ctx.restore();
    return canvas;
  }
  function createTireTreadCanvases() {
    const w = 512;
    const h = 1024;
    const colorC = document.createElement("canvas");
    colorC.width = w;
    colorC.height = h;
    const cc = colorC.getContext("2d");
    const bumpC = document.createElement("canvas");
    bumpC.width = w;
    bumpC.height = h;
    const bc = bumpC.getContext("2d");
    const roughC = document.createElement("canvas");
    roughC.width = w;
    roughC.height = h;
    const rc = roughC.getContext("2d");
    cc.fillStyle = "#181a1f";
    cc.fillRect(0, 0, w, h);
    bc.fillStyle = "#282828";
    bc.fillRect(0, 0, w, h);
    rc.fillStyle = "#e0e0e0";
    rc.fillRect(0, 0, w, h);
    for (const band of [
      [0.05, 0.21],
      [0.79, 0.95]
    ]) {
      const x0 = band[0] * w;
      const x1 = band[1] * w;
      bc.fillStyle = "#5a5a5a";
      bc.fillRect(x0, 0, x1 - x0, h);
      cc.fillStyle = "#1e2127";
      cc.fillRect(x0 + 8, 0, 5, h);
      cc.fillRect(x1 - 13, 0, 5, h);
      bc.fillStyle = "#a0a0a0";
      bc.fillRect(x0 + 8, 0, 5, h);
      bc.fillRect(x1 - 13, 0, 5, h);
    }
    const treadLeft = Math.floor(w * 0.22);
    const treadRight = Math.floor(w * 0.78);
    const treadW = treadRight - treadLeft;
    bc.fillStyle = "#d8d8d8";
    bc.fillRect(treadLeft, 0, treadW, h);
    rc.fillStyle = "#c8c8c8";
    rc.fillRect(treadLeft, 0, treadW, h);
    const grooveOffsets = [0.22, 0.42, 0.58, 0.78];
    for (const g of grooveOffsets) {
      const gx = treadLeft + g * treadW;
      cc.fillStyle = "#090a0c";
      cc.fillRect(gx - 7, 0, 14, h);
      bc.fillStyle = "#101010";
      bc.fillRect(gx - 8, 0, 16, h);
      rc.fillStyle = "#f2f2f2";
      rc.fillRect(gx - 8, 0, 16, h);
    }
    const pitches = 36;
    const stepY = h / pitches;
    for (let i = 0;i < pitches; i++) {
      const y = i * stepY;
      const alt = i % 2 === 0 ? 0 : stepY * 0.45;
      const drawGrooveLine = (x1, y1, x2, y2, lw) => {
        cc.strokeStyle = "#090a0c";
        cc.lineWidth = lw;
        cc.beginPath();
        cc.moveTo(x1, y1);
        cc.lineTo(x2, y2);
        cc.stroke();
        bc.strokeStyle = "#141414";
        bc.lineWidth = lw + 1;
        bc.beginPath();
        bc.moveTo(x1, y1);
        bc.lineTo(x2, y2);
        bc.stroke();
        rc.strokeStyle = "#f0f0f0";
        rc.lineWidth = lw + 1;
        rc.beginPath();
        rc.moveTo(x1, y1);
        rc.lineTo(x2, y2);
        rc.stroke();
      };
      drawGrooveLine(treadLeft - 6, y, treadLeft + treadW * 0.22, y + 6, 5.5);
      drawGrooveLine(treadRight + 6, y + alt * 0.5, treadRight - treadW * 0.22, y + alt * 0.5 + 6, 5.5);
      drawGrooveLine(treadLeft + treadW * 0.22, y + 6, treadLeft + treadW * 0.42, y + 12, 4.5);
      drawGrooveLine(treadRight - treadW * 0.22, y + 6, treadRight - treadW * 0.42, y + 12, 4.5);
      drawGrooveLine(treadLeft + treadW * 0.43, y + stepY * 0.5, treadLeft + treadW * 0.57, y + stepY * 0.5 - 5, 3);
    }
    return { color: colorC, bump: bumpC, rough: roughC };
  }
  function createGrilleCanvases() {
    const size = 256;
    const colorC = document.createElement("canvas");
    colorC.width = size;
    colorC.height = size;
    const cc = colorC.getContext("2d");
    const bumpC = document.createElement("canvas");
    bumpC.width = size;
    bumpC.height = size;
    const bc = bumpC.getContext("2d");
    cc.fillStyle = "#090b0f";
    cc.fillRect(0, 0, size, size);
    bc.fillStyle = "#0d0d0d";
    bc.fillRect(0, 0, size, size);
    const cellW = 32;
    const cellH = 22;
    const drawHex = (ctx, cx, cy, rx, ry) => {
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy);
      ctx.lineTo(cx - rx * 0.52, cy - ry);
      ctx.lineTo(cx + rx * 0.52, cy - ry);
      ctx.lineTo(cx + rx, cy);
      ctx.lineTo(cx + rx * 0.52, cy + ry);
      ctx.lineTo(cx - rx * 0.52, cy + ry);
      ctx.closePath();
      ctx.stroke();
    };
    cc.strokeStyle = "#242933";
    cc.lineWidth = 4.2;
    bc.strokeStyle = "#e0e0e0";
    bc.lineWidth = 4.5;
    for (let row = -1;row <= Math.ceil(size / cellH) + 1; row++) {
      for (let col = -1;col <= Math.ceil(size / cellW) + 1; col++) {
        const cx = col * cellW + (row % 2 === 0 ? 0 : cellW / 2);
        const cy = row * cellH;
        drawHex(cc, cx, cy, cellW * 0.46, cellH * 0.44);
        drawHex(bc, cx, cy, cellW * 0.46, cellH * 0.44);
      }
    }
    return { color: colorC, bump: bumpC };
  }
  function createLicensePlateCanvas() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f2f4f7";
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "#181c22";
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 228);
    ctx.fillStyle = "#151920";
    ctx.fillRect(28, 28, 456, 38);
    ctx.fillStyle = "#f2f4f7";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MILITARY POLICE", 256, 48);
    ctx.fillStyle = "#11151b";
    ctx.font = "bold 116px sans-serif";
    ctx.fillText("MP 412", 256, 152);
    return c;
  }
  function createContactShadowCanvas2() {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    const mainGrad = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.08, size * 0.5, size * 0.5, size * 0.49);
    mainGrad.addColorStop(0, "rgba(18, 23, 31, 0.42)");
    mainGrad.addColorStop(0.45, "rgba(18, 23, 31, 0.28)");
    mainGrad.addColorStop(0.75, "rgba(18, 23, 31, 0.10)");
    mainGrad.addColorStop(1, "rgba(18, 23, 31, 0.0)");
    ctx.save();
    ctx.translate(size * 0.5, size * 0.5);
    ctx.scale(0.62, 1);
    ctx.translate(-size * 0.5, -size * 0.5);
    ctx.fillStyle = mainGrad;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
    const tires = [
      [0.34, 0.275],
      [0.66, 0.275],
      [0.34, 0.725],
      [0.66, 0.725]
    ];
    for (const [tx, ty] of tires) {
      const cx = tx * size;
      const cy = ty * size;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
      g.addColorStop(0, "rgba(10, 14, 20, 0.62)");
      g.addColorStop(0.55, "rgba(10, 14, 20, 0.28)");
      g.addColorStop(1, "rgba(10, 14, 20, 0.0)");
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.65, 1.08);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return canvas;
  }
  function createSuvTextures(maxAnisotropy) {
    const doorCanvas = createBoldMpCanvas(1024, 512, 340, 1, 0.14);
    const hoodCanvas = createBoldMpCanvas(1024, 512, 360, 1.06, 0.16);
    const tireCanvases = createTireTreadCanvases();
    const grilleCanvases = createGrilleCanvases();
    const plateCanvas = createLicensePlateCanvas();
    const shadowCanvas = createContactShadowCanvas2();
    const mpDoorDecal = finalizeColorTexture(doorCanvas, maxAnisotropy);
    const mpHoodDecal = finalizeColorTexture(hoodCanvas, maxAnisotropy);
    const tireTreadColor = finalizeColorTexture(tireCanvases.color, maxAnisotropy);
    const tireTreadBump = finalizeDataTexture(tireCanvases.bump, maxAnisotropy);
    const tireTreadRoughness = finalizeDataTexture(tireCanvases.rough, maxAnisotropy);
    for (const t of [tireTreadColor, tireTreadBump, tireTreadRoughness]) {
      t.wrapS = THREE18.ClampToEdgeWrapping;
      t.wrapT = THREE18.RepeatWrapping;
    }
    const grilleMeshColor = finalizeColorTexture(grilleCanvases.color, maxAnisotropy);
    const grilleMeshBump = finalizeDataTexture(grilleCanvases.bump, maxAnisotropy);
    for (const t of [grilleMeshColor, grilleMeshBump]) {
      t.wrapS = THREE18.RepeatWrapping;
      t.wrapT = THREE18.RepeatWrapping;
      t.repeat.set(3.2, 1.4);
    }
    const plateTexture = finalizeColorTexture(plateCanvas, maxAnisotropy);
    const contactShadow = finalizeColorTexture(shadowCanvas, maxAnisotropy);
    const all = [
      mpDoorDecal,
      mpHoodDecal,
      tireTreadColor,
      tireTreadBump,
      tireTreadRoughness,
      grilleMeshColor,
      grilleMeshBump,
      plateTexture,
      contactShadow
    ];
    return {
      mpDoorDecal,
      mpHoodDecal,
      tireTreadColor,
      tireTreadBump,
      tireTreadRoughness,
      grilleMeshColor,
      grilleMeshBump,
      plateTexture,
      contactShadow,
      dispose: () => {
        for (const tex of all)
          tex.dispose();
      }
    };
  }

  // entry-derived.ts
  window.PZAssetsDerived = { buildPersonnelCharacter, unarmedTex: createProceduralTextures, createSoldier, createMP6Rifle, SoldierAnimationController, soldierTex: createProceduralTextures2, buildSquad, createSergeantTextures, createMilitaryPoliceOfficer, buildJeep, buildDriver, buildGunnerAndTurret, jeepTex: createProceduralTextures4, buildMilitaryPoliceSUV, createSuvMaterials, createSuvTextures };
})();
