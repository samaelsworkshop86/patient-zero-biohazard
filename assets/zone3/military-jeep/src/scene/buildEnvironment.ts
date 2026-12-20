import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface ScrollingPropItem {
  baseX: number;
  baseY: number;
  baseZ: number;
  scale: number;
  rotY: number;
  rotX: number;
  color: THREE.Color;
}

export interface EnvironmentSystem {
  group: THREE.Group;
  scroll: (distanceDelta: number) => void;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildEnvironment(textures: ProceduralTextureSet): EnvironmentSystem {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const group = new THREE.Group();
  group.name = 'Environment';

  // Main flat-center sandy dirt ground plane (220x220m, outer gentle desert berms at distance)
  const groundSize = 220;
  const groundGeo = track(new THREE.PlaneGeometry(groundSize, groundSize, 48, 48));
  groundGeo.rotateX(-Math.PI / 2);

  const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dist = Math.hypot(x, z);
    // Keep wide flat proving-ground center (radius 24m) so jeep wheels & zombies sit perfectly flush at y = 0
    if (dist > 26) {
      const t = Math.min(1, (dist - 26) / 60);
      const ridge =
        (Math.sin(x * 0.065) * Math.cos(z * 0.055) + 0.5 * Math.sin(dist * 0.09)) *
        5.5 *
        t *
        t;
      posAttr.setY(i, Math.max(0, ridge + 1.2 * t * t));
    }
  }
  groundGeo.computeVertexNormals();

