import * as THREE from 'three';
import type { SuvMaterialLibrary } from './suvMaterials';

/**
 * Sleek, tall modern full-size Military Police SUV proportions (meters, ground at y = 0):
 *  - High ride height / ground clearance (~0.40 m under rocker sills)
 *  - Large beefy SUV wheels (R = 0.45 m) with flared muscular wheel arches
 *  - Shorter, smoothly sloped hood leading edge
 *  - Raked windshield (~47°) + gently tapered fast-SUV roofline (-9 cm toward rear)
 *  - Angled rear hatch (~64°) + convex curved black-chrome rear panels for gleaming specular gradients
 *  - Deliberate color break at SPLIT_Z = -0.78 (white front/doors, glossy black chrome rear)
 */
export const SUV_DIMS = {
  wheelRadius: 0.45,
  tireWidth: 0.305,
  frontAxleZ: 1.40,
  rearAxleZ: -1.40,
  trackHalfX: 0.905,
  archRadius: 0.525,
  bodyHalfW: 1.00,
  skirtBottomY: 0.40,
  beltYFront: 1.29,
  beltYRear: 1.37,
  roofHalfWFront: 0.785,
  roofHalfWRear: 0.715,
  roofZFront: 0.42, // Raked modern SUV windshield top
  roofZRear: -1.86, // Sloped rear hatch top
  roofYFront: 2.04,
  roofYRear: 1.95, // 9 cm tapered roofline toward rear kills boxy van profile
  splitZ: -0.78, // Clean color break directly behind rear doors / ahead of rear wheel arch
  frontHoodRearZ: 1.08,
  frontHoodFrontZ: 2.18,
  rearTailZ: -2.18,
};

const {
  wheelRadius: WHEEL_R,
  tireWidth: TIRE_W,
  frontAxleZ: FRONT_Z,
  rearAxleZ: REAR_Z,
  trackHalfX: TRACK_X,
  archRadius: ARCH_R,
  bodyHalfW: BODY_HW,
  skirtBottomY: SKIRT_Y,
  beltYFront: BELT_F,
  beltYRear: BELT_R,
  roofHalfWFront: ROOF_HW_F,
  roofHalfWRear: ROOF_HW_R,
  roofZFront: ROOF_Z_F,
  roofZRear: ROOF_Z_R,
  roofYFront: ROOF_Y_F,
  roofYRear: ROOF_Y_R,
  splitZ: SPLIT_Z,
  frontHoodRearZ: HOOD_Z0,
  frontHoodFrontZ: HOOD_Z1,
  rearTailZ: TAIL_Z,
} = SUV_DIMS;

/**
 * Shared parametric roofline curve: gently arched apex above B-pillar,
 * smoothly tapering 9 cm lower toward the rear spoiler.
 */
function roofYAt(z: number): number {
  const t = THREE.MathUtils.clamp((ROOF_Z_F - z) / (ROOF_Z_F - ROOF_Z_R), 0, 1);
  const linear = THREE.MathUtils.lerp(ROOF_Y_F, ROOF_Y_R, t);
  const arch = 0.036 * Math.sin(t * Math.PI);
  return linear + arch;
}

/**
 * Shared parametric roof half-width: gracefully tapers inward toward rear D-pillars.
 */
function roofHalfWAt(z: number): number {
  const t = THREE.MathUtils.clamp((ROOF_Z_F - z) / (ROOF_Z_F - ROOF_Z_R), 0, 1);
  return THREE.MathUtils.lerp(ROOF_HW_F, ROOF_HW_R, Math.pow(t, 1.15));
}

/**
 * Shared rising beltline curve (subtle +8 cm athletic wedge sweep toward rear).
 */
function beltYAt(z: number): number {
  const t = THREE.MathUtils.clamp((HOOD_Z0 - z) / (HOOD_Z0 - TAIL_Z), 0, 1);
  return THREE.MathUtils.lerp(BELT_F, BELT_R, t);
}

/**
 * Sculpted body side half-width (subtle nose/tail plan-view taper + rounded barrel curve
 * + muscular front/rear fender haunches) so the SUV never looks like a flat rectangular box.
 */
function sideHalfWAt(y: number, z: number): number {
  // Subtle plan-view taper pinching inward at front nose & rear tail corners
  let plan = BODY_HW;
  if (z > 1.72) {
    const t = THREE.MathUtils.clamp((z - 1.72) / 0.56, 0, 1);
    plan -= 0.085 * t * t;
  } else if (z < -1.68) {
    const t = THREE.MathUtils.clamp((-1.68 - z) / 0.56, 0, 1);
    plan -= 0.075 * t * t;
  }

  // Automotive barrel curve: slight tuck-in at bottom & roll-in near beltline
  const yn = THREE.MathUtils.clamp((y - SKIRT_Y) / (BELT_R - SKIRT_Y), 0, 1);
  const barrel = 0.022 * Math.sin(yn * Math.PI) - 0.032 * Math.pow(Math.max(0, yn - 0.62) / 0.38, 1.7);

  // Subtle muscular fender haunch swell over front & rear wheel arches
  const fDist = Math.abs(z - FRONT_Z);
  const rDist = Math.abs(z - REAR_Z);
  const fHaunch = fDist < 0.68 ? 0.028 * Math.pow(Math.cos((fDist / 0.68) * (Math.PI / 2)), 1.5) : 0;
  const rHaunch = rDist < 0.72 ? 0.034 * Math.pow(Math.cos((rDist / 0.72) * (Math.PI / 2)), 1.5) : 0;

  return plan + barrel + (fHaunch + rHaunch) * (1 - yn * 0.45);
}

/**
 * Exact world Y height of the gracefully sloped SUV hood top surface at (x, z).
 */
function hoodSurfaceY(x: number, z: number): number {
  const t = THREE.MathUtils.clamp((z - HOOD_Z0) / (HOOD_Z1 - HOOD_Z0), 0, 1);
  // Higher cowl tapering smoothly to a sleek sloped leading nose edge
  const baseLine = THREE.MathUtils.lerp(1.315, 1.155, Math.pow(t, 1.08));
  const noseRoll = -0.095 * Math.pow(Math.max(0, (t - 0.72) / 0.28), 2.0);
  const ax = Math.abs(x);
  const crown = -0.038 * Math.pow(ax / 0.92, 2.0);
  const domeMask = THREE.MathUtils.smoothstep(ax, 0.54, 0.32);
  const domeLong = Math.sin(Math.min(1, t * 1.06) * Math.PI);
  const dome = 0.026 * domeMask * Math.pow(domeLong, 0.7);
  return baseLine + noseRoll + crown + dome;
}

/**
 * Applies smooth plan-view corner rounding + barrel bulge to an extruded body/bumper mesh.
 */
function sculptExtrudedBody(geo: THREE.BufferGeometry): void {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const targetHW = sideHalfWAt(y, z);
    const scaleX = targetHW / BODY_HW;
    // Apply smooth corner rounding softly to outer sides while preserving interior core alignment
    const nx = x * scaleX;
    // Give the rear vertical tailgate face (z < -2.02) a smooth horizontal & vertical convex crown
    // so studio reflections glide across the black chrome as unmistakable dark-to-silver bands!
    let nz = z;
    if (z < -2.00) {
      const rearFade = THREE.MathUtils.clamp((-2.00 - z) / 0.22, 0, 1);
      const axNorm = Math.min(1, Math.abs(x) / BODY_HW);
      const hCrown = -0.068 * (1 - axNorm * axNorm);
      const yNorm = (y - 0.88) / 0.50;
      const vCrown = -0.032 * (1 - Math.min(1, yNorm * yNorm));
      nz = z + rearFade * (hCrown + vCrown);
    }
    pos.setXYZ(i, nx, y, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function createQuadGeometry(
  v0: [number, number, number],
  v1: [number, number, number],
  v2: [number, number, number],
  v3: [number, number, number],
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    v0[0], v0[1], v0[2],
    v1[0], v1[1], v1[2],
    v2[0], v2[1], v2[2],
    v3[0], v3[1], v3[2],
  ]);
  const uvs = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  return geo;
}

