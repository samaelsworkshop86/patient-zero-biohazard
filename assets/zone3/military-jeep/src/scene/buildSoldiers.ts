import * as THREE from 'three';
import { JEEP_METRICS } from './buildJeep';
import type { ProceduralTextureSet } from './textures';

export interface DriverRefs {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: {
    upper: THREE.Mesh;
    fore: THREE.Mesh;
    elbow: THREE.Mesh;
    hand: THREE.Mesh;
    shoulderLocal: THREE.Vector3;
  };
  rightArm: {
    upper: THREE.Mesh;
    fore: THREE.Mesh;
    elbow: THREE.Mesh;
    hand: THREE.Mesh;
    shoulderLocal: THREE.Vector3;
  };
  dispose: () => void;
}

export interface GunnerTurretRefs {
  root: THREE.Group;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  recoilGroup: THREE.Group;
  gunnerTorso: THREE.Group;
  gunnerHead: THREE.Group;
  muzzleTip: THREE.Object3D;
  muzzleFlashGroup: THREE.Group;
  muzzleLight: THREE.PointLight;
  gripLeft: THREE.Object3D;
  gripRight: THREE.Object3D;
  leftArm: {
    upper: THREE.Mesh;
    fore: THREE.Mesh;
    elbow: THREE.Mesh;
    hand: THREE.Mesh;
    shoulderLocal: THREE.Vector3;
  };
  rightArm: {
    upper: THREE.Mesh;
    fore: THREE.Mesh;
    elbow: THREE.Mesh;
    hand: THREE.Mesh;
    shoulderLocal: THREE.Vector3;
  };
  dispose: () => void;
}

interface SoldierMaterials {
  skin: THREE.MeshStandardMaterial;
  camo: THREE.MeshStandardMaterial;
  helmet: THREE.MeshStandardMaterial;
  gear: THREE.MeshStandardMaterial;
  boot: THREE.MeshStandardMaterial;
  eyeDark: THREE.MeshStandardMaterial;
  eyeWhite: THREE.MeshStandardMaterial;
  mouth: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
}

function createSoldierMaterials(
  textures: ProceduralTextureSet,
  track: <T extends { dispose: () => void }>(obj: T) => T,
): SoldierMaterials {
  return {
    skin: track(
      new THREE.MeshStandardMaterial({
        color: 0xe3b48c,
        roughness: 0.62,
        metalness: 0.02,
      }),
    ),
    camo: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.camoMap,
        bumpMap: textures.camoBump,
        bumpScale: 0.008,
        roughness: 0.86,
        metalness: 0.03,
      }),
    ),
    helmet: track(
      new THREE.MeshStandardMaterial({
        color: 0xd8dfd0,
        map: textures.camoMap,
        roughness: 0.72,
        metalness: 0.14,
      }),
    ),
    gear: track(
      new THREE.MeshStandardMaterial({
        color: 0x45472f,
        roughness: 0.84,
        metalness: 0.08,
      }),
    ),
    boot: track(
      new THREE.MeshStandardMaterial({
        color: 0x332419,
        roughness: 0.68,
        metalness: 0.08,
      }),
    ),
    eyeDark: track(
      new THREE.MeshStandardMaterial({
        color: 0x1a1715,
        roughness: 0.25,
        metalness: 0.05,
      }),
    ),
    eyeWhite: track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
      }) as unknown as THREE.MeshStandardMaterial,
    ),
    mouth: track(
      new THREE.MeshStandardMaterial({
        color: 0x9b6452,
        roughness: 0.7,
        metalness: 0.0,
      }),
    ),
    brass: track(
      new THREE.MeshStandardMaterial({
        color: 0xc9a349,
        roughness: 0.3,
        metalness: 0.86,
      }),
    ),
  };
}

