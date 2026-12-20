import * as THREE from 'three';
import { buildMP6, type MP6Rig } from './rifle';
import type { SergeantTextures } from './textures';

export type AnimationPhase = 'MARCH' | 'POINT / MOVE OUT' | 'ATTACK' | 'AIM / SHOOT';

export interface SquadRig {
  group: THREE.Group;
  /** Advance animation by deltaSeconds and return the active display phase. */
  update: (deltaSeconds: number) => AnimationPhase;
  /** Smoothly transition to a phase index (0..3) and either hold it or auto-loop. */
  setPhase: (phaseIndex: number, autoLoop?: boolean) => void;
  setAutoLoop: (autoLoop: boolean) => void;
  setPaused: (paused: boolean) => void;
  getPhaseIndex: () => number;
  /** Shadow anchor positions (world X/Z) for each of the 4 characters. */
  readonly shadowAnchors: THREE.Vector3[];
  readonly boundingWidth: number;
  readonly boundingHeight: number;
  readonly centerX: number;
  readonly centerY: number;
  readonly frontZ: number;
  dispose: () => void;
}

// 4 phases x 3.0s each = 12.0s continuous squad loop
const PHASE_DURATION = 3.0;
const POSE_BLEND_DURATION = 0.42;
const MOVE_TRANSITION_DURATION = 1.25;

// Shared procedural gait cycle parameters (used by Sergeant + all 3 squad soldiers)
const GAIT_STANCE_END = 0.56; // 56% planted stance, 44% lifted swing
const GAIT_HALF_STRIDE = 0.33; // 0.66m per step, 1.32m per full L+R cycle (model space)
const GAIT_LIFT_HEIGHT = 0.17; // clear visible boot lift above floor during swing
const GAIT_MARCH_CYCLE_HZ = 0.9; // ~108 steps/min authoritative military march
const FOOT_SOLE_Y = 0.085;
const FOOT_TOE_Z = 0.172;
const FOOT_HEEL_Z = 0.082;
const HIP_OFFSET_X = 0.118;
const HIP_OFFSET_Y = -0.045;

// Rapid automatic-fire burst offsets inside AIM / SHOOT phase
const SERGEANT_SHOTS = [0.46, 0.58, 0.7, 0.82, 1.56, 1.68, 1.8, 1.92];
const TROOPER_SHOT_SETS = [
  [0.54, 0.66, 0.78, 1.48, 1.6, 1.72, 1.84],
  [0.42, 0.54, 0.66, 0.78, 1.62, 1.74, 1.86],
  [0.62, 0.74, 0.86, 1.52, 1.64, 1.76],
];

// Segment lengths (scaled cleanly by character scale)
const THIGH_LEN = 0.43;
const SHIN_LEN = 0.41;
const UPPER_ARM_LEN = 0.295;
const FOREARM_LEN = 0.285;

// Pre-allocated scratch math objects (zero allocations inside render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vPerp = new THREE.Vector3();
const _vSide = new THREE.Vector3();
const _vX = new THREE.Vector3();
const _vY = new THREE.Vector3();
const _vZ = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _parentInvQuat = new THREE.Quaternion();
const _qTemp = new THREE.Quaternion();
const _qTemp2 = new THREE.Quaternion();
const _euler = new THREE.Euler();

const _soleL = new THREE.Vector3();
const _soleR = new THREE.Vector3();
const _heelL = new THREE.Vector3();
const _heelR = new THREE.Vector3();
const _toeL = new THREE.Vector3();
const _toeR = new THREE.Vector3();
const _kneeLPt = new THREE.Vector3();

const _shoulderW = new THREE.Vector3();
const _elbowW = new THREE.Vector3();
const _sideW = new THREE.Vector3();
const _targetR = new THREE.Vector3();
const _targetL = new THREE.Vector3();
const _poleR = new THREE.Vector3();
const _poleL = new THREE.Vector3();

interface PoseState {
  pelvisPos: THREE.Vector3;
  pelvisRot: THREE.Vector3;
  spineRot: THREE.Vector3;
  neckRot: THREE.Vector3;
  lHipRot: THREE.Vector3;
  lKneeX: number;
  lAnkleRot: THREE.Vector3;
  rHipRot: THREE.Vector3;
  rKneeX: number;
  rAnkleRot: THREE.Vector3;
  gunPos: THREE.Vector3;
  gunQuat: THREE.Quaternion;
  rHandPointMode: number;
  rPointTarget: THREE.Vector3;
  rPole: THREE.Vector3;
  lPole: THREE.Vector3;
  lCarrySingleMode: number;
  lArmFreeMode: number;
  lFreeHandTarget: THREE.Vector3;
  browRaise: number;
  browTilt: number; // Positive value angles INNER brow corners DOWN (serious/determined!)
}

function createPoseState(): PoseState {
  return {
    pelvisPos: new THREE.Vector3(),
    pelvisRot: new THREE.Vector3(),
    spineRot: new THREE.Vector3(),
    neckRot: new THREE.Vector3(),
    lHipRot: new THREE.Vector3(),
    lKneeX: 0,
    lAnkleRot: new THREE.Vector3(),
    rHipRot: new THREE.Vector3(),
    rKneeX: 0,
    rAnkleRot: new THREE.Vector3(),
    gunPos: new THREE.Vector3(),
    gunQuat: new THREE.Quaternion(),
    rHandPointMode: 0,
    rPointTarget: new THREE.Vector3(),
    rPole: new THREE.Vector3(),
    lPole: new THREE.Vector3(),
    lCarrySingleMode: 0,
    lArmFreeMode: 0,
    lFreeHandTarget: new THREE.Vector3(0.28, 1.15, 0.05),
    browRaise: 0,
    browTilt: 0.24,
  };
}

const _poseMove = createPoseState();
const _poseOut = createPoseState();