function createStrut(
  pBottom: [number, number, number],
  pTop: [number, number, number],
  widthX: number,
  depthZ: number,
  material: THREE.Material,
  castShadow = true,
): THREE.Mesh {
  const hx = widthX / 2;
  const hz = depthZ / 2;
  const b0 = new THREE.Vector3(pBottom[0] - hx, pBottom[1], pBottom[2] - hz);
  const b1 = new THREE.Vector3(pBottom[0] + hx, pBottom[1], pBottom[2] - hz);
  const b2 = new THREE.Vector3(pBottom[0] + hx, pBottom[1], pBottom[2] + hz);
  const b3 = new THREE.Vector3(pBottom[0] - hx, pBottom[1], pBottom[2] + hz);
  const t0 = new THREE.Vector3(pTop[0] - hx, pTop[1], pTop[2] - hz);
  const t1 = new THREE.Vector3(pTop[0] + hx, pTop[1], pTop[2] - hz);
  const t2 = new THREE.Vector3(pTop[0] + hx, pTop[1], pTop[2] + hz);
  const t3 = new THREE.Vector3(pTop[0] - hx, pTop[1], pTop[2] + hz);

  const verts: number[] = [];
  const pushQuad = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3,
  ) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    verts.push(a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
  };
  pushQuad(b3, b2, t2, t3); // +Z
  pushQuad(b1, b0, t0, t1); // -Z
  pushQuad(b2, b1, t1, t2); // +X
  pushQuad(b0, b3, t3, t0); // -X
  pushQuad(t3, t2, t1, t0); // +Y
  pushQuad(b0, b1, b2, b3); // -Y

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

function createRoundedBox(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel = 0.015,
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.9, hh * 0.9);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const innerDepth = Math.max(0.005, depth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -innerDepth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Large beefy SUV wheel assembly (outer radius = 0.45 m, bottom strictly at y = 0).
 */
function createWheelAssembly(
  side: 1 | -1,
  mats: SuvMaterialLibrary,
): THREE.Group {
  const wheel = new THREE.Group();
  const hw = TIRE_W / 2;
  const rimOuterR = 0.282;
  const rimInnerR = 0.258;
  const beadR = 0.276;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(rimInnerR, -hw + 0.016),
    new THREE.Vector2(beadR, -hw + 0.01),
    new THREE.Vector2(beadR + 0.028, -hw - 0.008),
    new THREE.Vector2(0.375, -hw - 0.016),
    new THREE.Vector2(0.432, -hw + 0.008),
    new THREE.Vector2(WHEEL_R - 0.005, -hw + 0.032),
    new THREE.Vector2(WHEEL_R, -hw + 0.06),
    new THREE.Vector2(WHEEL_R, hw - 0.06),
    new THREE.Vector2(WHEEL_R - 0.005, hw - 0.032),
    new THREE.Vector2(0.432, hw - 0.008),
    new THREE.Vector2(0.375, hw + 0.016),
    new THREE.Vector2(beadR + 0.028, hw + 0.008),
    new THREE.Vector2(beadR, hw - 0.01),
    new THREE.Vector2(rimInnerR, hw - 0.016),
  ];

  const tireGeo = new THREE.LatheGeometry(profile, 48);
  const uvAttr = tireGeo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i++) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    uvAttr.setXY(i, v, u);
  }
  uvAttr.needsUpdate = true;
  tireGeo.rotateZ(side === 1 ? -Math.PI / 2 : Math.PI / 2);
  tireGeo.computeVertexNormals();
  const tireMesh = new THREE.Mesh(tireGeo, mats.tireRubber);
  tireMesh.castShadow = true;
  tireMesh.receiveShadow = true;
  wheel.add(tireMesh);

  const barrelGeo = new THREE.CylinderGeometry(
    rimInnerR + 0.005,
    rimInnerR + 0.005,
    TIRE_W * 0.84,
    36,
    1,
    true,
  );
  barrelGeo.rotateZ(Math.PI / 2);
  const barrelMesh = new THREE.Mesh(barrelGeo, mats.rimDarkBarrel);
  barrelMesh.receiveShadow = true;
  wheel.add(barrelMesh);

  const backDiscGeo = new THREE.CircleGeometry(rimInnerR + 0.005, 32);
  backDiscGeo.rotateY(side === 1 ? -Math.PI / 2 : Math.PI / 2);
  const backDisc = new THREE.Mesh(backDiscGeo, mats.underbodyDark);
  backDisc.position.x = -side * (hw * 0.62);
  wheel.add(backDisc);

  const lipGeo = new THREE.TorusGeometry(rimOuterR - 0.01, 0.017, 14, 48);
  lipGeo.rotateY(Math.PI / 2);
  const lipMesh = new THREE.Mesh(lipGeo, mats.rimAlloy);
  lipMesh.position.x = side * (hw - 0.016);
  lipMesh.castShadow = true;
  wheel.add(lipMesh);

  const stepRingGeo = new THREE.TorusGeometry(rimInnerR - 0.003, 0.01, 10, 40);
  stepRingGeo.rotateY(Math.PI / 2);
  const stepRing = new THREE.Mesh(stepRingGeo, mats.rimDarkBarrel);
  stepRing.position.x = side * (hw - 0.042);
  wheel.add(stepRing);

  const spokeLen = rimOuterR - 0.068;
  const spokeGeo = createRoundedBox(0.028, spokeLen, 0.026, 0.007, 0.004);
  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    for (const pairOffset of [-0.15, 0.15]) {
      const a = baseAngle + pairOffset * 0.62;
      const spoke = new THREE.Mesh(spokeGeo, mats.rimAlloy);
      const midR = 0.072 + spokeLen / 2;
      spoke.position.set(
        side * (hw - 0.036),
        Math.cos(a) * midR,
        Math.sin(a) * midR,
      );
      spoke.rotation.order = 'XYZ';
      spoke.rotation.x = a;
      spoke.rotation.z = side * 0.14;
      spoke.castShadow = true;
      spoke.receiveShadow = true;
      wheel.add(spoke);
    }
  }

  const hubGeo = new THREE.CylinderGeometry(0.078, 0.088, 0.052, 24);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, mats.rimAlloy);
  hub.position.x = side * (hw - 0.054);
  wheel.add(hub);

  const capGeo = new THREE.CylinderGeometry(0.044, 0.046, 0.016, 24);
  capGeo.rotateZ(Math.PI / 2);
  const cap = new THREE.Mesh(capGeo, mats.glossBlack);
  cap.position.x = side * (hw - 0.027);
  wheel.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0095, 0.011, 0.018, 6);
  lugGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.18;
    const lug = new THREE.Mesh(lugGeo, mats.chrome);
    lug.position.set(
      side * (hw - 0.03),
      Math.cos(a) * 0.06,
      Math.sin(a) * 0.06,
    );
    wheel.add(lug);
  }

  const rotorGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.026, 32);
  rotorGeo.rotateZ(Math.PI / 2);
  const rotor = new THREE.Mesh(rotorGeo, mats.brakeDisc);
  rotor.position.x = side * 0.016;
  wheel.add(rotor);

  const hatGeo = new THREE.CylinderGeometry(0.098, 0.108, 0.042, 24);
  hatGeo.rotateZ(Math.PI / 2);
  const hat = new THREE.Mesh(hatGeo, mats.underbodyDark);
  hat.position.x = side * 0.024;
  wheel.add(hat);

  const caliperGeo = createRoundedBox(0.074, 0.15, 0.082, 0.02, 0.008);
  const caliper = new THREE.Mesh(caliperGeo, mats.brakeCaliper);
  caliper.position.set(side * 0.028, 0.07, -0.148);
  wheel.add(caliper);

  return wheel;
}

/**
 * High-resolution sculpted curved black-chrome rear hatch skin that crowns
 * smoothly both horizontally & vertically so studio light strips draw sweeping
 * dark-to-silver chrome reflection bands across the entire back of the SUV.
 */
function createCurvedRearHatchSkin(mats: SuvMaterialLibrary): THREE.Mesh {
  const segX = 28;
  const segY = 18;
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [];
  const idx: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 = bumper ledge (y=0.66), 1 = rear glass sill (y=1.37)
    const y = THREE.MathUtils.lerp(0.66, 1.37, v);
    const halfW = sideHalfWAt(y, -2.14) - 0.03;
    // Dynamic subtle vertical bulge & roll-in toward rear glass
    const vBulge = -0.082 * Math.sin(v * Math.PI);
    const vLean = 0.055 * Math.pow(v, 1.6);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const xn = u * 2 - 1; // -1..1
      const x = xn * halfW;
      // Smooth horizontal automotive crown wrapping cleanly around corners
      const hWrap = 0.125 * Math.pow(Math.abs(xn), 2.4);
      const z = -2.185 + vBulge + vLean + hWrap;
      pos.push(x, y, z);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      // Facing -Z (rear): cross((b-a), (c-a)) -> (+X) x (+Y) = +Z, so reverse for -Z
      idx.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mats.blackChrome);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * High-resolution sculpted curved rear quarter flank skins (black chrome)
 * sweeping from SPLIT_Z over the muscular rear wheel haunch into the rounded tail.
 */
