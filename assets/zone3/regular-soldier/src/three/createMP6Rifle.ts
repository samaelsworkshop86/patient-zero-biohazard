import * as THREE from 'three';

export interface MP6RifleRig {
  root: THREE.Group;
  /** Local position inside rifle.root where the right hand grips the pistol grip. */
  rightGripLocal: THREE.Vector3;
  /** Local position inside rifle.root where the left hand holds the handguard. */
  leftGripLocal: THREE.Vector3;
  /** Local position of the buttstock rear pad (for shoulder pocket alignment). */
  stockPadLocal: THREE.Vector3;
  /** Local position of the muzzle tip. */
  muzzleTipLocal: THREE.Vector3;
  /** Set muzzle flash intensity (0 = off, 1 = peak shot flash). */
  setMuzzleFlash: (intensity: number, shotSeed: number) => void;
  dispose: () => void;
}

/**
 * Procedurally constructs a black MP6 assault rifle oriented along:
 *   +Z = barrel / muzzle forward
 *   +Y = top rail / sights up
 *   -Z = stock rear
 * Origin (0, 0, 0) sits right at the receiver / right-hand pistol grip junction.
 * Total length ≈ 0.87m, scaled realistically to a 1.82m tall soldier.
 */
export function createMP6Rifle(muzzleStarMap: THREE.CanvasTexture): MP6RifleRig {
  const root = new THREE.Group();
  root.name = 'MP6_AssaultRifle';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Distinct black/gunmetal finishes so bevels catch studio specular highlights
  const matReceiver = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e2125,
      roughness: 0.36,
      metalness: 0.68,
    })
  );
  const matBarrel = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x171a1e,
      roughness: 0.24,
      metalness: 0.88,
    })
  );
  const matPolymer = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16181b,
      roughness: 0.72,
      metalness: 0.12,
    })
  );
  const matRubber = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101113,
      roughness: 0.92,
      metalness: 0.04,
    })
  );
  const matAccentMetal = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x353b42,
      roughness: 0.3,
      metalness: 0.85,
    })
  );

  const addMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    parent: THREE.Object3D = root,
    castShadow = true
  ): THREE.Mesh => {
    trackGeo(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // --- 1. Upper & Lower Receiver ---
  const upperShape = new THREE.Shape();
  upperShape.moveTo(-0.02, 0.0);
  upperShape.lineTo(0.02, 0.0);
  upperShape.lineTo(0.022, 0.042);
  upperShape.lineTo(0.014, 0.056);
  upperShape.lineTo(-0.014, 0.056);
  upperShape.lineTo(-0.022, 0.042);
  upperShape.closePath();

  const upperGeo = new THREE.ExtrudeGeometry(upperShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  upperGeo.translate(0, -0.012, -0.095);
  addMesh(upperGeo, matReceiver);

  // Lower receiver housing
  const lowerGeo = new THREE.BoxGeometry(0.036, 0.038, 0.175);
  const lower = addMesh(lowerGeo, matReceiver);
  lower.position.set(0, -0.024, -0.012);

  // Angled magazine well flared lip
  const magWellGeo = new THREE.BoxGeometry(0.034, 0.05, 0.068);
  const magWell = addMesh(magWellGeo, matReceiver);
  magWell.position.set(0, -0.038, 0.072);
  magWell.rotation.x = 0.08;

  // Ejection port dust cover & brass deflector (right side = -X in rifle forward +Z frame)
  const port = addMesh(new THREE.BoxGeometry(0.006, 0.018, 0.066), matAccentMetal);
  port.position.set(-0.021, 0.024, 0.025);

  const deflector = addMesh(new THREE.BoxGeometry(0.01, 0.016, 0.018), matReceiver);
  deflector.position.set(-0.023, 0.022, -0.018);

  // Charging handle rear T-tab
  const chStem = addMesh(new THREE.BoxGeometry(0.014, 0.008, 0.032), matAccentMetal);
  chStem.position.set(0, 0.041, -0.105);
  const chTab = addMesh(new THREE.BoxGeometry(0.044, 0.01, 0.012), matAccentMetal);
  chTab.position.set(0, 0.041, -0.118);

  // Fire selector lever & bolt catch details
  const selector = addMesh(new THREE.BoxGeometry(0.044, 0.008, 0.018), matAccentMetal);
  selector.position.set(0, -0.018, -0.056);
  selector.rotation.x = -0.35;

  // --- 2. Top Picatinny Rail & Sights ---
  const topRail = addMesh(new THREE.BoxGeometry(0.024, 0.008, 0.365), matBarrel);
  topRail.position.set(0, 0.051, 0.07);

  // Rail cross-slots (subtle machined silhouette notches)
  const railSlotGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.004, 0.007));
  for (let i = 0; i < 18; i++) {
    const notch = new THREE.Mesh(railSlotGeo, matAccentMetal);
    notch.position.set(0, 0.056, -0.095 + i * 0.0195);
    notch.castShadow = false;
    root.add(notch);
  }

  // Rear tactical aperture sight
  const rearBase = addMesh(new THREE.BoxGeometry(0.028, 0.026, 0.04), matBarrel);
  rearBase.position.set(0, 0.068, -0.062);
  const rearHoodL = addMesh(new THREE.BoxGeometry(0.005, 0.024, 0.022), matBarrel);
  rearHoodL.position.set(0.01, 0.088, -0.062);
  const rearHoodR = addMesh(new THREE.BoxGeometry(0.005, 0.024, 0.022), matBarrel);
  rearHoodR.position.set(-0.01, 0.088, -0.062);
  const rearHoodTop = addMesh(new THREE.BoxGeometry(0.025, 0.005, 0.022), matBarrel);
  rearHoodTop.position.set(0, 0.098, -0.062);

  // Compact tactical red-dot optic housing mounted mid-rail
  const opticBase = addMesh(new THREE.BoxGeometry(0.026, 0.014, 0.052), matReceiver);
  opticBase.position.set(0, 0.063, 0.028);
  const opticTube = addMesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.056, 16),
    matBarrel
  );
  opticTube.rotation.x = Math.PI / 2;
  opticTube.position.set(0, 0.08, 0.028);
  const opticLensMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x223848,
      roughness: 0.1,
      metalness: 0.9,
      emissive: 0x102230,
      emissiveIntensity: 0.4,
    })
  );
  const lensGeo = trackGeo(new THREE.CircleGeometry(0.0125, 16));
  const frontLens = new THREE.Mesh(lensGeo, opticLensMat);
  frontLens.position.set(0, 0.08, 0.0565);
  root.add(frontLens);
  const rearLens = new THREE.Mesh(lensGeo, opticLensMat);
  rearLens.rotation.y = Math.PI;
  rearLens.position.set(0, 0.08, -0.0005);
  root.add(rearLens);

  // --- 3. Handguard / Ventilated Foregrip ---
  const hgShape = new THREE.Shape();
  hgShape.moveTo(-0.015, -0.026);
  hgShape.lineTo(0.015, -0.026);
  hgShape.lineTo(0.026, -0.014);
  hgShape.lineTo(0.026, 0.018);
  hgShape.lineTo(0.017, 0.032);
  hgShape.lineTo(-0.017, 0.032);
  hgShape.lineTo(-0.026, 0.018);
  hgShape.lineTo(-0.026, -0.014);
  hgShape.closePath();

  const hgGeo = new THREE.ExtrudeGeometry(hgShape, {
    depth: 0.215,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  hgGeo.translate(0, 0.012, 0.125);
  addMesh(hgGeo, matPolymer);

  // Handguard bottom & side Picatinny accessory rails
  const botRail = addMesh(new THREE.BoxGeometry(0.02, 0.009, 0.195), matBarrel);
  botRail.position.set(0, -0.02, 0.232);
  const sideRailL = addMesh(new THREE.BoxGeometry(0.008, 0.016, 0.17), matBarrel);
  sideRailL.position.set(0.03, 0.012, 0.235);
  const sideRailR = addMesh(new THREE.BoxGeometry(0.008, 0.016, 0.17), matBarrel);
  sideRailR.position.set(-0.03, 0.012, 0.235);

  // Ventilation slots along handguard sides
  const ventGeo = trackGeo(new THREE.BoxGeometry(0.056, 0.006, 0.016));
  for (let i = 0; i < 6; i++) {
    const vent = new THREE.Mesh(ventGeo, matRubber);
    vent.position.set(0, 0.029, 0.155 + i * 0.03);
    vent.castShadow = false;
    root.add(vent);
  }

  // Subtle angled tactical foregrip stub for crisp silhouette
  const stubShape = new THREE.Shape();
  stubShape.moveTo(0, 0);
  stubShape.lineTo(0.046, 0);
  stubShape.lineTo(0.026, -0.048);
  stubShape.lineTo(-0.004, -0.044);
  stubShape.closePath();
  const stubGeo = new THREE.ExtrudeGeometry(stubShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  stubGeo.rotateY(Math.PI / 2);
  stubGeo.translate(-0.012, -0.022, 0.25);
  addMesh(stubGeo, matRubber);

  // --- 4. Long Barrel, Gas Block, Front Sight Tower & Muzzle Brake ---
  const barrel = addMesh(
    new THREE.CylinderGeometry(0.0095, 0.0115, 0.26, 16),
    matBarrel
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.018, 0.415);

  // Gas tube peeking just above barrel inside/past handguard
  const gasTube = addMesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.25, 10),
    matAccentMetal
  );
  gasTube.rotation.x = Math.PI / 2;
  gasTube.position.set(0, 0.038, 0.27);

  // Front gas block collar + classic triangular A-frame sight tower
  const gasBlock = addMesh(new THREE.BoxGeometry(0.022, 0.046, 0.032), matBarrel);
  gasBlock.position.set(0, 0.026, 0.372);

  const fsShape = new THREE.Shape();
  fsShape.moveTo(-0.016, 0);
  fsShape.lineTo(0.018, 0);
  fsShape.lineTo(0.007, 0.056);
  fsShape.lineTo(-0.006, 0.056);
  fsShape.closePath();
  const fsGeo = new THREE.ExtrudeGeometry(fsShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 1,
  });
  fsGeo.rotateY(Math.PI / 2);
  fsGeo.translate(-0.007, 0.04, 0.372);
  addMesh(fsGeo, matBarrel);

  // Protective front sight ring/ears
  const fsEarL = addMesh(new THREE.BoxGeometry(0.003, 0.018, 0.016), matBarrel);
  fsEarL.position.set(0.0085, 0.098, 0.372);
  const fsEarR = addMesh(new THREE.BoxGeometry(0.003, 0.018, 0.016), matBarrel);
  fsEarR.position.set(-0.0085, 0.098, 0.372);
  const fsPost = addMesh(new THREE.CylinderGeometry(0.0015, 0.002, 0.014, 8), matAccentMetal);
  fsPost.position.set(0, 0.097, 0.372);

  // Slotted tactical muzzle brake / flash hider
  const muzzleBase = addMesh(
    new THREE.CylinderGeometry(0.0135, 0.0125, 0.056, 12),
    matBarrel
  );
  muzzleBase.rotation.x = Math.PI / 2;
  muzzleBase.position.set(0, 0.018, 0.562);

  const muzzleRing = addMesh(
    new THREE.TorusGeometry(0.013, 0.0028, 8, 16),
    matAccentMetal
  );
  muzzleRing.position.set(0, 0.018, 0.588);

  // Barrel bore cap (dark hollow illusion)
  const bore = addMesh(
    new THREE.CircleGeometry(0.0065, 12),
    trackMat(new THREE.MeshBasicMaterial({ color: 0x050506 })),
    root,
    false
  );
  bore.position.set(0, 0.018, 0.591);

  // --- 5. Iconic Curved Magazine (Banana Mag) ---
  const magShape = new THREE.Shape();
  magShape.moveTo(0.0, 0.0);
  magShape.lineTo(0.056, 0.0);
  magShape.quadraticCurveTo(0.068, -0.095, 0.096, -0.175);
  magShape.lineTo(0.044, -0.188);
  magShape.quadraticCurveTo(0.016, -0.098, 0.0, 0.0);
  const magGeo = new THREE.ExtrudeGeometry(magShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  // Rotate so curve sweeps forward toward +Z and downward toward -Y
  magGeo.rotateY(-Math.PI / 2);
  magGeo.translate(0.012, -0.048, 0.046);
  addMesh(magGeo, matPolymer);

  // Magazine baseplate
  const magPlate = addMesh(new THREE.BoxGeometry(0.028, 0.01, 0.058), matRubber);
  magPlate.position.set(0, -0.23, 0.115);
  magPlate.rotation.x = -0.26;

  // --- 6. Pistol Grip & Trigger Guard ---
  const gripShape = new THREE.Shape();
  gripShape.moveTo(-0.018, 0.0);
  gripShape.lineTo(0.022, 0.0);
  gripShape.lineTo(0.006, -0.105);
  gripShape.lineTo(-0.036, -0.102);
  gripShape.closePath();
  const gripGeo = new THREE.ExtrudeGeometry(gripShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  gripGeo.rotateY(-Math.PI / 2);
  gripGeo.translate(0.012, -0.036, -0.032);
  addMesh(gripGeo, matRubber);

  // Trigger guard loop + curved trigger
  const guardBot = addMesh(new THREE.BoxGeometry(0.01, 0.005, 0.05), matReceiver);
  guardBot.position.set(0, -0.072, 0.012);
  const guardFront = addMesh(new THREE.BoxGeometry(0.01, 0.034, 0.006), matReceiver);
  guardFront.position.set(0, -0.057, 0.035);
  const trigger = addMesh(new THREE.BoxGeometry(0.005, 0.024, 0.006), matAccentMetal);
  trigger.position.set(0, -0.054, 0.002);
  trigger.rotation.x = 0.25;

  // --- 7. Buffer Tube & Collapsible Tactical Stock ---
  const bufferTube = addMesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.175, 16),
    matBarrel
  );
  bufferTube.rotation.x = Math.PI / 2;
  bufferTube.position.set(0, 0.016, -0.185);

  const stockShape = new THREE.Shape();
  stockShape.moveTo(0.0, 0.036);
  stockShape.lineTo(0.145, 0.036);
  stockShape.lineTo(0.15, -0.088);
  stockShape.lineTo(0.105, -0.088);
  stockShape.lineTo(0.01, -0.018);
  stockShape.lineTo(0.0, 0.0);
  stockShape.closePath();

  const stockGeo = new THREE.ExtrudeGeometry(stockShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  // Extruded in +X (rearward) -> rotateY(+PI/2) puts +X onto -Z
  stockGeo.rotateY(Math.PI / 2);
  stockGeo.translate(-0.014, 0.0, -0.148);
  addMesh(stockGeo, matPolymer);

  // Stock cheek riser
  const cheek = addMesh(new THREE.BoxGeometry(0.036, 0.012, 0.115), matRubber);
  cheek.position.set(0, 0.038, -0.232);

  // Rubberized buttstock recoil pad
  const pad = addMesh(new THREE.BoxGeometry(0.038, 0.132, 0.018), matRubber);
  pad.position.set(0, -0.026, -0.304);

  // Sling swivels (front and rear metallic loops)
  const rearSwivel = addMesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 12), matAccentMetal);
  rearSwivel.rotation.y = Math.PI / 2;
  rearSwivel.position.set(0.018, -0.048, -0.268);

  const frontSwivel = addMesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 12), matAccentMetal);
  frontSwivel.rotation.y = Math.PI / 2;
  frontSwivel.position.set(0.02, -0.002, 0.365);

  // --- 8. Muzzle Flash Rig (bright orange/yellow cone + star + dynamic PointLight) ---
  const muzzleFlashGroup = new THREE.Group();
  muzzleFlashGroup.name = 'MP6_MuzzleFlash';
  muzzleFlashGroup.position.set(0, 0.018, 0.598);
  muzzleFlashGroup.visible = false;
  root.add(muzzleFlashGroup);

  const outerConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff7b14,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const innerConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe45c,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const coreConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfffbe0,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  const starMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: muzzleStarMap,
      color: 0xffcc55,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );

  // Forward-pointing blast cones (+Z)
  const outerConeGeo = trackGeo(new THREE.ConeGeometry(0.088, 0.34, 12, 1, true));
  outerConeGeo.rotateX(Math.PI / 2);
  outerConeGeo.translate(0, 0, 0.16);
  const outerCone = new THREE.Mesh(outerConeGeo, outerConeMat);
  muzzleFlashGroup.add(outerCone);

  const innerConeGeo = trackGeo(new THREE.ConeGeometry(0.052, 0.22, 10, 1, true));
  innerConeGeo.rotateX(Math.PI / 2);
  innerConeGeo.translate(0, 0, 0.1);
  const innerCone = new THREE.Mesh(innerConeGeo, innerConeMat);
  muzzleFlashGroup.add(innerCone);

  const coreConeGeo = trackGeo(new THREE.ConeGeometry(0.028, 0.12, 8));
  coreConeGeo.rotateX(Math.PI / 2);
  coreConeGeo.translate(0, 0, 0.055);
  const coreCone = new THREE.Mesh(coreConeGeo, coreConeMat);
  muzzleFlashGroup.add(coreCone);

  // Perpendicular radial star planes for vivid 3D flash from every orbit angle
  const frontStarGeo = trackGeo(new THREE.PlaneGeometry(0.29, 0.29));
  const frontStar = new THREE.Mesh(frontStarGeo, starMat);
  frontStar.position.set(0, 0, 0.015);
  muzzleFlashGroup.add(frontStar);

  const sideStarGeo = trackGeo(new THREE.PlaneGeometry(0.32, 0.18));
  const sideStarA = new THREE.Mesh(sideStarGeo, starMat);
  sideStarA.rotation.y = Math.PI / 2;
  sideStarA.position.set(0, 0, 0.1);
  muzzleFlashGroup.add(sideStarA);

  const sideStarB = new THREE.Mesh(sideStarGeo, starMat);
  sideStarB.rotation.z = Math.PI / 2;
  sideStarB.rotation.y = Math.PI / 2;
  sideStarB.position.set(0, 0, 0.1);
  muzzleFlashGroup.add(sideStarB);

  const flashLight = new THREE.PointLight(0xffa438, 0, 4.8, 2);
  flashLight.position.set(0, 0.02, 0.68);
  root.add(flashLight);

  const setMuzzleFlash = (intensity: number, shotSeed: number): void => {
    const clamped = THREE.MathUtils.clamp(intensity, 0, 1);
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
    muzzleFlashGroup.rotation.z = shotSeed * 2.39996; // golden angle variation per shot

    outerConeMat.opacity = 0.92 * clamped;
    innerConeMat.opacity = 0.98 * clamped;
    coreConeMat.opacity = clamped;
    starMat.opacity = 0.98 * clamped;
    flashLight.intensity = 16 * clamped * clamped;
  };

  return {
    root,
    rightGripLocal: new THREE.Vector3(0, -0.088, -0.045),
    leftGripLocal: new THREE.Vector3(0, -0.015, 0.235),
    stockPadLocal: new THREE.Vector3(0, 0.008, -0.305),
    muzzleTipLocal: new THREE.Vector3(0, 0.018, 0.598),
    setMuzzleFlash,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
