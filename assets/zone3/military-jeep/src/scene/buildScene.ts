import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildEnvironment } from './buildEnvironment';
import { buildJeep, JEEP_METRICS } from './buildJeep';
import {
  buildDriver,
  buildGunnerAndTurret,
  solveTwoBoneArmLocal,
} from './buildSoldiers';
import { createProceduralTextures, createSkyDome } from './textures';

export type AnimationPhase = 'IDLE' | 'DRIVING' | 'AIMING' | 'FIRING';

export interface SceneSnapshot {
  phase: AnimationPhase;
  paused: boolean;
  autoLoop: boolean;
}

export interface JeepSceneController {
  triggerDrive: () => void;
  triggerAimFire: () => void;
  toggleAutoLoop: () => void;
  togglePause: () => void;
  resetView: () => void;
  dispose: () => void;
}

interface TracerItem {
  mesh: THREE.Mesh;
  active: boolean;
  age: number;
  life: number;
  start: THREE.Vector3;
  end: THREE.Vector3;
}

interface ParticleItem {
  sprite: THREE.Sprite;
  active: boolean;
  age: number;
  life: number;
  vel: THREE.Vector3;
  startScale: number;
  endScale: number;
  startOpacity: number;
}

// Fixed empty-range aim directions off to the front-right so the turret sweeps, yaws & pitches realistically
const RANGE_AIM_POINTS: readonly THREE.Vector3[] = [
  new THREE.Vector3(-4.2, 1.02, 6.2),
  new THREE.Vector3(-5.8, 0.90, 5.2),
  new THREE.Vector3(-2.8, 1.18, 7.4),
];

// Tight world-space bounding points covering ONLY the olive-drab jeep, white hood star, driver & standing gunner turret
const FRAMING_POINTS: readonly THREE.Vector3[] = [
  new THREE.Vector3(0.98, 0.0, 1.84),    // jeep front-left bumper
  new THREE.Vector3(-0.98, 0.0, 1.84),   // jeep front-right bumper
  new THREE.Vector3(0.98, 0.0, -1.90),   // jeep rear-left bumperette
  new THREE.Vector3(-0.98, 0.0, -1.90),  // jeep rear-right + spare tire
  new THREE.Vector3(0.0, 2.38, -1.52),   // standing gunner helmet top
  new THREE.Vector3(0.0, 1.15, 1.15),    // hood white star center
  new THREE.Vector3(0.42, 1.62, -0.05),  // driver helmet/face
  new THREE.Vector3(0.96, 0.86, 1.18),   // front-left outer wheel
  new THREE.Vector3(-0.96, 0.86, -1.10), // rear-right outer wheel
];

interface CameraPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  distance: number;
}

function computeResponsiveCameraPose(aspect: number): CameraPose {
  const safeAspect = Math.max(0.42, aspect);
  const isNarrow = safeAspect < 0.95;
  const isSquare = safeAspect >= 0.95 && safeAspect < 1.25;

  // Tight heroic front three-quarter angle centered directly on the jeep:
  // hood white circle-star, vertical grille, seated driver, standing gunner, turret & spinning wheels all large and crisp!
  const fov = isNarrow ? 44 : isSquare ? 40 : 36;
  const viewDir = isNarrow
    ? new THREE.Vector3(0.56, 0.42, 0.71).normalize()
    : isSquare
      ? new THREE.Vector3(0.64, 0.36, 0.68).normalize()
      : new THREE.Vector3(0.68, 0.33, 0.65).normalize();

  const target = new THREE.Vector3(0.0, isNarrow ? 0.96 : 1.00, 0.02);

  // Camera basis vectors matching lookAt(target)
  const forward = viewDir.clone().negate();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
  const camUp = new THREE.Vector3().crossVectors(right, forward).normalize();

  const tanHalfV = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));
  const tanHalfH = tanHalfV * safeAspect;

  // Confident hero fill keeping clean margin around edges and top/bottom HUD bars
  const fillH = isNarrow ? 0.84 : 0.78;
  const fillV = isNarrow ? 0.68 : 0.74;

  let requiredDist = isNarrow ? 5.6 : 5.2;
  const rel = new THREE.Vector3();
  for (const pt of FRAMING_POINTS) {
    rel.subVectors(pt, target);
    const rx = Math.abs(rel.dot(right));
    const uy = Math.abs(rel.dot(camUp));
    const dz = rel.dot(forward);
    const dH = rx / (tanHalfH * fillH) - dz;
    const dV = uy / (tanHalfV * fillV) - dz;
    requiredDist = Math.max(requiredDist, dH, dV);
  }

  const pos = target.clone().addScaledVector(viewDir, requiredDist);
  return { pos, target, fov, distance: requiredDist };
}