function createCurvedRearQuarterSkin(
  side: 1 | -1,
  mats: SuvMaterialLibrary,
): THREE.Mesh {
  const segZ = 24;
  const segY = 14;
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [];
  const idx: number[] = [];
  const zFront = SPLIT_Z - 0.01;
  const zRear = -2.16;

  for (let iz = 0; iz <= segZ; iz++) {
    const u = iz / segZ;
    const z = THREE.MathUtils.lerp(zFront, zRear, u);
    // Lower edge follows the semicircular rear wheel arch cleanly!
    const dz = z - REAR_Z;
    const yArch =
      Math.abs(dz) < ARCH_R
        ? WHEEL_R + Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dz * dz))
        : SKIRT_Y + 0.05;
    const yTop = beltYAt(z) - 0.015;
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE.MathUtils.lerp(yArch, yTop, v);
      // Sculpted gleaming chrome fender shoulder & haunch curve tapering cleanly into edges
      const baseX = sideHalfWAt(y, z) + 0.014;
      const rearTuck = u > 0.85 ? -0.022 * Math.pow((u - 0.85) / 0.15, 1.6) : 0;
      const shoulderWave = 0.022 * Math.sin(v * Math.PI) * (1 - 0.35 * Math.pow(u, 2));
      pos.push(side * (baseX + shoulderWave + rearTuck), y, z);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let iy = 0; iy < segY; iy++) {
      const a = iz * (segY + 1) + iy;
      const b = a + 1;
      const c = a + (segY + 1);
      const d = c + 1;
      // (b-a) is +Y, (c-a) is -Z -> (c-a) x (b-a) = +X (outward for side === 1)
      if (side === 1) {
        idx.push(a, c, b, b, c, d);
      } else {
        idx.push(a, b, c, b, d, c);
      }
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mats.blackChrome);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Smoothly sculpted rounded front/rear bumper shell with high segment count
 * so the black chrome rear bumper displays wide curved metallic highlights.
 */
