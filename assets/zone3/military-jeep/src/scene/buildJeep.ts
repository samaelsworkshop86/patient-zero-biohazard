import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface JeepRefs {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheelMeshes: THREE.Object3D[];
  frontWheelPivots: THREE.Group[];
  steeringWheel: THREE.Group;
  steeringHandTargets: {
    left: THREE.Object3D;
    right: THREE.Object3D;
  };
  rearLeftTirePos: THREE.Vector3;
  rearRightTirePos: THREE.Vector3;
  dispose: () => void;
}

export const JEEP_METRICS = {
  wheelRadius: 0.43,
  wheelWidth: 0.27,
  frontAxleZ: 1.18,
  rearAxleZ: -1.10,
  trackHalfX: 0.80,
  hoodTopY: 1.07,
  bedFloorY: 0.62,
  driverSeatX: 0.40,
  driverSeatZ: -0.04,
  driverSeatTopY: 0.72,
  turretPedestalX: 0.0,
  turretPedestalZ: -0.96,
};

function createBevelBox(
  w: number,
  h: number,
  d: number,
  r = 0.025,
  bevel = 0.015,
): THREE.BufferGeometry {
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - r);
  shape.lineTo(hw, -hd - r);
  shape.quadraticCurveTo(hw + r, -hd - r, hw + r, -hd);
  shape.lineTo(hw + r, hd);
  shape.quadraticCurveTo(hw + r, hd + r, hw, hd + r);
  shape.lineTo(-hw, hd + r);
  shape.quadraticCurveTo(-hw - r, hd + r, -hw - r, hd);
  shape.lineTo(-hw - r, -hd);
  shape.quadraticCurveTo(-hw - r, -hd - r, -hw, -hd - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

export function buildJeep(textures: ProceduralTextureSet): JeepRefs {
  const root = new THREE.Group();
  root.name = 'MilitaryJeep';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'JeepBody';
  root.add(bodyGroup);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  // Materials — clear roughness & metalness contrast between matte paint, rubber, chrome, steel, canvas
  const oliveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8d2be,
      map: textures.oliveMap,
      roughnessMap: textures.oliveRoughness,
      bumpMap: textures.oliveBump,
      bumpScale: 0.014,
      roughness: 0.90,
      metalness: 0.08,
    }),
  );

  const oliveDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2c2d17,
      roughness: 0.88,
      metalness: 0.12,
    }),
  );

  const chassisMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262924,
      roughness: 0.65,
      metalness: 0.52,
    }),
  );

  const tireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e2022,
      bumpMap: textures.tireBump,
      bumpScale: 0.04,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );

  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8dce0,
      roughness: 0.22,
      metalness: 0.92,
    }),
  );

  const headlightLensMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: 0xfff0c0,
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.1,
    }),
  );

  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9edf7,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const canvasSeatMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f6741,
      bumpMap: textures.camoBump,
      bumpScale: 0.008,
      roughness: 0.95,
      metalness: 0.02,
    }),
  );

  const dashMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.dashMap,
      roughness: 0.68,
      metalness: 0.2,
    }),
  );

  const tailRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x99261b,
      emissive: 0x55120a,
      emissiveIntensity: 0.3,
      roughness: 0.3,
      metalness: 0.1,
    }),
  );

  const amberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd88c28,
      emissive: 0x7a4208,
      emissiveIntensity: 0.25,
      roughness: 0.35,
      metalness: 0.1,
    }),
  );

  const jerryCanMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x37381d,
      roughness: 0.78,
      metalness: 0.18,
    }),
  );

  const woodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7c5c3a,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const starMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.hoodStarMap,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.72,
      metalness: 0.02,
      emissive: 0xffffff,
      emissiveIntensity: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ) => {
    track(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    parent.add(m);
    return m;
  };

  // Contact shadow under jeep (soft radial grounding)
  const shadowPlaneGeo = track(new THREE.PlaneGeometry(3.2, 4.7));
  shadowPlaneGeo.rotateX(-Math.PI / 2);
  const shadowPlaneMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  const contactShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  contactShadow.position.set(0, 0.016, 0.04);
  contactShadow.renderOrder = 1;
  root.add(contactShadow);

  // ----- CHASSIS & AXLES -----
  // Twin ladder frame rails
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.14, 3.38), chassisMat, -0.44, 0.48, 0.04);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.14, 3.38), chassisMat, 0.44, 0.48, 0.04);
  // Cross members
  addMesh(bodyGroup, new THREE.BoxGeometry(0.98, 0.10, 0.12), chassisMat, 0, 0.47, 1.48);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.98, 0.10, 0.16), chassisMat, 0, 0.46, 0.30);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.98, 0.10, 0.12), chassisMat, 0, 0.47, -1.52);

  // Front & rear axles + differential pumpkins
  const axleGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.62, 12);
  axleGeo.rotateZ(Math.PI / 2);
  addMesh(bodyGroup, axleGeo.clone(), chassisMat, 0, JEEP_METRICS.wheelRadius, JEEP_METRICS.frontAxleZ);
  addMesh(bodyGroup, axleGeo, chassisMat, 0, JEEP_METRICS.wheelRadius, JEEP_METRICS.rearAxleZ);
  addMesh(bodyGroup, new THREE.SphereGeometry(0.13, 12, 10), chassisMat, -0.14, JEEP_METRICS.wheelRadius, JEEP_METRICS.frontAxleZ);
  addMesh(bodyGroup, new THREE.SphereGeometry(0.13, 12, 10), chassisMat, 0.10, JEEP_METRICS.wheelRadius, JEEP_METRICS.rearAxleZ);

  // Front steel bumper + tow shackles
  addMesh(bodyGroup, createBevelBox(1.56, 0.16, 0.14, 0.02, 0.015), chassisMat, 0, 0.56, 1.76);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.14, 0.18), chassisMat, -0.44, 0.56, 1.68);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.18, 0.14, 0.18), chassisMat, 0.44, 0.56, 1.68);
  const shackleGeo = new THREE.TorusGeometry(0.055, 0.018, 8, 14);
  addMesh(bodyGroup, shackleGeo.clone(), chassisMat, -0.50, 0.56, 1.84);
  addMesh(bodyGroup, shackleGeo, chassisMat, 0.50, 0.56, 1.84);

  // Rear bumperettes
  addMesh(bodyGroup, createBevelBox(0.32, 0.18, 0.10, 0.02, 0.012), chassisMat, -0.56, 0.54, -1.72);
  addMesh(bodyGroup, createBevelBox(0.32, 0.18, 0.10, 0.02, 0.012), chassisMat, 0.56, 0.54, -1.72);
  // Exhaust pipe exiting rear-left
  const exhaustGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.42, 10);
  exhaustGeo.rotateX(Math.PI / 2);
  addMesh(bodyGroup, exhaustGeo, chassisMat, 0.62, 0.46, -1.48);

  // ----- MAIN BODY TUB -----
  // Main floor pan
  addMesh(bodyGroup, new THREE.BoxGeometry(1.42, 0.09, 2.26), oliveDarkMat, 0, 0.57, -0.52);
  // Center transmission tunnel
  addMesh(bodyGroup, createBevelBox(0.30, 0.18, 0.90, 0.04, 0.02), oliveDarkMat, 0, 0.66, 0.15);

  // Lower engine bay block behind grille
  addMesh(bodyGroup, new THREE.BoxGeometry(1.06, 0.48, 1.06), oliveMat, 0, 0.80, 1.08);
  // Side engine bay panels
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.48, 1.12), oliveMat, -0.53, 0.80, 1.09);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.08, 0.48, 1.12), oliveMat, 0.53, 0.80, 1.09);

  // FLAT BEVELED HOOD TOP
  const hoodGeo = createBevelBox(1.16, 0.10, 1.16, 0.04, 0.02);
  addMesh(bodyGroup, hoodGeo, oliveMat, 0, JEEP_METRICS.hoodTopY - 0.05, 1.09);
  // Center hood hinge strip accent
  addMesh(bodyGroup, new THREE.BoxGeometry(0.035, 0.018, 1.08), oliveDarkMat, 0, JEEP_METRICS.hoodTopY + 0.004, 1.09);
  // Side hood latches
  for (const sx of [-1, 1]) {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.12, 0.06), chassisMat, sx * 0.58, 0.98, 1.46);
  }

  // *** CRITICAL UNMISTAKABLE HOOD MARKING: LARGE WHITE CIRCLE RING + FIVE-POINTED STAR ***
  const starDecalGeo = track(new THREE.PlaneGeometry(0.96, 0.96));
  // Make sure the star top points forward (+Z) and lies flat on top of hood (+Y normal)
  starDecalGeo.rotateX(-Math.PI / 2);
  const starDecal = new THREE.Mesh(starDecalGeo, starMat);
  starDecal.position.set(0, JEEP_METRICS.hoodTopY + 0.015, 1.11);
  starDecal.rotation.y = Math.PI; // Top star point aimed toward the front grille (+Z)
  starDecal.renderOrder = 2;
  bodyGroup.add(starDecal);

  // Cowl connecting hood to windshield base
  addMesh(bodyGroup, createBevelBox(1.42, 0.50, 0.24, 0.03, 0.015), oliveMat, 0, 0.82, 0.50);

  // ----- ICONIC 7-SLOT VERTICAL FRONT GRILLE & ROUND HEADLIGHTS -----
  const grilleGroup = new THREE.Group();
  grilleGroup.position.set(0, 0.81, 1.65);
  bodyGroup.add(grilleGroup);

  // Dark radiator backing plate
  addMesh(grilleGroup, new THREE.BoxGeometry(1.06, 0.44, 0.05), chassisMat, 0, 0, -0.03);
  // Grille top & bottom rails
  addMesh(grilleGroup, createBevelBox(1.16, 0.10, 0.08, 0.02, 0.01), oliveMat, 0, 0.20, 0.01);
  addMesh(grilleGroup, new THREE.BoxGeometry(1.16, 0.08, 0.08), oliveMat, 0, -0.20, 0.01);
  // Outer cheek panels (housing round headlights)
  addMesh(grilleGroup, new THREE.BoxGeometry(0.24, 0.48, 0.08), oliveMat, -0.46, 0, 0.01);
  addMesh(grilleGroup, new THREE.BoxGeometry(0.24, 0.48, 0.08), oliveMat, 0.46, 0, 0.01);

  // 8 vertical slats creating 7 crisp military slots
  const slotSpan = 0.62;
  for (let i = 0; i <= 7; i++) {
    const x = -slotSpan / 2 + (slotSpan / 7) * i;
    addMesh(grilleGroup, new THREE.BoxGeometry(0.038, 0.36, 0.075), oliveMat, x, 0, 0.015);
  }

  // Round headlights (chrome bezel + glowing glass lens)
  for (const sx of [-1, 1]) {
    const hx = sx * 0.45;
    const hy = 0.05;
    const bezelGeo = new THREE.TorusGeometry(0.11, 0.02, 10, 22);
    addMesh(grilleGroup, bezelGeo, chromeMat, hx, hy, 0.055);
    const lensGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.04, 20);
    lensGeo.rotateX(Math.PI / 2);
    addMesh(grilleGroup, lensGeo, headlightLensMat, hx, hy, 0.04);

    // Small amber blackout marker lights below headlights
    const markerGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12);
    markerGeo.rotateX(Math.PI / 2);
    addMesh(grilleGroup, markerGeo, amberMat, sx * 0.48, -0.14, 0.05);
  }

  // ----- FLARED FENDERS -----
  for (const sx of [-1, 1]) {
    // Front fender flat top + angled rear apron
    addMesh(bodyGroup, createBevelBox(0.32, 0.06, 0.88, 0.02, 0.012), oliveMat, sx * 0.72, 0.94, 1.18);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.32, 0.10, 0.06), oliveMat, sx * 0.72, 0.90, 1.60);
    const frontApron = addMesh(bodyGroup, new THREE.BoxGeometry(0.30, 0.38, 0.06), oliveMat, sx * 0.72, 0.77, 0.66);
    frontApron.rotation.x = 0.45;
    // Lower front side step rail
    addMesh(bodyGroup, new THREE.BoxGeometry(0.24, 0.04, 0.72), chassisMat, sx * 0.74, 0.50, 0.18);

    // Rear wheel-well exterior flare
    addMesh(bodyGroup, new THREE.BoxGeometry(0.14, 0.06, 0.92), oliveMat, sx * 0.79, 0.93, -1.10);
  }

  // ----- OPEN-TOP SIDE PANELS & REAR CARGO BED -----
  for (const sx of [-1, 1]) {
    // Rear upper quarter panel (behind cab entry notch)
    addMesh(bodyGroup, createBevelBox(0.09, 0.50, 1.24, 0.02, 0.012), oliveMat, sx * 0.70, 0.83, -1.04);
    // Low door sill at cab entry (open so driver's legs & body read super clearly!)
    addMesh(bodyGroup, createBevelBox(0.09, 0.18, 0.82, 0.02, 0.012), oliveMat, sx * 0.70, 0.67, -0.02);
    // Front door jamb upright
    addMesh(bodyGroup, createBevelBox(0.09, 0.44, 0.18, 0.02, 0.012), oliveMat, sx * 0.70, 0.80, 0.44);
    // Inner rear wheel-well cargo box
    addMesh(bodyGroup, createBevelBox(0.28, 0.36, 0.94, 0.02, 0.015), oliveDarkMat, sx * 0.52, 0.78, -1.10);
  }

  // Field shovel strapped to right outer side panel (-X) for classic jeep character
  const shovelGroup = new THREE.Group();
  shovelGroup.position.set(-0.76, 0.84, 0.12);
  const handleGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.92, 8);
  handleGeo.rotateX(Math.PI / 2);
  addMesh(shovelGroup, handleGeo, woodMat, 0, 0, -0.05);
  addMesh(shovelGroup, new THREE.BoxGeometry(0.025, 0.16, 0.22), chassisMat, 0, -0.02, 0.44);
  addMesh(shovelGroup, new THREE.BoxGeometry(0.035, 0.06, 0.04), chassisMat, 0, 0, 0.16);
  addMesh(shovelGroup, new THREE.BoxGeometry(0.035, 0.06, 0.04), chassisMat, 0, 0, -0.28);
  bodyGroup.add(shovelGroup);

  // Rear tailgate panel
  addMesh(bodyGroup, createBevelBox(1.48, 0.52, 0.09, 0.02, 0.012), oliveMat, 0, 0.82, -1.64);
  // Subtle ribbed floor rails in rear cargo bed
  for (let i = -3; i <= 3; i++) {
    addMesh(bodyGroup, new THREE.BoxGeometry(0.04, 0.02, 1.12), oliveDarkMat, i * 0.12, JEEP_METRICS.bedFloorY + 0.006, -1.04);
  }

  // Rear tail lights
  for (const sx of [-1, 1]) {
    const tlGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14);
    tlGeo.rotateX(Math.PI / 2);
    addMesh(bodyGroup, tlGeo, tailRedMat, sx * 0.58, 0.84, -1.69);
  }

  // Rear jerry can mounted on rear-left (+X)
  addMesh(bodyGroup, createBevelBox(0.32, 0.40, 0.16, 0.03, 0.015), jerryCanMat, 0.40, 0.85, -1.76);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.09, 0.04, 0.09), chassisMat, 0.34, 1.07, -1.76);

  // Clean army/gunmetal wheel materials (NO white, cream, or silver)
  const treadAltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2e3133,
      roughness: 0.90,
      metalness: 0.05,
    }),
  );
  const rimDishDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x252725,
      roughness: 0.56,
      metalness: 0.58,
    }),
  );
  const rimSpokeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x464827,
      roughness: 0.58,
      metalness: 0.42,
    }),
  );
  const lugDarkSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e2120,
      roughness: 0.44,
      metalness: 0.72,
    }),
  );

  // Precision-aligned military wheel assembly (all parts centered strictly at hub 0,0,0)
  const buildWheelAssembly = (withSteerHub = false) => {
    const wheelGroup = new THREE.Group();
    const halfW = JEEP_METRICS.wheelWidth * 0.5;

    // Main matte black rubber tire drum
    const treadDrumGeo = new THREE.CylinderGeometry(
      JEEP_METRICS.wheelRadius,
      JEEP_METRICS.wheelRadius,
      JEEP_METRICS.wheelWidth,
      32,
    );
    treadDrumGeo.rotateZ(Math.PI / 2);
    addMesh(wheelGroup, treadDrumGeo, tireMat, 0, 0, 0);

    // Sidewall rounded rubber rings flush with tire shoulders
    const sidewallGeo = new THREE.TorusGeometry(JEEP_METRICS.wheelRadius - 0.08, 0.082, 12, 28);
    sidewallGeo.rotateY(Math.PI / 2);
    addMesh(wheelGroup, sidewallGeo.clone(), tireMat, -JEEP_METRICS.wheelWidth * 0.30, 0, 0);
    addMesh(wheelGroup, sidewallGeo, tireMat, JEEP_METRICS.wheelWidth * 0.30, 0, 0);

    // 12 chunky raised rubber tread blocks (alternating dark charcoal shades so spin reads clearly)
    const lugCount = 12;
    const lugGeo = track(new THREE.BoxGeometry(JEEP_METRICS.wheelWidth * 0.94, 0.036, 0.088));
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const treadPivot = new THREE.Group();
      treadPivot.rotation.x = -a;
      const lug = new THREE.Mesh(lugGeo, i % 2 === 0 ? treadAltMat : tireMat);
      lug.position.set(0, JEEP_METRICS.wheelRadius + 0.002, 0);
      lug.castShadow = true;
      treadPivot.add(lug);
      wheelGroup.add(treadPivot);
    }

    // Recessed dark gunmetal inner wheel dish (sits behind the spokes for true 3D depth)
    const dishGeo = new THREE.CylinderGeometry(0.238, 0.238, JEEP_METRICS.wheelWidth - 0.04, 24);
    dishGeo.rotateZ(Math.PI / 2);
    addMesh(wheelGroup, dishGeo, rimDishDarkMat, 0, 0, 0);

    // Outer olive-drab steel rim lip rings on both wheel faces
    const rimLipGeo = track(new THREE.TorusGeometry(0.238, 0.022, 10, 24));
    rimLipGeo.rotateY(Math.PI / 2);
    for (const sx of [-1, 1]) {
      const lip = new THREE.Mesh(rimLipGeo, rimSpokeMat);
      lip.position.set(sx * (halfW - 0.006), 0, 0);
      wheelGroup.add(lip);
    }

    // 5 precision radial olive-drab steel spokes lying flat on both wheel faces
    // Each spoke is mounted inside a hub-centered pivot so spacing & alignment are exact
    const spokeLen = 0.165;
    const spokeGeo = track(new THREE.BoxGeometry(0.024, spokeLen, 0.056));
    const boltGeo = track(new THREE.CylinderGeometry(0.017, 0.017, 0.026, 6));
    boltGeo.rotateZ(Math.PI / 2);

    for (const sx of [-1, 1]) {
      const faceX = sx * (halfW - 0.012);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spokePivot = new THREE.Group();
        spokePivot.rotation.x = -a;

        const spoke = new THREE.Mesh(spokeGeo, rimSpokeMat);
        // Starts at inner hub radius (0.068) and ends cleanly flush inside rim lip (0.233)
        spoke.position.set(faceX, 0.150, 0);
        spokePivot.add(spoke);

        const bolt = new THREE.Mesh(boltGeo, lugDarkSteelMat);
        bolt.position.set(sx * (halfW + 0.008), 0.106, 0);
        spokePivot.add(bolt);

        wheelGroup.add(spokePivot);
      }
    }

    // Center dark gunmetal axle hub cap + olive steel flange collar (centered strictly at 0,0,0)
    const flangeGeo = new THREE.CylinderGeometry(0.092, 0.092, JEEP_METRICS.wheelWidth + 0.010, 18);
    flangeGeo.rotateZ(Math.PI / 2);
    addMesh(wheelGroup, flangeGeo, rimSpokeMat, 0, 0, 0);

    const capGeo = new THREE.CylinderGeometry(0.066, 0.072, JEEP_METRICS.wheelWidth + 0.036, 16);
    capGeo.rotateZ(Math.PI / 2);
    addMesh(wheelGroup, capGeo, withSteerHub ? rimDishDarkMat : oliveDarkMat, 0, 0, 0);

    return wheelGroup;
  };

  // Mount spare tire horizontally oriented facing rear
  const spareWheel = buildWheelAssembly(false);
  spareWheel.rotation.y = Math.PI / 2;
  spareWheel.scale.setScalar(0.84);
  spareWheel.position.set(-0.22, 0.88, -1.80);
  bodyGroup.add(spareWheel);

  // ----- WINDSHIELD FRAME & TRANSPARENT GLASS -----
  const windshieldGroup = new THREE.Group();
  windshieldGroup.position.set(0, 1.07, 0.50);
  windshieldGroup.rotation.x = -0.25; // Iconic slight backward rake
  bodyGroup.add(windshieldGroup);

  // Frame posts & rails
  addMesh(windshieldGroup, new THREE.BoxGeometry(0.065, 0.60, 0.065), oliveMat, -0.68, 0.30, 0);
  addMesh(windshieldGroup, new THREE.BoxGeometry(0.065, 0.60, 0.065), oliveMat, 0.68, 0.30, 0);
  addMesh(windshieldGroup, new THREE.BoxGeometry(1.42, 0.065, 0.065), oliveMat, 0, 0.58, 0);
  addMesh(windshieldGroup, new THREE.BoxGeometry(1.42, 0.08, 0.07), oliveMat, 0, 0.04, 0);
  // Split center divider
  addMesh(windshieldGroup, new THREE.BoxGeometry(0.036, 0.52, 0.055), oliveMat, 0, 0.31, 0);
  // Dual windshield wipers
  for (const wx of [-0.34, 0.34]) {
    const wiper = addMesh(windshieldGroup, new THREE.BoxGeometry(0.018, 0.24, 0.02), chassisMat, wx, 0.43, 0.04);
    wiper.rotation.z = -0.22;
  }
  // Transparent glass panes (renderOrder = 5 so driver behind stays super clear)
  const glassPaneGeo = track(new THREE.PlaneGeometry(0.62, 0.48));
  for (const gx of [-0.34, 0.34]) {
    const pane = new THREE.Mesh(glassPaneGeo, glassMat);
    pane.position.set(gx, 0.31, 0.005);
    pane.renderOrder = 5;
    windshieldGroup.add(pane);
  }

  // ----- DASHBOARD & SHIFTERS -----
  addMesh(bodyGroup, new THREE.BoxGeometry(1.32, 0.26, 0.05), dashMat, 0, 0.94, 0.38);
  // Passenger grab handle
  const grabGeo = new THREE.TorusGeometry(0.11, 0.015, 8, 12, Math.PI);
  const grab = addMesh(bodyGroup, grabGeo, chassisMat, -0.40, 0.93, 0.32);
  grab.rotation.x = Math.PI / 2;

  // Gear shifter levers on center tunnel
  const leverPositions = [
    { x: 0.05, z: 0.24, rx: -0.2 },
    { x: -0.06, z: 0.14, rx: 0.1 },
  ];
  for (const lp of leverPositions) {
    const lGeo = new THREE.CylinderGeometry(0.014, 0.018, 0.38, 8);
    const lever = addMesh(bodyGroup, lGeo, chassisMat, lp.x, 0.86, lp.z);
    lever.rotation.x = lp.rx;
    addMesh(bodyGroup, new THREE.SphereGeometry(0.032, 10, 8), chassisMat, lp.x, 1.04, lp.z + Math.sin(lp.rx) * 0.18);
  }

  // ----- FRONT BUCKET SEATS -----
  for (const sx of [JEEP_METRICS.driverSeatX, -JEEP_METRICS.driverSeatX]) {
    const seatGroup = new THREE.Group();
    seatGroup.position.set(sx, 0, JEEP_METRICS.driverSeatZ);
    // Steel frame legs
    addMesh(seatGroup, new THREE.BoxGeometry(0.46, 0.10, 0.44), oliveDarkMat, 0, 0.62, 0);
    // Seat cushion
    addMesh(seatGroup, createBevelBox(0.46, 0.11, 0.44, 0.04, 0.02), canvasSeatMat, 0, 0.68, 0);
    // Backrest angled slightly back
    const back = addMesh(seatGroup, createBevelBox(0.45, 0.46, 0.10, 0.04, 0.02), canvasSeatMat, 0, 0.96, -0.20);
    back.rotation.x = -0.14;
    // Tubular back support frame
    addMesh(seatGroup, new THREE.BoxGeometry(0.48, 0.04, 0.04), oliveDarkMat, 0, 1.18, -0.24);
    bodyGroup.add(seatGroup);
  }

  // ----- STEERING COLUMN & 3-SPOKE WHEEL (Driver Front-Left +X) -----
  const columnGeo = new THREE.CylinderGeometry(0.026, 0.030, 0.44, 10);
  const col = addMesh(bodyGroup, columnGeo, chassisMat, JEEP_METRICS.driverSeatX, 1.00, 0.28);
  col.rotation.x = -0.84;

  const steeringWheel = new THREE.Group();
  steeringWheel.name = 'SteeringWheel';
  steeringWheel.position.set(JEEP_METRICS.driverSeatX, 1.13, 0.14);
  steeringWheel.rotation.x = -0.69; // Tilted ergonomically toward seated driver
  bodyGroup.add(steeringWheel);

  const rimGeo = new THREE.TorusGeometry(0.18, 0.020, 10, 24);
  addMesh(steeringWheel, rimGeo, chassisMat, 0, 0, 0);
  // Center hub
  const hubGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12);
  hubGeo.rotateX(Math.PI / 2);
  addMesh(steeringWheel, hubGeo, chassisMat, 0, 0, 0);
  // 3 spokes
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const spoke = addMesh(steeringWheel, new THREE.BoxGeometry(0.024, 0.16, 0.02), chassisMat, Math.cos(angle) * 0.08, Math.sin(angle) * 0.08, 0);
    spoke.rotation.z = angle - Math.PI / 2;
  }

  // Exact grip anchors on the steering wheel rim (driver's left = +X, right = -X)
  const leftHandTarget = new THREE.Object3D();
  leftHandTarget.position.set(0.165, 0.07, 0.01);
  steeringWheel.add(leftHandTarget);

  const rightHandTarget = new THREE.Object3D();
  rightHandTarget.position.set(-0.165, 0.07, 0.01);
  steeringWheel.add(rightHandTarget);

  // ----- 4 CHUNKY WHEELS (mounted directly to root so body bobs independently!) -----
  const wheelMeshes: THREE.Object3D[] = [];
  const frontWheelPivots: THREE.Group[] = [];

  const wheelDefs = [
    { x: JEEP_METRICS.trackHalfX, z: JEEP_METRICS.frontAxleZ, front: true },
    { x: -JEEP_METRICS.trackHalfX, z: JEEP_METRICS.frontAxleZ, front: true },
    { x: JEEP_METRICS.trackHalfX, z: JEEP_METRICS.rearAxleZ, front: false },
    { x: -JEEP_METRICS.trackHalfX, z: JEEP_METRICS.rearAxleZ, front: false },
  ];

  for (const def of wheelDefs) {
    const wMesh = buildWheelAssembly(def.front);
    if (def.front) {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(def.x, JEEP_METRICS.wheelRadius, def.z);
      steerPivot.add(wMesh);
      root.add(steerPivot);
      frontWheelPivots.push(steerPivot);
    } else {
      wMesh.position.set(def.x, JEEP_METRICS.wheelRadius, def.z);
      root.add(wMesh);
    }
    wheelMeshes.push(wMesh);
  }

  return {
    root,
    bodyGroup,
    wheelMeshes,
    frontWheelPivots,
    steeringWheel,
    steeringHandTargets: {
      left: leftHandTarget,
      right: rightHandTarget,
    },
    rearLeftTirePos: new THREE.Vector3(JEEP_METRICS.trackHalfX, 0.12, JEEP_METRICS.rearAxleZ - 0.35),
    rearRightTirePos: new THREE.Vector3(-JEEP_METRICS.trackHalfX, 0.12, JEEP_METRICS.rearAxleZ - 0.35),
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
