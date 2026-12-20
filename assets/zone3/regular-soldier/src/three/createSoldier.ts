import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface LimbRig {
  upperPivot: THREE.Group;
  lowerPivot: THREE.Group;
  endPivot: THREE.Group;
  upperLength: number;
  lowerLength: number;
}

export interface SoldierRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  head: THREE.Group;
  leftLeg: LimbRig;
  rightLeg: LimbRig;
  leftArm: LimbRig;
  rightArm: LimbRig;
  /** Visible diagonal sling strap across torso while gun is stowed on the back. */
  backSlingGroup: THREE.Group;
  dispose: () => void;
}

// Pre-allocated scratch math helpers for zero-GC analytical 2-bone arm IK.
const _targetInUpperParent = new THREE.Vector3();
const _toTarget = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _bendAxis = new THREE.Vector3();
const _bendDir = new THREE.Vector3();
const _upperDir = new THREE.Vector3();
const _lowerDir = new THREE.Vector3();
const _upY = new THREE.Vector3(0, -1, 0);
const _sideX = new THREE.Vector3();
const _rotMat = new THREE.Matrix4();
const _parentWorldQuatInv = new THREE.Quaternion();
const _desiredWorldQuat = new THREE.Quaternion();
const _localQuat = new THREE.Quaternion();

/**
 * Solves exact 2-bone IK for an arm whose local rest axis points down (-Y).
 * `targetWorld` is the desired wrist/hand joint position in world space.
 * `poleWorld` hints which direction the elbow should point in world space.
 */