function createRoundedSoldierHead(
  mats: SoldierMaterials,
  track: <T extends { dispose: () => void }>(obj: T) => T,
  isHelmet = true,
): THREE.Group {
  const headGroup = new THREE.Group();

  // Neck
  const neckGeo = track(new THREE.CylinderGeometry(0.052, 0.06, 0.08, 12));
  const neck = new THREE.Mesh(neckGeo, mats.skin);
  neck.position.set(0, 0.03, 0);
  neck.castShadow = true;
  headGroup.add(neck);

  // Smooth rounded friendly head
  const headGeo = track(new THREE.SphereGeometry(0.132, 20, 16));
  headGeo.scale(0.96, 1.06, 0.98);
  const head = new THREE.Mesh(headGeo, mats.skin);
  head.position.set(0, 0.165, 0);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Ears
  const earGeo = track(new THREE.SphereGeometry(0.028, 10, 8));
  earGeo.scale(0.65, 1.1, 0.85);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, mats.skin);
    ear.position.set(sx * 0.125, 0.16, -0.01);
    headGroup.add(ear);
  }

  // Subtle nose bump
  const noseGeo = track(new THREE.SphereGeometry(0.021, 10, 8));
  noseGeo.scale(0.85, 0.85, 1.25);
  const nose = new THREE.Mesh(noseGeo, mats.skin);
  nose.position.set(0, 0.15, 0.128);
  headGroup.add(nose);

  // Simple expressive eyes + crisp specular catchlights (facing +Z)
  const eyeGeo = track(new THREE.SphereGeometry(0.017, 10, 8));
  const glintGeo = track(new THREE.SphereGeometry(0.006, 6, 6));
  const browGeo = track(new THREE.BoxGeometry(0.042, 0.010, 0.012));
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, mats.eyeDark);
    eye.position.set(sx * 0.046, 0.176, 0.114);
    headGroup.add(eye);

    const glint = new THREE.Mesh(glintGeo, mats.eyeWhite);
    glint.position.set(sx * 0.046 + 0.005, 0.181, 0.128);
    headGroup.add(glint);

    const brow = new THREE.Mesh(browGeo, mats.boot);
    brow.position.set(sx * 0.046, 0.206, 0.110);
    brow.rotation.z = sx * -0.08;
    headGroup.add(brow);
  }

  // Subtle determined mouth line
  const mouthGeo = track(new THREE.BoxGeometry(0.048, 0.009, 0.012));
  const mouth = new THREE.Mesh(mouthGeo, mats.mouth);
  mouth.position.set(0, 0.112, 0.112);
  headGroup.add(mouth);

  if (isHelmet) {
    // Classic M1 camo helmet dome + flared brim + helmet band + chin strap
    const domeGeo = track(new THREE.SphereGeometry(0.150, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56));
    domeGeo.scale(1.0, 1.0, 1.06);
    const dome = new THREE.Mesh(domeGeo, mats.helmet);
    dome.position.set(0, 0.20, -0.005);
    dome.rotation.x = -0.10;
    dome.castShadow = true;
    headGroup.add(dome);

    const brimGeo = track(new THREE.TorusGeometry(0.145, 0.016, 8, 22));
    brimGeo.rotateX(Math.PI / 2);
    brimGeo.scale(1.0, 1.08, 1.0);
    const brim = new THREE.Mesh(brimGeo, mats.helmet);
    brim.position.set(0, 0.195, -0.004);
    brim.rotation.x = -0.10;
    brim.castShadow = true;
    headGroup.add(brim);

    // Subtle olive helmet band
    const bandGeo = track(new THREE.TorusGeometry(0.146, 0.010, 6, 22));
    bandGeo.rotateX(Math.PI / 2);
    bandGeo.scale(1.0, 1.06, 1.0);
    const band = new THREE.Mesh(bandGeo, mats.gear);
    band.position.set(0, 0.228, -0.006);
    band.rotation.x = -0.10;
    headGroup.add(band);

    // Chin strap curve
    const strapGeo = track(new THREE.TorusGeometry(0.118, 0.009, 6, 18, Math.PI));
    const strap = new THREE.Mesh(strapGeo, mats.gear);
    strap.position.set(0, 0.145, 0.015);
    strap.rotation.x = 0.85;
    strap.rotation.z = Math.PI;
    headGroup.add(strap);
  }

  return headGroup;
}

