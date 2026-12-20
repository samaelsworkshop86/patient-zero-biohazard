import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export type AnimationPhase = 'WALKING' | 'STANDING / IDLE';
export type ControlMode = 'standing' | 'walking' | 'auto';
export type StatusLabel = 'WALKING' | 'STANDING / IDLE' | 'PAUSED';

export interface CharacterRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  torsoPivot: THREE.Group;
  chestMesh: THREE.Mesh;
  headPivot: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  leftHipPivot: THREE.Group;
  rightHipPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightKneePivot: THREE.Group;
  leftAnklePivot: THREE.Group;
  rightAnklePivot: THREE.Group;
  leftSoleProbe: THREE.Object3D;
  rightSoleProbe: THREE.Object3D;
  leftContactShadow: THREE.Mesh;
  rightContactShadow: THREE.Mesh;
  updateAnimation: (dtSeconds: number, mode: ControlMode) => AnimationPhase;
  dispose: () => void;
}

const WALK_DURATION = 4.0;
const IDLE_DURATION = 3.0;
const AUTO_CYCLE_DURATION = WALK_DURATION + IDLE_DURATION; // 7.0s forever loop

// Exact limb segment lengths matching hip->knee and knee->ankle pivot offsets
const THIGH_LEN = 0.41;
const SHIN_LEN = 0.415;
const HIP_OFFSET_X = 0.104;
const HIP_OFFSET_Y = -0.015;

// Boot contact geometry relative to anklePivot
const BOOT_SOLE_Y = -0.115;
const BOOT_HEEL_Z = -0.064;
const BOOT_TOE_Z = 0.145;

// Walking gait tuning: unmistakable foot lift + steady non-sliding stance foot travel
const STRIDE_PERIOD = 1.02; // seconds per full left+right gait cycle (~2 steps/sec)
const HALF_STRIDE_Z = 0.285; // total stance foot sweep = 0.57m per step
const SWING_PEAK_LIFT = 0.215; // 21.5cm clear daylight under swinging boot sole

// Pre-allocated scratch vectors for zero-GC updates
const _leftProbeWorld = new THREE.Vector3();
const _rightProbeWorld = new THREE.Vector3();
const _leftHeelWorld = new THREE.Vector3();
const _leftToeWorld = new THREE.Vector3();
const _rightHeelWorld = new THREE.Vector3();
const _rightToeWorld = new THREE.Vector3();

