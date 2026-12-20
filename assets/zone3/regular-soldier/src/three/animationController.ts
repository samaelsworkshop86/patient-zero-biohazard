import * as THREE from 'three';
import type { MP6RifleRig } from './createMP6Rifle';
import { solveArmIKWorld, solveLegIKWorld, type LimbRig, type SoldierRig } from './createSoldier';

export type AnimationPhase = 'walk' | 'toShoot' | 'shoot' | 'toWalk';
export type ViewerMode = 'auto' | 'walk' | 'shoot';

export interface PhaseStatus {
  phase: AnimationPhase;
  mode: ViewerMode;
  paused: boolean;
  label: string;
}

export const PHASE_DURATIONS = {
  walk: 4.0,
  toShoot: 1.05,
  shoot: 4.0,
  toWalk: 1.05,
} as const;

export const TOTAL_LOOP_DURATION =
  PHASE_DURATIONS.walk +
  PHASE_DURATIONS.toShoot +
  PHASE_DURATIONS.shoot +
  PHASE_DURATIONS.toWalk;

// Controlled rhythmic firing cadence while in ATTACK / SHOOT
const SHOT_INTERVAL = 0.56;
const FLASH_DURATION = 0.1;

// Walking gait geometry (meters) — exact treadmill stride with zero stance-foot sliding
const STRIDE_HALF = 0.255; // total ground travel per step = 0.51m
const SWING_LIFT_HEIGHT = 0.23; // unmistakable 23cm clear air gap under swinging boot sole
const WALK_CYCLE_RATE = 1.05; // full L+R gait cycles per second
const FOOT_SOLE_DROP = 0.095; // ankle-to-sole vertical offset
const HEEL_Z = -0.065; // ankle-to-heel contact offset
const TOE_Z = 0.155; // ankle-to-toe contact offset
const HEEL_PITCH = -0.27; // negative X rotation: heel down, toe up
const TOE_PITCH = 0.34; // positive X rotation: toe down, heel up

// Pre-allocated scratch math helpers (zero allocations per frame)
const _backPosLocal = new THREE.Vector3(0.01, 0.275, -0.186);
const _backQuatLocal = new THREE.Quaternion();
const _shootPosRoot = new THREE.Vector3(-0.13, 1.405, 0.295);
const _shootQuatRoot = new THREE.Quaternion();

const _rZ = new THREE.Vector3();
const _rX = new THREE.Vector3();
const _rY = new THREE.Vector3();
const _basisMat = new THREE.Matrix4();

const _backPosWorld = new THREE.Vector3();
const _backQuatWorld = new THREE.Quaternion();
const _spineWorldQuat = new THREE.Quaternion();
const _shootPosWorld = new THREE.Vector3();
const _shootQuatWorld = new THREE.Quaternion();
const _rootWorldQuat = new THREE.Quaternion();
const _currPosWorld = new THREE.Vector3();
const _currQuatWorld = new THREE.Quaternion();
const _recoilQuat = new THREE.Quaternion();
const _axisX = new THREE.Vector3(1, 0, 0);
const _axisY = new THREE.Vector3(0, 1, 0);

const _arcOffsetRoot = new THREE.Vector3();
const _rightGripWorld = new THREE.Vector3();
const _leftGripWorld = new THREE.Vector3();
const _rightElbowPole = new THREE.Vector3();
const _leftElbowPole = new THREE.Vector3();
const _handLeftLocal = new THREE.Vector3(0, -0.015, 0.18);

const _footTargetWorld = new THREE.Vector3();
const _kneePoleWorld = new THREE.Vector3();
const _lowerWorldQuatInv = new THREE.Quaternion();
const _desiredFootWorldQuat = new THREE.Quaternion();
const _pitchQuat = new THREE.Quaternion();
const _yawQuat = new THREE.Quaternion();

function initializeFixedPoses(): void {
  // Rifle stowed diagonally across soldier's back:
  //   Muzzle (+Z) down & toward left hip (+X, -Y)
  //   Side face (+X) pointing straight back (-Z) away from spine
  //   Top rail/optic (+Y) parallel to back plane so full MP6 silhouette reads
  _rZ.set(0.62, -0.785, -0.025).normalize();
  _rX.set(-0.03, -0.02, -0.999).normalize();
  _rY.crossVectors(_rZ, _rX).normalize();
  _rX.crossVectors(_rY, _rZ).normalize();
  _basisMat.makeBasis(_rX, _rY, _rZ);
  _backQuatLocal.setFromRotationMatrix(_basisMat);

  _shootQuatRoot.identity();
}