export function solveArmIKWorld(
  arm: LimbRig,
  targetWorld: THREE.Vector3,
  poleWorld: THREE.Vector3,
  blendWeight: number
): void {
  if (blendWeight <= 0.0001 || !arm.upperPivot.parent) return;

  arm.upperPivot.parent.updateWorldMatrix(true, false);
  const parentWorldPos = _targetInUpperParent.copy(arm.upperPivot.position);
  arm.upperPivot.parent.localToWorld(parentWorldPos);

  _toTarget.copy(targetWorld).sub(parentWorldPos);
  const L1 = arm.upperLength;
  const L2 = arm.lowerLength;
  const rawDist = _toTarget.length();
  const minDist = Math.abs(L1 - L2) + 0.015;
  const maxDist = L1 + L2 - 0.008;
  const dist = THREE.MathUtils.clamp(rawDist, minDist, maxDist);

  if (rawDist < 1e-5) return;
  _dir.copy(_toTarget).divideScalar(rawDist);

  // Law of cosines: shoulder angle from shoulder->target line
  const cosAngle = THREE.MathUtils.clamp(
    (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist),
    -1,
    1
  );
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

  // Project pole vector perpendicular to shoulder->target line
  _pole.copy(poleWorld).sub(parentWorldPos);
  const poleProj = _pole.dot(_dir);
  _pole.addScaledVector(_dir, -poleProj);
  if (_pole.lengthSq() < 1e-6) {
    _pole.set(0, -1, -0.5);
  }
  _pole.normalize();

  // Compute exact elbow world direction (unit)
  _upperDir.copy(_dir).multiplyScalar(cosAngle).addScaledVector(_pole, sinAngle).normalize();

  // Compute elbow world position and lower-arm direction to target
  const elbowWorldX = parentWorldPos.x + _upperDir.x * L1;
  const elbowWorldY = parentWorldPos.y + _upperDir.y * L1;
  const elbowWorldZ = parentWorldPos.z + _upperDir.z * L1;

  _lowerDir
    .set(
      parentWorldPos.x + _dir.x * dist - elbowWorldX,
      parentWorldPos.y + _dir.y * dist - elbowWorldY,
      parentWorldPos.z + _dir.z * dist - elbowWorldZ
    )
    .normalize();

  // Build upper-arm right-handed orientation where local -Y aligns with _upperDir
  _bendAxis.crossVectors(_upperDir, _pole);
  if (_bendAxis.lengthSq() < 1e-6) {
    _bendAxis.set(1, 0, 0);
  } else {
    _bendAxis.normalize();
  }
  _upY.copy(_upperDir).negate();
  _bendDir.crossVectors(_bendAxis, _upY).normalize();
  // Right-handed basis: X = _bendAxis, Y = -_upperDir, Z = X x Y
  _rotMat.makeBasis(_bendAxis, _upY, _bendDir);
  _desiredWorldQuat.setFromRotationMatrix(_rotMat);

  arm.upperPivot.parent.getWorldQuaternion(_parentWorldQuatInv).invert();
  _localQuat.copy(_parentWorldQuatInv).multiply(_desiredWorldQuat);

  if (blendWeight >= 0.9999) {
    arm.upperPivot.quaternion.copy(_localQuat);
  } else {
    arm.upperPivot.quaternion.slerp(_localQuat, blendWeight);
  }

  // Compute lower-arm hinge rotation relative to upper-arm
  arm.upperPivot.updateWorldMatrix(true, false);
  arm.upperPivot.getWorldQuaternion(_parentWorldQuatInv).invert();
  _sideX.crossVectors(_lowerDir, _bendAxis);
  if (_sideX.lengthSq() < 1e-6) {
    _sideX.set(0, 0, 1);
  } else {
    _sideX.normalize();
  }
  // Right-handed basis: Y = -_lowerDir, X = _bendAxis, Z = X x Y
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

/**
 * Solves exact 2-bone IK for a leg whose rest axis points down (-Y).
 * Keeps the knee bending naturally forward along `poleWorld` (+Z relative to pelvis).
 * `ankleTargetWorld` is the desired world position of the ankle pivot.
 */
export function solveLegIKWorld(
  leg: LimbRig,
  ankleTargetWorld: THREE.Vector3,
  poleWorld: THREE.Vector3
): void {
  if (!leg.upperPivot.parent) return;

  leg.upperPivot.parent.updateWorldMatrix(true, false);
  const hipWorldPos = _targetInUpperParent.copy(leg.upperPivot.position);
  leg.upperPivot.parent.localToWorld(hipWorldPos);

  _toTarget.copy(ankleTargetWorld).sub(hipWorldPos);
  const L1 = leg.upperLength;
  const L2 = leg.lowerLength;
  const rawDist = _toTarget.length();
  const minDist = Math.abs(L1 - L2) + 0.02;
  const maxDist = L1 + L2 - 0.008;
  const dist = THREE.MathUtils.clamp(rawDist, minDist, maxDist);

  if (rawDist < 1e-5) return;
  _dir.copy(_toTarget).divideScalar(rawDist);

  const cosAngle = THREE.MathUtils.clamp(
    (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist),
    -1,
    1
  );
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

  // Forward knee pole perpendicular to hip->ankle line
  _pole.copy(poleWorld).sub(hipWorldPos);
  _pole.addScaledVector(_dir, -_pole.dot(_dir));
  if (_pole.lengthSq() < 1e-6) {
    _pole.set(0, 0, 1);
  }
  _pole.normalize();

  _upperDir.copy(_dir).multiplyScalar(cosAngle).addScaledVector(_pole, sinAngle).normalize();

  const kneeX = hipWorldPos.x + _upperDir.x * L1;
  const kneeY = hipWorldPos.y + _upperDir.y * L1;
  const kneeZ = hipWorldPos.z + _upperDir.z * L1;

  _lowerDir
    .set(
      hipWorldPos.x + _dir.x * dist - kneeX,
      hipWorldPos.y + _dir.y * dist - kneeY,
      hipWorldPos.z + _dir.z * dist - kneeZ
    )
    .normalize();

  // Keep local +X aligned to world +X so local +Z (knee pads, shin front) faces forward
  _bendAxis.crossVectors(_pole, _upperDir);
  if (_bendAxis.lengthSq() < 1e-6) {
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

  // Lower leg (shin) rotation relative to thigh
  leg.upperPivot.updateWorldMatrix(true, false);
  leg.upperPivot.getWorldQuaternion(_parentWorldQuatInv).invert();
  _upY.copy(_lowerDir).negate();
  _bendDir.crossVectors(_bendAxis, _upY).normalize();
  _rotMat.makeBasis(_bendAxis, _upY, _bendDir);
  _desiredWorldQuat.setFromRotationMatrix(_rotMat);
  _localQuat.copy(_parentWorldQuatInv).multiply(_desiredWorldQuat);
  leg.lowerPivot.quaternion.copy(_localQuat);
}

/**
 * Builds a human-proportioned (~1.82m tall) regular soldier facing +Z,
 * pivoted at bottom-center flush with y = 0.
 * Soldier's RIGHT side is -X, LEFT side is +X, BACK is -Z.
 */
export function createSoldier(textures: ProceduralTextureSet): SoldierRig {
  const root = new THREE.Group();
  root.name = 'RegularSoldier';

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

  // --- Materials (calibrated PBR contrast between cloth, oiled leather, rubber, skin, metal) ---
  const matCamoJacket = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.camoJacketMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const matCamoPants = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.camoPantsMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.008,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const matCamoCap = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.camoCapMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.007,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const matOliveTrim = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b412c,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.005,
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  const matBeltWebbing = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f2a22,
      roughness: 0.82,
      metalness: 0.08,
    })
  );

  const matBuckleMetal = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x33373b,
      roughness: 0.32,
      metalness: 0.82,
    })
  );

  const matBootLeather = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c2017, // dark espresso brown/black combat boot leather
      roughness: 0.48,
      metalness: 0.1,
    })
  );

  const matBootBlackCuff = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1816,
      roughness: 0.56,
      metalness: 0.08,
    })
  );

  const matBootSole = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x141416,
      roughness: 0.92,
      metalness: 0.04,
    })
  );

  const matSkin = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc99c7a,
      roughness: 0.68,
      metalness: 0.02,
    })
  );

  const matHair = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2b221b,
      roughness: 0.85,
      metalness: 0.04,
    })
  );

  const matEye = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1a1c,
      roughness: 0.25,
      metalness: 0.1,
    })
  );

  const matSling = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22251d,
      roughness: 0.86,
      metalness: 0.05,
    })
  );

  const addMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    parent: THREE.Object3D,
    castShadow = true
  ): THREE.Mesh => {
    trackGeo(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // --- Pelvis / Hips (y = 0.94m) ---
  const pelvis = new THREE.Group();
  pelvis.name = 'Pelvis';
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  // Rounded pelvis block in camo trousers
  const pelvisShape = new THREE.Shape();
  pelvisShape.absellipse(0, 0, 0.165, 0.102, 0, Math.PI * 2, false, 0);
  const pelvisGeo = new THREE.ExtrudeGeometry(pelvisShape, {
    depth: 0.145,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 20,
  });
  pelvisGeo.rotateX(Math.PI / 2);
  pelvisGeo.translate(0, 0.085, 0);
  addMesh(pelvisGeo, matCamoPants, pelvis);

  // Tactical web belt & metallic buckle
  const belt = addMesh(
    new THREE.CylinderGeometry(0.184, 0.182, 0.05, 24),
    matBeltWebbing,
    pelvis
  );
  belt.scale.set(1.0, 1.0, 0.68);
  belt.position.set(0, 0.092, 0);

  const buckle = addMesh(new THREE.BoxGeometry(0.068, 0.054, 0.024), matBuckleMetal, pelvis);
  buckle.position.set(0, 0.092, 0.128);

  // Two subtle hip pouches on the belt for authentic silhouette
  const pouchL = addMesh(new THREE.BoxGeometry(0.062, 0.092, 0.072), matOliveTrim, pelvis);
  pouchL.position.set(0.186, 0.064, -0.008);
  pouchL.rotation.z = -0.08;

  const pouchR = addMesh(new THREE.BoxGeometry(0.056, 0.086, 0.066), matOliveTrim, pelvis);
  pouchR.position.set(-0.184, 0.062, 0.024);
  pouchR.rotation.z = 0.08;

  // Rear canteen pouch
  const canteen = addMesh(
    new THREE.CylinderGeometry(0.044, 0.04, 0.098, 12),
    matOliveTrim,
    pelvis
  );
  canteen.scale.set(1.15, 1, 0.72);
  canteen.position.set(-0.11, 0.068, -0.128);

  // --- Spine / Torso / Camouflage Jacket ---
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.11, 0);
  pelvis.add(spine);

  // Lower jacket hem flaring slightly over belt
  const hem = addMesh(
    new THREE.CylinderGeometry(0.174, 0.194, 0.12, 24),
    matCamoJacket,
    spine
  );
  hem.scale.set(1.0, 1.0, 0.67);
  hem.position.set(0, 0.015, 0);

  // Sculpted torso jacket (tapered waist to broad shoulders)
  const torsoGeo = new THREE.CylinderGeometry(0.214, 0.172, 0.43, 28);
  torsoGeo.scale(1.02, 1.0, 0.65);
  const torso = addMesh(torsoGeo, matCamoJacket, spine);
  torso.position.set(0, 0.25, 0);

  // Rounded shoulder yoke cap across upper back/chest
  const yoke = addMesh(
    new THREE.SphereGeometry(0.218, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    matCamoJacket,
    spine
  );
  yoke.scale.set(1.05, 0.46, 0.68);
  yoke.position.set(0, 0.415, 0);

  // Subtle jacket placket down front center + buttons
  const placket = addMesh(new THREE.BoxGeometry(0.036, 0.43, 0.014), matCamoJacket, spine);
  placket.position.set(0, 0.22, 0.132);

  const buttonGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 8));
  buttonGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(buttonGeo, matOliveTrim);
    btn.position.set(0, 0.075 + i * 0.095, 0.14);
    spine.add(btn);
  }

  // Angled BDU chest pockets with buttoned flaps
  for (const side of [-1, 1]) {
    const chestPocket = addMesh(new THREE.BoxGeometry(0.095, 0.102, 0.018), matCamoJacket, spine);
    chestPocket.position.set(side * 0.095, 0.31, 0.125);
    chestPocket.rotation.y = side * -0.18;
    chestPocket.rotation.z = side * -0.06;

    const flap = addMesh(new THREE.BoxGeometry(0.098, 0.028, 0.022), matOliveTrim, spine);
    flap.position.set(side * 0.095, 0.352, 0.128);
    flap.rotation.y = side * -0.18;
    flap.rotation.z = side * -0.06;

    // Shoulder epaulets
    const ep = addMesh(new THREE.BoxGeometry(0.072, 0.014, 0.038), matOliveTrim, spine);
    ep.position.set(side * 0.165, 0.478, 0.0);
    ep.rotation.z = side * -0.22;
  }

  // Folded military jacket collar
  const collar = addMesh(
    new THREE.TorusGeometry(0.088, 0.022, 10, 22),
    matCamoJacket,
    spine
  );
  collar.rotation.x = Math.PI / 2 + 0.08;
  collar.position.set(0, 0.492, 0.0);

  // Subtle tactical back strap/sling shown only when weapon is mounted on back
  const backSlingGroup = new THREE.Group();
  backSlingGroup.name = 'BackSling';
  spine.add(backSlingGroup);

  const slingCurveFront = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.125, 0.47, -0.08),
    new THREE.Vector3(-0.105, 0.47, 0.06),
    new THREE.Vector3(-0.02, 0.32, 0.145),
    new THREE.Vector3(0.115, 0.13, 0.138),
    new THREE.Vector3(0.175, 0.06, 0.0),
    new THREE.Vector3(0.145, 0.08, -0.125),
  ]);
  const slingFront = addMesh(
    new THREE.TubeGeometry(slingCurveFront, 28, 0.014, 6, false),
    matSling,
    backSlingGroup,
    true
  );
  slingFront.scale.set(1, 1, 0.98);

  // --- Neck, Head & Camouflage Patrol Cap ---
  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.51, 0.006);
  spine.add(head);

  // --- Elongated Tapered Rectangular Head & Unarmed Personnel Face ---
  const matFaceSkin = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3baa0, // light skin tone matching base personnel
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  const matFaceBlack = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101114,
      roughness: 0.65,
      metalness: 0.04,
    })
  );
  const matEyePupil = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0c0d10,
      roughness: 0.2,
      metalness: 0.05,
    })
  );
  const matMouthLine = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x261712,
      roughness: 0.75,
      metalness: 0.02,
    })
  );

  // Light skin neck to match the head seamlessly
  const neck = addMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.105, 16), matFaceSkin, head);
  neck.position.set(0, 0.02, -0.004);

  // Smooth rounded human head (rounded cranium/sides, soft cheeks, rounded tapered jaw & chin)
  const headCenterY = 0.16;
  const headRx = 0.088;
  const headRy = 0.118;
  const headRz = 0.095;

  const headGeo = new THREE.SphereGeometry(1, 32, 24);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const nx = hPos.getX(i);
    const ny = hPos.getY(i);
    const nz = hPos.getZ(i);

    // Gently narrow lower hemisphere into a natural rounded jaw & chin (widest at soft cheeks)
    const lowerT = Math.max(0, -ny);
    const jawScaleX = 1.0 - 0.24 * Math.pow(lowerT, 1.35);
    const jawScaleZ = 1.0 - 0.12 * Math.pow(lowerT, 1.45);
    // Subtle cheek fullness around mid-face (ny ~ -0.15)
    const cheekBoost = 1.0 + 0.035 * Math.exp(-Math.pow((ny + 0.14) / 0.28, 2));

    hPos.setXYZ(
      i,
      nx * headRx * jawScaleX * cheekBoost,
      ny * headRy,
      nz * headRz * jawScaleZ * (nz > 0 ? 0.99 : 1.0)
    );
  }
  headGeo.computeVertexNormals();
  const faceHead = addMesh(headGeo, matFaceSkin, head);
  faceHead.name = 'HeadRounded';
  faceHead.position.set(0, headCenterY, 0);

  // Helper computing exact front surface Z and side X on the sculpted rounded head
  const roundedScale = (y: number) => {
    const ny = THREE.MathUtils.clamp((y - headCenterY) / headRy, -0.98, 0.98);
    const lowerT = Math.max(0, -ny);
    const cheekBoost = 1.0 + 0.035 * Math.exp(-Math.pow((ny + 0.14) / 0.28, 2));
    return {
      ny,
      rxAtY: headRx * (1.0 - 0.24 * Math.pow(lowerT, 1.35)) * cheekBoost,
      rzAtY: headRz * (1.0 - 0.12 * Math.pow(lowerT, 1.45)),
    };
  };
  const faceZ = (x: number, y: number): number => {
    const { ny, rxAtY, rzAtY } = roundedScale(y);
    const nx = x / rxAtY;
    const inside = Math.max(0, 1 - ny * ny - nx * nx);
    return rzAtY * Math.sqrt(inside) * 0.99;
  };
  const sideXAt = (y: number, z: number): number => {
    const { ny, rxAtY, rzAtY } = roundedScale(y);
    const nz = z / rzAtY;
    const inside = Math.max(0, 1 - ny * ny - nz * nz);
    return rxAtY * Math.sqrt(inside);
  };

  // Small rounded ears + black rectangular sideburn/hair patch in front of each ear
  for (const side of [-1, 1]) {
    const earY = 0.14;
    const earZ = -0.008;
    const ear = addMesh(new THREE.SphereGeometry(0.022, 12, 10), matFaceSkin, head);
    ear.scale.set(0.45, 1.08, 0.72);
    ear.position.set(side * (sideXAt(earY, earZ) + 0.004), earY, earZ);

    const sideburnY = 0.174;
    const sideburnZ = 0.022;
    const sideburn = addMesh(
      new THREE.BoxGeometry(0.012, 0.076, 0.032),
      matFaceBlack,
      head,
      false
    );
    sideburn.position.set(side * (sideXAt(sideburnY, sideburnZ) + 0.001), sideburnY, sideburnZ);
    sideburn.rotation.y = side * -0.24;
  }

  // Smooth rounded black rear hair cap neatly under the patrol cap back band
  const hairBack = addMesh(
    new THREE.CylinderGeometry(0.088, 0.082, 0.076, 20, 1, false, Math.PI * 0.48, Math.PI * 1.04),
    matFaceBlack,
    head
  );
  hairBack.scale.set(0.98, 1.0, 1.05);
  hairBack.position.set(0, 0.184, -0.002);

  // Thick, straight, horizontal black rectangular eyebrows hugging the rounded forehead
  const browY = 0.186;
  const browX = 0.03;
  const browZ = faceZ(browX, browY);
  for (const side of [-1, 1]) {
    const brow = addMesh(new THREE.BoxGeometry(0.044, 0.013, 0.014), matFaceBlack, head, false);
    brow.position.set(side * browX, browY, browZ - 0.001);
    brow.rotation.y = side * 0.24;
  }

  // Brighter white sclera so the visor shadow never turns the eye whites gray
  const matEyeWhiteBright = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.24,
      roughness: 0.35,
      metalness: 0.0,
    })
  );
  // Larger, clearly WHITE rectangular eyes with smaller centered black pupils
  const eyeY = 0.155;
  const eyeX = 0.031;
  const eyeZ = faceZ(eyeX, eyeY);
  for (const side of [-1, 1]) {
    const eyeYaw = side * 0.24;
    const sclera = addMesh(
      new THREE.BoxGeometry(0.044, 0.026, 0.012),
      matEyeWhiteBright,
      head,
      false
    );
    sclera.position.set(side * eyeX, eyeY, eyeZ - 0.0015);
    sclera.rotation.y = eyeYaw;

    const pupil = addMesh(new THREE.BoxGeometry(0.013, 0.013, 0.006), matEyePupil, head, false);
    pupil.position.set(
      side * (eyeX + Math.sin(0.24) * 0.0048),
      eyeY,
      eyeZ - 0.0015 + Math.cos(0.24) * 0.0048
    );
    pupil.rotation.y = eyeYaw;
  }

  // Small, short, wedge/triangular nose with slightly deeper shading and underside shadow
  const matNoseShade = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xce9d7f,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  const matNoseUnder = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9c6f55,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const noseShape = new THREE.Shape();
  noseShape.moveTo(0, 0.017); // bridge top (attached at face plane)
  noseShape.lineTo(0, -0.014); // flat underside bottom
  noseShape.lineTo(0.032, -0.012); // crisp protruding triangular tip
  noseShape.closePath();
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.022,
    bevelEnabled: false,
  });
  // Map shape +X (protrusion) -> world +Z (forward), center width on X = 0
  noseGeo.rotateY(-Math.PI / 2);
  noseGeo.translate(0.011, 0, 0);
  const noseY = 0.123;
  const noseBaseZ = faceZ(0, noseY) - 0.004;
  const nose = addMesh(noseGeo, matNoseShade, head, true);
  nose.name = 'Nose';
  nose.position.set(0, noseY, noseBaseZ);

  // Subtle underside shadow lip so the nose wedge pops cleanly in straight-on front views
  const noseUnder = addMesh(
    new THREE.BoxGeometry(0.02, 0.004, 0.027),
    matNoseUnder,
    head,
    false
  );
  noseUnder.position.set(0, noseY - 0.014, noseBaseZ + 0.0145);

  // Small, thin, straight horizontal dark mouth line (~1/4 of face width, lower third above rounded chin)
  const mouthY = 0.088;
  const mouth = addMesh(
    new THREE.BoxGeometry(0.034, 0.0062, 0.012),
    matMouthLine,
    head,
    false
  );
  mouth.name = 'Mouth';
  mouth.position.set(0, mouthY, faceZ(0, mouthY) - 0.0015);

  // --- Camouflage Patrol Hat / Cap (classic military BDU field cap, seated above brows) ---
  const capGroup = new THREE.Group();
  capGroup.name = 'PatrolCap';
  capGroup.position.set(0, 0.212, 0.002);
  capGroup.rotation.x = -0.08;
  head.add(capGroup);

  // Cylindrical crown slightly flared & flat-topped
  const capCrown = addMesh(
    new THREE.CylinderGeometry(0.106, 0.109, 0.09, 28),
    matCamoCap,
    capGroup
  );
  capCrown.scale.set(0.95, 1.0, 1.04);
  capCrown.position.set(0, 0.042, 0.0);

  // Soft beveled top rim of patrol cap
  const capTopRim = addMesh(
    new THREE.TorusGeometry(0.102, 0.011, 8, 28),
    matCamoCap,
    capGroup
  );
  capTopRim.rotation.x = Math.PI / 2;
  capTopRim.scale.set(0.95, 1.04, 0.85);
  capTopRim.position.set(0, 0.084, 0.0);

  // Flat top disc slightly recessed inside the rim
  const capTop = addMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 24), matCamoCap, capGroup);
  capTop.scale.set(0.95, 1.0, 1.04);
  capTop.position.set(0, 0.084, 0.0);

  // Lower cap sweatband seam
  const capBand = addMesh(
    new THREE.CylinderGeometry(0.111, 0.111, 0.016, 28),
    matOliveTrim,
    capGroup
  );
  capBand.scale.set(0.95, 1.0, 1.04);
  capBand.position.set(0, 0.002, 0.0);

  // Curved forward visor / bill in matching camo
  const visorShape = new THREE.Shape();
  visorShape.moveTo(-0.088, 0);
  visorShape.quadraticCurveTo(0, 0.095, 0.088, 0);
  visorShape.lineTo(0.082, -0.02);
  visorShape.quadraticCurveTo(0, 0.015, -0.082, -0.02);
  visorShape.closePath();

  const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
    depth: 0.007,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 20,
  });
  // Slight downward curve across the X width for a crisp military patrol cap bill
  const vPos = visorGeo.attributes.position;
  for (let i = 0; i < vPos.count; i++) {
    const vx = vPos.getX(i);
    const vy = vPos.getY(i);
    vPos.setZ(i, vPos.getZ(i) - vx * vx * 2.1 - Math.max(0, vy) * 0.12);
  }
  visorGeo.computeVertexNormals();
  visorGeo.rotateX(Math.PI / 2 + 0.12);
  visorGeo.translate(0, 0.006, 0.098);
  addMesh(visorGeo, matCamoCap, capGroup);

  // --- Helper: Articulated Leg + Camo Pants + Brown/Black Combat Boot ---
  const buildLeg = (side: -1 | 1): LimbRig => {
    const upperPivot = new THREE.Group();
    upperPivot.name = side === 1 ? 'LeftHip' : 'RightHip';
    upperPivot.position.set(side * 0.1, -0.045, 0);
    pelvis.add(upperPivot);

    // Thigh (length 0.43m)
    const thigh = addMesh(
      new THREE.CylinderGeometry(0.088, 0.072, 0.43, 20),
      matCamoPants,
      upperPivot
    );
    thigh.position.set(0, -0.215, 0);

    // Cargo pocket on outer thigh
    const cargo = addMesh(new THREE.BoxGeometry(0.026, 0.145, 0.118), matCamoPants, upperPivot);
    cargo.position.set(side * 0.082, -0.22, -0.008);
    const cargoFlap = addMesh(new THREE.BoxGeometry(0.03, 0.034, 0.122), matOliveTrim, upperPivot);
    cargoFlap.position.set(side * 0.083, -0.145, -0.008);

    // Knee joint cap
    const lowerPivot = new THREE.Group();
    lowerPivot.name = side === 1 ? 'LeftKnee' : 'RightKnee';
    lowerPivot.position.set(0, -0.43, 0);
    upperPivot.add(lowerPivot);

    const kneeSphere = addMesh(
      new THREE.SphereGeometry(0.072, 16, 12),
      matCamoPants,
      lowerPivot
    );
    kneeSphere.scale.set(0.96, 1.0, 1.02);

    // Reinforced olive knee patch
    const kneePad = addMesh(new THREE.BoxGeometry(0.086, 0.105, 0.024), matOliveTrim, lowerPivot);
    kneePad.position.set(0, -0.015, 0.064);

    // Calf / shin trousers bloused slightly into boot top (length 0.37m down to ankle at y = 0.095)
    const shin = addMesh(
      new THREE.CylinderGeometry(0.072, 0.068, 0.31, 20),
      matCamoPants,
      lowerPivot
    );
    shin.position.set(0, -0.155, -0.004);

    // Bloused cuff overhang above boot
    const cuff = addMesh(
      new THREE.TorusGeometry(0.066, 0.014, 8, 20),
      matCamoPants,
      lowerPivot
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.285, -0.004);

    // Ankle pivot (rests at world y = 0.095 above sole bottom at y = 0)
    const endPivot = new THREE.Group();
    endPivot.name = side === 1 ? 'LeftAnkle' : 'RightAnkle';
    endPivot.position.set(0, -0.37, 0);
    lowerPivot.add(endPivot);

    // --- Combat Boot (Brown/Black Leather + Lugged Black Sole flush at y = -0.095) ---
    // Tall laced ankle shaft
    const bootShaft = addMesh(
      new THREE.CylinderGeometry(0.062, 0.064, 0.135, 18),
      matBootBlackCuff,
      endPivot
    );
    bootShaft.position.set(0, 0.048, -0.008);

    // Lace front strip detail
    const laceStrip = addMesh(
      new THREE.BoxGeometry(0.036, 0.115, 0.022),
      matBootLeather,
      endPivot
    );
    laceStrip.position.set(0, 0.035, 0.05);
    laceStrip.rotation.x = -0.14;

    // Boot foot upper / vamp
    const vamp = addMesh(new THREE.BoxGeometry(0.102, 0.074, 0.195), matBootLeather, endPivot);
    vamp.position.set(0, -0.034, 0.048);

    // Rounded leather toe cap
    const toeCap = addMesh(
      new THREE.SphereGeometry(0.052, 16, 12),
      matBootBlackCuff,
      endPivot
    );
    toeCap.scale.set(0.98, 0.72, 1.32);
    toeCap.position.set(0, -0.039, 0.132);

    // Heel counter
    const heelCounter = addMesh(
      new THREE.BoxGeometry(0.104, 0.088, 0.088),
      matBootBlackCuff,
      endPivot
    );
    heelCounter.position.set(0, -0.028, -0.026);

    // Thick lugged black rubber outsole (bottom sits EXACTLY at local y = -0.095 -> world y = 0.0)
    const soleMain = addMesh(
      new THREE.BoxGeometry(0.112, 0.026, 0.258),
      matBootSole,
      endPivot
    );
    soleMain.position.set(0, -0.082, 0.062);

    const heelLug = addMesh(
      new THREE.BoxGeometry(0.11, 0.014, 0.082),
      matBootSole,
      endPivot
    );
    heelLug.position.set(0, -0.088, -0.024);

    return {
      upperPivot,
      lowerPivot,
      endPivot,
      upperLength: 0.43,
      lowerLength: 0.37,
    };
  };

  // --- Helper: Articulated Arm + Camo Sleeve + Realistic Hand ---
  const buildArm = (side: -1 | 1): LimbRig => {
    const upperPivot = new THREE.Group();
    upperPivot.name = side === 1 ? 'LeftShoulder' : 'RightShoulder';
    upperPivot.position.set(side * 0.235, 0.405, 0);
    spine.add(upperPivot);

    // Rounded shoulder sleeve cap
    const shoulderCap = addMesh(
      new THREE.SphereGeometry(0.072, 16, 12),
      matCamoJacket,
      upperPivot
    );
    shoulderCap.scale.set(0.96, 1.04, 0.96);

    // Upper arm sleeve (length 0.30m)
    const upperArm = addMesh(
      new THREE.CylinderGeometry(0.066, 0.056, 0.3, 18),
      matCamoJacket,
      upperPivot
    );
    upperArm.position.set(0, -0.15, 0);

    // Subtle sleeve pocket on left/right upper arm
    const armPocket = addMesh(new THREE.BoxGeometry(0.018, 0.092, 0.064), matOliveTrim, upperPivot);
    armPocket.position.set(side * 0.06, -0.125, 0);

    // Elbow pivot
    const lowerPivot = new THREE.Group();
    lowerPivot.name = side === 1 ? 'LeftElbow' : 'RightElbow';
    lowerPivot.position.set(0, -0.3, 0);
    upperPivot.add(lowerPivot);

    const elbowCap = addMesh(
      new THREE.SphereGeometry(0.054, 14, 10),
      matCamoJacket,
      lowerPivot
    );
    elbowCap.scale.set(0.96, 0.96, 1.02);

    // Forearm sleeve (length 0.27m down to wrist)
    const forearm = addMesh(
      new THREE.CylinderGeometry(0.054, 0.044, 0.25, 18),
      matCamoJacket,
      lowerPivot
    );
    forearm.position.set(0, -0.125, 0);

    // Wrist sleeve cuff
    const wristCuff = addMesh(
      new THREE.CylinderGeometry(0.048, 0.046, 0.028, 16),
      matOliveTrim,
      lowerPivot
    );
    wristCuff.position.set(0, -0.242, 0);

    // Wrist & Hand pivot
    const endPivot = new THREE.Group();
    endPivot.name = side === 1 ? 'LeftHand' : 'RightHand';
    endPivot.position.set(0, -0.27, 0);
    lowerPivot.add(endPivot);

    // Palm
    const palm = addMesh(new THREE.BoxGeometry(0.036, 0.072, 0.064), matSkin, endPivot);
    palm.position.set(0, -0.028, 0);

    // Curled fingers block (looks relaxed open in walk & natural gripping on weapon)
    const fingers = addMesh(new THREE.BoxGeometry(0.032, 0.054, 0.058), matSkin, endPivot);
    fingers.position.set(-side * 0.008, -0.078, 0.004);
    fingers.rotation.z = side * -0.26;

    // Thumb
    const thumb = addMesh(new THREE.BoxGeometry(0.022, 0.044, 0.022), matSkin, endPivot);
    thumb.position.set(0, -0.036, 0.036);
    thumb.rotation.x = 0.42;

    return {
      upperPivot,
      lowerPivot,
      endPivot,
      upperLength: 0.3,
      lowerLength: 0.27,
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
    },
  };
}