function createCurvedBumper(
  isRear: boolean,
  material: THREE.Material,
): THREE.Mesh {
  const segX = 32;
  const segY = 12;
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [];
  const idx: number[] = [];

  const yBot = isRear ? 0.345 : 0.335;
  const yTop = isRear ? 0.695 : 0.665;
  const zEdge = isRear ? -1.86 : 1.88;
  const zTip = isRear ? -2.28 : 2.30;

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const y = THREE.MathUtils.lerp(yBot, yTop, v);
    const lipOut = Math.sin(v * Math.PI) * 0.045;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const xn = u * 2 - 1;
      const absX = Math.abs(xn);
      // Smooth rounded wrap-around fender corners
      const wrap = Math.pow(absX, 3.0);
      const halfW = BODY_HW + 0.048;
      const x = xn * halfW;
      const dir = isRear ? -1 : 1;
      const z =
        THREE.MathUtils.lerp(zTip, zEdge, wrap) +
        dir * lipOut * (1 - wrap * 0.6);
      pos.push(x, y, z);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      if (isRear) {
        idx.push(a, c, b, b, c, d);
      } else {
        idx.push(a, b, c, b, d, c);
      }
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Two-tone sculpted athletic SUV body:
 *  - White front & cabin sides with beveled/tapered corners & fender haunches
 *  - Glossy BLACK CHROME rear quarters, convex curved tailgate & rounded rear bumper
 */
function createMainBody(mats: SuvMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const bevel = 0.068; // Larger automotive bevel softens slab edges noticeably!
  const innerSpan = BODY_HW * 2 - bevel * 2;

  // --- 1. WHITE FRONT + CABIN SECTION (z >= SPLIT_Z) ---
  const frontShape = new THREE.Shape();
  frontShape.moveTo(2.08, 0.48);
  frontShape.lineTo(FRONT_Z + ARCH_R, 0.44);
  frontShape.absarc(FRONT_Z, WHEEL_R, ARCH_R, 0, Math.PI, false);
  frontShape.lineTo(SPLIT_Z + bevel, SKIRT_Y + 0.04);
  frontShape.lineTo(SPLIT_Z + bevel, beltYAt(SPLIT_Z) - 0.02);
  // Subtle athletic rising beltline toward rear
  frontShape.lineTo(HOOD_Z0, BELT_F - 0.01);
  // Gracefully sloped front fender nose line
  frontShape.lineTo(2.04, 1.11);
  frontShape.quadraticCurveTo(2.19, 1.04, 2.21, 0.88);
  frontShape.lineTo(2.21, 0.62);
  frontShape.quadraticCurveTo(2.18, 0.50, 2.08, 0.48);

  const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
    depth: innerSpan,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 24,
  });
  frontGeo.rotateY(-Math.PI / 2);
  frontGeo.translate(innerSpan / 2, 0, 0);
  sculptExtrudedBody(frontGeo);

  const frontBody = new THREE.Mesh(frontGeo, mats.bodyWhite);
  frontBody.castShadow = true;
  frontBody.receiveShadow = true;
  group.add(frontBody);

  // Subtle horizontal sculpted shoulder crease along white doors
  const creaseGeo = createRoundedBox(0.028, 0.056, 1.80, 0.018, 0.01);
  for (const side of [1, -1] as const) {
    const upperCrease = new THREE.Mesh(creaseGeo, mats.bodyWhite);
    upperCrease.position.set(side * (BODY_HW + 0.004), 1.17, 0.14);
    upperCrease.rotation.x = 0.036;
    upperCrease.castShadow = true;
    upperCrease.receiveShadow = true;
    group.add(upperCrease);
  }

  // --- 2. BLACK CHROME REAR CORE + LIQUID-SMOOTH CURVED SKINS ---
  const rearShape = new THREE.Shape();
  rearShape.moveTo(SPLIT_Z - bevel, SKIRT_Y + 0.04);
  rearShape.lineTo(REAR_Z + ARCH_R, SKIRT_Y + 0.04);
  rearShape.absarc(REAR_Z, WHEEL_R, ARCH_R, 0, Math.PI, false);
  rearShape.lineTo(-2.06, 0.48);
  rearShape.quadraticCurveTo(-2.14, 0.56, -2.14, 0.78);
  rearShape.lineTo(-2.08, 1.24);
  rearShape.quadraticCurveTo(-2.05, 1.34, -1.94, 1.36);
  rearShape.lineTo(SPLIT_Z - bevel, beltYAt(SPLIT_Z) - 0.02);
  rearShape.closePath();

  const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
    depth: innerSpan - 0.02,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 24,
  });
  rearGeo.rotateY(-Math.PI / 2);
  rearGeo.translate((innerSpan - 0.02) / 2, 0, 0);
  sculptExtrudedBody(rearGeo);

  const rearBody = new THREE.Mesh(rearGeo, mats.blackChrome);
  rearBody.castShadow = true;
  rearBody.receiveShadow = true;
  group.add(rearBody);

  // Smooth high-resolution convex rear hatch & bulging rear quarter chrome skins
  group.add(createCurvedRearHatchSkin(mats));
  group.add(createCurvedRearQuarterSkin(1, mats));
  group.add(createCurvedRearQuarterSkin(-1, mats));

  // Crisp vertical brushed-chrome divider trim at the white -> black-chrome color break
  for (const side of [1, -1] as const) {
    const divider = new THREE.Mesh(
      createRoundedBox(0.032, 0.79, 0.028, 0.008, 0.004),
      mats.chrome,
    );
    divider.position.set(side * (sideHalfWAt(0.96, SPLIT_Z) + 0.028), 0.96, SPLIT_Z);
    group.add(divider);
  }

  // Dark inner wheel-well liners
  const wellGeo = new THREE.CylinderGeometry(
    ARCH_R + 0.012,
    ARCH_R + 0.012,
    0.46,
    28,
    1,
    true,
    0,
    Math.PI,
  );
  wellGeo.rotateZ(Math.PI / 2);
  const wellBackGeo = new THREE.CircleGeometry(ARCH_R + 0.014, 24, 0, Math.PI);
  const wellMat = mats.underbodyDark.clone();
  wellMat.side = THREE.DoubleSide;
  for (const axleZ of [FRONT_Z, REAR_Z]) {
    for (const side of [1, -1] as const) {
      const liner = new THREE.Mesh(wellGeo, wellMat);
      liner.position.set(side * 0.78, WHEEL_R, axleZ);
      group.add(liner);

      const wall = new THREE.Mesh(wellBackGeo, mats.underbodyDark);
      wall.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      wall.position.set(side * 0.56, WHEEL_R, axleZ);
      group.add(wall);
    }
  }

  // High-clearance underbody chassis pan + axle tubes
  const chassis = new THREE.Mesh(
    createRoundedBox(1.56, 0.16, 3.96, 0.05, 0.012),
    mats.underbodyDark,
  );
  chassis.position.set(0, 0.44, 0.02);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  const rearAxleTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 1.48, 16),
    mats.underbodyDark,
  );
  rearAxleTube.rotation.z = Math.PI / 2;
  rearAxleTube.position.set(0, WHEEL_R - 0.02, REAR_Z);
  group.add(rearAxleTube);

  const frontAxleTube = rearAxleTube.clone();
  frontAxleTube.position.set(0, WHEEL_R - 0.02, FRONT_Z);
  group.add(frontAxleTube);

  // --- 3. SCULPTED SLOPED WHITE HOOD ---
  const segX = 28;
  const segZ = 20;
  const hoodGeo = new THREE.BufferGeometry();
  const hPos: number[] = [];
  const hUv: number[] = [];
  const hIdx: number[] = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ;
    const z = THREE.MathUtils.lerp(HOOD_Z0, HOOD_Z1, v);
    const halfW = THREE.MathUtils.lerp(0.92, 0.80, Math.pow(v, 1.25));
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = THREE.MathUtils.lerp(-halfW, halfW, u);
      hPos.push(x, hoodSurfaceY(x, z), z);
      hUv.push(u, v);
    }
  }
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      hIdx.push(a, c, b, b, c, d);
    }
  }
  hoodGeo.setAttribute('position', new THREE.Float32BufferAttribute(hPos, 3));
  hoodGeo.setAttribute('uv', new THREE.Float32BufferAttribute(hUv, 2));
  hoodGeo.setIndex(hIdx);
  hoodGeo.computeVertexNormals();
  const hoodMesh = new THREE.Mesh(hoodGeo, mats.bodyWhite);
  hoodMesh.castShadow = true;
  hoodMesh.receiveShadow = true;
  group.add(hoodMesh);

  // Black cowl apron at base of raked windshield
  const cowl = new THREE.Mesh(
    createRoundedBox(1.82, 0.08, 0.14, 0.025, 0.01),
    mats.trimBlack,
  );
  cowl.position.set(0, BELT_F + 0.02, HOOD_Z0 - 0.03);
  group.add(cowl);

  // --- 4. TWO-TONE TAPERED ROOFLINE (white forward of SPLIT_Z, black chrome behind) ---
  const buildRoofSkin = (
    zStart: number,
    zEnd: number,
    material: THREE.Material,
  ) => {
    const rSegX = 24;
    const rSegZ = 14;
    const rGeo = new THREE.BufferGeometry();
    const rPos: number[] = [];
    const rIdx: number[] = [];
    for (let iz = 0; iz <= rSegZ; iz++) {
      const z = THREE.MathUtils.lerp(zStart, zEnd, iz / rSegZ);
      const hw = roofHalfWAt(z);
      const ry = roofYAt(z);
      for (let ix = 0; ix <= rSegX; ix++) {
        const u = ix / rSegX;
        const x = THREE.MathUtils.lerp(-hw, hw, u);
        const latCrown = -0.044 * Math.pow(Math.abs(x) / hw, 2.0);
        rPos.push(x, ry + 0.025 + latCrown, z);
      }
    }
    for (let iz = 0; iz < rSegZ; iz++) {
      for (let ix = 0; ix < rSegX; ix++) {
        const a = iz * (rSegX + 1) + ix;
        const b = a + 1;
        const c = a + (rSegX + 1);
        const d = c + 1;
        rIdx.push(a, c, b, b, c, d);
      }
    }
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rGeo.setIndex(rIdx);
    rGeo.computeVertexNormals();
    const m = new THREE.Mesh(rGeo, material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  group.add(buildRoofSkin(SPLIT_Z, ROOF_Z_F + 0.04, mats.bodyWhite));
  const frontRoofHeader = new THREE.Mesh(
    createRoundedBox(ROOF_HW_F * 1.98, 0.09, ROOF_Z_F + 0.04 - SPLIT_Z, 0.075, 0.028),
    mats.bodyWhite,
  );
  frontRoofHeader.position.set(0, roofYAt((SPLIT_Z + ROOF_Z_F) / 2) - 0.028, (SPLIT_Z + ROOF_Z_F + 0.04) / 2);
  frontRoofHeader.rotation.x = 0.04;
  frontRoofHeader.castShadow = true;
  frontRoofHeader.receiveShadow = true;
  group.add(frontRoofHeader);

  // Curved gleaming black-chrome rear roof section tapering smoothly down toward spoiler
  group.add(buildRoofSkin(ROOF_Z_R - 0.04, SPLIT_Z, mats.blackChrome));
  const rearRoofHeader = new THREE.Mesh(
    createRoundedBox(
      ((ROOF_HW_F + ROOF_HW_R) / 2) * 2.02,
      0.092,
      SPLIT_Z - (ROOF_Z_R - 0.04),
      0.075,
      0.03,
    ),
    mats.blackChrome,
  );
  rearRoofHeader.position.set(0, roofYAt((SPLIT_Z + ROOF_Z_R) / 2) - 0.028, (SPLIT_Z + ROOF_Z_R - 0.04) / 2);
  rearRoofHeader.rotation.x = -0.055;
  rearRoofHeader.castShadow = true;
  rearRoofHeader.receiveShadow = true;
  group.add(rearRoofHeader);

  // Brushed-chrome roof seam strip at SPLIT_Z
  const roofSeam = new THREE.Mesh(
    createRoundedBox(roofHalfWAt(SPLIT_Z) * 2.02, 0.022, 0.026, 0.006, 0.003),
    mats.chrome,
  );
  roofSeam.position.set(0, roofYAt(SPLIT_Z) + 0.015, SPLIT_Z);
  group.add(roofSeam);

  // Sleek extended black-chrome rear roof spoiler projecting back over sloped hatch glass
  const spoiler = new THREE.Mesh(
    createRoundedBox(ROOF_HW_R * 2.02, 0.064, 0.34, 0.032, 0.022),
    mats.blackChrome,
  );
  spoiler.position.set(0, ROOF_Y_R - 0.008, ROOF_Z_R - 0.14);
  spoiler.rotation.x = -0.11;
  spoiler.castShadow = true;
  spoiler.receiveShadow = true;
  group.add(spoiler);

  // Bright red CHMSL center brake light tucked under black-chrome spoiler
  const chmsl = new THREE.Mesh(
    createRoundedBox(0.50, 0.026, 0.044, 0.006, 0.003),
    mats.taillightLed,
  );
  chmsl.position.set(0, ROOF_Y_R - 0.038, ROOF_Z_R - 0.285);
  group.add(chmsl);

  // Rounded black-chrome rear hatch upper sill ledge below rear glass
  const hatchLip = new THREE.Mesh(
    createRoundedBox(1.78, 0.088, 0.18, 0.032, 0.02),
    mats.blackChrome,
  );
  hatchLip.position.set(0, BELT_R - 0.01, -2.08);
  hatchLip.castShadow = true;
  group.add(hatchLip);

  // --- 5. Dark interior cabin silhouette ---
  const floorCabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.60, 0.28, 2.74),
    mats.interiorDark,
  );
  floorCabin.position.set(0, 1.21, -0.46);
  group.add(floorCabin);

  const dash = new THREE.Mesh(
    createRoundedBox(1.52, 0.26, 0.42, 0.04, 0.015),
    mats.interiorDark,
  );
  dash.position.set(0, 1.38, 0.68);
  group.add(dash);

  for (const sx of [-0.40, 0.40]) {
    for (const sz of [0.10, -0.76]) {
      const seatBack = new THREE.Mesh(
        createRoundedBox(0.46, 0.52, 0.15, 0.04, 0.01),
        mats.interiorDark,
      );
      seatBack.position.set(sx, 1.47, sz);
      seatBack.rotation.x = -0.14;
      group.add(seatBack);

      const headrest = new THREE.Mesh(
        createRoundedBox(0.25, 0.17, 0.11, 0.04, 0.01),
        mats.interiorDark,
      );
      headrest.position.set(sx, 1.77, sz - 0.05);
      group.add(headrest);
    }
  }
  const steering = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.019, 10, 24),
    mats.interiorDark,
  );
  steering.position.set(-0.40, 1.50, 0.48);
  steering.rotation.x = -0.36;
  group.add(steering);

  return group;
}

/**
 * Raked athletic SUV greenhouse: converging rising beltline & tapered roofline,
 * white raked A-pillars, gloss-black B-pillars, and sculpted glossy BLACK CHROME
 * C- & D-pillars framing the angled rear hatch glass.
 */