initializeFixedPoses();

function easeInOutCubic(t: number): number {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

interface FootSample {
  z: number;
  ankleY: number;
  pitch: number;
  stanceHeight: number;
}

/**
 * Computes an exact non-sliding treadmill foot trajectory for gait phase u in [0, 1):
 *   - u in [0.0, 0.5): STANCE — boot travels backward at constant speed with heel-strike -> flat -> toe-off
 *   - u in [0.5, 1.0): SWING  — boot lifts high through the air (23cm daylight) with bent knee, prepping heel-first landing
 */
function sampleWalkFoot(rawU: number): FootSample {
  const u = ((rawU % 1) + 1) % 1;

  if (u < 0.5) {
    // Stance phase: linear steady backward ground travel — zero skating/sliding
    const s = u / 0.5;
    const z = THREE.MathUtils.lerp(STRIDE_HALF, -STRIDE_HALF, s);
    let pitch = 0;
    let ankleY = FOOT_SOLE_DROP;

    if (s < 0.14) {
      // Heel-strike settling down to flat foot
      const k = 1 - s / 0.14;
      pitch = HEEL_PITCH * k;
      // Rotate heel contact (0, -FOOT_SOLE_DROP, HEEL_Z) so heel stays anchored at y = 0
      ankleY = FOOT_SOLE_DROP * Math.cos(pitch) + HEEL_Z * Math.sin(pitch);
    } else if (s > 0.78) {
      // Heel lift / toe push-off
      const k = (s - 0.78) / 0.22;
      pitch = TOE_PITCH * smoothstep(0, 1, k);
      // Rotate toe ball contact (0, -FOOT_SOLE_DROP, TOE_Z) so toe stays anchored at y = 0
      ankleY = FOOT_SOLE_DROP * Math.cos(pitch) + TOE_Z * Math.sin(pitch);
    }

    // Inverted-pendulum hip height hint: highest at mid-stance (s=0.5), lower at heel-strike/toe-off
    const stanceHeight = 1 - Math.abs(s - 0.5) * 2;
    return { z, ankleY, pitch, stanceHeight };
  }

  // Swing phase: unmistakable high forward step with clear daylight under boot sole
  const s = (u - 0.5) / 0.5;
  const z = THREE.MathUtils.lerp(-STRIDE_HALF, STRIDE_HALF, smoothstep(0, 1, s));
  const lift = Math.sin(s * Math.PI);
  const groundLift = lift * SWING_LIFT_HEIGHT;

  // Ankle pitch transitions from push-off (toe down) -> level mid-swing -> dorsiflexed heel-first prep
  let pitch: number;
  if (s < 0.35) {
    pitch = THREE.MathUtils.lerp(TOE_PITCH, 0.06, smoothstep(0, 0.35, s));
  } else if (s < 0.72) {
    pitch = THREE.MathUtils.lerp(0.06, -0.06, (s - 0.35) / 0.37);
  } else {
    pitch = THREE.MathUtils.lerp(-0.06, HEEL_PITCH, smoothstep(0.72, 1.0, s));
  }

  // Keep boot sole strictly clear of ground even when angled at lift-off or heel-strike
  const clearanceOffset =
    pitch >= 0
      ? FOOT_SOLE_DROP * Math.cos(pitch) + TOE_Z * Math.sin(pitch)
      : FOOT_SOLE_DROP * Math.cos(pitch) + HEEL_Z * Math.sin(pitch);

  return {
    z,
    ankleY: clearanceOffset + groundLift,
    pitch,
    stanceHeight: 0,
  };
}

/** Locks ankle/boot world orientation to match soldier facing + optional stance yaw + exact foot pitch. */
function applyFootWorldOrientation(
  soldierRoot: THREE.Object3D,
  leg: LimbRig,
  pitch: number,
  yaw: number
): void {
  if (!leg.lowerPivot.parent) return;
  leg.lowerPivot.updateWorldMatrix(true, false);
  leg.lowerPivot.getWorldQuaternion(_lowerWorldQuatInv).invert();
  soldierRoot.getWorldQuaternion(_rootWorldQuat);

  _yawQuat.setFromAxisAngle(_axisY, yaw);
  _pitchQuat.setFromAxisAngle(_axisX, pitch);

  _desiredFootWorldQuat.copy(_rootWorldQuat).multiply(_yawQuat).multiply(_pitchQuat);
  leg.endPivot.quaternion.copy(_lowerWorldQuatInv).multiply(_desiredFootWorldQuat);
}

export class SoldierAnimationController {
  private autoElapsed = 0;
  private gaitTime = 0;
  private shootClock = 0;
  private shootBlend = 0; // 0 = walk pose (gun on back), 1 = shoot pose (gun forward in hands)
  private mode: ViewerMode = 'auto';
  private paused = false;
  private recoilKick = 0;
  private lastShotIndex = -1;
  private currentFlash = 0;
  private currentShotSeed = 0;
  private lastLabel = '';

  constructor(
    private readonly soldier: SoldierRig,
    private readonly rifle: MP6RifleRig,
    private readonly onPhaseChange?: (status: PhaseStatus) => void
  ) {}

  public getMode(): ViewerMode {
    return this.mode;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public setMode(nextMode: ViewerMode): void {
    this.mode = nextMode;
    if (nextMode === 'auto') {
      // Seamlessly align loop clock to whichever side of the loop matches current pose
      if (this.shootBlend > 0.5) {
        this.autoElapsed = PHASE_DURATIONS.walk + PHASE_DURATIONS.toShoot;
      } else {
        this.autoElapsed = 0;
      }
      this.lastShotIndex = -1;
    } else if (nextMode === 'shoot') {
      this.shootClock = 0;
      this.lastShotIndex = -1;
    }
    this.emitStatus(true);
  }

  public setPaused(nextPaused: boolean): void {
    if (this.paused === nextPaused) return;
    this.paused = nextPaused;
    this.emitStatus(true);
  }

  public reset(): void {
    this.autoElapsed = 0;
    this.gaitTime = 0.22; // start mid-stride so foot lift reads immediately on frame 1
    this.shootClock = 0;
    this.shootBlend = 0;
    this.mode = 'auto';
    this.paused = false;
    this.recoilKick = 0;
    this.lastShotIndex = -1;
    this.currentFlash = 0;
    this.currentShotSeed = 0;
    this.lastLabel = '';
    this.applyPose(0);
    this.emitStatus(true);
  }

  public update(delta: number): void {
    if (this.paused) {
      // Frozen exactly in current pose (muzzle flash, recoil, limb angles preserved)
      return;
    }
    const dt = Math.min(delta, 0.05);
    this.applyPose(dt);
    this.emitStatus(false);
  }

  private getCurrentPhase(): AnimationPhase {
    if (this.mode === 'auto') {
      const t1 = PHASE_DURATIONS.walk;
      const t2 = t1 + PHASE_DURATIONS.toShoot;
      const t3 = t2 + PHASE_DURATIONS.shoot;
      if (this.autoElapsed < t1) return 'walk';
      if (this.autoElapsed < t2) return 'toShoot';
      if (this.autoElapsed < t3) return 'shoot';
      return 'toWalk';
    }
    if (this.mode === 'walk') {
      return this.shootBlend <= 0.02 ? 'walk' : 'toWalk';
    }
    // manual 'shoot'
    return this.shootBlend >= 0.98 ? 'shoot' : 'toShoot';
  }

  private resolveLabel(phase: AnimationPhase): string {
    if (this.paused) return 'PAUSED';
    switch (phase) {
      case 'walk':
        return 'WALK - GUN ON BACK';
      case 'toShoot':
        return 'READYING WEAPON';
      case 'shoot':
        return 'ATTACK / SHOOT';
      case 'toWalk':
        return 'STOWING WEAPON';
    }
  }

  private emitStatus(force: boolean): void {
    const phase = this.getCurrentPhase();
    const label = this.resolveLabel(phase);
    if (!force && label === this.lastLabel) return;
    this.lastLabel = label;
    this.onPhaseChange?.({
      phase,
      mode: this.mode,
      paused: this.paused,
      label,
    });
  }

  private applyPose(dt: number): void {
    // Advance continuous walking gait phase when moving
    this.gaitTime += dt * WALK_CYCLE_RATE;

    let targetBlend = 0;
    let isActivelyShooting = false;

    if (this.mode === 'auto') {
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
    } else if (this.mode === 'walk') {
      targetBlend = 0;
      if (dt > 0) {
        const step = dt / 0.72;
        this.shootBlend = Math.max(0, this.shootBlend - step);
      }
    } else {
      // manual 'shoot'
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

    // --- Shot firing, recoil & muzzle flash ---
    let flashIntensity = 0;
    let shotSeed = this.currentShotSeed;

    if (isActivelyShooting) {
      if (this.mode === 'auto') {
        const t2 = PHASE_DURATIONS.walk + PHASE_DURATIONS.toShoot;
        this.shootClock = Math.max(0, this.autoElapsed - t2);
      } else {
        this.shootClock += dt;
      }

      const shotIdx = Math.floor((this.shootClock + 0.001) / SHOT_INTERVAL);
      const timeSinceShot = this.shootClock - shotIdx * SHOT_INTERVAL;

      if (shotIdx > this.lastShotIndex) {
        if (this.lastShotIndex >= 0 || timeSinceShot < 0.12) {
          this.recoilKick = 1.0;
        }
        this.lastShotIndex = shotIdx;
      }

      if (timeSinceShot >= 0 && timeSinceShot < FLASH_DURATION) {
        const flashT = 1 - timeSinceShot / FLASH_DURATION;
        flashIntensity = Math.pow(flashT, 0.55);
        shotSeed = (shotIdx % 17) + 1.37;
      }
    } else {
      this.lastShotIndex = -1;
      if (targetBlend === 0) {
        this.shootClock = 0;
      }
    }

    this.currentFlash = flashIntensity;
    this.currentShotSeed = shotSeed;

    // Exponentially damp recoil kick
    const dampFactor = dt > 0 ? Math.exp(-15 * dt) : 1;
    this.recoilKick *= dampFactor;
    if (this.recoilKick < 0.002) this.recoilKick = 0;

    const { pelvis, spine, head, leftLeg, rightLeg, leftArm, rightArm, backSlingGroup } =
      this.soldier;

    // --- 1. Real Non-Sliding Walking Gait Trajectory (Left = u, Right = u + 0.5) ---
    const uL = this.gaitTime % 1;
    const uR = (this.gaitTime + 0.5) % 1;
    const leftFoot = sampleWalkFoot(uL);
    const rightFoot = sampleWalkFoot(uR);

    // Inverted-pendulum body bob driven directly by the active stance leg height
    const activeStanceH = Math.max(leftFoot.stanceHeight, rightFoot.stanceHeight);
    const walkPelvisY = 0.875 + activeStanceH * 0.04;
    const walkPhaseRad = uL * Math.PI * 2;
    const walkSwayX = Math.cos(walkPhaseRad) * 0.022;
    // Left foot forward at uL = 0.0 (sin=0, cos=1) -> right shoulder & hip counter-rotate naturally
    const strideWave = Math.cos(walkPhaseRad); // +1 when LEFT foot forward, -1 when RIGHT foot forward
    const walkHipRotY = strideWave * 0.09;
    const walkHipRotZ = -walkSwayX * 0.7;
    const walkSpineRotY = -strideWave * 0.11;
    const walkSpineRotX = 0.045;

    // Opposite arm swing synced 100% to leg stride:
    //   when LEFT foot is forward (strideWave=+1): RIGHT arm forward (-X rot), LEFT arm backward (+X rot)
    const walkLeftShoulderX = strideWave * 0.42;
    const walkRightShoulderX = -strideWave * 0.42;
    const walkLeftElbowX = -0.24 - Math.max(0, -strideWave) * 0.28;
    const walkRightElbowX = -0.24 - Math.max(0, strideWave) * 0.28;

    // --- 2. Planted Tactical Shooting Stance ---
    const breath = Math.sin(this.gaitTime * 2.1) * 0.005;
    const shootPelvisY = 0.905 + breath;
    const shootHipRotY = -0.26;
    const shootSpineRotY = -0.22;
    const shootSpineRotX = 0.1 - this.recoilKick * 0.045;

    // --- 3. Blend Pelvis, Spine, Head ---
    pelvis.position.set(
      THREE.MathUtils.lerp(walkSwayX, 0, shootWeight),
      THREE.MathUtils.lerp(walkPelvisY, shootPelvisY, shootWeight),
      THREE.MathUtils.lerp(0, -0.02, shootWeight)
    );
    pelvis.rotation.set(
      0,
      THREE.MathUtils.lerp(walkHipRotY, shootHipRotY, shootWeight),
      THREE.MathUtils.lerp(walkHipRotZ, 0, shootWeight)
    );

    spine.rotation.set(
      THREE.MathUtils.lerp(walkSpineRotX, shootSpineRotX, shootWeight),
      THREE.MathUtils.lerp(walkSpineRotY, shootSpineRotY, shootWeight),
      THREE.MathUtils.lerp(0, -0.04, shootWeight)
    );

    head.rotation.set(
      THREE.MathUtils.lerp(-0.02, -0.03 + this.recoilKick * 0.03, shootWeight),
      THREE.MathUtils.lerp(strideWave * 0.025, 0.46, shootWeight),
      THREE.MathUtils.lerp(0, 0.075, shootWeight)
    );

    // Base FK arms for walk (smoothly overridden by IK when weapon comes into hands)
    leftArm.upperPivot.rotation.set(walkLeftShoulderX * walkWeight, 0, 0.13);
    leftArm.lowerPivot.rotation.set(walkLeftElbowX * walkWeight - 0.14 * shootWeight, 0, 0);
    leftArm.endPivot.rotation.set(0, 0, 0);

    rightArm.upperPivot.rotation.set(walkRightShoulderX * walkWeight, 0, -0.13);
    rightArm.lowerPivot.rotation.set(walkRightElbowX * walkWeight - 0.14 * shootWeight, 0, 0);
    rightArm.endPivot.rotation.set(0, 0, 0);

    // Show torso back sling while rifle is mounted on back
    backSlingGroup.visible = shootWeight < 0.35;

    this.soldier.root.updateMatrixWorld(true);

    // --- 4. Exact 2-Bone Leg IK (Zero Sliding, High Swing Lift, Heel-First Plant) ---
    // Shooting stance feet planted firmly flat at y = 0 (left foot forward, right foot back)
    const leftAnkleX = THREE.MathUtils.lerp(0.105, 0.14, shootWeight);
    const leftAnkleY = THREE.MathUtils.lerp(leftFoot.ankleY, FOOT_SOLE_DROP, shootWeight);
    const leftAnkleZ = THREE.MathUtils.lerp(leftFoot.z, 0.21, shootWeight);
    const leftFootPitch = THREE.MathUtils.lerp(leftFoot.pitch, 0, shootWeight);
    const leftFootYaw = THREE.MathUtils.lerp(0.03, -0.06, shootWeight);

    _footTargetWorld.set(leftAnkleX, leftAnkleY, leftAnkleZ);
    this.soldier.root.localToWorld(_footTargetWorld);
    _kneePoleWorld.set(leftAnkleX + 0.03, 0.56, leftAnkleZ + 0.85);
    this.soldier.root.localToWorld(_kneePoleWorld);
    solveLegIKWorld(leftLeg, _footTargetWorld, _kneePoleWorld);
    applyFootWorldOrientation(this.soldier.root, leftLeg, leftFootPitch, leftFootYaw);

    const rightAnkleX = THREE.MathUtils.lerp(-0.105, -0.15, shootWeight);
    const rightAnkleY = THREE.MathUtils.lerp(rightFoot.ankleY, FOOT_SOLE_DROP, shootWeight);
    const rightAnkleZ = THREE.MathUtils.lerp(rightFoot.z, -0.19, shootWeight);
    const rightFootPitch = THREE.MathUtils.lerp(rightFoot.pitch, 0, shootWeight);
    const rightFootYaw = THREE.MathUtils.lerp(-0.03, -0.34, shootWeight);

    _footTargetWorld.set(rightAnkleX, rightAnkleY, rightAnkleZ);
    this.soldier.root.localToWorld(_footTargetWorld);
    _kneePoleWorld.set(rightAnkleX - 0.03, 0.56, rightAnkleZ + 0.85);
    this.soldier.root.localToWorld(_kneePoleWorld);
    solveLegIKWorld(rightLeg, _footTargetWorld, _kneePoleWorld);
    applyFootWorldOrientation(this.soldier.root, rightLeg, rightFootPitch, rightFootYaw);

    // --- 5. MP6 Rifle World Transform (Diagonal Back Mount <-> Smooth Side Arc <-> Forward Aim) ---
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

    // --- 6. Analytical 2-Bone Arm IK (locks hands firmly onto MP6 pistol grip & handguard) ---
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

    // --- 7. Muzzle Flash Cone + Star + PointLight ---
    this.rifle.setMuzzleFlash(this.currentFlash, this.currentShotSeed);
  }
}