function createArticulatedArm(
  mats: SoldierMaterials,
  track: <T extends { dispose: () => void }>(obj: T) => T,
  parent: THREE.Object3D,
  shoulderLocal: THREE.Vector3,
) {
  // Unit-length cylinders oriented along +Y so we can stretch & aim them accurately with zero GC!
  const upperGeo = track(new THREE.CylinderGeometry(0.056, 0.064, 1.0, 12));
  const upper = new THREE.Mesh(upperGeo, mats.camo);
  upper.castShadow = true;
  parent.add(upper);

  const elbowGeo = track(new THREE.SphereGeometry(0.054, 10, 8));
  const elbow = new THREE.Mesh(elbowGeo, mats.camo);
  elbow.castShadow = true;
  parent.add(elbow);

  const foreGeo = track(new THREE.CylinderGeometry(0.048, 0.055, 1.0, 12));
  const fore = new THREE.Mesh(foreGeo, mats.camo);
  fore.castShadow = true;
  parent.add(fore);

  const handGeo = track(new THREE.SphereGeometry(0.048, 10, 8));
  const hand = new THREE.Mesh(handGeo, mats.skin);
  hand.castShadow = true;
  parent.add(hand);

  return { upper, fore, elbow, hand, shoulderLocal: shoulderLocal.clone() };
}

// Pre-allocated scratch vectors for 2-bone IK positioning (zero per-frame GC)
const _up = new THREE.Vector3(0, 1, 0);
const _s = new THREE.Vector3();
const _h = new THREE.Vector3();
const _e = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _bend = new THREE.Vector3();
const _side = new THREE.Vector3();

export function solveTwoBoneArmLocal(
  arm: {
    upper: THREE.Mesh;
    fore: THREE.Mesh;
    elbow: THREE.Mesh;
    hand: THREE.Mesh;
    shoulderLocal: THREE.Vector3;
  },
  handTargetLocal: THREE.Vector3,
  bendHintLocal: THREE.Vector3,
  upperLen = 0.27,
  foreLen = 0.26,
): void {
  _s.copy(arm.shoulderLocal);
  _h.copy(handTargetLocal);

  _dir.subVectors(_h, _s);
  const rawDist = _dir.length();
  const maxReach = (upperLen + foreLen) * 0.992;
  const dist = THREE.MathUtils.clamp(rawDist, 0.08, maxReach);
  if (rawDist > 0.0001) {
    _dir.divideScalar(rawDist);
  } else {
    _dir.set(0, 0, 1);
  }

  // Clamp hand position gently if slightly out of reach
  if (rawDist > maxReach) {
    _h.copy(_s).addScaledVector(_dir, maxReach);
  }

  // Law of cosines for elbow distance along shoulder->hand axis
  const cosAngle = THREE.MathUtils.clamp(
    (upperLen * upperLen + dist * dist - foreLen * foreLen) / (2 * upperLen * dist),
    -1,
    1,
  );
  const along = upperLen * cosAngle;
  const perp = Math.sqrt(Math.max(0, upperLen * upperLen - along * along));

  // Orthogonalize bend hint against _dir
  _bend.copy(bendHintLocal).addScaledVector(_dir, -bendHintLocal.dot(_dir));
  if (_bend.lengthSq() < 0.0001) {
    _side.set(0, -1, 0);
    _bend.copy(_side).addScaledVector(_dir, -_side.dot(_dir));
  }
  _bend.normalize();

  _e.copy(_s).addScaledVector(_dir, along).addScaledVector(_bend, perp);

  // Upper arm segment
  _mid.addVectors(_s, _e).multiplyScalar(0.5);
  arm.upper.position.copy(_mid);
  _side.subVectors(_e, _s);
  const uLen = _side.length();
  arm.upper.scale.set(1, uLen, 1);
  if (uLen > 0.0001) {
    _side.divideScalar(uLen);
    arm.upper.quaternion.setFromUnitVectors(_up, _side);
  }

  // Elbow joint
  arm.elbow.position.copy(_e);

  // Forearm segment
  _mid.addVectors(_e, _h).multiplyScalar(0.5);
  arm.fore.position.copy(_mid);
  _side.subVectors(_h, _e);
  const fLen = _side.length();
  arm.fore.scale.set(1, fLen, 1);
  if (fLen > 0.0001) {
    _side.divideScalar(fLen);
    arm.fore.quaternion.setFromUnitVectors(_up, _side);
  }

  // Hand
  arm.hand.position.copy(_h);
}