function createGreenhouse(mats: SuvMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const beltFrontZ = 1.06;
  const beltFrontY = BELT_F;
  const beltRearZ = -2.10;
  const beltRearY = BELT_R;

  const frontBeltW = 0.90;
  const rearBeltW = 0.875;
  const frontRoofW = ROOF_HW_F - 0.015;
  const rearRoofW = ROOF_HW_R - 0.015;

  // --- Raked Tinted Windshield (~47° modern SUV angle) ---
  const wsGlass = createQuadGeometry(
    [-frontBeltW + 0.05, beltFrontY + 0.01, beltFrontZ],
    [frontBeltW - 0.05, beltFrontY + 0.01, beltFrontZ],
    [frontRoofW - 0.05, ROOF_Y_F - 0.025, ROOF_Z_F + 0.03],
    [-frontRoofW + 0.05, ROOF_Y_F - 0.025, ROOF_Z_F + 0.03],
  );
  group.add(new THREE.Mesh(wsGlass, mats.windowGlass));

  const wsBottom = new THREE.Mesh(
    createRoundedBox(1.68, 0.036, 0.048, 0.01, 0.005),
    mats.trimBlack,
  );
  wsBottom.position.set(0, beltFrontY + 0.012, beltFrontZ + 0.01);
  group.add(wsBottom);

  const wsTop = new THREE.Mesh(
    createRoundedBox(1.44, 0.034, 0.046, 0.01, 0.005),
    mats.trimBlack,
  );
  wsTop.position.set(0, ROOF_Y_F - 0.026, ROOF_Z_F + 0.032);
  group.add(wsTop);

  for (const wx of [-0.36, 0.24]) {
    const wiperArm = new THREE.Mesh(
      createRoundedBox(0.48, 0.018, 0.024, 0.004, 0.002),
      mats.trimBlack,
    );
    wiperArm.position.set(wx, beltFrontY + 0.026, beltFrontZ + 0.026);
    wiperArm.rotation.z = 0.05;
    wiperArm.rotation.y = wx < 0 ? 0.06 : -0.04;
    group.add(wiperArm);
  }

  // --- Sloped Sport-SUV Rear Hatch Glass (~64° angle) ---
  const rgGlass = createQuadGeometry(
    [rearBeltW - 0.12, beltRearY, beltRearZ],
    [-rearBeltW + 0.12, beltRearY, beltRearZ],
    [-rearRoofW + 0.09, ROOF_Y_R - 0.03, ROOF_Z_R],
    [rearRoofW - 0.09, ROOF_Y_R - 0.03, ROOF_Z_R],
  );
  group.add(new THREE.Mesh(rgGlass, mats.windowGlass));

  const rgTopTrim = new THREE.Mesh(
    createRoundedBox(1.30, 0.042, 0.054, 0.01, 0.005),
    mats.trimBlack,
  );
  rgTopTrim.position.set(0, ROOF_Y_R - 0.02, ROOF_Z_R - 0.01);
  group.add(rgTopTrim);

  const rgBotTrim = new THREE.Mesh(
    createRoundedBox(1.56, 0.038, 0.05, 0.01, 0.005),
    mats.trimBlack,
  );
  rgBotTrim.position.set(0, beltRearY + 0.012, beltRearZ - 0.012);
  group.add(rgBotTrim);

  const rearWiper = new THREE.Mesh(
    createRoundedBox(0.40, 0.02, 0.026, 0.005, 0.002),
    mats.trimBlack,
  );
  rearWiper.position.set(0.14, beltRearY + 0.085, beltRearZ + 0.02);
  rearWiper.rotation.x = -0.38;
  rearWiper.rotation.z = 0.08;
  group.add(rearWiper);

  // --- Side Greenhouse Windows & Tapered Pillars ---
  for (const side of [1, -1] as const) {
    // Raked WHITE A-pillars
    group.add(
      createStrut(
        [side * (frontBeltW - 0.015), beltFrontY - 0.01, beltFrontZ - 0.02],
        [side * (frontRoofW - 0.015), ROOF_Y_F - 0.02, ROOF_Z_F + 0.02],
        0.115,
        0.13,
        mats.bodyWhite,
      ),
    );

    // Sculpted sloped glossy BLACK CHROME D-pillars
    group.add(
      createStrut(
        [side * (rearBeltW - 0.045), beltRearY - 0.02, beltRearZ + 0.14],
        [side * (rearRoofW - 0.04), ROOF_Y_R - 0.02, ROOF_Z_R + 0.10],
        0.185,
        0.25,
        mats.blackChrome,
      ),
    );

    // Continuous dark tinted side glazing (converging DLO silhouette!)
    const sideGlassGeo =
      side === 1
        ? createQuadGeometry(
            [side * (frontBeltW - 0.012), beltFrontY + 0.01, beltFrontZ - 0.08],
            [side * (rearBeltW - 0.032), beltRearY + 0.01, beltRearZ + 0.24],
            [side * (rearRoofW - 0.035), ROOF_Y_R - 0.028, ROOF_Z_R + 0.18],
            [side * (frontRoofW - 0.022), ROOF_Y_F - 0.028, ROOF_Z_F - 0.02],
          )
        : createQuadGeometry(
            [side * (rearBeltW - 0.032), beltRearY + 0.01, beltRearZ + 0.24],
            [side * (frontBeltW - 0.012), beltFrontY + 0.01, beltFrontZ - 0.08],
            [side * (frontRoofW - 0.022), ROOF_Y_F - 0.028, ROOF_Z_F - 0.02],
            [side * (rearRoofW - 0.035), ROOF_Y_R - 0.028, ROOF_Z_R + 0.18],
          );
    group.add(new THREE.Mesh(sideGlassGeo, mats.windowGlass));

    // Gloss-black B-pillar appliqué
    group.add(
      createStrut(
        [side * (frontBeltW - 0.012), beltYAt(0.04), 0.04],
        [side * (roofHalfWAt(0.0) - 0.012), roofYAt(0.0) - 0.02, -0.02],
        0.046,
        0.12,
        mats.glossBlack,
        false,
      ),
    );

    // Glossy BLACK CHROME C-pillar aligning cleanly with the SPLIT_Z color break!
    group.add(
      createStrut(
        [side * (rearBeltW - 0.008), beltYAt(SPLIT_Z) - 0.01, SPLIT_Z],
        [side * (roofHalfWAt(SPLIT_Z - 0.06) - 0.01), roofYAt(SPLIT_Z - 0.06) - 0.02, SPLIT_Z - 0.06],
        0.072,
        0.125,
        mats.blackChrome,
        true,
      ),
    );
    // Brushed-chrome accent strip continuing the color-break seam up the C-pillar
    group.add(
      createStrut(
        [side * (rearBeltW + 0.016), beltYAt(SPLIT_Z) - 0.01, SPLIT_Z + 0.06],
        [side * (roofHalfWAt(SPLIT_Z - 0.06) + 0.014), roofYAt(SPLIT_Z - 0.06) - 0.02, SPLIT_Z],
        0.02,
        0.02,
        mats.chrome,
        false,
      ),
    );

    // Rising black beltline window trim strip
    const bLen = Math.hypot(
      beltFrontZ - 0.02 - (beltRearZ + 0.14),
      beltRearY - beltFrontY,
    );
    const beltStrip = new THREE.Mesh(
      createRoundedBox(0.044, 0.036, bLen, 0.008, 0.004),
      mats.trimBlack,
    );
    beltStrip.position.set(
      side * ((frontBeltW + rearBeltW) / 2 - 0.004),
      (beltFrontY + beltRearY) / 2 + 0.002,
      (beltFrontZ - 0.02 + beltRearZ + 0.14) / 2,
    );
    beltStrip.rotation.x = Math.atan2(
      beltRearY - beltFrontY,
      beltFrontZ - 0.02 - (beltRearZ + 0.14),
    );
    beltStrip.rotation.y = side * -0.01;
    group.add(beltStrip);

    // Gently tapered upper window surround strip
    const uLen = Math.hypot(
      ROOF_Z_F - ROOF_Z_R,
      ROOF_Y_F - ROOF_Y_R,
    );
    const upperStrip = new THREE.Mesh(
      createRoundedBox(0.048, 0.036, uLen - 0.04, 0.008, 0.004),
      mats.trimBlack,
    );
    upperStrip.position.set(
      side * ((frontRoofW + rearRoofW) / 2),
      (ROOF_Y_F + ROOF_Y_R) / 2 - 0.018,
      (ROOF_Z_F + ROOF_Z_R) / 2,
    );
    upperStrip.rotation.x = -Math.atan2(
      ROOF_Y_F - ROOF_Y_R,
      ROOF_Z_F - ROOF_Z_R,
    );
    upperStrip.rotation.y = side * 0.028;
    group.add(upperStrip);
  }

  return group;
}

/**
 * Chunky matte-black front bumper/cladding/flares + curved glossy BLACK CHROME rear bumper.
 */