function smoothstep01(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

/** Smoothly computes boot vertical offset so the lowest point (heel/sole/toe) kisses y = 0 when worldPitch is applied. */
function getBootLowestY(worldPitch: number): number {
  const cosP = Math.cos(worldPitch);
  const sinP = Math.sin(worldPitch);
  const heelY = BOOT_SOLE_Y * cosP - BOOT_HEEL_Z * sinP;
  const toeY = BOOT_SOLE_Y * cosP - BOOT_TOE_Z * sinP;
  return Math.min(heelY, toeY);
}

interface LegPoseTarget {
  ankleZ: number;
  ankleY: number;
  footWorldPitch: number;
  liftHeight: number;
}

/**
 * Computes one leg's ankle position and boot pitch in body-horizontal coordinates.
 * phase in [0, 1):
 *   [0.0, 0.5) => STANCE phase (heel-strike -> flat -> toe-off) moving linearly backward at constant speed (zero skating!)
 *   [0.5, 1.0) => SWING phase  (foot visibly lifts high off ground with bent knee and swings forward)
 */
function sampleWalkLegTarget(legPhase: number): LegPoseTarget {
  const p = ((legPhase % 1) + 1) % 1;

  if (p < 0.5) {
    // STANCE PHASE: steady linear backward travel relative to body
    const s = p / 0.5; // 0 (heel-strike) -> 1 (toe-off)
    const ankleZ = THREE.MathUtils.lerp(HALF_STRIDE_Z, -HALF_STRIDE_Z, s);

    // Boot pitch: toes UP at heel-strike (-0.30), flat in mid-stance (0), heel UP at toe-off (+0.28)
    let footWorldPitch = 0;
    if (s < 0.24) {
      footWorldPitch = THREE.MathUtils.lerp(-0.30, 0.0, smoothstep01(s / 0.24));
    } else if (s > 0.70) {
      footWorldPitch = THREE.MathUtils.lerp(0.0, 0.28, smoothstep01((s - 0.70) / 0.30));
    }

    const lowestY = getBootLowestY(footWorldPitch);
    return {
      ankleZ,
      ankleY: -lowestY, // exact grounding on y = 0.0!
      footWorldPitch,
      liftHeight: 0,
    };
  }

  // SWING PHASE: exaggerated high lift clear off the disc, knee bends sharply, then reaches forward heel-first
  const s = (p - 0.5) / 0.5; // 0 (toe-off) -> 1 (heel-strike)
  const forwardEase = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
  const ankleZ = THREE.MathUtils.lerp(-HALF_STRIDE_Z, HALF_STRIDE_Z, forwardEase);

  // Broad elevated arc so swinging foot stays unmistakably clear of the ground across most of swing
  const arc = Math.pow(Math.sin(s * Math.PI), 0.72);
  const liftHeight = SWING_PEAK_LIFT * arc;

  // Boot pitch during swing: trails slightly toe-down off push-off, levels mid-air for maximum clearance, then toes UP for heel-strike
  let footWorldPitch = 0;
  if (s < 0.42) {
    footWorldPitch = THREE.MathUtils.lerp(0.28, -0.04, smoothstep01(s / 0.42));
  } else {
    footWorldPitch = THREE.MathUtils.lerp(-0.04, -0.30, smoothstep01((s - 0.42) / 0.58));
  }

  const lowestY = getBootLowestY(footWorldPitch);
  return {
    ankleZ,
    ankleY: -lowestY + liftHeight,
    footWorldPitch,
    liftHeight,
  };
}

/** Solves exact 2-bone sagittal IK (Y-Z plane) for hip, knee, and ankle rotations. */
function solveLegIK(
  hipY: number,
  hipZ: number,
  targetAnkleY: number,
  targetAnkleZ: number,
  footWorldPitch: number,
): { hipX: number; kneeX: number; ankleX: number } {
  const dy = targetAnkleY - hipY;
  const dz = targetAnkleZ - hipZ;

  const minReach = Math.abs(THIGH_LEN - SHIN_LEN) + 0.05;
  const maxReach = THIGH_LEN + SHIN_LEN - 0.004;
  const d = THREE.MathUtils.clamp(Math.hypot(dy, dz), minReach, maxReach);

  // Law of cosines for knee bend (>= 0 bends shin backward toward -Z)
  const cosKnee = THREE.MathUtils.clamp(
    (d * d - THIGH_LEN * THIGH_LEN - SHIN_LEN * SHIN_LEN) / (2 * THIGH_LEN * SHIN_LEN),
    -1,
    1,
  );
  const kneeX = Math.acos(cosKnee);

  // Angle of hip->ankle ray from straight down (-Y) toward forward (+Z)
  const baseAngle = Math.atan2(dz, -dy);

  // Interior angle offset at hip (knee bends forward toward +Z)
  const cosAlpha = THREE.MathUtils.clamp(
    (THIGH_LEN * THIGH_LEN + d * d - SHIN_LEN * SHIN_LEN) / (2 * THIGH_LEN * d),
    -1,
    1,
  );
  const alpha = Math.acos(cosAlpha);

  // Right-handed +X rotation: negative swings downward limb forward (+Z)
  const hipX = -(baseAngle + alpha);

  // Keep boot at exact requested world pitch regardless of hip/knee angles
  const ankleX = footWorldPitch - (hipX + kneeX);

  return { hipX, kneeX, ankleX };
}

/** Builds a smooth tapered cylinder/limb geometry via LatheGeometry with rounded end profiles. */
function createOrganicLimbGeometry(
  profile: Array<[number, number]>,
  radialSegments = 20,
): THREE.LatheGeometry {
  const points = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/** Helper to mark all meshes in a group as casting and receiving soft shadows. */
function enableShadows(obj: THREE.Object3D, cast = true, receive = true): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
    }
  });
}

