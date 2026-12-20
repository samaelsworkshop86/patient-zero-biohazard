import * as THREE from 'three';

export interface MP6Rig {
  group: THREE.Group;
  /** Local-space anchor for right hand (on pistol grip during 2-handed hold). */
  rightGripLocal: THREE.Vector3;
  /** Local-space anchor for left hand (on vertical foregrip during 2-handed hold). */
  leftGripLocal: THREE.Vector3;
  /** Local-space anchor for left hand during 1-handed carry (on pistol grip). */
  leftCarryGripLocal: THREE.Vector3;
  /** Local-space anchor for rear buttstock pad. */
  stockButtLocal: THREE.Vector3;
  /** Local-space anchor for eye behind carry-handle rear sight. */
  sightEyeLocal: THREE.Vector3;
  muzzleFlashGroup: THREE.Group;
  muzzleLight: THREE.PointLight;
  dispose: () => void;
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

/**
 * Builds an MP6 compact modern black military assault machine gun pointing along +Z.
 * Distinct non-AK silhouette: chunky polymer/anodized receiver, straight box magazine,
 * top carry handle with rear sight, hooded front sight post, vertical foregrip,
 * short barrel with slotted muzzle brake, and short collapsible twin-rail stock.
 * Zero wooden parts, zero curved banana magazine.
 */
export function buildMP6(muzzleFlashTexture: THREE.CanvasTexture): MP6Rig {
  const group = new THREE.Group();
  group.name = 'SergeantMP6';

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

  // Calibrated matte/anodized/steel black finishes so silhouette facets read clearly
  const mattePolymerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1d21,
      roughness: 0.74,
      metalness: 0.12,
      flatShading: true,
    }),
  );

  const anodizedMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262b32,
      roughness: 0.36,
      metalness: 0.78,
      flatShading: true,
    }),
  );

  const gunmetalSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3e4650,
      roughness: 0.26,
      metalness: 0.9,
      flatShading: true,
    }),
  );

  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101215,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const redAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb8382c,
      roughness: 0.5,
      metalness: 0.15,
    }),
  );

  // 1. Short chunky upper receiver (beveled boxy modern profile along Z)
  const upperShape = new THREE.Shape();
  upperShape.moveTo(-0.115, 0.004);
  upperShape.lineTo(0.175, 0.004);
  upperShape.lineTo(0.175, 0.056);
  upperShape.lineTo(0.16, 0.068);
  upperShape.lineTo(-0.102, 0.068);
  upperShape.lineTo(-0.115, 0.056);
  upperShape.closePath();

  const upperGeo = trackGeo(
    new THREE.ExtrudeGeometry(upperShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 1,
    }),
  );
  upperGeo.translate(0, 0, -0.026);
  upperGeo.rotateY(-Math.PI / 2); // Shape +X -> +Z
  const upperReceiver = new THREE.Mesh(upperGeo, anodizedMetalMat);
  group.add(upperReceiver);

  // 2. Chunky lower receiver housing & straight vertical magwell
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-0.112, -0.042);
  lowerShape.lineTo(0.032, -0.042);
  lowerShape.lineTo(0.042, -0.068);
  lowerShape.lineTo(0.128, -0.068);
  lowerShape.lineTo(0.138, 0.006);
  lowerShape.lineTo(-0.112, 0.006);
  lowerShape.closePath();

  const lowerGeo = trackGeo(
    new THREE.ExtrudeGeometry(lowerShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 1,
    }),
  );
  lowerGeo.translate(0, 0, -0.025);
  lowerGeo.rotateY(-Math.PI / 2);
  const lowerReceiver = new THREE.Mesh(lowerGeo, mattePolymerMat);
  group.add(lowerReceiver);

  // Side molded receiver ribs (adds compact modern tactical look)
  for (const side of [-1, 1]) {
    const rib = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.008, 0.024, 0.19)),
      gunmetalSteelMat,
    );
    rib.position.set(side * 0.029, 0.032, 0.035);
    group.add(rib);
  }

  // Right-side ejection port & recessed bolt carrier
  const ejectionPort = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.012, 0.024, 0.068)),
    gunmetalSteelMat,
  );
  ejectionPort.position.set(-0.028, 0.036, 0.068);
  group.add(ejectionPort);

  // Forward left-side charging handle slot & cylindrical knob (modern SMG signature!)
  const chargeSlot = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.01, 0.012, 0.088)),
    rubberMat,
  );
  chargeSlot.position.set(0.029, 0.048, 0.215);
  group.add(chargeSlot);

  const chargeKnob = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.026, 8)),
    gunmetalSteelMat,
  );
  chargeKnob.rotation.z = Math.PI / 2;
  chargeKnob.position.set(0.042, 0.052, 0.242);
  group.add(chargeKnob);

  // Fire selector switch + tiny red full-auto indicator dot
  const selector = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.064, 6)),
    gunmetalSteelMat,
  );
  selector.rotation.z = Math.PI / 2;
  selector.position.set(0, -0.022, -0.056);
  group.add(selector);

  const fireMarker = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.008, 0.008)),
    redAccentMat,
  );
  fireMarker.position.set(0.031, -0.012, -0.045);
  group.add(fireMarker);

  // 3. STRAIGHT BOX MAGAZINE (vertical modern compact stick/box mag — ZERO AK curve!)
  const magBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.036, 0.168, 0.058)),
    anodizedMetalMat,
  );
  magBody.position.set(0, -0.132, 0.086);
  group.add(magBody);

  // Horizontal reinforcing bands on the straight box magazine
  const magBandGeo = trackGeo(new THREE.BoxGeometry(0.041, 0.012, 0.063));
  for (const by of [-0.088, -0.138, -0.188]) {
    const band = new THREE.Mesh(magBandGeo, gunmetalSteelMat);
    band.position.set(0, by, 0.086);
    group.add(band);
  }

  // Thick bottom bumper baseplate
  const magFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.042, 0.018, 0.066)),
    rubberMat,
  );
  magFloor.position.set(0, -0.215, 0.086);
  group.add(magFloor);

  // 4. Compact pistol grip + trigger guard
  const gripShape = new THREE.Shape();
  gripShape.moveTo(-0.086, -0.036);
  gripShape.lineTo(-0.04, -0.036);
  gripShape.lineTo(-0.068, -0.155);
  gripShape.lineTo(-0.116, -0.146);
  gripShape.closePath();

  const gripGeo = trackGeo(
    new THREE.ExtrudeGeometry(gripShape, {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 1,
    }),
  );
  gripGeo.translate(0, 0, -0.017);
  gripGeo.rotateY(-Math.PI / 2);
  const pistolGrip = new THREE.Mesh(gripGeo, rubberMat);
  group.add(pistolGrip);

  const triggerGuard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.01, 0.066)),
    anodizedMetalMat,
  );
  triggerGuard.position.set(0, -0.072, -0.012);
  group.add(triggerGuard);

  const triggerBlade = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.009, 0.024, 0.009)),
    gunmetalSteelMat,
  );
  triggerBlade.position.set(0, -0.056, -0.014);
  triggerBlade.rotation.x = 0.25;
  group.add(triggerBlade);

  // 5. Short boxy railed handguard / forend
  const handguard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.056, 0.074, 0.165)),
    mattePolymerMat,
  );
  handguard.position.set(0, 0.016, 0.228);
  group.add(handguard);

  // Side Picatinny rail strips on handguard
  for (const side of [-1, 1]) {
    const sideRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.012, 0.022, 0.132)),
      gunmetalSteelMat,
    );
    sideRail.position.set(side * 0.032, 0.018, 0.232);
    group.add(sideRail);
  }

  // Bottom rail bar under handguard
  const bottomRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.028, 0.012, 0.13)),
    anodizedMetalMat,
  );
  bottomRail.position.set(0, -0.024, 0.232);
  group.add(bottomRail);

  // 6. Chunky VERTICAL FOREGRIP (iconic compact assault MG look + left-hand anchor!)
  const vGripMount = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.038, 0.02, 0.044)),
    anodizedMetalMat,
  );
  vGripMount.position.set(0, -0.036, 0.232);
  group.add(vGripMount);

  const vGripBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.02, 0.118, 8)),
    rubberMat,
  );
  vGripBody.position.set(0, -0.098, 0.232);
  group.add(vGripBody);

  // Grip texture collar rings
  const ringGeo = trackGeo(new THREE.CylinderGeometry(0.0215, 0.0215, 0.009, 8));
  for (const ry of [-0.068, -0.098, -0.128]) {
    const r = new THREE.Mesh(ringGeo, anodizedMetalMat);
    r.position.set(0, ry, 0.232);
    group.add(r);
  }

  const vGripCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.021, 0.017, 0.016, 8)),
    gunmetalSteelMat,
  );
  vGripCap.position.set(0, -0.158, 0.232);
  group.add(vGripCap);

  // 7. Short stubby barrel + heavy slotted muzzle brake / compensator
  const barrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.016, 0.105, 8)),
    gunmetalSteelMat,
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.022, 0.34);
  group.add(barrel);

  // Heavy cylindrical muzzle brake
  const muzzleBrake = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.064, 8)),
    anodizedMetalMat,
  );
  muzzleBrake.rotation.x = Math.PI / 2;
  muzzleBrake.position.set(0, 0.022, 0.402);
  group.add(muzzleBrake);

  const brakeCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0235, 0.0235, 0.014, 8)),
    gunmetalSteelMat,
  );
  brakeCollar.rotation.x = Math.PI / 2;
  brakeCollar.position.set(0, 0.022, 0.376);
  group.add(brakeCollar);

  const brakeSlotGeo = trackGeo(new THREE.BoxGeometry(0.046, 0.01, 0.014));
  for (const sz of [0.396, 0.416]) {
    const slot = new THREE.Mesh(brakeSlotGeo, rubberMat);
    slot.position.set(0, 0.022, sz);
    group.add(slot);
  }

  const boreTip = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0105, 0.0105, 0.008, 8)),
    rubberMat,
  );
  boreTip.rotation.x = Math.PI / 2;
  boreTip.position.set(0, 0.022, 0.435);
  group.add(boreTip);

  // 8. TOP CARRY HANDLE with open cutout + rear drum sight + hooded front sight post
  const handleShape = new THREE.Shape();
  handleShape.moveTo(-0.072, 0.066);
  handleShape.lineTo(0.155, 0.066);
  handleShape.lineTo(0.125, 0.122);
  handleShape.lineTo(-0.056, 0.122);
  handleShape.closePath();

  const handleHole = new THREE.Path();
  handleHole.moveTo(-0.032, 0.072);
  handleHole.lineTo(0.112, 0.072);
  handleHole.lineTo(0.095, 0.103);
  handleHole.lineTo(-0.022, 0.103);
  handleHole.closePath();
  handleShape.holes.push(handleHole);

  const handleGeo = trackGeo(
    new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 1,
    }),
  );
  handleGeo.translate(0, 0, -0.014);
  handleGeo.rotateY(-Math.PI / 2);
  const carryHandle = new THREE.Mesh(handleGeo, mattePolymerMat);
  group.add(carryHandle);

  // Top mini-rail accents on carry handle
  const handleTopRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.022, 0.008, 0.145)),
    gunmetalSteelMat,
  );
  handleTopRail.position.set(0, 0.127, 0.036);
  group.add(handleTopRail);

  // Integrated rear rotary drum/aperture sight
  const rearSightBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.036, 0.024, 0.032)),
    anodizedMetalMat,
  );
  rearSightBase.position.set(0, 0.124, -0.048);
  group.add(rearSightBase);

  const rearDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.026, 8)),
    gunmetalSteelMat,
  );
  rearDrum.rotation.z = Math.PI / 2;
  rearDrum.position.set(0, 0.136, -0.048);
  group.add(rearDrum);

  // Front hooded ring sight post
  const frontSightBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.036, 0.034)),
    anodizedMetalMat,
  );
  frontSightBase.position.set(0, 0.068, 0.285);
  group.add(frontSightBase);

  const frontHood = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.021, 0.0045, 6, 10)),
    gunmetalSteelMat,
  );
  frontHood.position.set(0, 0.104, 0.285);
  group.add(frontHood);

  const frontPostPin = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.022, 0.006)),
    redAccentMat,
  );
  frontPostPin.position.set(0, 0.095, 0.285);
  group.add(frontPostPin);

  // 9. SHORT COLLAPSIBLE TWIN-RAIL STOCK (unmistakably compact modern SMG/MP6)
  const stockCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.062, 0.088, 0.028)),
    anodizedMetalMat,
  );
  stockCap.position.set(0, 0.018, -0.124);
  group.add(stockCap);

  const stockRailGeo = trackGeo(new THREE.BoxGeometry(0.011, 0.014, 0.152));
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(stockRailGeo, gunmetalSteelMat);
    rail.position.set(side * 0.028, 0.024, -0.2);
    group.add(rail);
  }

  const stockButt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.056, 0.116, 0.026)),
    rubberMat,
  );
  stockButt.position.set(0, 0.002, -0.278);
  group.add(stockButt);

  const stockTopCheek = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.044, 0.016, 0.125)),
    mattePolymerMat,
  );
  stockTopCheek.position.set(0, 0.052, -0.195);
  group.add(stockTopCheek);

  enableShadows(group, true, true);

  // 10. Stylized low-poly muzzle flash burst (rapid auto-fire flashes on AIM / SHOOT)
  const muzzleFlashGroup = new THREE.Group();
  muzzleFlashGroup.position.set(0, 0.022, 0.448);
  muzzleFlashGroup.visible = false;

  const flashCoreMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff5c8,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const flashOuterMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff8418,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const flashConeGeo = trackGeo(new THREE.ConeGeometry(0.06, 0.25, 6));
  flashConeGeo.rotateX(Math.PI / 2);
  flashConeGeo.translate(0, 0, 0.12);
  muzzleFlashGroup.add(new THREE.Mesh(flashConeGeo, flashOuterMat));

  const flashCoreGeo = trackGeo(new THREE.ConeGeometry(0.032, 0.145, 6));
  flashCoreGeo.rotateX(Math.PI / 2);
  flashCoreGeo.translate(0, 0, 0.07);
  muzzleFlashGroup.add(new THREE.Mesh(flashCoreGeo, flashCoreMat));

  const spriteMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: muzzleFlashTexture,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const starGeo = trackGeo(new THREE.PlaneGeometry(0.28, 0.28));
  const starFront = new THREE.Mesh(starGeo, spriteMat);
  starFront.position.z = 0.04;
  muzzleFlashGroup.add(starFront);

  const starSide = new THREE.Mesh(starGeo, spriteMat);
  starSide.rotation.y = Math.PI / 2;
  starSide.position.z = 0.09;
  starSide.scale.set(1.2, 0.78, 1);
  muzzleFlashGroup.add(starSide);

  const starTop = new THREE.Mesh(starGeo, spriteMat);
  starTop.rotation.x = Math.PI / 2;
  starTop.position.z = 0.09;
  starTop.scale.set(0.78, 1.2, 1);
  muzzleFlashGroup.add(starTop);

  const muzzleLight = new THREE.PointLight(0xffa838, 0, 3.0, 2);
  muzzleLight.position.set(0, 0.02, 0.14);
  muzzleFlashGroup.add(muzzleLight);

  group.add(muzzleFlashGroup);

  return {
    group,
    rightGripLocal: new THREE.Vector3(0.0, -0.092, -0.068),
    leftGripLocal: new THREE.Vector3(0.0, -0.095, 0.232),
    leftCarryGripLocal: new THREE.Vector3(0.0, -0.088, -0.062),
    stockButtLocal: new THREE.Vector3(0.0, 0.008, -0.278),
    sightEyeLocal: new THREE.Vector3(0.0, 0.132, -0.05),
    muzzleFlashGroup,
    muzzleLight,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