function createBumpersAndTrim(mats: SuvMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // --- Sculpted Rounded Matte-Black Front Bumper ---
  group.add(createCurvedBumper(false, mats.trimBlack));

  const frontSkid = new THREE.Mesh(
    createRoundedBox(1.18, 0.105, 0.24, 0.035, 0.016),
    mats.glossBlack,
  );
  frontSkid.position.set(0, 0.365, 2.20);
  frontSkid.castShadow = true;
  group.add(frontSkid);

  // Lower cooling intake slats
  const intakeBack = new THREE.Mesh(
    createRoundedBox(1.04, 0.145, 0.06, 0.026, 0.008),
    mats.underbodyDark,
  );
  intakeBack.position.set(0, 0.505, 2.275);
  group.add(intakeBack);

  for (const sy of [0.465, 0.508, 0.55]) {
    const slat = new THREE.Mesh(
      createRoundedBox(0.98, 0.014, 0.028, 0.004, 0.002),
      mats.trimBlack,
    );
    slat.position.set(0, sy, 2.304);
    group.add(slat);
  }

  for (const side of [1, -1] as const) {
    const fogPocket = new THREE.Mesh(
      createRoundedBox(0.24, 0.12, 0.06, 0.028, 0.008),
      mats.underbodyDark,
    );
    fogPocket.position.set(side * 0.72, 0.535, 2.238);
    fogPocket.rotation.y = side * -0.24;
    group.add(fogPocket);

    const fogLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.026, 20),
      mats.headlightDrl,
    );
    fogLens.rotation.x = Math.PI / 2;
    fogLens.rotation.z = side * 0.24;
    fogLens.position.set(side * 0.73, 0.535, 2.256);
    group.add(fogLens);
  }

  // --- Curved Gleaming BLACK CHROME Rear Bumper ---
  group.add(createCurvedBumper(true, mats.blackChrome));

  // Solid underside lip & rear step pad closing top/bottom of curved rear bumper
  const rearCore = new THREE.Mesh(
    createRoundedBox(BODY_HW * 1.94, 0.30, 0.34, 0.09, 0.036),
    mats.blackChrome,
  );
  rearCore.position.set(0, 0.515, -2.07);
  rearCore.castShadow = true;
  rearCore.receiveShadow = true;
  group.add(rearCore);

  const rearSkid = new THREE.Mesh(
    createRoundedBox(1.26, 0.095, 0.22, 0.032, 0.016),
    mats.blackChrome,
  );
  rearSkid.position.set(0, 0.375, -2.20);
  rearSkid.castShadow = true;
  group.add(rearSkid);

  // Bright red rear reflectors standing out cleanly against curved black chrome
  for (const side of [1, -1] as const) {
    const refl = new THREE.Mesh(
      createRoundedBox(0.24, 0.042, 0.028, 0.01, 0.003),
      mats.taillightLed,
    );
    refl.position.set(side * 0.70, 0.555, -2.248);
    refl.rotation.y = side * 0.16;
    group.add(refl);
  }

  // Dual bright chrome exhaust tips
  const tipGeo = new THREE.CylinderGeometry(0.05, 0.054, 0.20, 20, 1, true);
  tipGeo.rotateX(Math.PI / 2);
  const tipInnerGeo = new THREE.CircleGeometry(0.048, 16);
  const tipMat = mats.chrome.clone();
  tipMat.side = THREE.DoubleSide;
  for (const side of [1, -1] as const) {
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.set(side * 0.56, 0.355, -2.18);
    group.add(tip);

    const inner = new THREE.Mesh(tipInnerGeo, mats.underbodyDark);
    inner.rotation.y = Math.PI;
    inner.position.set(side * 0.56, 0.355, -2.272);
    group.add(inner);
  }

  // --- Prominent Chunky Flared Black Wheel-Arch Moldings (×4) ---
  const archShape = new THREE.Shape();
  const rIn = ARCH_R - 0.016;
  const rOut = ARCH_R + 0.088;
  archShape.absarc(0, 0, rOut, -0.15, Math.PI + 0.15, false);
  archShape.absarc(0, 0, rIn, Math.PI + 0.15, -0.15, true);
  archShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.115,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 28,
  });
  archGeo.rotateY(-Math.PI / 2);
  archGeo.translate(0.0575, 0, 0);
  archGeo.computeVertexNormals();

  for (const axleZ of [FRONT_Z, REAR_Z]) {
    for (const side of [1, -1] as const) {
      const flare = new THREE.Mesh(archGeo, mats.trimBlack);
      flare.position.set(side * (BODY_HW + 0.016), WHEEL_R, axleZ);
      flare.castShadow = true;
      flare.receiveShadow = true;
      group.add(flare);
    }
  }

  // --- Chunky Black Lower Cladding & Rocker Panels ---
  const skirtLen = FRONT_Z - REAR_Z - ARCH_R * 2 + 0.18;
  const skirtMidZ = (FRONT_Z + REAR_Z) / 2;
  const skirtGeo = createRoundedBox(0.145, 0.165, skirtLen, 0.036, 0.022);
  const doorCladGeo = createRoundedBox(0.048, 0.135, skirtLen - 0.04, 0.02, 0.01);
  for (const side of [1, -1] as const) {
    const skirt = new THREE.Mesh(skirtGeo, mats.trimBlack);
    skirt.position.set(side * (BODY_HW - 0.004), SKIRT_Y + 0.04, skirtMidZ);
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    group.add(skirt);

    const lowerClad = new THREE.Mesh(doorCladGeo, mats.trimBlack);
    lowerClad.position.set(side * (BODY_HW + 0.014), SKIRT_Y + 0.165, skirtMidZ);
    lowerClad.castShadow = true;
    lowerClad.receiveShadow = true;
    group.add(lowerClad);
  }

  // --- Sculpted Black SUV Side Mirrors ---
  for (const side of [1, -1] as const) {
    const mirror = new THREE.Group();
    mirror.position.set(side * 0.92, 1.32, 0.84);

    const sail = new THREE.Mesh(
      createRoundedBox(0.06, 0.145, 0.195, 0.022, 0.008),
      mats.trimBlack,
    );
    sail.position.set(side * -0.01, 0.025, 0.04);
    mirror.add(sail);

    const stalk = new THREE.Mesh(
      createRoundedBox(0.17, 0.05, 0.078, 0.015, 0.008),
      mats.trimBlack,
    );
    stalk.position.set(side * 0.088, -0.005, 0.0);
    stalk.rotation.z = side * 0.16;
    mirror.add(stalk);

    const housing = new THREE.Mesh(
      createRoundedBox(0.225, 0.16, 0.132, 0.048, 0.024),
      mats.trimBlack,
    );
    housing.position.set(side * 0.192, 0.032, -0.026);
    housing.rotation.y = side * -0.18;
    housing.castShadow = true;
    mirror.add(housing);

    const glass = new THREE.Mesh(
      createRoundedBox(0.188, 0.122, 0.012, 0.03, 0.003),
      mats.mirrorGlass,
    );
    glass.position.set(side * 0.192, 0.032, -0.092);
    glass.rotation.y = side * -0.18;
    mirror.add(glass);

    const signal = new THREE.Mesh(
      createRoundedBox(0.138, 0.016, 0.016, 0.004, 0.002),
      mats.amberMarker,
    );
    signal.position.set(side * 0.202, 0.022, 0.042);
    signal.rotation.y = side * -0.18;
    mirror.add(signal);

    group.add(mirror);
  }

  // --- Black Pull-Style Door Handles (×4) ---
  for (const side of [1, -1] as const) {
    for (const hz of [0.24, -0.58]) {
      const cup = new THREE.Mesh(
        createRoundedBox(0.018, 0.07, 0.17, 0.02, 0.004),
        mats.trimBlack,
      );
      cup.position.set(side * (BODY_HW + 0.004), 1.13, hz);
      group.add(cup);

      const bar = new THREE.Mesh(
        createRoundedBox(0.038, 0.032, 0.185, 0.012, 0.006),
        mats.glossBlack,
      );
      bar.position.set(side * (BODY_HW + 0.026), 1.13, hz);
      bar.castShadow = true;
      group.add(bar);
    }
  }

  // --- Tapered Raised Black Roof Rails ---
  for (const side of [1, -1] as const) {
    const zR0 = -1.68;
    const zR1 = 0.26;
    const rLen = Math.hypot(zR1 - zR0, roofYAt(zR1) - roofYAt(zR0));
    const rail = new THREE.Mesh(
      createRoundedBox(0.048, 0.04, rLen, 0.014, 0.007),
      mats.trimBlack,
    );
    rail.position.set(
      side * ((roofHalfWAt(zR0) + roofHalfWAt(zR1)) / 2 - 0.105),
      (roofYAt(zR0) + roofYAt(zR1)) / 2 + 0.056,
      (zR0 + zR1) / 2,
    );
    rail.rotation.x = -Math.atan2(roofYAt(zR1) - roofYAt(zR0), zR1 - zR0);
    rail.rotation.y = side * 0.028;
    rail.castShadow = true;
    group.add(rail);

    for (const mz of [0.18, -0.76, -1.62]) {
      const foot = new THREE.Mesh(
        createRoundedBox(0.06, 0.052, 0.12, 0.012, 0.006),
        mats.trimBlack,
      );
      foot.position.set(
        side * (roofHalfWAt(mz) - 0.105),
        roofYAt(mz) + 0.028,
        mz,
      );
      group.add(foot);
    }
  }

  // --- Shark-Fin Antenna ---
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.10, 0);
  finShape.lineTo(0.09, 0);
  finShape.quadraticCurveTo(0.04, 0.07, -0.05, 0.095);
  finShape.lineTo(-0.10, 0.02);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  finGeo.rotateY(-Math.PI / 2);
  finGeo.translate(0.018, 0, 0);
  const fin = new THREE.Mesh(finGeo, mats.glossBlack);
  fin.position.set(0, roofYAt(-1.60) + 0.022, -1.60);
  fin.castShadow = true;
  group.add(fin);

  return group;
}