/** Builds a detailed brown combat/utility boot pivoting at the ankle joint. */
function buildBoot(
  side: 'left' | 'right',
  bootLeatherMat: THREE.MeshStandardMaterial,
  bootDarkLeatherMat: THREE.MeshStandardMaterial,
  soleMat: THREE.MeshStandardMaterial,
  laceMat: THREE.MeshStandardMaterial,
  eyeletMat: THREE.MeshStandardMaterial,
  geometries: THREE.BufferGeometry[],
): {
  bootGroup: THREE.Group;
  soleProbe: THREE.Object3D;
  heelProbe: THREE.Object3D;
  toeProbe: THREE.Object3D;
} {
  const bootGroup = new THREE.Group();
  const sign = side === 'left' ? 1 : -1;

  // Ankle shaft (leather collar)
  const shaftGeo = new THREE.CylinderGeometry(0.056, 0.059, 0.135, 18);
  geometries.push(shaftGeo);
  const shaft = new THREE.Mesh(shaftGeo, bootLeatherMat);
  shaft.position.set(0, -0.02, -0.005);
  shaft.scale.set(0.95, 1, 1.08);
  bootGroup.add(shaft);

  // Padded top collar rim
  const collarGeo = new THREE.TorusGeometry(0.055, 0.011, 10, 20);
  geometries.push(collarGeo);
  const collar = new THREE.Mesh(collarGeo, bootDarkLeatherMat);
  collar.rotation.x = Math.PI * 0.5;
  collar.scale.set(0.95, 1.08, 0.85);
  collar.position.set(0, 0.048, -0.005);
  bootGroup.add(collar);

  // Heel counter cup
  const heelCupGeo = new THREE.SphereGeometry(0.058, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65);
  geometries.push(heelCupGeo);
  const heelCup = new THREE.Mesh(heelCupGeo, bootDarkLeatherMat);
  heelCup.scale.set(0.92, 0.95, 1.04);
  heelCup.position.set(0, -0.068, -0.018);
  bootGroup.add(heelCup);

  // Main foot vamp (rounded leather body bridging ankle to toe)
  const vampGeo = new THREE.CapsuleGeometry(0.048, 0.115, 8, 16);
  geometries.push(vampGeo);
  const vamp = new THREE.Mesh(vampGeo, bootLeatherMat);
  vamp.rotation.x = Math.PI * 0.5;
  vamp.scale.set(1.04, 1.0, 0.78);
  vamp.position.set(0, -0.078, 0.055);
  bootGroup.add(vamp);

  // Reinforced rounded toe cap
  const toeGeo = new THREE.SphereGeometry(0.052, 16, 12);
  geometries.push(toeGeo);
  const toe = new THREE.Mesh(toeGeo, bootDarkLeatherMat);
  toe.scale.set(0.98, 0.62, 1.08);
  toe.position.set(0, -0.082, 0.112);
  bootGroup.add(toe);

  // Tongue running down front of ankle shaft
  const tongueGeo = new THREE.BoxGeometry(0.044, 0.095, 0.022);
  geometries.push(tongueGeo);
  const tongue = new THREE.Mesh(tongueGeo, bootDarkLeatherMat);
  tongue.position.set(0, -0.012, 0.048);
  tongue.rotation.x = 0.22;
  bootGroup.add(tongue);

  // Criss-cross lace bars & metallic eyelets
  const laceBarGeo = new THREE.BoxGeometry(0.042, 0.006, 0.008);
  const eyeletGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.005, 8);
  geometries.push(laceBarGeo, eyeletGeo);

  for (let i = 0; i < 4; i++) {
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

  // Rubber lug sole (bottom flush at y = -0.115 in ankle local space)
  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.046, -0.075);
  soleShape.quadraticCurveTo(0, -0.088, 0.046, -0.075);
  soleShape.lineTo(0.052, 0.085);
  soleShape.quadraticCurveTo(0.056, 0.145, 0.0, 0.158);
  soleShape.quadraticCurveTo(-0.056, 0.145, -0.052, 0.085);
  soleShape.closePath();

  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 12,
  });
  soleGeo.rotateX(Math.PI * 0.5);
  geometries.push(soleGeo);

  const sole = new THREE.Mesh(soleGeo, soleMat);
  sole.position.set(sign * 0.002, -0.095, 0.012);
  bootGroup.add(sole);

  // Distinct slightly thicker heel block
  const heelBlockGeo = new THREE.BoxGeometry(0.086, 0.018, 0.078);
  geometries.push(heelBlockGeo);
  const heelBlock = new THREE.Mesh(heelBlockGeo, soleMat);
  heelBlock.position.set(0, -0.106, -0.025);
  bootGroup.add(heelBlock);

  // Forefoot lug pad matching heel bottom level
  const forePadGeo = new THREE.BoxGeometry(0.09, 0.01, 0.115);
  geometries.push(forePadGeo);
  const forePad = new THREE.Mesh(forePadGeo, soleMat);
  forePad.position.set(0, -0.11, 0.088);
  bootGroup.add(forePad);

  // Exact contact probe markers for zero-clipping heel/sole/toe grounding
  const soleProbe = new THREE.Object3D();
  soleProbe.position.set(0, BOOT_SOLE_Y, 0.032);
  bootGroup.add(soleProbe);

  const heelProbe = new THREE.Object3D();
  heelProbe.position.set(0, BOOT_SOLE_Y, BOOT_HEEL_Z);
  bootGroup.add(heelProbe);

  const toeProbe = new THREE.Object3D();
  toeProbe.position.set(0, BOOT_SOLE_Y, BOOT_TOE_Z);
  bootGroup.add(toeProbe);

  return { bootGroup, soleProbe, heelProbe, toeProbe };
}