function createCamoTorso(
  mats: SoldierMaterials,
  track: <T extends { dispose: () => void }>(obj: T) => T,
): THREE.Group {
  const torso = new THREE.Group();

  // Main camo jacket torso
  const bodyGeo = track(new THREE.CylinderGeometry(0.18, 0.16, 0.44, 14));
  bodyGeo.scale(1.18, 1, 0.78);
  const body = new THREE.Mesh(bodyGeo, mats.camo);
  body.position.set(0, 0.24, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  torso.add(body);

  // Rounded shoulders cap
  const shGeo = track(new THREE.SphereGeometry(0.088, 12, 10));
  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(shGeo, mats.camo);
    sh.position.set(sx * 0.20, 0.41, 0);
    sh.castShadow = true;
    torso.add(sh);
  }

  // Collar
  const collarGeo = track(new THREE.TorusGeometry(0.085, 0.025, 8, 16));
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, mats.camo);
  collar.position.set(0, 0.455, 0);
  torso.add(collar);

  // Tactical web belt + brass buckle + pouches
  const beltGeo = track(new THREE.CylinderGeometry(0.172, 0.172, 0.068, 16));
  beltGeo.scale(1.15, 1, 0.8);
  const belt = new THREE.Mesh(beltGeo, mats.gear);
  belt.position.set(0, 0.055, 0);
  torso.add(belt);

  const buckleGeo = track(new THREE.BoxGeometry(0.055, 0.045, 0.025));
  const buckle = new THREE.Mesh(buckleGeo, mats.brass);
  buckle.position.set(0, 0.055, 0.138);
  torso.add(buckle);

  // Chest harness straps (Y/H web gear)
  const strapGeo = track(new THREE.BoxGeometry(0.046, 0.40, 0.022));
  for (const sx of [-1, 1]) {
    const fs = new THREE.Mesh(strapGeo, mats.gear);
    fs.position.set(sx * 0.095, 0.26, 0.125);
    fs.rotation.x = 0.06;
    torso.add(fs);

    const bs = new THREE.Mesh(strapGeo, mats.gear);
    bs.position.set(sx * 0.095, 0.26, -0.125);
    bs.rotation.x = -0.06;
    torso.add(bs);

    // Belt ammo pouches
    const pouchGeo = track(new THREE.BoxGeometry(0.08, 0.09, 0.05));
    const pouch = new THREE.Mesh(pouchGeo, mats.gear);
    pouch.position.set(sx * 0.145, 0.06, 0.115);
    pouch.rotation.y = sx * 0.35;
    torso.add(pouch);
  }

  return torso;
}