/**
 * Rounded, sculpted SUV front fascia with honeycomb grille & clear headlights.
 */
function createFrontFascia(mats: SuvMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const grilleGroup = new THREE.Group();
  grilleGroup.position.set(0, 0.90, 2.25);

  const outerFrame = new THREE.Mesh(
    createRoundedBox(1.06, 0.36, 0.088, 0.065, 0.022),
    mats.glossBlack,
  );
  grilleGroup.add(outerFrame);

  const meshBacking = new THREE.Mesh(
    createRoundedBox(0.95, 0.285, 0.04, 0.045, 0.005),
    mats.grilleMesh,
  );
  meshBacking.position.z = 0.026;
  grilleGroup.add(meshBacking);

  for (const by of [0.072, 0.0, -0.072]) {
    const bar = new THREE.Mesh(
      createRoundedBox(0.91, 0.028, 0.034, 0.008, 0.004),
      mats.trimBlack,
    );
    bar.position.set(0, by, 0.048);
    grilleGroup.add(bar);
  }

  const chromeTopBar = new THREE.Mesh(
    createRoundedBox(0.95, 0.024, 0.03, 0.006, 0.004),
    mats.chrome,
  );
  chromeTopBar.position.set(0, 0.142, 0.046);
  grilleGroup.add(chromeTopBar);

  const badgeOuter = new THREE.Mesh(
    createRoundedBox(0.15, 0.076, 0.026, 0.036, 0.005),
    mats.chrome,
  );
  badgeOuter.position.set(0, 0.0, 0.058);
  grilleGroup.add(badgeOuter);

  const badgeInner = new THREE.Mesh(
    createRoundedBox(0.122, 0.052, 0.018, 0.024, 0.003),
    mats.glossBlack,
  );
  badgeInner.position.set(0, 0.0, 0.066);
  grilleGroup.add(badgeInner);

  group.add(grilleGroup);

  const plateHolder = new THREE.Mesh(
    createRoundedBox(0.34, 0.17, 0.032, 0.01, 0.005),
    mats.trimBlack,
  );
  plateHolder.position.set(0, 0.60, 2.295);
  group.add(plateHolder);

  const frontPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.305, 0.15),
    mats.plateFace,
  );
  frontPlate.position.set(0, 0.60, 2.316);
  group.add(frontPlate);

  for (const side of [1, -1] as const) {
    const hl = new THREE.Group();
    hl.position.set(side * 0.72, 0.96, 2.168);
    hl.rotation.y = side * 0.30;
    hl.rotation.z = side * 0.04;

    hl.add(
      new THREE.Mesh(
        createRoundedBox(0.42, 0.19, 0.12, 0.05, 0.014),
        mats.headlightHousing,
      ),
    );

    for (const px of [-0.078, 0.056]) {
      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.064, 0.048, 24),
        mats.chrome,
      );
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(side * px, -0.005, 0.04);
      hl.add(bezel);

      const projectorCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 18, 14),
        mats.headlightDrl,
      );
      projectorCore.scale.set(1, 1, 0.65);
      projectorCore.position.set(side * px, -0.005, 0.058);
      hl.add(projectorCore);
    }

    const drlTop = new THREE.Mesh(
      createRoundedBox(0.36, 0.022, 0.024, 0.006, 0.003),
      mats.headlightDrl,
    );
    drlTop.position.set(0, 0.068, 0.054);
    hl.add(drlTop);

    const drlLower = new THREE.Mesh(
      createRoundedBox(0.27, 0.017, 0.02, 0.005, 0.002),
      mats.headlightDrl,
    );
    drlLower.position.set(side * -0.03, -0.068, 0.052);
    hl.add(drlLower);

    const amber = new THREE.Mesh(
      createRoundedBox(0.044, 0.115, 0.024, 0.01, 0.003),
      mats.amberMarker,
    );
    amber.position.set(side * 0.17, 0.0, 0.048);
    hl.add(amber);

    const clearLens = new THREE.Mesh(
      createRoundedBox(0.425, 0.195, 0.048, 0.05, 0.014),
      mats.headlightClearLens,
    );
    clearLens.position.z = 0.064;
    clearLens.renderOrder = 3;
    hl.add(clearLens);

    group.add(hl);
  }

  return group;
}

/**
 * Rear black-chrome hatch accents & high-contrast wraparound red taillights
 * curving cleanly onto the sculpted rear corners.
 */
function createRearFascia(mats: SuvMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Horizontal bright chrome garnish bar bridging taillights across the crowned black chrome hatch
  const garnish = new THREE.Mesh(
    createRoundedBox(1.06, 0.066, 0.044, 0.02, 0.01),
    mats.chrome,
  );
  garnish.position.set(0, 1.13, -2.252);
  group.add(garnish);

  const garnishCenter = new THREE.Mesh(
    createRoundedBox(0.90, 0.03, 0.024, 0.008, 0.003),
    mats.glossBlack,
  );
  garnishCenter.position.set(0, 1.13, -2.27);
  group.add(garnishCenter);

  // Rear license plate holder seated on curved black-chrome tailgate
  const recess = new THREE.Mesh(
    createRoundedBox(0.54, 0.225, 0.04, 0.024, 0.008),
    mats.glossBlack,
  );
  recess.position.set(0, 0.925, -2.268);
  group.add(recess);

  const plateRim = new THREE.Mesh(
    createRoundedBox(0.355, 0.19, 0.02, 0.012, 0.003),
    mats.chrome,
  );
  plateRim.position.set(0, 0.925, -2.286);
  group.add(plateRim);

  const rearPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.33, 0.165),
    mats.plateFace,
  );
  rearPlate.rotation.y = Math.PI;
  rearPlate.position.set(0, 0.925, -2.299);
  group.add(rearPlate);

  // Bright Red Wraparound LED Taillights with chrome bezels
  for (const side of [1, -1] as const) {
    const tl = new THREE.Group();
    tl.position.set(side * 0.74, 1.145, -2.162);
    tl.rotation.y = side * -0.34;

    const chromeBezel = new THREE.Mesh(
      createRoundedBox(0.43, 0.215, 0.115, 0.046, 0.012),
      mats.chrome,
    );
    chromeBezel.position.z = 0.006;
    tl.add(chromeBezel);

    tl.add(
      new THREE.Mesh(
        createRoundedBox(0.40, 0.19, 0.138, 0.042, 0.012),
        mats.underbodyDark,
      ),
    );

    const lens = new THREE.Mesh(
      createRoundedBox(0.41, 0.20, 0.064, 0.044, 0.014),
      mats.taillightLens,
    );
    lens.position.z = -0.056;
    lens.renderOrder = 2;
    tl.add(lens);

    for (const ly of [0.056, -0.054]) {
      const ledBar = new THREE.Mesh(
        createRoundedBox(0.335, 0.028, 0.024, 0.008, 0.003),
        mats.taillightLed,
      );
      ledBar.position.set(0, ly, -0.074);
      tl.add(ledBar);
    }

    const vLed = new THREE.Mesh(
      createRoundedBox(0.03, 0.14, 0.105, 0.008, 0.003),
      mats.taillightLed,
    );
    vLed.position.set(side * 0.178, 0.0, -0.024);
    tl.add(vLed);

    const rev = new THREE.Mesh(
      createRoundedBox(0.17, 0.04, 0.022, 0.006, 0.003),
      mats.reverseLight,
    );
    rev.position.set(side * -0.052, 0.0, -0.076);
    tl.add(rev);

    group.add(tl);
  }

  return group;
}