/** Builds a clean unarmed human hand with palm, curled relaxed fingers, and separated thumb. */
function buildUnarmedHand(
  side: 'left' | 'right',
  skinMat: THREE.MeshStandardMaterial,
  geometries: THREE.BufferGeometry[],
): THREE.Group {
  const hand = new THREE.Group();
  const sign = side === 'left' ? 1 : -1;

  // Palm
  const palmGeo = new THREE.BoxGeometry(0.036, 0.078, 0.068);
  geometries.push(palmGeo);
  const palm = new THREE.Mesh(palmGeo, skinMat);
  palm.position.set(0, -0.04, 0.002);
  hand.add(palm);

  // Rounded wrist heel bridge
  const wristGeo = new THREE.CylinderGeometry(0.026, 0.028, 0.032, 14);
  geometries.push(wristGeo);
  const wrist = new THREE.Mesh(wristGeo, skinMat);
  wrist.scale.set(0.85, 1, 1.08);
  wrist.position.set(0, -0.004, 0);
  hand.add(wrist);

  // 4 relaxed slightly curled fingers
  const fingerLen = [0.062, 0.072, 0.067, 0.054];
  const fingerZ = [0.025, 0.008, -0.009, -0.024];

  for (let i = 0; i < 4; i++) {
    const fGroup = new THREE.Group();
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

  // Separated opposable thumb facing slightly forward
  const thumbGroup = new THREE.Group();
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

/** Builds the camouflage patrol cap (flat-top military utility patrol hat). */
function buildPatrolCap(
  camoHatMat: THREE.MeshStandardMaterial,
  camoVisorMat: THREE.MeshStandardMaterial,
  geometries: THREE.BufferGeometry[],
): THREE.Group {
  const cap = new THREE.Group();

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

  const visorShape = new THREE.Shape();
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
    curveSegments: 16,
  });
  visorGeo.rotateX(Math.PI * 0.5);

  const posAttr = visorGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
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

/** Builds the complete unarmed base personnel character and IK walk/idle animation controller. */
export function buildPersonnelCharacter(textures: ProceduralTextureSet): CharacterRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const camoPantsMat = new THREE.MeshStandardMaterial({
    map: textures.camoMap,
    bumpMap: textures.fabricBumpMap,
    bumpScale: 0.0045,
    roughness: 0.88,
    metalness: 0.0,
  });

  const camoHatMat = new THREE.MeshStandardMaterial({
    map: textures.camoHatMap,
    bumpMap: textures.fabricBumpMap,
    bumpScale: 0.0038,
    roughness: 0.86,
    metalness: 0.0,
  });

  const camoVisorMat = new THREE.MeshStandardMaterial({
    map: textures.camoHatMap,
    color: 0xe6e6e0,
    bumpMap: textures.fabricBumpMap,
    bumpScale: 0.004,
    roughness: 0.9,
    metalness: 0.0,
  });

  const shirtMat = new THREE.MeshStandardMaterial({
    map: textures.shirtMap,
    bumpMap: textures.shirtBumpMap,
    bumpScale: 0.0028,
    roughness: 0.94,
    metalness: 0.0,
  });

  const shirtCollarMat = new THREE.MeshStandardMaterial({
    color: 0xb79f78,
    bumpMap: textures.shirtBumpMap,
    bumpScale: 0.0032,
    roughness: 0.95,
    metalness: 0.0,
  });

  const beltMat = new THREE.MeshStandardMaterial({
    color: 0x7b6a4e,
    roughness: 0.92,
    metalness: 0.0,
  });

  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0x4c4a42,
    roughness: 0.36,
    metalness: 0.82,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd19f7d,
    roughness: 0.62,
    metalness: 0.0,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x2e231c,
    roughness: 0.88,
    metalness: 0.0,
  });

  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xefede8,
    roughness: 0.25,
    metalness: 0.0,
  });

  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c20,
    roughness: 0.18,
    metalness: 0.0,
  });

  const bootLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x6b472d,
    bumpMap: textures.leatherBumpMap,
    bumpScale: 0.0032,
    roughness: 0.5,
    metalness: 0.04,
  });

  const bootDarkLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x52341f,
    bumpMap: textures.leatherBumpMap,
    bumpScale: 0.0038,
    roughness: 0.44,
    metalness: 0.05,
  });

  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x241e1a,
    roughness: 0.92,
    metalness: 0.0,
  });

  const laceMat = new THREE.MeshStandardMaterial({
    color: 0x3d2a1c,
    roughness: 0.9,
    metalness: 0.0,
  });

  const eyeletMat = new THREE.MeshStandardMaterial({
    color: 0x55493f,
    roughness: 0.35,
    metalness: 0.85,
  });

  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });

  materials.push(
    camoPantsMat,
    camoHatMat,
    camoVisorMat,
    shirtMat,
    shirtCollarMat,
    beltMat,
    buckleMat,
    skinMat,
    hairMat,
    scleraMat,
    irisMat,
    bootLeatherMat,
    bootDarkLeatherMat,
    soleMat,
    laceMat,
    eyeletMat,
    shadowMat,
  );

  const group = new THREE.Group();
  group.name = 'UnarmedBasePersonnel';

  const STAND_ROOT_Y = 0.953; // upright standing pelvis height
  const bodyRoot = new THREE.Group();
  bodyRoot.position.y = STAND_ROOT_Y;
  group.add(bodyRoot);

  // --- PELVIS / WAIST (CAMO PANTS TOP) ---
  const pelvisGeo = createOrganicLimbGeometry([
    [0.105, -0.095],
    [0.148, -0.06],
    [0.158, -0.015],
    [0.152, 0.045],
    [0.144, 0.092],
    [0.132, 0.102],
  ], 24);
  geometries.push(pelvisGeo);
  const pelvis = new THREE.Mesh(pelvisGeo, camoPantsMat);
  pelvis.scale.set(1.06, 1.0, 0.78);
  bodyRoot.add(pelvis);

  // Clean nylon web belt (NO holster, NO pouches, NO weapon attachments)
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

  // --- TORSO (PLAIN TAN / KHAKI T-SHIRT) ---
  const torsoPivot = new THREE.Group();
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
    [0.068, 0.468],
  ], 28);
  geometries.push(chestGeo);
  const chestMesh = new THREE.Mesh(chestGeo, shirtMat);
  chestMesh.scale.set(1.06, 1.0, 0.72);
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
  collarRing.scale.set(1.04, 0.96, 1.0);
  collarRing.position.set(0, 0.462, 0.004);
  torsoPivot.add(collarRing);

  const trapGeo = new THREE.SphereGeometry(0.115, 20, 12);
  geometries.push(trapGeo);
  const trap = new THREE.Mesh(trapGeo, shirtMat);
  trap.scale.set(1.42, 0.36, 0.86);
  trap.position.set(0, 0.432, -0.004);
  torsoPivot.add(trap);

  // --- NECK & HEAD ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.48, 0.006);
  torsoPivot.add(headPivot);

  const neckGeo = new THREE.CylinderGeometry(0.056, 0.064, 0.1, 18);
  geometries.push(neckGeo);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.set(0, 0.026, -0.002);
  headPivot.add(neck);

  const headGroup = new THREE.Group();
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
    [0.001, 0.125],
  ], 24);
  geometries.push(headGeo);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.scale.set(0.95, 1.0, 1.06);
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

  // --- ARMS (PLAIN TAN SHORT SLEEVES + BARE ARMS + UNARMED HANDS) ---
  function buildArm(side: 'left' | 'right'): {
    shoulderPivot: THREE.Group;
    elbowPivot: THREE.Group;
  } {
    const sign = side === 'left' ? 1 : -1;
    const shoulderPivot = new THREE.Group();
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
      [0.064, 0.0],
      [0.05, 0.02],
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
      [0.052, -0.165],
    ], 16);
    geometries.push(upperArmSkinGeo);
    const upperArmSkin = new THREE.Mesh(upperArmSkinGeo, skinMat);
    shoulderPivot.add(upperArmSkin);

    const elbowPivot = new THREE.Group();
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
      [0.04, 0.0],
    ], 16);
    geometries.push(forearmGeo);
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    elbowPivot.add(forearm);

    const hand = buildUnarmedHand(side, skinMat, geometries);
    hand.position.set(0, -0.258, 0.002);
    elbowPivot.add(hand);

    return { shoulderPivot, elbowPivot };
  }

  const leftArm = buildArm('left');
  const rightArm = buildArm('right');

  // --- LEGS (CAMOUFLAGE BDU PANTS + BROWN COMBAT BOOTS) ---
  function buildLeg(side: 'left' | 'right'): {
    hipPivot: THREE.Group;
    kneePivot: THREE.Group;
    anklePivot: THREE.Group;
    soleProbe: THREE.Object3D;
    heelProbe: THREE.Object3D;
    toeProbe: THREE.Object3D;
  } {
    const sign = side === 'left' ? 1 : -1;
    const hipPivot = new THREE.Group();
    hipPivot.position.set(sign * HIP_OFFSET_X, HIP_OFFSET_Y, 0);
    bodyRoot.add(hipPivot);

    const hipCapGeo = new THREE.SphereGeometry(0.09, 16, 12);
    geometries.push(hipCapGeo);
    const hipCap = new THREE.Mesh(hipCapGeo, camoPantsMat);
    hipCap.scale.set(1.0, 0.96, 1.02);
    hipCap.position.set(0, 0.005, 0);
    hipPivot.add(hipCap);

    const thighGeo = createOrganicLimbGeometry([
      [0.073, -0.405],
      [0.077, -0.34],
      [0.088, -0.19],
      [0.094, -0.06],
      [0.09, 0.0],
    ], 22);
    geometries.push(thighGeo);
    const thigh = new THREE.Mesh(thighGeo, camoPantsMat);
    thigh.scale.set(0.98, 1, 1.04);
    hipPivot.add(thigh);

    // Flat sewn cargo pocket on outer thigh (cloth pocket with flap — NOT a holster)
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

    const kneePivot = new THREE.Group();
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
      [0.073, 0.0],
    ], 22);
    geometries.push(shinGeo);
    const shin = new THREE.Mesh(shinGeo, camoPantsMat);
    shin.scale.set(0.98, 1, 1.04);
    kneePivot.add(shin);

    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -SHIN_LEN, 0);
    kneePivot.add(anklePivot);

    const { bootGroup, soleProbe, heelProbe, toeProbe } = buildBoot(
      side,
      bootLeatherMat,
      bootDarkLeatherMat,
      soleMat,
      laceMat,
      eyeletMat,
      geometries,
    );
    anklePivot.add(bootGroup);

    return { hipPivot, kneePivot, anklePivot, soleProbe, heelProbe, toeProbe };
  }

  const leftLeg = buildLeg('left');
  const rightLeg = buildLeg('right');

  enableShadows(bodyRoot, true, true);

  // Per-foot soft radial contact shadow planes resting slightly above ground disc (y = 0.003)
  const contactGeo = new THREE.PlaneGeometry(0.36, 0.48);
  contactGeo.rotateX(-Math.PI * 0.5);
  geometries.push(contactGeo);

  const leftContactShadow = new THREE.Mesh(contactGeo, shadowMat.clone());
  leftContactShadow.position.set(HIP_OFFSET_X, 0.003, 0.03);
  leftContactShadow.renderOrder = 1;
  materials.push(leftContactShadow.material as THREE.Material);
  group.add(leftContactShadow);

  const rightContactShadow = new THREE.Mesh(contactGeo, shadowMat.clone());
  rightContactShadow.position.set(-HIP_OFFSET_X, 0.003, 0.03);
  rightContactShadow.renderOrder = 1;
  materials.push(rightContactShadow.material as THREE.Material);
  group.add(rightContactShadow);

  // Stateful animation clock so mode switches and pause/resume never jump or glitch
  let animTime = 0;
  let walkCycleTime = 0.72 * STRIDE_PERIOD; // starts mid-lift so first rendered frame immediately showcases lifted foot!
  let autoCycleTime = 0;
  let walkBlend = 1; // 1 = walking, 0 = standing/idle
  let currentPhase: AnimationPhase = 'WALKING';

  const applyPose = (dtSeconds: number, mode: ControlMode): AnimationPhase => {
    const safeDt = Math.min(Math.max(dtSeconds, 0), 0.1);
    animTime += safeDt;

    // Determine target phase from mode
    let targetPhase: AnimationPhase;
    if (mode === 'walking') {
      targetPhase = 'WALKING';
    } else if (mode === 'standing') {
      targetPhase = 'STANDING / IDLE';
    } else {
      autoCycleTime = (autoCycleTime + safeDt) % AUTO_CYCLE_DURATION;
      targetPhase = autoCycleTime < WALK_DURATION ? 'WALKING' : 'STANDING / IDLE';
    }
    currentPhase = targetPhase;

    const targetBlend = targetPhase === 'WALKING' ? 1 : 0;
    // Crisp smooth blend between standing and walking (~0.24s)
    const blendRate = targetBlend === 1 ? 8.0 : 7.0;
    walkBlend = THREE.MathUtils.damp(walkBlend, targetBlend, blendRate, safeDt);
    if (Math.abs(walkBlend - targetBlend) < 0.002) {
      walkBlend = targetBlend;
    }

    // Advance stride phase whenever walking or still blending out
    if (walkBlend > 0.01) {
      walkCycleTime += safeDt * Math.max(0.35, walkBlend);
    }

    const cyclePhaseL = (walkCycleTime / STRIDE_PERIOD) % 1;
    const cyclePhaseR = ((walkCycleTime / STRIDE_PERIOD) + 0.5) % 1;
    const theta = cyclePhaseL * Math.PI * 2;

    // --- 1. Analytical IK targets for WALKING (real lifted swing + steady linear stance) ---
    const targetL = sampleWalkLegTarget(cyclePhaseL);
    const targetR = sampleWalkLegTarget(cyclePhaseR);

    // Subtle body bob synced to stance: lowest at double-support/heel-strike, highest at mid-stance
    // Peak bob stays safely below max straight-leg reach so knees NEVER snap straight!
    const bobWave = -Math.cos(theta * 2); // -1 at p=0/0.5 (double support), +1 at p=0.25/0.75 (mid-stance)
    const walkHipWorldY = 0.896 + bobWave * 0.018; // 0.878 to 0.914 (3.6cm crisp vertical bob)

    // Lateral weight shift toward the planted stance foot
    const stanceShiftX = Math.sin(theta) * 0.022;
    const walkHipYaw = Math.sin(theta) * 0.072;
    const walkHipRoll = Math.cos(theta) * 0.028;

    // Standing targets (feet cleanly together flat on ground)
    const standHipWorldY = 0.935;
    const standAnkleY = -BOOT_SOLE_Y; // 0.115

    // Blend hip world height and ankle targets smoothly between walking & standing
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

    // Subtle natural toe-out
    const footYawOut = THREE.MathUtils.lerp(0.085, 0.035, walkBlend);
    const stanceHipZ = THREE.MathUtils.lerp(0.012, 0.0, walkBlend);

    leftLeg.hipPivot.rotation.set(ikL.hipX, footYawOut, -stanceHipZ);
    leftLeg.kneePivot.rotation.set(ikL.kneeX, 0, 0);
    leftLeg.anklePivot.rotation.set(ikL.ankleX, 0, 0);

    rightLeg.hipPivot.rotation.set(ikR.hipX, -footYawOut, stanceHipZ);
    rightLeg.kneePivot.rotation.set(ikR.kneeX, 0, 0);
    rightLeg.anklePivot.rotation.set(ikR.ankleX, 0, 0);

    // --- 2. OPPOSITE ARM SWING (left arm swings forward when right leg swings forward) ---
    // sin(theta) peaks at p=0.25 (left leg mid-stance / right leg swinging forward) -> left arm swings FORWARD (-rx)
    const armPhase = Math.sin(theta - 0.15);
    const walkShoulderXL = -armPhase * 0.44;
    const walkShoulderXR = armPhase * 0.44;
    const walkElbowL = -0.22 - Math.max(0, -walkShoulderXL) * 0.62;
    const walkElbowR = -0.22 - Math.max(0, -walkShoulderXR) * 0.62;

    // Idle breathing & subtle natural head movement
    const breathWave = Math.sin(animTime * 2.1);
    const idleChestScale = 1.0 + breathWave * 0.018;
    const idleHeadYaw = Math.sin(animTime * 0.95) * 0.16;
    const idleHeadPitch = Math.sin(animTime * 0.72 + 0.5) * 0.04;
    const idleHeadRoll = Math.sin(animTime * 0.58) * 0.03;
    const idleSwayX = Math.sin(animTime * 0.85) * 0.008;

    const armOutZ = THREE.MathUtils.lerp(0.085, 0.068, walkBlend) + breathWave * 0.01 * (1 - walkBlend);
    leftArm.shoulderPivot.rotation.set(THREE.MathUtils.lerp(0.03, walkShoulderXL, walkBlend), 0, armOutZ);
    rightArm.shoulderPivot.rotation.set(THREE.MathUtils.lerp(0.03, walkShoulderXR, walkBlend), 0, -armOutZ);
    leftArm.elbowPivot.rotation.set(THREE.MathUtils.lerp(-0.14, walkElbowL, walkBlend), 0, 0);
    rightArm.elbowPivot.rotation.set(THREE.MathUtils.lerp(-0.14, walkElbowR, walkBlend), 0, 0);

    // --- 3. TORSO COUNTER-ROTATION, WEIGHT SHIFT, HEAD STABILIZATION ---
    const walkTorsoYaw = -Math.sin(theta) * 0.105;
    const walkTorsoLean = 0.05;
    const walkHeadYaw = Math.sin(theta) * 0.035;
    const walkHeadPitch = -0.025;

    bodyRoot.position.set(
      THREE.MathUtils.lerp(idleSwayX, stanceShiftX, walkBlend),
      hipWorldY - HIP_OFFSET_Y + breathWave * 0.003 * (1 - walkBlend),
      0,
    );
    bodyRoot.rotation.set(
      0,
      THREE.MathUtils.lerp(0, walkHipYaw, walkBlend),
      THREE.MathUtils.lerp(0, walkHipRoll, walkBlend),
    );
    torsoPivot.rotation.set(
      THREE.MathUtils.lerp(0.01, walkTorsoLean, walkBlend),
      THREE.MathUtils.lerp(0, walkTorsoYaw, walkBlend),
      THREE.MathUtils.lerp(idleSwayX * 1.4, -walkHipRoll * 0.9, walkBlend),
    );
    chestMesh.scale.set(1.06 * idleChestScale, 1.0, 0.72 * (1 + breathWave * 0.022));

    headPivot.rotation.set(
      THREE.MathUtils.lerp(idleHeadPitch, walkHeadPitch, walkBlend),
      THREE.MathUtils.lerp(idleHeadYaw, walkHeadYaw, walkBlend),
      THREE.MathUtils.lerp(idleHeadRoll, -walkHipRoll * 0.45, walkBlend),
    );

    // --- 4. EXACT WORLD GROUNDING (guarantees planted heel/sole/toe touches y = 0.0 without ever sinking!) ---
    group.updateMatrixWorld(true);
    leftLeg.heelProbe.getWorldPosition(_leftHeelWorld);
    leftLeg.toeProbe.getWorldPosition(_leftToeWorld);
    rightLeg.heelProbe.getWorldPosition(_rightHeelWorld);
    rightLeg.toeProbe.getWorldPosition(_rightToeWorld);

    const minWorldY = Math.min(_leftHeelWorld.y, _leftToeWorld.y, _rightHeelWorld.y, _rightToeWorld.y);
    bodyRoot.position.y -= minWorldY;
    group.updateMatrixWorld(true);

    // --- 5. SOFT CONTACT SHADOWS TRACKING EXACT BOOT HEIGHT (strong under planted foot, faint under lifted foot) ---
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

    (leftContactShadow.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(0.72 - leftGroundGap * 2.8, 0.12, 0.72);
    (rightContactShadow.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(0.72 - rightGroundGap * 2.8, 0.12, 0.72);

    return currentPhase;
  };

  // Render initial mid-stride lifted-foot pose cleanly
  applyPose(0, 'auto');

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
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
    },
  };
}
