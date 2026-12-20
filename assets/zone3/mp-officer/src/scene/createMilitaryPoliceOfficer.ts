import * as THREE from 'three';
import { createOfficerMaterials, type OfficerMaterialSet } from './materials';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export type OfficerPhase = 'WALK' | 'AIM / SHOOT';
export type OfficerMode = 'AUTO' | 'WALK' | 'AIM';

export interface OfficerRig {
  pelvis: THREE.Group;
  spine: THREE.Group;
  chestBreath: THREE.Group;
  headGroup: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  rightAnkle: THREE.Group;
  holsteredPistol: THREE.Group;
  drawnPistol: THREE.Group;
  muzzleFlash: THREE.Group;
}

export interface OfficerModelHandle {
  root: THREE.Group;
  rig: OfficerRig;
  textures: ProceduralTextureSet;
  materials: OfficerMaterialSet;
  advance: (dt: number, mode: OfficerMode, paused: boolean) => OfficerPhase;
  dispose: () => void;
}

// Pre-allocated math helpers for zero-GC animation & 2-bone IK
const _vS = new THREE.Vector3();
const _vT = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vU = new THREE.Vector3();
const _vPole = new THREE.Vector3();
const _vOut = new THREE.Vector3();
const _vUpper = new THREE.Vector3();
const _vElbow = new THREE.Vector3();
const _vFore = new THREE.Vector3();
const _vX = new THREE.Vector3();
const _vY = new THREE.Vector3();
const _vZ = new THREE.Vector3();
const _mBasis = new THREE.Matrix4();
const _qTarget = new THREE.Quaternion();
const _qBlend = new THREE.Quaternion();
const _eTmp = new THREE.Euler(0, 0, 0, 'XYZ');

const ARM_L1 = 0.262; // shoulder -> elbow
const ARM_L2 = 0.312; // elbow -> palm center
const LEG_L1 = 0.395; // hip -> knee
const LEG_L2 = 0.295; // knee -> ankle pivot
const FOOT_SOLE_OFFSET = 0.200; // ankle pivot -> sole bottom
const FOOT_HEEL_Z = -0.070;
const FOOT_TOE_Z = 0.166;

function smoothstep01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Exact sagittal-plane 2-bone leg IK solver.
 * Places the ankle at (footZ, ankleTargetY) in world coordinates and matches exact footPitch
 * (+pitch = toe-down / toe-off, -pitch = toe-up / heel-strike) with zero floor penetration.
 */
function solveLegIK(
  hip: THREE.Group,
  knee: THREE.Group,
  ankle: THREE.Group,
  hipWorldY: number,
  footZ: number,
  footClearY: number,
  footPitch: number,
  hipRollZ: number,
): void {
  // Compute lowest point of heel/toe at requested pitch so sole rests precisely at footClearY
  const heelY = -FOOT_SOLE_OFFSET * Math.cos(footPitch) - FOOT_HEEL_Z * Math.sin(footPitch);
  const toeY = -FOOT_SOLE_OFFSET * Math.cos(footPitch) - FOOT_TOE_Z * Math.sin(footPitch);
  const ankleTargetY = footClearY + Math.max(-heelY, -toeY);

  const dy = ankleTargetY - hipWorldY; // negative (downward)
  const dz = footZ;
  const rawDist = Math.hypot(dz, dy);
  const minDist = Math.abs(LEG_L1 - LEG_L2) + 0.04;
  const maxDist = LEG_L1 + LEG_L2 - 0.008;
  const dist = THREE.MathUtils.clamp(rawDist, minDist, maxDist);

  // Law of cosines for forward-bending knee flexion
  const cosKnee = THREE.MathUtils.clamp(
    (LEG_L1 * LEG_L1 + LEG_L2 * LEG_L2 - dist * dist) / (2 * LEG_L1 * LEG_L2),
    -1,
    1,
  );
  const kneeFlex = Math.PI - Math.acos(cosKnee); // >= 0 (positive bends shin backward)

  const baseAngle = Math.atan2(dz, -dy); // angle from straight down toward +Z forward
  const cosAlpha = THREE.MathUtils.clamp(
    (LEG_L1 * LEG_L1 + dist * dist - LEG_L2 * LEG_L2) / (2 * LEG_L1 * dist),
    -1,
    1,
  );
  const alpha = Math.acos(cosAlpha);
  const thighAngle = baseAngle + alpha; // thigh leads forward toward +Z

  // Three.js right-handed +X: negative hip.x swings forward (+Z), positive knee.x bends shin back (-Z)
  const hipX = -thighAngle;
  const kneeX = kneeFlex;
  const ankleX = footPitch - (hipX + kneeX);

  hip.rotation.set(hipX, 0, hipRollZ);
  knee.rotation.set(kneeX, 0, 0);
  ankle.rotation.set(ankleX, 0, -hipRollZ * 0.7);
}

/** Evaluates one leg's exact alternating phase-based gait target (50% stance, 50% swing). */
function evalGaitFoot(
  phase01: number,
  strideHalf: number,
  liftHeight: number,
): { z: number; clearY: number; pitch: number } {
  const p = ((phase01 % 1) + 1) % 1;

  if (p < 0.5) {
    // STANCE PHASE (planted foot glides steadily backward matching stride speed — zero skating!)
    const u = p / 0.5;
    const z = THREE.MathUtils.lerp(strideHalf, -strideHalf, u);
    let pitch = 0;
    if (u < 0.16) {
      // Heel strike rolling cleanly flat
      pitch = THREE.MathUtils.lerp(-0.18, 0.0, smoothstep01(u / 0.16));
    } else if (u > 0.72) {
      // Late-stance toe-off roll
      pitch = THREE.MathUtils.lerp(0.0, 0.28, smoothstep01((u - 0.72) / 0.28));
    }
    return { z, clearY: 0, pitch };
  }

  // SWING PHASE (foot visibly lifts clear off floor with bent knee, then straightens for heel strike)
  const u = (p - 0.5) / 0.5;
  const zProg = 0.28 * u + 0.72 * smoothstep01(u);
  const z = THREE.MathUtils.lerp(-strideHalf, strideHalf, zProg);
  const clearY = liftHeight * Math.pow(Math.sin(u * Math.PI), 0.80);

  let pitch = 0;
  if (u < 0.28) {
    // Release from toe-off into level clearance
    pitch = THREE.MathUtils.lerp(0.28, -0.04, smoothstep01(u / 0.28));
  } else if (u < 0.72) {
    // Slight dorsiflexion so toes clear the ground cleanly
    pitch = THREE.MathUtils.lerp(-0.04, -0.10, (u - 0.28) / 0.44);
  } else {
    // Prepare heel strike before touching down
    pitch = THREE.MathUtils.lerp(-0.10, -0.18, smoothstep01((u - 0.72) / 0.28));
  }
  return { z, clearY, pitch };
}

/** Exact analytical 2-bone arm IK in spine local space (zero GC allocations). */
function solveArmIK(
  shoulder: THREE.Group,
  elbow: THREE.Group,
  targetInSpine: THREE.Vector3,
  elbowPoleDir: THREE.Vector3,
  outQuat: THREE.Quaternion,
): number {
  _vS.copy(shoulder.position);
  _vT.copy(targetInSpine);
  _vDir.subVectors(_vT, _vS);
  const rawDist = _vDir.length();
  const minDist = Math.abs(ARM_L1 - ARM_L2) + 0.015;
  const maxDist = ARM_L1 + ARM_L2 - 0.006;
  const dist = THREE.MathUtils.clamp(rawDist, minDist, maxDist);

  if (rawDist > 1e-5) {
    _vU.copy(_vDir).divideScalar(rawDist);
  } else {
    _vU.set(0, -1, 0);
  }

  // Clamp elbow pole perpendicular to shoulder->target line
  _vPole.copy(elbowPoleDir);
  _vOut.copy(_vPole).addScaledVector(_vU, -_vPole.dot(_vU));
  if (_vOut.lengthSq() < 1e-6) {
    _vOut.set(0, -1, 0);
  }
  _vOut.normalize();

  // Law of cosines
  const cosAlpha = THREE.MathUtils.clamp(
    (ARM_L1 * ARM_L1 + dist * dist - ARM_L2 * ARM_L2) / (2 * ARM_L1 * dist),
    -1,
    1,
  );
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
  const cosGamma = THREE.MathUtils.clamp(
    (ARM_L1 * ARM_L1 + ARM_L2 * ARM_L2 - dist * dist) / (2 * ARM_L1 * ARM_L2),
    -1,
    1,
  );
  const elbowBend = Math.PI - Math.acos(cosGamma);

  // Upper arm direction (shoulder -> elbow)
  _vUpper.copy(_vU).multiplyScalar(cosAlpha).addScaledVector(_vOut, sinAlpha).normalize();
  _vElbow.copy(_vS).addScaledVector(_vUpper, ARM_L1);

  // Forearm direction (elbow -> target)
  _vFore.copy(_vS).addScaledVector(_vU, dist).sub(_vElbow).normalize();

  // Build orthonormal shoulder basis: local -Y = upper arm, local +Z = forward bend direction
  _vY.copy(_vUpper).negate();
  _vZ.copy(_vFore).addScaledVector(_vUpper, -_vFore.dot(_vUpper));
  if (_vZ.lengthSq() < 1e-6) {
    _vZ.copy(_vOut).negate();
  }
  _vZ.normalize();
  _vX.crossVectors(_vY, _vZ).normalize();
  _vZ.crossVectors(_vX, _vY).normalize();

  _mBasis.makeBasis(_vX, _vY, _vZ);
  outQuat.setFromRotationMatrix(_mBasis);

  // Apply directly
  shoulder.quaternion.copy(outQuat);
  elbow.rotation.set(-elbowBend, 0, 0);
  return elbowBend;
}

function createRoundedPlateGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevelSize = 0.006,
  bevelThickness = 0.006,
): THREE.ExtrudeGeometry {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w * 0.45, h * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, depth - bevelThickness * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize,
    bevelThickness,
  });
  geo.center();
  return geo;
}

/** Realistic shooter's-cut ballistic vest plate silhouette. */
function createCarrierPlateGeometry(
  width: number,
  height: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const cutX = hw * 0.62;
  const cutY = hh * 0.56;
  const r = 0.022;

  const shape = new THREE.Shape();
  // Bottom edge
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  // Right edge up to shoulder cut
  shape.lineTo(hw, cutY);
  shape.quadraticCurveTo(hw, cutY + 0.025, hw - 0.015, cutY + 0.042);
  shape.lineTo(cutX, hh - 0.008);
  shape.quadraticCurveTo(cutX - 0.015, hh, cutX - 0.032, hh);
  // Top edge across chest neck cut
  shape.lineTo(-cutX + 0.032, hh);
  shape.quadraticCurveTo(-cutX + 0.015, hh, -cutX, hh - 0.008);
  shape.lineTo(-hw + 0.015, cutY + 0.042);
  shape.quadraticCurveTo(-hw, cutY + 0.025, -hw, cutY);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 0.018,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  geo.center();
  return geo;
}

/** Anatomically sculpted adult human head geometry facing +Z. */
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.1, 36, 28);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Overall adult head proportions (taller & deeper than wide)
    x *= 0.84;
    y *= 1.17;
    z *= 0.99;

    const yn = y / 0.117; // approx -1 (chin) to +1 (crown)

    // Taper jawline gently below cheekbones
    if (yn < 0.05) {
      const t = Math.min(1, (0.05 - yn) / 1.05);
      const jawTaper = 1.0 - t * 0.30;
      x *= jawTaper;
      if (z > 0) {
        // Subtle chin prominence
        z += (1 - Math.abs(x / 0.07)) * Math.sin(t * Math.PI) * 0.007;
      } else {
        // Flatten underside back of jaw toward neck
        z *= 1.0 - t * 0.28;
      }
    }

    // Subtle cheek flattening on sides
    if (yn > -0.35 && yn < 0.45 && Math.abs(x) > 0.05) {
      x *= 0.95;
    }

    // Slightly flatter face front & gentle brow prominence
    if (z > 0.02) {
      const faceMask = Math.exp(-Math.pow(x / 0.068, 2));
      if (yn > 0.18 && yn < 0.46) {
        // Brow ridge
        z += 0.0055 * faceMask * Math.sin(((yn - 0.18) / 0.28) * Math.PI);
      } else if (yn > -0.02 && yn < 0.16) {
        // Slight eye socket recess
        const eyeX = Math.exp(-Math.pow((Math.abs(x) - 0.031) / 0.022, 2));
        z -= 0.006 * eyeX * Math.sin(((yn + 0.02) / 0.18) * Math.PI);
      }
    }

    // Slight cranium fullness at back upper skull
    if (z < 0 && yn > -0.15 && yn < 0.72) {
      z -= 0.008 * Math.sin(((yn + 0.15) / 0.87) * Math.PI);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/** Defined flat-style baseball cap brim/visor projecting prominently forward along +Z. */
function createCapVisorGeometry(): THREE.BufferGeometry {
  const width = 0.194;
  const length = 0.128;
  const thickness = 0.0095;
  const geo = new THREE.BoxGeometry(width, thickness, length, 24, 1, 10);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const zn = (z + length / 2) / length; // 0 at forehead seam, 1 at front edge
    const xn = x / (width / 2); // -1 to +1

    // Classic baseball cap rounded front edge — keeps full forward projection across center
    const curveBack = Math.pow(Math.abs(xn), 2.45) * 0.030 * zn;
    z -= curveBack;

    // Very gentle flat-bill camber so the brim reads unmistakably flat & protruding from front
    const archY = -Math.pow(Math.abs(xn), 2.1) * 0.008 * (0.3 + 0.7 * zn);

    // Subtle taper at outer sides so bill looks crisp and tailored
    x *= 1.0 - zn * 0.07;

    // Nearly horizontal with just a crisp hint of downward angle
    const slopeY = -zn * 0.005;

    pos.setXYZ(i, x, y + archY + slopeY, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/** Anatomical tapered boot footprint shape in XY (extruded then rotated flat into XZ, +Z toe). */
function createTaperedFootShape(scaleX = 1.0, scaleZ = 1.0): THREE.Shape {
  const sx = (v: number) => v * scaleX;
  const sz = (v: number) => v * scaleZ;
  // In Shape coordinates: +Y maps to -Z after rotateX(-PI/2), or -Y maps to +Z.
  // We map local shape Y = -worldZ so that after rotateX(-PI/2): (x, y, z) -> (x, z, -y) = (x, z, worldZ)!
  const s = new THREE.Shape();
  // Start at back center of narrow heel (world Z = -0.070)
  s.moveTo(0, sz(0.070));
  // Outer right heel curve -> slight waist arch -> ball -> tapered rounded toe
  s.bezierCurveTo(sx(0.031), sz(0.070), sx(0.036), sz(0.044), sx(0.033), sz(0.012));
  s.bezierCurveTo(sx(0.030), sz(-0.022), sx(0.043), sz(-0.062), sx(0.041), sz(-0.098));
  s.bezierCurveTo(sx(0.038), sz(-0.132), sx(0.024), sz(-0.162), 0, sz(-0.166));
  // Mirror back along left side to heel center
  s.bezierCurveTo(sx(-0.024), sz(-0.162), sx(-0.038), sz(-0.132), sx(-0.041), sz(-0.098));
  s.bezierCurveTo(sx(-0.043), sz(-0.062), sx(-0.030), sz(-0.022), sx(-0.033), sz(0.012));
  s.bezierCurveTo(sx(-0.036), sz(0.044), sx(-0.031), sz(0.070), 0, sz(0.070));
  return s;
}

/** Slightly curved rectangular patch plane so it conforms cleanly to rounded cap front. */
function createCurvedPatchGeometry(
  width: number,
  height: number,
  curveRadius: number,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 12, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const theta = x / curveRadius;
    const nx = Math.sin(theta) * curveRadius;
    const nz = (Math.cos(theta) - 1) * curveRadius;
    // Slight vertical backward curve matching cap forehead slope
    const nyCurve = -Math.pow(y / (height * 0.5), 2) * 0.002;
    pos.setXYZ(i, nx, y, nz + nyCurve);
  }
  geo.computeVertexNormals();
  return geo;
}

function setShadowFlags(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function buildHand(materials: OfficerMaterialSet, sideSign: number): THREE.Group {
  const hand = new THREE.Group();

  // Palm sculpted rounded block
  const palm = new THREE.Mesh(createRoundedPlateGeometry(0.036, 0.082, 0.072, 0.012, 0.006, 0.006), materials.skin);
  palm.position.set(0, -0.044, 0.004);
  hand.add(palm);

  // Subtle knuckle ridge
  const knuckles = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.046, 4, 8), materials.skin);
  knuckles.rotation.x = Math.PI / 2;
  knuckles.position.set(-sideSign * 0.003, -0.082, 0.004);
  hand.add(knuckles);

  // Four gently curled fingers (index, middle, ring, pinky)
  const fingerLengths = [0.056, 0.062, 0.058, 0.045];
  const fingerZ = [0.026, 0.009, -0.008, -0.025];
  for (let f = 0; f < 4; f++) {
    const fGroup = new THREE.Group();
    fGroup.position.set(-sideSign * 0.004, -0.083, fingerZ[f]);
    fGroup.rotation.z = sideSign * 0.19; // gentle curl inward toward thigh

    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0078, fingerLengths[f] * 0.55, 4, 8), materials.skin);
    seg1.position.y = -fingerLengths[f] * 0.34;
    fGroup.add(seg1);

    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, fingerLengths[f] * 0.42, 4, 8), materials.skin);
    seg2.position.set(sideSign * 0.004, -fingerLengths[f] * 0.72, 0);
    seg2.rotation.z = sideSign * 0.25;
    fGroup.add(seg2);

    hand.add(fGroup);
  }

  // Thumb angled naturally forward/inward
  const thumb = new THREE.Group();
  thumb.position.set(-sideSign * 0.008, -0.036, 0.036);
  thumb.rotation.x = 0.46;
  thumb.rotation.z = sideSign * 0.22;
  const thumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.0092, 0.036, 4, 8), materials.skin);
  thumbMesh.position.y = -0.018;
  thumb.add(thumbMesh);
  hand.add(thumb);

  return hand;
}