function copyPoseState(src: PoseState, dst: PoseState) {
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

function smoothstep01(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function blendPoses(a: PoseState, b: PoseState, t: number, out: PoseState) {
  out.pelvisPos.lerpVectors(a.pelvisPos, b.pelvisPos, t);
  out.pelvisRot.lerpVectors(a.pelvisRot, b.pelvisRot, t);
  out.spineRot.lerpVectors(a.spineRot, b.spineRot, t);
  out.neckRot.lerpVectors(a.neckRot, b.neckRot, t);
  out.lHipRot.lerpVectors(a.lHipRot, b.lHipRot, t);
  out.lKneeX = THREE.MathUtils.lerp(a.lKneeX, b.lKneeX, t);
  out.lAnkleRot.lerpVectors(a.lAnkleRot, b.lAnkleRot, t);
  out.rHipRot.lerpVectors(a.rHipRot, b.rHipRot, t);
  out.rKneeX = THREE.MathUtils.lerp(a.rKneeX, b.rKneeX, t);
  out.rAnkleRot.lerpVectors(a.rAnkleRot, b.rAnkleRot, t);
  out.gunPos.lerpVectors(a.gunPos, b.gunPos, t);
  out.gunQuat.slerpQuaternions(a.gunQuat, b.gunQuat, t);
  out.rHandPointMode = THREE.MathUtils.lerp(a.rHandPointMode, b.rHandPointMode, t);
  out.rPointTarget.lerpVectors(a.rPointTarget, b.rPointTarget, t);
  out.rPole.lerpVectors(a.rPole, b.rPole, t).normalize();
  out.lPole.lerpVectors(a.lPole, b.lPole, t).normalize();
  out.lCarrySingleMode = THREE.MathUtils.lerp(a.lCarrySingleMode, b.lCarrySingleMode, t);
  out.lArmFreeMode = THREE.MathUtils.lerp(a.lArmFreeMode, b.lArmFreeMode, t);
  out.lFreeHandTarget.lerpVectors(a.lFreeHandTarget, b.lFreeHandTarget, t);
  out.browRaise = THREE.MathUtils.lerp(a.browRaise, b.browRaise, t);
  out.browTilt = THREE.MathUtils.lerp(a.browTilt, b.browTilt, t);
}

function setGunQuatLooking(
  dirX: number,
  dirY: number,
  dirZ: number,
  upX: number,
  upY: number,
  upZ: number,
  rollRad: number,
  out: THREE.Quaternion,
) {
  _vZ.set(dirX, dirY, dirZ).normalize();
  _vSide.set(upX, upY, upZ);
  _vX.crossVectors(_vSide, _vZ).normalize();
  _vY.crossVectors(_vZ, _vX).normalize();
  _mat4.makeBasis(_vX, _vY, _vZ);
  out.setFromRotationMatrix(_mat4);
  if (Math.abs(rollRad) > 1e-4) {
    _qTemp2.setFromAxisAngle(_vZ, rollRad);
    out.premultiply(_qTemp2);
  }
}

function alignBoneDownY(
  bone: THREE.Object3D,
  worldDir: THREE.Vector3,
  worldSideHint: THREE.Vector3,
) {
  _vY.copy(worldDir).normalize().negate();
  _vZ.crossVectors(worldSideHint, _vY);
  if (_vZ.lengthSq() < 1e-6) {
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

function solveArmIK(
  shoulder: THREE.Object3D,
  elbow: THREE.Object3D,
  len1: number,
  len2: number,
  targetWorld: THREE.Vector3,
  poleWorld: THREE.Vector3,
  sideHintWorld: THREE.Vector3,
) {
  shoulder.parent!.updateMatrixWorld(true);
  shoulder.getWorldPosition(_shoulderW);

  _vDir.subVectors(targetWorld, _shoulderW);
  const maxReach = len1 + len2 - 0.006;
  const minReach = Math.abs(len1 - len2) + 0.05;
  const dist = THREE.MathUtils.clamp(_vDir.length(), minReach, maxReach);
  if (_vDir.lengthSq() < 1e-8) {
    _vDir.set(0, -1, 0);
  } else {
    _vDir.normalize();
  }

  const proj = poleWorld.dot(_vDir);
  _vPerp.copy(poleWorld).addScaledVector(_vDir, -proj);
  if (_vPerp.lengthSq() < 1e-6) {
    _vPerp.set(0, -1, -0.3);
    const p2 = _vPerp.dot(_vDir);
    _vPerp.addScaledVector(_vDir, -p2);
  }
  _vPerp.normalize();

  const cosA = THREE.MathUtils.clamp(
    (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist),
    -1,
    1,
  );
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

  _elbowW
    .copy(_shoulderW)
    .addScaledVector(_vDir, len1 * cosA)
    .addScaledVector(_vPerp, len1 * sinA);

  _vA.subVectors(_elbowW, _shoulderW);
  alignBoneDownY(shoulder, _vA, sideHintWorld);
  shoulder.updateMatrixWorld(true);

  _vB.subVectors(targetWorld, _elbowW);
  alignBoneDownY(elbow, _vB, sideHintWorld);
  elbow.updateMatrixWorld(true);
}

/** Shared materials created once and reused across the Sergeant + 3 squad soldiers. */
interface SharedMaterials {
  camo: THREE.MeshStandardMaterial;
  oliveAccent: THREE.MeshStandardMaterial;
  patchBack: THREE.MeshStandardMaterial;
  gold: THREE.MeshPhysicalMaterial;
  belt: THREE.MeshStandardMaterial;
  buckleMetal: THREE.MeshStandardMaterial;
  pouch: THREE.MeshStandardMaterial;
  bootLeather: THREE.MeshStandardMaterial;
  bootSole: THREE.MeshStandardMaterial;
  lace: THREE.MeshStandardMaterial;
  beret: THREE.MeshStandardMaterial;
  beretBand: THREE.MeshStandardMaterial;
  helmetTrim: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  hair: THREE.MeshStandardMaterial;
  sclera: THREE.MeshStandardMaterial;
  iris: THREE.MeshStandardMaterial;
  catchlight: THREE.MeshBasicMaterial;
  mouth: THREE.MeshStandardMaterial;
  glove: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createSharedMaterials(textures: SergeantTextures): SharedMaterials {
  const camo = new THREE.MeshStandardMaterial({
    map: textures.camoColor,
    bumpMap: textures.camoBump,
    bumpScale: 0.012,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });
  const oliveAccent = new THREE.MeshStandardMaterial({
    color: 0x3b442b,
    roughness: 0.84,
    metalness: 0.04,
    flatShading: true,
  });
  const patchBack = new THREE.MeshStandardMaterial({
    color: 0x181b16,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xf4c44e,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
    emissive: 0x452d00,
    emissiveIntensity: 0.16,
    flatShading: false,
  });
  const belt = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.62,
    metalness: 0.14,
    flatShading: true,
  });
  const buckleMetal = new THREE.MeshStandardMaterial({
    color: 0xc8ced6,
    roughness: 0.2,
    metalness: 0.94,
    flatShading: false,
  });
  const pouch = new THREE.MeshStandardMaterial({
    color: 0x1f2328,
    roughness: 0.82,
    metalness: 0.06,
    flatShading: true,
  });
  const bootLeather = new THREE.MeshStandardMaterial({
    color: 0x17191d,
    roughness: 0.42,
    metalness: 0.15,
    flatShading: true,
  });
  const bootSole = new THREE.MeshStandardMaterial({
    color: 0x0f1114,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });
  const lace = new THREE.MeshStandardMaterial({
    color: 0x35393f,
    roughness: 0.88,
    metalness: 0.04,
  });
  const beret = new THREE.MeshStandardMaterial({
    color: 0x15171b,
    roughness: 0.88,
    metalness: 0.03,
    flatShading: true,
  });
  const beretBand = new THREE.MeshStandardMaterial({
    color: 0x101215,
    roughness: 0.36,
    metalness: 0.22,
    flatShading: true,
  });
  const helmetTrim = new THREE.MeshStandardMaterial({
    color: 0x262d1e,
    roughness: 0.72,
    metalness: 0.12,
    flatShading: true,
  });
  const skin = new THREE.MeshStandardMaterial({
    color: 0xd4a17a,
    roughness: 0.7,
    metalness: 0.02,
    flatShading: false, // smooth rounded head surface!
  });
  const hair = new THREE.MeshStandardMaterial({
    color: 0x231c17,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
  });
  const sclera = new THREE.MeshStandardMaterial({
    color: 0xf4f2ee,
    roughness: 0.32,
    metalness: 0.0,
  });
  const iris = new THREE.MeshStandardMaterial({
    color: 0x1a1d22,
    roughness: 0.14,
    metalness: 0.08,
  });
  const catchlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mouth = new THREE.MeshStandardMaterial({
    color: 0x76473a,
    roughness: 0.78,
    metalness: 0.0,
  });
  const glove = new THREE.MeshStandardMaterial({
    color: 0x1d2024,
    roughness: 0.78,
    metalness: 0.06,
    flatShading: true,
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
    glove,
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
    dispose: () => all.forEach((m) => m.dispose()),
  };
}

function createChevronPatch(
  side: 1 | -1,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  mats: SharedMaterials,
): THREE.Group {
  const group = new THREE.Group();

  const plateShape = new THREE.Shape();
  plateShape.moveTo(-0.062, -0.074);
  plateShape.lineTo(0.062, -0.074);
  plateShape.lineTo(0.064, 0.028);
  plateShape.lineTo(0, 0.088);
  plateShape.lineTo(-0.064, 0.028);
  plateShape.closePath();

  const plateGeo = trackGeo(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1,
    }),
  );
  const plateMesh = new THREE.Mesh(plateGeo, mats.patchBack);
  plateMesh.castShadow = true;
  group.add(plateMesh);

  const stripeShape = new THREE.Shape();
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

  const stripeGeo = trackGeo(
    new THREE.ExtrudeGeometry(stripeShape, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.001,
      bevelSegments: 1,
    }),
  );

  for (const oy of [0.045, 0.01, -0.025]) {
    const stripe = new THREE.Mesh(stripeGeo, mats.gold);
    stripe.position.set(0, oy, 0.007);
    stripe.castShadow = false;
    group.add(stripe);
  }

  // Angled ~50 degrees toward the front camera so all three gold stripes read vividly head-on
  group.rotation.y = side === 1 ? Math.PI / 2 - 0.88 : -Math.PI / 2 + 0.88;
  return group;
}

function createCombatBoot(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  mats: SharedMaterials,
): THREE.Group {
  const boot = new THREE.Group();

  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.056, -0.085);
  soleShape.lineTo(0.056, -0.085);
  soleShape.lineTo(0.06, 0.11);
  soleShape.lineTo(0.044, 0.175);
  soleShape.lineTo(-0.044, 0.175);
  soleShape.lineTo(-0.06, 0.11);
  soleShape.closePath();

  const soleGeo = trackGeo(
    new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 1,
    }),
  );
  soleGeo.rotateX(Math.PI / 2);
  const sole = new THREE.Mesh(soleGeo, mats.bootSole);
  sole.position.y = -0.051;
  boot.add(sole);

  const heel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.108, 0.022, 0.085)),
    mats.bootSole,
  );
  heel.position.set(0, -0.068, -0.045);
  boot.add(heel);

  for (let i = 0; i < 3; i++) {
    const lug = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.122, 0.014, 0.026)),
      mats.bootSole,
    );
    lug.position.set(0, -0.077, 0.04 + i * 0.042);
    boot.add(lug);
  }

  const upperShape = new THREE.Shape();
  upperShape.moveTo(-0.052, -0.07);
  upperShape.lineTo(0.052, -0.07);
  upperShape.lineTo(0.054, 0.095);
  upperShape.lineTo(0.038, 0.16);
  upperShape.lineTo(-0.038, 0.16);
  upperShape.lineTo(-0.054, 0.095);
  upperShape.closePath();

  const upperGeo = trackGeo(
    new THREE.ExtrudeGeometry(upperShape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.006,
      bevelSegments: 1,
    }),
  );
  upperGeo.rotateX(Math.PI / 2);
  const upper = new THREE.Mesh(upperGeo, mats.bootLeather);
  upper.position.y = 0.008;
  boot.add(upper);

  const toeCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.092, 0.054, 0.072)),
    mats.bootLeather,
  );
  toeCap.position.set(0, -0.025, 0.128);
  toeCap.rotation.x = 0.24;
  boot.add(toeCap);

  const shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.062, 0.165, 8)),
    mats.bootLeather,
  );
  shaft.position.set(0, 0.058, -0.014);
  boot.add(shaft);

  const tongue = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.044, 0.145, 0.022)),
    mats.bootSole,
  );
  tongue.position.set(0, 0.052, 0.044);
  tongue.rotation.x = -0.14;
  boot.add(tongue);

  const laceGeo = trackGeo(new THREE.BoxGeometry(0.054, 0.009, 0.012));
  for (let i = 0; i < 4; i++) {
    const lace = new THREE.Mesh(laceGeo, mats.lace);
    lace.position.set(0, 0.008 + i * 0.032, 0.056 - i * 0.004);
    boot.add(lace);
  }

  return boot;
}