// Reusable scratch math objects (zero per-frame GC allocations)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _vecD = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _bendLeftDriver = new THREE.Vector3(0.45, -0.55, -0.35);
const _bendRightDriver = new THREE.Vector3(-0.45, -0.55, -0.35);
const _bendLeftGunner = new THREE.Vector3(0.45, -0.65, -0.25);
const _bendRightGunner = new THREE.Vector3(-0.45, -0.65, -0.25);

function detectSoftwareWebGL(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function shortestAngleDiff(from: number, to: number): number {
  let diff = (to - from + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

export function initJeepScene(
  container: HTMLElement,
  onStateChange: (snapshot: SceneSnapshot) => void,
  onContextLost?: (lost: boolean) => void,
): JeepSceneController {
  const isSoftwareGl = detectSoftwareWebGL();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.(true);
  };
  const handleContextRestored = () => {
    onContextLost?.(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#c8dce9');
  scene.fog = new THREE.Fog('#dfe4db', 38, 132);

  // Studio IBL environment reflections via RoomEnvironment on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // Camera & OrbitControls sized responsively centered on the jeep
  const initWidth = container.clientWidth || window.innerWidth;
  const initHeight = container.clientHeight || window.innerHeight;
  const initAspect = initWidth / Math.max(1, initHeight);
  let activeResetPose = computeResponsiveCameraPose(initAspect);

  const camera = new THREE.PerspectiveCamera(activeResetPose.fov, initAspect, 0.1, 280);
  camera.position.copy(activeResetPose.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(activeResetPose.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = true;
  controls.minDistance = 2.8;
  controls.maxDistance = Math.max(28, activeResetPose.distance * 2.2);
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.08;
  controls.update();

  // Sky dome shader
  const skyDome = createSkyDome();
  scene.add(skyDome.mesh);

  // 3-point balanced outdoor daylight rig
  const keySun = new THREE.DirectionalLight('#fff2d6', 2.25);
  keySun.position.set(11, 16, 11);
  keySun.castShadow = !isSoftwareGl;
  keySun.shadow.mapSize.set(2048, 2048);
  keySun.shadow.camera.near = 2;
  keySun.shadow.camera.far = 42;
  keySun.shadow.camera.left = -8;
  keySun.shadow.camera.right = 8;
  keySun.shadow.camera.top = 8;
  keySun.shadow.camera.bottom = -8;
  keySun.shadow.bias = -0.0004;
  keySun.shadow.normalBias = 0.025;
  scene.add(keySun);

  const hemiFill = new THREE.HemisphereLight('#a3c8ec', '#b79668', 0.95);
  hemiFill.position.set(0, 30, 0);
  scene.add(hemiFill);

  const rimLight = new THREE.DirectionalLight('#cfe2f5', 0.62);
  rimLight.position.set(-10, 8, -12);
  scene.add(rimLight);

  // Procedural Textures & Composite 3D Assemblies
  const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
  const environment = buildEnvironment(textures);
  scene.add(environment.group);

  const jeep = buildJeep(textures);
  scene.add(jeep.root);

  const driver = buildDriver(textures);
  jeep.bodyGroup.add(driver.root);

  const gunnerTurret = buildGunnerAndTurret(textures);
  jeep.bodyGroup.add(gunnerTurret.root);

  // ----- Tracer & Particle Pools (pre-allocated for zero-GC 60fps loop) -----
  const tracerGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.0, 6);
  tracerGeo.rotateX(Math.PI / 2);
  const tracerMat = new THREE.MeshBasicMaterial({
    color: 0xffd15c,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const tracers: TracerItem[] = [];
  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(tracerGeo, tracerMat);
    mesh.visible = false;
    scene.add(mesh);
    tracers.push({
      mesh,
      active: false,
      age: 0,
      life: 0.14,
      start: new THREE.Vector3(),
      end: new THREE.Vector3(),
    });
  }

  const dustMatBase = new THREE.SpriteMaterial({
    map: textures.softDustMap,
    color: 0xd9bf96,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitMatBase = new THREE.SpriteMaterial({
    map: textures.softDustMap,
    color: 0xffb347,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const dustParticles: ParticleItem[] = [];
  for (let i = 0; i < 24; i++) {
    const sprite = new THREE.Sprite(dustMatBase.clone());
    sprite.visible = false;
    scene.add(sprite);
    dustParticles.push({
      sprite,
      active: false,
      age: 0,
      life: 0.8,
      vel: new THREE.Vector3(),
      startScale: 0.35,
      endScale: 1.4,
      startOpacity: 0.55,
    });
  }

  const sparkParticles: ParticleItem[] = [];
  for (let i = 0; i < 16; i++) {
    const sprite = new THREE.Sprite(hitMatBase.clone());
    sprite.visible = false;
    scene.add(sprite);
    sparkParticles.push({
      sprite,
      active: false,
      age: 0,
      life: 0.25,
      vel: new THREE.Vector3(),
      startScale: 0.25,
      endScale: 0.72,
      startOpacity: 0.9,
    });
  }

  // ----- Compute desired turret yaw & pitch toward fixed downrange direction -----
  const computeTurretAngles = (targetWorld: THREE.Vector3): { yaw: number; pitch: number } => {
    gunnerTurret.root.getWorldPosition(_vecA);
    const pivotY = _vecA.y + 1.24;
    const dx = targetWorld.x - _vecA.x;
    const dy = targetWorld.y - pivotY;
    const dz = targetWorld.z - _vecA.z;
    const horiz = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const pitch = THREE.MathUtils.clamp(-Math.atan2(dy, Math.max(0.01, horiz)), -0.35, 0.32);
    return { yaw, pitch };
  };

  let aimPointIdx = 0;
  let activeAimPoint = RANGE_AIM_POINTS[aimPointIdx];

  // Initial posed idle: turret aimed off to the front-right range direction
  scene.updateMatrixWorld(true);
  const initialAngles = computeTurretAngles(activeAimPoint);
  let turretYaw = initialAngles.yaw;
  let turretPitch = initialAngles.pitch;
  gunnerTurret.yawGroup.rotation.y = turretYaw;
  gunnerTurret.pitchGroup.rotation.x = turretPitch;

  // Driver & gunner limb IK keeping hands locked to steering wheel and spade grips
  const updateCrewArmIK = () => {
    jeep.bodyGroup.updateMatrixWorld(true);

    jeep.steeringHandTargets.left.getWorldPosition(_vecA);
    driver.torsoGroup.worldToLocal(_vecA);
    solveTwoBoneArmLocal(driver.leftArm, _vecA, _bendLeftDriver, 0.22, 0.21);

    jeep.steeringHandTargets.right.getWorldPosition(_vecB);
    driver.torsoGroup.worldToLocal(_vecB);
    solveTwoBoneArmLocal(driver.rightArm, _vecB, _bendRightDriver, 0.22, 0.21);

    gunnerTurret.gripLeft.getWorldPosition(_vecC);
    gunnerTurret.gunnerTorso.worldToLocal(_vecC);
    solveTwoBoneArmLocal(gunnerTurret.leftArm, _vecC, _bendLeftGunner, 0.23, 0.22);

    gunnerTurret.gripRight.getWorldPosition(_vecD);
    gunnerTurret.gunnerTorso.worldToLocal(_vecD);
    solveTwoBoneArmLocal(gunnerTurret.rightArm, _vecD, _bendRightGunner, 0.23, 0.22);
  };
  updateCrewArmIK();

  // ----- Spawn helpers -----
  const spawnTracer = (startWorld: THREE.Vector3, endWorld: THREE.Vector3) => {
    const slot = tracers.find((t) => !t.active) ?? tracers[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.12;
    slot.start.copy(startWorld);
    slot.end.copy(endWorld);
    slot.mesh.visible = true;
  };

  const spawnDust = (worldPos: THREE.Vector3, vx: number, vy: number, vz: number) => {
    const slot = dustParticles.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.age = 0;
    slot.life = 0.65 + Math.random() * 0.4;
    slot.startScale = 0.30 + Math.random() * 0.18;
    slot.endScale = 1.25 + Math.random() * 0.55;
    slot.startOpacity = 0.48;
    slot.vel.set(vx, vy, vz);
    slot.sprite.position.copy(worldPos);
    slot.sprite.scale.setScalar(slot.startScale);
    slot.sprite.visible = true;
    (slot.sprite.material as THREE.SpriteMaterial).opacity = slot.startOpacity;
  };

  const spawnHitSpark = (worldPos: THREE.Vector3) => {
    const slot = sparkParticles.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.age = 0;
    slot.life = 0.19 + Math.random() * 0.10;
    slot.startScale = 0.24;
    slot.endScale = 0.72 + Math.random() * 0.24;
    slot.startOpacity = 0.92;
    slot.vel.set(
      (Math.random() - 0.5) * 1.6,
      0.5 + Math.random() * 1.4,
      (Math.random() - 0.5) * 1.6,
    );
    slot.sprite.position.copy(worldPos);
    slot.sprite.scale.setScalar(slot.startScale);
    slot.sprite.visible = true;
    (slot.sprite.material as THREE.SpriteMaterial).opacity = slot.startOpacity;
  };

  // ----- State Machine -----
  let phase: AnimationPhase = 'IDLE';
  let paused = false;
  let autoLoop = false;
  let phaseTimer = 0;
  let autoPauseTimer = 0;
  let autoNextAction: 'DRIVE' | 'AIM_FIRE' = 'DRIVE';

  let simTime = 0;
  let driveSpeed = 0;
  let driveDustAccum = 0;
  let wheelAngle = 0;
  let steerAngle = 0;
  let jeepSurgeZ = 0;
  let recoilOffset = 0;
  let fireShotCooldown = 0;
  let muzzleFlashTimer = 0;
  let shotsInBurst = 0;

  let camResetActive = false;
  let userHasOrbited = false;
  controls.addEventListener('start', () => {
    camResetActive = false;
    userHasOrbited = true;
  });

  const emitState = () => {
    onStateChange({ phase, paused, autoLoop });
  };
  emitState();

  const beginDrive = () => {
    phase = 'DRIVING';
    phaseTimer = 0;
    autoPauseTimer = 0;
    gunnerTurret.muzzleFlashGroup.visible = false;
    gunnerTurret.muzzleLight.intensity = 0;
    emitState();
  };

  const beginAimFire = () => {
    aimPointIdx = (aimPointIdx + 1) % RANGE_AIM_POINTS.length;
    activeAimPoint = RANGE_AIM_POINTS[aimPointIdx];
    phase = 'AIMING';
    phaseTimer = 0;
    autoPauseTimer = 0;
    shotsInBurst = 0;
    fireShotCooldown = 0;
    emitState();
  };

  const controller: JeepSceneController = {
    triggerDrive: () => {
      if (paused) paused = false;
      beginDrive();
    },
    triggerAimFire: () => {
      if (paused) paused = false;
      beginAimFire();
    },
    toggleAutoLoop: () => {
      autoLoop = !autoLoop;
      if (autoLoop && paused) paused = false;
      if (autoLoop && phase === 'IDLE') {
        autoPauseTimer = 0;
        if (autoNextAction === 'DRIVE') {
          autoNextAction = 'AIM_FIRE';
          beginDrive();
        } else {
          autoNextAction = 'DRIVE';
          beginAimFire();
        }
      } else {
        emitState();
      }
    },
    togglePause: () => {
      paused = !paused;
      emitState();
    },
    resetView: () => {
      activeResetPose = computeResponsiveCameraPose(camera.aspect);
      camera.fov = activeResetPose.fov;
      camera.updateProjectionMatrix();
      controls.maxDistance = Math.max(28, activeResetPose.distance * 2.2);
      camResetActive = true;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      environment.dispose();
      jeep.dispose();
      driver.dispose();
      gunnerTurret.dispose();
      textures.dispose();
      skyDome.dispose();
      tracerGeo.dispose();
      tracerMat.dispose();
      dustMatBase.dispose();
      hitMatBase.dispose();
      for (const p of dustParticles) p.sprite.material.dispose();
      for (const p of sparkParticles) p.sprite.material.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    const nextAspect = w / h;
    activeResetPose = computeResponsiveCameraPose(nextAspect);
    camera.aspect = nextAspect;
    controls.maxDistance = Math.max(28, activeResetPose.distance * 2.2);
    if (!userHasOrbited) {
      camera.fov = activeResetPose.fov;
      camera.position.copy(activeResetPose.pos);
      controls.target.copy(activeResetPose.target);
      controls.update();
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  let frameId = 0;
  let disposed = false;
  let lastTs = performance.now();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function updateSimulation(dt: number) {
    simTime += dt;
    phaseTimer += dt;

    let targetSpeed = 0;
    let targetSteer = 0;
    let targetSurgeZ = 0;
    let bodyPitch = 0;
    let bodyBob = 0;

    if (phase === 'DRIVING') {
      const duration = 2.6;
      const t = Math.min(1, phaseTimer / duration);
      const accel = t < 0.2 ? t / 0.2 : t > 0.78 ? (1 - t) / 0.22 : 1.0;
      targetSpeed = 9.0 * Math.sin((accel * Math.PI) / 2);
      targetSteer = Math.sin(phaseTimer * 3.1) * 0.24;
      targetSurgeZ = 0.26 * accel;
      bodyBob = Math.abs(Math.sin(phaseTimer * 16.5)) * 0.032 + Math.sin(phaseTimer * 9.5) * 0.015;
      bodyPitch = t < 0.25 ? -0.025 : t > 0.75 ? 0.022 : 0.0;

      // Tire dust puffs kicked up behind rear wheels while driving
      driveDustAccum += dt * (targetSpeed / 7.5);
      if (driveDustAccum > 0.085) {
        driveDustAccum = 0;
        _vecA.copy(jeep.rearLeftTirePos).add(jeep.root.position);
        spawnDust(_vecA, (Math.random() - 0.5) * 0.5, 0.45 + Math.random() * 0.3, -1.8 - Math.random() * 0.9);
        _vecB.copy(jeep.rearRightTirePos).add(jeep.root.position);
        spawnDust(_vecB, (Math.random() - 0.5) * 0.5, 0.45 + Math.random() * 0.3, -1.8 - Math.random() * 0.9);
      }

      if (phaseTimer >= duration) {
        phase = 'IDLE';
        phaseTimer = 0;
        autoPauseTimer = 0.45;
        emitState();
      }
    } else if (phase === 'AIMING') {
      if (phaseTimer >= 0.55) {
        phase = 'FIRING';
        phaseTimer = 0;
        shotsInBurst = 0;
        fireShotCooldown = 0;
        emitState();
      }
    } else if (phase === 'FIRING') {
      const fireInterval = 0.11;
      fireShotCooldown -= dt;
      if (fireShotCooldown <= 0 && shotsInBurst < 8) {
        fireShotCooldown = fireInterval;
        shotsInBurst++;
        muzzleFlashTimer = 0.068;
        recoilOffset = 0.125;

        // Fire bright tracer from exact barrel tip downrange toward empty ground direction
        gunnerTurret.muzzleTip.getWorldPosition(_vecA);
        const spreadX = (Math.random() - 0.5) * 0.22;
        const spreadY = (Math.random() - 0.5) * 0.18;
        _vecB.set(
          activeAimPoint.x + spreadX,
          activeAimPoint.y + spreadY,
          activeAimPoint.z,
        );
        spawnTracer(_vecA, _vecB);
        spawnHitSpark(_vecB);
      }

      if (shotsInBurst >= 8 && phaseTimer > 1.08) {
        gunnerTurret.muzzleFlashGroup.visible = false;
        gunnerTurret.muzzleLight.intensity = 0;
        phase = 'IDLE';
        phaseTimer = 0;
        autoPauseTimer = 0.85;
        emitState();
      }
    } else if (phase === 'IDLE' && autoLoop) {
      autoPauseTimer -= dt;
      if (autoPauseTimer <= 0) {
        if (autoNextAction === 'DRIVE') {
          autoNextAction = 'AIM_FIRE';
          beginDrive();
        } else {
          autoNextAction = 'DRIVE';
          beginAimFire();
        }
      }
    }

    // Smooth jeep drive kinematics (ground scrolls past while wheels rotate rigidly around axle)
    driveSpeed = THREE.MathUtils.damp(driveSpeed, targetSpeed, 6.5, dt);
    steerAngle = THREE.MathUtils.damp(steerAngle, targetSteer, 8.0, dt);
    jeepSurgeZ = THREE.MathUtils.damp(jeepSurgeZ, targetSurgeZ, 4.0, dt);

    const distDelta = driveSpeed * dt;
    if (distDelta > 0.0001) {
      environment.scroll(distDelta);
      wheelAngle += distDelta / JEEP_METRICS.wheelRadius;
    }

    for (const w of jeep.wheelMeshes) {
      w.rotation.x = wheelAngle;
    }
    for (const fp of jeep.frontWheelPivots) {
      fp.rotation.y = steerAngle;
    }
    jeep.steeringWheel.rotation.z = -steerAngle * 2.1;

    const engineIdleVib = Math.sin(simTime * 22.0) * 0.0022;
    jeep.root.position.z = jeepSurgeZ;
    jeep.bodyGroup.position.y =
      bodyBob + engineIdleVib + (phase === 'FIRING' ? Math.sin(simTime * 68) * 0.006 : 0);
    jeep.bodyGroup.rotation.x = THREE.MathUtils.damp(jeep.bodyGroup.rotation.x, bodyPitch, 7.0, dt);
    jeep.bodyGroup.rotation.z = THREE.MathUtils.damp(
      jeep.bodyGroup.rotation.z,
      steerAngle * 0.045,
      7.0,
      dt,
    );

    driver.torsoGroup.rotation.x = 0.10 + Math.sin(simTime * 2.2) * 0.015;
    driver.headGroup.rotation.y = steerAngle * 0.55 + Math.sin(simTime * 0.9) * 0.06;

    // Smooth turret yaw & pitch tracking toward fixed downrange aim point
    const desired = computeTurretAngles(activeAimPoint);
    const yawDiff = shortestAngleDiff(turretYaw, desired.yaw);
    const trackRate = phase === 'AIMING' ? 7.5 : phase === 'FIRING' ? 9.5 : 3.5;
    turretYaw += yawDiff * (1 - Math.exp(-trackRate * dt));
    turretPitch = THREE.MathUtils.damp(turretPitch, desired.pitch, trackRate, dt);

    recoilOffset = THREE.MathUtils.damp(recoilOffset, 0, 22.0, dt);
    const shakeX = muzzleFlashTimer > 0 ? (Math.random() - 0.5) * 0.018 : 0;
    const shakePitch = muzzleFlashTimer > 0 ? -0.025 : 0;

    gunnerTurret.yawGroup.rotation.y = turretYaw;
    gunnerTurret.pitchGroup.rotation.x = turretPitch + shakePitch;
    gunnerTurret.recoilGroup.position.set(shakeX, 0, -recoilOffset);

    gunnerTurret.gunnerTorso.rotation.x =
      0.14 - recoilOffset * 0.45 + Math.sin(simTime * 2.5) * 0.014;
    gunnerTurret.gunnerHead.rotation.x = -0.10 + recoilOffset * 0.25;

    if (muzzleFlashTimer > 0) {
      muzzleFlashTimer -= dt;
      gunnerTurret.muzzleFlashGroup.visible = true;
      gunnerTurret.muzzleFlashGroup.rotation.z = Math.random() * Math.PI * 2;
      const fs = 0.78 + Math.random() * 0.52;
      gunnerTurret.muzzleFlashGroup.scale.set(fs, fs, 0.85 + Math.random() * 0.55);
      gunnerTurret.muzzleLight.intensity = 10 + Math.random() * 14;
    } else {
      gunnerTurret.muzzleFlashGroup.visible = false;
      gunnerTurret.muzzleLight.intensity = 0;
    }

    updateCrewArmIK();

    // Update active tracer lines
    for (const tr of tracers) {
      if (!tr.active) continue;
      tr.age += dt;
      if (tr.age >= tr.life) {
        tr.active = false;
        tr.mesh.visible = false;
        continue;
      }
      const u = tr.age / tr.life;
      _dir.subVectors(tr.end, tr.start);
      const totalLen = _dir.length();
      if (totalLen < 0.01) continue;
      _dir.divideScalar(totalLen);
      const segLen = Math.min(2.1, totalLen * 0.42);
      const centerDist = u * totalLen;
      tr.mesh.position.copy(tr.start).addScaledVector(_dir, centerDist);
      tr.mesh.scale.set(1, 1, segLen);
      tr.mesh.quaternion.setFromUnitVectors(_vecC.set(0, 0, 1), _dir);
    }

    // Update dust & impact spark sprites
    for (const p of dustParticles) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      const u = p.age / p.life;
      p.sprite.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(1 - Math.min(0.9, dt * 1.4));
      p.sprite.scale.setScalar(THREE.MathUtils.lerp(p.startScale, p.endScale, u));
      (p.sprite.material as THREE.SpriteMaterial).opacity = p.startOpacity * (1 - u);
    }

    for (const p of sparkParticles) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      const u = p.age / p.life;
      p.sprite.position.addScaledVector(p.vel, dt);
      p.sprite.scale.setScalar(THREE.MathUtils.lerp(p.startScale, p.endScale, u));
      (p.sprite.material as THREE.SpriteMaterial).opacity = p.startOpacity * (1 - u * u);
    }
  }

  function tick(now: number) {
    if (disposed) return;
    const rawDt = (now - lastTs) / 1000;
    lastTs = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (!paused) {
      updateSimulation(dt);
    }

    if (camResetActive) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, activeResetPose.pos.x, 6.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, activeResetPose.pos.y, 6.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, activeResetPose.pos.z, 6.5, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, activeResetPose.target.x, 6.5, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, activeResetPose.target.y, 6.5, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, activeResetPose.target.z, 6.5, dt);
      if (
        camera.position.distanceTo(activeResetPose.pos) < 0.03 &&
        controls.target.distanceTo(activeResetPose.target) < 0.03
      ) {
        camera.position.copy(activeResetPose.pos);
        controls.target.copy(activeResetPose.target);
        camResetActive = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  frameId = requestAnimationFrame(tick);

  return controller;
}