function buildCombatBoot(materials: OfficerMaterialSet): THREE.Group {
  const boot = new THREE.Group();
  // Ankle pivot is at world Y = 0.20, so ground bottom of sole is local Y = -0.20

  // Continuous anatomically tapered rubber sole (local Y: -0.20 to -0.168)
  const soleShape = createTaperedFootShape(1.03, 1.02);
  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  });
  soleGeo.rotateX(-Math.PI / 2);
  // Extruded from Y=0..0.026 with bevel ±0.003 => bottom at -0.003; shift so bottom sits flush at -0.200
  const soleMesh = new THREE.Mesh(soleGeo, materials.bootSole);
  soleMesh.position.y = -0.197;
  boot.add(soleMesh);

  // Subtle low-profile heel block reinforcement tucked cleanly inside heel curve
  const heelShape = new THREE.Shape();
  heelShape.moveTo(0, 0.068);
  heelShape.bezierCurveTo(0.031, 0.068, 0.035, 0.044, 0.032, 0.014);
  heelShape.lineTo(-0.032, 0.014);
  heelShape.bezierCurveTo(-0.035, 0.044, -0.031, 0.068, 0, 0.068);
  const heelGeo = new THREE.ExtrudeGeometry(heelShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.002,
    bevelThickness: 0.002,
  });
  heelGeo.rotateX(-Math.PI / 2);
  const heelMesh = new THREE.Mesh(heelGeo, materials.bootSole);
  heelMesh.position.y = -0.198;
  boot.add(heelMesh);

  // Sleek narrower tapered leather lower vamp chassis (sits cleanly on sole)
  const vampShape = createTaperedFootShape(0.93, 0.96);
  const vampGeo = new THREE.ExtrudeGeometry(vampShape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.006,
    bevelThickness: 0.012,
  });
  vampGeo.rotateX(-Math.PI / 2);
  const vampMesh = new THREE.Mesh(vampGeo, materials.bootLeather);
  vampMesh.position.y = -0.162;
  boot.add(vampMesh);

  // Sculpted sloped instep & tapered toe dome
  const toeDome = new THREE.Mesh(new THREE.SphereGeometry(0.038, 22, 16), materials.bootLeather);
  toeDome.scale.set(0.90, 0.62, 1.56);
  toeDome.position.set(0, -0.144, 0.098);
  toeDome.rotation.x = 0.06;
  boot.add(toeDome);

  // Narrow tapered toe tip blend
  const toeTip = new THREE.Mesh(new THREE.SphereGeometry(0.029, 18, 12), materials.bootLeather);
  toeTip.scale.set(0.92, 0.64, 1.38);
  toeTip.position.set(0, -0.150, 0.130);
  boot.add(toeTip);

  // Sloped bridge from vamp up into lace shaft
  const instepBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.095, 20), materials.bootLeather);
  instepBridge.scale.set(0.84, 1.0, 1.05);
  instepBridge.position.set(0, -0.112, 0.032);
  instepBridge.rotation.x = 0.56;
  boot.add(instepBridge);

  // Contoured heel counter
  const heelCounter = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.041, 0.092, 18), materials.bootLeather);
  heelCounter.scale.set(0.88, 1.0, 1.06);
  heelCounter.position.set(0, -0.122, -0.026);
  boot.add(heelCounter);

  // Slim lace-up combat boot shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.041, 0.162, 20), materials.bootLeather);
  shaft.scale.set(0.88, 1.0, 1.04);
  shaft.position.set(0, -0.056, -0.008);
  boot.add(shaft);

  // Padded collar rim at top of boot
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 10, 22), materials.bootLeather);
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(0.88, 1.06, 1.0);
  collar.position.set(0, 0.020, -0.008);
  boot.add(collar);

  // Instep gusset & laced tongue panel
  const tongue = new THREE.Mesh(
    createRoundedPlateGeometry(0.034, 0.138, 0.015, 0.007, 0.0025, 0.0025),
    materials.bootLace,
  );
  tongue.position.set(0, -0.068, 0.038);
  tongue.rotation.x = -0.22;
  boot.add(tongue);

  // Crossed laces + subtle metal eyelets up the narrower front
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const ly = -0.116 + t * 0.110;
    const lz = 0.060 - t * 0.022;

    const laceA = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.004, 0.0045), materials.bootLace);
    laceA.position.set(0, ly, lz);
    laceA.rotation.z = 0.28;
    boot.add(laceA);

    const laceB = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.004, 0.0045), materials.bootLace);
    laceB.position.set(0, ly, lz);
    laceB.rotation.z = -0.28;
    boot.add(laceB);

    for (const s of [-1, 1]) {
      const eyelet = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 8), materials.buckleSilver);
      eyelet.rotation.x = Math.PI / 2;
      eyelet.position.set(s * 0.018, ly, lz - 0.001);
      boot.add(eyelet);
    }
  }

  return boot;
}