  const groundMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.dirtMap,
      bumpMap: textures.dirtBump,
      bumpScale: 0.03,
      roughnessMap: textures.dirtRoughness,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );

  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Subtle dirt tire-track strips behind & ahead of jeep to give strong sense of forward motion during DRIVE
  const trackMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x8d704a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const trackGeo = track(new THREE.PlaneGeometry(0.36, 56));
  trackGeo.rotateX(-Math.PI / 2);
  for (const sx of [-0.80, 0.80]) {
    const strip = new THREE.Mesh(trackGeo, trackMat);
    strip.position.set(sx, 0.012, 0);
    strip.renderOrder = 0;
    group.add(strip);
  }

  // Instanced scrolling desert rocks (outside center driving lane & zombie zone)
  const rng = seededRand(5150);
  const rockGeo = track(new THREE.DodecahedronGeometry(0.42, 0));
  const rockMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9b8667,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );

  const rockCount = 46;
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  rockInst.frustumCulled = false;
  group.add(rockInst);

  const wrapHalfZ = 28;
  const rockItems: ScrollingPropItem[] = [];
  for (let i = 0; i < rockCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    // Keep clear of the jeep lane (|x| < 2.2) and zombie target area (x in [-6.5, -1.5], z in [2.5, 9.5])
    let bx = side * (3.6 + rng() * 19.0);
    const bz = (rng() - 0.5) * wrapHalfZ * 2;
    if (bx < -1.5 && bx > -6.8 && bz > 2.0 && bz < 9.8) {
      bx -= 5.8;
    }
    const sc = 0.45 + rng() * 1.15;
    const tone = 0.84 + rng() * 0.28;
    const item: ScrollingPropItem = {
      baseX: bx,
      baseY: sc * 0.14,
      baseZ: bz,
      scale: sc,
      rotY: rng() * Math.PI * 2,
      rotX: (rng() - 0.5) * 0.4,
      color: new THREE.Color(tone * 0.95, tone * 0.90, tone * 0.82),
    };
    rockItems.push(item);
    rockInst.setColorAt(i, item.color);
  }
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;

  // Instanced dry scrub grass / desert brush tufts (scrolling along with ground)
  const tuftGeo = track(new THREE.ConeGeometry(0.18, 0.52, 5));
  tuftGeo.translate(0, 0.24, 0);
  const tuftMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7b7e48,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const tuftCount = 64;
  const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  tuftInst.castShadow = true;
  tuftInst.frustumCulled = false;
  group.add(tuftInst);

  const tuftItems: ScrollingPropItem[] = [];
  for (let i = 0; i < tuftCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    let bx = side * (2.9 + rng() * 18.0);
    const bz = (rng() - 0.5) * wrapHalfZ * 2;
    if (bx < -1.8 && bx > -6.5 && bz > 2.8 && bz < 9.2) {
      bx -= 5.2;
    }
    const sc = 0.55 + rng() * 0.95;
    const shade = 0.78 + rng() * 0.42;
    const item: ScrollingPropItem = {
      baseX: bx,
      baseY: 0,
      baseZ: bz,
      scale: sc,
      rotY: rng() * Math.PI * 2,
      rotX: (rng() - 0.5) * 0.18,
      color: new THREE.Color(shade * 0.86, shade * 0.92, shade * 0.62),
    };
    tuftItems.push(item);
    tuftInst.setColorAt(i, item.color);
  }
  if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;

  // Low range-post wooden markers along far left & right flanks to give extra speed parallax during DRIVE
  const postGeo = track(new THREE.CylinderGeometry(0.065, 0.075, 1.05, 8));
  postGeo.translate(0, 0.525, 0);
  const postMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f5538,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const postCount = 14;
  const postInst = new THREE.InstancedMesh(postGeo, postMat, postCount);
  postInst.castShadow = true;
  postInst.frustumCulled = false;
  group.add(postInst);

  const postItems: ScrollingPropItem[] = [];
  for (let i = 0; i < postCount; i++) {
    const side = i < postCount / 2 ? 1 : -1;
    const idx = i % (postCount / 2);
    const bz = -wrapHalfZ + (idx / (postCount / 2)) * wrapHalfZ * 2;
    const item: ScrollingPropItem = {
      baseX: side * 8.6,
      baseY: 0,
      baseZ: bz,
      scale: 0.95 + (i % 3) * 0.08,
      rotY: rng() * Math.PI,
      rotX: (rng() - 0.5) * 0.08,
      color: new THREE.Color(0.95, 0.92, 0.88),
    };
    postItems.push(item);
  }

  // Reusable dummy Object3D for zero-GC matrix updates
  const _dummy = new THREE.Object3D();
  let scrollZ = 0;

  const updateInstances = () => {
    const span = wrapHalfZ * 2;
    const wrap = (z: number) => {
      let r = ((z + wrapHalfZ) % span + span) % span;
      return r - wrapHalfZ;
    };

    for (let i = 0; i < rockCount; i++) {
      const it = rockItems[i];
      _dummy.position.set(it.baseX, it.baseY, wrap(it.baseZ - scrollZ));
      _dummy.rotation.set(it.rotX, it.rotY, 0);
      _dummy.scale.set(it.scale * 1.2, it.scale * 0.62, it.scale * 0.95);
      _dummy.updateMatrix();
      rockInst.setMatrixAt(i, _dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < tuftCount; i++) {
      const it = tuftItems[i];
      _dummy.position.set(it.baseX, it.baseY, wrap(it.baseZ - scrollZ));
      _dummy.rotation.set(it.rotX, it.rotY, 0);
      _dummy.scale.set(it.scale * 0.95, it.scale, it.scale * 0.95);
      _dummy.updateMatrix();
      tuftInst.setMatrixAt(i, _dummy.matrix);
    }
    tuftInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < postCount; i++) {
      const it = postItems[i];
      _dummy.position.set(it.baseX, it.baseY, wrap(it.baseZ - scrollZ));
      _dummy.rotation.set(it.rotX, it.rotY, 0);
      _dummy.scale.setScalar(it.scale);
      _dummy.updateMatrix();
      postInst.setMatrixAt(i, _dummy.matrix);
    }
    postInst.instanceMatrix.needsUpdate = true;
  };

  updateInstances();
  rockInst.computeBoundingSphere();
  tuftInst.computeBoundingSphere();
  postInst.computeBoundingSphere();

  const uvScale = textures.dirtMap.repeat.y / groundSize;

  const scroll = (distanceDelta: number) => {
    scrollZ += distanceDelta;
    // Scroll dirt texture backwards (-V aligns with jeep moving +Z)
    textures.dirtMap.offset.y = (textures.dirtMap.offset.y + distanceDelta * uvScale) % 1;
    textures.dirtBump.offset.y = textures.dirtMap.offset.y;
    textures.dirtRoughness.offset.y = textures.dirtMap.offset.y;
    updateInstances();
  };

  return {
    group,
    scroll,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