/**
 * Aerodynamic blue-and-red emergency LED light bar seated flush on the tapered roof curve.
 */
function createEmergencyLightbar(mats: SuvMaterialLibrary): THREE.Group {
  const bar = new THREE.Group();
  const zBar = 0.06;
  bar.position.set(0, roofYAt(zBar) + 0.088, zBar);

  for (const side of [1, -1] as const) {
    const pad = new THREE.Mesh(
      createRoundedBox(0.105, 0.028, 0.18, 0.014, 0.005),
      mats.trimBlack,
    );
    pad.position.set(side * 0.50, -0.08, 0);
    bar.add(pad);

    const stanchion = new THREE.Mesh(
      createRoundedBox(0.056, 0.092, 0.135, 0.01, 0.005),
      mats.lightbarBase,
    );
    stanchion.position.set(side * 0.50, -0.042, 0);
    stanchion.castShadow = true;
    bar.add(stanchion);
  }

  const chassis = new THREE.Mesh(
    createRoundedBox(1.30, 0.03, 0.265, 0.05, 0.008),
    mats.lightbarBase,
  );
  chassis.castShadow = true;
  bar.add(chassis);

  const topSpine = new THREE.Mesh(
    createRoundedBox(1.28, 0.02, 0.255, 0.048, 0.006),
    mats.lightbarBase,
  );
  topSpine.position.y = 0.092;
  topSpine.castShadow = true;
  bar.add(topSpine);

  const centerBlock = new THREE.Mesh(
    createRoundedBox(0.20, 0.082, 0.262, 0.02, 0.006),
    mats.lightbarBase,
  );
  centerBlock.position.y = 0.046;
  bar.add(centerBlock);

  for (const dir of [1, -1] as const) {
    for (const tx of [-0.048, 0.048]) {
      const tdPod = new THREE.Mesh(
        createRoundedBox(0.058, 0.038, 0.022, 0.006, 0.002),
        mats.lightbarClearLed,
      );
      tdPod.position.set(tx, 0.048, dir * 0.13);
      bar.add(tdPod);
    }
  }

  const sides: Array<{
    side: -1 | 1;
    lensMat: THREE.Material;
    ledMat: THREE.Material;
  }> = [
    { side: -1, lensMat: mats.lightbarBlueLens, ledMat: mats.lightbarBlueLed },
    { side: 1, lensMat: mats.lightbarRedLens, ledMat: mats.lightbarRedLed },
  ];

  for (const { side, lensMat, ledMat } of sides) {
    const cx = side * 0.355;

    const reflector = new THREE.Mesh(
      createRoundedBox(0.46, 0.05, 0.085, 0.01, 0.004),
      mats.chrome,
    );
    reflector.position.set(cx, 0.046, 0);
    bar.add(reflector);

    for (const faceDir of [1, -1] as const) {
      for (const offset of [-0.155, -0.052, 0.052, 0.155]) {
        const diode = new THREE.Mesh(
          createRoundedBox(0.074, 0.034, 0.018, 0.005, 0.002),
          ledMat,
        );
        diode.position.set(cx + offset, 0.048, faceDir * 0.055);
        bar.add(diode);
      }
    }

    const dome = new THREE.Mesh(
      createRoundedBox(0.515, 0.08, 0.252, 0.032, 0.01),
      lensMat,
    );
    dome.position.set(cx, 0.046, 0);
    dome.renderOrder = 4;
    bar.add(dome);

    const endCap = new THREE.Mesh(
      createRoundedBox(0.056, 0.092, 0.262, 0.025, 0.008),
      mats.lightbarBase,
    );
    endCap.position.set(side * 0.632, 0.046, 0);
    endCap.castShadow = true;
    bar.add(endCap);

    const alley = new THREE.Mesh(
      createRoundedBox(0.016, 0.034, 0.078, 0.005, 0.002),
      mats.lightbarClearLed,
    );
    alley.position.set(side * 0.662, 0.046, 0);
    bar.add(alley);
  }

  return bar;
}

/**
 * Crisp unlit solid black "MP" decals conforming cleanly to both sculpted
 * barrel-curve front doors and the sloped SUV hood, plus subtle door seams.
 */
function createDecalsAndSeams(mats: SuvMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Build slightly curved front-door decals conforming strictly to sideHalfWAt(y, z)
  const makeDoorMp = (side: 1 | -1) => {
    const segU = 12;
    const segV = 8;
    const w = 0.86;
    const h = 0.43;
    const cz = 0.49;
    const cy = 0.90;
    const geo = new THREE.BufferGeometry();
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const y = cy + (v - 0.5) * h;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        // Right (+X): u=0 ('M') at front (+Z), u=1 ('P') at rear (-Z)
        // Left (-X): u=0 ('M') at rear (-Z), u=1 ('P') at front (+Z)
        const z =
          side === 1
            ? cz + (0.5 - u) * w
            : cz + (u - 0.5) * w;
        const x = side * (sideHalfWAt(y, z) + 0.012);
        pos.push(x, y, z);
        uv.push(u, v);
      }
    }
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * (segU + 1) + iu;
        const b = a + 1;
        const c = a + (segU + 1);
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mats.mpDoorDecal);
    mesh.renderOrder = 1;
    return mesh;
  };

  group.add(makeDoorMp(1));
  group.add(makeDoorMp(-1));

  // Curved hood "MP" decal matching exact sloped hoodSurfaceY(x, z)
  const hDecalW = 1.04;
  const hDecalL = 0.52;
  const hCenterZ = 1.60;
  const hSegX = 20;
  const hSegZ = 10;
  const hoodDecalGeo = new THREE.BufferGeometry();
  const hdPos: number[] = [];
  const hdUv: number[] = [];
  const hdIdx: number[] = [];

  for (let iz = 0; iz <= hSegZ; iz++) {
    const v = iz / hSegZ;
    const z = THREE.MathUtils.lerp(
      hCenterZ + hDecalL / 2,
      hCenterZ - hDecalL / 2,
      v,
    );
    for (let ix = 0; ix <= hSegX; ix++) {
      const u = ix / hSegX;
      const x = THREE.MathUtils.lerp(-hDecalW / 2, hDecalW / 2, u);
      hdPos.push(x, hoodSurfaceY(x, z) + 0.008, z);
      hdUv.push(u, v);
    }
  }
  for (let iz = 0; iz < hSegZ; iz++) {
    for (let ix = 0; ix < hSegX; ix++) {
      const a = iz * (hSegX + 1) + ix;
      const b = a + 1;
      const c = a + (hSegX + 1);
      const d = c + 1;
      hdIdx.push(a, b, c, b, d, c);
    }
  }
  hoodDecalGeo.setAttribute('position', new THREE.Float32BufferAttribute(hdPos, 3));
  hoodDecalGeo.setAttribute('uv', new THREE.Float32BufferAttribute(hdUv, 2));
  hoodDecalGeo.setIndex(hdIdx);
  hoodDecalGeo.computeVertexNormals();

  const hoodMp = new THREE.Mesh(hoodDecalGeo, mats.mpHoodDecal);
  hoodMp.renderOrder = 1;
  group.add(hoodMp);

  // Subtle vertical door panel seams
  const vSeamGeo = new THREE.PlaneGeometry(0.01, 0.68);
  for (const side of [1, -1] as const) {
    for (const sz of [1.02, 0.04]) {
      const seam = new THREE.Mesh(vSeamGeo, mats.panelSeam);
      seam.position.set(side * (sideHalfWAt(0.92, sz) + 0.008), 0.92, sz);
      seam.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      group.add(seam);
    }
  }

  return group;
}

/**
 * Assembles the sculpted, tall two-tone Military Police SUV (white front/doors,
 * gleaming curved black chrome rear) seated flush on the ground at y = 0.000.
 */
export function buildMilitaryPoliceSUV(mats: SuvMaterialLibrary): THREE.Group {
  const suv = new THREE.Group();
  suv.name = 'MilitaryPoliceSUV';

  suv.add(createMainBody(mats));
  suv.add(createGreenhouse(mats));
  suv.add(createBumpersAndTrim(mats));
  suv.add(createFrontFascia(mats));
  suv.add(createRearFascia(mats));
  suv.add(createEmergencyLightbar(mats));
  suv.add(createDecalsAndSeams(mats));

  const wheelCoords: Array<[number, number, 1 | -1]> = [
    [TRACK_X, FRONT_Z, 1],
    [-TRACK_X, FRONT_Z, -1],
    [TRACK_X, REAR_Z, 1],
    [-TRACK_X, REAR_Z, -1],
  ];
  for (const [wx, wz, side] of wheelCoords) {
    const w = createWheelAssembly(side, mats);
    w.position.set(wx, WHEEL_R, wz);
    suv.add(w);
  }

  return suv;
}