export function createMilitaryPoliceOfficer(maxAnisotropy: number): OfficerModelHandle {
  const textures = createProceduralTextures(maxAnisotropy);
  const materials = createOfficerMaterials(textures);

  const root = new THREE.Group();
  root.name = 'MilitaryPoliceOfficer';

  // --- PELVIS & DUTY BELT ---
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  // Sculpted trouser hips/seat
  const hipShape = new THREE.Mesh(
    createRoundedPlateGeometry(0.328, 0.15, 0.212, 0.065, 0.022, 0.022),
    materials.navyTrousers,
  );
  hipShape.position.set(0, 0.008, 0.0);
  pelvis.add(hipShape);

  // Front fly placket seam
  const flyFlap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.11, 0.008), materials.navySeamDark);
  flyFlap.position.set(0, -0.008, 0.105);
  pelvis.add(flyFlap);

  // Trouser waistband
  const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(0.156, 0.162, 0.052, 28), materials.navyTrousers);
  waistBand.scale.set(1.06, 1.0, 0.69);
  waistBand.position.set(0, 0.062, 0.0);
  pelvis.add(waistBand);

  // Black leather tactical duty belt
  const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.164, 0.165, 0.056, 32), materials.beltLeather);
  dutyBelt.scale.set(1.07, 1.0, 0.72);
  dutyBelt.position.set(0, 0.062, 0.002);
  pelvis.add(dutyBelt);

  // Belt keepers
  for (const angle of [-2.4, -0.82, 0.82, 2.4]) {
    const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.062, 0.014), materials.beltLeather);
    keeper.position.set(Math.sin(angle) * 0.175, 0.062, Math.cos(angle) * 0.120);
    keeper.rotation.y = angle;
    pelvis.add(keeper);
  }

  // Brushed silver rectangular belt buckle centered at front
  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, 0.062, 0.124);
  const bucklePlate = new THREE.Mesh(
    createRoundedPlateGeometry(0.072, 0.052, 0.014, 0.006, 0.002, 0.002),
    materials.buckleSilver,
  );
  buckleGroup.add(bucklePlate);
  const buckleInner = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, 0.016), materials.beltLeather);
  buckleGroup.add(buckleInner);
  const buckleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.036, 10), materials.buckleSilver);
  buckleBar.position.set(0.002, 0, 0.008);
  buckleGroup.add(buckleBar);
  pelvis.add(buckleGroup);

  // Right hip (-X from viewer front): Side holster with molded pistol grip
  const holsterGroup = new THREE.Group();
  holsterGroup.position.set(-0.194, 0.015, 0.006);
  holsterGroup.rotation.z = -0.08;
  holsterGroup.rotation.y = -0.14;
  const holsterHanger = new THREE.Mesh(createRoundedPlateGeometry(0.022, 0.085, 0.064, 0.006, 0.002, 0.002), materials.polymerBlack);
  holsterHanger.position.set(0.018, 0.04, 0);
  holsterGroup.add(holsterHanger);
  const holsterBody = new THREE.Mesh(createRoundedPlateGeometry(0.048, 0.165, 0.076, 0.012, 0.004, 0.004), materials.polymerBlack);
  holsterBody.position.set(-0.008, -0.045, 0.008);
  holsterBody.rotation.x = 0.08;
  holsterGroup.add(holsterBody);
  const holsterGuard = new THREE.Mesh(createRoundedPlateGeometry(0.054, 0.024, 0.084, 0.005, 0.002, 0.002), materials.beltLeather);
  holsterGuard.position.set(-0.008, 0.03, 0.002);
  holsterGroup.add(holsterGuard);
  // Subtle holstered grip handle peeking at top (hidden while drawn)
  const holsteredPistol = new THREE.Group();
  const grip = new THREE.Mesh(createRoundedPlateGeometry(0.026, 0.068, 0.044, 0.006, 0.003, 0.003), materials.polymerBlack);
  grip.position.set(-0.012, 0.065, -0.018);
  grip.rotation.x = -0.28;
  holsteredPistol.add(grip);
  const gripSlide = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.062), materials.polymerBlack);
  gripSlide.position.set(-0.012, 0.056, 0.022);
  holsteredPistol.add(gripSlide);
  holsterGroup.add(holsteredPistol);
  pelvis.add(holsterGroup);

  // Left hip (+X from viewer front): Tactical radio + antenna + rear mag/cuff pouches
  const radioGroup = new THREE.Group();
  radioGroup.position.set(0.188, 0.072, 0.018);
  radioGroup.rotation.z = 0.07;
  radioGroup.rotation.y = 0.18;
  const radioCase = new THREE.Mesh(createRoundedPlateGeometry(0.042, 0.122, 0.058, 0.008, 0.003, 0.003), materials.polymerBlack);
  radioGroup.add(radioCase);
  const radioScreen = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.034, 0.036), materials.radioScreen);
  radioScreen.position.set(0.021, 0.02, 0);
  radioGroup.add(radioScreen);
  const radioKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.018, 12), materials.polymerBlack);
  radioKnob.position.set(0, 0.069, -0.014);
  radioGroup.add(radioKnob);
  const radioAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0055, 0.145, 10), materials.polymerBlack);
  radioAntenna.position.set(0, 0.132, 0.014);
  radioGroup.add(radioAntenna);
  pelvis.add(radioGroup);

  // Front-left double magazine pouch (well to side of buckle)
  const magPouch = new THREE.Mesh(createRoundedPlateGeometry(0.068, 0.088, 0.038, 0.008, 0.003, 0.003), materials.beltLeather);
  magPouch.position.set(0.105, 0.056, 0.118);
  magPouch.rotation.y = 0.52;
  pelvis.add(magPouch);
  const magFlapSnap = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 10), materials.buckleSilver);
  magFlapSnap.rotation.x = Math.PI / 2;
  magFlapSnap.position.set(0.114, 0.064, 0.136);
  magFlapSnap.rotation.z = 0.52;
  pelvis.add(magFlapSnap);

  // Front-right compact pouch
  const rightBeltPouch = new THREE.Mesh(createRoundedPlateGeometry(0.056, 0.082, 0.036, 0.008, 0.003, 0.003), materials.beltLeather);
  rightBeltPouch.position.set(-0.108, 0.056, 0.114);
  rightBeltPouch.rotation.y = -0.52;
  pelvis.add(rightBeltPouch);

  // Rear cuff & utility pouches on back of belt
  for (const px of [-0.075, 0.075]) {
    const rearPouch = new THREE.Mesh(createRoundedPlateGeometry(0.076, 0.078, 0.042, 0.01, 0.003, 0.003), materials.beltLeather);
    rearPouch.position.set(px, 0.058, -0.125);
    pelvis.add(rearPouch);
  }

  // --- SPINE / TORSO ---
  const spine = new THREE.Group();
  spine.position.set(0, 0.09, 0); // world Y = 1.03
  pelvis.add(spine);

  const chestBreath = new THREE.Group();
  spine.add(chestBreath);

  // Navy shirt inner torso (athletic adult silhouette)
  const shirtLower = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.152, 0.14, 28), materials.navyShirt);
  shirtLower.scale.set(1.06, 1.0, 0.72);
  shirtLower.position.set(0, 0.055, 0);
  chestBreath.add(shirtLower);

  const shirtUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.168, 0.30, 32), materials.navyShirt);
  shirtUpper.scale.set(1.09, 1.0, 0.73);
  shirtUpper.position.set(0, 0.255, 0);
  chestBreath.add(shirtUpper);

  // Broad navy shirt shoulders bridge
  const shoulderBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.32, 8, 20), materials.navyShirt);
  shoulderBridge.rotation.z = Math.PI / 2;
  shoulderBridge.scale.set(1.0, 1.0, 1.04);
  shoulderBridge.position.set(0, 0.375, 0);
  chestBreath.add(shoulderBridge);

  // Navy uniform collar visible above tactical vest
  const shirtCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.095, 0.068, 24), materials.navyShirt);
  shirtCollar.position.set(0, 0.432, -0.002);
  chestBreath.add(shirtCollar);

  const collarFoldLeft = new THREE.Mesh(createRoundedPlateGeometry(0.058, 0.045, 0.014, 0.006, 0.002, 0.002), materials.navySeamDark);
  collarFoldLeft.position.set(0.048, 0.432, 0.068);
  collarFoldLeft.rotation.set(-0.35, 0.55, 0.28);
  chestBreath.add(collarFoldLeft);

  const collarFoldRight = new THREE.Mesh(createRoundedPlateGeometry(0.058, 0.045, 0.014, 0.006, 0.002, 0.002), materials.navySeamDark);
  collarFoldRight.position.set(-0.048, 0.432, 0.068);
  collarFoldRight.rotation.set(-0.35, -0.55, -0.28);
  chestBreath.add(collarFoldRight);

  // --- BLACK TACTICAL VEST (PLATE CARRIER) ---
  // Front bulky plate panel
  const frontPlate = new THREE.Mesh(createCarrierPlateGeometry(0.325, 0.382, 0.074), materials.vestBody);
  frontPlate.position.set(0, 0.242, 0.112);
  chestBreath.add(frontPlate);

  // Raised padded center plate contour for realistic carrier bulk
  const frontPlateCore = new THREE.Mesh(
    createRoundedPlateGeometry(0.286, 0.275, 0.032, 0.022, 0.008, 0.008),
    materials.vestBody,
  );
  frontPlateCore.position.set(0, 0.245, 0.140);
  chestBreath.add(frontPlateCore);

  // Back plate panel
  const backPlate = new THREE.Mesh(createCarrierPlateGeometry(0.325, 0.388, 0.070), materials.vestBody);
  backPlate.position.set(0, 0.244, -0.106);
  chestBreath.add(backPlate);

  const backPlateCore = new THREE.Mesh(
    createRoundedPlateGeometry(0.282, 0.282, 0.028, 0.022, 0.008, 0.008),
    materials.vestBody,
  );
  backPlateCore.position.set(0, 0.246, -0.132);
  chestBreath.add(backPlateCore);

  // Side cummerbund wraps + horizontal MOLLE webbing straps
  for (const s of [-1, 1]) {
    const cummerbund = new THREE.Mesh(
      createRoundedPlateGeometry(0.052, 0.185, 0.232, 0.016, 0.006, 0.006),
      materials.vestWebbing,
    );
    cummerbund.position.set(s * 0.172, 0.155, 0.004);
    chestBreath.add(cummerbund);

    for (let r = 0; r < 3; r++) {
      const molle = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.024, 0.222), materials.vestPouch);
      molle.position.set(s * 0.198, 0.105 + r * 0.048, 0.004);
      chestBreath.add(molle);
    }

    // Thick padded shoulder straps connecting front & back plates cleanly over shoulders
    const shoulderStrap = new THREE.Mesh(
      createRoundedPlateGeometry(0.080, 0.046, 0.272, 0.014, 0.006, 0.006),
      materials.vestWebbing,
    );
    shoulderStrap.position.set(s * 0.122, 0.448, 0.004);
    chestBreath.add(shoulderStrap);

    // Quick-release shoulder buckle well to outer edge (never blocks MP)
    const srBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.036, 0.022), materials.polymerBlack);
    srBuckle.position.set(s * 0.122, 0.408, 0.138);
    srBuckle.rotation.x = -0.18;
    chestBreath.add(srBuckle);

    const strapDown = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.072, 0.016), materials.vestWebbing);
    strapDown.position.set(s * 0.122, 0.392, 0.142);
    chestBreath.add(strapDown);
  }

  // Front MOLLE horizontal strips on very bottom belt edge of vest (below MP panel)
  for (let r = 0; r < 2; r++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.020, 0.012), materials.vestWebbing);
    strip.position.set(0, 0.085 + r * 0.038, 0.152);
    chestBreath.add(strip);
  }

  // Front lower triple tactical mag/utility pouches — well BELOW the large MP panel!
  for (const px of [-0.094, 0.0, 0.094]) {
    const pouch = new THREE.Mesh(
      createRoundedPlateGeometry(0.078, 0.102, 0.042, 0.010, 0.004, 0.004),
      materials.vestPouch,
    );
    pouch.position.set(px, 0.118, 0.168);
    chestBreath.add(pouch);

    const pouchFlap = new THREE.Mesh(
      createRoundedPlateGeometry(0.076, 0.036, 0.046, 0.006, 0.003, 0.003),
      materials.vestWebbing,
    );
    pouchFlap.position.set(px, 0.150, 0.169);
    chestBreath.add(pouchFlap);

    const pouchPull = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.028, 0.008), materials.vestWebbing);
    pouchPull.position.set(px, 0.130, 0.193);
    chestBreath.add(pouchPull);
  }

  // *** LARGE BOLD WHITE "MP" PANEL — FRONT CHEST (high contrast, centered, completely unobstructed) ***
  const frontMpGeo = new THREE.PlaneGeometry(0.242, 0.124);
  const frontMpMesh = new THREE.Mesh(frontMpGeo, materials.vestFrontMpPatch);
  frontMpMesh.position.set(0, 0.278, 0.159);
  chestBreath.add(frontMpMesh);

  // Subtle Velcro backing rim framing the MP panel cleanly
  const frontMpRim = new THREE.Mesh(
    createRoundedPlateGeometry(0.254, 0.136, 0.008, 0.006, 0.002, 0.002),
    materials.vestWebbing,
  );
  frontMpRim.position.set(0, 0.278, 0.154);
  chestBreath.add(frontMpRim);

  // Matching large bold white "MP" panel on the BACK of the vest for 360° authenticity
  const backMpGeo = new THREE.PlaneGeometry(0.242, 0.124);
  const backMpMesh = new THREE.Mesh(backMpGeo, materials.vestBackMpPatch);
  backMpMesh.position.set(0, 0.278, -0.149);
  backMpMesh.rotation.y = Math.PI;
  chestBreath.add(backMpMesh);

  const backMpRim = new THREE.Mesh(
    createRoundedPlateGeometry(0.254, 0.136, 0.008, 0.006, 0.002, 0.002),
    materials.vestWebbing,
  );
  backMpRim.position.set(0, 0.278, -0.144);
  chestBreath.add(backMpRim);

  // Small shoulder speaker-mic on upper-left strap (clear of front MP letters)
  const mic = new THREE.Mesh(
    createRoundedPlateGeometry(0.036, 0.048, 0.024, 0.006, 0.002, 0.002),
    materials.polymerBlack,
  );
  mic.position.set(0.138, 0.414, 0.148);
  mic.rotation.y = 0.2;
  chestBreath.add(mic);

  // Subtle coiled radio cord along officer's left side from shoulder mic to belt radio
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.150, 0.396, 0.142),
    new THREE.Vector3(0.195, 0.295, 0.118),
    new THREE.Vector3(0.208, 0.180, 0.072),
    new THREE.Vector3(0.196, 0.065, 0.028),
  ]);
  const cordGeo = new THREE.TubeGeometry(cordCurve, 20, 0.0045, 6, false);
  const cordMesh = new THREE.Mesh(cordGeo, materials.polymerBlack);
  chestBreath.add(cordMesh);

  // --- NECK, HEAD & MP CAP ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.44, 0.004); // world Y = 1.47
  spine.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.105, 22), materials.skin);
  neck.position.set(0, 0.036, 0);
  headGroup.add(neck);

  // Sculpted adult head
  const headMesh = new THREE.Mesh(createSculptedHeadGeometry(), materials.skin);
  headMesh.position.set(0, 0.168, 0.012);
  headGroup.add(headMesh);

  // Ears (left & right)
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), materials.skin);
    ear.scale.set(0.45, 1.15, 0.72);
    ear.position.set(s * 0.083, 0.164, 0.002);
    ear.rotation.y = -s * 0.22;
    ear.rotation.z = s * 0.08;
    headGroup.add(ear);
  }

  // Facial features (calm, realistic adult proportions)
  const faceZ = 0.098;

  // Eyes
  for (const s of [-1, 1]) {
    const eyeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.0122, 18, 14), materials.eye);
    eyeSphere.position.set(s * 0.030, 0.176, faceZ - 0.006);
    // Rotate UV center (+X in Three.js SphereGeometry default? Rotate -Math.PI/2 so texture center faces +Z)
    eyeSphere.rotation.y = -Math.PI / 2;
    headGroup.add(eyeSphere);

    // Subtle upper eyelid arch
    const upperLid = new THREE.Mesh(
      new THREE.TorusGeometry(0.0128, 0.0026, 8, 14, Math.PI),
      materials.eyelid,
    );
    upperLid.position.set(s * 0.030, 0.177, faceZ - 0.003);
    upperLid.rotation.x = 0.12;
    headGroup.add(upperLid);

    // Eyebrows
    const brow = new THREE.Mesh(
      createRoundedPlateGeometry(0.034, 0.0068, 0.010, 0.003, 0.001, 0.001),
      materials.eyeBrow,
    );
    brow.position.set(s * 0.031, 0.197, faceZ + 0.001);
    brow.rotation.z = -s * 0.09;
    brow.rotation.y = s * 0.16;
    headGroup.add(brow);
  }

  // Sculpted nose bridge + tip + nostrils
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.036, 0.022), materials.skin);
  noseBridge.position.set(0, 0.163, faceZ + 0.008);
  noseBridge.rotation.x = -0.26;
  headGroup.add(noseBridge);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 12), materials.skin);
  noseTip.scale.set(1.05, 0.84, 1.15);
  noseTip.position.set(0, 0.145, faceZ + 0.019);
  headGroup.add(noseTip);

  for (const s of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), materials.skin);
    nostril.scale.set(1.0, 0.72, 1.0);
    nostril.position.set(s * 0.010, 0.142, faceZ + 0.012);
    headGroup.add(nostril);
  }

  // Subtle realistic closed mouth (upper & lower lip + quiet parting line)
  const upperLip = new THREE.Mesh(
    createRoundedPlateGeometry(0.044, 0.008, 0.014, 0.004, 0.0015, 0.0015),
    materials.lip,
  );
  upperLip.position.set(0, 0.116, faceZ + 0.006);
  upperLip.rotation.x = -0.15;
  headGroup.add(upperLip);

  const lowerLip = new THREE.Mesh(
    createRoundedPlateGeometry(0.040, 0.009, 0.014, 0.004, 0.0015, 0.0015),
    materials.lip,
  );
  lowerLip.position.set(0, 0.109, faceZ + 0.005);
  lowerLip.rotation.x = 0.12;
  headGroup.add(lowerLip);

  // Short dark hair tucked neatly beneath the cap (back, sides, nape, sideburns)
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.091, 24, 16, Math.PI * 0.10, Math.PI * 0.80, Math.PI * 0.22, Math.PI * 0.58),
    materials.hair,
  );
  hairBack.scale.set(0.95, 1.08, 1.12);
  hairBack.position.set(0, 0.168, 0.004);
  hairBack.rotation.y = Math.PI;
  headGroup.add(hairBack);

  const hairNape = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.056, 20), materials.hair);
  hairNape.scale.set(1.02, 1.0, 0.85);
  hairNape.position.set(0, 0.122, -0.042);
  headGroup.add(hairNape);

  for (const s of [-1, 1]) {
    const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.042, 0.022), materials.hair);
    sideburn.position.set(s * 0.076, 0.174, 0.024);
    headGroup.add(sideburn);
  }

  // --- MP BASEBALL CAP ---
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.208, 0.009);
  capGroup.rotation.x = 0.0; // level poise so flat front visor projects crisply above the eyes
  headGroup.add(capGroup);

  // Defined structured 6-panel baseball-cap crown with proud upright front buckram panel
  const crownGeo = new THREE.SphereGeometry(0.100, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const crownPos = crownGeo.attributes.position;
  for (let i = 0; i < crownPos.count; i++) {
    let x = crownPos.getX(i);
    let y = crownPos.getY(i);
    let z = crownPos.getZ(i);

    x *= 0.96;
    z *= 1.12;
    y *= 1.14;

    // Classic structured baseball-cap vertical front panels (less rounded beanie dome)
    if (z > 0.015) {
      const frontT = Math.min(1, z / 0.11);
      const yT = Math.min(1, y / 0.114);
      // Square/lift upper front crown slightly like buckram-reinforced MP cap
      y += Math.sin(yT * Math.PI * 0.72) * 0.018 * frontT;
      z += Math.sin(yT * Math.PI) * 0.012 * Math.pow(frontT, 0.7);
      // Gently flatten across forehead X for crisp badge plane
      const flatMask = Math.exp(-Math.pow(x / 0.072, 2));
      z += 0.005 * flatMask * (1 - yT * 0.6);
    }

    crownPos.setXYZ(i, x, y, z);
  }
  crownGeo.computeVertexNormals();
  const crownMesh = new THREE.Mesh(crownGeo, materials.capCrown);
  capGroup.add(crownMesh);

  // Crisp structured lower crown band wrapping cleanly around head
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.096, 0.024, 28), materials.capCrown);
  capBand.scale.set(0.96, 1.0, 1.11);
  capBand.position.set(0, 0.006, 0.004);
  capGroup.add(capBand);

  // Subtle horizontal seam ring between crown and protruding flat visor
  const brimSeam = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.0028, 8, 32), materials.navySeamDark);
  brimSeam.rotation.x = Math.PI / 2;
  brimSeam.scale.set(0.97, 1.12, 1.0);
  brimSeam.position.set(0, -0.002, 0.006);
  capGroup.add(brimSeam);

  // Top fabric button
  const capButton = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0105, 0.008, 14), materials.capBrimUnder);
  capButton.position.set(0, 0.118, -0.006);
  capGroup.add(capButton);

  // Clearly protruding flat front brim/visor above the eyes
  const visorGeo = createCapVisorGeometry();
  const visorTop = new THREE.Mesh(visorGeo, materials.capCrown);
  visorTop.position.set(0, 0.003, 0.150);
  capGroup.add(visorTop);

  const visorUnder = new THREE.Mesh(visorGeo, materials.capBrimUnder);
  visorUnder.scale.set(0.992, 0.42, 0.992);
  visorUnder.position.set(0, -0.0015, 0.149);
  capGroup.add(visorUnder);

  // *** SMALL BOLD WHITE "MP" ON THE UPRIGHT FRONT PANEL OF THE CAP ***
  const capMpGeo = createCurvedPatchGeometry(0.072, 0.038, 0.135);
  const capMpMesh = new THREE.Mesh(capMpGeo, materials.capMpPatch);
  capMpMesh.position.set(0, 0.056, 0.115);
  capMpMesh.rotation.x = -0.18;
  capGroup.add(capMpMesh);

  // --- ARMS ---
  function buildArm(sideSign: number): {
    shoulder: THREE.Group;
    elbow: THREE.Group;
  } {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.242, 0.375, 0.0); // world Y = 1.405
    // Arms slightly away from torso for clean silhouette
    shoulder.rotation.z = sideSign * 0.155;
    spine.add(shoulder);

    // Shoulder deltoid cap
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), materials.navyShirt);
    shoulderCap.scale.set(0.98, 1.08, 1.0);
    shoulder.add(shoulderCap);

    // Upper sleeve
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.053, 0.255, 22), materials.navyShirt);
    upperArm.position.set(0, -0.132, 0);
    shoulder.add(upperArm);

    // Shoulder sleeve MP shield patch on outer side of BOTH arms
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.062), materials.sleevePatch);
    patch.position.set(sideSign * 0.064, -0.068, 0);
    patch.rotation.y = sideSign * (Math.PI / 2);
    shoulder.add(patch);

    // Subtle fabric crease ring near elbow
    const creaseRing = new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.004, 8, 18), materials.navySeamDark);
    creaseRing.rotation.x = Math.PI / 2;
    creaseRing.position.set(0, -0.248, 0);
    shoulder.add(creaseRing);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.262, 0);
    elbow.rotation.x = -0.14; // natural slight forward elbow relax
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), materials.navyShirt);
    elbow.add(elbowJoint);

    // Tapered forearm sleeve
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.041, 0.235, 20), materials.navyShirt);
    forearm.position.set(0, -0.12, 0);
    elbow.add(forearm);

    // Buttoned sleeve cuff
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.041, 0.032, 20), materials.navySeamDark);
    cuff.position.set(0, -0.228, 0);
    elbow.add(cuff);

    const cuffBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 8), materials.brassButton);
    cuffBtn.rotation.z = Math.PI / 2;
    cuffBtn.position.set(sideSign * 0.042, -0.228, -0.01);
    elbow.add(cuffBtn);

    // Tactical wristwatch on officer's left wrist (+X)
    if (sideSign === 1) {
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.018, 18), materials.watchStrap);
      strap.position.set(0, -0.252, 0);
      elbow.add(strap);
      const watchBody = new THREE.Mesh(createRoundedPlateGeometry(0.012, 0.030, 0.028, 0.005, 0.001, 0.001), materials.polymerBlack);
      watchBody.position.set(0.038, -0.252, 0.006);
      elbow.add(watchBody);
    }

    // Skin wrist + sculpted hand
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.042, 16), materials.skin);
    wrist.position.set(0, -0.255, 0);
    elbow.add(wrist);

    const hand = buildHand(materials, sideSign);
    hand.position.set(0, -0.268, 0);
    elbow.add(hand);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // --- LEGS & BOOTS ---
  function buildLeg(sideSign: number): {
    hip: THREE.Group;
    knee: THREE.Group;
    ankle: THREE.Group;
  } {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.104, -0.05, 0); // world Y = 0.89
    pelvis.add(hip);

    // Thigh navy trousers
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.072, 0.405, 24), materials.navyTrousers);
    thigh.scale.set(0.98, 1.0, 1.05);
    thigh.position.set(0, -0.198, 0);
    hip.add(thigh);

    // Subtle pressed front trouser crease ridge
    const thighCrease = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.36, 0.008), materials.navySeamDark);
    thighCrease.position.set(0, -0.198, 0.088);
    hip.add(thighCrease);

    // Outer thigh cargo pocket with buttoned flap
    const cargoPocket = new THREE.Mesh(
      createRoundedPlateGeometry(0.028, 0.145, 0.118, 0.010, 0.004, 0.004),
      materials.navyTrousers,
    );
    cargoPocket.position.set(sideSign * 0.082, -0.185, 0.0);
    cargoPocket.rotation.z = sideSign * 0.04;
    hip.add(cargoPocket);

    const cargoFlap = new THREE.Mesh(
      createRoundedPlateGeometry(0.032, 0.038, 0.122, 0.006, 0.003, 0.003),
      materials.navySeamDark,
    );
    cargoFlap.position.set(sideSign * 0.086, -0.128, 0.0);
    hip.add(cargoFlap);

    // Knee pivot
    const knee = new THREE.Group();
    knee.position.set(0, -0.395, 0); // world Y = 0.495
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.071, 20, 14), materials.navyTrousers);
    kneeCap.scale.set(0.96, 0.92, 1.02);
    knee.add(kneeCap);

    // Shin / lower trouser leg
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.064, 0.305, 22), materials.navyTrousers);
    shin.scale.set(0.96, 1.0, 1.02);
    shin.position.set(0, -0.15, -0.002);
    knee.add(shin);

    // Front pressed crease on shin
    const shinCrease = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.27, 0.007), materials.navySeamDark);
    shinCrease.position.set(0, -0.15, 0.068);
    knee.add(shinCrease);

    // Bloused trouser cuff right above combat boot collar
    const blousedFold = new THREE.Mesh(new THREE.TorusGeometry(0.060, 0.015, 10, 22), materials.navyTrousers);
    blousedFold.rotation.x = Math.PI / 2;
    blousedFold.scale.set(0.96, 1.06, 1.0);
    blousedFold.position.set(0, -0.272, -0.006);
    knee.add(blousedFold);

    // Ankle pivot & combat boot
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.295, 0); // world Y = 0.20 (boot sole bottom at local -0.20 => world Y = 0.00!)
    knee.add(ankle);

    const boot = buildCombatBoot(materials);
    // Very slight natural outward stance (~5 degrees)
    boot.rotation.y = sideSign * 0.09;
    ankle.add(boot);

    return { hip, knee, ankle };
  }

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  // --- DRAWN BLACK TACTICAL PISTOL & MUZZLE FLASH (attached to spine for exact two-handed IK lock) ---
  const drawnPistol = new THREE.Group();
  drawnPistol.visible = false;
  spine.add(drawnPistol);

  const pistolSlideMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.34,
    metalness: 0.62,
  });
  const pistolGripMat = new THREE.MeshStandardMaterial({
    color: 0x121417,
    roughness: 0.72,
    metalness: 0.08,
  });

  // Slightly generous scale (~1.15x) so silhouette pops crisply on small mobile screens
  const pScale = 1.15;
  const pSlide = new THREE.Mesh(
    createRoundedPlateGeometry(0.028 * pScale, 0.032 * pScale, 0.185 * pScale, 0.004, 0.002, 0.002),
    pistolSlideMat,
  );
  pSlide.position.set(0, 0.032 * pScale, 0.068 * pScale);
  drawnPistol.add(pSlide);

  const pFrame = new THREE.Mesh(
    createRoundedPlateGeometry(0.025 * pScale, 0.020 * pScale, 0.165 * pScale, 0.004, 0.0015, 0.0015),
    pistolGripMat,
  );
  pFrame.position.set(0, 0.012 * pScale, 0.060 * pScale);
  drawnPistol.add(pFrame);

  const pBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0072 * pScale, 0.0072 * pScale, 0.028 * pScale, 12),
    materials.buckleSilver,
  );
  pBarrel.rotation.x = Math.PI / 2;
  pBarrel.position.set(0, 0.030 * pScale, 0.162 * pScale);
  drawnPistol.add(pBarrel);

  const pGrip = new THREE.Mesh(
    createRoundedPlateGeometry(0.028 * pScale, 0.105 * pScale, 0.044 * pScale, 0.006, 0.0025, 0.0025),
    pistolGripMat,
  );
  pGrip.position.set(0, -0.028 * pScale, -0.002 * pScale);
  pGrip.rotation.x = -0.24;
  drawnPistol.add(pGrip);

  const pTriggerGuard = new THREE.Mesh(
    new THREE.BoxGeometry(0.012 * pScale, 0.024 * pScale, 0.042 * pScale),
    pistolGripMat,
  );
  pTriggerGuard.position.set(0, -0.008 * pScale, 0.046 * pScale);
  drawnPistol.add(pTriggerGuard);

  const pFrontSight = new THREE.Mesh(
    new THREE.BoxGeometry(0.005 * pScale, 0.008 * pScale, 0.008 * pScale),
    pistolSlideMat,
  );
  pFrontSight.position.set(0, 0.050 * pScale, 0.150 * pScale);
  drawnPistol.add(pFrontSight);

  // Brief layered starburst muzzle flash at barrel tip
  const muzzleFlash = new THREE.Group();
  muzzleFlash.position.set(0, 0.032 * pScale, 0.185 * pScale);
  muzzleFlash.visible = false;
  drawnPistol.add(muzzleFlash);

  const flashOuterMat = new THREE.MeshBasicMaterial({
    color: 0xff8c1a,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const flashCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfff5b8,
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const flashCone = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.17, 10), flashOuterMat);
  flashCone.rotation.x = Math.PI / 2;
  flashCone.position.z = 0.082;
  muzzleFlash.add(flashCone);

  const flashCore = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), flashCoreMat);
  flashCore.scale.set(1.0, 1.0, 1.6);
  flashCore.position.z = 0.025;
  muzzleFlash.add(flashCore);

  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.19), flashOuterMat);
    spike.rotation.z = (i * Math.PI) / 4;
    spike.position.z = 0.02;
    muzzleFlash.add(spike);
  }

  setShadowFlags(root);
  // Keep muzzle flash strictly unshadowed & crisp emissive burst
  muzzleFlash.traverse((obj) => {
    obj.castShadow = false;
    obj.receiveShadow = false;
  });

  const rig: OfficerRig = {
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
    muzzleFlash,
  };

  // Pre-allocated animation targets for zero per-frame allocations
  const _rightHandTarget = new THREE.Vector3();
  const _leftHandTarget = new THREE.Vector3();
  const _rightPole = new THREE.Vector3(-0.62, -1.0, -0.35);
  const _leftPole = new THREE.Vector3(0.62, -1.0, -0.35);
  const _holsterPosInSpine = new THREE.Vector3(-0.20, -0.02, 0.03);
  const _aimPosInSpine = new THREE.Vector3(0.0, 0.376, 0.482);
  const _qWalkL = new THREE.Quaternion();
  const _qWalkR = new THREE.Quaternion();
  const _qAimL = new THREE.Quaternion();
  const _qAimR = new THREE.Quaternion();
  const _qWalkHead = new THREE.Quaternion();
  const _qAimHead = new THREE.Quaternion();
  const _qCur = new THREE.Quaternion();

  // Gait parameters (clear alternating lift & zero-slide stance foot)
  const WALK_STRIDE_HALF = 0.255; // 0.51m full stride travel per leg
  const WALK_LIFT_HEIGHT = 0.142; // 14.2cm unmistakable boot air gap at mid-swing!
  const WALK_CYCLES_PER_SEC = 0.96; // calm authoritative patrol cadence (~1.04s full L+R cycle)

  // Auto-loop schedule (9.0s total)
  const AUTO_LOOP_DUR = 9.0;
  const AUTO_WALK_END = 4.0;
  const AUTO_AIM_START = 4.7;
  const AUTO_AIM_END = 7.7;

  const AIM_YAW = 0.50; // ~29° side turn so arms, pistol & flash read cleanly from front
  const SHOT_PERIOD = 0.80; // recoil shot every 0.8s

  // Stateful animation clocks (supports seamless manual mode switching & PAUSE/PLAY freeze)
  let autoTime = 0;
  let walkCycle = 0.24; // start near crisp mid-swing so even load screenshot shows clear lifted boot!
  let aimSeqTime = 0;
  let aimBlend = 0; // 0 = pure WALK pose, 1 = pure AIM/SHOOT pose
  let lastPhase: OfficerPhase = 'WALK';

  const evaluateAimRecoil = (tShot: number, allowFlash: boolean): { recoil: number; flash: number } => {
    const phaseInShot = ((tShot % SHOT_PERIOD) + SHOT_PERIOD) % SHOT_PERIOD;
    // Slight initial steady-aim lead before first shot inside continuous cycle
    let recoil = 0;
    let flash = 0;
    if (phaseInShot < 0.48) {
      recoil =
        phaseInShot < 0.055
          ? smoothstep01(phaseInShot / 0.055)
          : Math.pow(1 - (phaseInShot - 0.055) / 0.425, 2.2);
    }
    if (allowFlash && phaseInShot < 0.11) {
      flash = 1 - phaseInShot / 0.11;
    }
    return { recoil, flash };
  };

  const applyWalkAndBlendPose = (
    walkP: number,
    blend: number,
    tAim: number,
    isFiringWindow: boolean,
  ): OfficerPhase => {
    const s = smoothstep01(blend);
    const walkWeight = 1 - s;

    // --- 1. WALK POSE VALUES ---
    const fL = evalGaitFoot(walkP, WALK_STRIDE_HALF, WALK_LIFT_HEIGHT);
    const fR = evalGaitFoot(walkP + 0.5, WALK_STRIDE_HALF, WALK_LIFT_HEIGHT);

    // Textbook double-frequency vertical body bob (lowest at heel-strike, highest at mid-stance)
    const walkPelvisY = 0.892 - 0.020 * Math.cos(walkP * Math.PI * 4);
    const walkPelvisX = -Math.sin(walkP * Math.PI * 2) * 0.022;
    const walkHipYaw = Math.cos(walkP * Math.PI * 2) * 0.095;
    const walkHipRoll = Math.sin(walkP * Math.PI * 2) * 0.036;

    // --- 2. AIM / STAGGERED STANCE VALUES ---
    const aimPelvisY = 0.865;
    const aimPelvisX = -0.015;
    const leftStanceZ = 0.21;
    const rightStanceZ = -0.18;

    // Blend root turn & pelvis cleanly between WALK and AIM/SHOOT
    root.rotation.y = AIM_YAW * s;
    const pelvisY = THREE.MathUtils.lerp(walkPelvisY, aimPelvisY, s);
    rig.pelvis.position.set(
      THREE.MathUtils.lerp(walkPelvisX, aimPelvisX, s),
      pelvisY,
      0,
    );
    rig.pelvis.rotation.set(0, walkHipYaw * walkWeight, walkHipRoll * walkWeight);

    const hipWorldY = pelvisY - 0.05;

    // Blend exact world foot targets & solve analytical 2-bone leg IK!
    const lFootZ = THREE.MathUtils.lerp(fL.z, leftStanceZ, s);
    const rFootZ = THREE.MathUtils.lerp(fR.z, rightStanceZ, s);
    const lClearY = THREE.MathUtils.lerp(fL.clearY, 0, s);
    const rClearY = THREE.MathUtils.lerp(fR.clearY, 0, s);
    const lPitch = THREE.MathUtils.lerp(fL.pitch, 0, s);
    const rPitch = THREE.MathUtils.lerp(fR.pitch, 0, s);

    solveLegIK(rig.leftHip, rig.leftKnee, rig.leftAnkle, hipWorldY, lFootZ, lClearY, lPitch, 0.05 * s);
    solveLegIK(rig.rightHip, rig.rightKnee, rig.rightAnkle, hipWorldY, rFootZ, rClearY, rPitch, -0.05 * s);

    // --- 3. TORSO, BREATH & RECOIL ---
    const { recoil, flash } =
      isFiringWindow && s > 0.92
        ? evaluateAimRecoil(tAim, true)
        : { recoil: 0, flash: 0 };

    const walkSpineX = 0.075 + Math.abs(Math.sin(walkP * Math.PI * 2)) * 0.02;
    const walkSpineY = -walkHipYaw * 0.92; // restrained twist keeps chest MP clearly readable
    const walkSpineZ = -walkHipRoll * 0.72;

    rig.spine.rotation.set(
      THREE.MathUtils.lerp(walkSpineX, 0.055 - recoil * 0.075, s),
      THREE.MathUtils.lerp(walkSpineY, 0.04, s),
      THREE.MathUtils.lerp(walkSpineZ, 0, s),
    );

    const breath = (Math.sin(walkP * Math.PI * 2) + 1) * 0.5;
    rig.chestBreath.scale.set(
      1.0 + breath * 0.006 * walkWeight,
      1.0 + breath * 0.008,
      1.0 + breath * 0.015,
    );

    // --- 4. HEAD ---
    _qWalkHead.setFromEuler(_eTmp.set(-0.04, -walkSpineY * 0.45, 0));
    _qAimHead.setFromEuler(_eTmp.set(-0.04 + recoil * 0.045, -0.04, 0));
    rig.headGroup.quaternion.copy(_qWalkHead).slerp(_qAimHead, s);

    // --- 5. OPPOSITE ARM SWING (WALK) ---
    // cos(2πp) > 0 when LEFT leg is forward (fL.z > 0):
    //   -> left arm swings BACK (+X rotation), right arm swings FORWARD (-X rotation)!
    const armWave = Math.cos(walkP * Math.PI * 2);
    const armAmp = 0.58; // ~33° crisp opposite swing
    _qWalkL.setFromEuler(_eTmp.set(armWave * armAmp, 0, 0.21));
    _qWalkR.setFromEuler(_eTmp.set(-armWave * armAmp, 0, -0.21));
    const walkElbowL = -(0.30 + Math.max(0, -armWave) * 0.56);
    const walkElbowR = -(0.30 + Math.max(0, armWave) * 0.56);

    // --- 6. DRAW / AIM / HOLSTER ARMS & PISTOL PROP ---
    if (s < 0.02) {
      // Pure WALK
      rig.holsteredPistol.visible = true;
      rig.drawnPistol.visible = false;
      rig.muzzleFlash.visible = false;
      rig.leftShoulder.quaternion.copy(_qWalkL);
      rig.rightShoulder.quaternion.copy(_qWalkR);
      rig.leftElbow.rotation.set(walkElbowL, 0, 0);
      rig.rightElbow.rotation.set(walkElbowR, 0, 0);
      return 'WALK';
    }

    if (s < 0.36) {
      // Early draw / late holster: right hand reaches to hip holster, left arm glides smoothly
      const d = smoothstep01((s - 0.02) / 0.34);
      rig.holsteredPistol.visible = true;
      rig.drawnPistol.visible = false;
      rig.muzzleFlash.visible = false;

      _rightHandTarget.set(
        THREE.MathUtils.lerp(-0.28, _holsterPosInSpine.x, d),
        THREE.MathUtils.lerp(-0.14, _holsterPosInSpine.y, d),
        THREE.MathUtils.lerp(0.02, _holsterPosInSpine.z, d),
      );
      solveArmIK(rig.rightShoulder, rig.rightElbow, _rightHandTarget, _rightPole, _qAimR);
      const aimElbowR = rig.rightElbow.rotation.x;

      _leftHandTarget.set(
        THREE.MathUtils.lerp(0.28, 0.16, d),
        THREE.MathUtils.lerp(-0.12, 0.12, d),
        THREE.MathUtils.lerp(0.02, 0.25, d),
      );
      solveArmIK(rig.leftShoulder, rig.leftElbow, _leftHandTarget, _leftPole, _qAimL);
      const aimElbowL = rig.leftElbow.rotation.x;

      rig.rightShoulder.quaternion.copy(_qWalkR).slerp(_qAimR, d);
      rig.leftShoulder.quaternion.copy(_qWalkL).slerp(_qAimL, d);
      rig.rightElbow.rotation.set(THREE.MathUtils.lerp(walkElbowR, aimElbowR, d), 0, 0);
      rig.leftElbow.rotation.set(THREE.MathUtils.lerp(walkElbowL, aimElbowL, d), 0, 0);
      return 'WALK';
    }

    // Pistol drawn out of holster -> sweeps into locked two-handed aim + recoil!
    const d = smoothstep01((s - 0.36) / 0.64);
    rig.holsteredPistol.visible = false;
    rig.drawnPistol.visible = true;

    const aimBreath = Math.sin(tAim * 2.1) * 0.004;
    const gx = _aimPosInSpine.x;
    const gy = _aimPosInSpine.y + recoil * 0.058 + aimBreath;
    const gz = _aimPosInSpine.z - recoil * 0.052;

    _rightHandTarget.set(
      THREE.MathUtils.lerp(_holsterPosInSpine.x, gx, d),
      THREE.MathUtils.lerp(_holsterPosInSpine.y, gy, d),
      THREE.MathUtils.lerp(_holsterPosInSpine.z, gz, d),
    );
    _leftHandTarget.set(
      THREE.MathUtils.lerp(0.16, gx + 0.015, d),
      THREE.MathUtils.lerp(0.12, gy - 0.008, d),
      THREE.MathUtils.lerp(0.25, gz - 0.008, d),
    );

    solveArmIK(rig.rightShoulder, rig.rightElbow, _rightHandTarget, _rightPole, _qCur);
    solveArmIK(rig.leftShoulder, rig.leftElbow, _leftHandTarget, _leftPole, _qCur);

    rig.drawnPistol.position.copy(_rightHandTarget);
    rig.drawnPistol.rotation.set(THREE.MathUtils.lerp(0.42, -recoil * 0.36, d), 0, 0);

    if (flash > 0.02) {
      rig.muzzleFlash.visible = true;
      const fScale = 0.75 + flash * 0.85;
      rig.muzzleFlash.scale.set(fScale, fScale, fScale * 1.15);
      rig.muzzleFlash.rotation.z = tAim * 23.0;
      flashOuterMat.opacity = Math.min(1, flash * 1.2);
      flashCoreMat.opacity = Math.min(1, flash * 1.4);
    } else {
      rig.muzzleFlash.visible = false;
    }

    return s > 0.55 ? 'AIM / SHOOT' : 'WALK';
  };

  const advance = (dt: number, mode: OfficerMode, paused: boolean): OfficerPhase => {
    const safeDt = paused ? 0 : Math.min(Math.max(dt, 0), 0.1);

    let targetBlend = 0;
    let isFiringWindow = false;

    if (mode === 'AUTO') {
      autoTime = (autoTime + safeDt) % AUTO_LOOP_DUR;
      if (autoTime < AUTO_WALK_END) {
        targetBlend = 0;
        isFiringWindow = false;
        if (!paused) walkCycle = (walkCycle + safeDt * WALK_CYCLES_PER_SEC) % 1;
      } else if (autoTime < AUTO_AIM_START) {
        targetBlend = (autoTime - AUTO_WALK_END) / (AUTO_AIM_START - AUTO_WALK_END);
        isFiringWindow = false;
        aimSeqTime = 0.62; // slight pause before first shot once raised
      } else if (autoTime < AUTO_AIM_END) {
        targetBlend = 1;
        isFiringWindow = true;
        if (!paused) aimSeqTime += safeDt;
      } else {
        targetBlend = 1 - (autoTime - AUTO_AIM_END) / (AUTO_LOOP_DUR - AUTO_AIM_END);
        isFiringWindow = false;
      }
      // Smoothly follow auto timeline target without jumps when toggling into AUTO
      const autoSpeed = 3.2;
      aimBlend = THREE.MathUtils.damp(aimBlend, targetBlend, autoSpeed * 2.2, safeDt);
    } else if (mode === 'WALK') {
      targetBlend = 0;
      isFiringWindow = false;
      if (!paused) {
        walkCycle = (walkCycle + safeDt * WALK_CYCLES_PER_SEC) % 1;
        aimBlend = Math.max(0, aimBlend - safeDt * 1.65);
      }
    } else {
      // mode === 'AIM' — continuous aim/shoot loop (no walking)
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

  // Initialize first frame cleanly in mid-swing walk pose showing clear lifted boot & bent knee
  advance(0, 'AUTO', true);

  const dispose = (): void => {
    const geometries = new Set<THREE.BufferGeometry>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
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