export function buildDriver(textures: ProceduralTextureSet): DriverRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };
  const mats = createSoldierMaterials(textures, track);

  const root = new THREE.Group();
  root.name = 'DriverSoldier';
  // Seated directly on the front-left (+X) bucket seat
  root.position.set(JEEP_METRICS.driverSeatX, JEEP_METRICS.driverSeatTopY + 0.02, JEEP_METRICS.driverSeatZ - 0.03);

  // Hips / pelvis seated flush on cushion
  const hipsGeo = track(new THREE.SphereGeometry(0.16, 14, 12));
  hipsGeo.scale(1.18, 0.72, 0.92);
  const hips = new THREE.Mesh(hipsGeo, mats.camo);
  hips.position.set(0, 0.06, 0);
  hips.castShadow = true;
  root.add(hips);

  // Seated bent legs (thighs forward along +Z, knees bent down to pedal well)
  const thighGeo = track(new THREE.CylinderGeometry(0.072, 0.082, 0.34, 12));
  thighGeo.rotateX(Math.PI / 2);
  const kneeGeo = track(new THREE.SphereGeometry(0.068, 10, 8));
  const calfGeo = track(new THREE.CylinderGeometry(0.056, 0.066, 0.30, 12));
  const bootGeo = track(new THREE.BoxGeometry(0.11, 0.08, 0.19));

  for (const sx of [-1, 1]) {
    const legX = sx * 0.115;
    const thigh = new THREE.Mesh(thighGeo, mats.camo);
    thigh.position.set(legX, 0.08, 0.16);
    thigh.rotation.x = 0.06;
    thigh.castShadow = true;
    root.add(thigh);

    const knee = new THREE.Mesh(kneeGeo, mats.camo);
    knee.position.set(legX, 0.06, 0.33);
    root.add(knee);

    const calf = new THREE.Mesh(calfGeo, mats.camo);
    calf.position.set(legX, -0.07, 0.38);
    calf.rotation.x = -0.34;
    calf.castShadow = true;
    root.add(calf);

    const boot = new THREE.Mesh(bootGeo, mats.boot);
    boot.position.set(legX, -0.17, 0.48);
    boot.rotation.x = 0.25;
    root.add(boot);
  }

  // Torso slightly leaning forward comfortably
  const torsoGroup = createCamoTorso(mats, track);
  torsoGroup.position.set(0, 0.09, -0.02);
  torsoGroup.rotation.x = 0.10;
  root.add(torsoGroup);

  // Rounded-face camo head + M1 helmet
  const headGroup = createRoundedSoldierHead(mats, track, true);
  headGroup.position.set(0, 0.46, 0.0);
  headGroup.rotation.x = -0.08;
  torsoGroup.add(headGroup);

  // Arms in torso local space for clean IK solving to steering wheel
  const leftArm = createArticulatedArm(mats, track, torsoGroup, new THREE.Vector3(0.21, 0.40, 0.0));
  const rightArm = createArticulatedArm(mats, track, torsoGroup, new THREE.Vector3(-0.21, 0.40, 0.0));

  return {
    root,
    torsoGroup,
    headGroup,
    leftArm,
    rightArm,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

export function buildGunnerAndTurret(textures: ProceduralTextureSet): GunnerTurretRefs {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };
  const mats = createSoldierMaterials(textures, track);

  const gunMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2b2f33,
      roughness: 0.34,
      metalness: 0.78,
    }),
  );

  const gunDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d2023,
      roughness: 0.46,
      metalness: 0.68,
    }),
  );

  const ammoOliveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x35371c,
      roughness: 0.78,
      metalness: 0.18,
    }),
  );

  const gripMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a1e16,
      roughness: 0.78,
      metalness: 0.08,
    }),
  );

  const root = new THREE.Group();
  root.name = 'GunnerAndTurret';
  // Seated directly on the rear cargo bed floor
  root.position.set(JEEP_METRICS.turretPedestalX, JEEP_METRICS.bedFloorY, JEEP_METRICS.turretPedestalZ);

  // Heavy fixed pedestal base bolted to rear bed floor
  const basePlateGeo = track(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 18));
  const basePlate = new THREE.Mesh(basePlateGeo, gunDarkMat);
  basePlate.position.set(0, 0.03, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  root.add(basePlate);

  // Gusset support fins around base
  const finGeo = track(new THREE.BoxGeometry(0.03, 0.22, 0.14));
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(finGeo, gunDarkMat);
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    fin.position.set(Math.sin(a) * 0.12, 0.14, Math.cos(a) * 0.12);
    fin.rotation.y = a;
    fin.rotation.x = 0.28;
    root.add(fin);
  }

  // Tapered vertical pedestal post
  const postGeo = track(new THREE.CylinderGeometry(0.072, 0.098, 0.96, 16));
  const post = new THREE.Mesh(postGeo, gunDarkMat);
  post.position.set(0, 0.50, 0);
  post.castShadow = true;
  root.add(post);

  // Swivel collar ring
  const collarGeo = track(new THREE.CylinderGeometry(0.105, 0.105, 0.10, 16));
  const collar = new THREE.Mesh(collarGeo, gunMetalMat);
  collar.position.set(0, 0.96, 0);
  root.add(collar);

  // ----- YAW GROUP (rotates turret AND standing gunner together!) -----
  const yawGroup = new THREE.Group();
  yawGroup.name = 'TurretYawGroup';
  yawGroup.position.set(0, 0, 0);
  root.add(yawGroup);

  // Steel cradle yoke fork on top of pedestal
  const yokeBaseGeo = track(new THREE.BoxGeometry(0.24, 0.06, 0.14));
  const yokeBase = new THREE.Mesh(yokeBaseGeo, gunMetalMat);
  yokeBase.position.set(0, 1.04, 0);
  yokeBase.castShadow = true;
  yawGroup.add(yokeBase);

  const yokeArmGeo = track(new THREE.BoxGeometry(0.04, 0.22, 0.10));
  for (const sx of [-1, 1]) {
    const ya = new THREE.Mesh(yokeArmGeo, gunMetalMat);
    ya.position.set(sx * 0.105, 1.15, 0);
    ya.castShadow = true;
    yawGroup.add(ya);
  }

  // ----- PITCH GROUP (rotates gun barrel & muzzle flash up/down) -----
  const pitchGroup = new THREE.Group();
  pitchGroup.name = 'TurretPitchGroup';
  pitchGroup.position.set(0, 1.24, 0);
  yawGroup.add(pitchGroup);

  // Recoil group slides straight back (-Z) when firing
  const recoilGroup = new THREE.Group();
  recoilGroup.name = 'GunRecoilGroup';
  pitchGroup.add(recoilGroup);

  // Heavy M2-style machine gun receiver
  const recvGeo = track(new THREE.BoxGeometry(0.14, 0.15, 0.56));
  const recv = new THREE.Mesh(recvGeo, gunMetalMat);
  recv.position.set(0, 0.04, 0.04);
  recv.castShadow = true;
  recoilGroup.add(recv);

  // Top feed cover + rear sight flip
  const topGeo = track(new THREE.BoxGeometry(0.125, 0.036, 0.36));
  const topCover = new THREE.Mesh(topGeo, gunDarkMat);
  topCover.position.set(0, 0.13, 0.06);
  recoilGroup.add(topCover);

  const sightGeo = track(new THREE.BoxGeometry(0.055, 0.075, 0.02));
  const rearSight = new THREE.Mesh(sightGeo, gunMetalMat);
  rearSight.position.set(0, 0.17, -0.14);
  recoilGroup.add(rearSight);

  // Perforated barrel cooling jacket / shroud
  const shroudGeo = track(new THREE.CylinderGeometry(0.052, 0.056, 0.42, 14));
  shroudGeo.rotateX(Math.PI / 2);
  const shroud = new THREE.Mesh(shroudGeo, gunDarkMat);
  shroud.position.set(0, 0.05, 0.52);
  shroud.castShadow = true;
  recoilGroup.add(shroud);

  // Rib rings along shroud for crisp industrial silhouette
  const ringGeo = track(new THREE.TorusGeometry(0.055, 0.008, 6, 14));
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(ringGeo, gunMetalMat);
    r.position.set(0, 0.05, 0.38 + i * 0.09);
    recoilGroup.add(r);
  }

  // Heavy long barrel
  const barrelGeo = track(new THREE.CylinderGeometry(0.024, 0.032, 0.66, 12));
  barrelGeo.rotateX(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeo, gunMetalMat);
  barrel.position.set(0, 0.05, 1.00);
  barrel.castShadow = true;
  recoilGroup.add(barrel);

  // Conical flash hider
  const hiderGeo = track(new THREE.CylinderGeometry(0.038, 0.024, 0.09, 12));
  hiderGeo.rotateX(Math.PI / 2);
  const hider = new THREE.Mesh(hiderGeo, gunDarkMat);
  hider.position.set(0, 0.05, 1.33);
  recoilGroup.add(hider);

  // Side-mounted olive ammo box (+X side) with brass bullet belt feeding in
  const ammoBoxGeo = track(new THREE.BoxGeometry(0.16, 0.22, 0.28));
  const ammoBox = new THREE.Mesh(ammoBoxGeo, ammoOliveMat);
  ammoBox.position.set(0.20, 0.01, 0.08);
  ammoBox.castShadow = true;
  recoilGroup.add(ammoBox);

  // Brass ammo belt links
  const bulletGeo = track(new THREE.CylinderGeometry(0.010, 0.010, 0.065, 6));
  bulletGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(bulletGeo, mats.brass);
    b.position.set(0.08 + i * 0.024, 0.095 + Math.sin(i * 0.7) * 0.012, 0.08);
    recoilGroup.add(b);
  }

  // Rear spade grips (both hands grip right here!)
  const plateGeo = track(new THREE.BoxGeometry(0.18, 0.14, 0.03));
  const backPlate = new THREE.Mesh(plateGeo, gunDarkMat);
  backPlate.position.set(0, 0.04, -0.25);
  recoilGroup.add(backPlate);

  const gripGeo = track(new THREE.CylinderGeometry(0.019, 0.020, 0.14, 10));
  for (const sx of [-1, 1]) {
    const g = new THREE.Mesh(gripGeo, gripMat);
    g.position.set(sx * 0.11, 0.04, -0.28);
    recoilGroup.add(g);
  }

  // Exact hand targets mounted on the spade grips
  const gripLeft = new THREE.Object3D();
  gripLeft.position.set(0.11, 0.04, -0.28);
  recoilGroup.add(gripLeft);

  const gripRight = new THREE.Object3D();
  gripRight.position.set(-0.11, 0.04, -0.28);
  recoilGroup.add(gripRight);

  // ----- MUZZLE TIP & RAPID FLASH VFX RIG -----
  const muzzleTip = new THREE.Object3D();
  muzzleTip.position.set(0, 0.05, 1.38);
  recoilGroup.add(muzzleTip);

  const muzzleFlashGroup = new THREE.Group();
  muzzleFlashGroup.name = 'MuzzleFlash';
  muzzleFlashGroup.visible = false;
  muzzleTip.add(muzzleFlashGroup);

  const flashCoreMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfffce0,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const flashOuterMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xff8c1a,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  // Forward flame cone
  const coneOuterGeo = track(new THREE.ConeGeometry(0.19, 0.68, 8));
  coneOuterGeo.rotateX(Math.PI / 2);
  const coneOuter = new THREE.Mesh(coneOuterGeo, flashOuterMat);
  coneOuter.position.set(0, 0, 0.34);
  muzzleFlashGroup.add(coneOuter);

  const coneCoreGeo = track(new THREE.ConeGeometry(0.095, 0.42, 8));
  coneCoreGeo.rotateX(Math.PI / 2);
  const coneCore = new THREE.Mesh(coneCoreGeo, flashCoreMat);
  coneCore.position.set(0, 0, 0.21);
  muzzleFlashGroup.add(coneCore);

  // Star-burst side petals around barrel tip
  const spikeGeo = track(new THREE.ConeGeometry(0.075, 0.38, 4));
  for (let i = 0; i < 6; i++) {
    const spike = new THREE.Mesh(spikeGeo, i % 2 === 0 ? flashCoreMat : flashOuterMat);
    const a = (i * Math.PI) / 3;
    spike.rotation.z = a;
    spike.position.set(-Math.sin(a) * 0.16, Math.cos(a) * 0.16, 0.04);
    muzzleFlashGroup.add(spike);
  }

  // Dynamic point light flicker at barrel tip
  const muzzleLight = new THREE.PointLight(0xffaa33, 0, 8.5, 2.0);
  muzzleLight.position.set(0, 0.05, 1.48);
  recoilGroup.add(muzzleLight);

  // ----- STANDING GUNNER (same rounded-face camo style!) -----
  const gunnerRoot = new THREE.Group();
  gunnerRoot.name = 'GunnerSoldier';
  // Stands firmly upright in rear bed behind the pedestal turret
  gunnerRoot.position.set(0, 0, -0.56);
  yawGroup.add(gunnerRoot);

  // Athletic standing boots & legs (planted squarely on bed floor y = 0 local)
  const bootGeo = track(new THREE.BoxGeometry(0.115, 0.085, 0.21));
  const calfGeo = track(new THREE.CylinderGeometry(0.058, 0.068, 0.40, 12));
  const thighGeo = track(new THREE.CylinderGeometry(0.072, 0.084, 0.40, 12));

  for (const sx of [-1, 1]) {
    const lx = sx * 0.13;
    const boot = new THREE.Mesh(bootGeo, mats.boot);
    boot.position.set(lx, 0.042, 0.03 + sx * 0.03);
    boot.castShadow = true;
    gunnerRoot.add(boot);

    const calf = new THREE.Mesh(calfGeo, mats.camo);
    calf.position.set(lx, 0.27, sx * 0.02);
    calf.rotation.x = 0.05;
    calf.castShadow = true;
    gunnerRoot.add(calf);

    const thigh = new THREE.Mesh(thighGeo, mats.camo);
    thigh.position.set(lx, 0.64, sx * 0.01);
    thigh.rotation.x = -0.05;
    thigh.castShadow = true;
    gunnerRoot.add(thigh);
  }

  // Pelvis / hips
  const hipsGeo = track(new THREE.SphereGeometry(0.155, 14, 12));
  hipsGeo.scale(1.18, 0.72, 0.88);
  const hips = new THREE.Mesh(hipsGeo, mats.camo);
  hips.position.set(0, 0.83, 0);
  hips.castShadow = true;
  gunnerRoot.add(hips);

  // Torso (slightly forward athletic stance behind the gun)
  const gunnerTorso = createCamoTorso(mats, track);
  gunnerTorso.position.set(0, 0.86, 0);
  gunnerTorso.rotation.x = 0.14;
  gunnerRoot.add(gunnerTorso);

  // Rounded-face camo head + M1 helmet (rises cleanly above jeep windshield!)
  const gunnerHead = createRoundedSoldierHead(mats, track, true);
  gunnerHead.position.set(0, 0.46, 0.0);
  gunnerHead.rotation.x = -0.10;
  gunnerTorso.add(gunnerHead);

  // Gunner articulated arms anchored in torso local space
  const leftArm = createArticulatedArm(mats, track, gunnerTorso, new THREE.Vector3(0.21, 0.40, 0.0));
  const rightArm = createArticulatedArm(mats, track, gunnerTorso, new THREE.Vector3(-0.21, 0.40, 0.0));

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
      for (const d of disposables) d.dispose();
    },
  };
}