/**
 * Builds the rounder, sculpted military head (NOT boxy!) with a serious,
 * commanding expression: strong downward-angled dark eyebrows, focused eyes,
 * defined nose, and straight firm closed horizontal mouth.
 */
function buildSeriousHead(
  headgear: 'beret' | 'helmet',
  isDetailed: boolean,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  mats: SharedMaterials,
): { head: THREE.Group; eyebrows: THREE.Mesh[] } {
  const head = new THREE.Group();
  head.position.set(0, 0.112, 0.008);

  // Clearly rounder, wider sphere-based skull (zero flat vertical sides!)
  const cranium = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.132, isDetailed ? 20 : 14, isDetailed ? 16 : 12)),
    mats.skin,
  );
  cranium.scale.set(1.06, 0.99, 1.02);
  cranium.position.set(0, 0.068, 0);
  head.add(cranium);

  // Soft rounded cheeks & jaw blended smoothly beneath the round skull
  const jaw = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.106, isDetailed ? 16 : 12, isDetailed ? 12 : 9)),
    mats.skin,
  );
  jaw.scale.set(1.06, 0.8, 0.96);
  jaw.position.set(0, -0.022, 0.014);
  head.add(jaw);

  // Subtle soft rounded chin
  const chin = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.044, 10, 8)),
    mats.skin,
  );
  chin.scale.set(1.22, 0.72, 0.9);
  chin.position.set(0, -0.068, 0.064);
  head.add(chin);

  // Close-cropped dark hair hugging the back of the rounded skull
  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.131, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    mats.hair,
  );
  hairCap.scale.set(1.05, 0.97, 1.02);
  hairCap.position.set(0, 0.072, -0.012);
  hairCap.rotation.x = -0.4;
  head.add(hairCap);

  // Small rounded ears seated naturally on the curved sides
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.027, 8, 7)),
      mats.skin,
    );
    ear.scale.set(0.54, 1.08, 0.78);
    ear.position.set(side * 0.136, 0.052, -0.004);
    head.add(ear);
  }

  // Enlarged, darkened serious facial features for crisp mobile readability
  const eyebrows: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    // side = -1 (right brow) needs NEGATIVE Z rotation so inner (+X) corner drops DOWN toward nose
    // side = +1 (left brow) needs POSITIVE Z rotation so inner (-X) corner drops DOWN toward nose
    const eyebrow = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.064, 0.021, 0.022)),
      mats.hair,
    );
    eyebrow.position.set(side * 0.047, 0.098, 0.125);
    eyebrow.rotation.y = side * -0.26;
    eyebrow.rotation.z = side * 0.28;
    head.add(eyebrow);
    eyebrows.push(eyebrow);

    // Focused high-contrast eyes
    const eyeWhite = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.023, 10, 8)),
      mats.sclera,
    );
    eyeWhite.scale.set(1.18, 0.64, 0.5);
    eyeWhite.position.set(side * 0.046, 0.067, 0.125);
    eyeWhite.rotation.y = side * -0.22;
    head.add(eyeWhite);

    const pupil = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0135, 8, 7)),
      mats.iris,
    );
    pupil.scale.set(0.95, 1.0, 0.48);
    pupil.position.set(side * 0.045, 0.067, 0.133);
    head.add(pupil);

    if (isDetailed) {
      const catchlight = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.0045, 6, 5)),
        mats.catchlight,
      );
      catchlight.position.set(side * 0.045 + 0.004, 0.071, 0.138);
      head.add(catchlight);
    }
  }

  // Defined rounded nose bridge + tip
  const noseBridge = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.013, 0.019, 0.052, 8)),
    mats.skin,
  );
  noseBridge.position.set(0, 0.042, 0.133);
  noseBridge.rotation.x = 0.26;
  head.add(noseBridge);

  const noseTip = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.022, 8, 7)),
    mats.skin,
  );
  noseTip.scale.set(1.06, 0.78, 0.92);
  noseTip.position.set(0, 0.02, 0.144);
  head.add(noseTip);

  // Straight firm closed dark horizontal mouth (readable serious look at mobile size)
  const mouthLine = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.068, 0.014, 0.016)),
    mats.mouth,
  );
  mouthLine.position.set(0, -0.012, 0.128);
  head.add(mouthLine);

  // --- Headgear: Low Flat Tilted Disc Beret (Sergeant) OR Fitted Camo Helmet (Soldiers) ---
  if (headgear === 'beret') {
    const beretGroup = new THREE.Group();
    beretGroup.position.set(-0.014, 0.144, -0.004);
    beretGroup.rotation.set(-0.06, 0.04, -0.22);
    head.add(beretGroup);

    // Slim snug rim band hugging the round skull
    const beretBand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.126, 0.124, 0.019, 20)),
      mats.beretBand,
    );
    beretBand.scale.set(1.06, 1.0, 1.06);
    beretGroup.add(beretBand);

    // Low flat disc crown (only ~3cm thick — NOT tall or pointy!)
    const beretDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.148, 0.132, 0.03, 22)),
      mats.beret,
    );
    beretDisc.scale.set(1.12, 1.0, 1.08);
    beretDisc.position.set(-0.022, 0.022, 0);
    beretDisc.rotation.z = -0.08;
    beretGroup.add(beretDisc);

    // Soft flat rounded lid so silhouette stays sleek and low
    const beretTop = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.148, 18, 10)),
      mats.beret,
    );
    beretTop.scale.set(1.12, 0.16, 1.08);
    beretTop.position.set(-0.022, 0.035, 0);
    beretTop.rotation.z = -0.08;
    beretGroup.add(beretTop);

    // Subtle draped right overhang nestled close against temple
    const beretFlap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.082, 10, 8)),
      mats.beret,
    );
    beretFlap.scale.set(1.08, 0.34, 1.15);
    beretFlap.position.set(-0.106, 0.014, -0.004);
    beretFlap.rotation.z = -0.45;
    beretGroup.add(beretFlap);

    // Crisp beret flash & gold sergeant cap badge on front of low disc
    const beretFlash = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.044, 0.04, 0.012)),
      mats.patchBack,
    );
    beretFlash.position.set(0.056, 0.02, 0.132);
    beretFlash.rotation.y = 0.36;
    beretFlash.rotation.x = -0.18;
    beretGroup.add(beretFlash);

    const capBadge = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.017, 0)),
      mats.gold,
    );
    capBadge.scale.set(0.9, 1.12, 0.42);
    capBadge.position.set(0.059, 0.021, 0.14);
    capBadge.rotation.y = 0.36;
    beretGroup.add(capBadge);
  } else {
    // Camo tactical helmet refitted snugly onto the wider rounder head
    const helmetGroup = new THREE.Group();
    helmetGroup.position.set(0, 0.102, -0.004);
    helmetGroup.rotation.x = -0.06;
    head.add(helmetGroup);

    const shell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.152, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      mats.camo,
    );
    shell.scale.set(1.08, 0.94, 1.08);
    helmetGroup.add(shell);

    const rim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.15, 0.012, 6, 16)),
      mats.helmetTrim,
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.08, 1.07, 1.0);
    rim.position.y = 0.004;
    helmetGroup.add(rim);

    const mount = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.044, 0.036, 0.02)),
      mats.pouch,
    );
    mount.position.set(0, 0.056, 0.152);
    mount.rotation.x = -0.35;
    helmetGroup.add(mount);

    const band = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.15, 0.153, 0.018, 16)),
      mats.oliveAccent,
    );
    band.scale.set(1.08, 1.0, 1.07);
    band.position.y = 0.028;
    helmetGroup.add(band);

    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.012, 0.135, 0.014)),
        mats.helmetTrim,
      );
      strap.position.set(side * 0.118, -0.066, 0.022);
      strap.rotation.z = side * -0.22;
      strap.rotation.x = -0.16;
      helmetGroup.add(strap);
    }
  }

  return { head, eyebrows };
}

interface SoldierRig {
  root: THREE.Group;
  model: THREE.Group;
  weapon: MP6Rig;
  scale: number;
  shadowAnchor: THREE.Vector3;
  applyPose: (pose: PoseState, flashStrength: number, shotIdx: number, phaseT: number) => void;
  dispose: () => void;
}

interface SoldierConfig {
  role: 'sergeant' | 'trooper';
  scale: number;
  headgear: 'beret' | 'helmet';
  hasChevrons: boolean;
}

function buildSoldierRig(
  config: SoldierConfig,
  textures: SergeantTextures,
  mats: SharedMaterials,
): SoldierRig {
  const root = new THREE.Group();
  const model = new THREE.Group();
  model.scale.setScalar(config.scale);
  root.add(model);

  const geometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Pelvis + Duty Belt + Metal Buckle + Pouches
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  model.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.185, 0.168, 0.21, 8)),
    mats.camo,
  );
  pelvisMesh.scale.set(1.16, 1.0, 0.78);
  pelvisMesh.position.y = 0.02;
  pelvis.add(pelvisMesh);

  const beltGroup = new THREE.Group();
  beltGroup.position.set(0, 0.105, 0);
  pelvis.add(beltGroup);

  const beltStrap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.205, 0.205, 0.072, 10)),
    mats.belt,
  );
  beltStrap.scale.set(1.14, 1.0, 0.79);
  beltGroup.add(beltStrap);

  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, 0, 0.168);
  beltGroup.add(buckleGroup);
  buckleGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.098, 0.076, 0.018)), mats.buckleMetal));
  buckleGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.044, 0.022)), mats.belt));
  buckleGroup.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.056, 0.028)), mats.buckleMetal));

  const createPouch = (w: number, h: number, d: number, x: number, z: number, ry: number) => {
    const p = new THREE.Group();
    p.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mats.pouch));
    const flap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.008, h * 0.36, d + 0.008)), mats.belt);
    flap.position.y = h * 0.34;
    p.add(flap);
    const snap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.018, 0.012)), mats.buckleMetal);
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

  // Spine & Camo Jacket
  const spine = new THREE.Group();
  spine.position.set(0, 0.13, 0);
  pelvis.add(spine);

  const jacketSkirt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.198, 0.215, 0.13, 8)), mats.camo);
  jacketSkirt.scale.set(1.13, 1.0, 0.78);
  jacketSkirt.position.y = 0.03;
  spine.add(jacketSkirt);

  const chest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.238, 0.19, 0.42, 8)), mats.camo);
  chest.scale.set(1.14, 1.0, 0.74);
  chest.position.y = 0.27;
  spine.add(chest);

  const placket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.44, 0.02)), mats.oliveAccent);
  placket.position.set(0, 0.26, 0.165);
  spine.add(placket);

  const buttonGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 6));
  buttonGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(buttonGeo, mats.belt);
    btn.position.set(0, 0.1 + i * 0.1, 0.177);
    spine.add(btn);
  }

  for (const side of [-1, 1]) {
    const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.105, 0.11, 0.022)), mats.oliveAccent);
    pocket.position.set(side * 0.115, 0.305, 0.16);
    pocket.rotation.y = side * 0.18;
    pocket.rotation.z = side * -0.05;
    spine.add(pocket);

    const pFlap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.032, 0.028)), mats.camo);
    pFlap.position.set(side * 0.115, 0.352, 0.165);
    pFlap.rotation.y = side * 0.18;
    spine.add(pFlap);
  }

  const isSergeantInsignia =
    config.role === 'sergeant' && config.headgear === 'beret' && config.hasChevrons;

  if (isSergeantInsignia) {
    const rankPin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.054, 0.018, 0.01)), mats.gold);
    rankPin.position.set(0.115, 0.388, 0.166);
    rankPin.rotation.y = 0.18;
    spine.add(rankPin);
  }

  for (const side of [-1, 1]) {
    const epaulette = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.022, 0.054)), mats.oliveAccent);
    epaulette.position.set(side * 0.185, 0.482, 0);
    epaulette.rotation.z = side * -0.16;
    spine.add(epaulette);

    if (isSergeantInsignia) {
      const epButton = new THREE.Mesh(buttonGeo, mats.gold);
      epButton.position.set(side * 0.138, 0.492, 0);
      spine.add(epButton);
    }
  }

  const collarRing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.112, 0.132, 0.068, 8)), mats.oliveAccent);
  collarRing.position.set(0, 0.495, -0.005);
  spine.add(collarRing);

  // Neck & Serious Rounder Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.515, 0.008);
  spine.add(neck);

  const neckCyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.066, 0.076, 0.088, 8)), mats.skin);
  neckCyl.position.y = 0.036;
  neck.add(neckCyl);

  const { head: realHead, eyebrows: realBrows } = buildSeriousHead(
    config.headgear,
    config.role === 'sergeant',
    trackGeo,
    mats,
  );
  neck.add(realHead);

  // Legs
  interface LegRig {
    hip: THREE.Group;
    knee: THREE.Group;
    ankle: THREE.Group;
    soleCenter: THREE.Vector3;
    heelPoint: THREE.Vector3;
    toePoint: THREE.Vector3;
    kneeRestPt: THREE.Vector3;
  }

  const createLeg = (side: 1 | -1): LegRig => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.118, -0.045, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.104, 0.088, THIGH_LEN, 8)), mats.camo);
    thigh.position.y = -THIGH_LEN * 0.5;
    hip.add(thigh);

    const cargoPocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.026, 0.16, 0.115)), mats.oliveAccent);
    cargoPocket.position.set(side * 0.095, -0.22, 0.008);
    hip.add(cargoPocket);

    const knee = new THREE.Group();
    knee.position.set(0, -THIGH_LEN, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.108, 0.1, 0.042)), mats.pouch);
    kneeCap.position.set(0, -0.005, 0.072);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.084, SHIN_LEN * 0.85, 8)), mats.camo);
    shin.position.y = -SHIN_LEN * 0.42;
    knee.add(shin);

    const blouseFold = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.094, 0.08, 0.068, 8)), mats.camo);
    blouseFold.position.y = -SHIN_LEN + 0.095;
    knee.add(blouseFold);

    const ankle = new THREE.Group();
    ankle.position.set(0, -SHIN_LEN, 0);
    knee.add(ankle);

    ankle.add(createCombatBoot(trackGeo, mats));

    return {
      hip,
      knee,
      ankle,
      soleCenter: new THREE.Vector3(0, -0.085, 0.03),
      heelPoint: new THREE.Vector3(0, -0.085, -0.082),
      toePoint: new THREE.Vector3(0, -0.085, 0.172),
      kneeRestPt: new THREE.Vector3(0, -0.055, 0.072),
    };
  };

  const leftLeg = createLeg(1);
  const rightLeg = createLeg(-1);

  // Arms
  interface ArmRig {
    shoulder: THREE.Group;
    elbow: THREE.Group;
    hand: THREE.Group;
    pointFinger?: THREE.Group;
  }

  const createArm = (side: 1 | -1): ArmRig => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.258, 0.435, -0.004);
    spine.add(shoulder);

    const deltoid = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.082, 8, 6)), mats.camo);
    deltoid.scale.set(0.95, 1.05, 0.92);
    deltoid.position.set(side * 0.006, -0.02, 0);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.078, 0.068, UPPER_ARM_LEN, 8)), mats.camo);
    upperArm.position.y = -UPPER_ARM_LEN * 0.5;
    shoulder.add(upperArm);

    // Strictly Sergeant-only: three large front-angled gold chevrons on each upper sleeve
    if (isSergeantInsignia) {
      const chevrons = createChevronPatch(side, trackGeo, mats);
      chevrons.position.set(side * 0.056, -0.112, 0.052);
      shoulder.add(chevrons);
    }

    const elbow = new THREE.Group();
    elbow.position.set(0, -UPPER_ARM_LEN, 0);
    shoulder.add(elbow);

    elbow.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 7, 5)), mats.camo));

    const forearm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.056, FOREARM_LEN * 0.88, 8)), mats.camo);
    forearm.position.y = -FOREARM_LEN * 0.44;
    elbow.add(forearm);

    const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.058, 0.052, 0.042, 8)), mats.oliveAccent);
    cuff.position.y = -FOREARM_LEN + 0.036;
    elbow.add(cuff);

    const hand = new THREE.Group();
    hand.position.set(0, -FOREARM_LEN, 0);
    elbow.add(hand);

    hand.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.072, 0.054)), mats.glove)).position.y = -0.022;
    const knuckles = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.032, 0.062)), mats.belt);
    knuckles.position.set(0, -0.034, 0.018);
    hand.add(knuckles);

    const thumb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.024, 0.042, 0.026)), mats.glove);
    thumb.position.set(side * -0.036, -0.014, 0.022);
    thumb.rotation.z = side * 0.45;
    hand.add(thumb);

    let pointFinger: THREE.Group | undefined;
    if (side === -1 && config.role === 'sergeant') {
      pointFinger = new THREE.Group();
      pointFinger.position.set(0.02, -0.044, 0.01);
      const fingerSeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0115, 0.0145, 0.112, 6)), mats.glove);
      fingerSeg.position.y = -0.056;
      pointFinger.add(fingerSeg);
      const fingerTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0115, 6, 5)), mats.glove);
      fingerTip.position.y = -0.112;
      pointFinger.add(fingerTip);
      hand.add(pointFinger);
    }

    return { shoulder, elbow, hand, pointFinger };
  };

  const leftArm = createArm(1);
  const rightArm = createArm(-1);

  model.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const weapon = buildMP6(textures.muzzleFlash);
  model.add(weapon.group);

  const shadowAnchor = new THREE.Vector3();

  function applyPose(pose: PoseState, flashStrength: number, shotIdx: number, phaseT: number) {
    pelvis.position.copy(pose.pelvisPos);
    pelvis.rotation.set(pose.pelvisRot.x, pose.pelvisRot.y, pose.pelvisRot.z);
    spine.rotation.set(pose.spineRot.x, pose.spineRot.y, pose.spineRot.z);
    neck.rotation.set(pose.neckRot.x, pose.neckRot.y, pose.neckRot.z);

    // Serious commanding brows: positive side * browTilt angles INNER corners DOWN!
    realBrows[0].position.y = 0.095 + pose.browRaise;
    realBrows[1].position.y = 0.095 + pose.browRaise;
    realBrows[0].rotation.z = -1 * pose.browTilt; // Sergeant's right brow (-X)
    realBrows[1].rotation.z = 1 * pose.browTilt; // Sergeant's left brow (+X)

    leftLeg.hip.rotation.set(pose.lHipRot.x, pose.lHipRot.y, pose.lHipRot.z);
    leftLeg.knee.rotation.set(pose.lKneeX, 0, 0);
    leftLeg.ankle.rotation.set(pose.lAnkleRot.x, pose.lAnkleRot.y, pose.lAnkleRot.z);

    rightLeg.hip.rotation.set(pose.rHipRot.x, pose.rHipRot.y, pose.rHipRot.z);
    rightLeg.knee.rotation.set(pose.rKneeX, 0, 0);
    rightLeg.ankle.rotation.set(pose.rAnkleRot.x, pose.rAnkleRot.y, pose.rAnkleRot.z);

    // Ground-locking pass in character world space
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

    // Place MP6 smoothly inside character model space
    weapon.group.position.copy(pose.gunPos);
    weapon.group.quaternion.copy(pose.gunQuat);
    root.updateMatrixWorld(true);

    // Transform IK hints from model-local space into world space
    const s = config.scale;
    _sideW.set(1, 0, 0).applyQuaternion(spine.getWorldQuaternion(_qTemp2)).normalize();

    _targetR.copy(weapon.rightGripLocal).applyMatrix4(weapon.group.matrixWorld);
    _vA.copy(pose.rPointTarget).multiplyScalar(s).add(root.position);
    _vA.y += model.position.y * s;
    _targetR.lerp(_vA, pose.rHandPointMode);
    _poleR.copy(pose.rPole);
    solveArmIK(
      rightArm.shoulder,
      rightArm.elbow,
      UPPER_ARM_LEN * s,
      FOREARM_LEN * s,
      _targetR,
      _poleR,
      _sideW,
    );

    _vA.copy(weapon.leftGripLocal).applyMatrix4(weapon.group.matrixWorld);
    _vB.copy(weapon.leftCarryGripLocal).applyMatrix4(weapon.group.matrixWorld);
    _targetL.lerpVectors(_vA, _vB, pose.lCarrySingleMode);
    if (pose.lArmFreeMode > 0.001) {
      _vA.copy(pose.lFreeHandTarget).multiplyScalar(s).add(root.position);
      _vA.y += model.position.y * s;
      _targetL.lerp(_vA, pose.lArmFreeMode);
    }
    _poleL.copy(pose.lPole);
    solveArmIK(
      leftArm.shoulder,
      leftArm.elbow,
      UPPER_ARM_LEN * s,
      FOREARM_LEN * s,
      _targetL,
      _poleL,
      _sideW,
    );

    if (rightArm.pointFinger) {
      const p = pose.rHandPointMode;
      rightArm.pointFinger.visible = p > 0.25;
      rightArm.pointFinger.scale.set(0.85 + p * 0.35, 0.6 + p * 0.72, 0.85 + p * 0.35);
      rightArm.pointFinger.rotation.x = THREE.MathUtils.lerp(1.1, 0.0, p);
    }

    rightArm.hand.rotation.set(
      THREE.MathUtils.lerp(0.18, 0.0, pose.rHandPointMode),
      0,
      THREE.MathUtils.lerp(-0.1, 0.0, pose.rHandPointMode),
    );
    const lHoldRx = THREE.MathUtils.lerp(-0.32, 0.14, pose.lCarrySingleMode);
    const lHoldRz = THREE.MathUtils.lerp(0.16, 0.06, pose.lCarrySingleMode);
    leftArm.hand.rotation.set(
      THREE.MathUtils.lerp(lHoldRx, 0.0, pose.lArmFreeMode),
      0,
      THREE.MathUtils.lerp(lHoldRz, 0.0, pose.lArmFreeMode),
    );

    if (flashStrength > 0.01) {
      weapon.muzzleFlashGroup.visible = true;
      weapon.muzzleFlashGroup.rotation.z = ((shotIdx + 1) * 2.1 + phaseT * 32) % (Math.PI * 2);
      const sc = 0.6 + flashStrength * 0.66;
      weapon.muzzleFlashGroup.scale.set(sc, sc, 0.72 + flashStrength * 0.52);
      weapon.muzzleLight.intensity = flashStrength * (config.role === 'sergeant' ? 9.5 : 6.0);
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
    },
  };
}

// --- Shared Pose Evaluators ---
function computeBurstRecoil(phaseT: number, shots: number[]): { kick: number; flash: number; shotIdx: number } {
  let kick = 0;
  let flash = 0;
  let shotIdx = -1;
  for (let i = 0; i < shots.length; i++) {
    const dt = phaseT - shots[i];
    if (dt >= 0 && dt < 0.16) {
      const snap = smoothstep01(dt / 0.02);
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

/**
 * Computes exact foot trajectory (z, ankleY, footPitch) in model space for a single leg
 * at normalized gait phase p in [0, 1):
 * - [0.00, 0.08): Heel strike -> foot flat (heel pinned at y=0, toe lowers from dorsiflexion)
 * - [0.08, 0.39): Mid-stance flat plant (constant backward ground speed -> ZERO skating!)
 * - [0.39, 0.56): Push-off / toe-off (toe pinned at y=0, heel lifts with plantar-flexion)
 * - [0.56, 1.00): Swing phase (high clear arc, dorsiflexed clearance, extends into heel strike)
 */
const _footSample = { z: 0, ankleY: FOOT_SOLE_Y, footPitch: 0 };

function sampleGaitFoot(pRaw: number, halfStride: number, liftHeight: number) {
  const p = ((pRaw % 1) + 1) % 1;
  let z: number;
  let footPitch: number;
  let ankleY: number;

  if (p < GAIT_STANCE_END) {
    const t = p / GAIT_STANCE_END;
    z = halfStride * (1 - 2 * t);
    if (p < 0.08) {
      const w = smoothstep01(p / 0.08);
      footPitch = -0.26 * (1 - w); // dorsiflexion (toe UP) at heel strike
      ankleY = FOOT_SOLE_Y * Math.cos(footPitch) - FOOT_HEEL_Z * Math.sin(footPitch);
    } else if (p < 0.39) {
      footPitch = 0;
      ankleY = FOOT_SOLE_Y;
    } else {
      const w = smoothstep01((p - 0.39) / (GAIT_STANCE_END - 0.39));
      footPitch = 0.48 * w; // plantar-flexion (heel UP, toe pinned on floor)
      ankleY = FOOT_SOLE_Y * Math.cos(footPitch) + FOOT_TOE_Z * Math.sin(footPitch);
    }
  } else {
    const s = (p - GAIT_STANCE_END) / (1 - GAIT_STANCE_END);
    z = -halfStride + 2 * halfStride * smoothstep01(s);
    if (s < 0.22) {
      const w = smoothstep01(s / 0.22);
      footPitch = 0.48 * (1 - w) + 0.18 * w;
    } else if (s < 0.72) {
      const w = smoothstep01((s - 0.22) / 0.5);
      footPitch = 0.18 * (1 - w) + -0.2 * w;
    } else {
      const w = smoothstep01((s - 0.72) / 0.28);
      footPitch = -0.2 * (1 - w) + -0.26 * w;
    }
    const baseAnkleY =
      footPitch >= 0
        ? FOOT_SOLE_Y * Math.cos(footPitch) + FOOT_TOE_Z * Math.sin(footPitch)
        : FOOT_SOLE_Y * Math.cos(footPitch) - FOOT_HEEL_Z * Math.sin(footPitch);
    ankleY = baseAnkleY + liftHeight * Math.pow(Math.sin(s * Math.PI), 0.76);
  }

  _footSample.z = z;
  _footSample.ankleY = ankleY;
  _footSample.footPitch = footPitch;
  return _footSample;
}

/** Exact analytical 2-bone sagittal leg IK (positive kneeX folds shin backward). */
function solveSagittalLegIK(
  hipY: number,
  hipZ: number,
  ankleY: number,
  ankleZ: number,
  footPitch: number,
  hipOut: THREE.Vector3,
  ankleOut: THREE.Vector3,
  outSide: 1 | -1,
): number {
  const dz = ankleZ - hipZ;
  const dy = ankleY - hipY;
  const maxReach = THIGH_LEN + SHIN_LEN - 0.002;
  const dist = THREE.MathUtils.clamp(Math.hypot(dz, dy), 0.28, maxReach);

  const cosAlpha = THREE.MathUtils.clamp(
    (THIGH_LEN * THIGH_LEN + dist * dist - SHIN_LEN * SHIN_LEN) / (2 * THIGH_LEN * dist),
    -1,
    1,
  );
  const alpha = Math.acos(cosAlpha);

  const cosBeta = THREE.MathUtils.clamp(
    (THIGH_LEN * THIGH_LEN + SHIN_LEN * SHIN_LEN - dist * dist) / (2 * THIGH_LEN * SHIN_LEN),
    -1,
    1,
  );
  const kneeX = Math.PI - Math.acos(cosBeta);
  const targetAngle = Math.atan2(dz, -dy);
  const hipX = -(targetAngle + alpha);
  const ankleX = footPitch - hipX - kneeX;

  hipOut.set(hipX, outSide * 0.04, outSide * 0.025);
  ankleOut.set(ankleX, 0, outSide * -0.025);
  return kneeX;
}

/**
 * Shared procedural walk/march cycle used by the Sergeant AND all 3 squad soldiers.
 * cycleU is normalized gait phase [0, 1): u=0 is right-foot heel strike.
 * strideScale (0..1) allows shorter tactical steps while preserving full knee lift.
 */
function evalSharedWalkGait(
  cycleU: number,
  strideScale: number,
  liftHeight: number,
  leanX: number,
  includeArms: boolean,
  out: PoseState,
) {
  const uR = ((cycleU % 1) + 1) % 1;
  const uL = (uR + 0.5) % 1;
  const halfStride = GAIT_HALF_STRIDE * strideScale;
  const twoPiU = Math.PI * 2 * uR;

  // Opposite-phase harmonic locked directly to actual forward/lifted thigh lead:
  // Peak RIGHT knee forward occurs near uR=0.90 -> swing = +0.98 (LEFT arm forward, RIGHT arm back).
  // Peak LEFT knee forward occurs near uR=0.40  -> swing = -0.98 (LEFT arm back/down, RIGHT arm forward).
  const swing = Math.cos(Math.PI * 2 * (uR - 0.93));
  // Twice-per-cycle body bob: low at loading/double support, high at mid-stance/passing
  const bob = Math.cos(4 * Math.PI * (uR - 0.28));

  const pelX = -Math.sin(twoPiU) * 0.026; // subtle weight shift onto planted stance leg
  const pelY = 0.938 + bob * 0.022;
  const pelRotY = swing * 0.1 * strideScale; // +Y moves right hip (-X) forward (+Z)
  const pelRotZ = -Math.sin(twoPiU) * 0.036; // slight hip drop on swing side

  out.pelvisPos.set(pelX, pelY, 0);
  out.pelvisRot.set(0, pelRotY, pelRotZ);

  // Spine counter-rotates against hips so shoulders visibly twist opposite the legs
  const spineRotY = -swing * 0.19 * strideScale;
  const spineRotZ = -pelRotZ * 0.65;
  out.spineRot.set(leanX + Math.abs(Math.cos(twoPiU)) * 0.02, spineRotY, spineRotZ);

  // Stable head cancels body yaw, roll, and bob pitch so eyes stay locked straight ahead
  out.neckRot.set(-leanX * 0.72, -(pelRotY + spineRotY), -(pelRotZ + spineRotZ) * 0.85);

  const hipY = pelY + HIP_OFFSET_Y;
  const sinPelY = Math.sin(pelRotY);
  const rHipZ = HIP_OFFSET_X * sinPelY;
  const lHipZ = -HIP_OFFSET_X * sinPelY;

  const rFoot = sampleGaitFoot(uR, halfStride, liftHeight);
  out.rKneeX = solveSagittalLegIK(
    hipY,
    rHipZ,
    rFoot.ankleY,
    rFoot.z,
    rFoot.footPitch,
    out.rHipRot,
    out.rAnkleRot,
    -1,
  );

  const lFoot = sampleGaitFoot(uL, halfStride, liftHeight);
  out.lKneeX = solveSagittalLegIK(
    hipY,
    lHipZ,
    lFoot.ankleY,
    lFoot.z,
    lFoot.footPitch,
    out.lHipRot,
    out.lAnkleRot,
    1,
  );

  if (includeArms) {
    // FREE LEFT ARM swings BIG & clearly opposite the lifted leg:
    // forward & up toward camera when RIGHT leg lifts/steps forward; back/down at hip when LEFT leg lifts/steps forward.
    out.lArmFreeMode = 1;
    out.lCarrySingleMode = 0;
    out.lFreeHandTarget.set(
      0.28 - Math.max(0, swing) * 0.06 + Math.max(0, -swing) * 0.03,
      1.08 + Math.max(0, swing) * 0.24 - Math.max(0, -swing) * 0.01 + bob * 0.014,
      0.01 + swing * 0.33,
    );
    out.lPole.set(0.38, -0.82, -0.44).normalize();

    // MP6-BEARING RIGHT ARM counter-swings opposite the left arm (smaller arc, carried at right side)
    out.gunPos.set(-0.33, 1.12 - swing * 0.055 + bob * 0.014, 0.12 - swing * 0.1);
    setGunQuatLooking(
      0.08,
      -0.32 - swing * 0.11,
      0.937,
      0,
      1,
      0,
      -0.06 + swing * 0.04,
      out.gunQuat,
    );
    out.rHandPointMode = 0;
    out.rPointTarget.set(-0.18, 1.3, 0.45);
    out.rPole.set(-0.42, -0.84, -0.34).normalize();
    out.browRaise = 0;
    out.browTilt = 0.24;
  }
}

function evalMarchPose(cycleU: number, out: PoseState) {
  evalSharedWalkGait(cycleU, 1.0, GAIT_LIFT_HEIGHT, 0.055, true, out);
}

function evalTrooperMoveOutPose(phaseT: number, phaseOffset: number, out: PoseState) {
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

  // Two-handed tactical low-ready carry aimed forward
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

function evalTrooperAttackPose(phaseT: number, phaseOffset: number, out: PoseState) {
  const tense = Math.sin(phaseT * 6.0 + phaseOffset) * 0.012;
  out.pelvisPos.set(0, 0.77 + tense, 0.04);
  out.pelvisRot.set(0, -0.14, 0.01);
  out.spineRot.set(0.28 + tense * 0.4, -0.1, 0.02);
  out.neckRot.set(-0.24, 0.2, 0.02);

  // Low aggressive attack stance leaning strongly forward
  out.lHipRot.set(-0.66, 0.12, 0.07);
  out.lKneeX = 0.84;
  out.lAnkleRot.set(-0.18, 0, -0.07);

  out.rHipRot.set(0.38, -0.22, -0.07);
  out.rKneeX = 0.34;
  out.rAnkleRot.set(-0.72, 0, 0.07);

  // MP6 raised high-ready aimed forward toward camera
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

function evalSergeantPointMoveOutPose(phaseT: number, out: PoseState) {
  const pump1 = Math.exp(-Math.pow((phaseT - 0.72) * 5.0, 2));
  const pump2 = Math.exp(-Math.pow((phaseT - 1.65) * 5.0, 2));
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

  // MP6 held down in LEFT hand at side
  out.gunPos.set(0.345, 1.01 + pump * 0.016, 0.08);
  setGunQuatLooking(0.1, -0.28, 0.955, 0.18, 0.98, 0, 0.06, out.gunQuat);

  // Commanding forward diagonal point (~28 deg off camera axis) with downward elbow pole
  // so upper arm & forearm form one straight thrusting line toward the move-out direction.
  out.rHandPointMode = 1;
  out.rPointTarget.set(-0.48 - pump * 0.025, 1.56 + pump * 0.05, 0.54 + pump * 0.055);
  out.rPole.set(-0.12, -0.98, -0.12).normalize();
  out.lPole.set(0.85, -0.5, -0.35).normalize();
  out.lCarrySingleMode = 1;
  out.lArmFreeMode = 0;
  out.browRaise = -0.002;
  out.browTilt = 0.28;
}

function evalSergeantAttackPose(phaseT: number, out: PoseState) {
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

  // MP6 gripped in LEFT hand raised ready at flank
  out.gunPos.set(0.36, 1.15 + tense, 0.22);
  setGunQuatLooking(0.05, 0.1, 0.994, 0.14, 0.99, 0, 0.08, out.gunQuat);

  // Diagonal outward-and-upward target-designation point
  out.rHandPointMode = 1;
  out.rPointTarget.set(-0.51, 1.43 + tense, 0.6);
  out.rPole.set(-0.76, -0.62, -0.18).normalize();
  out.lPole.set(0.75, -0.75, -0.25).normalize();
  out.lCarrySingleMode = 1;
  out.lArmFreeMode = 0;
  out.browRaise = -0.008;
  out.browTilt = 0.34;
}

function evalAimShootStandingPose(kick: number, out: PoseState) {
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
  _euler.set(-kick * 0.08, 0.02, -0.02, 'YXZ');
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

function evalAimShootKneelingPose(kick: number, out: PoseState) {
  // Varied low kneeling tactical firing stance (distinct silhouette for squad soldiers!)
  out.pelvisPos.set(0, 0.58 - kick * 0.008, 0);
  out.pelvisRot.set(0, -0.22, 0.02);
  out.spineRot.set(0.11 - kick * 0.04, -0.14, 0.04);
  out.neckRot.set(0.01 - kick * 0.025, 0.34, 0.13);

  // Left foot planted flat forward (~90 deg bend)
  out.lHipRot.set(-1.35, 0.14, 0.05);
  out.lKneeX = 1.35;
  out.lAnkleRot.set(0.0, 0, -0.05);

  // Right leg dropped back kneeling low
  out.rHipRot.set(0.28, -0.2, -0.05);
  out.rKneeX = 1.32;
  out.rAnkleRot.set(-0.55, 0, 0.05);

  const recoilBack = kick * 0.05;
  const recoilRise = kick * 0.011;
  out.gunPos.set(-0.125, 1.21 + recoilRise, 0.23 - recoilBack);
  _euler.set(-kick * 0.075, 0.02, -0.02, 'YXZ');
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

// Four distinct staggered lateral lanes so all 4 characters remain clearly visible
// and unoccluded in every phase on both portrait phones and desktop viewports.
// Order: [Sergeant, Trooper0 (Right), Trooper1 (Far Left), Trooper2 (Mid-Left Rear)]
const FORMATIONS: Array<Array<[number, number]>> = [
  // 0: MARCH (staggered wedge; Sergeant front-center, all 4 heads & chests open)
  [
    [-0.14, 0.38],
    [-0.84, -0.24],
    [1.02, -0.24],
    [0.5, -0.92],
  ],
  // 1: POINT / MOVE OUT (flank troopers advance past Sergeant; rear trooper in open lane)
  [
    [-0.14, 0.16],
    [-0.9, 0.72],
    [1.06, 0.68],
    [0.52, -0.28],
  ],
  // 2: ATTACK (wider forward staggered attack stance with zero overlap)
  [
    [-0.14, 0.12],
    [-0.94, 0.96],
    [1.08, 0.92],
    [0.54, -0.2],
  ],
  // 3: AIM / SHOOT (kneeling flanks + standing Sergeant & rear-lane trooper)
  [
    [-0.14, 0.15],
    [-0.9, 0.84],
    [1.04, 0.8],
    [0.52, -0.22],
  ],
];

const PHASE_LABELS: AnimationPhase[] = [
  'MARCH',
  'POINT / MOVE OUT',
  'ATTACK',
  'AIM / SHOOT',
];

export function buildSquad(textures: SergeantTextures): SquadRig {
  const group = new THREE.Group();
  group.name = 'SergeantSquad';

  const mats = createSharedMaterials(textures);

  const sergeant = buildSoldierRig(
    { role: 'sergeant', scale: 1.06, headgear: 'beret', hasChevrons: true },
    textures,
    mats,
  );
  const troopers: SoldierRig[] = [
    buildSoldierRig({ role: 'trooper', scale: 0.94, headgear: 'helmet', hasChevrons: false }, textures, mats),
    buildSoldierRig({ role: 'trooper', scale: 0.94, headgear: 'helmet', hasChevrons: false }, textures, mats),
    buildSoldierRig({ role: 'trooper', scale: 0.92, headgear: 'helmet', hasChevrons: false }, textures, mats),
  ];

  const allSoldiers = [sergeant, ...troopers];
  allSoldiers.forEach((s) => group.add(s.root));

  // Small crisp cadence offsets (in gait cycles) so the whole squad marches essentially in step
  const squadGaitOffsets = [0, 0.025, -0.02, 0.035];
  const trooperAimKneels = [true, true, false]; // Both forward flank troopers kneel so Sergeant & T2 stand clearly behind!

  const snapshotPoses = allSoldiers.map(() => createPoseState());
  const targetPoses = allSoldiers.map(() => createPoseState());
  const currentPoses = allSoldiers.map(() => createPoseState());
  const fromPositions: Array<[number, number]> = FORMATIONS[0].map(([x, z]) => [x, z]);
  const prevPositions: Array<[number, number]> = FORMATIONS[0].map(([x, z]) => [x, z]);
  // Start at uR=0.88 so initial frame shows right knee lifted forward + left free arm pumped forward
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

  function evalSoldierPhasePose(
    soldierIdx: number,
    targetPhaseIdx: number,
    localPhaseT: number,
    continuousElapsed: number,
    out: PoseState,
  ) {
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

  function beginTransition(nextPhaseIdx: number, nextPhaseT: number) {
    const clampedIdx = Math.max(0, Math.min(3, nextPhaseIdx));
    for (let i = 0; i < allSoldiers.length; i++) {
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
    for (let i = 0; i < allSoldiers.length; i++) {
      const soldier = allSoldiers[i];

      // 1. Smooth position travel from captured coordinates to active formation slot
      const [currX, currZ] = FORMATIONS[phaseIdx][i];
      const moveRatio = hasActiveTransition
        ? smoothstep01(moveElapsed / MOVE_TRANSITION_DURATION)
        : 1;

      const x = THREE.MathUtils.lerp(fromPositions[i][0], currX, moveRatio);
      const z = THREE.MathUtils.lerp(fromPositions[i][1], currZ, moveRatio);
      soldier.root.position.set(x, 0, z);

      // Measure actual ground displacement so planted stance foot NEVER skates!
      const ds = Math.hypot(x - prevPositions[i][0], z - prevPositions[i][1]);
      prevPositions[i][0] = x;
      prevPositions[i][1] = z;
      const instSpeed = lastDt > 1e-4 ? ds / lastDt : 0;

      // Advance gait phase matched directly to ground speed when translating,
      // or at crisp steady military march cadence when marching in place.
      if (!isPaused && lastDt > 0) {
        const strideScale = phaseIdx === 0 ? 1.0 : 0.92;
        const strideWorld = 2 * GAIT_HALF_STRIDE * strideScale * soldier.scale;
        if (phaseIdx === 0) {
          if (instSpeed > 0.14) {
            walkPhases[i] = (walkPhases[i] + (ds * GAIT_STANCE_END) / strideWorld) % 1;
          } else {
            walkPhases[i] = (walkPhases[i] + lastDt * GAIT_MARCH_CYCLE_HZ) % 1;
            // Gently resync troopers back into step with the Sergeant after formation shifts
            if (i > 0) {
              const targetU = (walkPhases[0] + squadGaitOffsets[i] + 1) % 1;
              let err = targetU - walkPhases[i];
              if (err > 0.5) err -= 1;
              if (err < -0.5) err += 1;
              walkPhases[i] = (walkPhases[i] + err * Math.min(1, lastDt * 2.2) + 1) % 1;
            }
          }
        } else if (ds > 1e-4) {
          walkPhases[i] = (walkPhases[i] + (ds * GAIT_STANCE_END) / strideWorld) % 1;
        }

        // Smooth blend factor for stepping legs during MOVE OUT / ATTACK / AIM transitions
        const moveTarget =
          phaseIdx !== 0 && hasActiveTransition && moveElapsed < MOVE_TRANSITION_DURATION
            ? smoothstep01(instSpeed / 0.16)
            : 0;
        const rate = moveTarget > moveGaitBlends[i] ? 10 : 7;
        moveGaitBlends[i] = THREE.MathUtils.lerp(
          moveGaitBlends[i],
          moveTarget,
          Math.min(1, lastDt * rate),
        );
      }

      // 2. Smooth pose blend from snapshot pose into target phase pose
      evalSoldierPhasePose(i, phaseIdx, phaseT, animTime, targetPoses[i]);
      if (hasActiveTransition && poseBlendElapsed < POSE_BLEND_DURATION) {
        const w = smoothstep01(poseBlendElapsed / POSE_BLEND_DURATION);
        blendPoses(snapshotPoses[i], targetPoses[i], w, _poseOut);
      } else {
        copyPoseState(targetPoses[i], _poseOut);
      }

      // Layer the exact same high-quality procedural walk gait onto lower body & counter-twist
      // whenever ANY soldier (Sergeant included) is walking/advancing into a new position.
      if (phaseIdx !== 0 && moveGaitBlends[i] > 0.02) {
        const gw = moveGaitBlends[i];
        const leanX = phaseIdx === 2 ? 0.16 : 0.1;
        evalSharedWalkGait(walkPhases[i], 0.92, GAIT_LIFT_HEIGHT * 0.88, leanX, false, _poseMove);
        _poseOut.lHipRot.lerp(_poseMove.lHipRot, gw);
        _poseOut.lKneeX = THREE.MathUtils.lerp(_poseOut.lKneeX, _poseMove.lKneeX, gw);
        _poseOut.lAnkleRot.lerp(_poseMove.lAnkleRot, gw);
        _poseOut.rHipRot.lerp(_poseMove.rHipRot, gw);
        _poseOut.rKneeX = THREE.MathUtils.lerp(_poseOut.rKneeX, _poseMove.rKneeX, gw);
        _poseOut.rAnkleRot.lerp(_poseOut.rAnkleRot, gw);
        _poseOut.pelvisPos.x = THREE.MathUtils.lerp(_poseOut.pelvisPos.x, _poseMove.pelvisPos.x, gw);
        _poseOut.pelvisPos.y = THREE.MathUtils.lerp(_poseOut.pelvisPos.y, _poseMove.pelvisPos.y, gw);
        _poseOut.pelvisRot.lerp(_poseMove.pelvisRot, gw * 0.85);
        _poseOut.spineRot.y = THREE.MathUtils.lerp(_poseOut.spineRot.y, _poseMove.spineRot.y, gw * 0.85);
        _poseOut.spineRot.z = THREE.MathUtils.lerp(_poseOut.spineRot.z, _poseMove.spineRot.z, gw * 0.85);
        _poseOut.neckRot.y = THREE.MathUtils.lerp(_poseOut.neckRot.y, _poseMove.neckRot.y, gw * 0.85);
      }

      copyPoseState(_poseOut, currentPoses[i]);

      // 3. Muzzle flashes & burst fire during AIM / SHOOT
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

    if (
      hasActiveTransition &&
      poseBlendElapsed >= POSE_BLEND_DURATION &&
      moveElapsed >= MOVE_TRANSITION_DURATION
    ) {
      hasActiveTransition = false;
    }
  }

  function update(deltaSeconds: number): AnimationPhase {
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

  // Initialize crisp first frame in starting MARCH formation (mid-stride, bent knees, opposite arms)
  for (let i = 0; i < allSoldiers.length; i++) {
    soldierInit(i);
  }
  function soldierInit(i: number) {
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
    setPhase: (nextIdx: number, autoLoop = false) => {
      isAutoLoop = autoLoop;
      isPaused = false;
      const clamped = Math.max(0, Math.min(3, nextIdx));
      if (clamped !== phaseIdx) {
        beginTransition(clamped, 0);
      }
      renderCurrentState();
    },
    setAutoLoop: (autoLoop: boolean) => {
      isAutoLoop = autoLoop;
    },
    setPaused: (paused: boolean) => {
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
    },
  };
}
