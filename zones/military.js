// [JOHNNY FIVE] EXACT PORT 2026-12-23: Studio Zone3 Rebuild ZIP geometry
// (layoutData/routesData/worldBuilders/textures transpiled verbatim, scaled
// 0.68) + approved skeleton skins. No recreation simplification.
(() => {
  // src-port/game/layoutData.ts
  var BASE_SCALE = 1.85;
  var s = (v) => v * BASE_SCALE;
  var POPULATION_TARGET = {
    unarmed: 90,
    mp: 25,
    soldier: 25,
    sergeant: 10,
    total: 150
  };
  var PLAYER_SPAWN = [0, 0, s(58)];
  var PERIMETER_POINTS = [
    [s(-107), s(-86)],
    [s(105), s(-86)],
    [s(115), s(-56)],
    [s(115), s(44)],
    [s(98), s(63)],
    [s(62), s(76)],
    [s(14), s(78)],
    [s(-14), s(78)],
    [s(-96), s(82)],
    [s(-116), s(42)],
    [s(-115), s(-14)],
    [s(-107), s(-86)]
  ];
  var ZONES = [
    {
      id: "south-gate",
      label: "South Gate & MP Checkpoint",
      shortLabel: "SOUTH GATE · MP",
      minX: s(-18),
      maxX: s(18),
      minZ: s(50),
      maxZ: s(82),
      labelWorldPos: [0, 12, s(72)],
      priority: 10
    },
    {
      id: "parade-ground",
      label: "Central Parade Ground",
      shortLabel: "PARADE GROUND",
      minX: s(-22),
      maxX: s(18),
      minZ: s(-12),
      maxZ: s(20),
      labelWorldPos: [s(-2), 9, s(4)],
      priority: 9
    },
    {
      id: "hq",
      label: "Zone 3 HQ Command",
      shortLabel: "HQ COMMAND",
      minX: s(-20),
      maxX: s(20),
      minZ: s(-74),
      maxZ: s(-28),
      labelWorldPos: [0, 18, s(-54)],
      priority: 10
    },
    {
      id: "medical",
      label: "Medical Clinic & Aid Bay",
      shortLabel: "MEDICAL",
      minX: s(-41),
      maxX: s(-20),
      minZ: s(8),
      maxZ: s(30),
      labelWorldPos: [s(-30), 12, s(17)],
      priority: 11
    },
    {
      id: "fuel",
      label: "Fuel Depot & Tank Farm",
      shortLabel: "FUEL DEPOT",
      minX: s(-85),
      maxX: s(-36),
      minZ: s(40),
      maxZ: s(70),
      labelWorldPos: [s(-60), 12, s(55)],
      priority: 10
    },
    {
      id: "barracks",
      label: "Barracks 01–05 & SW Tent Camp",
      shortLabel: "BARRACKS & TENTS",
      minX: s(-98),
      maxX: s(-46),
      minZ: s(-14),
      maxZ: s(44),
      labelWorldPos: [s(-74), 12, s(12)],
      priority: 8
    },
    {
      id: "firing-range",
      label: "Firing Range (Combat Locked)",
      shortLabel: "FIRING RANGE",
      minX: s(-90),
      maxX: s(-34),
      minZ: s(-74),
      maxZ: s(-47),
      labelWorldPos: [s(-62), 10, s(-60)],
      priority: 10
    },
    {
      id: "obstacle-course",
      label: "Obstacle & Training Course",
      shortLabel: "OBSTACLE COURSE",
      minX: s(-90),
      maxX: s(-34),
      minZ: s(-47),
      maxZ: s(-20),
      labelWorldPos: [s(-62), 10, s(-34)],
      priority: 10
    },
    {
      id: "comms",
      label: "Comms & Relay Tower",
      shortLabel: "COMMS TOWER",
      minX: s(-35),
      maxX: s(-20),
      minZ: s(-64),
      maxZ: s(-38),
      labelWorldPos: [s(-28), 26, s(-52)],
      priority: 9
    },
    {
      id: "helipad",
      label: "Helipad Landing Zone",
      shortLabel: "HELIPAD",
      minX: s(35),
      maxX: s(90),
      minZ: s(-74),
      maxZ: s(-38),
      labelWorldPos: [s(62), 12, s(-56)],
      priority: 10
    },
    {
      id: "motorpool-office",
      label: "Motorpool Office & Cargo Yard",
      shortLabel: "MOTORPOOL OFFICE",
      minX: s(35),
      maxX: s(90),
      minZ: s(-38),
      maxZ: s(-20),
      labelWorldPos: [s(62), 12, s(-31)],
      priority: 10
    },
    {
      id: "motorpool",
      label: "Motorpool & Light Fleet Yard",
      shortLabel: "MOTORPOOL",
      minX: s(36),
      maxX: s(92),
      minZ: s(-14),
      maxZ: s(44),
      labelWorldPos: [s(63), 12, s(16)],
      priority: 10
    },
    {
      id: "se-storage",
      label: "SE Container Yard",
      shortLabel: "SE CONTAINERS",
      minX: s(18),
      maxX: s(84),
      minZ: s(44),
      maxZ: s(70),
      labelWorldPos: [s(48), 11, s(56)],
      priority: 8
    },
    {
      id: "base-road",
      label: "Base Perimeter & Roads",
      shortLabel: "BASE ROADS",
      minX: s(-114),
      maxX: s(114),
      minZ: s(-85),
      maxZ: s(82),
      labelWorldPos: [0, 5, s(40)],
      priority: 1
    }
  ];
  var BARRACKS_CABINS = [
    { num: "01", x: s(-83), z: s(-8), rotY: -0.18 },
    { num: "02", x: s(-86), z: s(3), rotY: -0.18 },
    { num: "03", x: s(-89), z: s(14), rotY: -0.18 },
    { num: "04", x: s(-61), z: s(-5), rotY: -0.18 },
    { num: "05", x: s(-64), z: s(7), rotY: -0.18 }
  ];
  var FIELD_TENTS = [
    { x: s(-60), z: s(18.5), rotY: -0.22 },
    { x: s(-82), z: s(20), rotY: -0.22 },
    { x: s(-93), z: s(25.5), rotY: -0.28 },
    { x: s(-83), z: s(27), rotY: -0.28 },
    { x: s(-65), z: s(25.5), rotY: -0.28 },
    { x: s(-56), z: s(27), rotY: -0.28 },
    { x: s(-92), z: s(33), rotY: -0.28 },
    { x: s(-82), z: s(34.5), rotY: -0.28 },
    { x: s(-65), z: s(33), rotY: -0.28 },
    { x: s(-56), z: s(34.5), rotY: -0.28 }
  ];
  var WATCH_TOWERS = [
    { x: s(-105), z: s(55), rotY: 0.4 },
    { x: s(-110), z: s(12), rotY: 1.4 },
    { x: s(-110), z: s(-32), rotY: 1.55 },
    { x: s(-102), z: s(-82), rotY: 2.3 },
    { x: s(-34), z: s(-82.5), rotY: 3.1 },
    { x: s(36), z: s(-82.5), rotY: 3.1 },
    { x: s(100), z: s(-82), rotY: -2.3 },
    { x: s(110), z: s(-38), rotY: -1.4 },
    { x: s(110), z: s(12), rotY: -1.55 },
    { x: s(92), z: s(59), rotY: -0.8 }
  ];
  function isPointInsideBase(x, z) {
    const pts = PERIMETER_POINTS;
    let inside = false;
    for (let i = 0, j = pts.length - 1;i < pts.length - 1; j = i++) {
      const xi = pts[i][0], zi = pts[i][1];
      const xj = pts[j][0], zj = pts[j][1];
      const intersect = zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi + 0.000000001) + xi;
      if (intersect)
        inside = !inside;
    }
    return inside;
  }

  // src-port/game/routesData.ts
  var BASE_ROUTES = [
    {
      id: "squad-alpha",
      name: "Squad Alpha · Parade ↔ Barracks ↔ Obstacle",
      category: "squad",
      colorHex: 8702998,
      loop: true,
      waypoints: [
        { x: s(-6), z: s(4), dwellSeconds: 4, dwellPose: "at_ease", faceYaw: 0 },
        { x: s(0), z: s(-24), dwellSeconds: 0.4 },
        { x: s(-22), z: s(-23.5), dwellSeconds: 0.4 },
        { x: s(-43), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-72), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-75.5), z: s(13), dwellSeconds: 3.5, dwellPose: "at_ease" },
        { x: s(-72), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-61), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-61), z: s(-35), dwellSeconds: 4, dwellPose: "at_ease" },
        { x: s(-61), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-43), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-47), z: s(1), dwellSeconds: 0.4 },
        { x: s(-20.6), z: s(1), dwellSeconds: 0.4 }
      ]
    },
    {
      id: "squad-bravo",
      name: "Squad Bravo · South Gate ↔ Parade ↔ Barracks",
      category: "squad",
      colorHex: 6660877,
      loop: true,
      waypoints: [
        { x: s(0), z: s(44), dwellSeconds: 3, dwellPose: "salute", faceYaw: Math.PI },
        { x: s(0), z: s(22), dwellSeconds: 0.4 },
        { x: s(8), z: s(6), dwellSeconds: 3.5, dwellPose: "at_ease", faceYaw: Math.PI },
        { x: s(20), z: s(4), dwellSeconds: 0.4 },
        { x: s(26), z: s(-21), dwellSeconds: 0.4 },
        { x: s(0), z: s(-24), dwellSeconds: 0.4 },
        { x: s(-43), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-46.5), z: s(13), dwellSeconds: 0.4 },
        { x: s(-75.5), z: s(13), dwellSeconds: 3.5, dwellPose: "at_ease" },
        { x: s(-74), z: s(39), dwellSeconds: 0.4 },
        { x: s(-44), z: s(38), dwellSeconds: 0.4 },
        { x: s(-20), z: s(42), dwellSeconds: 0.4 }
      ]
    },
    {
      id: "mp-perimeter-loop",
      name: "MP Ring Patrol · Perimeter Ring Road ↔ HQ",
      category: "checkpoint",
      colorHex: 3718648,
      loop: true,
      waypoints: [
        { x: s(0), z: s(66), dwellSeconds: 2, dwellPose: "salute" },
        { x: s(-40), z: s(74) },
        { x: s(-82), z: s(76.5) },
        { x: s(-100), z: s(40) },
        { x: s(-101), z: s(-45.5), dwellSeconds: 1.5, dwellPose: "at_ease" },
        { x: s(-101), z: s(-76.8) },
        { x: s(-22), z: s(-76.8) },
        { x: s(-22), z: s(-23.5) },
        { x: s(0), z: s(-24), dwellSeconds: 2.5, dwellPose: "salute" },
        { x: s(26), z: s(-21) },
        { x: s(26), z: s(46) },
        { x: s(0), z: s(44) }
      ]
    },
    {
      id: "mp-east-watch",
      name: "MP East Gate & North Perimeter Watch",
      category: "checkpoint",
      colorHex: 959977,
      loop: true,
      waypoints: [
        { x: s(26), z: s(-76.8), dwellSeconds: 2, dwellPose: "salute" },
        { x: s(62), z: s(-76.8) },
        { x: s(97), z: s(-76.8) },
        { x: s(97), z: s(-18), dwellSeconds: 1.8, dwellPose: "at_ease" },
        { x: s(97), z: s(40) },
        { x: s(72), z: s(65) },
        { x: s(26), z: s(68) },
        { x: s(26), z: s(46) },
        { x: s(26), z: s(-21) },
        { x: s(26), z: s(-54), dwellSeconds: 1.5, dwellPose: "salute" }
      ]
    },
    {
      id: "logistics-supply-loop",
      name: "Supply Loop · Fuel ↔ Motorpool ↔ HQ Office",
      category: "motorpool",
      colorHex: 16096779,
      loop: true,
      waypoints: [
        { x: s(-48), z: s(47), dwellSeconds: 3, dwellPose: "idle" },
        { x: s(-44), z: s(38) },
        { x: s(-20), z: s(42) },
        { x: s(26), z: s(46) },
        { x: s(58.5), z: s(45.5), dwellSeconds: 2, dwellPose: "idle" },
        { x: s(58.5), z: s(1.5), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(40), z: s(1.5) },
        { x: s(40), z: s(-19) },
        { x: s(62), z: s(-18.5), dwellSeconds: 3, dwellPose: "idle" },
        { x: s(26), z: s(-21) },
        { x: s(0), z: s(-24) },
        { x: s(0), z: s(-39), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(0), z: s(-24) },
        { x: s(-22), z: s(-23.5) },
        { x: s(-43), z: s(-20) },
        { x: s(-46.5), z: s(13) },
        { x: s(-44), z: s(38) }
      ]
    },
    {
      id: "motorpool-aisle-walk",
      name: "Motorpool Maintenance · Service Lane Loop",
      category: "motorpool",
      colorHex: 14251782,
      loop: true,
      waypoints: [
        { x: s(40), z: s(45.5), dwellSeconds: 2, dwellPose: "idle" },
        { x: s(40), z: s(1.5), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(58.5), z: s(1.5), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(58.5), z: s(36.5), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(97), z: s(36.5) },
        { x: s(97), z: s(-18), dwellSeconds: 2, dwellPose: "idle" },
        { x: s(40), z: s(-19), dwellSeconds: 2, dwellPose: "idle" }
      ]
    },
    {
      id: "base-support-walk",
      name: "Base Transit · South Gate ↔ Medical ↔ Parade ↔ Tents",
      category: "motorpool",
      colorHex: 16498468,
      loop: true,
      waypoints: [
        { x: s(0), z: s(52), dwellSeconds: 2, dwellPose: "idle" },
        { x: s(0), z: s(44) },
        { x: s(0), z: s(20) },
        { x: s(-20.6), z: s(17), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(-20.6), z: s(1) },
        { x: s(-47), z: s(1) },
        { x: s(-46.5), z: s(13) },
        { x: s(-75.5), z: s(13), dwellSeconds: 2.5, dwellPose: "idle" },
        { x: s(-74), z: s(39) },
        { x: s(-44), z: s(38) },
        { x: s(-20), z: s(42) },
        { x: s(0), z: s(44) }
      ]
    },
    {
      id: "range-rotation",
      name: "Range Drill · Barracks → Obstacle → Firing Range Road",
      category: "range",
      colorHex: 16347926,
      loop: true,
      waypoints: [
        { x: s(-72), z: s(-20), dwellSeconds: 2, dwellPose: "at_ease" },
        { x: s(-61), z: s(-20) },
        { x: s(-61), z: s(-35), dwellSeconds: 2.5, dwellPose: "at_ease" },
        { x: s(-61), z: s(-45.5), dwellSeconds: 5.5, dwellPose: "at_ease", faceYaw: Math.PI },
        { x: s(-101), z: s(-45.5) },
        { x: s(-101), z: s(-20) }
      ]
    }
  ];
  var ROUTE_GROUPS = [
    { routeId: "squad-alpha", unarmed: 0, mp: 0, soldier: 6, sergeant: 1, formation: true, startWaypointOffset: 0 },
    { routeId: "squad-bravo", unarmed: 0, mp: 0, soldier: 6, sergeant: 1, formation: true, startWaypointOffset: 0 },
    { routeId: "range-rotation", unarmed: 0, mp: 0, soldier: 6, sergeant: 1, formation: true, startWaypointOffset: 1 },
    { routeId: "mp-perimeter-loop", unarmed: 0, mp: 6, sergeant: 0, soldier: 0, formation: false, startWaypointOffset: 0 },
    { routeId: "mp-east-watch", unarmed: 0, mp: 4, sergeant: 0, soldier: 0, formation: false, startWaypointOffset: 1 },
    { routeId: "logistics-supply-loop", unarmed: 20, mp: 0, soldier: 0, sergeant: 1, formation: false, startWaypointOffset: 0 },
    { routeId: "motorpool-aisle-walk", unarmed: 18, mp: 0, soldier: 0, sergeant: 1, formation: false, startWaypointOffset: 1 },
    { routeId: "base-support-walk", unarmed: 28, mp: 0, soldier: 0, sergeant: 1, formation: false, startWaypointOffset: 0 }
  ];

  // src-port/game/worldBuilders.ts
  var THREE = globalThis.THREE;
  function buildMilitaryBaseWorld(textures, isSoftwareGl) {
    const root = new THREE.Group;
    const routeDebugGroup = new THREE.Group;
    routeDebugGroup.visible = false;
    root.add(routeDebugGroup);
    const colliders = [];
    const beacons = [];
    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };
    const addCollider = (id, cx, cz, halfW, halfD, rotY = 0) => {
      colliders.push({ id, cx, cz, halfW, halfD, rotY });
    };
    const matConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 9999240, roughness: 0.88, metalness: 0.04, flatShading: true }));
    const matDarkConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 6053990, roughness: 0.9, metalness: 0.06, flatShading: true }));
    const matAsphalt = trackMat(new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.92, metalness: 0.04, flatShading: true }));
    const matCurb = trackMat(new THREE.MeshStandardMaterial({ color: 12762288, roughness: 0.82, metalness: 0.04, flatShading: true }));
    const matWallLight = trackMat(new THREE.MeshStandardMaterial({ color: 14868436, roughness: 0.82, metalness: 0.04, flatShading: true }));
    const matBrick = trackMat(new THREE.MeshStandardMaterial({ color: 9853252, roughness: 0.86, metalness: 0.04, flatShading: true }));
    const matTrimRed = trackMat(new THREE.MeshStandardMaterial({ color: 11875372, roughness: 0.65, metalness: 0.08, flatShading: true }));
    const matWindowLit = trackMat(new THREE.MeshStandardMaterial({
      color: 16766346,
      emissive: 16754491,
      emissiveIntensity: 0.5,
      roughness: 0.35,
      metalness: 0.1,
      flatShading: true
    }));
    const matGlassDark = trackMat(new THREE.MeshStandardMaterial({ color: 2240572, roughness: 0.28, metalness: 0.35, flatShading: true }));
    const matSteel = trackMat(new THREE.MeshStandardMaterial({ color: 5002334, roughness: 0.5, metalness: 0.65, flatShading: true }));
    const matSilver = trackMat(new THREE.MeshStandardMaterial({ color: 13028562, roughness: 0.38, metalness: 0.62, flatShading: true }));
    const matOlive = trackMat(new THREE.MeshStandardMaterial({ color: 5530681, roughness: 0.78, metalness: 0.08, flatShading: true }));
    const matOliveDark = trackMat(new THREE.MeshStandardMaterial({ color: 3884840, roughness: 0.82, metalness: 0.06, flatShading: true }));
    const matWood = trackMat(new THREE.MeshStandardMaterial({ color: 8871225, roughness: 0.86, metalness: 0.02, flatShading: true }));
    const matCrate = trackMat(new THREE.MeshStandardMaterial({ color: 11042120, roughness: 0.84, metalness: 0.04, flatShading: true }));
    const matSandbag = trackMat(new THREE.MeshStandardMaterial({ color: 11901808, roughness: 0.94, metalness: 0.02, flatShading: true }));
    const matYellow = trackMat(new THREE.MeshStandardMaterial({ color: 15115545, roughness: 0.52, metalness: 0.18, flatShading: true }));
    const matOrange = trackMat(new THREE.MeshStandardMaterial({ color: 16347926, roughness: 0.58, metalness: 0.06, flatShading: true }));
    const matRed = trackMat(new THREE.MeshStandardMaterial({ color: 13580334, roughness: 0.56, metalness: 0.12, flatShading: true }));
    const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: 15790836, roughness: 0.5, metalness: 0.08, flatShading: true }));
    const matTire = trackMat(new THREE.MeshStandardMaterial({ color: 1974564, roughness: 0.92, metalness: 0.05, flatShading: true }));
    const matSand = trackMat(new THREE.MeshStandardMaterial({ map: textures.sand, roughness: 0.95, metalness: 0.02, flatShading: true }));
    const matDirtWorn = trackMat(new THREE.MeshStandardMaterial({ color: 8415819, roughness: 0.96, metalness: 0.02, flatShading: true }));
    const matGravel = trackMat(new THREE.MeshStandardMaterial({ map: textures.gravel, roughness: 0.94, metalness: 0.04, flatShading: true }));
    const matExteriorGrass = trackMat(new THREE.MeshStandardMaterial({
      map: textures.grass,
      color: 12045438,
      roughness: 0.94,
      metalness: 0.02,
      flatShading: true
    }));
    const matBush = trackMat(new THREE.MeshStandardMaterial({ color: 3891497, roughness: 0.9, metalness: 0.02, flatShading: true }));
    const matBaseEarth = trackMat(new THREE.MeshStandardMaterial({ color: 7759439, roughness: 0.96, metalness: 0.02, flatShading: true }));
    const matPlinthSide = trackMat(new THREE.MeshStandardMaterial({ color: 4867905, roughness: 0.92, metalness: 0.05, flatShading: true }));
    const matFenceMesh = trackMat(new THREE.MeshStandardMaterial({
      color: 10923701,
      roughness: 0.52,
      metalness: 0.65,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      flatShading: true
    }));
    const makeBox = (w, h, d, mat, cast = true, receive = true) => {
      const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
      m.castShadow = cast;
      m.receiveShadow = receive;
      return m;
    };
    const addSandbagWall = (parent, wx, wz, count, rotY = 0, twoHigh = true) => {
      const g = new THREE.Group;
      g.position.set(wx, 0, wz);
      g.rotation.y = rotY;
      for (let i = 0;i < count; i++) {
        const bx = (i - (count - 1) / 2) * 1.35;
        const b1 = makeBox(1.3, 0.55, 0.95, matSandbag);
        b1.position.set(bx, 0.28, 0);
        g.add(b1);
        if (twoHigh && i < count - 1) {
          const b2 = makeBox(1.25, 0.52, 0.88, matSandbag);
          b2.position.set(bx + 0.65, 0.8, 0);
          g.add(b2);
        }
      }
      parent.add(g);
    };
    const addPropCluster = (cx, cz, seedIdx, withCollider = true) => {
      const g = new THREE.Group;
      g.position.set(cx, 0, cz);
      const c1 = makeBox(1.8, 1.5, 1.8, matCrate);
      c1.position.set(-0.9, 0.75, 0);
      const c2 = makeBox(1.4, 1.2, 1.4, matWood);
      c2.position.set(0.95, 0.6, 0.2);
      c2.rotation.y = 0.25;
      g.add(c1, c2);
      if (seedIdx % 2 === 0) {
        const cTop = makeBox(1.2, 1, 1.2, matCrate);
        cTop.position.set(-0.9, 2, 0);
        g.add(cTop);
      }
      const dGeo = trackGeo(new THREE.CylinderGeometry(0.52, 0.52, 1.4, 7));
      const d1 = new THREE.Mesh(dGeo, seedIdx % 3 === 0 ? matRed : matOliveDark);
      d1.position.set(0.2, 0.7, -1.25);
      d1.castShadow = true;
      d1.receiveShadow = true;
      g.add(d1);
      root.add(g);
      if (withCollider) {
        addCollider(`prop-${cx}-${cz}`, cx, cz, 2.1, 2, 0);
      }
    };
    const FRINGE_POINTS = [
      [s(-124), s(-101)],
      [s(122), s(-101)],
      [s(133), s(-64)],
      [s(133), s(52)],
      [s(109), s(74)],
      [s(28), s(98)],
      [s(-28), s(98)],
      [s(-106), s(90)],
      [s(-133), s(48)],
      [s(-133), s(-20)],
      [s(-124), s(-101)]
    ];
    const isPointInsideFringe = (x, z) => {
      let inside = false;
      for (let i = 0, j = FRINGE_POINTS.length - 2;i < FRINGE_POINTS.length - 1; j = i++) {
        const [xi, zi] = FRINGE_POINTS[i];
        const [xj, zj] = FRINGE_POINTS[j];
        const intersect = zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi + 0.000000001) + xi;
        if (intersect)
          inside = !inside;
      }
      return inside;
    };
    {
      const fringeShape = new THREE.Shape;
      for (let i = 0;i < FRINGE_POINTS.length - 1; i++) {
        const [px, pz] = FRINGE_POINTS[i];
        if (i === 0)
          fringeShape.moveTo(px, -pz);
        else
          fringeShape.lineTo(px, -pz);
      }
      fringeShape.closePath();
      const fringeGeo = trackGeo(new THREE.ExtrudeGeometry(fringeShape, { depth: 5, bevelEnabled: false }));
      fringeGeo.rotateX(-Math.PI / 2);
      fringeGeo.translate(0, -5.05, 0);
      const grassApron = new THREE.Mesh(fringeGeo, [matExteriorGrass, matPlinthSide]);
      grassApron.receiveShadow = true;
      root.add(grassApron);
      const baseShape = new THREE.Shape;
      for (let i = 0;i < PERIMETER_POINTS.length - 1; i++) {
        const [px, pz] = PERIMETER_POINTS[i];
        if (i === 0)
          baseShape.moveTo(px, -pz);
        else
          baseShape.lineTo(px, -pz);
      }
      baseShape.closePath();
      const plinthGeo = trackGeo(new THREE.ExtrudeGeometry(baseShape, { depth: 4.5, bevelEnabled: false }));
      plinthGeo.rotateX(-Math.PI / 2);
      plinthGeo.translate(0, -4.5, 0);
      const plinth = new THREE.Mesh(plinthGeo, [matBaseEarth, matPlinthSide]);
      plinth.receiveShadow = true;
      root.add(plinth);
    }
    const interiorPads = [
      [s(-66), s(-51), s(72), s(60), 0, matGravel, 0.014],
      [s(-4), s(-54), s(72), s(54), 0, matGravel, 0.014],
      [s(68), s(-50), s(76), s(60), 0, matGravel, 0.014],
      [s(-78), s(14), s(64), s(62), -0.18, matDirtWorn, 0.016],
      [s(-60), s(54), s(56), s(36), -0.25, matGravel, 0.016],
      [s(0), s(8), s(62), s(64), 0, matGravel, 0.014],
      [s(-18), s(62), s(32), s(28), 0, matDarkConcrete, 0.016],
      [s(18), s(62), s(32), s(28), 0, matDarkConcrete, 0.016],
      [s(70), s(14), s(76), s(66), 0, matGravel, 0.014],
      [s(54), s(54), s(66), s(26), -0.22, matGravel, 0.015]
    ];
    for (const [dx, dz, w, d, rot, padMat, py] of interiorPads) {
      const patch = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, d)), padMat);
      patch.rotation.x = -Math.PI / 2;
      patch.rotation.z = rot;
      patch.position.set(dx, py, dz);
      patch.receiveShadow = true;
      root.add(patch);
    }
    const addRoadSegment = (x1, z1, x2, z2, width, dashed = true, y = 0.03, trimStart = 0, trimEnd = 0, gravelShoulder = false) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.5)
        return;
      const angle = Math.atan2(dx, dz);
      const g = new THREE.Group;
      g.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
      g.rotation.y = angle;
      if (gravelShoulder) {
        const shoulder = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width + 3.4, len + 1.2)), matGravel);
        shoulder.rotation.x = -Math.PI / 2;
        shoulder.position.y = -0.008;
        shoulder.receiveShadow = true;
        g.add(shoulder);
      }
      const road = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, len + width * 0.22)), matAsphalt);
      road.rotation.x = -Math.PI / 2;
      road.receiveShadow = true;
      g.add(road);
      const curbLen = Math.max(0.5, len - trimStart - trimEnd);
      const curbOffsetZ = (trimStart - trimEnd) * 0.5;
      if (curbLen > 1.2) {
        const curbL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.22, curbLen)), matCurb);
        curbL.position.set(-width / 2 - 0.35, 0.11, curbOffsetZ);
        curbL.castShadow = true;
        curbL.receiveShadow = true;
        g.add(curbL);
        const curbR = curbL.clone();
        curbR.position.x = width / 2 + 0.35;
        g.add(curbR);
      }
      if (dashed && curbLen > 7) {
        const dashCount = Math.floor(curbLen / 6.2);
        const dashGeo = trackGeo(new THREE.PlaneGeometry(0.42, 2.8));
        const startZ = curbOffsetZ - curbLen / 2 + 3;
        for (let i = 0;i < dashCount; i++) {
          const dash = new THREE.Mesh(dashGeo, matWhite);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(0, 0.016, startZ + i * 6.2);
          g.add(dash);
        }
      }
      root.add(g);
    };
    const addJunctionDisc = (cx, cz, radius, y = 0.033) => {
      const disc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(radius, 18)), matAsphalt);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(cx, y, cz);
      disc.receiveShadow = true;
      root.add(disc);
    };
    const addCrosswalk = (cx, cz, rotY, width) => {
      const cw = new THREE.Group;
      cw.position.set(cx, 0.049, cz);
      cw.rotation.y = rotY;
      for (let sOff = -width / 2 + 1;sOff <= width / 2 - 1; sOff += 1.7) {
        const bar = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.85, 3.5)), matWhite);
        bar.rotation.x = -Math.PI / 2;
        bar.position.x = sOff;
        cw.add(bar);
      }
      root.add(cw);
    };
    const addStopLine = (cx, cz, rotY, width) => {
      const bar = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, 0.72)), matWhite);
      bar.rotation.x = -Math.PI / 2;
      bar.rotation.z = rotY;
      bar.position.set(cx, 0.05, cz);
      root.add(bar);
    };
    const addRoadArrow = (cx, cz, rotY) => {
      const g = new THREE.Group;
      g.position.set(cx, 0.05, cz);
      g.rotation.y = rotY;
      const shaft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.55, 2.4)), matWhite);
      shaft.rotation.x = -Math.PI / 2;
      shaft.position.z = 0.5;
      const head = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.95, 1.4, 3)), matWhite);
      head.rotation.x = -Math.PI / 2;
      head.scale.z = 0.02;
      head.position.z = -1.1;
      g.add(shaft, head);
      root.add(g);
    };
    const addPolylineRoad = (pts, width, dashed = true, y = 0.032, gravelShoulder = false) => {
      for (let i = 0;i < pts.length - 1; i++) {
        const [x1, z1] = pts[i];
        const [x2, z2] = pts[i + 1];
        addRoadSegment(x1, z1, x2, z2, width, dashed, y, i === 0 ? width * 0.45 : width * 0.42, i === pts.length - 2 ? width * 0.45 : width * 0.42, gravelShoulder);
        if (i < pts.length - 2) {
          addJunctionDisc(x2, z2, width * 0.52, y + 0.001);
        }
      }
    };
    addRoadSegment(0, s(96), 0, s(44), 17, true, 0.03, 0, 8.5);
    addRoadSegment(0, s(44), 0, s(18), 11.2, false, 0.034, 7.5, 0.5);
    addRoadSegment(0, s(-24), 0, s(-40.5), 9.6, false, 0.034, 6.5, 0.5);
    addJunctionDisc(0, s(44), 9.5, 0.035);
    addJunctionDisc(0, s(-24), 8, 0.035);
    addCrosswalk(0, s(50), 0, 14.5);
    addCrosswalk(0, s(38.5), 0, 10);
    addCrosswalk(0, s(-29), 0, 8.8);
    addStopLine(0, s(66), 0, 14.5);
    addStopLine(0, s(52.5), 0, 14.5);
    addRoadArrow(s(-2.4), s(82), 0);
    addRoadArrow(s(2.4), s(82), Math.PI);
    addRoadArrow(s(-2.4), s(58), 0);
    addRoadArrow(s(2.4), s(58), Math.PI);
    const westCurvePts = [
      [0, s(44)],
      [s(-20), s(42)],
      [s(-44), s(38)],
      [s(-46), s(22)],
      [s(-47), s(5)],
      [s(-43), s(-12)],
      [s(-43), s(-20)],
      [s(-22), s(-23.5)],
      [0, s(-24)],
      [s(26), s(-21)]
    ];
    addPolylineRoad(westCurvePts, 13.8, true, 0.032);
    addCrosswalk(s(-12), s(43), 1.45, 12.6);
    addCrosswalk(s(-14), s(-24), Math.PI / 2, 12.6);
    addCrosswalk(s(-46.5), s(10), 0.1, 12.6);
    addRoadSegment(s(-22), s(-23.5), s(-22), s(-45.5), 8.2, true, 0.033, 6.8, 4.4);
    addRoadSegment(s(-22), s(-45.5), s(-22), s(-76.8), 8.2, true, 0.033, 4.4, 4.8);
    addJunctionDisc(s(-22), s(-23.5), 7.2, 0.034);
    addJunctionDisc(s(-22), s(-45.5), 5, 0.034);
    addRoadSegment(s(26), s(68), s(26), s(46), 14.5, true, 0.033, 5.2, 7.5);
    addRoadSegment(s(26), s(46), s(26), s(-21), 15.2, true, 0.034, 7.5, 7.2);
    addRoadSegment(s(26), s(-21), s(26), s(-54), 14, true, 0.034, 7.2, 5);
    addRoadSegment(s(26), s(-54), s(26), s(-76.8), 14, true, 0.034, 5, 5);
    addRoadSegment(0, s(44), s(26), s(46), 14.2, true, 0.033, 8.2, 7.2);
    addJunctionDisc(s(26), s(46), 8.2, 0.035);
    addJunctionDisc(s(26), s(-21), 8.2, 0.035);
    addJunctionDisc(s(26), s(-54), 7.4, 0.035);
    addCrosswalk(s(26), s(-14), 0, 13.6);
    addCrosswalk(s(26), s(39), 0, 13.6);
    addStopLine(s(26), s(-30), 0, 13.6);
    addRoadArrow(s(24.5), s(14), 0);
    addRoadArrow(s(27.5), s(14), Math.PI);
    addRoadSegment(s(26), s(46), s(58.5), s(45.5), 13.6, true, 0.032, 7.4, 4);
    addRoadSegment(s(58.5), s(45.5), s(82), s(43), 13.6, true, 0.032, 4, 6.2);
    addRoadSegment(s(82), s(43), s(97), s(40), 11.5, true, 0.032, 6.2, 5.2);
    addRoadSegment(s(26), s(-21), s(40), s(-19), 13.6, true, 0.032, 7.4, 3.8);
    addRoadSegment(s(40), s(-19), s(97), s(-18), 13.6, true, 0.032, 3.8, 5.2);
    addJunctionDisc(s(82), s(43), 7.2, 0.034);
    addJunctionDisc(s(40), s(-19), 7.2, 0.034);
    addJunctionDisc(s(58.5), s(45.5), 7.2, 0.034);
    addRoadSegment(s(-101), s(-76.8), s(-22), s(-76.8), 9, true, 0.031, 4.8, 4.4);
    addRoadSegment(s(-22), s(-76.8), s(26), s(-76.8), 9, true, 0.031, 4.4, 7.2);
    addRoadSegment(s(26), s(-76.8), s(62), s(-76.8), 9, true, 0.031, 7.2, 4.4);
    addRoadSegment(s(62), s(-76.8), s(97), s(-76.8), 9, true, 0.031, 4.4, 4.8);
    addJunctionDisc(s(-22), s(-76.8), 5, 0.034);
    addJunctionDisc(s(26), s(-76.8), 7.6, 0.035);
    addJunctionDisc(s(62), s(-76.8), 5, 0.034);
    const westPerimeterPts = [
      [s(-101), s(-76.8)],
      [s(-101), s(-45.5)],
      [s(-101), s(-20)],
      [s(-101), s(12)],
      [s(-100), s(40)],
      [s(-96), s(60)],
      [s(-82), s(76.5)],
      [s(-40), s(74)],
      [s(-16), s(70)],
      [0, s(66)]
    ];
    addPolylineRoad(westPerimeterPts, 9.2, true, 0.031);
    addJunctionDisc(s(-101), s(-76.8), 5.2, 0.034);
    addJunctionDisc(s(-101), s(-45.5), 5.2, 0.034);
    addJunctionDisc(s(-101), s(-20), 5.2, 0.034);
    addJunctionDisc(s(-101), s(12), 5.2, 0.034);
    addJunctionDisc(s(-100), s(40), 5.4, 0.034);
    const eastPerimeterPts = [
      [s(97), s(-76.8)],
      [s(97), s(-18)],
      [s(97), s(36.5)],
      [s(97), s(40)],
      [s(84), s(52)],
      [s(72), s(65)],
      [s(48), s(70)],
      [s(26), s(68)],
      [0, s(66)]
    ];
    addPolylineRoad(eastPerimeterPts, 9.4, true, 0.031);
    addJunctionDisc(s(97), s(-76.8), 5.2, 0.034);
    addJunctionDisc(s(97), s(-18), 7, 0.034);
    addJunctionDisc(s(97), s(40), 6.2, 0.034);
    addJunctionDisc(s(26), s(68), 7.6, 0.034);
    addJunctionDisc(0, s(66), 9.4, 0.035);
    addCrosswalk(s(-12), s(68.2), 1.35, 8.2);
    addCrosswalk(s(12), s(66.8), 1.5, 8.2);
    addRoadSegment(s(-72), s(-20), s(-75.5), s(13), 8.2, true, 0.032, 4.5, 4.5);
    addRoadSegment(s(-75.5), s(13), s(-74), s(39), 8.2, true, 0.032, 4.5, 4.8);
    addJunctionDisc(s(-75.5), s(13), 4.8, 0.034);
    addRoadSegment(s(-61), s(-20), s(-61), s(-45.5), 7.8, false, 0.033, 4.6, 4.5, true);
    addJunctionDisc(s(-61), s(-20), 4.8, 0.034);
    addJunctionDisc(s(-61), s(-45.5), 4.8, 0.034);
    addRoadSegment(s(-101), s(-45.5), s(-61), s(-45.5), 7.8, false, 0.032, 5, 4.2, true);
    addRoadSegment(s(-61), s(-45.5), s(-22), s(-45.5), 7.8, false, 0.032, 4.2, 4.4, true);
    addCrosswalk(s(-61), s(-24), 0, 7.2);
    addStopLine(s(-61), s(-40.5), 0, 7.2);
    addRoadSegment(s(-101), s(-20), s(-72), s(-20), 8.6, true, 0.032, 5, 4.5);
    addRoadSegment(s(-72), s(-20), s(-61), s(-20), 8.6, true, 0.032, 4.5, 4.5);
    addRoadSegment(s(-61), s(-20), s(-43), s(-20), 8.6, true, 0.032, 4.5, 7);
    addJunctionDisc(s(-72), s(-20), 4.8, 0.034);
    addJunctionDisc(s(-43), s(-20), 7.2, 0.034);
    addRoadSegment(s(-101), s(12), s(-75.5), s(13), 7.8, true, 0.032, 5, 4.4);
    addRoadSegment(s(-75.5), s(13), s(-46.5), s(13), 7.8, true, 0.032, 4.4, 7);
    addRoadSegment(s(-47), s(1), s(-20.5), s(1), 8.4, false, 0.033, 7, 0.5);
    addRoadSegment(s(-46.5), s(17), s(-37.5), s(17), 7.6, false, 0.033, 6.8, 0.4);
    addRoadSegment(s(-20.6), s(17), s(-20.6), s(1), 7.4, false, 0.033, 0.5, 4.4);
    addJunctionDisc(s(-20.6), s(1), 4.6, 0.034);
    addCrosswalk(s(-23), s(1), Math.PI / 2, 7.8);
    addRoadSegment(s(17), s(4), s(26), s(4), 8.6, false, 0.033, 0.5, 7.5);
    addCrosswalk(s(20), s(4), Math.PI / 2, 8);
    addRoadSegment(s(-100), s(40), s(-74), s(39), 9, true, 0.032, 5, 4.6);
    addRoadSegment(s(-74), s(39), s(-44), s(38), 9, true, 0.032, 4.6, 7);
    addJunctionDisc(s(-74), s(39), 5, 0.034);
    addJunctionDisc(s(-44), s(38), 7.4, 0.034);
    addRoadSegment(s(-45), s(38), s(-48), s(48.5), 8, false, 0.033, 6.6, 0.4, true);
    addStopLine(s(-46.5), s(44), -0.25, 7.4);
    addRoadSegment(s(18), s(-54), s(26), s(-54), 9.2, true, 0.033, 0.4, 7);
    addRoadSegment(s(26), s(-54), s(39.5), s(-54), 9.2, true, 0.033, 7, 0.4);
    addRoadSegment(s(62), s(-76.8), s(62), s(-69.5), 8.2, false, 0.033, 4.6, 0.4);
    addCrosswalk(s(36.5), s(-54), Math.PI / 2, 8.6);
    addRoadSegment(s(40), s(-19), s(40), s(45.5), 6.8, false, 0.033, 6.8, 6.8);
    addRoadSegment(s(40), s(1.5), s(58.5), s(1.5), 6.6, false, 0.033, 3.6, 3.6);
    addRoadSegment(s(58.5), s(1.5), s(58.5), s(45.5), 6.8, false, 0.033, 3.6, 6.8);
    addRoadSegment(s(58.5), s(36.5), s(97), s(36.5), 6.8, false, 0.033, 3.6, 5);
    addJunctionDisc(s(40), s(1.5), 3.8, 0.034);
    addJunctionDisc(s(58.5), s(1.5), 3.8, 0.034);
    addJunctionDisc(s(58.5), s(36.5), 3.8, 0.034);
    addJunctionDisc(s(97), s(36.5), 5.2, 0.034);
    addRoadArrow(s(40), s(12), 0);
    addRoadArrow(s(58.5), s(20), Math.PI);
    {
      const pgGroup = new THREE.Group;
      pgGroup.position.set(s(-2), 0.05, s(4));
      const pgW = s(38);
      const pgD = s(28);
      const padMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.paradeGround, roughness: 0.86, metalness: 0.04, flatShading: true }));
      const pad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(pgW, pgD)), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.receiveShadow = true;
      pgGroup.add(pad);
      const borderN = makeBox(pgW + 1.2, 0.36, 1, matCurb, true, true);
      borderN.position.set(0, 0.18, -pgD / 2 - 0.35);
      const borderS = borderN.clone();
      borderS.position.z = pgD / 2 + 0.35;
      const borderW = makeBox(1, 0.36, pgD + 1.6, matCurb, true, true);
      borderW.position.set(-pgW / 2 - 0.35, 0.18, 0);
      const borderE = borderW.clone();
      borderE.position.x = pgW / 2 + 0.35;
      pgGroup.add(borderN, borderS, borderW, borderE);
      const flagMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.greenFlag, roughness: 0.72, side: THREE.DoubleSide, flatShading: true }));
      for (const fx of [s(-9), s(9)]) {
        const plinth = makeBox(1.6, 0.7, 1.6, matConcrete);
        plinth.position.set(fx, 0.35, pgD / 2 + 2.2);
        const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 13, 6)), matSilver);
        pole.position.set(fx, 6.8, pgD / 2 + 2.2);
        pole.castShadow = true;
        const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 2.3)), flagMat);
        flag.position.set(fx + 1.9, 11.8, pgD / 2 + 2.2);
        pgGroup.add(plinth, pole, flag);
      }
      for (const [bx, bz, rot] of [
        [s(-12), -pgD / 2 - 2.2, 0],
        [s(8), -pgD / 2 - 2.2, 0],
        [s(-13), pgD / 2 + 2.2, Math.PI],
        [s(13), pgD / 2 + 2.2, Math.PI],
        [-pgW / 2 - 2.2, 0, Math.PI / 2],
        [pgW / 2 + 2.2, 0, -Math.PI / 2]
      ]) {
        const bench = new THREE.Group;
        bench.position.set(bx, 0, bz);
        bench.rotation.y = rot;
        const seat = makeBox(3.6, 0.24, 1, matWood);
        seat.position.y = 0.6;
        const back = makeBox(3.6, 0.6, 0.2, matWood);
        back.position.set(0, 0.98, -0.38);
        const legL = makeBox(0.24, 0.6, 0.85, matSteel);
        legL.position.set(-1.45, 0.3, 0);
        const legR = legL.clone();
        legR.position.x = 1.45;
        bench.add(seat, back, legL, legR);
        pgGroup.add(bench);
      }
      for (const [hx, hz, hw, hd] of [
        [-pgW / 2 + 5, -pgD / 2 - 2.2, 9, 1.6],
        [pgW / 2 - 5, -pgD / 2 - 2.2, 9, 1.6],
        [-pgW / 2 + 5, pgD / 2 + 2.2, 9, 1.6],
        [pgW / 2 - 5, pgD / 2 + 2.2, 9, 1.6]
      ]) {
        const curbBlock = makeBox(hw, 1.05, hd, matDarkConcrete);
        curbBlock.position.set(hx, 0.52, hz);
        pgGroup.add(curbBlock);
      }
      root.add(pgGroup);
    }
    {
      const hq = new THREE.Group;
      hq.position.set(0, 0, s(-54));
      const plaza = makeBox(s(40), 0.24, s(30), matConcrete, false, true);
      plaza.position.y = 0.12;
      hq.add(plaza);
      const floor1 = makeBox(44, 6.4, 24, matWallLight);
      floor1.position.set(0, 3.2, 0);
      for (const px of [-21.5, 21.5]) {
        for (const pz of [-11.5, 11.5]) {
          const pilaster = makeBox(2.2, 6.8, 2.2, matDarkConcrete);
          pilaster.position.set(px, 3.4, pz);
          hq.add(pilaster);
        }
      }
      const midBand = makeBox(45.2, 1.25, 25.2, matTrimRed);
      midBand.position.set(0, 6.7, 0);
      const floor2 = makeBox(32, 5.2, 17.5, matWallLight);
      floor2.position.set(0, 9.7, -0.8);
      const parapet = makeBox(33.4, 1.1, 18.8, matDarkConcrete);
      parapet.position.set(0, 12.6, -0.8);
      const steps = makeBox(14, 0.9, 5, matCurb);
      steps.position.set(0, 0.45, 13.8);
      const portico = makeBox(11.2, 5.6, 4, matTrimRed);
      portico.position.set(0, 3.3, 12.8);
      const awning = makeBox(12.2, 0.65, 4.8, matDarkConcrete);
      awning.position.set(0, 6.1, 13.2);
      const door = makeBox(4.8, 3.8, 0.45, matGlassDark);
      door.position.set(0, 2.4, 14.8);
      hq.add(floor1, midBand, floor2, parapet, steps, portico, awning, door);
      for (const wx of [-15.2, -9.4, 9.4, 15.2]) {
        const frame = makeBox(4.2, 2.6, 0.5, matDarkConcrete);
        frame.position.set(wx, 3.6, 12);
        const win1 = makeBox(3.5, 2, 0.6, matWindowLit, false, false);
        win1.position.set(wx, 3.6, 12.05);
        hq.add(frame, win1);
      }
      for (const wx of [-9.6, 0, 9.6]) {
        const frame2 = makeBox(6.4, 2.5, 0.5, matDarkConcrete);
        frame2.position.set(wx, 9.7, 8);
        const win2 = makeBox(5.6, 1.9, 0.6, matWindowLit, false, false);
        win2.position.set(wx, 9.7, 8.05);
        hq.add(frame2, win2);
      }
      for (const acx of [-10, -5.2]) {
        const hvac = makeBox(4.2, 1.8, 3.4, matSteel);
        hvac.position.set(acx, 13.8, -1.5);
        const fan = makeBox(2.2, 0.45, 2.2, matDarkConcrete);
        fan.position.set(acx, 14.85, -1.5);
        hq.add(hvac, fan);
      }
      const dishBase = makeBox(1.4, 2.2, 1.4, matSilver);
      dishBase.position.set(8, 14, -2);
      const dishBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.9, 0.6, 1.2, 8)), matWhite);
      dishBowl.position.set(8, 15.6, -2);
      dishBowl.rotation.x = 0.7;
      dishBowl.castShadow = true;
      hq.add(dishBase, dishBowl);
      const hqPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 11.5, 6)), matSilver);
      hqPole.position.set(12.2, 18, 3.2);
      hqPole.castShadow = true;
      const hqFlagMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.biohazardFlag, roughness: 0.72, side: THREE.DoubleSide, flatShading: true }));
      const hqFlag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 3.3)), hqFlagMat);
      hqFlag.position.set(15, 22, 3.2);
      hq.add(hqPole, hqFlag);
      addSandbagWall(hq, -12, 16, 5, 0.15, true);
      addSandbagWall(hq, 12, 16, 5, -0.15, true);
      const hqCrate = makeBox(2.4, 1.8, 2.2, matCrate);
      hqCrate.position.set(-18, 0.9, 13);
      hq.add(hqCrate);
      root.add(hq);
      addCollider("hq-main", 0, s(-54), 22.5, 13, 0);
      for (const bx of [s(-5.2), s(5.2)]) {
        const shed = makeBox(4.2, 3.6, 3.6, matDarkConcrete);
        shed.position.set(bx, 1.8, s(-31.5));
        const roof = makeBox(5.2, 0.65, 4.6, matTrimRed);
        roof.position.set(bx, 3.9, s(-31.5));
        const win = makeBox(3, 1.2, 3.7, matWindowLit, false, false);
        win.position.set(bx, 2.3, s(-31.5));
        root.add(shed, roof, win);
        addCollider(`hq-shed-${bx}`, bx, s(-31.5), 2.2, 1.9, 0);
      }
      for (const jx of [s(-11), s(-8.2), s(8.2), s(11)]) {
        const bar = makeBox(3.4, 1.3, 1.05, Math.abs(jx) > s(9) ? matYellow : matDarkConcrete);
        bar.position.set(jx, 0.65, s(-28.5));
        root.add(bar);
        addCollider(`hq-bar-${jx}`, jx, s(-28.5), 1.75, 0.55, 0);
      }
      const hqJeep = buildLightUtilityJeep(matOlive, matOliveDark, matTire, matGlassDark, matWhite, trackGeo);
      hqJeep.position.set(s(15.5), 0.12, s(-40));
      hqJeep.rotation.y = -0.3;
      root.add(hqJeep);
      addCollider("hq-jeep", s(15.5), s(-40), 1.8, 3.1, -0.3);
      const mpTexMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.mpSign, roughness: 0.55, flatShading: true }));
      const hqSuv = buildMpPatrolSuv(matWhite, matTire, matGlassDark, matRed, mpTexMat, trackGeo);
      hqSuv.position.set(s(-15.5), 0.12, s(-40));
      hqSuv.rotation.y = 0.25;
      root.add(hqSuv);
      addCollider("hq-mp-suv", s(-15.5), s(-40), 1.8, 3.3, 0.25);
    }
    {
      const tower = new THREE.Group;
      tower.position.set(s(-28), 0, s(-52));
      const pad = makeBox(14, 0.35, 14, matDarkConcrete, false, true);
      pad.position.y = 0.18;
      const shed = makeBox(6, 3.6, 5.2, matConcrete);
      shed.position.set(-4.5, 1.9, -4.5);
      const shedRoof = makeBox(6.6, 0.48, 5.8, matSteel);
      shedRoof.position.set(-4.5, 3.9, -4.5);
      tower.add(pad, shed, shedRoof);
      const legGeo = trackGeo(new THREE.BoxGeometry(0.55, 30, 0.55));
      for (const [lx, lz] of [
        [-2.4, -2.4],
        [2.4, -2.4],
        [-2.4, 2.4],
        [2.4, 2.4]
      ]) {
        const leg = new THREE.Mesh(legGeo, matSteel);
        leg.position.set(lx * 0.72, 14.8, lz * 0.72);
        leg.rotation.z = lx > 0 ? 0.06 : -0.06;
        leg.rotation.x = lz > 0 ? -0.06 : 0.06;
        leg.castShadow = true;
        tower.add(leg);
      }
      for (const py of [6.5, 13.5, 20.5, 27.5]) {
        const ringW = 5.2 - py * 0.1;
        const ring = makeBox(ringW, 0.45, ringW, matTrimRed);
        ring.position.y = py;
        tower.add(ring);
      }
      const mast = makeBox(0.38, 5.5, 0.38, matSilver);
      mast.position.y = 30.8;
      const beaconMat = trackMat(new THREE.MeshStandardMaterial({ color: 16720418, emissive: 16716049, emissiveIntensity: 1.6, flatShading: true }));
      const beacon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.95, 0.95)), beaconMat);
      beacon.position.y = 34;
      beacons.push(beacon);
      tower.add(mast, beacon);
      for (const [cx, cz] of [
        [-6.5, 6.5],
        [-1.5, 7.6],
        [5.5, 6.6],
        [6.2, 1.5]
      ]) {
        const crate = makeBox(3.4, 2.5, 3.2, matOliveDark);
        crate.position.set(cx, 1.25, cz);
        tower.add(crate);
        addCollider(`comms-crate-${cx}-${cz}`, s(-28) + cx, s(-52) + cz, 1.8, 1.7, 0);
      }
      root.add(tower);
      addCollider("comms-tower", s(-28), s(-52), 3.6, 3.6, 0);
      addCollider("comms-shed", s(-28) - 4.5, s(-52) - 4.5, 3.2, 2.8, 0);
    }
    {
      const rangeSand = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(53), s(26))), matSand);
      rangeSand.rotation.x = -Math.PI / 2;
      rangeSand.position.set(s(-62), 0.04, s(-60));
      rangeSand.receiveShadow = true;
      root.add(rangeSand);
      const bermBase = makeBox(s(51), 3.6, 8.6, matSand);
      bermBase.position.set(s(-62), 1.8, s(-71));
      const bermTop = makeBox(s(49), 2.2, 5.2, matDirtWorn);
      bermTop.position.set(s(-62), 4.4, s(-71.2));
      root.add(bermBase, bermTop);
      addCollider("range-berm", s(-62), s(-71), s(25.5), 4.4, 0);
      const targetMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.rangeTarget, roughness: 0.74, flatShading: true }));
      for (let i = 0;i < 8; i++) {
        const tx = s(-82 + i * 5.7);
        const stand = new THREE.Group;
        stand.position.set(tx, 0, s(-67.2));
        const post = makeBox(0.45, 3.2, 0.45, matWood);
        post.position.y = 1.6;
        const board = makeBox(3.1, 3.1, 0.3, targetMat);
        board.position.y = 3.2;
        stand.add(post, board);
        root.add(stand);
        const laneLine = makeBox(0.38, 0.07, s(18), matWhite, false, true);
        laneLine.position.set(tx - s(2.8), 0.06, s(-58.2));
        root.add(laneLine);
        const bench = makeBox(4.8, 1.2, 1.8, matWood);
        bench.position.set(tx, 0.6, s(-49.2));
        const bag = makeBox(1.8, 0.65, 1, matSandbag);
        bag.position.set(tx, 1.5, s(-49.4));
        root.add(bench, bag);
        addCollider(`range-bench-${i}`, tx, s(-49.2), 2.5, 0.95, 0);
      }
      const obsPad = makeBox(s(25), 0.12, s(23), matDarkConcrete, false, true);
      obsPad.position.set(s(-74), 0.06, s(-34));
      root.add(obsPad);
      for (let r = 0;r < 3; r++) {
        const rx = s(-82 + r * 7.2);
        const rz = s(-35);
        const rig = new THREE.Group;
        rig.position.set(rx, 0, rz);
        for (const px of [-2.9, 2.9]) {
          for (const pz of [-6.4, 6.4]) {
            const post = makeBox(0.42, 4.6, 0.42, matSteel);
            post.position.set(px, 2.3, pz);
            rig.add(post);
          }
          const rail = makeBox(0.35, 0.35, 13.2, matYellow);
          rail.position.set(px, 4.4, 0);
          rig.add(rail);
        }
        for (let b = -5.5;b <= 5.5; b += 1.45) {
          const rung = makeBox(5.8, 0.22, 0.22, matSteel);
          rung.position.set(0, 4.4, b);
          rig.add(rung);
        }
        root.add(rig);
        addCollider(`obs-rig-${r}`, rx, rz, 3.1, 6.6, 0);
      }
      for (let h = 0;h < 3; h++) {
        const hx = s(-82 + h * 7.2);
        const hurdle = makeBox(5.2, 1.35, 0.48, h % 2 === 0 ? matRed : matWhite);
        hurdle.position.set(hx, 0.68, s(-26.5));
        root.add(hurdle);
        addCollider(`obs-hurdle-${h}`, hx, s(-26.5), 2.7, 0.3, 0);
      }
      const obsSand = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(25), s(23))), matSand);
      obsSand.rotation.x = -Math.PI / 2;
      obsSand.position.set(s(-48), 0.045, s(-34));
      obsSand.receiveShadow = true;
      root.add(obsSand);
      for (const [ax, az] of [
        [s(-54), s(-40)],
        [s(-43), s(-39)],
        [s(-50), s(-29)],
        [s(-41), s(-28)]
      ]) {
        const aframe = new THREE.Group;
        aframe.position.set(ax, 0, az);
        const wallL = makeBox(5.2, 3.8, 0.45, matWood);
        wallL.position.set(0, 1.7, -1.1);
        wallL.rotation.x = 0.45;
        const wallR = makeBox(5.2, 3.8, 0.45, matWood);
        wallR.position.set(0, 1.7, 1.1);
        wallR.rotation.x = -0.45;
        aframe.add(wallL, wallR);
        root.add(aframe);
        addCollider(`obs-aframe-${ax}`, ax, az, 2.7, 2, 0);
      }
      const beam = makeBox(10, 0.45, 0.6, matWood);
      beam.position.set(s(-50), 0.9, s(-34));
      const beamLegL = makeBox(0.5, 0.9, 0.6, matSteel);
      beamLegL.position.set(s(-50) - 4.2, 0.45, s(-34));
      const beamLegR = beamLegL.clone();
      beamLegR.position.x = s(-50) + 4.2;
      root.add(beam, beamLegL, beamLegR);
      const tireGeo = trackGeo(new THREE.CylinderGeometry(1, 1, 0.55, 8));
      for (let t = 0;t < 8; t++) {
        const tire = new THREE.Mesh(tireGeo, matTire);
        tire.position.set(s(-42) - t % 2 * 2.1, 0.28, s(-25) - Math.floor(t / 2) * 2.1);
        tire.castShadow = true;
        root.add(tire);
      }
      const addInnerFence = (x1, z1, x2, z2) => {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const ang = Math.atan2(dx, dz);
        const f = new THREE.Group;
        f.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
        f.rotation.y = ang;
        const meshPanel = makeBox(0.24, 3, len, matFenceMesh, false, false);
        meshPanel.position.y = 1.6;
        const rail = makeBox(0.32, 0.28, len, matSteel, true, false);
        rail.position.y = 3.1;
        f.add(meshPanel, rail);
        root.add(f);
        addCollider(`train-fence-${x1}-${z1}`, (x1 + x2) / 2, (z1 + z2) / 2, 0.45, len / 2, ang);
      };
      addInnerFence(s(-89), s(-73), s(-89), s(-50));
      addInnerFence(s(-89), s(-41), s(-89), s(-21));
      addInnerFence(s(-89), s(-21), s(-70), s(-21));
      addInnerFence(s(-56), s(-21), s(-36), s(-21));
      addInnerFence(s(-36), s(-21), s(-36), s(-41));
      addInnerFence(s(-36), s(-52), s(-36), s(-73));
    }
    for (const b of BARRACKS_CABINS) {
      const g = new THREE.Group;
      g.position.set(b.x, 0, b.z);
      g.rotation.y = b.rotY;
      const base = makeBox(16.4, 0.5, 10.6, matConcrete, true, true);
      base.position.y = 0.25;
      const body = makeBox(14.8, 4.4, 8.8, matBrick);
      body.position.y = 2.6;
      const roofMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barracksRoofs[b.num], roughness: 0.7, metalness: 0.15, flatShading: true }));
      const roofL = makeBox(16, 0.5, 5.2, roofMat);
      roofL.position.set(0, 5.5, -2.3);
      roofL.rotation.x = -0.35;
      const roofR = makeBox(16, 0.5, 5.2, matSteel);
      roofR.position.set(0, 5.5, 2.3);
      roofR.rotation.x = 0.35;
      const porch = makeBox(4.2, 0.5, 2.4, matCurb);
      porch.position.set(0, 0.25, 5.2);
      const porchRoof = makeBox(4.4, 0.35, 2.4, matDarkConcrete);
      porchRoof.position.set(0, 3.6, 5.2);
      const door = makeBox(1.8, 3, 0.35, matWood);
      door.position.set(0, 2, 4.48);
      for (const wx of [-4.4, 4.4]) {
        const wFrame = makeBox(2.8, 1.8, 0.35, matDarkConcrete);
        wFrame.position.set(wx, 2.7, 4.45);
        const w = makeBox(2.2, 1.35, 0.42, matWindowLit, false, false);
        w.position.set(wx, 2.7, 4.48);
        g.add(wFrame, w);
      }
      const vent = makeBox(1.6, 1.2, 1.6, matSilver);
      vent.position.set(-4.6, 6, 0);
      const acUnit = makeBox(1.6, 1.3, 1.1, matSteel);
      acUnit.position.set(7.8, 1.8, 0);
      const bCrate = makeBox(1.6, 1.4, 1.6, matCrate);
      bCrate.position.set(-8.3, 0.7, 2.8);
      const bDrum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 7)), matOliveDark);
      bDrum.position.set(-8.3, 0.7, 1);
      bDrum.castShadow = true;
      g.add(base, body, roofL, roofR, porch, porchRoof, door, vent, acUnit, bCrate, bDrum);
      root.add(g);
      addCollider(`barracks-${b.num}`, b.x, b.z, 8.2, 5.3, b.rotY);
    }
    const bWalk1 = makeBox(4, 0.07, s(26), matConcrete, false, true);
    bWalk1.position.set(s(-80), 0.038, s(3));
    bWalk1.rotation.y = -0.18;
    const bWalk2 = makeBox(4, 0.07, s(18), matConcrete, false, true);
    bWalk2.position.set(s(-67.5), 0.038, s(1));
    bWalk2.rotation.y = -0.18;
    root.add(bWalk1, bWalk2);
    for (let i = 0;i < FIELD_TENTS.length; i++) {
      const t = FIELD_TENTS[i];
      const g = new THREE.Group;
      g.position.set(t.x, 0, t.z);
      g.rotation.y = t.rotY;
      const pad = makeBox(10.8, 0.14, 8.8, matWood, false, true);
      pad.position.y = 0.07;
      const wall = makeBox(10, 2.4, 7.8, matOlive);
      wall.position.y = 1.25;
      const ridgeL = makeBox(10.4, 0.36, 4.7, matOliveDark);
      ridgeL.position.set(0, 3.5, -2);
      ridgeL.rotation.x = -0.46;
      const ridgeR = makeBox(10.4, 0.36, 4.7, matOliveDark);
      ridgeR.position.set(0, 3.5, 2);
      ridgeR.rotation.x = 0.46;
      const flap = makeBox(2.2, 2.1, 0.35, matTire);
      flap.position.set(0, 1.15, 3.95);
      const crate = makeBox(1.8, 1.4, 1.8, matCrate);
      crate.position.set(5.8, 0.7, 2.1);
      const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 1.35, 7)), matRed);
      drum.position.set(5.8, 0.68, -0.5);
      drum.castShadow = true;
      g.add(pad, wall, ridgeL, ridgeR, flap, crate, drum);
      root.add(g);
      addCollider(`tent-${i}`, t.x, t.z, 5.4, 4.4, t.rotY);
    }
    {
      const med = new THREE.Group;
      med.position.set(s(-30), 0, s(17));
      med.rotation.y = -0.18;
      const apron = makeBox(30, 0.22, 23, matConcrete, false, true);
      apron.position.set(2.4, 0.11, 0);
      med.add(apron);
      const ambBay = makeBox(8.2, 0.08, 18, matAsphalt, false, true);
      ambBay.position.set(12, 0.22, 0);
      med.add(ambBay);
      const body = makeBox(18, 6.2, 16, matWhite);
      body.position.set(-2, 3.2, 0);
      const band = makeBox(18.6, 0.85, 16.6, matRed);
      band.position.set(-2, 6, 0);
      const roofMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.medicalRoof, roughness: 0.74, flatShading: true }));
      const roof = makeBox(18.4, 0.65, 16.4, roofMat);
      roof.position.set(-2, 6.7, 0);
      const wallSignMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.medicalWall, roughness: 0.65, flatShading: true }));
      const sideCross = makeBox(0.32, 3.2, 3.2, wallSignMat);
      sideCross.position.set(7.1, 3.4, 3.2);
      const frontCross = makeBox(3.2, 3.2, 0.32, wallSignMat);
      frontCross.position.set(-2, 3.5, 8.1);
      const canopy = makeBox(3.6, 0.65, 5.8, matRed);
      canopy.position.set(8.3, 4.1, -2.4);
      const medDoor = makeBox(0.35, 3.4, 3.4, matGlassDark);
      medDoor.position.set(7.05, 1.8, -2.4);
      const hvac = makeBox(3.8, 1.5, 3.2, matSilver);
      hvac.position.set(-5.8, 7.6, -3.6);
      const curbFront = makeBox(14, 0.9, 1.5, matDarkConcrete);
      curbFront.position.set(-2, 0.45, 9.2);
      const aidVan = buildLightCargoTruck(matWhite, matWhite, matTire, matGlassDark, trackGeo);
      aidVan.position.set(12, 0.25, -2.8);
      aidVan.rotation.y = Math.PI;
      med.add(aidVan);
      med.add(body, band, roof, sideCross, frontCross, canopy, medDoor, hvac, curbFront);
      root.add(med);
      addCollider("medical-clinic", s(-31.2), s(17), 9.4, 8.4, -0.18);
      addCollider("medical-van", s(-30) + 11.8, s(17) - 5, 2, 4, -0.18);
    }
    {
      const fuel = new THREE.Group;
      fuel.position.set(s(-60), 0, s(55));
      fuel.rotation.y = -0.25;
      const gravelPad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(39), s(24))), matGravel);
      gravelPad.rotation.x = -Math.PI / 2;
      gravelPad.position.y = 0.04;
      gravelPad.receiveShadow = true;
      fuel.add(gravelPad);
      const tankGeo = trackGeo(new THREE.CylinderGeometry(3.8, 3.8, 15.6, 10));
      tankGeo.rotateZ(Math.PI / 2);
      for (let i = 0;i < 3; i++) {
        const tx = s(-9.5 + i * 7.2);
        const tz = s(-1.5 + i * 1.4);
        const pad = makeBox(17.2, 0.5, 9, matConcrete, true, true);
        pad.position.set(tx, 0.25, tz);
        const cradleL = makeBox(1.5, 2.5, 6.8, matRed);
        cradleL.position.set(tx - 4.8, 1.35, tz);
        const cradleR = cradleL.clone();
        cradleR.position.x = tx + 4.8;
        const tank = new THREE.Mesh(tankGeo, matSilver);
        tank.position.set(tx, 4.9, tz);
        tank.castShadow = true;
        tank.receiveShadow = true;
        const domeCap = makeBox(1.6, 1, 1.6, matRed);
        domeCap.position.set(tx, 8.8, tz);
        const pipe = makeBox(12, 0.45, 0.45, matYellow);
        pipe.position.set(tx, 8.6, tz + 1.6);
        fuel.add(pad, cradleL, cradleR, tank, domeCap, pipe);
        const cos = Math.cos(-0.25);
        const sin = Math.sin(-0.25);
        const wx = s(-60) + tx * cos + tz * sin;
        const wz = s(55) - tx * sin + tz * cos;
        addCollider(`fuel-tank-${i}`, wx, wz, 8.8, 4.5, -0.25);
      }
      const pump = makeBox(7.4, 4.4, 6.4, matBrick);
      pump.position.set(s(11.5), 2.2, s(-4.5));
      const pumpRoof = makeBox(8.4, 0.65, 7.2, matSteel);
      pumpRoof.position.set(s(11.5), 4.6, s(-4.5));
      fuel.add(pump, pumpRoof);
      addSandbagWall(fuel, s(11.5), s(-8.6), 5, 0, true);
      {
        const cos = Math.cos(-0.25);
        const sin = Math.sin(-0.25);
        addCollider("fuel-pump", s(-60) + s(11.5) * cos - s(4.5) * sin, s(55) - s(11.5) * sin - s(4.5) * cos, 3.9, 3.5, -0.25);
      }
      const drumGeo = trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 1.75, 7));
      for (let d = 0;d < 28; d++) {
        const dx = s(3.2) + d % 7 * 1.85;
        const dz = s(3.2) + Math.floor(d / 7) * 1.85;
        const drum = new THREE.Mesh(drumGeo, d % 3 === 0 ? matYellow : d % 2 === 0 ? matRed : matOliveDark);
        drum.position.set(dx, 0.88, dz);
        drum.castShadow = true;
        drum.receiveShadow = true;
        fuel.add(drum);
      }
      for (const [bx, bz] of [
        [s(-16.5), s(-9)],
        [s(-16.5), s(9)],
        [s(16.5), s(9)],
        [s(16.5), s(-9)]
      ]) {
        const bol = makeBox(0.85, 1.8, 0.85, matYellow);
        bol.position.set(bx, 0.9, bz);
        fuel.add(bol);
      }
      const addFuelWall = (fx, fz, w, d) => {
        const wall = makeBox(w, 2.8, d, matFenceMesh, false, false);
        wall.position.set(fx, 1.4, fz);
        fuel.add(wall);
      };
      addFuelWall(0, s(11.5), s(38), 0.25);
      addFuelWall(s(-19), 0, 0.25, s(23));
      addFuelWall(s(19), 0, 0.25, s(23));
      addFuelWall(s(-7.5), s(-11.5), s(23), 0.25);
      root.add(fuel);
    }
    let heliRotor = new THREE.Group;
    {
      const hGroup = new THREE.Group;
      hGroup.position.set(s(62), 0, s(-56));
      const padBase = makeBox(s(45), 0.6, s(27), matDarkConcrete, true, true);
      padBase.position.y = 0.3;
      const padTopMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.helipad, roughness: 0.86, metalness: 0.04, flatShading: true }));
      const padTop = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(42.5), s(24.5))), padTopMat);
      padTop.rotation.x = -Math.PI / 2;
      padTop.position.y = 0.62;
      padTop.receiveShadow = true;
      hGroup.add(padBase, padTop);
      for (const [lx, lz] of [
        [s(-20.5), s(-11.5)],
        [s(20.5), s(-11.5)],
        [s(-20.5), s(11.5)],
        [s(20.5), s(11.5)]
      ]) {
        const pod = makeBox(1.2, 0.9, 1.2, matYellow);
        pod.position.set(lx, 1, lz);
        hGroup.add(pod);
      }
      for (const [sx, sz, sw, sd] of [
        [0, s(-13), s(38), 1.6],
        [s(-21.8), 0, 1.6, s(21)],
        [s(21.8), 0, 1.6, s(21)]
      ]) {
        const sb = makeBox(sw, 1.15, sd, matSandbag);
        sb.position.set(sx, 0.6, sz);
        hGroup.add(sb);
      }
      const heli = new THREE.Group;
      heli.position.set(3.5, 0.62, 0);
      heli.rotation.y = -0.35;
      const hull = makeBox(7.8, 3.8, 16.4, matOlive);
      hull.position.set(0, 3, 0);
      const nose = makeBox(6.6, 2.8, 4, matGlassDark);
      nose.position.set(0, 2.6, 8.8);
      nose.rotation.x = 0.25;
      const engineCowling = makeBox(4.2, 2, 7.6, matOliveDark);
      engineCowling.position.set(0, 5.4, -0.6);
      const tailBoom = makeBox(1.6, 1.6, 12.6, matOlive);
      tailBoom.position.set(0, 3.5, -13);
      const tailFin = makeBox(0.55, 3.8, 2.6, matOliveDark);
      tailFin.position.set(0, 5, -18.8);
      tailFin.rotation.x = -0.25;
      const tailRotor = makeBox(0.28, 3.6, 0.48, matTire);
      tailRotor.position.set(0.65, 5.1, -19);
      for (const sx of [-3, 3]) {
        const skid = makeBox(0.45, 0.35, 14.5, matSteel);
        skid.position.set(sx, 0.32, 0.6);
        const strutF = makeBox(0.3, 1.4, 0.3, matSteel);
        strutF.position.set(sx * 0.85, 1, 4);
        const strutR = strutF.clone();
        strutR.position.z = -3.2;
        heli.add(skid, strutF, strutR);
      }
      heliRotor = new THREE.Group;
      heliRotor.position.set(0, 6.7, 0);
      const hub = makeBox(1.5, 1, 1.5, matSteel);
      heliRotor.add(hub);
      for (let b = 0;b < 4; b++) {
        const blade = makeBox(0.85, 0.16, 14.8, matTire);
        blade.rotation.y = b * Math.PI / 2;
        blade.position.set(Math.sin(b * Math.PI / 2) * 7.4, 0.25, Math.cos(b * Math.PI / 2) * 7.4);
        heliRotor.add(blade);
      }
      heli.add(hull, nose, engineCowling, tailBoom, tailFin, tailRotor, heliRotor);
      hGroup.add(heli);
      root.add(hGroup);
      addCollider("helicopter", s(64), s(-56), 6, 9.5, -0.35);
      const office = new THREE.Group;
      office.position.set(s(62), 0, s(-31));
      const officeSlab = makeBox(s(39), 0.24, s(12), matConcrete, false, true);
      officeSlab.position.y = 0.12;
      const officeRoof = makeBox(s(38.5), 0.78, s(11.4), matSteel);
      officeRoof.position.y = 6;
      const officeWall = makeBox(s(37.5), 5.6, 0.65, matDarkConcrete);
      officeWall.position.set(0, 2.9, -s(5.2));
      const booth = makeBox(13, 4.8, 8.6, matWallLight);
      booth.position.set(-s(12), 2.5, -s(1.2));
      const boothWin = makeBox(8.6, 2, 8.8, matWindowLit, false, false);
      boothWin.position.set(-s(12), 3.1, -s(1.2));
      office.add(officeSlab, officeRoof, officeWall, booth, boothWin);
      for (let p = -s(17);p <= s(17); p += s(8.5)) {
        const col = makeBox(0.7, 5.8, 0.7, matSteel);
        col.position.set(p, 2.9, s(5.1));
        office.add(col);
      }
      for (const [cx, cz, sz] of [
        [-s(4), -s(1.8), 2.6],
        [-s(1), -s(2.4), 2.2],
        [s(7), -s(1.2), 2.5],
        [s(10), -s(2.2), 2],
        [s(14), -s(2), 2.4],
        [-s(14), s(3.2), 2.2],
        [s(13), s(3.2), 2.2]
      ]) {
        const crate = makeBox(sz, sz * 0.85, sz, matCrate);
        crate.position.set(cx, sz * 0.425 + 0.24, cz);
        office.add(crate);
        addCollider(`office-crate-${cx}-${cz}`, s(62) + cx, s(-31) + cz, sz * 0.58, sz * 0.58, 0);
      }
      addCollider("motorpool-office-booth", s(50), s(-32.2), 6.6, 4.5, 0);
      addCollider("motorpool-office-back", s(62), s(-36), s(19), 0.75, 0);
      for (const [fx, fz, frot] of [
        [0, s(3.4), -0.5],
        [s(9.5), s(3.6), 0.8],
        [s(-7.5), s(3.4), 0.3]
      ]) {
        const fork = buildForklift(matYellow, matTire, matSteel, trackGeo);
        fork.position.set(fx, 0.22, fz);
        fork.rotation.y = frot;
        office.add(fork);
        addCollider(`office-fork-${fx}`, s(62) + fx, s(-31) + fz, 1.6, 2, frot);
      }
      root.add(office);
    }
    {
      const mpGroup = new THREE.Group;
      mpGroup.position.set(s(63), 0, s(16));
      const mpMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.motorpool, roughness: 0.9, metalness: 0.04, flatShading: true }));
      const mpPad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(48), s(50))), mpMat);
      mpPad.rotation.x = -Math.PI / 2;
      mpPad.position.y = 0.05;
      mpPad.receiveShadow = true;
      mpGroup.add(mpPad);
      const contMats = [matOlive, matBrick, matSteel, matOliveDark, matTrimRed];
      for (let i = 0;i < 6; i++) {
        const cx = s(-18 + i * 7.2);
        const cz = s(-20.8);
        const cont = buildShippingContainer(4.5, 4, 9, contMats[i % contMats.length], trackGeo);
        cont.position.set(cx, 0.05, cz);
        mpGroup.add(cont);
        if (i % 2 === 0) {
          const contTop = buildShippingContainer(4.5, 4, 9, contMats[(i + 2) % contMats.length], trackGeo);
          contTop.position.set(cx, 4.05, cz);
          mpGroup.add(contTop);
        }
        addCollider(`mp-cont-${i}`, s(63) + cx, s(16) + cz, 2.4, 4.6, 0);
      }
      for (let i = 0;i < 7; i++) {
        const jx = s(-13.2);
        const jq = s(-12.5 + i * 4.5);
        const jeep = buildLightUtilityJeep(matOlive, matOliveDark, matTire, matGlassDark, matWhite, trackGeo);
        jeep.position.set(jx, 0.05, jq);
        jeep.rotation.y = 1.15;
        mpGroup.add(jeep);
        addCollider(`mp-jeep-w-${i}`, s(63) + jx, s(16) + jq, 1.75, 3, 1.15);
      }
      for (let i = 0;i < 6; i++) {
        const ex = s(15.5);
        const ez = s(-12.5 + i * 5.2);
        const roof = makeBox(10, 0.38, 6.4, matSteel);
        roof.position.set(ex + 3.2, 4.8, ez);
        const post1 = makeBox(0.4, 4.8, 0.4, matSteel);
        post1.position.set(ex - 1.2, 2.4, ez - 2.8);
        const post2 = post1.clone();
        post2.position.z = ez + 2.8;
        mpGroup.add(roof, post1, post2);
        if (i % 2 === 0) {
          const truck = buildLightCargoTruck(matOlive, matOliveDark, matTire, matGlassDark, trackGeo);
          truck.position.set(ex - 2.4, 0.05, ez);
          truck.rotation.y = -Math.PI / 2;
          mpGroup.add(truck);
          addCollider(`mp-truck-${i}`, s(63) + ex - 2.4, s(16) + ez, 1.95, 3.9, -Math.PI / 2);
        } else {
          const jeep = buildLightUtilityJeep(matOlive, matOliveDark, matTire, matGlassDark, matWhite, trackGeo);
          jeep.position.set(ex - 2.4, 0.05, ez);
          jeep.rotation.y = -Math.PI / 2;
          mpGroup.add(jeep);
          addCollider(`mp-jeep-e-${i}`, s(63) + ex - 2.4, s(16) + ez, 1.75, 3, -Math.PI / 2);
        }
      }
      for (const [fx, fz, frot] of [
        [s(2), s(-14.5), 2.2],
        [s(4.5), s(16), -0.8]
      ]) {
        const mpFork = buildForklift(matYellow, matTire, matSteel, trackGeo);
        mpFork.position.set(fx, 0.05, fz);
        mpFork.rotation.y = frot;
        mpGroup.add(mpFork);
        addCollider(`mp-fork-${fx}`, s(63) + fx, s(16) + fz, 1.6, 2, frot);
      }
      root.add(mpGroup);
      const mpTexMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.mpSign, roughness: 0.55, flatShading: true }));
      for (const [sx, sz, srot] of [
        [s(35.5), s(30), 0.5],
        [s(64), s(39.8), Math.PI / 2],
        [s(35.5), s(-11), 0.1]
      ]) {
        const suv = buildMpPatrolSuv(matWhite, matTire, matGlassDark, matRed, mpTexMat, trackGeo);
        suv.position.set(sx, 0.05, sz);
        suv.rotation.y = srot;
        root.add(suv);
        addCollider(`mp-suv-${sx}-${sz}`, sx, sz, 1.75, 3.3, srot);
      }
      const seContainers = [
        [s(25), s(57), -0.4, 0, true],
        [s(33), s(60), -0.4, 2, false],
        [s(42), s(62), -0.4, 0, true],
        [s(51), s(63), -0.4, 1, false],
        [s(60), s(61), -0.4, 4, true],
        [s(69), s(57), -0.1, 0, false],
        [s(76), s(53), 0.3, 3, true]
      ];
      seContainers.forEach(([cx, cz, rot, ci, stacked], idx) => {
        const c = buildShippingContainer(4.6, 4.1, 9.2, contMats[ci % contMats.length], trackGeo);
        c.position.set(cx, 0.02, cz);
        c.rotation.y = rot;
        root.add(c);
        if (stacked) {
          const cTop = buildShippingContainer(4.6, 4.1, 9.2, contMats[(ci + 1) % contMats.length], trackGeo);
          cTop.position.set(cx, 4.12, cz);
          cTop.rotation.y = rot;
          root.add(cTop);
        }
        addCollider(`se-cont-${idx}`, cx, cz, 2.4, 4.7, rot);
      });
    }
    {
      const gate = new THREE.Group;
      gate.position.set(0, 0, s(76));
      const mpSignMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.mpSign, roughness: 0.55, flatShading: true }));
      for (const gx of [s(-11.2), s(11.2)]) {
        const booth = makeBox(7.2, 4.8, 7.2, matConcrete);
        booth.position.set(gx, 2.4, 0);
        const roof = makeBox(8.8, 1.15, 8.8, matTrimRed);
        roof.position.set(gx, 5.2, 0);
        const trim = makeBox(9.2, 0.35, 9.2, matDarkConcrete);
        trim.position.set(gx, 5.85, 0);
        const win = makeBox(5, 1.9, 7.4, matWindowLit, false, false);
        win.position.set(gx, 3.2, 0);
        const sign = makeBox(3.6, 1.6, 0.25, mpSignMat);
        sign.position.set(gx, 1.5, 3.7);
        const signBack = sign.clone();
        signBack.position.z = -3.7;
        gate.add(booth, roof, trim, win, sign, signBack);
        addCollider(`south-booth-${gx}`, gx, s(76), 3.8, 3.8, 0);
      }
      const gateLeafL = makeBox(12.2, 3.6, 0.52, matSteel);
      gateLeafL.position.set(-7, 1.8, 0);
      const gateLeafR = gateLeafL.clone();
      gateLeafR.position.x = 7;
      const armL = makeBox(8.2, 0.45, 0.45, matYellow);
      armL.position.set(-8, 1.6, -6);
      const armR = armL.clone();
      armR.position.x = 8;
      gate.add(gateLeafL, gateLeafR, armL, armR);
      addCollider("south-gate-barrier", 0, s(76), 14.2, 0.75, 0);
      for (const jx of [s(-14.5), s(-10.8), s(10.8), s(14.5)]) {
        const jer = makeBox(4.4, 1.55, 1.2, jx < 0 ? matWhite : matRed);
        jer.position.set(jx, 0.78, -s(25));
        gate.add(jer);
        addCollider(`gate-jersey-${jx}`, jx, s(51), 2.3, 0.65, 0);
      }
      const coneGeo = trackGeo(new THREE.ConeGeometry(0.45, 1.25, 6));
      for (const [cx, cz] of [
        [-9.5, -10],
        [9.5, -10],
        [-10.5, -18],
        [10.5, -18],
        [-11.5, -34],
        [11.5, -34]
      ]) {
        const cone = new THREE.Mesh(coneGeo, matOrange);
        cone.position.set(cx, 0.62, cz);
        cone.castShadow = true;
        gate.add(cone);
      }
      addSandbagWall(gate, -17.5, -7.5, 5, 0.3, true);
      addSandbagWall(gate, 17.5, -7.5, 5, -0.3, true);
      addSandbagWall(gate, -18.5, 5.5, 4, -0.2, true);
      addSandbagWall(gate, 18.5, 5.5, 4, 0.2, true);
      for (const [jx, jz, rot] of [
        [-9.2, -21, 0.1],
        [9.2, -21, -0.08]
      ]) {
        const jeep = buildLightUtilityJeep(matOlive, matOliveDark, matTire, matGlassDark, matWhite, trackGeo);
        jeep.position.set(jx, 0.04, jz);
        jeep.rotation.y = rot;
        gate.add(jeep);
        addCollider(`gate-jeep-${jx}`, jx, s(76) + jz, 1.75, 3, rot);
      }
      const gateSuv = buildMpPatrolSuv(matWhite, matTire, matGlassDark, matRed, mpSignMat, trackGeo);
      gateSuv.position.set(13.5, 0.04, -36);
      gateSuv.rotation.y = -0.35;
      gate.add(gateSuv);
      addCollider("gate-mp-suv", 13.5, s(76) - 36, 1.75, 3.3, -0.35);
      root.add(gate);
    }
    for (let i = 0;i < WATCH_TOWERS.length; i++) {
      const wt = WATCH_TOWERS[i];
      const tower = new THREE.Group;
      tower.position.set(wt.x, 0, wt.z);
      tower.rotation.y = wt.rotY;
      const basePad = makeBox(8, 0.45, 8, matConcrete, true, true);
      basePad.position.y = 0.22;
      tower.add(basePad);
      for (const [lx, lz] of [
        [-2.6, -2.6],
        [2.6, -2.6],
        [-2.6, 2.6],
        [2.6, 2.6]
      ]) {
        const leg = makeBox(0.7, 11.4, 0.7, matWood);
        leg.position.set(lx, 5.7, lz);
        tower.add(leg);
      }
      const brace1 = makeBox(0.32, 7.6, 0.32, matWood);
      brace1.position.set(0, 5.6, 2.6);
      brace1.rotation.z = 0.65;
      const brace2 = brace1.clone();
      brace2.rotation.z = -0.65;
      const ladderL = makeBox(0.22, 11.4, 0.22, matSteel);
      ladderL.position.set(-0.6, 5.7, -2.75);
      const ladderR = ladderL.clone();
      ladderR.position.x = 0.6;
      tower.add(brace1, brace2, ladderL, ladderR);
      const deck = makeBox(7.6, 0.68, 7.6, matWood);
      deck.position.y = 11.3;
      for (const rz of [-3.6, 3.6]) {
        const rail = makeBox(7.6, 1.1, 0.25, matWood);
        rail.position.set(0, 12.1, rz);
        tower.add(rail);
      }
      const cabin = makeBox(5.6, 3.6, 5.6, matDarkConcrete);
      cabin.position.y = 13.4;
      const win = makeBox(5.8, 1.5, 5.8, matWindowLit, false, false);
      win.position.y = 13.8;
      const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.6, 3.2, 4)), matTrimRed);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 16.8;
      roof.castShadow = true;
      tower.add(deck, cabin, win, roof);
      root.add(tower);
      addCollider(`watchtower-${i}`, wt.x, wt.z, 3.8, 3.8, wt.rotY);
    }
    for (let i = 0;i < PERIMETER_POINTS.length - 1; i++) {
      const [x1, z1] = PERIMETER_POINTS[i];
      const [x2, z2] = PERIMETER_POINTS[i + 1];
      if (Math.abs(z1 - s(78)) < 0.01 && Math.abs(z2 - s(78)) < 0.01) {
        continue;
      }
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const seg = new THREE.Group;
      seg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      seg.rotation.y = angle;
      const curb = makeBox(1.45, 1, len, matCurb, true, true);
      curb.position.y = 0.5;
      const wire = makeBox(0.28, 4.4, len, matFenceMesh, false, false);
      wire.position.y = 3.1;
      const topBar = makeBox(0.45, 0.38, len, matSteel, true, false);
      topBar.position.y = 5.4;
      seg.add(curb, wire, topBar);
      const postCount = Math.max(2, Math.floor(len / 6));
      for (let p = 0;p <= postCount; p++) {
        const pz = -len / 2 + p / postCount * len;
        const post = makeBox(0.48, 5.8, 0.48, matSteel, true, false);
        post.position.set(0, 2.9, pz);
        seg.add(post);
      }
      root.add(seg);
      addCollider(`perimeter-${i}`, (x1 + x2) / 2, (z1 + z2) / 2, 0.95, len / 2, angle);
    }
    const lampPositions = [
      [s(-6), s(65)],
      [s(6), s(65)],
      [s(-6), s(52)],
      [s(6), s(52)],
      [s(-6), s(36)],
      [s(6), s(36)],
      [s(-6), s(22)],
      [s(6), s(22)],
      [s(-40), s(24)],
      [s(-40), s(4)],
      [s(-40), s(-14)],
      [s(-22), s(-29)],
      [s(0), s(-29)],
      [s(18), s(-29)],
      [s(20), s(-12)],
      [s(20), s(10)],
      [s(20), s(34)],
      [s(52), s(41)],
      [s(91), s(24)],
      [s(91), s(-4)],
      [s(91), s(-24)],
      [s(-55), s(35)],
      [s(-70), s(35)],
      [s(32), s(-54)],
      [s(32), s(-32)],
      [s(-96), s(-62)],
      [s(-96), s(-30)],
      [s(-96), s(2)],
      [s(-96), s(30)],
      [s(-76), s(-72)],
      [s(-40), s(-72)],
      [s(42), s(-72)],
      [s(82), s(-72)],
      [s(-68), s(-41)],
      [s(-42), s(-41)]
    ];
    for (const [lx, lz] of lampPositions) {
      const pole = makeBox(0.4, 8.2, 0.4, matSteel, true, false);
      pole.position.set(lx, 4.1, lz);
      const arm = makeBox(1.8, 0.28, 0.35, matSteel, true, false);
      arm.position.set(lx, 8.1, lz);
      const head = makeBox(1.2, 0.35, 0.8, matWindowLit, false, false);
      head.position.set(lx, 7.9, lz);
      root.add(pole, arm, head);
    }
    const propClusters = [
      [-24, 114],
      [24, 114],
      [-34, 92],
      [32, 98],
      [35, 34],
      [35, 16],
      [35, -6],
      [24, -30],
      [-28, -68],
      [28, -68],
      [24, -108],
      [-38, 92],
      [34, 96],
      [-146, 36],
      [-152, 8],
      [146, 86]
    ];
    propClusters.forEach(([px, pz], idx) => addPropCluster(px, pz, idx, true));
    {
      const treePositions = [];
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const isClearOutsideBase = (x, z, pad) => !isPointInsideBase(x, z) && !isPointInsideBase(x + pad, z) && !isPointInsideBase(x - pad, z) && !isPointInsideBase(x, z + pad) && !isPointInsideBase(x, z - pad);
      const isInsideFringeInset = (x, z, pad) => isPointInsideFringe(x, z) && isPointInsideFringe(x + pad, z) && isPointInsideFringe(x - pad, z) && isPointInsideFringe(x, z + pad) && isPointInsideFringe(x, z - pad);
      for (let attempt = 0;attempt < 5600 && treePositions.length < 450; attempt++) {
        const tx = (rand() - 0.5) * s(272);
        const tz = (rand() - 0.5) * s(212);
        if (!isInsideFringeInset(tx, tz, 4.5))
          continue;
        if (!isClearOutsideBase(tx, tz, 6.2))
          continue;
        if (Math.abs(tx) < 20 && tz > s(70))
          continue;
        let tooClose = false;
        for (let j = Math.max(0, treePositions.length - 48);j < treePositions.length; j++) {
          const dx = treePositions[j][0] - tx;
          const dz = treePositions[j][1] - tz;
          if (dx * dx + dz * dz < 46) {
            tooClose = true;
            break;
          }
        }
        if (tooClose)
          continue;
        const scale = 1.05 + rand() * 0.9;
        const isAutumn = rand() < 0.18 ? 1 : 0;
        treePositions.push([tx, tz, scale, isAutumn]);
      }
      const trunkGeo = trackGeo(new THREE.BoxGeometry(1.3, 4.2, 1.3));
      const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 5520423, roughness: 0.92, flatShading: true }));
      const crownLowGeo = trackGeo(new THREE.ConeGeometry(4, 7.6, 6));
      const crownTopGeo = trackGeo(new THREE.DodecahedronGeometry(2.8, 0));
      const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.86, flatShading: true }));
      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
      const crownsLow = new THREE.InstancedMesh(crownLowGeo, crownMat, treePositions.length);
      const crownsTop = new THREE.InstancedMesh(crownTopGeo, crownMat, treePositions.length);
      trunks.castShadow = true;
      trunks.receiveShadow = true;
      crownsLow.castShadow = true;
      crownsLow.receiveShadow = true;
      crownsTop.castShadow = true;
      crownsTop.receiveShadow = true;
      const dummy = new THREE.Object3D;
      const col = new THREE.Color;
      treePositions.forEach(([tx, tz, sTree, isAutumn], idx) => {
        dummy.position.set(tx, 2.05 * sTree, tz);
        dummy.scale.setScalar(sTree);
        dummy.rotation.y = idx * 0.7;
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(tx, 6 * sTree, tz);
        dummy.updateMatrix();
        crownsLow.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(tx, 9.8 * sTree, tz);
        dummy.updateMatrix();
        crownsTop.setMatrixAt(idx, dummy.matrix);
        if (isAutumn) {
          col.setHex(idx % 2 === 0 ? 13201438 : 14589736);
        } else {
          col.setHex(idx % 3 === 0 ? 3102758 : idx % 3 === 1 ? 4090416 : 5077560);
        }
        crownsLow.setColorAt(idx, col);
        crownsTop.setColorAt(idx, col);
      });
      trunks.instanceMatrix.needsUpdate = true;
      crownsLow.instanceMatrix.needsUpdate = true;
      crownsTop.instanceMatrix.needsUpdate = true;
      if (crownsLow.instanceColor)
        crownsLow.instanceColor.needsUpdate = true;
      if (crownsTop.instanceColor)
        crownsTop.instanceColor.needsUpdate = true;
      trunks.computeBoundingSphere();
      crownsLow.computeBoundingSphere();
      crownsTop.computeBoundingSphere();
      root.add(trunks, crownsLow, crownsTop);
      const bushCoords = [];
      for (let attempt = 0;attempt < 950 && bushCoords.length < 75; attempt++) {
        const bx = (rand() - 0.5) * s(270);
        const bz = (rand() - 0.5) * s(210);
        if (!isInsideFringeInset(bx, bz, 3))
          continue;
        if (!isClearOutsideBase(bx, bz, 3.5))
          continue;
        if (Math.abs(bx) < 18 && bz > s(72))
          continue;
        bushCoords.push([bx, bz, 0.8 + rand() * 0.7]);
      }
      if (bushCoords.length > 0) {
        const bushGeo = trackGeo(new THREE.DodecahedronGeometry(1.5, 0));
        const bushes = new THREE.InstancedMesh(bushGeo, matBush, bushCoords.length);
        bushes.castShadow = true;
        bushes.receiveShadow = true;
        bushCoords.forEach(([bx, bz, bScale], idx) => {
          dummy.position.set(bx, 0.7 * bScale, bz);
          dummy.scale.set(bScale * 1.25, bScale * 0.85, bScale * 1.25);
          dummy.rotation.set(0, idx * 0.85, 0);
          dummy.updateMatrix();
          bushes.setMatrixAt(idx, dummy.matrix);
        });
        bushes.instanceMatrix.needsUpdate = true;
        bushes.computeBoundingSphere();
        root.add(bushes);
      }
      const rockCoords = [];
      for (let attempt = 0;attempt < 950 && rockCoords.length < 55; attempt++) {
        const rx = (rand() - 0.5) * s(270);
        const rz = (rand() - 0.5) * s(210);
        if (!isInsideFringeInset(rx, rz, 3.5))
          continue;
        if (!isClearOutsideBase(rx, rz, 4.2))
          continue;
        if (Math.abs(rx) < 19 && rz > s(72))
          continue;
        rockCoords.push([rx, rz, 0.75 + rand() * 0.9]);
      }
      if (rockCoords.length > 0) {
        const rockGeo = trackGeo(new THREE.DodecahedronGeometry(2.4, 0));
        const rockMat = trackMat(new THREE.MeshStandardMaterial({ color: 7039073, roughness: 0.92, flatShading: true }));
        const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCoords.length);
        rocks.castShadow = true;
        rocks.receiveShadow = true;
        rockCoords.forEach(([rx, rz, rScale], idx) => {
          dummy.position.set(rx, 0.85 * rScale, rz);
          dummy.scale.set(rScale * 1.35, rScale * 0.8, rScale * 1.2);
          dummy.rotation.set(idx * 0.3, idx * 1.1, idx * 0.2);
          dummy.updateMatrix();
          rocks.setMatrixAt(idx, dummy.matrix);
        });
        rocks.instanceMatrix.needsUpdate = true;
        rocks.computeBoundingSphere();
        root.add(rocks);
      }
    }
    {
      const nodeGeo = trackGeo(new THREE.RingGeometry(0.95, 1.6, 16));
      nodeGeo.rotateX(-Math.PI / 2);
      for (const route of BASE_ROUTES) {
        const lineMat = trackMat(new THREE.LineBasicMaterial({ color: route.colorHex, transparent: true, opacity: 0.92 }));
        const pts = route.waypoints.map((wp) => new THREE.Vector3(wp.x, 0.45, wp.z));
        if (route.loop && pts.length > 1) {
          pts.push(pts[0].clone());
        }
        const lineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(pts));
        const line = new THREE.Line(lineGeo, lineMat);
        routeDebugGroup.add(line);
        const nodeMat = trackMat(new THREE.MeshBasicMaterial({ color: route.colorHex, side: THREE.DoubleSide }));
        for (const wp of route.waypoints) {
          const ring = new THREE.Mesh(nodeGeo, nodeMat);
          ring.position.set(wp.x, 0.46, wp.z);
          routeDebugGroup.add(ring);
        }
      }
    }
    return {
      root,
      routeDebugGroup,
      colliders,
      heliRotor,
      beacons,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
      }
    };
  }
  function buildLightUtilityJeep(matBody, matTrim, matTire, matGlass, matLight, trackGeo) {
    const g = new THREE.Group;
    const V = 1.42;
    const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15 * V, 0.85 * V, 4.25 * V)), matBody);
    chassis.position.y = 0.72 * V;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    const hood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.95 * V, 0.42 * V, 1.4 * V)), matTrim);
    hood.position.set(0, 1.15 * V, 1.25 * V);
    hood.castShadow = true;
    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.96 * V, 0.95 * V, 2.2 * V)), matTrim);
    canopy.position.set(0, 1.56 * V, -0.65 * V);
    canopy.castShadow = true;
    const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8 * V, 0.58 * V, 0.18 * V)), matGlass);
    windshield.position.set(0, 1.5 * V, 0.55 * V);
    windshield.rotation.x = -0.25;
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.46 * V, 0.46 * V, 0.38 * V, 8));
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.05 * V, 1.3 * V],
      [1.05 * V, 1.3 * V],
      [-1.05 * V, -1.3 * V],
      [1.05 * V, -1.3 * V]
    ]) {
      const w = new THREE.Mesh(wheelGeo, matTire);
      w.position.set(wx, 0.46 * V, wz);
      w.castShadow = true;
      g.add(w);
    }
    const headlightL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32 * V, 0.2 * V, 0.12 * V)), matLight);
    headlightL.position.set(-0.65 * V, 0.82 * V, 2.14 * V);
    const headlightR = headlightL.clone();
    headlightR.position.x = 0.65 * V;
    g.add(chassis, hood, canopy, windshield, headlightL, headlightR);
    return g;
  }
  function buildLightCargoTruck(matBody, matCanvas, matTire, matGlass, trackGeo) {
    const g = new THREE.Group;
    const V = 1.42;
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45 * V, 0.6 * V, 5.7 * V)), matBody);
    frame.position.y = 0.76 * V;
    frame.castShadow = true;
    const cab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35 * V, 1.48 * V, 1.85 * V)), matBody);
    cab.position.set(0, 1.64 * V, 1.78 * V);
    cab.castShadow = true;
    const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2 * V, 0.65 * V, 0.16 * V)), matGlass);
    glass.position.set(0, 1.82 * V, 2.72 * V);
    const bedCanvas = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38 * V, 1.72 * V, 3.5 * V)), matCanvas);
    bedCanvas.position.set(0, 1.86 * V, -1.08 * V);
    bedCanvas.castShadow = true;
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.5 * V, 0.5 * V, 0.4 * V, 8));
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.18 * V, 1.85 * V],
      [1.18 * V, 1.85 * V],
      [-1.18 * V, -0.5 * V],
      [1.18 * V, -0.5 * V],
      [-1.18 * V, -1.95 * V],
      [1.18 * V, -1.95 * V]
    ]) {
      const w = new THREE.Mesh(wheelGeo, matTire);
      w.position.set(wx, 0.5 * V, wz);
      w.castShadow = true;
      g.add(w);
    }
    g.add(frame, cab, glass, bedCanvas);
    return g;
  }
  function buildMpPatrolSuv(matWhite, matTire, matGlass, matRed, matMpDecal, trackGeo) {
    const g = new THREE.Group;
    const V = 1.42;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15 * V, 0.98 * V, 4.5 * V)), matWhite);
    body.position.y = 0.85 * V;
    body.castShadow = true;
    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.96 * V, 0.78 * V, 2.7 * V)), matGlass);
    cabin.position.set(0, 1.64 * V, -0.2 * V);
    cabin.castShadow = true;
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.98 * V, 0.18 * V, 2.6 * V)), matWhite);
    roof.position.set(0, 2.06 * V, -0.2 * V);
    roof.castShadow = true;
    const lightbar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2 * V, 0.22 * V, 0.4 * V)), matRed);
    lightbar.position.set(0, 2.22 * V, 0.1 * V);
    const decalL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1 * V, 0.48 * V, 1 * V)), matMpDecal);
    decalL.position.set(-1.1 * V, 0.88 * V, -0.1 * V);
    const decalR = decalL.clone();
    decalR.position.x = 1.1 * V;
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.46 * V, 0.46 * V, 0.34 * V, 8));
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.04 * V, 1.38 * V],
      [1.04 * V, 1.38 * V],
      [-1.04 * V, -1.38 * V],
      [1.04 * V, -1.38 * V]
    ]) {
      const w = new THREE.Mesh(wheelGeo, matTire);
      w.position.set(wx, 0.46 * V, wz);
      w.castShadow = true;
      g.add(w);
    }
    g.add(body, cabin, roof, lightbar, decalL, decalR);
    return g;
  }
  function buildForklift(matYellow, matTire, matSteel, trackGeo) {
    const g = new THREE.Group;
    const V = 1.32;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4 * V, 0.96 * V, 2 * V)), matYellow);
    body.position.set(0, 0.68 * V, -0.2 * V);
    body.castShadow = true;
    const cage = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18 * V, 1.18 * V, 1.18 * V)), matSteel);
    cage.position.set(0, 1.68 * V, -0.25 * V);
    cage.castShadow = true;
    const mast = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1 * V, 2.4 * V, 0.24 * V)), matSteel);
    mast.position.set(0, 1.4 * V, 0.88 * V);
    const prongL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16 * V, 0.1 * V, 1.2 * V)), matSteel);
    prongL.position.set(-0.34 * V, 0.24 * V, 1.45 * V);
    const prongR = prongL.clone();
    prongR.position.x = 0.34 * V;
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.3 * V, 0.3 * V, 0.25 * V, 8));
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-0.68 * V, 0.52 * V],
      [0.68 * V, 0.52 * V],
      [-0.68 * V, -0.82 * V],
      [0.68 * V, -0.82 * V]
    ]) {
      const w = new THREE.Mesh(wheelGeo, matTire);
      w.position.set(wx, 0.3 * V, wz);
      w.castShadow = true;
      g.add(w);
    }
    g.add(body, cage, mast, prongL, prongR);
    return g;
  }
  function buildShippingContainer(w, h, d, mat, trackGeo) {
    const g = new THREE.Group;
    const main = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    main.position.y = h / 2;
    main.castShadow = true;
    main.receiveShadow = true;
    const ribGeo = trackGeo(new THREE.BoxGeometry(w + 0.14, h * 0.88, 0.26));
    for (let z = -d * 0.38;z <= d * 0.38; z += d * 0.19) {
      const rib = new THREE.Mesh(ribGeo, mat);
      rib.position.set(0, h / 2, z);
      g.add(rib);
    }
    g.add(main);
    return g;
  }

  // src-port/game/textures.ts
  var THREE2 = globalThis.THREE;
  function makeCanvasTexture(width, height, draw, maxAnisotropy, repeat) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    draw(ctx, width, height);
    const tex = new THREE2.CanvasTexture(canvas);
    tex.colorSpace = THREE2.SRGBColorSpace;
    tex.anisotropy = Math.min(maxAnisotropy, 8);
    if (repeat) {
      tex.wrapS = THREE2.RepeatWrapping;
      tex.wrapT = THREE2.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
    return tex;
  }
  function createProceduralTextures(maxAnisotropy) {
    const all = [];
    const track = (t) => {
      all.push(t);
      return t;
    };
    const paradeGround = track(makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = "#8b8378";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(55,50,44,0.28)";
      ctx.lineWidth = 3;
      for (let i = 0;i <= 8; i++) {
        const p = i / 8 * w;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }
      for (let i = 0;i < 1800; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.035)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
      }
      ctx.strokeStyle = "rgba(242,238,228,0.86)";
      ctx.lineWidth = 10;
      ctx.strokeRect(54, 54, w - 108, h - 108);
      ctx.lineWidth = 5;
      ctx.strokeRect(86, 86, w - 172, h - 172);
      const cx = w / 2;
      const cy = h / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 185, 0, Math.PI * 2);
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 152, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = "rgba(242,238,228,0.88)";
      ctx.beginPath();
      const outerR = 128;
      const innerR = 52;
      for (let i = 0;i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0)
          ctx.moveTo(x, y);
        else
          ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }, maxAnisotropy));
    const helipad = track(makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = "#6c6e72";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(30,32,36,0.32)";
      ctx.lineWidth = 4;
      for (let i = 0;i <= 6; i++) {
        const p = i / 6 * w;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }
      ctx.strokeStyle = "#e5e3dc";
      ctx.lineWidth = 14;
      ctx.strokeRect(48, 48, w - 96, h - 96);
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(cx, cy, 310, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#f5f4f0";
      const barW = 46;
      const barH = 290;
      ctx.fillRect(cx - 125, cy - barH / 2, barW, barH);
      ctx.fillRect(cx + 125 - barW, cy - barH / 2, barW, barH);
      ctx.fillRect(cx - 125, cy - 24, 250, 48);
    }, maxAnisotropy));
    const motorpool = track(makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = "#4f5256";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 2500; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.04)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 5, 5);
      }
      ctx.strokeStyle = "rgba(235,235,228,0.82)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.24);
      ctx.lineTo(w * 0.36, h * 0.92);
      ctx.stroke();
      for (let i = 0;i < 7; i++) {
        const y = h * 0.26 + i * (h * 0.105);
        ctx.beginPath();
        ctx.moveTo(w * 0.36, y);
        ctx.lineTo(w * 0.14, y + h * 0.055);
        ctx.stroke();
      }
      for (let i = 0;i < 6; i++) {
        const y = h * 0.28 + i * (h * 0.11);
        ctx.beginPath();
        ctx.moveTo(w * 0.72, y);
        ctx.lineTo(w * 0.95, y);
        ctx.stroke();
      }
    }, maxAnisotropy));
    const medicalRoof = track(makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#9ca3af";
      ctx.lineWidth = 14;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#f9fafb";
      ctx.fillRect(w * 0.25, h * 0.25, w * 0.5, h * 0.5);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(w * 0.42, h * 0.28, w * 0.16, h * 0.44);
      ctx.fillRect(w * 0.28, h * 0.42, w * 0.44, h * 0.16);
    }, maxAnisotropy));
    const medicalWall = track(makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#f3f4f6";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(w * 0.4, h * 0.2, w * 0.2, h * 0.6);
      ctx.fillRect(w * 0.2, h * 0.4, w * 0.6, h * 0.2);
    }, maxAnisotropy));
    const biohazardFlag = track(makeCanvasTexture(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#1f2421";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#d4a338";
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeStyle = "#d4a338";
      ctx.lineWidth = 12;
      for (let i = 0;i < 3; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38, 40, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#1f2421";
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d4a338";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
    }, maxAnisotropy));
    const greenFlag = track(makeCanvasTexture(256, 160, (ctx, w, h) => {
      ctx.fillStyle = "#3f5a36";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#c2a64b";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 34, 0, Math.PI * 2);
      ctx.stroke();
    }, maxAnisotropy));
    const asphalt = track(makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#3d4147";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 1400; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.04)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
    }, maxAnisotropy, [4, 4]));
    const grass = track(makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#536235";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 2000; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(116,132,64,0.18)" : i % 3 === 1 ? "rgba(68,78,40,0.18)" : "rgba(138,118,74,0.08)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 8, 8);
      }
    }, maxAnisotropy, [24, 24]));
    const sand = track(makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#b99364";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 1600; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(224,190,140,0.18)" : "rgba(128,96,58,0.14)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
      }
    }, maxAnisotropy, [4, 4]));
    const gravel = track(makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#79756d";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 2400; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(210,205,195,0.2)" : "rgba(40,38,34,0.22)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
    }, maxAnisotropy, [6, 6]));
    const mpSign = track(makeCanvasTexture(256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#1d2630";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#d4a338";
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = "#f3f4f6";
      ctx.font = "bold 68px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("MP", w / 2, h / 2 + 3);
    }, maxAnisotropy));
    const rangeTarget = track(makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#ece7dc";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
      ctx.fill();
    }, maxAnisotropy));
    const barracksRoofs = {};
    for (const num of ["01", "02", "03", "04", "05"]) {
      barracksRoofs[num] = track(makeCanvasTexture(512, 256, (ctx, w, h) => {
        ctx.fillStyle = "#3c4957";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(20,25,30,0.35)";
        ctx.lineWidth = 3;
        for (let x = 0;x < w; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "bold 116px monospace";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(num, w - 34, h / 2 + 4);
      }, maxAnisotropy));
    }
    return {
      paradeGround,
      helipad,
      motorpool,
      medicalRoof,
      medicalWall,
      biohazardFlag,
      greenFlag,
      asphalt,
      grass,
      sand,
      gravel,
      mpSign,
      rangeTarget,
      barracksRoofs,
      dispose: () => {
        all.forEach((t) => t.dispose());
      }
    };
  }

  // entry.ts
  globalThis.__PZ_STUDIO_ZONE3 = { buildMilitaryBaseWorld, createProceduralTextures, ZONES, PERIMETER_POINTS, PLAYER_SPAWN, POPULATION_TARGET, BASE_ROUTES, ROUTE_GROUPS };
})();

// [JOHNNY FIVE] Patient Zero — Zone 3 Military: independent base environment
// (ring road, barracks/HQ/motor pool/range/helipad) on shared engine mechanics.
// Recovery rebuild 2026-12-23: City street grid/parks/facades removed.
// Source: backups/zone1-city/index.html (Dec 10 backup, 9,594 lines,
// start-card label v1.0 — label retained, see character note below),
// sha256 180b9c48679ef8a975500f543e0fa7baff4ad4905e841f0b39bcc6feef718e6b
// Regenerate with: python3 tools/extract-city.py <backup index.html>
// What this is: the verbatim City CSS, HUD/menu markup and runtime script
// below, mounted in a shadow root and driven by the accepted P2-C engine.
// The engine owns the frame loop: City's requestAnimationFrame is captured
// and invoked from update(dt). Window listeners, timers and AudioContexts
// are tracked and disposed on unload/rollback. Locked values are asserted
// against ctx.locked at build; this definition carries NO locked-value
// config override (the engine rejects those). Backup literal cost key is
// `brutal: 60` (= Brute 60).
// Renderer correction ([ORIN] a804ce1): City does NOT create its own
// WebGL renderer/scene/camera. The adapter injects the engine-owned
// renderer/scene/camera (ctx.renderer/scene/camera) through the THREE
// proxy, so exactly one WebGL context is live while City is active.
// City's verbatim `new THREE.WebGLRenderer/Scene/PerspectiveCamera` calls
// receive the engine objects (renderer via a facade whose domElement is a
// placeholder, so the engine canvas is never moved into the shadow DOM).
// Teardown disposes City GPU objects, removes City scene children and
// restores renderer/camera/scene baseline state; it never disposes,
// force-loses or removes the engine renderer/canvas.
// Exact character transplant (Aaron, 2026-12-16): Aaron chose the
// exact Studio Zone 2 character over the earlier recreation. The
// player builder below is verbatim from the Studio Zone 2 export
// snapshot Dec 13, 2026 8:14:55 PM (Zone 2 v1.7) via
// tools/zone2-character-exact.js (hash-asserted in extract-city.py),
// with Zone 2's vein-pulse lines in syncAllMeshes. City's beacon
// pillar is removed: exact Zone 2 buildPlayerVisual has no beacon.
// Version label stays v1.0: this build is not the live v1.2 release.
// Zone 2 uniform features port (Aaron 2026-12-16): damage-direction arc,
// building LOS gunfire, police warning delay, vehicle unstuck/no-clip,
// radius 11 + tangential sliding, mutation highlight/denied feedback
// (no toast/popups), BRUTE/RUNNER labels, infect-miss ring pulse, wider
// flee radii, visible concrete/bollard map boundary. See
// docs/ZONE2_TO_CITY_FEATURE_AUDIT_2026-12-16.md + port report.
// Starting drivers 20 (Aaron 2026-12-16): City 117 foot civilians +
// 13 police + 20 drivers = 150. Matching Zone 2 composition is a
// recorded integration spec only — Studio/Residential not edited.
// See docs/CITY_DRIVERS_20_2026-12-16.md.
// Honest limit: City HUD/input/gameplay systems still live inside the
// adapter — that is the real game, not a mock — shared-module extraction
// of those systems is later work, and phone performance/feel (WP36/WP56)
// is NOT verified by this file.
(function (root) {
  'use strict';
  var MILITARY_CSS = "  :host{\n    --bg:#0b0f0c; --panel:rgba(10,16,12,.86); --line:rgba(140,255,170,.28);\n    --green:#57e389; --red:#ff5a4e; --amber:#ffc857;\n    --text:#eef7f0;\n  }\n  *{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}\n  :host{display:block;position:fixed;inset:0;margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--text);\n    font-family:\"Segoe UI\",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;\n    touch-action:none; overscroll-behavior:none; user-select:none; -webkit-user-select:none;}\n  #wrap{position:fixed;inset:0;}\n  #gl{position:absolute;inset:0;}\n  #gl canvas{display:block;width:100%;height:100%;}\n  #demoFade{position:absolute;inset:0;background:#0b0f0c;opacity:0;pointer-events:none;z-index:3;}\n  #errBox{position:absolute;top:70px;left:50%;transform:translateX(-50%);z-index:50;display:none;\n    background:#3a0f0c;border:1px solid #ff5a4e;color:#ffe1de;padding:10px 14px;border-radius:8px;\n    font-size:14px;max-width:90vw;text-align:center;}\n\n  #hud{position:absolute;top:0;left:0;right:0;padding:10px 178px 10px 12px;display:flex;gap:12px;align-items:flex-start;pointer-events:none;z-index:5;}\n  .bars{display:flex;flex-direction:column;gap:6px;width:236px;min-width:200px;flex:0 0 auto;}\n  .bar-row{display:flex;align-items:center;gap:6px;}\n  .bar-label{font-size:12px;font-weight:800;letter-spacing:.08em;width:78px;text-shadow:0 1px 3px #000;}\n  .bar-track{flex:1;height:16px;background:rgba(0,0,0,.6);border:1px solid var(--line);border-radius:4px;overflow:hidden;}\n  .bar-fill{height:100%;transition:width .25s ease;}\n  #lifeFill{background:linear-gradient(90deg,#c62f24,#ff6a55);width:100%;}\n  #bioFill{background:linear-gradient(90deg,#1f9d55,#7dff9e);width:0%;}\n  .bar-num{font-size:13px;font-weight:700;min-width:58px;text-align:right;text-shadow:0 1px 3px #000;white-space:nowrap;}\n  #stats{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;justify-content:flex-end;}\n  .chip{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:6px 10px;font-size:13px;font-weight:700;white-space:nowrap;}\n  .chip span{color:var(--green);}\n  #hudBtns{display:flex;gap:8px;pointer-events:auto;}\n  .hbtn{min-width:44px;min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid var(--line);\n    background:var(--panel);color:var(--text);font-size:14px;font-weight:700;cursor:pointer;}\n  .hbtn:active{transform:scale(.96);}\n  #minimapWrap{position:absolute;top:10px;right:12px;z-index:6;pointer-events:none;background:rgba(36,54,42,0.40);border:1px solid rgba(125,255,158,0.42);border-radius:8px;padding:6px;box-shadow:0 4px 16px rgba(0,0,0,0.35);}\n  .chip.threat span{color:var(--amber);}\n  .chip.threat[data-lvl=\"0\"] span{color:var(--green);}\n  .chip.threat[data-lvl=\"1\"] span{color:#9fc2ff;}\n  .chip.threat[data-lvl=\"2\"] span{color:var(--amber);}\n  .chip.threat[data-lvl=\"3\"] span{color:#ff9f43;}\n  .chip.threat[data-lvl=\"4\"] span{color:var(--red);}\n\n  #controls{position:absolute;inset:auto 0 0 0;display:flex;justify-content:space-between;align-items:flex-end;\n    padding:0 14px calc(14px + env(safe-area-inset-bottom));z-index:7;pointer-events:none;}\n  #joyBase{pointer-events:auto;position:relative;width:132px;height:132px;border-radius:50%;\n    background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.3);}\n  #joyBase::before{content:\"MOVE\";position:absolute;top:8px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;letter-spacing:.15em;color:rgba(255,255,255,.6);}\n  #joyKnob{position:absolute;left:50%;top:50%;width:58px;height:58px;border-radius:50%;\n    background:radial-gradient(circle at 35% 30%,#5b6b5e,#2c3830);border:2px solid rgba(255,255,255,.5);\n    transform:translate(-50%,-50%);box-shadow:0 4px 10px rgba(0,0,0,.5);}\n  #cluster{pointer-events:none;position:relative;width:232px;height:226px;}\n  .abtn{pointer-events:auto;position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.35);\n    color:#fff;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;\n    text-align:center;line-height:1.1;box-shadow:0 4px 12px rgba(0,0,0,.45);}\n  .abtn:active{transform:scale(.94);}\n  .abtn .cost{font-size:10.5px;font-weight:800;}\n  .abtn small{font-size:9px;font-weight:700;letter-spacing:.04em;opacity:.9;}\n  #btnInfect{right:4px;bottom:4px;width:92px;height:92px;font-size:15px;\n    background:radial-gradient(circle at 35% 30%,#3fae62,#14532d);border-color:#8dffb0;}\n  #btnGrenade{right:61px;bottom:168px;width:54px;height:54px;font-size:9px;\n    background:radial-gradient(circle at 35% 30%,#62b83a,#245914);border-color:#a8ff6b;}\n  #btnGrenade .cost{font-size:8.5px;margin-top:2px;color:#d9ffb8;}\n  #btnGrenade.on-cd,#btnGrenade.no-bio{filter:grayscale(.85) brightness(.65);border-color:rgba(255,255,255,.25);}\n  .mut{width:56px;height:56px;font-size:9px;}\n  /* Four mutation bubbles wrap in a tight ~102px arc hugging INFECT; GRENADE sits outside the arc between BRUTE and MUTATOR, near the top of the cluster */\n  #btnBrutal{right:18px;bottom:124px;background:radial-gradient(circle at 35% 30%,#b0402f,#6e1d12);}\n  #btnMutator{right:76px;bottom:109px;background:radial-gradient(circle at 35% 30%,#27a87a,#0e4f4c);}\n  #btnRunner{right:115px;bottom:63px;background:radial-gradient(circle at 35% 30%,#c98a2d,#7a4d12);}\n  #btnInfector{right:122px;bottom:4px;background:radial-gradient(circle at 35% 30%,#86a04a,#44591c);}\n  .mut.locked{filter:grayscale(1) brightness(.55);border-color:rgba(255,255,255,.2);}\n  .mut.locked .cost{color:#ffb3ab;}\n  .mut.ready{border-color:var(--green);box-shadow:0 0 0 2px rgba(87,227,137,.35),0 0 18px rgba(87,227,137,.55);animation:pulse 1.1s infinite;}\n  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}\n\n  .overlay{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;\n    background:rgba(4,8,5,.55);padding:16px;overflow:auto;}\n  .card{background:#101a12;border:1px solid var(--line);border-radius:14px;max-width:640px;width:100%;\n    padding:22px 22px 18px;box-shadow:0 18px 50px rgba(0,0,0,.65);margin:auto;}\n  .card h1{margin:0 0 4px;font-size:30px;}\n  .card h1 em{font-style:normal;color:var(--green);}\n  .card p{font-size:16px;line-height:1.55;color:#d7e6da;margin:8px 0;}\n  .card .rule{background:rgba(87,227,137,.1);border:1px solid var(--line);border-radius:8px;padding:10px 14px;font-size:15px;}\n  .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;margin:12px 0;font-size:15px;line-height:1.5;}\n  .grid b{color:var(--green);}\n  .bigbtn{display:block;width:100%;min-height:54px;margin-top:14px;border:none;border-radius:10px;cursor:pointer;\n    background:linear-gradient(180deg,#2fbf71,#1c7a44);color:#fff;font-size:19px;font-weight:800;}\n  .bigbtn:active{transform:scale(.98);}\n  /* Clean start screen */\n  #startOverlay{background:rgba(4,8,5,.24);}\n  .card.start-card{max-width:520px;text-align:center;padding:32px 28px 26px;background:rgba(16,26,18,.74);text-shadow:0 1px 4px rgba(0,0,0,.85);}\n  .card.start-card h1{font-size:34px;line-height:1.05;letter-spacing:.01em;}\n  .start-tagline{font-size:18px !important;line-height:1.5 !important;color:#eef7f0 !important;margin:14px auto 4px !important;max-width:38ch;}\n  .start-sub{font-size:15px !important;color:#b9cec0 !important;margin:6px auto 6px !important;max-width:42ch;}\n  .guidebtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin-top:10px;\n    border-radius:10px;cursor:pointer;background:rgba(14,24,17,.62);border:1px solid var(--line);\n    color:var(--text);font-size:17px;font-weight:800;}\n  .guidebtn:active{transform:scale(.98);}\n  .guidebtn:hover{background:rgba(87,227,137,.18);}\n  .start-hint{font-size:13px;color:#b2cbb9;margin:14px 0 0;}\n  /* Guide overlay */\n  #guideOverlay{z-index:30;background:rgba(4,8,5,.72);}\n  .card.guide-card{max-width:680px;max-height:calc(100dvh - 32px);overflow-y:auto;-webkit-overflow-scrolling:touch;}\n  .guide-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:4px;}\n  .guide-head h1{font-size:26px;margin:0;}\n  .guide-close{flex:0 0 auto;min-width:44px;min-height:44px;border-radius:8px;border:1px solid var(--line);\n    background:rgba(255,255,255,.06);color:var(--text);font-size:20px;font-weight:800;cursor:pointer;line-height:1;}\n  .guide-close:active{transform:scale(.96);}\n  .guide-card h2{font-size:16px;letter-spacing:.06em;text-transform:uppercase;color:var(--green);margin:20px 0 6px;}\n  .guide-card h2:first-of-type{margin-top:12px;}\n  .guide-card .rule{margin:8px 0;}\n  .kbd{background:#1d2b20;border:1px solid var(--line);border-bottom-width:3px;border-radius:5px;padding:0 6px;font-weight:700;font-size:13px;}\n  #overCard h1 em{color:var(--red);}\n  .hidden{display:none !important;}\n  @media (max-width:640px){\n    .grid{grid-template-columns:1fr;}\n    #hud{flex-wrap:wrap;gap:5px;padding:8px 136px 8px 8px;}\n    .bars{flex:1 1 100%;width:100%;max-width:236px;min-width:0;gap:4px;}\n    #stats{margin-left:0;width:100%;justify-content:flex-start;gap:4px;}\n    .chip{padding:4px 6px;font-size:11px;}\n    .hbtn{min-width:36px;min-height:34px;padding:4px 7px;font-size:11px;}\n    #hudBtns{gap:4px;width:100%;justify-content:flex-start;}\n    .bar-label{width:72px;font-size:11px;white-space:nowrap;} .bar-num{min-width:50px;font-size:11px;text-align:right;white-space:nowrap;}\n    #minimapWrap{top:8px;right:8px;padding:4px;}\n    #minimapCanvas{width:112px !important;height:80px !important;}\n    #minimapLegend{font-size:8px !important;gap:3px;}\n    #cluster{width:232px;height:226px;transform:scale(.84);transform-origin:bottom right;}\n    #joyBase{width:118px;height:118px;}\n    .card h1{font-size:25px;}\n  }\n  @media (max-width:900px) and (max-height:560px){\\n    #hud{padding:6px 150px 6px 8px;gap:6px;}\\n    .bars{width:190px;min-width:160px;}\\n    .bar-label{width:62px;font-size:11px;}\\n    .bar-num{min-width:48px;font-size:12px;}\\n    #stats{gap:5px;}\\n    .chip{padding:4px 7px;font-size:12px;}\\n    #hudBtns{gap:5px;flex-wrap:wrap;justify-content:flex-end;}\\n    .hbtn{min-width:38px;min-height:38px;padding:5px 8px;font-size:12px;}\\n    #minimapWrap{top:6px;right:8px;padding:4px;transform:scale(.82);transform-origin:top right;}\\n  }\\n  @media (prefers-reduced-motion:reduce){ .mut.ready{animation:none;} }\n  #dmgDirWrap{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden;opacity:0;}\n  #dmgDirArrow{position:absolute;left:50%;top:50%;width:150px;height:68px;margin-left:-75px;margin-top:-34px;\n    border-radius:50%;background:radial-gradient(ellipse at 50% 15%, rgba(255,58,46,.88) 0%, rgba(255,48,36,.42) 48%, rgba(255,40,30,0) 74%);\n    box-shadow:0 -10px 26px rgba(255,54,42,.55);transform-origin:50% 50%;}\n  .mut.denied{animation:denyShake .32s ease;border-color:#ff5a4e !important;box-shadow:0 0 12px rgba(255,90,78,.65) !important;}\n  @keyframes denyShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-3px)}}\n";
  var MILITARY_HTML = "<div id=\"wrap\">\n  <div id=\"gl\" aria-label=\"3D military base battlefield\"></div>\n  <div id=\"demoFade\" aria-hidden=\"true\"></div>\n  <div id=\"dmgDirWrap\" aria-hidden=\"true\"><div id=\"dmgDirArrow\"></div></div>\n  <div id=\"errBox\" role=\"alert\"></div>\n\n  <div id=\"hud\">\n    <div class=\"bars\">\n      <div class=\"bar-row\"><div class=\"bar-label\">\u2764 LIFE</div><div class=\"bar-track\"><div class=\"bar-fill\" id=\"lifeFill\"></div></div><div class=\"bar-num\" id=\"lifeNum\">100%</div></div>\n      <div class=\"bar-row\"><div class=\"bar-label\">\u2623 BIOMASS</div><div class=\"bar-track\"><div class=\"bar-fill\" id=\"bioFill\"></div></div><div class=\"bar-num\" id=\"bioNum\">0 / 100</div></div>\n    </div>\n    <div id=\"stats\">\n      <div class=\"chip threat\" id=\"threatChip\" data-lvl=\"0\">Threat <span id=\"threatNum\">Calm</span></div>\n      <div class=\"chip\">Humans <span id=\"humansNum\">150</span></div>\n      <div class=\"chip\">Infected <span id=\"infNum\">0</span></div>\n      <div id=\"hudBtns\">\n        <button class=\"hbtn\" id=\"btnGuideHud\" aria-label=\"Open guide\">\ud83d\udcd6 Guide</button>\n        <button class=\"hbtn\" id=\"btnView\" aria-label=\"Toggle camera view\">\ud83c\udfa5 1st Person</button>\n        <button class=\"hbtn\" id=\"btnSound\" aria-label=\"Toggle sound\">\ud83d\udd0a</button>\n        <button class=\"hbtn\" id=\"btnPause\">\u23f8 Pause</button>\n      </div>\n    </div>\n  </div>\n\n  <div id=\"minimapWrap\">\n    <canvas id=\"minimapCanvas\" width=\"140\" height=\"100\" style=\"display:block; border-radius:4px;\"></canvas>\n    <div id=\"minimapLegend\" style=\"display:flex; justify-content:space-between; font-size:9px; color:#eef7f0; margin-top:4px; font-weight:800; text-shadow:0 1px 2px rgba(0,0,0,0.95);\">\n      <span style=\"color:#ffd166\">\u25cf Civ</span>\n      <span style=\"color:#60a5fa\">\u25cf Pol</span>\n      <span style=\"color:#c084fc\">\u25cf SWAT</span>\n      <span style=\"color:#86efac\">\u25cf Mil</span>\n      <span style=\"color:#39ff14\">\u25cf Zom</span>\n    </div>\n  </div>\n\n  <div id=\"controls\">\n    <div id=\"joyBase\"><div id=\"joyKnob\"></div></div>\n    <div id=\"cluster\">\n      <button class=\"abtn mut locked\" id=\"btnBrutal\">BRUTE<span class=\"cost\">60</span></button>\n      <button class=\"abtn mut locked\" id=\"btnMutator\">MUTATOR<span class=\"cost\">50</span></button>\n      <button class=\"abtn mut locked\" id=\"btnRunner\">RUNNER<span class=\"cost\">40</span></button>\n      <button class=\"abtn mut locked\" id=\"btnInfector\">INFECTOR<span class=\"cost\">20</span></button>\n      <button class=\"abtn\" id=\"btnGrenade\">GRENADE<span class=\"cost\" id=\"grenadeCdTxt\">READY</span></button>\n      <button class=\"abtn\" id=\"btnInfect\">INFECT</button>\n    </div>\n  </div>\n\n  <div class=\"overlay\" id=\"startOverlay\">\n    <div class=\"card start-card\">\n      <h1>Patient Zero: <em>Biohazard</em></h1>\n      <p class=\"start-tagline\">Behind the wire, the base runs like clockwork \u2014 squads march the parade ground, Military Police hold the south gate, jeeps roll from the motor pool, and training echoes from the range. Then you slip inside.</p>\n      <p class=\"start-sub\">Turn barracks, checkpoint, helipad and headquarters against themselves: build your horde, earn Biomass, mutate your zombies, and break the base before its Sergeants rally the final holdout.</p>\n      <button class=\"bigbtn\" id=\"btnStart\">\u25b6 &nbsp;ENTER ZONE 3 \u2014 MILITARY BASE</button>\n      <button class=\"guidebtn\" id=\"btnGuide\" aria-label=\"Open the guide\">\ud83d\udcd6 &nbsp;GUIDE \u2014 HOW TO PLAY</button>\n      <p class=\"start-hint\">New here? Open the Guide first \u2014 controls, Biomass and mutations are all in there.</p>\n      <p class=\"start-hint\" style=\"margin-top:6px;opacity:.75;\">v1.8</p>\n    </div>\n  </div>\n\n  <div class=\"overlay hidden\" id=\"guideOverlay\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"guideTitle\">\n    <div class=\"card guide-card\">\n      <div class=\"guide-head\">\n        <h1 id=\"guideTitle\">\ud83d\udcd6 <em style=\"font-style:normal;color:var(--green)\">GUIDE</em></h1>\n        <button class=\"guide-close\" id=\"btnGuideClose\" aria-label=\"Close guide\">\u2715</button>\n      </div>\n      <p>Everything you need to know \u2014 how the outbreak starts, the controls, Biomass, and mutations.</p>\n\n      <h2>How it starts</h2>\n      <p><b>The base is awake and ordered.</b> Unarmed personnel move between brick barracks, Sergeants march squads across the parade ground, Military Police guard the checkpoint, soldiers train at the range and obstacle course, and jeeps circle the ring road past the motor pool, fuel depot, medical station and helipad. You are just walking along like everyone else \u2014 nobody knows what you are. Walk around as long as you like: nothing attacks you, and nobody runs from you.</p>\n      <p class=\"rule\"><b>Then you infect your first person.</b> The moment you do, everyone who sees it <b>freaks out</b> \u2014 unarmed personnel scream, throw their arms up and run, panic spreads from person to person down the street, and only then do police turn hostile and the outbreak escalation begin. Infect <b>unarmed personnel first</b> (+2 Biomass each) to build your horde.</p>\n      <p class=\"rule\"><b>You only control the main character.</b> Your zombies are never controlled directly \u2014 infect people, mutate them, and they fan out in a pack as your autonomous army. <b>Every zombie infects on contact and never attacks or kills humans</b> \u2014 even a Standard Zombie turns anyone it touches straight into another Standard Zombie (and a quick green Biomass burst marks every turn).</p>\n      <p>As your horde grows, the people already on base change role to fight you \u2014 citizens become police, then police become soldiers (see Escalation below). Nobody new ever arrives on foot. Keep your Life bar alive and take the base.</p>\n\n      <h2>Controls</h2>\n      <div class=\"grid\">\n        <div>\ud83d\udeb6 <b>Move</b> \u2014 left joystick (or <span class=\"kbd\">W A S D</span>) \u2014 camera follows you</div>\n        <div>\ud83c\udfa5 <b>Camera</b> \u2014 tap the <b>\ud83c\udfa5 button</b> (or <span class=\"kbd\">V</span>) to switch between <b>3rd Person</b> follow view and <b>1st Person</b> through your character's eyes \u2014 same controls in both</div>\n        <div>\ud83e\udda0 <b>Infect</b> \u2014 big green button (or <span class=\"kbd\">Space</span>) next to a human \u2014 or next to a <b>moving car</b> to turn its driver (see below)</div>\n        <div>\ud83d\udca3 <b>Grenade</b> \u2014 green bubble (or <span class=\"kbd\">G</span>) \u2014 spends <b>5 Biomass</b> (4s cooldown) to throw a Biomass grenade ahead that bursts and leaves a lingering <b>toxic gas cloud</b> infecting humans and drivers inside it</div>\n      </div>\n\n      <h2>Biomass</h2>\n      <p>Your meter holds up to <b>100</b>. What an infection pays depends on <b>who lands it</b> \u2014 you and your evolved classes (Infector, Runner, Brute) earn the full rate; a regular Standard Zombie earns less:</p>\n      <div class=\"grid\">\n        <div>\ud83e\uddcd Civilian <b>+2</b> Biomass \u00b7 <b>+1</b> from a Standard Zombie</div>\n        <div>\ud83d\udc6e Police <b>+4</b> Biomass \u00b7 <b>+3</b> from a Standard Zombie</div>\n        <div>\ud83d\ude94 SWAT <b>+5</b> Biomass \u00b7 <b>+4</b> from a Standard Zombie</div>\n        <div>\ud83e\ude96 Military <b>+6</b> Biomass \u00b7 <b>+5</b> from a Standard Zombie</div>\n        <div>\ud83d\udd12 Mutation bubbles stay <b>locked</b> until you can afford them, then light up green</div>\n        <div>\ud83c\udfaf <b>Mutation range:</b> a Standard Zombie must be inside your green ring (72 range) to mutate \u2014 stand close to your horde, or the mutation will not fire</div>\n      </div>\n\n      <h2>Mutations</h2>\n      <div class=\"grid\">\n        <div>\ud83e\udda0 <b>Infector \u2014 20 \u00b7 30 health</b> stands upright like the person it was \u2014 long claws, glowing Biomass sacs on its back and shoulders, exposed ribs and spine spurs (no tongue, no tail). Mutating Infector automatically launches arcing <b>Biomass grenades</b> at the nearest group of humans every few seconds, and its touch <b>infects</b> anyone it reaches \u2014 every human caught inside a grenade's detonation ring or lingering <b>toxic gas cloud</b> turns into a zombie</div>\n        <div>\ud83c\udfc3 <b>Runner \u2014 40 \u00b7 THE STRIDER \u00b7 30 health</b> the tall distance-runner form: mottled cracked skin webbed with glowing Biomass veins, raw muscle showing through torn patches, bone spikes at the shoulders, elbows, knees and heels, flat grip feet, and glowing lung sacs down its back. Its advantage is <b>TIRELESS CHASE</b> \u2014 the longer it stays locked onto one target, the faster it gets (watch the sacs flare), until nobody can outrun it. It still leaps at targets up close \u2014 and anyone it catches is <b>infected and turned</b>, never killed</div>\n        <div>\ud83d\udc79 <b>BRUTE \u2014 60 \u00b7 60 health</b> huge <b style=\"color:#ff8a7a\">red</b> tank \u2014 pulsing green Biomass veins, one oversized claw arm, a spiked shoulder growth, back spikes, exposed ribs and overgrowth, heavy feet that crack the ground (all grown \u2014 no armor plates). It never jumps: it throws <b>both fists overhead</b> and slams them down. It actively hunts and slams <b>all vehicles</b> (civilian cars, squad cars, SWAT vans, jeeps and roadblocks) \u2014 <b>three slams destroy any vehicle</b> in a fiery <b>explosion</b>, leaving a <b>burning, smoking wreck</b> that blocks the road and panics nearby civilians; its burst ring damages civilians first before turning them, and deals heavy lethal damage to armed police, SWAT and military</div>\n      </div>\n\n      <h2>Turning drivers \u2014 and whole crews</h2>\n      <p class=\"rule\">\ud83d\ude97 <b>Drivers can be turned too.</b> Walk up to a car that's still <b>driving</b> and press <b>INFECT</b>: the car brakes to a stop at the curb, the driver climbs out <b>already turned</b> \u2014 a new zombie for your horde \u2014 and immediately starts chasing people down. An <b>Infector's Biomass grenade</b> does the same thing: if the detonation catches a moving car, its driver comes out turned. A turned driver pays out as a civilian infection. (Parked cars and cars whose drivers already fled have nobody inside to turn.)</p>\n      <p class=\"rule\">\ud83d\ude93 <b>Response vehicles carry crews \u2014 and crews can be turned.</b> Press <b>INFECT</b> beside a <b>squad car</b>, a <b>SWAT van</b> or a <b>military jeep</b>, or land an Infector's <b>Biomass grenade</b> on one, and it stops dead where it stands: a squad car puts out <b>TWO officers</b>, a jeep puts out its <b>driver AND gunner</b>, and a SWAT van turns its <b>driver plus any SWAT officers still inside</b> \u2014 every one a new zombie for your horde, paying the full rate for their kind.</p>\n\n      <h2>HUD counters &amp; threat</h2>\n      <p class=\"rule\"><b>Humans</b> is a true count of every living person in the city \u2014 people on foot, drivers still in their cars, and the crews inside squad cars, SWAT vans and jeeps. It starts at exactly <b>150</b> and counts <b>down</b> by one for every person infected, including a turned driver or a turned crew \u2014 when crews deploy on foot or climb out turned, each person is counted exactly once, never twice. Nobody is ever replaced or added: once someone is turned they are gone for good, and role conversions (below) do not change the count. <b>Infected</b> starts at <b>0</b> and counts <b>up</b> with every infection. <b>Threat</b> is the small indicator next to them: <b>Calm \u2192 Moderate \u2192 High \u2192 Moderately High \u2192 Severe</b>, rising as your infected count grows.</p>\n\n      <h2>Escalation \u2014 how the base answers</h2>\n      <p>The more people you infect, the harder the base pushes back. Watch the <b>Threat</b> indicator at the top of the screen \u2014 it rises through Moderate, High, Moderately High and Severe as your infected count grows. Nobody new spawns at any stage: people already on base convert to stronger roles where they stand:</p>\n      <div class=\"grid\">\n        <div>\ud83d\ude31 <b>Panic (first infection)</b> \u2014 unarmed personnel scream and scatter, drivers floor it or abandon their cars, and police turn hostile. Tip: keep infecting <b>civilians first</b> to build Biomass and numbers</div>\n        <div>\ud83d\ude10 <b>Moderate (10 infected)</b> \u2014 up to <b>6 civilians convert to police officers</b> where they stand and start fighting back (foot police shoot at you and your zombies)</div>\n        <div>\ud83d\ude94 <b>High (20 infected)</b> \u2014 up to <b>4 more civilians convert to police</b> and up to <b>3 civilians convert to SWAT</b>, plus <b>+2 squad cars</b> (putting 2 officers on foot) and <b>+2 armoured SWAT vans</b> converted from traffic (each stops, opens its rear doors and deploys up to <b>4 SWAT officers</b>)</div>\n        <div>\ud83e\ude96 <b>Moderately High (30 infected)</b> \u2014 SWAT converts up to <b>4 civilians + 2 police</b> and military converts up to <b>6 civilians + 5 police</b>, plus <b>+4 military jeeps</b> converted from traffic (each with a rotating gunner firing mounted <b>machine gun</b> bursts at you <b>and</b> your zombies) and <b>+1 SWAT van</b></div>\n        <div>\ud83d\udea8 <b>Severe (40 infected)</b> \u2014 <b>55% of remaining on-foot people (civilians and police officers) convert to military soldiers</b> (SWAT stay SWAT and are not converted), <b>55% of remaining vehicles</b> \u2014 parked and moving alike \u2014 become hunting military jeeps, and <b>roadblocks</b> go up across key intersections (crews hold position beside parked SWAT vans and jeeps \u2014 route around or smash through)</div>\n      </div>\n      <p class=\"rule\"><b>Fixed population \u2014 exactly 150 humans.</b> The city starts with exactly <b>150 humans</b> and <b>no one new ever spawns</b>. Escalation is conversions only: the same people change role as Threat rises. <b>Winning:</b> when the <b>Humans counter reaches zero</b> \u2014 every person turned or gone \u2014 the district is yours. If your Life bar empties, the horde scatters \u2014 stay behind your army and let it do the fighting.</p>\n\n      <h2>The living base</h2>\n      <div class=\"grid\">\n        <div>\ud83d\udeb6 <b>Sidewalks &amp; crosswalks</b> \u2014 civilians stroll the sidewalks, wait at corners for the walk signal, and cross the street on the crosswalks</div>\n        <div>\ud83d\udea6 <b>Traffic lights</b> \u2014 lights cycle red \u00b7 yellow \u00b7 green at the main intersections, and the walk signals follow them</div>\n        <div>\ud83d\ude97 <b>Real traffic</b> \u2014 cars drive on the right, stop at red lights, stop signs and Severe roadblocks, queue behind each other with their brake lights on, and blink an indicator before they turn</div>\n        <div>\ud83c\udf33 <b>Street life</b> \u2014 parked cars at the curb, trees, benches, street lamps and lit storefront signs (cafe, bakery, pharmacy\u2026)</div>\n        <div>\ud83c\udfde\ufe0f <b>Elmwood Park</b> \u2014 a real park with grass, crossing paths, a pond, a fountain, a playground, benches and flower beds \u2014 and people strolling through it</div>\n      </div>\n      <p class=\"rule\"><b>Then it all breaks down.</b> The moment the outbreak starts, drivers panic \u2014 some floor it and run the lights, others abandon their cars at the curb with the hazards blinking \u2014 and pedestrians scatter off the sidewalks screaming.</p>\n\n      <h2>Combat numbers</h2>\n      <div class=\"grid\">\n        <div>\ud83d\udd2b <b>Police handgun \u2014 single shot (every 0.50s), 3 damage</b> per hit</div>\n        <div>\ud83d\udd2b <b>SWAT submachine gun \u2014 rapid 5-round bursts, 4 damage</b> per bullet that hits</div>\n        <div>\ud83d\udd2b <b>Military foot rifle \u2014 sustained 5-round automatic bursts, 5 damage</b> per bullet that hits</div>\n        <div>\ud83d\udd25 <b>Jeep mounted machine gun \u2014 rotating gunner sprays 6-round bursts, 6 damage</b> per bullet at you or your zombies</div>\n        <div>\ud83e\udddf <b>Standard Zombie \u2014 20 health</b> (7 police hits, 5 SWAT bullets, 4 rifle bullets, or 4 MG bullets to drop one)</div>\n        <div>\ud83e\udda0 <b>Infector \u2014 30 health</b> \u00b7 \ud83c\udfc3 <b>Runner \u2014 30 health</b> \u00b7 \ud83d\udc79 <b>Brute \u2014 60 health</b></div>\n        <div>\ud83e\udda0 <b>All zombies infect, never kill</b> \u2014 Standard Zombies, Infectors, Runners and Brutes all infect humans on contact (each turn triggers a brief green Biomass burst)</div>\n        <div>\ud83d\udca5 <b>Brute vs vehicles</b> \u2014 exactly <b>three</b> slams destroy a squad car, SWAT van, jeep or roadblock with an <b>explosion</b>, leaving a persistent <b>burning, smoking wreck</b> obstacle</div>\n      </div>\n\n      <p class=\"rule\">\ud83e\ude96 <b>v1.8 responders:</b> police wear the Military Police (MP) vest and cap, soldiers wear full camo with MP6 rifles (Sergeants wear a black beret with gold chevrons), and military jeeps are army brownish-green with a white star on the hood, a driver, and a standing rear gunner.</p>\n      <h2>Good to know</h2>\n      <p class=\"rule\"><b>Buildings fade automatically.</b> Walk behind or right in front of a building and it turns see-through, and a green YOU label shows above your character \u2014 so you can always tell where you are.</p>\n\n      <button class=\"bigbtn\" id=\"btnGuideDone\">\u2713 &nbsp;GOT IT \u2014 CLOSE GUIDE</button>\n      <p style=\"text-align:center;font-size:13px;color:#8fa896;margin:12px 0 0;\">v1.8</p>\n    </div>\n  </div>\n\n  <div class=\"overlay hidden\" id=\"overOverlay\">\n    <div class=\"card\" id=\"overCard\">\n      <h1 id=\"overTitle\">YOU <em>FELL</em></h1>\n      <p id=\"overText\"></p>\n      <div class=\"grid\">\n        <div>\ud83e\udddf Total infected: <b id=\"finalInf\">0</b></div>\n        <div>\u2623 Biomass earned: <b id=\"finalBio\">0</b></div>\n        <div>\ud83d\udc79 Brutes made: <b id=\"finalBrutal\">0</b></div>\n        <div>\u23f1 Time survived: <b id=\"finalTime\">0:00</b></div>\n      </div>\n      <button class=\"bigbtn\" id=\"btnRestart\">\u21bb &nbsp;PLAY AGAIN</button>\n    </div>\n  </div>\n</div>\n";

  // ---- Verbatim City runtime (only the env bindings above it are new) ----
  function cityRuntime(env) {
    var window = env.window, document = env.document, THREE = env.THREE;
    var requestAnimationFrame = env.requestAnimationFrame;
    var cancelAnimationFrame = env.cancelAnimationFrame;
    var setTimeout = env.setTimeout, setInterval = env.setInterval;
    var clearTimeout = env.clearTimeout, clearInterval = env.clearInterval;
    var performance = env.performance;
"use strict";
window.addEventListener('error', function(e){
  var b=document.getElementById('errBox'); if(!b) return;
  b.style.display='block'; b.textContent='Something hit a snag loading the 3D view: '+(e.message||'error')+'. Try reloading the page.';
});
/* ============================================================
   ZOMBIE INFECTION — 3D playable prototype (Three.js / WebGL)
   You control ONLY the main character. Zombies are autonomous.
   Game logic runs in the original 2D world coords (2600 x 1800);
   rendering maps them into a 3D city the camera follows through.
   ============================================================ */
var WORLD = { w: 6600, h: 4600 }; /* Zone3 v2: bigger than Residential 5100x3660 */
var SCALE = 0.045;
function to3X(x){ return (x - WORLD.w/2) * SCALE; }
function to3Z(y){ return (y - WORLD.h/2) * SCALE; }
/* ---- Living-city street network (shared by rendering, traffic & pedestrians) ---- */
/* Independent base road network: perimeter ring road + center spur to HQ/gate.
   No city street grid. */
var ROAD_XS = [474, 1230, 2016, 3300, 4025, 6005]; /* Studio corridors exact */
var ROAD_YS = [154, 1031, 1711, 2481, 3479, 4295]; /* Studio corridors exact */
/* ---- Elmwood Park: one big block in the south-east district,
   bordered by the roads at x 3260 / 3900 and y 2280 / 2880. No buildings
   and no through-road inside it — grass, paths, a pond and a fountain. ---- */
var PARK = { x: -9000, y: -9000, w: 1, h: 1 }; /* no parks on base */
PARK.cx = PARK.x + PARK.w / 2; PARK.cy = PARK.y + PARK.h / 2;
var PARK_POND = { x: PARK.cx - 98, y: PARK.cy, rx: 64, ry: 42 };
var PARK_FOUNTAIN = { x: PARK.cx, y: PARK.cy, r: 30 };
function isInPark(x, y, pad){
  pad = pad || 0;
  return x > PARK.x - pad && x < PARK.x + PARK.w + pad && y > PARK.y - pad && y < PARK.y + PARK.h + pad;
}
/* ---- Willow Park: second park spanning two north-west blocks between
   roads x 1060 / 1940 and y 600 / 1020 (~1.365x Elmwood's area).
   The x=1500 segment through the park is closed to vehicles and turned
   into the north-south gravel park path. ---- */
var PARK2 = { x: -9000, y: -9000, w: 1, h: 1 };
PARK2.cx = PARK2.x + PARK2.w / 2; PARK2.cy = PARK2.y + PARK2.h / 2;
var PARK2_POND = { x: PARK2.cx - 148, y: PARK2.cy, rx: 82, ry: 48 };
var PARK2_FOUNTAIN = { x: PARK2.cx, y: PARK2.cy, r: 35 };
function isInPark2(x, y, pad){
  pad = pad || 0;
  return x > PARK2.x - pad && x < PARK2.x + PARK2.w + pad && y > PARK2.y - pad && y < PARK2.y + PARK2.h + pad;
}
var ROAD_HALF = 68, LANE_OFF = 24, SW_OFF = 95, SW_W = 54;
var cityTime = 0;
var INT = [];
(function(){
  for (var c = 0; c < ROAD_XS.length; c++) for (var r = 0; r < ROAD_YS.length; r++){
    INT.push({ x: ROAD_XS[c], y: ROAD_YS[r], col: c, row: r,
      type: ((c + r) % 2 === 0 || c === 3) ? 'light' : 'stop',
      offset: ((c * 3 + r * 5) % 5) * 1.7, key: c + ',' + r, viz: null });
  }
})();
function findInter(x, y){ for (var i = 0; i < INT.length; i++) if (INT[i].x === x && INT[i].y === y) return INT[i]; return null; }
var LIGHT_CYCLE = 16;
function lightState(axis, inter){
  if (!inter || inter.type !== 'light') return 'green';
  var t = (cityTime + inter.offset) % LIGHT_CYCLE; if (t < 0) t += LIGHT_CYCLE;
  if (axis === 'NS') return t < 6 ? 'green' : (t < 7.5 ? 'yellow' : 'red');
  return (t >= 8 && t < 14) ? 'green' : ((t >= 14 && t < 15.5) ? 'yellow' : 'red');
}
/* Pedestrians moving north-south cross horizontal roads on the NS phase;
   pedestrians moving east-west cross vertical roads on the EW phase. */
function walkAllowed(moveAxis, inter){
  if (!inter || inter.type !== 'light') return true;
  return lightState(moveAxis, inter) === 'green';
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var buildings = [];
(function buildMilitaryData(){
  function add(x,y,w,h,height,color,label){ buildings.push({x:x,y:y,w:w,h:h,tone:30,win:0.5,height:height,hue:0,color:color,label:label}); }
  /* 151 Studio colliders exact, transformed */
  add(2960,594,680,393,6,0x7a7a72,''); /* hq-main */
  add(3122,1391,66,57,6,0x7a7a72,''); /* hq-shed--9.620000000000001 */
  add(3412,1391,66,57,6,0x7a7a72,''); /* hq-shed-9.620000000000001 */
  add(2966,1493,53,20,6,0x7a7a72,''); /* hq-bar--20.35 */
  add(3045,1493,53,20,6,0x7a7a72,''); /* hq-bar--15.17 */
  add(3503,1493,53,20,6,0x7a7a72,''); /* hq-bar-15.17 */
  add(3582,1493,53,20,6,0x7a7a72,''); /* hq-bar-20.35 */
  add(3706,1135,54,94,6,0x7a7a72,''); /* hq-jeep */
  add(2840,1132,54,100,6,0x7a7a72,''); /* hq-mp-suv */
  add(2392,920,54,51,6,0x7a7a72,''); /* comms-crate--6.5-6.5 */
  add(2468,936,54,51,6,0x7a7a72,''); /* comms-crate--1.5-7.6 */
  add(2573,921,54,51,6,0x7a7a72,''); /* comms-crate-5.5-6.6 */
  add(2584,844,54,51,6,0x7a7a72,''); /* comms-crate-6.2-1.5 */
  add(2463,792,109,109,6,0x7a7a72,''); /* comms-tower */
  add(2401,736,97,85,6,0x7a7a72,''); /* comms-shed */
  add(854,249,1426,133,6,0x7a7a72,''); /* range-berm */
  add(970,911,76,29,6,0x7a7a72,''); /* range-bench-0 */
  add(1129,911,76,29,6,0x7a7a72,''); /* range-bench-1 */
  add(1288,911,76,29,6,0x7a7a72,''); /* range-bench-2 */
  add(1448,911,76,29,6,0x7a7a72,''); /* range-bench-3 */
  add(1607,911,76,29,6,0x7a7a72,''); /* range-bench-4 */
  add(1766,911,76,29,6,0x7a7a72,''); /* range-bench-5 */
  add(1926,911,76,29,6,0x7a7a72,''); /* range-bench-6 */
  add(2085,911,76,29,6,0x7a7a72,''); /* range-bench-7 */
  add(961,1223,94,199,6,0x7a7a72,''); /* obs-rig-0 */
  add(1162,1223,94,199,6,0x7a7a72,''); /* obs-rig-1 */
  add(1363,1223,94,199,6,0x7a7a72,''); /* obs-rig-2 */
  add(967,1549,82,20,6,0x7a7a72,''); /* obs-hurdle-0 */
  add(1168,1549,82,20,6,0x7a7a72,''); /* obs-hurdle-1 */
  add(1369,1549,82,20,6,0x7a7a72,''); /* obs-hurdle-2 */
  add(1749,1152,82,60,6,0x7a7a72,''); /* obs-aframe--99.9 */
  add(2057,1180,82,60,6,0x7a7a72,''); /* obs-aframe--79.55 */
  add(1861,1459,82,60,6,0x7a7a72,''); /* obs-aframe--92.5 */
  add(2113,1487,82,60,6,0x7a7a72,''); /* obs-aframe--75.85000000000001 */
  add(802,260,20,643,6,0x7a7a72,''); /* train-fence--164.65--135.05 */
  add(802,1154,20,559,6,0x7a7a72,''); /* train-fence--164.65--75.85000000000001 */
  add(1068,1448,20,531,6,0x7a7a72,''); /* train-fence--164.65--38.85 */
  add(2004,1434,20,559,6,0x7a7a72,''); /* train-fence--103.60000000000001--38.85 */
  add(2284,1154,20,559,6,0x7a7a72,''); /* train-fence--66.60000000000001--38.85 */
  add(2284,260,20,587,6,0x7a7a72,''); /* train-fence--66.60000000000001--96.2 */
  add(856,1996,248,160,6,0x7a7a72,''); /* barracks-01 */
  add(772,2304,248,160,6,0x7a7a72,''); /* barracks-02 */
  add(688,2611,248,160,6,0x7a7a72,''); /* barracks-03 */
  add(1471,2080,248,160,6,0x7a7a72,''); /* barracks-04 */
  add(1387,2416,248,160,6,0x7a7a72,''); /* barracks-05 */
  add(1542,2751,163,133,6,0x7a7a72,''); /* tent-0 */
  add(927,2793,163,133,6,0x7a7a72,''); /* tent-1 */
  add(619,2947,163,133,6,0x7a7a72,''); /* tent-2 */
  add(899,2989,163,133,6,0x7a7a72,''); /* tent-3 */
  add(1402,2947,163,133,6,0x7a7a72,''); /* tent-4 */
  add(1653,2989,163,133,6,0x7a7a72,''); /* tent-5 */
  add(647,3157,163,133,6,0x7a7a72,''); /* tent-6 */
  add(927,3198,163,133,6,0x7a7a72,''); /* tent-7 */
  add(1402,3157,163,133,6,0x7a7a72,''); /* tent-8 */
  add(1653,3198,163,133,6,0x7a7a72,''); /* tent-9 */
  add(2286,2648,284,254,6,0x7a7a72,''); /* medical-clinic */
  add(2610,2640,60,121,6,0x7a7a72,''); /* medical-van */
  add(1243,3663,266,136,6,0x7a7a72,''); /* fuel-tank-0 */
  add(1428,3751,266,136,6,0x7a7a72,''); /* fuel-tank-1 */
  add(1613,3839,266,136,6,0x7a7a72,''); /* fuel-tank-2 */
  add(1906,3742,118,106,6,0x7a7a72,''); /* fuel-pump */
  add(4999,591,181,287,6,0x7a7a72,''); /* helicopter */
  add(4898,1360,46,46,6,0x7a7a72,''); /* office-crate--7.4--3.33 */
  add(4986,1347,39,39,6,0x7a7a72,''); /* office-crate--1.85--4.44 */
  add(5207,1378,44,44,6,0x7a7a72,''); /* office-crate-12.950000000000001--2.22 */
  add(5296,1355,35,35,6,0x7a7a72,''); /* office-crate-18.5--4.07 */
  add(5404,1356,42,42,6,0x7a7a72,''); /* office-crate-25.900000000000002--3.7 */
  add(4623,1504,39,39,6,0x7a7a72,''); /* office-crate--25.900000000000002-5.920000000000001 */
  add(5378,1504,39,39,6,0x7a7a72,''); /* office-crate-24.05-5.920000000000001 */
  add(4599,1332,199,136,6,0x7a7a72,''); /* motorpool-office-booth */
  add(4502,1283,1062,23,6,0x7a7a72,''); /* motorpool-office-back */
  add(5009,1498,48,60,6,0x7a7a72,''); /* office-fork-0 */
  add(5275,1504,48,60,6,0x7a7a72,''); /* office-fork-17.575 */
  add(4800,1498,48,60,6,0x7a7a72,''); /* office-fork--13.875 */
  add(4522,2097,73,139,6,0x7a7a72,''); /* mp-cont-0 */
  add(4723,2097,73,139,6,0x7a7a72,''); /* mp-cont-1 */
  add(4925,2097,73,139,6,0x7a7a72,''); /* mp-cont-2 */
  add(5126,2097,73,139,6,0x7a7a72,''); /* mp-cont-3 */
  add(5327,2097,73,139,6,0x7a7a72,''); /* mp-cont-4 */
  add(5528,2097,73,139,6,0x7a7a72,''); /* mp-cont-5 */
  add(4666,2353,53,91,6,0x7a7a72,''); /* mp-jeep-w-0 */
  add(4666,2479,53,91,6,0x7a7a72,''); /* mp-jeep-w-1 */
  add(4666,2604,53,91,6,0x7a7a72,''); /* mp-jeep-w-2 */
  add(4666,2730,53,91,6,0x7a7a72,''); /* mp-jeep-w-3 */
  add(4666,2856,53,91,6,0x7a7a72,''); /* mp-jeep-w-4 */
  add(4666,2982,53,91,6,0x7a7a72,''); /* mp-jeep-w-5 */
  add(4666,3108,53,91,6,0x7a7a72,''); /* mp-jeep-w-6 */
  add(5429,2339,59,118,6,0x7a7a72,''); /* mp-truck-0 */
  add(5432,2498,53,91,6,0x7a7a72,''); /* mp-jeep-e-1 */
  add(5429,2630,59,118,6,0x7a7a72,''); /* mp-truck-2 */
  add(5432,2789,53,91,6,0x7a7a72,''); /* mp-jeep-e-3 */
  add(5429,2920,59,118,6,0x7a7a72,''); /* mp-truck-4 */
  add(5432,3080,53,91,6,0x7a7a72,''); /* mp-jeep-e-5 */
  add(5093,2312,48,60,6,0x7a7a72,''); /* mp-fork-3.7 */
  add(5163,3165,48,60,6,0x7a7a72,''); /* mp-fork-8.325000000000001 */
  add(4266,3089,53,100,6,0x7a7a72,''); /* mp-suv-65.675-55.5 */
  add(5063,3363,53,100,6,0x7a7a72,''); /* mp-suv-118.4-73.63 */
  add(4266,1942,53,100,6,0x7a7a72,''); /* mp-suv-65.675--20.35 */
  add(3963,3822,73,142,6,0x7a7a72,''); /* se-cont-0 */
  add(4187,3906,73,142,6,0x7a7a72,''); /* se-cont-1 */
  add(4438,3962,73,142,6,0x7a7a72,''); /* se-cont-2 */
  add(4690,3990,73,142,6,0x7a7a72,''); /* se-cont-3 */
  add(4941,3934,73,142,6,0x7a7a72,''); /* se-cont-4 */
  add(5193,3822,73,142,6,0x7a7a72,''); /* se-cont-5 */
  add(5389,3711,73,142,6,0x7a7a72,''); /* se-cont-6 */
  add(2930,4368,115,115,6,0x7a7a72,''); /* south-booth--20.72 */
  add(3556,4368,115,115,6,0x7a7a72,''); /* south-booth-20.72 */
  add(3086,4414,429,23,6,0x7a7a72,''); /* south-gate-barrier */
  add(2860,3716,70,20,6,0x7a7a72,''); /* gate-jersey--26.825000000000003 */
  add(2963,3716,70,20,6,0x7a7a72,''); /* gate-jersey--19.980000000000004 */
  add(3567,3716,70,20,6,0x7a7a72,''); /* gate-jersey-19.980000000000004 */
  add(3670,3716,70,20,6,0x7a7a72,''); /* gate-jersey-26.825000000000003 */
  add(3135,4062,53,91,6,0x7a7a72,''); /* gate-jeep--9.2 */
  add(3413,4062,53,91,6,0x7a7a72,''); /* gate-jeep-9.2 */
  add(3478,3831,53,100,6,0x7a7a72,''); /* gate-mp-suv */
  add(308,3781,115,115,6,0x7a7a72,''); /* watchtower-0 */
  add(168,2578,115,115,6,0x7a7a72,''); /* watchtower-1 */
  add(168,1348,115,115,6,0x7a7a72,''); /* watchtower-2 */
  add(392,-49,115,115,6,0x7a7a72,''); /* watchtower-3 */
  add(2293,-63,115,115,6,0x7a7a72,''); /* watchtower-4 */
  add(4249,-63,115,115,6,0x7a7a72,''); /* watchtower-5 */
  add(6039,-49,115,115,6,0x7a7a72,''); /* watchtower-6 */
  add(6318,1181,115,115,6,0x7a7a72,''); /* watchtower-7 */
  add(6318,2578,115,115,6,0x7a7a72,''); /* watchtower-8 */
  add(5815,3892,115,115,6,0x7a7a72,''); /* watchtower-9 */
  add(3258,-3067,29,5927,6,0x7a7a72,''); /* perimeter-0 */
  add(6361,-127,29,884,6,0x7a7a72,''); /* perimeter-1 */
  add(6501,734,29,2796,6,0x7a7a72,''); /* perimeter-2 */
  add(6263,3440,29,713,6,0x7a7a72,''); /* perimeter-3 */
  add(5522,3708,29,1070,6,0x7a7a72,''); /* perimeter-4 */
  add(4348,3782,29,1343,6,0x7a7a72,''); /* perimeter-5 */
  add(1748,3389,29,2295,6,0x7a7a72,''); /* perimeter-7 */
  add(323,3408,29,1250,6,0x7a7a72,''); /* perimeter-8 */
  add(57,1908,29,1566,6,0x7a7a72,''); /* perimeter-9 */
  add(183,-110,29,2025,6,0x7a7a72,''); /* perimeter-10 */
  add(2906,3993,63,60,6,0x7a7a72,''); /* prop--24-114 */
  add(3632,3993,63,60,6,0x7a7a72,''); /* prop-24-114 */
  add(2755,3660,63,60,6,0x7a7a72,''); /* prop--34-92 */
  add(3753,3751,63,60,6,0x7a7a72,''); /* prop-32-98 */
  add(3798,2784,63,60,6,0x7a7a72,''); /* prop-35-34 */
  add(3798,2512,63,60,6,0x7a7a72,''); /* prop-35-16 */
  add(3798,2179,63,60,6,0x7a7a72,''); /* prop-35--6 */
  add(3632,1817,63,60,6,0x7a7a72,''); /* prop-24--30 */
  add(2846,1242,63,60,6,0x7a7a72,''); /* prop--28--68 */
  add(3692,1242,63,60,6,0x7a7a72,''); /* prop-28--68 */
  add(3632,638,63,60,6,0x7a7a72,''); /* prop-24--108 */
  add(2695,3660,63,60,6,0x7a7a72,''); /* prop--38-92 */
  add(3783,3721,63,60,6,0x7a7a72,''); /* prop-34-96 */
  add(1063,2814,63,60,6,0x7a7a72,''); /* prop--146-36 */
  add(972,2391,63,60,6,0x7a7a72,''); /* prop--152-8 */
  add(5475,3570,63,60,6,0x7a7a72,''); /* prop-146-86 */
})();
var _bGrid = null, _bGridCols = 0, _bGridRows = 0, _bGridCell = 400, _bQueryStamp = 1;
(function buildBuildingGrid(){
  _bGridCols = Math.ceil(WORLD.w / _bGridCell) + 1;
  _bGridRows = Math.ceil(WORLD.h / _bGridCell) + 1;
  _bGrid = new Array(_bGridCols * _bGridRows);
  for (var i = 0; i < buildings.length; i++){
    var b = buildings[i];
    var x0 = Math.max(0, Math.floor((b.x - 40) / _bGridCell));
    var x1 = Math.min(_bGridCols - 1, Math.floor((b.x + b.w + 40) / _bGridCell));
    var y0 = Math.max(0, Math.floor((b.y - 40) / _bGridCell));
    var y1 = Math.min(_bGridRows - 1, Math.floor((b.y + b.h + 40) / _bGridCell));
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var idx = gy * _bGridCols + gx;
        if (!_bGrid[idx]) _bGrid[idx] = [];
        _bGrid[idx].push(b);
      }
    }
  }
})();
var _colOut = { x: 0, y: 0 };
function collide(x, y, r, skipVehicles){
  /* Park pond (ellipse) and fountain (circle) are solid — walk around them */
  var pdx = x - PARK_POND.x, pdy = y - PARK_POND.y;
  var prx = PARK_POND.rx + r, pry = PARK_POND.ry + r;
  var pe = (pdx * pdx) / (prx * prx) + (pdy * pdy) / (pry * pry);
  if (pe < 1){
    if (pe < 1e-6){ _colOut.x = PARK_POND.x + prx; _colOut.y = y; return _colOut; }
    var pf = 1 / Math.sqrt(pe);
    _colOut.x = PARK_POND.x + pdx * pf; _colOut.y = PARK_POND.y + pdy * pf; return _colOut;
  }
  var fdx = x - PARK_FOUNTAIN.x, fdy = y - PARK_FOUNTAIN.y, fr = PARK_FOUNTAIN.r + r;
  var fd2 = fdx * fdx + fdy * fdy;
  if (fd2 < fr * fr){
    var fd = Math.sqrt(fd2);
    if (fd < 0.01){ _colOut.x = PARK_FOUNTAIN.x + fr; _colOut.y = y; return _colOut; }
    _colOut.x = PARK_FOUNTAIN.x + fdx / fd * fr; _colOut.y = PARK_FOUNTAIN.y + fdy / fd * fr; return _colOut;
  }
  /* Willow Park pond (ellipse) and fountain (circle) are solid — walk around them */
  var p2dx = x - PARK2_POND.x, p2dy = y - PARK2_POND.y;
  var p2rx = PARK2_POND.rx + r, p2ry = PARK2_POND.ry + r;
  var p2e = (p2dx * p2dx) / (p2rx * p2rx) + (p2dy * p2dy) / (p2ry * p2ry);
  if (p2e < 1){
    if (p2e < 1e-6){ _colOut.x = PARK2_POND.x + p2rx; _colOut.y = y; return _colOut; }
    var p2f = 1 / Math.sqrt(p2e);
    _colOut.x = PARK2_POND.x + p2dx * p2f; _colOut.y = PARK2_POND.y + p2dy * p2f; return _colOut;
  }
  var f2dx = x - PARK2_FOUNTAIN.x, f2dy = y - PARK2_FOUNTAIN.y, f2r = PARK2_FOUNTAIN.r + r;
  var f2d2 = f2dx * f2dx + f2dy * f2dy;
  if (f2d2 < f2r * f2r){
    var f2d = Math.sqrt(f2d2);
    if (f2d < 0.01){ _colOut.x = PARK2_FOUNTAIN.x + f2r; _colOut.y = y; return _colOut; }
    _colOut.x = PARK2_FOUNTAIN.x + f2dx / f2d * f2r; _colOut.y = PARK2_FOUNTAIN.y + f2dy / f2d * f2r; return _colOut;
  }
  if (_bGrid){
    var gx = Math.max(0, Math.min(_bGridCols - 1, (x / _bGridCell) | 0));
    var gy = Math.max(0, Math.min(_bGridRows - 1, (y / _bGridCell) | 0));
    var cell = _bGrid[gy * _bGridCols + gx];
    if (cell){
      var r2 = r * r;
      for (var i = 0; i < cell.length; i++){
        var b = cell[i];
        var nx = Math.max(b.x, Math.min(x, b.x + b.w));
        var ny = Math.max(b.y, Math.min(y, b.y + b.h));
        var dx = x - nx, dy = y - ny;
        if (dx*dx + dy*dy < r2){
          if (dx === 0 && dy === 0){
            var dl = b.x <= 0 ? 1e9 : x - b.x;
            var dr = b.x + b.w >= WORLD.w ? 1e9 : (b.x + b.w) - x;
            var dt2 = b.y <= 0 ? 1e9 : y - b.y;
            var db = b.y + b.h >= WORLD.h ? 1e9 : (b.y + b.h) - y;
            var m = Math.min(dl, dr, dt2, db);
            if (m === dl) { _colOut.x = b.x - r; _colOut.y = y; }
            else if (m === dr) { _colOut.x = b.x + b.w + r; _colOut.y = y; }
            else if (m === dt2) { _colOut.x = x; _colOut.y = b.y - r; }
            else { _colOut.x = x; _colOut.y = b.y + b.h + r; }
            return _colOut;
          }
          var d = Math.sqrt(dx*dx + dy*dy) || 1;
          _colOut.x = nx + dx/d*r; _colOut.y = ny + dy/d*r; return _colOut;
        }
      }
    }
  }
  if (S && S.roadblocks){
    for (var ri = 0; ri < S.roadblocks.length; ri++){
      var rb = S.roadblocks[ri];
      var rnx = Math.max(rb.x - rb.hw, Math.min(x, rb.x + rb.hw));
      var rny = Math.max(rb.y - rb.hh, Math.min(y, rb.y + rb.hh));
      var rdx = x - rnx, rdy = y - rny;
      if (rdx*rdx + rdy*rdy < r*r){
        if (rdx === 0 && rdy === 0){ _colOut.x = rb.x - rb.hw - r; _colOut.y = y; return _colOut; }
        var rd = Math.sqrt(rdx*rdx + rdy*rdy) || 1;
        _colOut.x = rnx + rdx/rd*r; _colOut.y = rny + rdy/rd*r; return _colOut;
      }
    }
  }
  if (S && S.wrecks){
    for (var wi = 0; wi < S.wrecks.length; wi++){
      var wk = S.wrecks[wi];
      var ca = wk.ca !== undefined ? wk.ca : Math.cos(wk.angle || 0);
      var sa = wk.sa !== undefined ? wk.sa : Math.sin(wk.angle || 0);
      var vx = x - wk.x, vy = y - wk.y;
      var lx = vx * ca + vy * sa;
      var ly = -vx * sa + vy * ca;
      var cx = Math.max(-wk.hl, Math.min(lx, wk.hl));
      var cy = Math.max(-wk.hw, Math.min(ly, wk.hw));
      var dlx = lx - cx, dly = ly - cy;
      if (dlx * dlx + dly * dly < r * r){
        var pnx, pny;
        if (dlx === 0 && dly === 0){
          if (wk.hl - Math.abs(lx) < wk.hw - Math.abs(ly)){
            pnx = (lx >= 0 ? 1 : -1) * (wk.hl + r); pny = ly;
          } else {
            pnx = lx; pny = (ly >= 0 ? 1 : -1) * (wk.hw + r);
          }
        } else {
          var wd = Math.sqrt(dlx * dlx + dly * dly) || 1;
          pnx = cx + dlx / wd * r;
          pny = cy + dly / wd * r;
        }
        _colOut.x = wk.x + pnx * ca - pny * sa; _colOut.y = wk.y + pnx * sa + pny * ca; return _colOut;
      }
    }
  }
  if (!skipVehicles){
    if (_pGrid){
      var pgx = Math.max(0, Math.min(_bGridCols - 1, (x / _bGridCell) | 0));
      var pgy = Math.max(0, Math.min(_bGridRows - 1, (y / _bGridCell) | 0));
      var pcell = _pGrid[pgy * _bGridCols + pgx];
      if (pcell){
        var pExcl = window.__parkedExcluded;
        for (var pi = 0; pi < pcell.length; pi++){
          var pk = pcell[pi];
          if (!pk.noConvert && pExcl && pExcl[pk.specIdx]) continue;
          if (_collideOBB(x, y, r, pk.x, pk.y, pk.hl, pk.hw, pk.ca, pk.sa)) return _colOut;
        }
      }
    }
    if (S && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var tc = S.traffic[ti];
        var tca = tc._ca !== undefined ? tc._ca : Math.cos(tc.angle || 0);
        var tsa = tc._sa !== undefined ? tc._sa : Math.sin(tc.angle || 0);
        if (_collideOBB(x, y, r, tc.x, tc.y, tc.hl || 25.5, tc.hw || 12.5, tca, tsa)) return _colOut;
      }
    }
    if (S && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var vh = S.vehicles[vi];
        var vfa = vh.moveDir !== undefined ? vh.moveDir : (vh.dir !== undefined ? vh.dir : (vh.angle || 0));
        var vca = vh._ca !== undefined ? vh._ca : Math.cos(vfa);
        var vsa = vh._sa !== undefined ? vh._sa : Math.sin(vfa);
        if (_collideOBB(x, y, r, vh.x, vh.y, vh.hl || 28, vh.hw || 14, vca, vsa)) return _colOut;
      }
    }
    if (S && S.huskBoxes){
      for (var hi = 0; hi < S.huskBoxes.length; hi++){
        var hb = S.huskBoxes[hi];
        if (_collideOBB(x, y, r, hb.x, hb.y, hb.hl, hb.hw, hb.ca, hb.sa)) return _colOut;
      }
    }
  }
  return null;
}
var _pGrid = null;
function _buildParkedGrid(){
  if (!_bGridCols || !_bGridRows) return;
  _pGrid = new Array(_bGridCols * _bGridRows);
  var allParked = [];
  if (window.__parkedSpecs){
    for (var i = 0; i < window.__parkedSpecs.length; i++){
      var sp = window.__parkedSpecs[i];
      allParked.push({
        specIdx: i, noConvert: false,
        x: sp.x, y: sp.y, hl: sp.hl || 25.5, hw: sp.hw || 12.5,
        ca: Math.cos(sp.angle || 0), sa: Math.sin(sp.angle || 0)
      });
    }
  }
  if (window.__parkedExtras){
    for (var j = 0; j < window.__parkedExtras.length; j++){
      var ex = window.__parkedExtras[j];
      allParked.push({
        specIdx: -1, noConvert: true,
        x: ex.x, y: ex.y, hl: ex.hl || 25.5, hw: ex.hw || 12.5,
        ca: Math.cos(ex.angle || 0), sa: Math.sin(ex.angle || 0)
      });
    }
  }
  for (var k = 0; k < allParked.length; k++){
    var pk = allParked[k];
    var pad = pk.hl + pk.hw + 40;
    var x0 = Math.max(0, Math.floor((pk.x - pad) / _bGridCell));
    var x1 = Math.min(_bGridCols - 1, Math.floor((pk.x + pad) / _bGridCell));
    var y0 = Math.max(0, Math.floor((pk.y - pad) / _bGridCell));
    var y1 = Math.min(_bGridRows - 1, Math.floor((pk.y + pad) / _bGridCell));
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var idx = gy * _bGridCols + gx;
        if (!_pGrid[idx]) _pGrid[idx] = [];
        _pGrid[idx].push(pk);
      }
    }
  }
}
function _collideOBB(x, y, r, ox, oy, hl, hw, ca, sa){
  var vx = x - ox, vy = y - oy;
  var bound = hl + hw + r;
  if (Math.abs(vx) > bound || Math.abs(vy) > bound) return false;
  var lx = vx * ca + vy * sa;
  var ly = -vx * sa + vy * ca;
  var cx = Math.max(-hl, Math.min(lx, hl));
  var cy = Math.max(-hw, Math.min(ly, hw));
  var dlx = lx - cx, dly = ly - cy;
  if (dlx * dlx + dly * dly < r * r){
    var pnx, pny;
    if (dlx === 0 && dly === 0){
      if (hl - Math.abs(lx) < hw - Math.abs(ly)){
        pnx = (lx >= 0 ? 1 : -1) * (hl + r); pny = ly;
      } else {
        pnx = lx; pny = (ly >= 0 ? 1 : -1) * (hw + r);
      }
    } else {
      var wd = Math.sqrt(dlx * dlx + dly * dly) || 1;
      pnx = cx + dlx / wd * r;
      pny = cy + dly / wd * r;
    }
    _colOut.x = ox + pnx * ca - pny * sa;
    _colOut.y = oy + pnx * sa + pny * ca;
    return true;
  }
  return false;
}
function _collideDynamicVehiclesOnly(x, y, r){
  if (S && S.traffic){
    for (var ti = 0; ti < S.traffic.length; ti++){
      var tc = S.traffic[ti];
      var tca = tc._ca !== undefined ? tc._ca : Math.cos(tc.angle || 0);
      var tsa = tc._sa !== undefined ? tc._sa : Math.sin(tc.angle || 0);
      if (_collideOBB(x, y, r, tc.x, tc.y, tc.hl || 25.5, tc.hw || 12.5, tca, tsa)) return true;
    }
  }
  if (S && S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var vh = S.vehicles[vi];
      var vfa = vh.moveDir !== undefined ? vh.moveDir : (vh.dir !== undefined ? vh.dir : (vh.angle || 0));
      var vca = vh._ca !== undefined ? vh._ca : Math.cos(vfa);
      var vsa = vh._sa !== undefined ? vh._sa : Math.sin(vfa);
      if (_collideOBB(x, y, r, vh.x, vh.y, vh.hl || 28, vh.hw || 14, vca, vsa)) return true;
    }
  }
  return false;
}
function resolveCharVehicleOverlaps(){
  if (!S) return;
  if (S.player && _collideDynamicVehiclesOnly(S.player.x, S.player.y, S.player.r)){
    clampWorld(S.player, S.player.r);
  }
  if (S.humans){
    for (var i = 0; i < S.humans.length; i++){
      var h = S.humans[i];
      if (_collideDynamicVehiclesOnly(h.x, h.y, h.r)) clampWorld(h, h.r);
    }
  }
  if (S.zombies){
    for (var j = 0; j < S.zombies.length; j++){
      var z = S.zombies[j];
      if (_collideDynamicVehiclesOnly(z.x, z.y, z.r)) clampWorld(z, z.r);
    }
  }
}
var EDGE_BOUND = 28; /* Zone 2 uniform map-edge bound */
function clampWorldBounds(e, r){
  var bPad = Math.max(r, EDGE_BOUND + r);
  var nx = Math.max(bPad, Math.min(WORLD.w - bPad, e.x));
  var ny = Math.max(bPad, Math.min(WORLD.h - bPad, e.y));
  if (nx !== e.x || ny !== e.y){
    e.x = nx; e.y = ny;
    clampWorld(e, r, !!(e && e.isVeh));
  }
}
function clampWorld(e, r, skipVehicles){
  var bPad = Math.max(r, EDGE_BOUND + r);
  for (var iter = 0; iter < 5; iter++){
    e.x = Math.max(bPad, Math.min(WORLD.w - bPad, e.x));
    e.y = Math.max(bPad, Math.min(WORLD.h - bPad, e.y));
    var c = collide(e.x, e.y, r, skipVehicles);
    if (!c) break;
    e.x = c.x; e.y = c.y;
  }
  e.x = Math.max(bPad, Math.min(WORLD.w - bPad, e.x));
  e.y = Math.max(bPad, Math.min(WORLD.h - bPad, e.y));
}
function moveWithSlide(e, nx, ny){
  var r = e.r;
  var skipVeh = !!(e && e.isVeh);
  var bPad = Math.max(r, EDGE_BOUND + r);
  var cx = Math.max(bPad, Math.min(WORLD.w - bPad, nx));
  var cy = Math.max(bPad, Math.min(WORLD.h - bPad, ny));
  var hit = collide(cx, cy, r, skipVeh);
  if (!hit){ e.x = cx; e.y = cy; return; }
  var hpx = hit.x, hpy = hit.y;
  /* Tangential sliding along collision normal: glides smoothly around poles, stop signs, grills, and vehicles */
  var nrmX = hpx - cx, nrmY = hpy - cy;
  var nrmL = Math.sqrt(nrmX * nrmX + nrmY * nrmY);
  var ddx = cx - e.x, ddy = cy - e.y;
  var stepLen = Math.sqrt(ddx * ddx + ddy * ddy);
  if (nrmL > 1e-4 && stepLen > 1e-4){
    nrmX /= nrmL; nrmY /= nrmL;
    var dot = ddx * nrmX + ddy * nrmY;
    if (dot < 0){
      var sx = Math.max(bPad, Math.min(WORLD.w - bPad, e.x + ddx - dot * nrmX + nrmX * 0.08));
      var sy = Math.max(bPad, Math.min(WORLD.h - bPad, e.y + ddy - dot * nrmY + nrmY * 0.08));
      var h2 = collide(sx, sy, r, skipVeh);
      if (!h2){ e.x = sx; e.y = sy; return; }
      var h2x = Math.max(bPad, Math.min(WORLD.w - bPad, h2.x));
      var h2y = Math.max(bPad, Math.min(WORLD.h - bPad, h2.y));
      if (!collide(h2x, h2y, r, skipVeh) && Math.hypot(h2x - e.x, h2y - e.y) <= stepLen * 1.65 + 4){
        e.x = h2x; e.y = h2y; return;
      }
    }
  }
  if (e.y >= bPad && e.y <= WORLD.h - bPad && !collide(cx, e.y, r, skipVeh)){ e.x = cx; return; }
  if (e.x >= bPad && e.x <= WORLD.w - bPad && !collide(e.x, cy, r, skipVeh)){ e.y = cy; return; }
  var hx = Math.max(bPad, Math.min(WORLD.w - bPad, hpx));
  var hy = Math.max(bPad, Math.min(WORLD.h - bPad, hpy));
  if (!collide(hx, hy, r, skipVeh) && Math.hypot(hx - e.x, hy - e.y) <= stepLen * 2 + 8){
    e.x = hx; e.y = hy; return;
  }
  if (e.x < bPad || e.x > WORLD.w - bPad || e.y < bPad || e.y > WORLD.h - bPad || collide(e.x, e.y, r, skipVeh)){
    clampWorld(e, r, skipVeh);
  }
}
function dist(a, b){ var dx = a.x-b.x, dy = a.y-b.y; return Math.sqrt(dx*dx+dy*dy); }
function dist2(a, b){ var dx = a.x-b.x, dy = a.y-b.y; return dx*dx+dy*dy; }

/* [JOHNNY FIVE] Zone 2 uniform features port (Aaron approved 2026-12-16).
   Provenance: Studio Zone 2 export snapshot Dec 13, 2026 8:14:55 PM
   (Zone 2 v1.7, index.html sha256
   6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a).
   Verbatim from that export unless marked ADAPTED for City:
   _segHitsBox2D, hasBuildingLOS, flashMutDenied, attachMutateHighlight,
   _trafficBlockedAhead. ADAPTED: _isCityRoadPosClosed (City's only closed
   segment is x=1500 through Willow Park, y 600-1020), _relocateTrafficCar
   and _nudgePedOutOfCar (same logic, City closed-segment/ped model),
   buildMilitaryBoundary (Zone 2 visible-boundary principle; City look is
   concrete barriers + yellow bollards, NOT residential hedge/fence).
   Applied reproducibly by tools/extract-city.py. No toast/popups. */

/* verbatim Zone 2 v1.7: _segHitsBox2D sha256 fcb1524ec518ca0242f23b4e41ddb6094e604cde9f67aee85f816d5551b515e2 */
function _segHitsBox2D(x1, y1, x2, y2, minX, maxX, minY, maxY){
  var dx = x2 - x1, dy = y2 - y1, tmin = 0, tmax = 1, t1, t2, tmp;
  if (Math.abs(dx) < 1e-6){ if (x1 < minX || x1 > maxX) return false; }
  else {
    t1 = (minX - x1) / dx; t2 = (maxX - x1) / dx;
    if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dy) < 1e-6){ if (y1 < minY || y1 > maxY) return false; }
  else {
    t1 = (minY - y1) / dy; t2 = (maxY - y1) / dy;
    if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return tmin <= tmax && tmax >= 0 && tmin <= 1;
}

/* verbatim Zone 2 v1.7: hasBuildingLOS sha256 8b3bb4a0ddf93dc13f7b3d4d24d670ab650971ffac94af862a8c7cd34580e336 */
function hasBuildingLOS(x1, y1, x2, y2){
  if (!buildings || !buildings.length) return true;
  if (_bGrid && _bGridCols > 0 && _bGridRows > 0){
    var minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
    var minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
    var gx0 = Math.max(0, Math.min(_bGridCols - 1, (minX / _bGridCell) | 0));
    var gx1 = Math.max(0, Math.min(_bGridCols - 1, (maxX / _bGridCell) | 0));
    var gy0 = Math.max(0, Math.min(_bGridRows - 1, (minY / _bGridCell) | 0));
    var gy1 = Math.max(0, Math.min(_bGridRows - 1, (maxY / _bGridCell) | 0));
    var stamp = ++_bQueryStamp;
    for (var gy = gy0; gy <= gy1; gy++){
      for (var gx = gx0; gx <= gx1; gx++){
        var cell = _bGrid[gy * _bGridCols + gx];
        if (!cell) continue;
        for (var i = 0; i < cell.length; i++){
          var b = cell[i];
          if (b._losStamp === stamp) continue;
          b._losStamp = stamp;
          if (_segHitsBox2D(x1, y1, x2, y2, b.x, b.x + b.w, b.y, b.y + b.h)) return false;
        }
      }
    }
    return true;
  }
  for (var j = 0; j < buildings.length; j++){
    var bj = buildings[j];
    if (_segHitsBox2D(x1, y1, x2, y2, bj.x, bj.x + bj.w, bj.y, bj.y + bj.h)) return false;
  }
  return true;
}

/* verbatim Zone 2 v1.7: flashMutDenied sha256 435438339b5c13f3cf181cfebe7847ed169ce8a979453b451385595b158f3f82 */
function flashMutDenied(cls){
  var map = { infector: 'btnInfector', runner: 'btnRunner', mutator: 'btnMutator', brutal: 'btnBrutal' };
  var el = document.getElementById(map[cls]);
  if (!el) return;
  el.classList.remove('denied');
  void el.offsetWidth;
  el.classList.add('denied');
  clearTimeout(el._denyTimer);
  el._denyTimer = setTimeout(function(){ el.classList.remove('denied'); }, 360);
}

/* verbatim Zone 2 v1.7: attachMutateHighlight sha256 c62ecb0f77e9a7306336aea43ec3589a62deeaffb414a1f97b5e5882cb8af232 */
function attachMutateHighlight(z){
  if (!z || !z.mesh) return;
  if (!_mutRingGeo) _mutRingGeo = new THREE.RingGeometry(0.62, 0.96, 28);
  var mat = new THREE.MeshBasicMaterial({ color: 0xe0aaff, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  var ring = new THREE.Mesh(_mutRingGeo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.16;
  ring.renderOrder = 6;
  z.mesh.add(ring);
  z.mutateHighlightRing = ring;
  z.mutateHighlightMat = mat;
  z.mutateHighlightT = 1.45;
}

/* verbatim Zone 2 v1.7: _trafficBlockedAhead sha256 5187c2a8ef5fac6befaaaa0892a92c81dcca8034da5002c7e346bcd4ea6706a4 */
function _trafficBlockedAhead(c, cx, cy, ca, sa, lookFwd, latHalf){
  var best = null, minGap = 1e9;
  var chl = c.hl || 25.5, chw = (latHalf !== undefined ? latHalf : (c.hw || 12.5));
  function checkBox(ox, oy, ohl, ohw, oca, osa, spd){
    var dx = ox - cx, dy = oy - cy;
    var fwd = dx * ca + dy * sa;
    if (fwd <= 0 || fwd > chl + ohl + ohl + lookFwd) return;
    var lat = Math.abs(-dx * sa + dy * ca);
    var projFwd = Math.abs(ca * oca + sa * osa) * ohl + Math.abs(-ca * osa + sa * oca) * ohw;
    var projLat = Math.abs(-sa * oca + ca * osa) * ohl + Math.abs(sa * osa + ca * oca) * ohw;
    if (lat < chw + projLat + 3){
      var gap = fwd - chl - projFwd;
      if (gap > -18 && gap < lookFwd && gap < minGap){
        minGap = gap;
        best = { gap: gap, speed: spd || 0 };
      }
    }
  }
  if (S && S.traffic){
    for (var oi = 0; oi < S.traffic.length; oi++){
      var o = S.traffic[oi];
      if (o === c) continue;
      var oca = o._ca !== undefined ? o._ca : Math.cos(o.angle || 0);
      var osa = o._sa !== undefined ? o._sa : Math.sin(o.angle || 0);
      checkBox(o.x, o.y, o.hl || 25.5, o.hw || 12.5, oca, osa, o.speed || 0);
    }
  }
  if (S && S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var v = S.vehicles[vi];
      var vfa = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
      var vca = v._ca !== undefined ? v._ca : Math.cos(vfa);
      var vsa = v._sa !== undefined ? v._sa : Math.sin(vfa);
      checkBox(v.x, v.y, v.hl || 28, v.hw || 14, vca, vsa, v.speed || 0);
    }
  }
  if (S && S.roadblocks){
    for (var rbi = 0; rbi < S.roadblocks.length; rbi++){
      var rb = S.roadblocks[rbi];
      checkBox(rb.x, rb.y, rb.hw || 46, rb.hh || 24, 1, 0, 0);
    }
  }
  if (S && S.wrecks){
    for (var wki = 0; wki < S.wrecks.length; wki++){
      var wk = S.wrecks[wki];
      var wca = wk.ca !== undefined ? wk.ca : Math.cos(wk.angle || 0);
      var wsa = wk.sa !== undefined ? wk.sa : Math.sin(wk.angle || 0);
      checkBox(wk.x, wk.y, wk.hl || 28, wk.hw || 14, wca, wsa, 0);
    }
  }
  return best;
}

/* ADAPTED for City: only closed segment is x=1500, y 600-1020 (Willow Park). */
function _isCityRoadPosClosed(dir, roadIdx, pos){
  return (dir === 1 || dir === 3) && ROAD_XS[roadIdx] === 1500 && pos > 600 && pos < 1020;
}
var _mutRingGeo = null;
var _cityBoundaryBuilt = false;

/* ADAPTED from Zone 2 _relocateTrafficCar (closed-segment check). */
function _relocateTrafficCar(c){
  for (var attempt = 0; attempt < 24; attempt++){
    var ndir = Math.floor(Math.random() * 4);
    var nrIdx = Math.floor(Math.random() * ((ndir === 0 || ndir === 2) ? ROAD_YS.length : ROAD_XS.length));
    var lim = (ndir === 0 || ndir === 2) ? WORLD.w : WORLD.h;
    var npos = 220 + Math.random() * (lim - 440);
    if (_isCityRoadPosClosed(ndir, nrIdx, npos)) continue;
    _turnTmpCar.dir = ndir; _turnTmpCar.roadIdx = nrIdx; _turnTmpCar.pos = npos; _turnTmpCar.pull = 0;
    var pt = carLaneXY(_turnTmpCar);
    var clear = !collide(pt.x, pt.y, (c.r || 26) + 12, true);
    if (clear && S.player && !S.demo && Math.hypot(pt.x - S.player.x, pt.y - S.player.y) < 140) clear = false;
    if (clear && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var oc = S.traffic[ti];
        if (oc !== c && Math.hypot(pt.x - oc.x, pt.y - oc.y) < 92){ clear = false; break; }
      }
    }
    if (clear && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var ov = S.vehicles[vi];
        if (Math.hypot(pt.x - ov.x, pt.y - ov.y) < 92){ clear = false; break; }
      }
    }
    if (clear){
      c.dir = ndir; c.roadIdx = nrIdx; c.pos = npos; c.pull = 0;
      c.turn = null; c.planKey = null; c.planDir = null; c.passedKey = null; c.clearedKey = null;
      c.blockedT = 0; c._unstuckTried = false; c.speed = 32;
      var nxy = carLaneXY(c); c.x = nxy.x; c.y = nxy.y;
      c.angle = dirAngle(c.dir); c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      return true;
    }
  }
  c.blockedT = 0;
  return false;
}

/* ADAPTED from Zone 2 _nudgePedOutOfCar (City ped model). */
function _nudgePedOutOfCar(c){
  if (!S || !S.humans) return;
  var ca = c._ca !== undefined ? c._ca : Math.cos(c.angle || 0);
  var sa = c._sa !== undefined ? c._sa : Math.sin(c.angle || 0);
  var chl = c.hl || 25.5, chw = c.hw || 12.5;
  var rMax = chl + 26;
  for (var hi = 0; hi < S.humans.length; hi++){
    var h = S.humans[hi];
    if (Math.abs(h.x - c.x) > rMax || Math.abs(h.y - c.y) > rMax) continue;
    if (_collideOBB(h.x, h.y, h.r + 3, c.x, c.y, chl, chw, ca, sa)){
      h.x = _colOut.x; h.y = _colOut.y;
      clampWorld(h, h.r);
      /* ADAPTED: City calm peds snap from pAxis/pPos; outbreak peds keep nudged x/y. */
    }
  }
}


/* ADAPTED visible map-edge boundary for City: low concrete barriers with
   yellow bollards across road mouths at B=24, just outside walkable
   EDGE_BOUND=28. Merged into two draw calls. No residential hedge/fence. */
function buildMilitaryBoundary(){
  var B = 24;
  var BARRIER_PAD = 40; /* Studio round-trip port Dec 17: endpoints stop ~40 short of facades */
  var concreteGeos = [], bollardGeos = [];
  function addBarrierSegment(x0, y0, x1, y1){
    var len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 12) return;
    var horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    var mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    var g = new THREE.BoxGeometry((horiz ? len : 14) * SCALE, 0.85, (horiz ? 14 : len) * SCALE);
    g.translate(to3X(mx), 0.425, to3Z(my));
    concreteGeos.push(g);
    var stripe = new THREE.BoxGeometry((horiz ? len : 15) * SCALE, 0.16, (horiz ? 15 : len) * SCALE);
    stripe.translate(to3X(mx), 0.78, to3Z(my));
    bollardGeos.push(stripe);
  }
  function addRoadBollards(cx, cy, horiz){
    for (var off = -50; off <= 50; off += 25){
      var bx = horiz ? cx + off : cx;
      var by = horiz ? cy : cy + off;
      if (inBuildingFootprint(bx, by, BARRIER_PAD)) continue;
      var bg = new THREE.CylinderGeometry(0.14, 0.16, 0.92, 6);
      bg.translate(to3X(bx), 0.46, to3Z(by));
      bollardGeos.push(bg);
    }
  }
  /* [JOHNNY FIVE] Aaron Dec 17: edge barrier must not run through
     buildings flush with the world edge — subtract building footprints
     (and road mouths) from barrier segments; boundary collision
     (EDGE_BOUND clamp) is unchanged, buildings themselves block there. */
  function inBuildingFootprint(x, y, pad){
    for (var i = 0; i < buildings.length; i++){
      var b = buildings[i];
      if (x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad) return true;
    }
    return false;
  }
  function barrierSegments(gaps, lo, hi){
    gaps.sort(function(a, b){ return a[0] - b[0]; });
    var segs = [], cur = lo;
    gaps.forEach(function(g){
      if (g[0] > cur) segs.push([cur, Math.min(g[0], hi)]);
      cur = Math.max(cur, g[1]);
    });
    if (cur < hi) segs.push([cur, hi]);
    return segs;
  }
  [B, WORLD.h - B].forEach(function(ey){
    var gaps = ROAD_XS.map(function(rx){ return [rx - ROAD_HALF - 4, rx + ROAD_HALF + 4]; });
    buildings.forEach(function(b){
      if (b.y - BARRIER_PAD <= ey && ey <= b.y + b.h + BARRIER_PAD) gaps.push([b.x - BARRIER_PAD, b.x + b.w + BARRIER_PAD]);
    });
    barrierSegments(gaps, B, WORLD.w - B).forEach(function(s){ addBarrierSegment(s[0], ey, s[1], ey); });
    ROAD_XS.forEach(function(rx){ if (!inBuildingFootprint(rx, ey, BARRIER_PAD)) addRoadBollards(rx, ey, true); });
  });
  [B, WORLD.w - B].forEach(function(ex){
    var gaps = ROAD_YS.map(function(ry){ return [ry - ROAD_HALF - 4, ry + ROAD_HALF + 4]; });
    buildings.forEach(function(b){
      if (b.x - BARRIER_PAD <= ex && ex <= b.x + b.w + BARRIER_PAD) gaps.push([b.y - BARRIER_PAD, b.y + b.h + BARRIER_PAD]);
    });
    barrierSegments(gaps, B, WORLD.h - B).forEach(function(s){ addBarrierSegment(ex, s[0], ex, s[1]); });
    ROAD_YS.forEach(function(ry){ if (!inBuildingFootprint(ex, ry, BARRIER_PAD)) addRoadBollards(ex, ry, false); });
  });
  var concrete = new THREE.Mesh(
    THREE.BufferGeometryUtils.mergeGeometries(concreteGeos),
    new THREE.MeshLambertMaterial({ color: 0x9aa0a3 }));
  concrete.castShadow = true; concrete.receiveShadow = true;
  concrete.name = 'city-boundary-concrete';
  militaryGroup.add(concrete);
  var bollards = new THREE.Mesh(
    THREE.BufferGeometryUtils.mergeGeometries(bollardGeos),
    new THREE.MeshStandardMaterial({ color: 0xe8a825, roughness: 0.45, metalness: 0.35 }));
  bollards.castShadow = true;
  bollards.name = 'city-boundary-bollards';
  militaryGroup.add(bollards);
  _cityBoundaryBuilt = true;
}

/* ---------------- Audio ---------------- */
var AC = null, soundOn = true, _infectNoiseBuf = null, _lastInfectSfx = 0;
var _sfxNoiseBuf = null, _lastSfxTime = {}, _ambientBed = null;
function getAudioCtx(){
  if (!soundOn || (S && S.demo)) return null;
  try{
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }catch(e){ return null; }
}
function getNoiseBuf(ctx){
  if (_sfxNoiseBuf && _sfxNoiseBuf.sampleRate === ctx.sampleRate) return _sfxNoiseBuf;
  var len = Math.floor(ctx.sampleRate * 2.0);
  _sfxNoiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  var ch = _sfxNoiseBuf.getChannelData(0);
  for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  var fade = Math.min(2048, Math.floor(len * 0.05));
  for (var j = 0; j < fade; j++){
    var t = j / fade;
    ch[j] = ch[j] * t + ch[len - fade + j] * (1 - t);
  }
  return _sfxNoiseBuf;
}
function sfxThrottle(key, minGap, t0){
  var prev = _lastSfxTime[key] || 0;
  if (t0 - prev < minGap) return false;
  _lastSfxTime[key] = t0;
  return true;
}
/* 1. Gunfire pack: police pistol, SWAT SMG, military rifle, jeep MG */
function playGunshotSound(role){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var dur, fltType, fltQ, fHi, fLo, nPeak, nMid, oscType, oHi, oLo, oPeak, oDur;
    if (role === 'police'){
      /* sharp single crack with medium body */
      dur = 0.120;
      fltType = 'bandpass'; fltQ = 0.80; fHi = 2500; fLo = 780;
      nPeak = 0.088; nMid = 0.050;
      oscType = 'triangle'; oHi = 260; oLo = 82; oPeak = 0.068; oDur = 0.085;
    } else if (role === 'swat'){
      /* lighter, faster tick with body */
      dur = 0.095;
      fltType = 'bandpass'; fltQ = 0.85; fHi = 3200; fLo = 1250;
      nPeak = 0.074; nMid = 0.036;
      oscType = 'sine'; oHi = 250; oLo = 92; oPeak = 0.056; oDur = 0.062;
    } else if (role === 'mil'){
      /* lower and heavier than SWAT */
      dur = 0.130;
      fltType = 'lowpass'; fltQ = 1.10; fHi = 2200; fLo = 520;
      nPeak = 0.084; nMid = 0.052;
      oscType = 'triangle'; oHi = 195; oLo = 64; oPeak = 0.070; oDur = 0.100;
    } else if (role === 'mg'){
      /* jeep MG: heaviest rattle tick */
      dur = 0.145;
      fltType = 'lowpass'; fltQ = 1.20; fHi = 1750; fLo = 420;
      nPeak = 0.085; nMid = 0.048;
      oscType = 'triangle'; oHi = 165; oLo = 52; oPeak = 0.075; oDur = 0.115;
    } else {
      return;
    }
    var t0 = ctx.currentTime;
    if (!sfxThrottle('gun_' + role, 0.032, t0)) return;

    var src = ctx.createBufferSource();
    src.buffer = getNoiseBuf(ctx);
    var flt = ctx.createBiquadFilter();
    flt.type = fltType;
    flt.Q.setValueAtTime(fltQ, t0);
    flt.frequency.setValueAtTime(fHi, t0);
    flt.frequency.exponentialRampToValueAtTime(fLo, t0 + dur);
    var gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(nPeak, t0 + 0.003);
    gn.gain.exponentialRampToValueAtTime(nMid, t0 + 0.022);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(gn); gn.connect(ctx.destination);

    var osc = ctx.createOscillator();
    osc.type = oscType;
    osc.frequency.setValueAtTime(oHi, t0);
    osc.frequency.exponentialRampToValueAtTime(oLo, t0 + oDur);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(oPeak, t0 + 0.002);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + oDur);
    osc.connect(og); og.connect(ctx.destination);

    var nOff = Math.random() * 1.2;
    src.start(t0, nOff); src.stop(t0 + dur + 0.01);
    osc.start(t0); osc.stop(t0 + oDur + 0.01);
  }catch(e){}
}
/* 2. Explosions, grenade launch, cooldown/no-biomass blip */
function playExplosionSound(big){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var dur = big ? 0.56 : 0.42;
    var sub = ctx.createOscillator(), punch = ctx.createOscillator();
    var gSub = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(big ? 88 : 96, t0);
    sub.frequency.exponentialRampToValueAtTime(26, t0 + dur * 0.78);
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(big ? 58 : 66, t0);
    punch.frequency.exponentialRampToValueAtTime(24, t0 + dur * 0.65);
    gSub.gain.setValueAtTime(0.0001, t0);
    gSub.gain.linearRampToValueAtTime(big ? 0.092 : 0.074, t0 + 0.012);
    gSub.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.85);
    sub.connect(gSub); punch.connect(gSub); gSub.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.setValueAtTime(1.1, t0);
    lp.frequency.setValueAtTime(big ? 960 : 880, t0);
    lp.frequency.exponentialRampToValueAtTime(125, t0 + dur);
    var gNoise = ctx.createGain();
    gNoise.gain.setValueAtTime(0.0001, t0);
    gNoise.gain.linearRampToValueAtTime(big ? 0.068 : 0.055, t0 + 0.016);
    gNoise.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(lp); lp.connect(gNoise); gNoise.connect(ctx.destination);

    sub.start(t0); punch.start(t0); noise.start(t0);
    sub.stop(t0 + dur + 0.02); punch.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playGrenadeLaunchSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.16;
    var osc = ctx.createOscillator(), og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t0);
    osc.frequency.exponentialRampToValueAtTime(58, t0 + 0.11);
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(0.038, t0 + 0.012);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
    osc.connect(og); og.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(1.6, t0);
    bp.frequency.setValueAtTime(360, t0);
    bp.frequency.exponentialRampToValueAtTime(980, t0 + 0.06);
    bp.frequency.exponentialRampToValueAtTime(420, t0 + dur);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.025, t0 + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);

    osc.start(t0); noise.start(t0);
    osc.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playDenyBlipSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.085;
    var osc = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(132, t0);
    osc.frequency.exponentialRampToValueAtTime(88, t0 + dur);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.034, t0 + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* Infect whiff: short soft swish */
function playInfectWhiffSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.095;
    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(2.2, t0);
    bp.frequency.setValueAtTime(920, t0);
    bp.frequency.exponentialRampToValueAtTime(380, t0 + dur);
    var gn = ctx.createGain();
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.026, t0 + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(gn); gn.connect(ctx.destination);
    noise.start(t0); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 3. Brute smash: wind-up & impact */
function playBruteWindupSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.36;
    var growl = ctx.createOscillator(), sub = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(56, t0);
    growl.frequency.exponentialRampToValueAtTime(114, t0 + dur * 0.85);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(40, t0);
    sub.frequency.exponentialRampToValueAtTime(76, t0 + dur * 0.85);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.6, t0);
    lp.frequency.setValueAtTime(170, t0);
    lp.frequency.exponentialRampToValueAtTime(520, t0 + dur * 0.85);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.048, t0 + 0.24);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    growl.connect(lp); sub.connect(lp); lp.connect(gn); gn.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(2.0, t0);
    bp.frequency.setValueAtTime(200, t0);
    bp.frequency.exponentialRampToValueAtTime(480, t0 + dur * 0.85);
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.018, t0 + 0.22);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);

    growl.start(t0); sub.start(t0); noise.start(t0);
    growl.stop(t0 + dur + 0.02); sub.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playBruteImpactSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.36;
    var sub = ctx.createOscillator(), body = ctx.createOscillator(), gSub = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, t0);
    sub.frequency.exponentialRampToValueAtTime(28, t0 + dur * 0.9);
    body.type = 'triangle';
    body.frequency.setValueAtTime(58, t0);
    body.frequency.exponentialRampToValueAtTime(24, t0 + dur * 0.75);
    gSub.gain.setValueAtTime(0.0001, t0);
    gSub.gain.linearRampToValueAtTime(0.090, t0 + 0.01);
    gSub.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    sub.connect(gSub); body.connect(gSub); gSub.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(1.2, t0);
    bp.frequency.setValueAtTime(1400, t0);
    bp.frequency.exponentialRampToValueAtTime(240, t0 + 0.24);
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.056, t0 + 0.008);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);

    sub.start(t0); body.start(t0); noise.start(t0);
    sub.stop(t0 + dur + 0.02); body.stop(t0 + dur + 0.02); noise.stop(t0 + 0.27);
  }catch(e){}
}
/* 4. Mutations: rising transformation swell pitched by type + denied thud */
function playMutateSound(cls, isAI){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var dur = isAI ? 0.28 : 0.36;
    /* Pitch order: Brute lowest < Mutator < Runner < Infector highest */
    var f0 = cls === 'brutal' ? 92 : cls === 'mutator' ? 142 : cls === 'runner' ? 196 : 254;
    var f1 = cls === 'brutal' ? 190 : cls === 'mutator' ? 305 : cls === 'runner' ? 420 : 540;
    var baseGain = isAI ? 0.034 : 0.050;

    var main = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gm = ctx.createGain();
    main.type = 'sawtooth';
    main.frequency.setValueAtTime(f0, t0);
    main.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.88);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.4, t0);
    lp.frequency.setValueAtTime(f0 * 2.2, t0);
    lp.frequency.exponentialRampToValueAtTime(f1 * 3.4, t0 + dur * 0.88);
    gm.gain.setValueAtTime(0.0001, t0);
    gm.gain.linearRampToValueAtTime(baseGain, t0 + dur * 0.35);
    gm.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    main.connect(lp); lp.connect(gm); gm.connect(ctx.destination);

    var shim = ctx.createOscillator(), shim2 = ctx.createOscillator(), gs = ctx.createGain();
    shim.type = 'sine';
    shim.frequency.setValueAtTime(f0 * 2.0, t0);
    shim.frequency.exponentialRampToValueAtTime(f1 * 2.5, t0 + dur * 0.9);
    shim2.type = 'triangle';
    shim2.frequency.setValueAtTime(f0 * 3.01, t0);
    shim2.frequency.exponentialRampToValueAtTime(f1 * 3.02, t0 + dur * 0.9);
    gs.gain.setValueAtTime(0.0001, t0);
    gs.gain.linearRampToValueAtTime(baseGain * 0.48, t0 + dur * 0.48);
    gs.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    shim.connect(gs); shim2.connect(gs); gs.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), gn = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(2.5, t0);
    bp.frequency.setValueAtTime(f0 * 2.2, t0);
    bp.frequency.exponentialRampToValueAtTime(f1 * 2.4, t0 + dur * 0.9);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(baseGain * 0.34, t0 + dur * 0.42);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(gn); gn.connect(ctx.destination);

    main.start(t0); shim.start(t0); shim2.start(t0); noise.start(t0);
    main.stop(t0 + dur + 0.02); shim.stop(t0 + dur + 0.02); shim2.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playMutateDeniedSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.14;
    var osc = ctx.createOscillator(), sub = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, t0);
    osc.frequency.exponentialRampToValueAtTime(48, t0 + dur);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(64, t0);
    sub.frequency.exponentialRampToValueAtTime(36, t0 + dur);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(210, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.048, t0 + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(lp); sub.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    osc.start(t0); sub.start(t0);
    osc.stop(t0 + dur + 0.02); sub.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 5. Alarms: outbreak descending siren sweep, threat rise sequence, Severe sting */
function playOutbreakAlarmSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.70;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    o1.type = 'sawtooth';
    o1.frequency.setValueAtTime(840, t0);
    o1.frequency.exponentialRampToValueAtTime(520, t0 + 0.30);
    o1.frequency.exponentialRampToValueAtTime(290, t0 + dur);
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(420, t0);
    o2.frequency.exponentialRampToValueAtTime(260, t0 + 0.30);
    o2.frequency.exponentialRampToValueAtTime(145, t0 + dur);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.0, t0);
    lp.frequency.setValueAtTime(1800, t0);
    lp.frequency.exponentialRampToValueAtTime(460, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.046, t0 + 0.04);
    gn.gain.setValueAtTime(0.040, t0 + 0.42);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
  }catch(e){}
}
function playThreatRiseSound(lvl){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var base = 370 + Math.max(0, (lvl || 1) - 1) * 40;
    var notes = [base, base * 1.24, base * 1.50];
    for (var i = 0; i < notes.length; i++){
      var st = t0 + i * 0.105, nd = 0.095;
      var o = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(notes[i], st);
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(notes[i] * 0.5, st);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1500, st);
      gn.gain.setValueAtTime(0.0001, st);
      gn.gain.linearRampToValueAtTime(0.040, st + 0.012);
      gn.gain.exponentialRampToValueAtTime(0.0001, st + nd);
      o.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o.start(st); o2.start(st);
      o.stop(st + nd + 0.02); o2.stop(st + nd + 0.02);
    }
  }catch(e){}
}
function playSevereAlarmSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.96;
    /* Low ominous horn bed */
    var low1 = ctx.createOscillator(), low2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gLow = ctx.createGain();
    low1.type = 'sawtooth'; low1.frequency.setValueAtTime(130, t0);
    low2.type = 'sawtooth'; low2.frequency.setValueAtTime(195, t0);
    lp.type = 'lowpass'; lp.Q.setValueAtTime(2.2, t0);
    lp.frequency.setValueAtTime(760, t0);
    lp.frequency.exponentialRampToValueAtTime(320, t0 + dur);
    gLow.gain.setValueAtTime(0.0001, t0);
    gLow.gain.linearRampToValueAtTime(0.052, t0 + 0.06);
    gLow.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    low1.connect(lp); low2.connect(lp); lp.connect(gLow); gLow.connect(ctx.destination);
    low1.start(t0); low2.start(t0);
    low1.stop(t0 + dur + 0.02); low2.stop(t0 + dur + 0.02);

    /* Urgent double klaxon sting */
    var hits = [
      { off: 0.00, fStart: 440, fEnd: 660, len: 0.24 },
      { off: 0.26, fStart: 523, fEnd: 698, len: 0.64 }
    ];
    for (var i = 0; i < hits.length; i++){
      var h = hits[i], st = t0 + h.off;
      var k1 = ctx.createOscillator(), k2 = ctx.createOscillator();
      var klp = ctx.createBiquadFilter(), kg = ctx.createGain();
      k1.type = 'sawtooth';
      k1.frequency.setValueAtTime(h.fStart, st);
      k1.frequency.linearRampToValueAtTime(h.fEnd, st + Math.min(0.16, h.len));
      k2.type = 'triangle';
      k2.frequency.setValueAtTime(h.fStart * 0.75, st);
      k2.frequency.linearRampToValueAtTime(h.fEnd * 0.75, st + Math.min(0.16, h.len));
      klp.type = 'lowpass'; klp.frequency.setValueAtTime(1600, st);
      kg.gain.setValueAtTime(0.0001, st);
      kg.gain.linearRampToValueAtTime(0.044, st + 0.025);
      kg.gain.exponentialRampToValueAtTime(0.0001, st + h.len);
      k1.connect(klp); k2.connect(klp); klp.connect(kg); kg.connect(ctx.destination);
      k1.start(st); k2.start(st);
      k1.stop(st + h.len + 0.02); k2.stop(st + h.len + 0.02);
    }
  }catch(e){}
}
/* 6. Sirens & spawns + deployment door thumps */
function playVehicleSpawnSound(kind){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    if (kind === 'squad' || kind === 'swatvan'){
      /* Two-tone alternating siren whoop (~1s) */
      var dur = 1.02;
      var hi = kind === 'swatvan' ? 680 : 780;
      var lo = kind === 'swatvan' ? 470 : 540;
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o1.type = 'triangle';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(lo, t0);
      o1.frequency.linearRampToValueAtTime(hi, t0 + 0.24);
      o1.frequency.linearRampToValueAtTime(lo, t0 + 0.50);
      o1.frequency.linearRampToValueAtTime(hi, t0 + 0.74);
      o1.frequency.linearRampToValueAtTime(lo * 0.92, t0 + dur);
      o2.frequency.setValueAtTime(lo * 0.5, t0);
      o2.frequency.linearRampToValueAtTime(hi * 0.5, t0 + 0.24);
      o2.frequency.linearRampToValueAtTime(lo * 0.5, t0 + 0.50);
      o2.frequency.linearRampToValueAtTime(hi * 0.5, t0 + 0.74);
      o2.frequency.linearRampToValueAtTime(lo * 0.46, t0 + dur);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1500, t0);
      gn.gain.setValueAtTime(0.0001, t0);
      gn.gain.linearRampToValueAtTime(0.036, t0 + 0.045);
      gn.gain.setValueAtTime(0.032, t0 + 0.80);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o1.start(t0); o2.start(t0);
      o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
    } else {
      /* Jeep: low engine-start rumble */
      var jDur = 0.58;
      var eng = ctx.createOscillator(), sub = ctx.createOscillator();
      var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      var lpj = ctx.createBiquadFilter(), gj = ctx.createGain();
      eng.type = 'sawtooth';
      eng.frequency.setValueAtTime(44, t0);
      eng.frequency.linearRampToValueAtTime(82, t0 + 0.18);
      eng.frequency.exponentialRampToValueAtTime(56, t0 + jDur);
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(88, t0);
      sub.frequency.linearRampToValueAtTime(132, t0 + 0.18);
      sub.frequency.exponentialRampToValueAtTime(88, t0 + jDur);
      lfo.type = 'sine'; lfo.frequency.setValueAtTime(18, t0);
      lfoG.gain.setValueAtTime(12, t0);
      lfo.connect(lfoG); lfoG.connect(eng.frequency);
      lpj.type = 'lowpass'; lpj.Q.setValueAtTime(1.8, t0);
      lpj.frequency.setValueAtTime(260, t0);
      gj.gain.setValueAtTime(0.0001, t0);
      gj.gain.linearRampToValueAtTime(0.055, t0 + 0.06);
      gj.gain.exponentialRampToValueAtTime(0.0001, t0 + jDur);
      eng.connect(lpj); sub.connect(lpj); lpj.connect(gj); gj.connect(ctx.destination);

      var noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuf(ctx);
      var lpn = ctx.createBiquadFilter(), gn2 = ctx.createGain();
      lpn.type = 'lowpass'; lpn.frequency.setValueAtTime(230, t0);
      gn2.gain.setValueAtTime(0.0001, t0);
      gn2.gain.linearRampToValueAtTime(0.032, t0 + 0.05);
      gn2.gain.exponentialRampToValueAtTime(0.0001, t0 + jDur);
      noise.connect(lpn); lpn.connect(gn2); gn2.connect(ctx.destination);

      eng.start(t0); sub.start(t0); lfo.start(t0); noise.start(t0);
      eng.stop(t0 + jDur + 0.02); sub.stop(t0 + jDur + 0.02);
      lfo.stop(t0 + jDur + 0.02); noise.stop(t0 + jDur + 0.02);
    }
  }catch(e){}
}
function playDeploySound(kind){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var dur = kind === 'swat' ? 0.12 : 0.095;
    var tone = ctx.createOscillator(), gt = ctx.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(kind === 'swat' ? 96 : 116, t0);
    tone.frequency.exponentialRampToValueAtTime(42, t0 + dur);
    gt.gain.setValueAtTime(0.0001, t0);
    gt.gain.linearRampToValueAtTime(0.050, t0 + 0.008);
    gt.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    tone.connect(gt); gt.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var bp = ctx.createBiquadFilter(), gn = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.setValueAtTime(1.4, t0);
    bp.frequency.setValueAtTime(kind === 'swat' ? 480 : 620, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.034, t0 + 0.006);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
    noise.connect(bp); bp.connect(gn); gn.connect(ctx.destination);

    tone.start(t0); noise.start(t0);
    tone.stop(t0 + dur + 0.02); noise.stop(t0 + 0.08);
  }catch(e){}
}
/* 7. Two-tone car horn */
function playCarHonkSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    if (!sfxThrottle('honk', 0.14, t0)) return;
    var dur = 0.18;
    var f1 = 340 + Math.random() * 45, f2 = f1 * 1.24;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
    o1.type = 'sawtooth'; o1.frequency.setValueAtTime(f1, t0);
    o2.type = 'sawtooth'; o2.frequency.setValueAtTime(f2, t0);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(1350, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.017, t0 + 0.015);
    gn.gain.setValueAtTime(0.016, t0 + 0.125);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 8. Human killed: short subtle low thud */
function playHumanKilledSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.11;
    var osc = ctx.createOscillator(), gn = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, t0);
    osc.frequency.exponentialRampToValueAtTime(42, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.042, t0 + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gn); gn.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    var lp = ctx.createBiquadFilter(), ng = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(260, t0);
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.016, t0 + 0.006);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
    noise.connect(lp); lp.connect(ng); ng.connect(ctx.destination);

    osc.start(t0); noise.start(t0);
    osc.stop(t0 + dur + 0.02); noise.stop(t0 + 0.08);
  }catch(e){}
}
/* 9. UI clicks: softer, shorter, rounded envelope */
function playUiClickSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime, dur = 0.045;
    var osc = ctx.createOscillator(), gn = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t0);
    osc.frequency.exponentialRampToValueAtTime(430, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(0.018, t0 + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gn); gn.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }catch(e){}
}
/* 10. Win & lose stings */
function playWinSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var seq = [
      { off: 0.00, f: 261.6, len: 0.16, g: 0.042 },
      { off: 0.13, f: 329.6, len: 0.16, g: 0.044 },
      { off: 0.26, f: 392.0, len: 0.16, g: 0.046 },
      { off: 0.40, f: 523.3, len: 0.65, g: 0.052 }
    ];
    for (var i = 0; i < seq.length; i++){
      var n = seq[i], st = t0 + n.off;
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o1.type = 'triangle'; o1.frequency.setValueAtTime(n.f, st);
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(i === 3 ? 392.0 : n.f * 0.5, st);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1850, st);
      gn.gain.setValueAtTime(0.0001, st);
      gn.gain.linearRampToValueAtTime(n.g, st + 0.018);
      gn.gain.exponentialRampToValueAtTime(0.0001, st + n.len);
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o1.start(st); o2.start(st);
      o1.stop(st + n.len + 0.02); o2.stop(st + n.len + 0.02);
    }
  }catch(e){}
}
function playLoseSound(){
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var seq = [
      { off: 0.00, f0: 196.0, f1: 185.0, len: 0.22, g: 0.044 },
      { off: 0.20, f0: 155.6, f1: 146.8, len: 0.24, g: 0.046 },
      { off: 0.42, f0: 123.5, f1: 82.4,  len: 0.52, g: 0.050 }
    ];
    for (var i = 0; i < seq.length; i++){
      var n = seq[i], st = t0 + n.off;
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(n.f0, st);
      o1.frequency.exponentialRampToValueAtTime(n.f1, st + n.len);
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(n.f0 * 0.5, st);
      o2.frequency.exponentialRampToValueAtTime(n.f1 * 0.5, st + n.len);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(620 - i * 110, st);
      gn.gain.setValueAtTime(0.0001, st);
      gn.gain.linearRampToValueAtTime(n.g, st + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, st + n.len);
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(ctx.destination);
      o1.start(st); o2.start(st);
      o1.stop(st + n.len + 0.02); o2.stop(st + n.len + 0.02);
    }
  }catch(e){}
}
/* 11. Ambient city bed: very quiet distant traffic hum in real gameplay only */
function startAmbientBed(){
  if (_ambientBed) return;
  if (!soundOn || !S || !S.running || S.demo || S.over) return;
  var ctx = getAudioCtx(); if (!ctx) return;
  try{
    var t0 = ctx.currentTime;
    var master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.linearRampToValueAtTime(1.0, t0 + 0.8);
    master.connect(ctx.destination);

    var noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuf(ctx);
    noise.loop = true;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(165, t0); lp.Q.setValueAtTime(0.7, t0);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.011, t0);
    noise.connect(lp); lp.connect(ng); ng.connect(master);

    var osc = ctx.createOscillator();
    osc.type = 'sine'; osc.frequency.setValueAtTime(58, t0);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.005, t0);
    osc.connect(og); og.connect(master);

    noise.start(t0); osc.start(t0);
    _ambientBed = { ctx: ctx, master: master, noise: noise, osc: osc };
  }catch(e){}
}
function stopAmbientBed(){
  if (!_ambientBed) return;
  var bed = _ambientBed;
  _ambientBed = null;
  try{
    var t = bed.ctx.currentTime;
    bed.master.gain.cancelScheduledValues(t);
    bed.master.gain.setValueAtTime(Math.max(0.0001, bed.master.gain.value), t);
    bed.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    bed.noise.stop(t + 0.10);
    bed.osc.stop(t + 0.10);
    setTimeout(function(){
      try{ bed.noise.disconnect(); bed.osc.disconnect(); bed.master.disconnect(); }catch(e){}
    }, 140);
  }catch(e){}
}
function syncAmbientBed(){
  if (soundOn && S && S.running && !S.demo && !S.over) startAmbientBed();
  else stopAmbientBed();
}
function playInfectSound(){
  if (!soundOn || (S && S.demo)) return;
  try{
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    var t0 = AC.currentTime;
    if (t0 - _lastInfectSfx < 0.055) return;
    _lastInfectSfx = t0;
    var dur = 0.42;

    /* Low growling snarl oscillator + sub layer with FM vocal grit */
    var growl = AC.createOscillator();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(92, t0);
    growl.frequency.linearRampToValueAtTime(126, t0 + 0.11);
    growl.frequency.exponentialRampToValueAtTime(56, t0 + dur);

    var sub = AC.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(52, t0);
    sub.frequency.linearRampToValueAtTime(68, t0 + 0.10);
    sub.frequency.exponentialRampToValueAtTime(36, t0 + dur);

    var lfo = AC.createOscillator();
    var lfoGain = AC.createGain();
    lfo.type = 'sawtooth';
    lfo.frequency.setValueAtTime(29, t0);
    lfo.frequency.linearRampToValueAtTime(21, t0 + dur);
    lfoGain.gain.setValueAtTime(14, t0);
    lfoGain.gain.linearRampToValueAtTime(22, t0 + 0.12);
    lfoGain.gain.linearRampToValueAtTime(6, t0 + dur);
    lfo.connect(lfoGain);
    lfoGain.connect(growl.frequency);

    var lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(3.6, t0);
    lp.frequency.setValueAtTime(160, t0);
    lp.frequency.exponentialRampToValueAtTime(640, t0 + 0.13);
    lp.frequency.exponentialRampToValueAtTime(140, t0 + dur);

    var gBody = AC.createGain();
    gBody.gain.setValueAtTime(0.0001, t0);
    gBody.gain.linearRampToValueAtTime(0.055, t0 + 0.10);
    gBody.gain.exponentialRampToValueAtTime(0.036, t0 + 0.24);
    gBody.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    growl.connect(lp);
    sub.connect(lp);
    lp.connect(gBody);
    gBody.connect(AC.destination);

    /* Breathy whoosh/snarl swell using a cached white-noise buffer */
    if (!_infectNoiseBuf || _infectNoiseBuf.sampleRate !== AC.sampleRate){
      var len = Math.floor(AC.sampleRate * 0.45);
      _infectNoiseBuf = AC.createBuffer(1, len, AC.sampleRate);
      var ch = _infectNoiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    var noise = AC.createBufferSource();
    noise.buffer = _infectNoiseBuf;
    var bp = AC.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.0, t0);
    bp.frequency.setValueAtTime(260, t0);
    bp.frequency.exponentialRampToValueAtTime(920, t0 + 0.13);
    bp.frequency.exponentialRampToValueAtTime(290, t0 + dur);

    var gNoise = AC.createGain();
    gNoise.gain.setValueAtTime(0.0001, t0);
    gNoise.gain.linearRampToValueAtTime(0.038, t0 + 0.11);
    gNoise.gain.exponentialRampToValueAtTime(0.018, t0 + 0.25);
    gNoise.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    noise.connect(bp);
    bp.connect(gNoise);
    gNoise.connect(AC.destination);

    growl.start(t0); sub.start(t0); lfo.start(t0); noise.start(t0);
    growl.stop(t0 + dur + 0.02); sub.stop(t0 + dur + 0.02);
    lfo.stop(t0 + dur + 0.02); noise.stop(t0 + dur + 0.02);
  }catch(e){}
}

/* ============================================================
   THREE.JS SCENE
   ============================================================ */
var renderer, scene, camera, militaryGroup;
var dayHemi = null, daySun = null;
var SKY_CALM = null, SKY_OUTBREAK = null; /* set in initThree once THREE is ready */
var buildingMeshes = [];
var playerOccluded = false;
var viewMode = 'third'; /* 'third' = follow camera · 'fp' = first person at the character's eyes */
var fpYaw = -Math.PI/2;
function angleLerp(a, b, t){
  var d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
function setViewMode(mode){
  viewMode = mode;
  if (S) fpYaw = S.player.dir;
  if (camera){ camera.fov = viewMode === 'fp' ? 70 : 55; camera.updateProjectionMatrix(); }
  var btn = document.getElementById('btnView');
  if (btn) btn.textContent = viewMode === 'fp' ? '🎥 3rd Person' : '🎥 1st Person';
}
var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Does the segment (x1,z1)->(x2,z2) cross this rect before reaching the end point? */
function segHitsRect(x1, z1, x2, z2, minX, maxX, minZ, maxZ){
  var dx = x2 - x1, dz = z2 - z1, tmin = 0, tmax = 1, i, t1, t2, tmp;
  if (Math.abs(dx) < 1e-6){ if (x1 < minX || x1 > maxX) return false; }
  else { t1 = (minX - x1) / dx; t2 = (maxX - x1) / dx; if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return false; }
  if (Math.abs(dz) < 1e-6){ if (z1 < minZ || z1 > maxZ) return false; }
  else { t1 = (minZ - z1) / dz; t2 = (maxZ - z1) / dz; if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return false; }
  /* Only counts if the building is genuinely between camera and target, not past it */
  return tmin < 0.96;
}
function distToBuilding(b, x, y){
  var dx = Math.max(b.x - x, 0, x - (b.x + b.w));
  var dy = Math.max(b.y - y, 0, y - (b.y + b.h));
  return Math.sqrt(dx*dx + dy*dy);
}
function applyBuildingOpacity(entry, opacity){
  entry.opacity = opacity;
  var faded = opacity < 0.999;
  if (entry.baseMats && entry.fadeMats){
    var wantMats = faded ? entry.fadeMats : entry.baseMats;
    if (entry.mesh.material !== wantMats) entry.mesh.material = wantMats;
    if (faded){
      entry.fadeMats[0].opacity = opacity;
      entry.fadeMats[1].opacity = opacity;
    }
    if (entry.acMesh){
      var wantAc = faded ? entry.fadeAcMat : entry.baseAcMat;
      if (entry.acMesh.material !== wantAc) entry.acMesh.material = wantAc;
      if (faded && entry.fadeAcMat) entry.fadeAcMat.opacity = opacity;
    }
  } else {
    for (var i = 0; i < entry.mats.length; i++){
      var m = entry.mats[i];
      if (m.transparent !== faded){ m.transparent = faded; m.needsUpdate = true; }
      m.opacity = opacity; m.depthWrite = !faded;
    }
    if (entry.acMat){
      if (entry.acMat.transparent !== faded){ entry.acMat.transparent = faded; entry.acMat.needsUpdate = true; }
      entry.acMat.opacity = opacity; entry.acMat.depthWrite = !faded;
    }
  }
  entry.mesh.renderOrder = faded ? 5 : 0;
  entry.mesh.castShadow = !faded;
  if (entry.acMesh) entry.acMesh.renderOrder = faded ? 5 : 0;
}
/* Building transparency — occlusion is decided by a real 3D raycast from the
   camera to the character, so building HEIGHT counts. */
var fadeRay = null, buildingMeshList = [], _occTick = 0, _lastDayProg = -1, _occDir = null;
var _occNearMeshes = [], _occOthers = [];
function markOccluders(tx, ty, tz, strength, isPlayer, nearList){
  if (!_occDir) _occDir = new THREE.Vector3();
  _occDir.set(tx, ty, tz).sub(camera.position);
  var distT = _occDir.length(); if (distT < 0.001) return;
  _occDir.multiplyScalar(1 / distT);
  fadeRay.set(camera.position, _occDir);
  fadeRay.far = distT * 0.97;
  var hits = fadeRay.intersectObjects(nearList || buildingMeshList, false);
  for (var i = 0; i < hits.length; i++){
    var entry = hits[i].object.userData._bEntry;
    if (entry){
      if (strength < entry.target) entry.target = strength;
      if (isPlayer) playerOccluded = true;
    }
  }
}
function updateBuildingTransparency(){
  if (!S || !camera || !buildingMeshes.length) return;
  if (!fadeRay) fadeRay = new THREE.Raycaster();
  _occTick++;
  var p = S.player;
  var focus = (S.demo && typeof getDemoCamFocus === 'function') ? getDemoCamFocus() : p;
  var px = to3X(focus.x), pz = to3Z(focus.y);
  var cullB = (!S.demo && viewMode === 'fp') ? 68 : 44;
  var i, e, b, mp;
  /* Run raycast occlusion every 2nd frame; smoothly interpolate opacities every frame */
  if ((_occTick & 1) === 0){
    playerOccluded = false;
    _occNearMeshes.length = 0;
    for (i = 0; i < buildingMeshes.length; i++){
      e = buildingMeshes[i];
      e.target = 1;
      mp = e.mesh.position;
      var inView = Math.abs(mp.x - px) < cullB && Math.abs(mp.z - pz) < cullB;
      if (e.mesh.visible !== inView) e.mesh.visible = inView;
      if (e.acMesh){
        var acVis = inView && Math.abs(e.acMesh.position.x - px) < 34 && Math.abs(e.acMesh.position.z - pz) < 30;
        if (e.acMesh.visible !== acVis) e.acMesh.visible = acVis;
      }
      if (inView && Math.abs(mp.x - px) < 38 && Math.abs(mp.z - pz) < 38) _occNearMeshes.push(e.mesh);
    }
    if (!S.demo && viewMode === 'fp'){
      for (var step = 20; step <= 260; step += 20){
        var fx = p.x + Math.cos(p.dir) * step, fy = p.y + Math.sin(p.dir) * step;
        var hitAhead = false;
        for (i = 0; i < buildingMeshes.length; i++){
          b = buildingMeshes[i].building;
          if (fx > b.x - 14 && fx < b.x + b.w + 14 && fy > b.y - 14 && fy < b.y + b.h + 14){
            buildingMeshes[i].target = Math.min(buildingMeshes[i].target, 0.15);
            playerOccluded = true; hitAhead = true;
          }
        }
        if (hitAhead) break;
      }
    } else if (_occNearMeshes.length){
      markOccluders(px, 1.1, pz, 0.10, focus === p, _occNearMeshes);
      markOccluders(px, 2.1, pz, 0.10, focus === p, _occNearMeshes);
      if ((_occTick & 3) === 0){
        var o0 = null, o1 = null, o2 = null, o3 = null;
        var d0 = 1e18, d1 = 1e18, d2 = 1e18, d3 = 1e18;
        var maxD2 = 340 * 340;
        for (i = 0; i < S.zombies.length; i++){
          var zd2 = dist2(S.zombies[i], focus);
          if (zd2 < maxD2){
            if (zd2 < d0){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = o0; d1 = d0; o0 = S.zombies[i]; d0 = zd2; }
            else if (zd2 < d1){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = S.zombies[i]; d1 = zd2; }
            else if (zd2 < d2){ o3 = o2; d3 = d2; o2 = S.zombies[i]; d2 = zd2; }
            else if (zd2 < d3){ o3 = S.zombies[i]; d3 = zd2; }
          }
        }
        for (i = 0; i < S.humans.length; i++){
          var hd2 = dist2(S.humans[i], focus);
          if (hd2 < maxD2){
            if (hd2 < d0){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = o0; d1 = d0; o0 = S.humans[i]; d0 = hd2; }
            else if (hd2 < d1){ o3 = o2; d3 = d2; o2 = o1; d2 = d1; o1 = S.humans[i]; d1 = hd2; }
            else if (hd2 < d2){ o3 = o2; d3 = d2; o2 = S.humans[i]; d2 = hd2; }
            else if (hd2 < d3){ o3 = S.humans[i]; d3 = hd2; }
          }
        }
        if (o0) markOccluders(to3X(o0.x), 1.1, to3Z(o0.y), 0.35, false, _occNearMeshes);
        if (o1) markOccluders(to3X(o1.x), 1.1, to3Z(o1.y), 0.35, false, _occNearMeshes);
        if (o2) markOccluders(to3X(o2.x), 1.1, to3Z(o2.y), 0.35, false, _occNearMeshes);
        if (o3) markOccluders(to3X(o3.x), 1.1, to3Z(o3.y), 0.35, false, _occNearMeshes);
      }
    }
    for (i = 0; i < _occNearMeshes.length; i++){
      e = _occNearMeshes[i].userData._bEntry;
      b = e.building;
      var nd = distToBuilding(b, focus.x, focus.y);
      if (nd < 45) e.target = Math.min(e.target, 0.20);
      else if (nd < 115) e.target = Math.min(e.target, 0.42);
    }
    if (S.player.beaconMat) S.player.beaconMat.opacity = playerOccluded ? 0.75 : 0.16;
    if (S.player.beacon) S.player.beacon.visible = true;
  }
  for (i = 0; i < buildingMeshes.length; i++){
    e = buildingMeshes[i];
    if (!e.mesh.visible && e.opacity === 1 && e.target === 1) continue;
    var cur = (e.opacity === undefined ? 1 : e.opacity);
    var next = cur + (e.target - cur) * 0.35;
    if (Math.abs(e.target - next) < 0.01) next = e.target;
    if (Math.abs(next - cur) > 0.001 || fadedStateChanged(e, next)) applyBuildingOpacity(e, next);
  }
}
function fadedStateChanged(e, next){ return (next < 0.999) !== ((e.opacity || 1) < 0.999); }
/* The game stays in bright daytime from first stroll to full outbreak:
   once the panic starts the sky only deepens to a slightly richer blue
   and the light barely changes — it never goes to dusk or night. */
function updateDayLighting(){
  if (!scene || !SKY_CALM) return;
  var prog = 0;
  if (S && S.outbreakStarted) prog = Math.min(1, Math.max(0, (S.t - S.outbreakT) / 12));
  if (_lastDayProg === prog) return;
  _lastDayProg = prog;
  scene.background.copy(SKY_CALM).lerp(SKY_OUTBREAK, prog);
  if (scene.fog) scene.fog.color.copy(scene.background);
  if (dayHemi) dayHemi.intensity = 1.85 + (1.75 - 1.85) * prog;
  if (daySun) daySun.intensity = 3.4 + (3.2 - 3.4) * prog;
  if (renderer) renderer.toneMappingExposure = 1.35 - 0.03 * prog;
}
var _labelMatCache = {};
function getLabelMat(text, color, isFloat){
  var key = text + '|' + color;
  if (_labelMatCache[key]){
    return isFloat ? _labelMatCache[key].clone() : _labelMatCache[key];
  }
  var c = document.createElement('canvas'); c.width = 256; c.height = 64;
  var g = c.getContext('2d');
  g.font = '800 30px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 8;
  g.fillStyle = color; g.fillText(text, 128, 32);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  _labelMatCache[key] = mat;
  return isFloat ? mat.clone() : mat;
}
function makeLabelSprite(text, color, isFloat){
  var sp = new THREE.Sprite(getLabelMat(text, color, isFloat));
  sp.scale.set(3.4, 0.85, 1);
  return sp;
}
var _hpBgMat = null, _hpFgMats = null;
function getHpBarMats(){
  if (_hpBgMat) return;
  _hpBgMat = new THREE.SpriteMaterial({ color: 0x111111, transparent: true, opacity: .75, depthWrite: false });
  _hpFgMats = {
    0x57e389: new THREE.SpriteMaterial({ color: 0x57e389, transparent: true, depthWrite: false }),
    0xff5a4e: new THREE.SpriteMaterial({ color: 0xff5a4e, transparent: true, depthWrite: false }),
    0x9fc2ff: new THREE.SpriteMaterial({ color: 0x9fc2ff, transparent: true, depthWrite: false }),
    0xffd166: new THREE.SpriteMaterial({ color: 0xffd166, transparent: true, depthWrite: false })
  };
}
function makeHpBar(w){
  getHpBarMats();
  var grp = new THREE.Group();
  var bg = new THREE.Sprite(_hpBgMat);
  bg.scale.set(w, 0.22, 1);
  var fg = new THREE.Sprite(_hpFgMats[0x57e389]);
  fg.scale.set(w, 0.14, 1);
  grp.add(bg); grp.add(fg); grp.userData.fg = fg; grp.userData.w = w; grp.userData.col = 0x57e389;
  grp.visible = false;
  return grp;
}
function setHpBar(grp, frac, color){
  var vis = frac < 0.999;
  if (grp.visible !== vis) grp.visible = vis;
  if (!vis) return;
  var fg = grp.userData.fg, w = grp.userData.w;
  fg.scale.x = Math.max(0.01, w * Math.max(0, frac));
  fg.position.x = -(w - fg.scale.x) / 2;
  if (color && grp.userData.col !== color){
    grp.userData.col = color;
    getHpBarMats();
    fg.material = _hpFgMats[color] || (_hpFgMats[color] = new THREE.SpriteMaterial({ color: color, transparent: true, depthWrite: false }));
  }
}
function groundTexture(){
  var c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  var g = c.getContext('2d');
  g.fillStyle = '#6a725e'; g.fillRect(0,0,1024,1024);
  // city blocks (sidewalk / lots)
  g.fillStyle = '#858f82';
  for (var i=0;i<40;i++){ g.fillRect(Math.random()*1024, Math.random()*1024, 60+Math.random()*120, 60+Math.random()*120); }
  // speckle
  g.fillStyle = 'rgba(255,255,255,.07)';
  for (var j=0;j<2200;j++){ g.fillRect(Math.random()*1024, Math.random()*1024, 2, 2); }
  g.fillStyle = 'rgba(0,0,0,.08)';
  for (var k=0;k<1400;k++){ g.fillRect(Math.random()*1024, Math.random()*1024, 3, 3); }
  var tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function buildingTexture(idx){
  var c = document.createElement('canvas'); c.width = 128; c.height = 256;
  var g = c.getContext('2d');
  var palette = [
    '#525961', /* muted charcoal grey */
    '#7c4337', /* brick red-brown */
    '#856f53', /* warm sandstone tan */
    '#495c6f', /* slate blue-grey */
    '#665c52', /* muted taupe */
    '#636a71', /* mid-dark concrete grey */
    '#6e3d33', /* deep terracotta brick */
    '#556358'  /* muted sage-slate */
  ];
  var base = palette[idx % palette.length];
  g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  /* Subtle horizontal floor ledges & roof cornice band for architectural depth */
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, 128, 12);
  g.fillStyle = 'rgba(0,0,0,.12)';
  for (var fy = 0; fy < 7; fy++) g.fillRect(0, 22 + fy * 32, 128, 2);
  for (var y = 0; y < 7; y++) for (var x = 0; x < 4; x++){
    var wx = 12 + x * 28, wy = 28 + y * 32;
    /* Crisp dark window frame */
    g.fillStyle = 'rgba(18,22,26,.65)';
    g.fillRect(wx - 2, wy - 2, 22, 24);
    /* Contrasting dark daytime glass vs occasional warm lit office pane */
    var lit = ((idx * 7 + y * 5 + x * 3) % 11) === 0;
    g.fillStyle = lit ? '#d9b56a' : '#243545';
    g.fillRect(wx, wy, 18, 20);
    if (!lit){
      g.fillStyle = 'rgba(130,175,205,.24)';
      g.fillRect(wx + 2, wy + 2, 14, 6);
    }
  }
  var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function initThree(){
  if (!THREE.BufferGeometryUtils){
    THREE.BufferGeometryUtils = {
      mergeGeometries: function(list){
        if (!list || !list.length) return null;
        var norm = [];
        for (var i = 0; i < list.length; i++){
          norm.push(list[i].index ? list[i].toNonIndexed() : list[i]);
        }
        var keys = Object.keys(norm[0].attributes).filter(function(k){
          for (var j = 1; j < norm.length; j++) if (!norm[j].attributes[k]) return false;
          return true;
        });
        var merged = new THREE.BufferGeometry();
        for (var ki = 0; ki < keys.length; ki++){
          var key = keys[ki], itemSize = norm[0].attributes[key].itemSize, total = 0;
          for (var gi = 0; gi < norm.length; gi++) total += norm[gi].attributes[key].count;
          var arr = new Float32Array(total * itemSize), offset = 0;
          for (var gj = 0; gj < norm.length; gj++){
            var src = norm[gj].attributes[key].array;
            arr.set(src, offset);
            offset += src.length;
          }
          merged.setAttribute(key, new THREE.BufferAttribute(arr, itemSize));
        }
        merged.computeBoundingSphere();
        return merged;
      }
    };
  }
  var isSoftwareGl = (function(){
    try{
      var pgl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      if (!pgl) return true;
      var ext = pgl.getExtension('WEBGL_debug_renderer_info');
      var param = ext ? ext.UNMASKED_RENDERER_WEBGL : pgl.RENDERER;
      var gpu = String(pgl.getParameter(param) || '');
      var lc = pgl.getExtension('WEBGL_lose_context');
      if (lc) lc.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    }catch(e){ return false; }
  })();
  window.__isSoftwareGl = isSoftwareGl;
  var holder = document.getElementById('gl');
  renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = !isSoftwareGl;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  holder.appendChild(renderer.domElement);

  SKY_CALM = new THREE.Color(0xf2c98a); /* 06:45 morning */
  SKY_OUTBREAK = new THREE.Color(0xe8b87a); /* still bright daytime — just a deeper blue */
  scene = new THREE.Scene();
  scene.background = new THREE.Color().copy(SKY_CALM);
  scene.fog = new THREE.Fog(SKY_CALM.getHex(), 90, 210);

  camera = new THREE.PerspectiveCamera(55, window.innerWidth/window.innerHeight, 0.4, 225);

  // (No PMREM environment pass: it stalls software-WebGL loads.
  //  Hemisphere + directional lights carry the materials instead.)

  // Lights: bright calm-day sun to start; they dim slightly once the outbreak begins
  var hemi = new THREE.HemisphereLight(0xeef7ff, 0x8fa088, 1.85); scene.add(hemi); dayHemi = hemi;
  var sun = new THREE.DirectionalLight(0xffb45e, 3.6); /* morning low east sun, long shadows */ daySun = sun;
  sun.position.set(70, 20, -18); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.far = 120; sun.shadow.bias = -0.0005;
  sun.name = 'sun'; scene.add(sun); scene.add(sun.target);
  var fill = new THREE.DirectionalLight(0xbad8ff, 1.15); fill.position.set(-30, 24, -28); scene.add(fill);

  militaryGroup = new THREE.Group(); scene.add(militaryGroup);
  buildingMeshes = []; buildingMeshList = [];
  window.__parkedSpots = []; window.__parkedSpecs = []; window.__parkedExtras = []; window.__parkedExcluded = null;
  _buildParkedGrid();
  var parkedCarsGroup = new THREE.Group(); militaryGroup.add(parkedCarsGroup);
  window.__parkedCarsGroup = parkedCarsGroup;
  window.__rebuildParkedCarsMesh = function(excludeSet){ window.__parkedExcluded = excludeSet || null;
    while (parkedCarsGroup.children.length){ var ch = parkedCarsGroup.children[0]; parkedCarsGroup.remove(ch); if (ch.geometry) ch.geometry.dispose(); } };
  /* EXACT Studio world: layoutData/worldBuilders geometry, scaled 0.68 to
     game world; static meshes merged by material (same geometry, fewer
     draw calls for phone). Morning sun/shadows above; grass/tree fringe,
     roads, districts all from Studio builders. */
  try {
    var Z3 = globalThis.__PZ_STUDIO_ZONE3;
    var tex = Z3.createProceduralTextures(4);
    var built = Z3.buildMilitaryBaseWorld(tex, isSoftwareGl);
    built.root.scale.setScalar(0.68);
    built.root.updateMatrixWorld(true);
    var groups = {}, keep = [];
    built.root.traverse(function(o){
      if (!o.isMesh || !o.geometry || Array.isArray(o.material)) { if (o.isMesh) keep.push(o); return; }
      if (o.parent === built.routeDebugGroup) return;
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      var key = o.material.uuid;
      if (!groups[key]) groups[key] = { mat: o.material, geos: [], cast: o.castShadow, recv: o.receiveShadow };
      groups[key].geos.push(g);
      if (o.castShadow) groups[key].cast = true;
      if (o.receiveShadow) groups[key].recv = true;
    });
    Object.keys(groups).forEach(function(key){
      var gr = groups[key], pos = [], nor = [], uv = [];
      gr.geos.forEach(function(g){
        var p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
        for (var i = 0; i < p.count; i++){ pos.push(p.getX(i), p.getY(i), p.getZ(i));
          if (n) nor.push(n.getX(i), n.getY(i), n.getZ(i)); else nor.push(0,1,0);
          if (u) uv.push(u.getX(i), u.getY(i)); else uv.push(0,0); }
      });
      var mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      mg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      mg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      var mm = new THREE.Mesh(mg, gr.mat);
      mm.castShadow = gr.cast; mm.receiveShadow = gr.recv;
      militaryGroup.add(mm);
    });
    keep.forEach(function(o){ militaryGroup.add(o); });
    window.__studioZone3 = { zones: Z3.ZONES, routes: Z3.BASE_ROUTES, colliders: built.colliders.length };
  } catch (e) { if (window.console) console.error('Studio Zone3 exact port failed', e); }
  prewarmMutatorShaders();
  window.addEventListener('resize', function(){
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
/* ============================================================
   STREET BUILDERS — sidewalks with curbs, crosswalks, stop lines,
   traffic lights with walk signals, stop signs, trees, benches
   and storefront signs. Static geometry is merged per material
   so the whole living city costs only a handful of draw calls.
   ============================================================ */

function buildMilitaryDistricts(){
  var g=militaryGroup; if(!g) return;
  function box(x,y,w,h,ht,c){var m=new THREE.Mesh(new THREE.BoxGeometry(w*SCALE,ht,h*SCALE),new THREE.MeshLambertMaterial({color:c}));m.position.set(to3X(x),ht/2,to3Z(y));m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
  function slab(x,y,w,h,c){var m=box(x,y,w,h,0.18,c);m.position.y=0.09;return m;}
  function label(t,x,y,c,ht){try{var sp=makeLabelSprite(t,c||'#e8f5e9');sp.position.set(to3X(x),ht||7,to3Z(y));sp.scale.set(7,1.8,1);g.add(sp);}catch(e){}}
  function cyl(x,y,r,ht,c){var m=new THREE.Mesh(new THREE.CylinderGeometry(r*SCALE,r*SCALE,ht,14),new THREE.MeshLambertMaterial({color:c}));m.position.set(to3X(x),ht/2,to3Z(y));m.castShadow=true;g.add(m);return m;}
  // Building labels sit on their buildings (collision registered in buildMilitaryData)
  buildings.forEach(function(b){ if(b.label) label(b.label, b.x+b.w/2, b.y+b.h/2, '#ffffff', b.height+2.2); });
  // South MP gate: checkpoint booths are buildings; barrier arms + bollards, spawn stays open
  label('SOUTH GATE — MP CHECKPOINT', 3267, 3813,'#9fc2ff',6);
  box( 3079, 4005, 318, 31,0.5,0xd8d8d8); box( 3519, 4005, 318, 31,0.5,0xc03a2e);
  for(var bi=0;bi<7;bi++) cyl(2380+bi*105, 4162, 20, 1,0xd8b13a);
  // Center parade ground (open, marchable)
  slab( 3299, 2299, 1833, 1089,0x9a9a8a); label('PARADE GROUND', 3267, 2322,'#ffffff',5);
  for(var pi=0;pi<8;pi++) slab(2050+pi*185, 2299, 10, 1041,0xd8d8c8);
  // West tents beside barracks
  for(var k=0;k<5;k++){ var tent=box( 1906,880+k*400, 293, 290,2.4,0x5a6a4a); tent.rotation.y=0.0; }
  label('TENTS', 1888, 758,'#cfe8cf',5);
  // East motor pool: open slab, containers, parked jeep silhouettes are gameplay vehicles only
  slab( 5194, 2299, 1589, 1331,0x6a6a62); label('MOTOR POOL', 5142, 1735,'#ffffff',5);
  for(var q=0;q<6;q++) box(3800+(q%3)*420,2250+Math.floor(q/3)*300,300,130,2.4,[0x6a7a5a,0x8a6a4a,0x5a6a7a][q%3]);
  // NW shooting range + obstacle course + PT court
  slab( 1711, 920, 1833, 678,0xb8a878); label('SHOOTING RANGE', 1694, 684,'#ffffff',5);
  for(var ti=0;ti<6;ti++){ box(850+ti*220, 750, 110, 22,1.8,0xe8e8e0); box(850+ti*220, 750, 54, 24,1.0,0xc03a2e); }
  slab( 1711, 1512, 1833, 363,0xa89878); label('OBSTACLE COURSE / PT COURT', 1694, 1528,'#ffffff',5);
  for(var oi=0;oi<5;oi++){ box(850+oi*280, 1512, 220, 48,1.6,0x6a5a42); cyl(850+oi*280, 1392, 32, 3,0x4a4a42); }
  // NE helipad + static helicopter
  slab( 5621, 750, 1100, 678,0x555a55); label('HELIPAD', 5566, 464,'#ffffff',5);
  var pad=cyl( 5621, 750, 293, 0,0x3f4440); pad.position.y=0.11;
  label('H', 5566, 758,'#ffd166',3);
  var heli=box( 5621, 750, 367, 109,2,0x4a5a42); heli.position.y=2.0;
  box( 5621, 750, 61, 508,0.35,0x3a4a36).position.y=3.4;
  box( 5401, 750, 86, 363,1.2,0x3a4a36).position.y=2.0;
  // Perimeter fence posts (visual wire line; boundary collision is engine boundary)
  for(var fx=240;fx<=5160;fx+=240){ cyl(fx, 290, 12, 3,0x8a929a); cyl(fx, 4308, 12, 3,0x8a929a); }
  for(var fy=240;fy<=3560;fy+=240){ cyl( 293,fy, 12, 3,0x8a929a); cyl( 6306,fy, 12, 3,0x8a929a); }
  label('PERIMETER — WATCHTOWERS', 3267, 293,'#cfe8cf',13);
  // Comms mast by HQ
  cyl( 4094, 399, 17, 19,0x8a929a); box( 4094, 399, 183, 24,0.4,0x8a929a).position.y=14;

  // More interior roads (visual spurs connecting districts; AI pathing uses ring+center roads)
  [[1900,520,1900,2900],[4700,520,4700,4080],[520,1400,6080,1400],[2500,3200,6080,3200]].forEach(function(r){
    var vert=r[0]===r[2], len=Math.abs(vert?r[3]-r[1]:r[2]-r[0]);
    var m=box((r[0]+r[2])/2,(r[1]+r[3])/2,vert?136:len,vert?len:136,0.06,0x343a40); m.position.y=0.03; m.castShadow=false;
  });
  // Grass + boxy tree fringe beside/outside perimeter
  slab(3300,180,6600,360,0x5a7a42); slab(3300,4420,6600,360,0x5a7a42);
  slab(180,2300,360,4600,0x5a7a42); slab(6420,2300,360,4600,0x5a7a42);
  for(var ti2=0;ti2<90;ti2++){ var tx=120+((ti2*733)%6360), ty=(ti2%2?120+((ti2*389)%220):4260+((ti2*389)%220));
    if(ti2%3===0){ tx=(ti2%2?120+((ti2*389)%220):6260+((ti2*389)%220)); ty=120+((ti2*733)%4360); }
    cyl(tx,ty,16,1.6,0x5a4632); var crown=box(tx,ty,150,150,2.6,ti2%2?0x3f6a34:0x4a7a3a); crown.position.y=2.8; }
  // Density: crates/cones/barriers/parked jeep silhouettes (visual only)
  for(var di=0;di<36;di++){ box(900+(di%12)*430, 3550+Math.floor(di/12)*180, 120,90,1.4,[0x6a7a5a,0x8a6a4a,0x5a6a7a][di%3]); }
  for(var ci=0;ci<24;ci++) cyl(2450+ci*75, 3820, 18,1.0,0xd86a2a);
  for(var ji=0;ji<8;ji++){ box(4750+(ji%4)*360, 2050+Math.floor(ji/4)*420, 260,130,1.5,0x5a6248); box(4750+(ji%4)*360, 2050+Math.floor(ji/4)*420, 120,110,1.0,0x3a4232).position.y=1.9; }
  for(var fi=0;fi<10;fi++) box(1500+fi*360, 2300, 180,24,0.35,0xd8d8c8);
}
function buildSidewalks(){
  var geos = [], curbGeos = [];
  function slab(cx, cz, w, d){
    var g = new THREE.BoxGeometry(w * SCALE, 0.1, d * SCALE); g.translate(to3X(cx), 0.05, to3Z(cz)); geos.push(g);
    var cg = new THREE.BoxGeometry((w + 3) * SCALE, 0.05, (d + 3) * SCALE); cg.translate(to3X(cx), 0.025, to3Z(cz)); curbGeos.push(cg);
  }
  var i, j, side, a, b;
  var yBounds = [30].concat(ROAD_YS).concat([WORLD.h - 30]);
  for (i = 0; i < ROAD_XS.length; i++) for (side = -1; side <= 1; side += 2){
    for (j = 0; j < yBounds.length - 1; j++){
      if (ROAD_XS[i] === 1500 && yBounds[j] === 600 && yBounds[j + 1] === 1020) continue;
      a = yBounds[j] + (j === 0 ? 0 : SW_OFF + SW_W / 2);
      b = yBounds[j + 1] - (j === yBounds.length - 2 ? 0 : SW_OFF + SW_W / 2);
      if (b - a > 12) slab(ROAD_XS[i] + side * SW_OFF, (a + b) / 2, SW_W, b - a);
    }
  }
  /* Continuous curb sidewalk across the closed x=1500 Willow Park frontage along y=600 and y=1020 */
  slab(1500, 600 + SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  slab(1500, 1020 - SW_OFF, SW_OFF * 2 - SW_W, SW_W);
  var xBounds = [30].concat(ROAD_XS).concat([WORLD.w - 30]);
  for (i = 0; i < ROAD_YS.length; i++) for (side = -1; side <= 1; side += 2){
    for (j = 0; j < xBounds.length - 1; j++){
      a = xBounds[j] + (j === 0 ? 0 : SW_OFF + SW_W / 2);
      b = xBounds[j + 1] - (j === xBounds.length - 2 ? 0 : SW_OFF + SW_W / 2);
      if (b - a > 12) slab((a + b) / 2, ROAD_YS[i] + side * SW_OFF, b - a, SW_W);
    }
  }
  INT.forEach(function(it){
    for (var sx = -1; sx <= 1; sx += 2) for (var sz = -1; sz <= 1; sz += 2)
      slab(it.x + sx * SW_OFF, it.y + sz * SW_OFF, SW_W, SW_W);
  });
  if (THREE.BufferGeometryUtils){
    var curb = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(curbGeos),
      new THREE.MeshLambertMaterial({ color: 0x6d746c }));
    curb.receiveShadow = true; militaryGroup.add(curb);
    var walk = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(geos),
      new THREE.MeshLambertMaterial({ color: 0xa8b0a6 }));
    walk.receiveShadow = true; militaryGroup.add(walk);
  }
}
function buildCrosswalks(){
  var geos = [];
  function stripe(cx, cz, w, d){
    var g = new THREE.PlaneGeometry(w * SCALE, d * SCALE);
    g.rotateX(-Math.PI / 2); g.translate(to3X(cx), 0.045, to3Z(cz)); geos.push(g);
  }
  var stopOff = SW_OFF + SW_W / 2 + 6;
  var barDepth = SW_W - 10;
  INT.forEach(function(it){
    var skipSouth = (it.x === 1500 && it.y === 600);
    var skipNorth = (it.x === 1500 && it.y === 1020);
    var offs = [-54, -42, -30, -18, -6, 6, 18, 30, 42, 54], k;
    for (k = 0; k < offs.length; k++){
      if (!skipNorth) stripe(it.x + offs[k], it.y - SW_OFF, 7, barDepth);
      if (!skipSouth) stripe(it.x + offs[k], it.y + SW_OFF, 7, barDepth);
      stripe(it.x - SW_OFF, it.y + offs[k], barDepth, 7);
      stripe(it.x + SW_OFF, it.y + offs[k], barDepth, 7);
    }
    if (!skipNorth) stripe(it.x, it.y - stopOff, ROAD_HALF * 2 - 12, 4);
    if (!skipSouth) stripe(it.x, it.y + stopOff, ROAD_HALF * 2 - 12, 4);
    stripe(it.x - stopOff, it.y, 4, ROAD_HALF * 2 - 12);
    stripe(it.x + stopOff, it.y, 4, ROAD_HALF * 2 - 12);
  });
  if (THREE.BufferGeometryUtils){
    var m = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(geos),
      new THREE.MeshBasicMaterial({ color: 0xe8eee8, transparent: true, opacity: .82 }));
    m.renderOrder = 1; militaryGroup.add(m);
  }
}
function buildTrafficLights(){
  var poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 4.4, 6);
  var headGeo = new THREE.BoxGeometry(0.36, 1.0, 0.36);
  /* Lenses protrude cleanly out BOTH opposing travel faces of each head
     so approaching along either direction of the road shows lit lamps face-on. */
  var nsBulbGeo = new THREE.BoxGeometry(0.20, 0.20, 0.44);
  var ewBulbGeo = new THREE.BoxGeometry(0.44, 0.20, 0.20);
  var poleMat = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: .5, metalness: .6 });
  var headMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .6 });
  function bm(){ return new THREE.MeshBasicMaterial({ color: 0x2a2d2a }); }
  var cornerOff = ROAD_HALF + 5;
  var poleGeos = [], headGeos = [];
  INT.forEach(function(it){
    if (it.type !== 'light') return;
    var viz = { nsR: bm(), nsY: bm(), nsG: bm(), ewR: bm(), ewY: bm(), ewG: bm() };
    it.viz = viz;
    var gx = to3X(it.x + cornerOff), gz = to3Z(it.y + cornerOff);
    var pg = poleGeo.clone(); pg.translate(gx, 2.2, gz); poleGeos.push(pg);
    var grp = new THREE.Group();
    grp.position.set(gx, 0, gz);
    [['ns', -0.32, 0, viz.nsR, viz.nsY, viz.nsG, nsBulbGeo], ['ew', 0, -0.32, viz.ewR, viz.ewY, viz.ewG, ewBulbGeo]].forEach(function(cfg){
      var hg = headGeo.clone(); hg.translate(gx + cfg[1], 4.15, gz + cfg[2]); headGeos.push(hg);
      var mats = [cfg[3], cfg[4], cfg[5]];
      for (var b = 0; b < 3; b++){
        var bulb = new THREE.Mesh(cfg[6], mats[b]);
        bulb.position.set(cfg[1], 4.43 - b * 0.28, cfg[2]);
        grp.add(bulb);
      }
    });
    it.x3 = gx; it.z3 = gz;
    it.lightGrp = grp;
    it._visPhase = -1;
    militaryGroup.add(grp);
  });
  if (THREE.BufferGeometryUtils && poleGeos.length){
    militaryGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(poleGeos), poleMat));
    militaryGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(headGeos), headMat));
  }
}
function setBulb(mat, hex){ if (mat && mat.color.getHex() !== hex) mat.color.setHex(hex); }
var _lastLightPhase = -1;
function updateLightVisuals(cullX, cullZ, cxLim, czLim){
  var ph = Math.floor(cityTime * 4);
  var phaseChanged = ph !== _lastLightPhase;
  _lastLightPhase = ph;
  var hasCull = cullX !== undefined;
  for (var i = 0; i < INT.length; i++){
    var it = INT[i]; if (!it.viz) continue;
    var vis = !hasCull || (Math.abs(it.x3 - cullX) <= cxLim && Math.abs(it.z3 - cullZ) <= czLim);
    if (it.lightGrp && it.lightGrp.visible !== vis) it.lightGrp.visible = vis;
    if (!vis) continue;
    if (!phaseChanged && it._visPhase === ph) continue;
    it._visPhase = ph;
    var ns = lightState('NS', it), ew = lightState('EW', it), v = it.viz;
    setBulb(v.nsR, ns === 'red' ? 0xff2d20 : 0x401512);
    setBulb(v.nsY, ns === 'yellow' ? 0xffc21f : 0x40360f);
    setBulb(v.nsG, ns === 'green' ? 0x2eff6a : 0x0f3a1c);
    setBulb(v.ewR, ew === 'red' ? 0xff2d20 : 0x401512);
    setBulb(v.ewY, ew === 'yellow' ? 0xffc21f : 0x40360f);
    setBulb(v.ewG, ew === 'green' ? 0x2eff6a : 0x0f3a1c);
  }
}
function buildStopSigns(){
  var poleGeo = new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6);
  var octGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.06, 8);
  var poleMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: .5, metalness: .6 });
  var signMat = new THREE.MeshStandardMaterial({ color: 0xb3231b, roughness: .45 });
  var cornerOff = ROAD_HALF + 5;
  var poleGeos = [], octGeos = [];
  INT.forEach(function(it){
    if (it.type !== 'stop') return;
    [[1, 1], [-1, -1]].forEach(function(cn){
      var sx = to3X(it.x + cn[0] * cornerOff), sz = to3Z(it.y + cn[1] * cornerOff);
      var pg = poleGeo.clone(); pg.translate(sx, 1.3, sz); poleGeos.push(pg);
      var og = octGeo.clone(); og.rotateX(Math.PI / 2); og.translate(sx, 2.75, sz); octGeos.push(og);
    });
  });
  if (THREE.BufferGeometryUtils && poleGeos.length){
    militaryGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(poleGeos), poleMat));
    militaryGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(octGeos), signMat));
  }
}
function buildFurniture(){
  var rng = mulberry(777);
  var trunkGeos = [], leafGeos = [], spots = [], placedTrees = [];
  var treeOff = ROAD_HALF + SW_W - 8; /* outer edge of double-wide sidewalk */
  function tooCloseTo(list, x, y, minD){
    if (!list) return false;
    var m2 = minD * minD;
    for (var i = 0; i < list.length; i++){
      var dx = x - list[i].x, dy = y - list[i].y;
      if (dx * dx + dy * dy < m2) return true;
    }
    return false;
  }
  ROAD_XS.forEach(function(rx){ for (var y = 380; y < WORLD.h - 160; y += 340 + rng() * 110) spots.push({ x: rx + (rng() < .5 ? -1 : 1) * treeOff, y: y + (rng() * 36 - 18) }); });
  ROAD_YS.forEach(function(ry){ for (var x = 400; x < WORLD.w - 160; x += 410 + rng() * 110) spots.push({ x: x + (rng() * 36 - 18), y: ry + (rng() < .5 ? -1 : 1) * treeOff }); });
  spots.forEach(function(sp){
    if (isInPark(sp.x, sp.y, 20) || isInPark2(sp.x, sp.y, 20)) return;
    if (tooCloseTo(INT, sp.x, sp.y, 152)) return;
    if (tooCloseTo(window.__lampSpots, sp.x, sp.y, 44)) return;
    if (tooCloseTo(window.__parkedSpots, sp.x, sp.y, 52)) return;
    if (tooCloseTo(placedTrees, sp.x, sp.y, 54)) return;
    if (collide(sp.x, sp.y, 24)) return;
    placedTrees.push(sp);
    var sc = 0.85 + rng() * 0.5;
    var tg = new THREE.CylinderGeometry(0.09 * sc, 0.13 * sc, 1.0 * sc, 5); tg.translate(to3X(sp.x), 0.5 * sc, to3Z(sp.y)); trunkGeos.push(tg);
    var lg = new THREE.IcosahedronGeometry(0.95 * sc, 1); lg.scale(1, 1.15, 1); lg.translate(to3X(sp.x), 1.8 * sc, to3Z(sp.y)); leafGeos.push(lg);
  });
  if (THREE.BufferGeometryUtils && trunkGeos.length){
    militaryGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(trunkGeos),
      new THREE.MeshLambertMaterial({ color: 0x6b523b })));
    var leaves = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(leafGeos),
      new THREE.MeshLambertMaterial({ color: 0x538446 }));
    leaves.castShadow = true; militaryGroup.add(leaves);
  }
  /* Street benches: every bench sits cleanly ON top of a sidewalk slab (y = 0.1),
     aligned parallel to its street edge and facing straight toward the street,
     clear of intersections, traffic lights, buildings, trees, lamps & parked cars. */
  var benchGeos = [], placedBenches = [];
  var benchSeatOff = ROAD_HALF + SW_W - 9; /* 113 from road center: inner sidewalk 68..105 clear for walkers */
  function bench(cx, cz, rotY){
    var parts = [[1.5, 0.09, 0.45, 0, 0.5, 0], [1.5, 0.5, 0.08, 0, 0.85, -0.22], [0.09, 0.5, 0.4, -0.6, 0.25, 0], [0.09, 0.5, 0.4, 0.6, 0.25, 0]];
    for (var q = 0; q < parts.length; q++){
      var pp = parts[q];
      var g = new THREE.BoxGeometry(pp[0], pp[1], pp[2]);
      g.translate(pp[3], pp[4], pp[5]); g.rotateY(rotY); g.translate(to3X(cx), 0.1, to3Z(cz));
      benchGeos.push(g);
    }
  }
  function tryAddBench(bx, by, rotY){
    if (isInPark(bx, by, 20) || isInPark2(bx, by, 20)) return false;
    if (tooCloseTo(INT, bx, by, 158)) return false;
    if (tooCloseTo(placedTrees, bx, by, 48)) return false;
    if (tooCloseTo(window.__lampSpots, bx, by, 42)) return false;
    if (tooCloseTo(window.__parkedSpots, bx, by, 52)) return false;
    if (tooCloseTo(placedBenches, bx, by, 100)) return false;
    if (collide(bx, by, 22)) return false;
    placedBenches.push({ x: bx, y: by });
    bench(bx, by, rotY);
    return true;
  }
  for (var ri = 0; ri < ROAD_XS.length; ri += 2){
    var brx = ROAD_XS[ri];
    for (var rj = 0; rj < ROAD_YS.length - 1; rj++){
      var midY = (ROAD_YS[rj] + ROAD_YS[rj + 1]) * 0.5 + ((ri + rj) % 2 === 0 ? -30 : 30);
      var vSide = (ri + rj) % 2 === 0 ? 1 : -1;
      tryAddBench(brx + vSide * benchSeatOff, midY, vSide > 0 ? -Math.PI / 2 : Math.PI / 2);
    }
  }
  for (var ryi = 0; ryi < ROAD_YS.length; ryi += 2){
    var bry = ROAD_YS[ryi];
    for (var rxi = 0; rxi < ROAD_XS.length - 1; rxi++){
      var midX = (ROAD_XS[rxi] + ROAD_XS[rxi + 1]) * 0.5 + ((rxi + ryi) % 2 === 0 ? 30 : -30);
      var hSide = (rxi + ryi) % 2 === 0 ? 1 : -1;
      tryAddBench(midX, bry + hSide * benchSeatOff, hSide > 0 ? Math.PI : 0);
    }
  }
  if (THREE.BufferGeometryUtils && benchGeos.length){
    var benches = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(benchGeos),
      new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: .8 }));
    militaryGroup.add(benches);
  }
  var names = ['CAFE', 'BAKERY', 'PHARMACY', 'BOOKS', 'GROCERY', 'DINER', 'BARBER', 'FLORIST', 'DELI', 'GYM', 'PIZZA', 'MARKET', 'TAILOR', 'HOTEL'];
  var signCols = [0xff8c42, 0x57e389, 0xffc857, 0x7fb2ff, 0xff6b9d, 0xa8ff6b];
  var placed = 0;
  for (var si = 0; si < buildings.length && placed < 14; si++){
    var b = buildings[si], bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
    var bestD = 1e9, bestAxis = null, bestCoord = 0;
    ROAD_XS.forEach(function(rx){ var d = Math.abs(rx - bcx) - b.w / 2; if (d < bestD){ bestD = d; bestAxis = 'V'; bestCoord = rx; } });
    ROAD_YS.forEach(function(ry){ var d = Math.abs(ry - bcy) - b.h / 2; if (d < bestD){ bestD = d; bestAxis = 'H'; bestCoord = ry; } });
    if (bestD > 175) continue;
    var sy = Math.min(b.height * 0.62, 4.2); if (sy < 2.2) sy = 2.2;
    var col = signCols[placed % signCols.length];
    var sign = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.72, 0.16),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .35, roughness: .5 }));
    var lbl = makeLabelSprite(names[placed % names.length], '#ffffff'); lbl.scale.set(2.5, 0.62, 1);
    if (bestAxis === 'V'){
      var fx = bestCoord < bcx ? b.x : b.x + b.w;
      sign.position.set(to3X(fx) + (bestCoord < bcx ? -0.12 : 0.12), sy, to3Z(bcy));
      sign.rotation.y = Math.PI / 2;
      lbl.position.set(to3X(fx) + (bestCoord < bcx ? -0.35 : 0.35), sy, to3Z(bcy));
    } else {
      var fy = bestCoord < bcy ? b.y : b.y + b.h;
      sign.position.set(to3X(bcx), sy, to3Z(fy) + (bestCoord < bcy ? -0.12 : 0.12));
      lbl.position.set(to3X(bcx), sy, to3Z(fy) + (bestCoord < bcy ? -0.35 : 0.35));
    }
    militaryGroup.add(sign); militaryGroup.add(lbl);
    placed++;
  }
}

/* ============================================================
   ELMWOOD PARK — grass block in the south-east district:
   crossing paths, a pond, a central fountain, trees, benches,
   flower beds, a small playground and an entrance sign. People
   stroll in it on a calm day (see parkPedUpdate).
   ============================================================ */
var _parkGroup = null;
function buildPark(){
  var parkGroup = new THREE.Group();
  _parkGroup = parkGroup;
  militaryGroup.add(parkGroup);
  var grass = new THREE.Mesh(new THREE.BoxGeometry(PARK.w * SCALE, 0.09, PARK.h * SCALE),
    new THREE.MeshLambertMaterial({ color: 0x6ca355 }));
  grass.position.set(to3X(PARK.cx), 0.045, to3Z(PARK.cy)); grass.receiveShadow = true; parkGroup.add(grass);
  /* Crossing gravel paths through the middle */
  var pathMat = new THREE.MeshLambertMaterial({ color: 0xd0c1a3 });
  var pathH = new THREE.Mesh(new THREE.BoxGeometry(PARK.w * SCALE, 0.05, 34 * SCALE), pathMat);
  pathH.position.set(to3X(PARK.cx), 0.1, to3Z(PARK.cy)); pathH.receiveShadow = true; parkGroup.add(pathH);
  var pathV = new THREE.Mesh(new THREE.BoxGeometry(34 * SCALE, 0.05, PARK.h * SCALE), pathMat);
  pathV.position.set(to3X(PARK.cx), 0.1, to3Z(PARK.cy)); pathV.receiveShadow = true; parkGroup.add(pathV);
  /* Pond: stone rim + water (the water is solid to walkers — see collide) */
  var rim = new THREE.Mesh(new THREE.CircleGeometry(1, 30),
    new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: .9 }));
  rim.rotation.x = -Math.PI / 2; rim.scale.set((PARK_POND.rx + 10) * SCALE, (PARK_POND.ry + 10) * SCALE, 1);
  rim.position.set(to3X(PARK_POND.x), 0.11, to3Z(PARK_POND.y)); parkGroup.add(rim);
  var water = new THREE.Mesh(new THREE.CircleGeometry(1, 30),
    new THREE.MeshStandardMaterial({ color: 0x3d7ea6, roughness: .25, metalness: .15, emissive: 0x14384d, emissiveIntensity: .5 }));
  water.rotation.x = -Math.PI / 2; water.scale.set(PARK_POND.rx * SCALE, PARK_POND.ry * SCALE, 1);
  water.position.set(to3X(PARK_POND.x), 0.12, to3Z(PARK_POND.y)); parkGroup.add(water);
  /* Fountain at the path crossing */
  var stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a2, roughness: .7 });
  var fBase = new THREE.Mesh(new THREE.CylinderGeometry(PARK_FOUNTAIN.r * SCALE, PARK_FOUNTAIN.r * SCALE + 0.18, 0.34, 20), stoneMat);
  fBase.position.set(to3X(PARK_FOUNTAIN.x), 0.26, to3Z(PARK_FOUNTAIN.y)); fBase.castShadow = true; parkGroup.add(fBase);
  var fWater = new THREE.Mesh(new THREE.CircleGeometry(PARK_FOUNTAIN.r * SCALE - 0.18, 20),
    new THREE.MeshStandardMaterial({ color: 0x4d90b8, roughness: .2, emissive: 0x14384d, emissiveIntensity: .5 }));
  fWater.rotation.x = -Math.PI / 2; fWater.position.set(to3X(PARK_FOUNTAIN.x), 0.42, to3Z(PARK_FOUNTAIN.y)); parkGroup.add(fWater);
  var fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.0, 8), stoneMat);
  fPillar.position.set(to3X(PARK_FOUNTAIN.x), 0.9, to3Z(PARK_FOUNTAIN.y)); parkGroup.add(fPillar);
  var fTop = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x7fb8dd, roughness: .15, emissive: 0x1d4a66, emissiveIntensity: .6 }));
  fTop.position.set(to3X(PARK_FOUNTAIN.x), 1.5, to3Z(PARK_FOUNTAIN.y)); parkGroup.add(fTop);
  /* Park trees — denser and darker than the street trees, kept off the
     paths, the pond, the fountain and the playground corner */
  var rng = mulberry(2024);
  var trunkGeos = [], leafGeos = [], planted = 0, guard = 0;
  while (planted < 16 && guard++ < 90){
    var tx = PARK.x + 30 + rng() * (PARK.w - 60), ty = PARK.y + 30 + rng() * (PARK.h - 60);
    if (Math.abs(tx - PARK.cx) < 32 || Math.abs(ty - PARK.cy) < 32) continue;
    var pdx = tx - PARK_POND.x, pdy = ty - PARK_POND.y;
    if ((pdx * pdx) / 11000 + (pdy * pdy) / 5200 < 1) continue;
    var fdx = tx - PARK_FOUNTAIN.x, fdy = ty - PARK_FOUNTAIN.y;
    if (fdx * fdx + fdy * fdy < 62 * 62) continue;
    if (tx > PARK.cx + 62 && ty < PARK.cy - 48) continue;
    var sc = 0.95 + rng() * 0.55;
    var tg = new THREE.CylinderGeometry(0.1 * sc, 0.15 * sc, 1.1 * sc, 5); tg.translate(to3X(tx), 0.55 * sc, to3Z(ty)); trunkGeos.push(tg);
    var lg = new THREE.IcosahedronGeometry(1.05 * sc, 1); lg.scale(1, 1.18, 1); lg.translate(to3X(tx), 2.0 * sc, to3Z(ty)); leafGeos.push(lg);
    planted++;
  }
  if (THREE.BufferGeometryUtils && trunkGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(trunkGeos),
      new THREE.MeshStandardMaterial({ color: 0x6b523b, roughness: .9 })));
    var leaves = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(leafGeos),
      new THREE.MeshStandardMaterial({ color: 0x498438, roughness: .85 }));
    leaves.castShadow = true; parkGroup.add(leaves);
  }
  /* Benches facing the fountain and the pond, merged into 1 draw call */
  var benchMat = new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: .8 });
  var parkBenchGeos = [];
  [[PARK.cx - 34, PARK.cy - 44, 0], [PARK.cx + 34, PARK.cy - 44, 0],
   [PARK_POND.x, PARK_POND.y - 58, 0], [PARK.cx - 38, PARK.cy + 44, Math.PI]].forEach(function(bp){
    var bparts = [[1.5, 0.09, 0.45, 0, 0.5, 0], [1.5, 0.5, 0.08, 0, 0.85, -0.22], [0.09, 0.5, 0.4, -0.6, 0.25, 0], [0.09, 0.5, 0.4, 0.6, 0.25, 0]];
    for (var q = 0; q < bparts.length; q++){
      var pp = bparts[q];
      var g = new THREE.BoxGeometry(pp[0], pp[1], pp[2]);
      g.translate(pp[3], pp[4], pp[5]); g.rotateY(bp[2]); g.translate(to3X(bp[0]), 0.09, to3Z(bp[1]));
      parkBenchGeos.push(g);
    }
  });
  if (THREE.BufferGeometryUtils && parkBenchGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(parkBenchGeos), benchMat));
  }
  /* Flower beds in the four corners */
  var bedCols = [0xd94f6a, 0xffc857, 0xff8c42, 0xc77dff];
  [[PARK.x + 44, PARK.y + 42], [PARK.x + PARK.w - 44, PARK.y + 42],
   [PARK.x + 44, PARK.y + PARK.h - 42], [PARK.x + PARK.w - 44, PARK.y + PARK.h - 42]].forEach(function(fp, fi){
    var bed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 1.1),
      new THREE.MeshStandardMaterial({ color: bedCols[fi % 4], roughness: .8, emissive: bedCols[fi % 4], emissiveIntensity: .22 }));
    bed.position.set(to3X(fp[0]), 0.18, to3Z(fp[1])); parkGroup.add(bed);
  });
  /* Playground, north-east corner: platform, slide and play blocks */
  var pgx = PARK.cx + 96, pgy = PARK.cy - 76;
  var plat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xd96c2c, roughness: .6 }));
  plat.position.set(to3X(pgx), 0.54, to3Z(pgy)); plat.castShadow = true; parkGroup.add(plat);
  var slide = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xffc857, roughness: .4 }));
  slide.position.set(to3X(pgx), 0.5, to3Z(pgy + 50)); slide.rotation.x = 0.48; parkGroup.add(slide);
  [[-42, 26, 0x57e389], [34, 38, 0x7fb2ff]].forEach(function(pb){
    var blk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.MeshStandardMaterial({ color: pb[2], roughness: .6 }));
    blk.position.set(to3X(pgx + pb[0]), 0.44, to3Z(pgy + pb[1])); parkGroup.add(blk);
  });
  /* Entrance sign just inside the south end of the park path (kept off
     the road at y 2880 so traffic never clips through its posts) */
  var postMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: .5, metalness: .6 });
  [-52, 52].forEach(function(off){
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), postMat);
    post.position.set(to3X(PARK.cx + off), 1.2, to3Z(PARK.y + PARK.h - 26)); parkGroup.add(post);
  });
  var signLbl = makeLabelSprite('🌳 ELMWOOD PARK', '#d2ffb8');
  signLbl.scale.set(5.4, 1.35, 1);
  signLbl.position.set(to3X(PARK.cx), 2.7, to3Z(PARK.y + PARK.h - 26));
  parkGroup.add(signLbl);
}

/* ============================================================
   WILLOW PARK — second park mirroring Elmwood's style, spanning
   two north-west blocks between x 1060 / 1940 and y 600 / 1020
   (x=1500 inside the park is closed to traffic and is a gravel path).
   ============================================================ */
var _park2Group = null;
function buildPark2(){
  var parkGroup = new THREE.Group();
  _park2Group = parkGroup;
  militaryGroup.add(parkGroup);
  var grass = new THREE.Mesh(new THREE.BoxGeometry(PARK2.w * SCALE, 0.09, PARK2.h * SCALE),
    new THREE.MeshLambertMaterial({ color: 0x6ca355 }));
  grass.position.set(to3X(PARK2.cx), 0.045, to3Z(PARK2.cy)); grass.receiveShadow = true; parkGroup.add(grass);
  /* Crossing gravel paths through the middle (pathV replaces x=1500 inside the park) */
  var pathMat = new THREE.MeshLambertMaterial({ color: 0xd0c1a3 });
  var pathH = new THREE.Mesh(new THREE.BoxGeometry(PARK2.w * SCALE, 0.05, 34 * SCALE), pathMat);
  pathH.position.set(to3X(PARK2.cx), 0.1, to3Z(PARK2.cy)); pathH.receiveShadow = true; parkGroup.add(pathH);
  var pathV = new THREE.Mesh(new THREE.BoxGeometry(34 * SCALE, 0.05, PARK2.h * SCALE), pathMat);
  pathV.position.set(to3X(PARK2.cx), 0.1, to3Z(PARK2.cy)); pathV.receiveShadow = true; parkGroup.add(pathV);
  /* Pond: stone rim + water (solid to walkers — see collide) */
  var rim = new THREE.Mesh(new THREE.CircleGeometry(1, 30),
    new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: .9 }));
  rim.rotation.x = -Math.PI / 2; rim.scale.set((PARK2_POND.rx + 10) * SCALE, (PARK2_POND.ry + 10) * SCALE, 1);
  rim.position.set(to3X(PARK2_POND.x), 0.11, to3Z(PARK2_POND.y)); parkGroup.add(rim);
  var water = new THREE.Mesh(new THREE.CircleGeometry(1, 30),
    new THREE.MeshStandardMaterial({ color: 0x3d7ea6, roughness: .25, metalness: .15, emissive: 0x14384d, emissiveIntensity: .5 }));
  water.rotation.x = -Math.PI / 2; water.scale.set(PARK2_POND.rx * SCALE, PARK2_POND.ry * SCALE, 1);
  water.position.set(to3X(PARK2_POND.x), 0.12, to3Z(PARK2_POND.y)); parkGroup.add(water);
  /* Fountain at the path crossing */
  var stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a2, roughness: .7 });
  var fBase = new THREE.Mesh(new THREE.CylinderGeometry(PARK2_FOUNTAIN.r * SCALE, PARK2_FOUNTAIN.r * SCALE + 0.18, 0.34, 20), stoneMat);
  fBase.position.set(to3X(PARK2_FOUNTAIN.x), 0.26, to3Z(PARK2_FOUNTAIN.y)); fBase.castShadow = true; parkGroup.add(fBase);
  var fWater = new THREE.Mesh(new THREE.CircleGeometry(PARK2_FOUNTAIN.r * SCALE - 0.18, 20),
    new THREE.MeshStandardMaterial({ color: 0x4d90b8, roughness: .2, emissive: 0x14384d, emissiveIntensity: .5 }));
  fWater.rotation.x = -Math.PI / 2; fWater.position.set(to3X(PARK2_FOUNTAIN.x), 0.42, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fWater);
  var fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.0, 8), stoneMat);
  fPillar.position.set(to3X(PARK2_FOUNTAIN.x), 0.9, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fPillar);
  var fTop = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x7fb8dd, roughness: .15, emissive: 0x1d4a66, emissiveIntensity: .6 }));
  fTop.position.set(to3X(PARK2_FOUNTAIN.x), 1.5, to3Z(PARK2_FOUNTAIN.y)); parkGroup.add(fTop);
  /* Entrance sign near the north-west corner, inside the park rect and clear of any road */
  var signX = PARK2.x + 148, signY = PARK2.y + 30;
  /* Park trees — same density & look as Elmwood, proportioned to Willow Park */
  var rng = mulberry(2025);
  var trunkGeos = [], leafGeos = [], planted = 0, guard = 0;
  while (planted < 22 && guard++ < 150){
    var tx = PARK2.x + 30 + rng() * (PARK2.w - 60), ty = PARK2.y + 30 + rng() * (PARK2.h - 60);
    if (Math.abs(tx - PARK2.cx) < 32 || Math.abs(ty - PARK2.cy) < 32) continue;
    var pdx = tx - PARK2_POND.x, pdy = ty - PARK2_POND.y;
    if ((pdx * pdx) / 16000 + (pdy * pdy) / 6400 < 1) continue;
    var fdx = tx - PARK2_FOUNTAIN.x, fdy = ty - PARK2_FOUNTAIN.y;
    if (fdx * fdx + fdy * fdy < 68 * 68) continue;
    if (tx > PARK2.cx + 80 && ty < PARK2.cy - 28) continue;
    if (Math.abs(tx - signX) < 68 && Math.abs(ty - signY) < 40) continue;
    var sc = 0.95 + rng() * 0.55;
    var tg = new THREE.CylinderGeometry(0.1 * sc, 0.15 * sc, 1.1 * sc, 5); tg.translate(to3X(tx), 0.55 * sc, to3Z(ty)); trunkGeos.push(tg);
    var lg = new THREE.IcosahedronGeometry(1.05 * sc, 1); lg.scale(1, 1.18, 1); lg.translate(to3X(tx), 2.0 * sc, to3Z(ty)); leafGeos.push(lg);
    planted++;
  }
  if (THREE.BufferGeometryUtils && trunkGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(trunkGeos),
      new THREE.MeshStandardMaterial({ color: 0x6b523b, roughness: .9 })));
    var leaves = new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(leafGeos),
      new THREE.MeshStandardMaterial({ color: 0x498438, roughness: .85 }));
    leaves.castShadow = true; parkGroup.add(leaves);
  }
  /* Benches facing the fountain and the pond, merged into 1 draw call */
  var benchMat = new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: .8 });
  var parkBenchGeos = [];
  [[PARK2.cx - 42, PARK2.cy - 48, 0], [PARK2.cx + 42, PARK2.cy - 48, 0],
   [PARK2_POND.x, PARK2_POND.y - 64, 0], [PARK2.cx - 44, PARK2.cy + 48, Math.PI],
   [PARK2.cx + 44, PARK2.cy + 48, Math.PI]].forEach(function(bp){
    var bparts = [[1.5, 0.09, 0.45, 0, 0.5, 0], [1.5, 0.5, 0.08, 0, 0.85, -0.22], [0.09, 0.5, 0.4, -0.6, 0.25, 0], [0.09, 0.5, 0.4, 0.6, 0.25, 0]];
    for (var q = 0; q < bparts.length; q++){
      var pp = bparts[q];
      var g = new THREE.BoxGeometry(pp[0], pp[1], pp[2]);
      g.translate(pp[3], pp[4], pp[5]); g.rotateY(bp[2]); g.translate(to3X(bp[0]), 0.09, to3Z(bp[1]));
      parkBenchGeos.push(g);
    }
  });
  if (THREE.BufferGeometryUtils && parkBenchGeos.length){
    parkGroup.add(new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(parkBenchGeos), benchMat));
  }
  /* Flower beds in the four corners */
  var bedCols = [0xd94f6a, 0xffc857, 0xff8c42, 0xc77dff];
  [[PARK2.x + 48, PARK2.y + 42], [PARK2.x + PARK2.w - 48, PARK2.y + 42],
   [PARK2.x + 48, PARK2.y + PARK2.h - 42], [PARK2.x + PARK2.w - 48, PARK2.y + PARK2.h - 42]].forEach(function(fp, fi){
    var bed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 1.1),
      new THREE.MeshStandardMaterial({ color: bedCols[fi % 4], roughness: .8, emissive: bedCols[fi % 4], emissiveIntensity: .22 }));
    bed.position.set(to3X(fp[0]), 0.18, to3Z(fp[1])); parkGroup.add(bed);
  });
  /* Playground, north-east corner: platform, slide and play blocks */
  var pgx = PARK2.cx + 132, pgy = PARK2.cy - 72;
  var plat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xd96c2c, roughness: .6 }));
  plat.position.set(to3X(pgx), 0.54, to3Z(pgy)); plat.castShadow = true; parkGroup.add(plat);
  var slide = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xffc857, roughness: .4 }));
  slide.position.set(to3X(pgx), 0.5, to3Z(pgy + 50)); slide.rotation.x = 0.48; parkGroup.add(slide);
  [[-42, 26, 0x57e389], [34, 38, 0x7fb2ff]].forEach(function(pb){
    var blk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.MeshStandardMaterial({ color: pb[2], roughness: .6 }));
    blk.position.set(to3X(pgx + pb[0]), 0.44, to3Z(pgy + pb[1])); parkGroup.add(blk);
  });
  /* Entrance sign posts & label near north-west corner inside the park */
  var postMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: .5, metalness: .6 });
  [-48, 48].forEach(function(off){
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), postMat);
    post.position.set(to3X(signX + off), 1.2, to3Z(signY)); parkGroup.add(post);
  });
  var signLbl = makeLabelSprite('🌳 WILLOW PARK', '#d2ffb8');
  signLbl.scale.set(5.4, 1.35, 1);
  signLbl.position.set(to3X(signX), 2.7, to3Z(signY));
  parkGroup.add(signLbl);
}

function freeNear(x, y, r){
  var rr = r || 18;
  if (x >= rr && x <= WORLD.w - rr && y >= rr && y <= WORLD.h - rr && !collide(x, y, rr)) return { x: x, y: y };
  for (var rad = 30; rad <= 420; rad += 30){
    for (var a = 0; a < Math.PI * 2; a += Math.PI / 6){
      var nx = x + Math.cos(a) * rad, ny = y + Math.sin(a) * rad;
      if (nx > 40 && nx < WORLD.w - 40 && ny > 40 && ny < WORLD.h - 40 && !collide(nx, ny, r || 18))
        return { x: nx, y: ny };
    }
  }
  return randPos();
}
function randPosFree(){
  for (var k = 0; k < 20; k++){
    var x = 60 + Math.random()*(WORLD.w-120), y = 60 + Math.random()*(WORLD.h-120);
    if (!collide(x, y, 26)) return { x: x, y: y };
  }
  return { x: 200, y: 200 };
}
var VEH_HALF_EXTENTS = {
  car:      { hl: 25.5, hw: 12.5, r: 26 },
  pickup:   { hl: 27.5, hw: 13.5, r: 28 },
  van:      { hl: 27.5, hw: 13.5, r: 28 },
  boxtruck: { hl: 29.5, hw: 14.5, r: 30 },
  squad:    { hl: 25.5, hw: 12.5, r: 30 },
  jeep:     { hl: 28.0, hw: 13.5, r: 30 },
  swatvan:  { hl: 32.5, hw: 15.5, r: 34 }
};
var _carShared = null, _pickupShared = null, _vanShared = null, _boxTruckShared = null, _carPaintMats = {};
function getCarShared(){
  if (_carShared) return _carShared;
  var wheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.18, 10);
  var wGeos = [[-0.8,-0.55],[0.8,-0.55],[-0.8,0.55],[0.8,0.55]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.26, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = new THREE.BoxGeometry(0.08, 0.14, 0.3);
  var headsGeo = _mergeParts([
    _bakePart(lightGeo.clone(), 1.17, 0.52, -0.34),
    _bakePart(lightGeo.clone(), 1.17, 0.52,  0.34)
  ]);
  var brakesGeo = _mergeParts([
    _bakePart(lightGeo.clone(), -1.17, 0.56, -0.34),
    _bakePart(lightGeo.clone(), -1.17, 0.56,  0.34)
  ]);
  _carShared = {
    bodyGeo: new THREE.BoxGeometry(2.3, 0.55, 1.1),
    cabGeo: new THREE.BoxGeometry(1.25, 0.5, 0.98),
    cabMat: new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: .15, metalness: .4 }),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    wheelMat: new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .9 }),
    darkMat: new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: .85 }),
    boxMat: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: .52, metalness: .18 }),
    lightGeo: lightGeo,
    headsGeo: headsGeo,
    brakesGeo: brakesGeo,
    indGeo: new THREE.BoxGeometry(0.08, 0.12, 0.16),
    headMat: new THREE.MeshBasicMaterial({ color: 0xffe9a8 })
  };
  return _carShared;
}
function getPickupShared(){
  if (_pickupShared) return _pickupShared;
  var cs = getCarShared();
  var wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.19, 10);
  var wGeos = [[-0.82,-0.59],[0.82,-0.59],[-0.82,0.59],[0.82,0.59]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.28, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = cs.lightGeo;
  _pickupShared = {
    bodyGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(2.45, 0.44, 1.18), 0, 0.44, 0),
      _bakePart(new THREE.BoxGeometry(0.86, 0.56, 1.08), 0.34, 0.94, 0),
      _bakePart(new THREE.BoxGeometry(1.14, 0.24, 0.11), -0.63, 0.78, -0.53),
      _bakePart(new THREE.BoxGeometry(1.14, 0.24, 0.11), -0.63, 0.78,  0.53),
      _bakePart(new THREE.BoxGeometry(0.11, 0.24, 1.18), -1.17, 0.78, 0)
    ]),
    glassGeo: new THREE.BoxGeometry(0.90, 0.30, 1.10),
    bedGeo: new THREE.BoxGeometry(1.04, 0.06, 0.96),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    lightGeo: lightGeo,
    indGeo: cs.indGeo,
    headsGeo: _mergeParts([
      _bakePart(lightGeo.clone(), 1.24, 0.50, -0.38),
      _bakePart(lightGeo.clone(), 1.24, 0.50,  0.38)
    ]),
    brakesGeo: _mergeParts([
      _bakePart(lightGeo.clone(), -1.24, 0.54, -0.38),
      _bakePart(lightGeo.clone(), -1.24, 0.54,  0.38)
    ])
  };
  return _pickupShared;
}
function getVanShared(){
  if (_vanShared) return _vanShared;
  var cs = getCarShared();
  var wheelGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.19, 10);
  var wGeos = [[-0.82,-0.59],[0.82,-0.59],[-0.82,0.59],[0.82,0.59]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.27, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = cs.lightGeo;
  _vanShared = {
    bodyGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(2.46, 0.56, 1.18), 0, 0.48, 0),
      _bakePart(new THREE.BoxGeometry(1.92, 0.54, 1.12), -0.22, 1.02, 0)
    ]),
    glassGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.84, 0.34, 1.14), 0.56, 0.94, 0),
      _bakePart(new THREE.BoxGeometry(1.10, 0.26, 1.14), -0.45, 1.00, 0)
    ]),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    lightGeo: lightGeo,
    indGeo: cs.indGeo,
    headsGeo: _mergeParts([
      _bakePart(lightGeo.clone(), 1.24, 0.50, -0.38),
      _bakePart(lightGeo.clone(), 1.24, 0.50,  0.38)
    ]),
    brakesGeo: _mergeParts([
      _bakePart(lightGeo.clone(), -1.24, 0.56, -0.38),
      _bakePart(lightGeo.clone(), -1.24, 0.56,  0.38)
    ])
  };
  return _vanShared;
}
function getBoxTruckShared(){
  if (_boxTruckShared) return _boxTruckShared;
  var cs = getCarShared();
  var wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.20, 10);
  var wGeos = [[-0.88,-0.61],[0.88,-0.61],[-0.88,0.61],[0.88,0.61]].map(function(p){
    return _bakePart(wheelGeo.clone(), p[0], 0.28, p[1], 1, 1, 1, Math.PI/2, 0, 0);
  });
  var lightGeo = cs.lightGeo;
  _boxTruckShared = {
    paintGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.78, 0.88, 1.16), 0.92, 0.82, 0),
      _bakePart(new THREE.BoxGeometry(1.66, 0.14, 1.30), -0.40, 0.96, 0)
    ]),
    boxGeo: new THREE.BoxGeometry(1.82, 1.16, 1.28),
    windshieldGeo: new THREE.BoxGeometry(0.12, 0.34, 1.08),
    chassisGeo: new THREE.BoxGeometry(2.64, 0.28, 1.16),
    wheelGeo: wheelGeo,
    wheelsGeo: _mergeParts(wGeos),
    lightGeo: lightGeo,
    indGeo: cs.indGeo,
    headsGeo: _mergeParts([
      _bakePart(lightGeo.clone(), 1.33, 0.52, -0.40),
      _bakePart(lightGeo.clone(), 1.33, 0.52,  0.40)
    ]),
    brakesGeo: _mergeParts([
      _bakePart(lightGeo.clone(), -1.33, 0.56, -0.42),
      _bakePart(lightGeo.clone(), -1.33, 0.56,  0.42)
    ])
  };
  return _boxTruckShared;
}
function getCarPaintMat(color){
  return _carPaintMats[color] || (_carPaintMats[color] = new THREE.MeshStandardMaterial({ color: color, roughness: .35, metalness: .6 }));
}
function makeCar(color){
  var cs = getCarShared();
  var grp = new THREE.Group();
  var paint = getCarPaintMat(color);
  var body = new THREE.Mesh(cs.bodyGeo, paint);
  body.position.y = 0.48; grp.add(body);
  var cab = new THREE.Mesh(cs.cabGeo, cs.cabMat);
  cab.position.set(-0.1, 0.95, 0); grp.add(cab);
  grp.add(new THREE.Mesh(cs.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(cs.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(cs.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(cs.indGeo, indLMat); iL.position.set(-1.17, 0.56, -0.52); grp.add(iL);
  var iR = new THREE.Mesh(cs.indGeo, indRMat); iR.position.set(-1.17, 0.56, 0.52); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makePickupMesh(color){
  var cs = getCarShared(), ps = getPickupShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(ps.bodyGeo, getCarPaintMat(color)));
  var glass = new THREE.Mesh(ps.glassGeo, cs.cabMat); glass.position.set(0.34, 0.96, 0); grp.add(glass);
  var bed = new THREE.Mesh(ps.bedGeo, cs.darkMat); bed.position.set(-0.62, 0.68, 0); grp.add(bed);
  grp.add(new THREE.Mesh(ps.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(ps.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(ps.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(ps.indGeo, indLMat); iL.position.set(-1.24, 0.54, -0.54); grp.add(iL);
  var iR = new THREE.Mesh(ps.indGeo, indRMat); iR.position.set(-1.24, 0.54,  0.54); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeVanMesh(color){
  var cs = getCarShared(), vs = getVanShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(vs.bodyGeo, getCarPaintMat(color)));
  grp.add(new THREE.Mesh(vs.glassGeo, cs.cabMat));
  grp.add(new THREE.Mesh(vs.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(vs.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(vs.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(vs.indGeo, indLMat); iL.position.set(-1.24, 0.56, -0.54); grp.add(iL);
  var iR = new THREE.Mesh(vs.indGeo, indRMat); iR.position.set(-1.24, 0.56,  0.54); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeBoxTruckMesh(color){
  var cs = getCarShared(), bs = getBoxTruckShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(bs.paintGeo, getCarPaintMat(color)));
  var box = new THREE.Mesh(bs.boxGeo, cs.boxMat); box.position.set(-0.40, 1.06, 0); grp.add(box);
  var ws = new THREE.Mesh(bs.windshieldGeo, cs.cabMat); ws.position.set(1.27, 0.98, 0); grp.add(ws);
  var ch = new THREE.Mesh(bs.chassisGeo, cs.darkMat); ch.position.set(0, 0.36, 0); grp.add(ch);
  grp.add(new THREE.Mesh(bs.wheelsGeo, cs.wheelMat));
  var brakeMat = new THREE.MeshBasicMaterial({ color: 0x5a1210 });
  var indLMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  var indRMat = new THREE.MeshBasicMaterial({ color: 0x4a2c08 });
  grp.add(new THREE.Mesh(bs.headsGeo, cs.headMat));
  grp.add(new THREE.Mesh(bs.brakesGeo, brakeMat));
  var iL = new THREE.Mesh(bs.indGeo, indLMat); iL.position.set(-1.33, 0.56, -0.58); grp.add(iL);
  var iR = new THREE.Mesh(bs.indGeo, indRMat); iR.position.set(-1.33, 0.56,  0.58); grp.add(iR);
  grp.userData.brakeMat = brakeMat; grp.userData.headMat = cs.headMat;
  grp.userData.indLMat = indLMat; grp.userData.indRMat = indRMat;
  return grp;
}
function makeTrafficVehicleMesh(kind, color){ return makeJeepMesh(); }
/* ---- Character builders (connected hierarchical joints: hips/knees/ankles, shoulders/elbows/wrists, neck/head) ---- */
function limb(w, h, d, mat){
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}
function capsuleLimb(r, len, mat){
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 2, 6), mat);
}
var camoTexCache = null;
function getCamoTexture(){
  if (camoTexCache) return camoTexCache;
  var c = document.createElement('canvas'); c.width = c.height = 128;
  var g = c.getContext('2d');
  g.fillStyle = '#4e5d38'; g.fillRect(0, 0, 128, 128);
  var patches = [
    ['#344224', 18, 20, 22, 13], ['#344224', 82, 16, 26, 14], ['#344224', 52, 74, 24, 15], ['#344224', 102, 92, 22, 14],
    ['#687849', 40, 26, 20, 11], ['#687849', 14, 72, 22, 12], ['#687849', 90, 56, 20, 11], ['#687849', 58, 112, 20, 12],
    ['#4a412d', 66, 44, 18, 11], ['#4a412d', 26, 104, 18, 10], ['#4a412d', 108, 22, 16, 10], ['#4a412d', 4, 44, 14, 10],
    ['#232b18', 30, 54, 12, 8],  ['#232b18', 78, 86, 14, 9],  ['#232b18', 112, 66, 12, 8], ['#232b18', 54, 8, 12, 8]
  ];
  for (var i = 0; i < patches.length; i++){
    var p = patches[i]; g.fillStyle = p[0];
    g.beginPath(); g.ellipse(p[1], p[2], p[3], p[4], (i * 0.7) % Math.PI, 0, Math.PI * 2); g.fill();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  if ('colorSpace' in t && THREE.SRGBColorSpace !== undefined) t.colorSpace = THREE.SRGBColorSpace;
  camoTexCache = t;
  return t;
}
/* Base articulated humanoid rig: every joint (hip, knee, ankle, shoulder, elbow, wrist, neck)
   is a parent/child Group bridged by an overlapping sphere so limbs never detach or float.
   Feet rest cleanly at y = 0. */
function _bakePart(geo, x, y, z, sx, sy, sz, rx, ry, rz){
  if (sx !== undefined && (sx !== 1 || sy !== 1 || sz !== 1)) geo.scale(sx, sy, sz);
  if (rx) geo.rotateX(rx);
  if (ry) geo.rotateY(ry);
  if (rz) geo.rotateZ(rz);
  if (x || y || z) geo.translate(x || 0, y || 0, z || 0);
  return geo;
}
function _mergeParts(geos){
  var m = THREE.BufferGeometryUtils ? THREE.BufferGeometryUtils.mergeGeometries(geos) : geos[0];
  if (THREE.BufferGeometryUtils){
    for (var i = 0; i < geos.length; i++) if (geos[i] !== m && geos[i].dispose) geos[i].dispose();
  }
  return m;
}
var _rigGeoCache = {};
var _rigDefaultMats = null;
function getRigDefaultMats(){
  if (_rigDefaultMats) return _rigDefaultMats;
  _rigDefaultMats = {
    shoeMat: new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: .85 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x1b1815, roughness: .7 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x171a1f })
  };
  return _rigDefaultMats;
}
function getRigGeos(wMul, armMul, legMul, noHeadMerge){
  var key = wMul + '|' + armMul + '|' + legMul + '|' + (noHeadMerge ? '1' : '0');
  if (_rigGeoCache[key]) return _rigGeoCache[key];
  var g = {};
  var pel = new THREE.SphereGeometry(0.185 * wMul, 7, 5);
  pel.scale(1.08, 0.72, 0.78);
  g.pelvis = pel;
  g.hipLimb = _mergeParts([
    new THREE.SphereGeometry(0.088 * legMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.078 * legMul, 0.28, 2, 5), 0, -0.21, 0)
  ]);
  g.kneeLimb = _mergeParts([
    new THREE.SphereGeometry(0.070 * legMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.064 * legMul, 0.28, 2, 5), 0, -0.20, 0)
  ]);
  g.ankleFoot = _mergeParts([
    new THREE.SphereGeometry(0.056 * legMul, 5, 4),
    _bakePart(new THREE.BoxGeometry(0.115 * legMul, 0.06, 0.22), 0, -0.03, 0.045)
  ]);
  g.sole = _bakePart(new THREE.BoxGeometry(0.12 * legMul, 0.018, 0.228), 0, -0.051, 0.045);
  g.torso = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.165 * wMul, 0.16, 2, 6), 0, 0.14, 0, 1.04, 1, 0.72),
    _bakePart(new THREE.CapsuleGeometry(0.195 * wMul, 0.22, 2, 6), 0, 0.36, 0, 1.12, 1, 0.74)
  ]);
  g.belt = _bakePart(new THREE.CylinderGeometry(0.175 * wMul, 0.18 * wMul, 0.055, 8), 0, 0.03, 0, 1.04, 1, 0.74);
  g.neck = _mergeParts([
    new THREE.SphereGeometry(0.075, 5, 4),
    _bakePart(new THREE.CylinderGeometry(0.062, 0.072, 0.15, 6), 0, 0.06, 0)
  ]);
  if (!noHeadMerge){
    g.head = _mergeParts([
      _bakePart(new THREE.SphereGeometry(0.155, 8, 6), 0, 0.045, 0, 0.95, 1.08, 0.98),
      _bakePart(new THREE.SphereGeometry(0.095, 6, 4), 0, -0.045, 0.035, 0.95, 0.75, 0.92),
      _bakePart(new THREE.BoxGeometry(0.026, 0.042, 0.036), 0, 0.035, 0.145),
      _bakePart(new THREE.SphereGeometry(0.032, 5, 4), -0.145, 0.04, -0.01, 0.45, 1.0, 0.75),
      _bakePart(new THREE.SphereGeometry(0.032, 5, 4),  0.145, 0.04, -0.01, 0.45, 1.0, 0.75)
    ]);
    g.headWithNeck = _mergeParts([
      _bakePart(g.neck.clone(), 0, -0.17, 0),
      g.head.clone()
    ]);
    g.eyes = _mergeParts([
      _bakePart(new THREE.SphereGeometry(0.021, 5, 4), -0.052, 0.06, 0.132),
      _bakePart(new THREE.SphereGeometry(0.021, 5, 4),  0.052, 0.06, 0.132)
    ]);
  }
  g.shArm = _mergeParts([
    new THREE.SphereGeometry(0.074 * armMul, 6, 4),
    _bakePart(new THREE.CapsuleGeometry(0.058 * armMul, 0.19, 2, 5), 0, -0.135, 0)
  ]);
  g.elArm = _mergeParts([
    new THREE.SphereGeometry(0.058 * armMul, 5, 4),
    _bakePart(new THREE.CapsuleGeometry(0.050 * armMul, 0.19, 2, 5), 0, -0.135, 0)
  ]);
  g.wristBall = new THREE.SphereGeometry(0.046 * armMul, 5, 4);
  g.elArmWithCuff = _mergeParts([
    g.elArm.clone(),
    _bakePart(g.wristBall.clone(), 0, -0.26, 0)
  ]);
  g.hand = _bakePart(new THREE.SphereGeometry(0.050 * armMul, 5, 4), 0, -0.045, 0.008, 0.85, 1.15, 0.95);
  _rigGeoCache[key] = g;
  return g;
}
function buildArticulatedRig(cfg){
  var grp = new THREE.Group();
  var inner = new THREE.Group();
  var sc = cfg.scale || 1;
  inner.scale.set(sc, sc, sc);
  grp.add(inner); grp.userData.inner = inner;

  var wMul = cfg.wMul || 1;
  var armMul = cfg.armMul || 1;
  var legMul = cfg.legMul || 1;
  var torsoTilt = cfg.torsoTilt || 0;
  var neckTilt = cfg.neckTilt || 0;
  var defs = getRigDefaultMats();

  var upperMat = cfg.upperMat;
  var sleeveMat = cfg.sleeveMat || upperMat;
  var legMat = cfg.legMat;
  var skinMat = cfg.skinMat;
  var handMat = cfg.handMat || skinMat;
  var shoeMat = cfg.shoeMat || defs.shoeMat;
  var soleMat = cfg.soleMat || null;
  var beltMat = cfg.beltMat || defs.beltMat;
  var eyeMat = cfg.eyeMat || defs.eyeMat;
  var g = getRigGeos(wMul, armMul, legMul, !!cfg.noHeadMerge);

  var HIPY = 0.90;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);
  hips.add(new THREE.Mesh(g.pelvis, legMat));

  // Legs: hip -> knee -> flat foot at y = 0 (merge ankle directly into knee unless keepAnklePivot)
  function makeLeg(side){
    var hip = new THREE.Group(); hip.position.set(0.115 * wMul * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(g.hipLimb, legMat));
    var knee = new THREE.Group(); knee.position.set(0, -0.42, 0); hip.add(knee);
    knee.add(new THREE.Mesh(g.kneeLimb, legMat));
    var footMesh = new THREE.Mesh(g.ankleFoot, shoeMat);
    if (cfg.keepAnklePivot){
      var ankle = new THREE.Group(); ankle.position.set(0, -0.40, 0); knee.add(ankle);
      ankle.add(footMesh);
      if (soleMat) ankle.add(new THREE.Mesh(g.sole, soleMat));
      return { hip: hip, knee: knee, ankle: ankle };
    } else {
      footMesh.position.set(0, -0.40, 0); knee.add(footMesh);
      if (soleMat){
        var soleMesh = new THREE.Mesh(g.sole, soleMat);
        soleMesh.position.set(0, -0.40, 0); knee.add(soleMesh);
      }
      return { hip: hip, knee: knee, ankle: null };
    }
  }
  var legL = makeLeg(-1), legR = makeLeg(1);

  // Torso (anchored into pelvis)
  var torso = new THREE.Group(); torso.position.set(0, 0.04, 0); torso.rotation.x = torsoTilt; hips.add(torso);
  var chest = new THREE.Mesh(g.torso, upperMat);
  torso.add(chest);
  if (cfg.belt !== false) torso.add(new THREE.Mesh(g.belt, beltMat));

  // Neck + Head (merged into 1 mesh when head is merged & neckTilt is 0)
  var mergeHeadNeck = !cfg.noHeadMerge && neckTilt === 0;
  var neck = new THREE.Group(); neck.position.set(0, 0.56, 0.01); neck.rotation.x = neckTilt; torso.add(neck);
  if (!mergeHeadNeck) neck.add(new THREE.Mesh(g.neck, skinMat));

  var headG = new THREE.Group(); headG.position.set(0, 0.17, 0.01); neck.add(headG);
  if (cfg.noHeadMerge){
    var headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8), skinMat);
    headSphere.position.y = 0.045; headSphere.scale.set(0.95, 1.08, 0.98); headG.add(headSphere);
    var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 5), skinMat);
    jaw.position.set(0, -0.045, 0.035); jaw.scale.set(0.95, 0.75, 0.92); headG.add(jaw);
    var nose = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.042, 0.036), skinMat);
    nose.position.set(0, 0.035, 0.145); headG.add(nose);
    [-1, 1].forEach(function(sd){
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), skinMat);
      ear.position.set(sd * 0.145, 0.04, -0.01); ear.scale.set(0.45, 1.0, 0.75); headG.add(ear);
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 6, 5), eyeMat);
      eye.position.set(sd * 0.052, 0.06, 0.132); headG.add(eye);
    });
  } else {
    var headMesh = new THREE.Mesh(mergeHeadNeck ? g.headWithNeck : g.head, skinMat);
    headG.add(headMesh);
    headG.add(new THREE.Mesh(g.eyes, eyeMat));
  }

  // Arms: shoulder -> elbow -> wrist -> hand (merge cuff into elArm when cuffMat === sleeveMat)
  var cuffMat = cfg.cuffMat || sleeveMat;
  var mergeCuff = (cuffMat === sleeveMat);
  function makeArm(side){
    var sh = new THREE.Group(); sh.position.set((0.235 * wMul + 0.02 * armMul) * side, 0.48, 0); torso.add(sh);
    sh.add(new THREE.Mesh(g.shArm, sleeveMat));
    var el = new THREE.Group(); el.position.set(0, -0.27, 0); sh.add(el);
    el.add(new THREE.Mesh(mergeCuff ? g.elArmWithCuff : g.elArm, sleeveMat));
    var wrist = new THREE.Group(); wrist.position.set(0, -0.26, 0); el.add(wrist);
    if (!mergeCuff) wrist.add(new THREE.Mesh(g.wristBall, cuffMat));
    var hand = new THREE.Mesh(g.hand, handMat);
    wrist.add(hand);
    return { sh: sh, el: el, wrist: wrist, hand: hand };
  }
  var armL = makeArm(-1), armR = makeArm(1);

  grp.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  grp.userData.upper = torso; grp.userData.hipsG = hips; grp.userData.hipY = HIPY;
  grp.userData.baseTorsoX = torsoTilt;
  grp.userData.baseElbowL = cfg.baseElbowL || -0.18;
  grp.userData.baseElbowR = cfg.baseElbowR || -0.18;
  armL.el.rotation.x = grp.userData.baseElbowL;
  armR.el.rotation.x = grp.userData.baseElbowR;
  grp.userData.sub = {
    elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck
  };
  grp.userData._rig = { hips: hips, torso: torso, chest: chest, waist: chest, neck: neck, headG: headG, armL: armL, armR: armR, legL: legL, legR: legR };
  return grp;
}

/* ============================================================
   [JOHNNY FIVE] EXACT Zone 2 (Residential) Patient Zero character.
   Aaron chose the exact Studio character over the recreation
   (2026-12-16). Everything below this header is VERBATIM from
   the Studio Zone 2 export snapshot "Dec 13, 2026 8:14:55 PM"
   (Zone 2 v1.7, index.html 13,627 lines, sha256
   6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a),
   lines 4862-5108: the Approved Turnaround Model comment,
   _pzMats/_pzGeos, makeNeutralCharcoalSuitMat() (sha256
   328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392), getPatientZeroAssets() (sha256
   17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd) and makePatientZeroMesh() (sha256
   4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323). Do not hand-edit: regenerate from a fresh
   Zone 2 export. Dependencies buildArticulatedRig/V3/
   _bakePart/_mergeParts are byte-identical in City and Zone 2
   (hash-verified), so no other transplant is needed. Zone 2
   buildPlayerVisual() (no beacon, YOU label) is byte-identical
   to the City build's after beacon removal.
   ============================================================ */
/* ============================================================
   PATIENT ZERO — Approved Turnaround Model:
   Commanding ~13% larger scale, plain dark GRAY suit (no
   patterns or extra gear/armor), rolled-up sleeves, V-neck
   chest opening, folded collar, messy dark hair, half-face
   mask with glowing green eyes, darkened infected flesh on
   exposed skin, and pulsating green veins on arms/hands,
   V-neck chest, neck, and brighter back-of-neck veins.
   ============================================================ */
var _pzMats = null, _pzGeos = null;
function makeNeutralCharcoalSuitMat(hex, roughness, metalness){
  var mat = new THREE.MeshStandardMaterial({ color: hex, roughness: roughness, metalness: metalness });
  mat.customProgramCacheKey = function(){ return 'pz_neutral_charcoal_v1'; };
  mat.onBeforeCompile = function(shader){
    if (shader.fragmentShader.indexOf('#include <opaque_fragment>') !== -1){
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'float _pzLuma = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );\n' +
        'outgoingLight = mix( outgoingLight, vec3( _pzLuma ), 0.95 );\n' +
        '#include <opaque_fragment>'
      );
    }
  };
  return mat;
}
function getPatientZeroAssets(){
  if (_pzMats && _pzGeos) return { m: _pzMats, g: _pzGeos };
  _pzMats = {
    suitMat: makeNeutralCharcoalSuitMat(0x2f3338, 0.80, 0.04),
    suitTrimMat: makeNeutralCharcoalSuitMat(0x23262b, 0.86, 0.05),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x2d323a, roughness: 0.72, metalness: 0.08 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x525863, roughness: 0.82 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0x5b6150, roughness: 0.66, metalness: 0.02 }),
    browMat: new THREE.MeshStandardMaterial({ color: 0x363b30, roughness: 0.75 }),
    maskMat: new THREE.MeshStandardMaterial({ color: 0x2c313a, roughness: 0.56, metalness: 0.12 }),
    maskTrimMat: new THREE.MeshStandardMaterial({ color: 0x454c59, roughness: 0.50, metalness: 0.16 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.86 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x6dff8c }),
    veinMat: new THREE.MeshStandardMaterial({ color: 0x34f560, roughness: 0.24, emissive: 0x22e34d, emissiveIntensity: 1.55 }),
    backNeckVeinMat: new THREE.MeshStandardMaterial({ color: 0x8cff9f, roughness: 0.18, emissive: 0x52ff78, emissiveIntensity: 2.30 })
  };

  var g = {};

  // Torso V-neck infected chest skin + framing suit lapels + low folded collar (exposes back of neck)
  var vShape = new THREE.Shape();
  vShape.moveTo(-0.116, 0.552);
  vShape.lineTo(0.116, 0.552);
  vShape.lineTo(0.0, 0.305);
  vShape.closePath();
  var vGeo = new THREE.ExtrudeGeometry(vShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2
  });
  vGeo.rotateX(-0.045);
  vGeo.translate(0, 0, 0.146);
  g.vNeckSkin = vGeo;

  g.torsoTrim = _mergeParts([
    // Left & right V-neck collar lapels
    _bakePart(new THREE.BoxGeometry(0.044, 0.265, 0.042), -0.068, 0.435, 0.153, 1, 1, 1, -0.045, 0, 0.42),
    _bakePart(new THREE.BoxGeometry(0.044, 0.265, 0.042),  0.068, 0.435, 0.153, 1, 1, 1, -0.045, 0, -0.42),
    // Low folded-down suit collar around neck base (dips down at back so nape is clear)
    _bakePart(new THREE.TorusGeometry(0.138, 0.038, 6, 12), 0, 0.525, -0.006, 1.05, 1.0, 0.92, Math.PI / 2 + 0.22),
    // Plain belt buckle (clean utility suit, no pouches/armor)
    _bakePart(new THREE.BoxGeometry(0.072, 0.052, 0.026), 0, 0.03, 0.152)
  ]);

  // V-neck chest veins (glowing green, flush on V-neck skin)
  g.chestVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.0, 0.335, 0.172), V3(-0.012, 0.42, 0.170), V3(-0.045, 0.525, 0.164)]), 5, 0.010, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.005, 0.355, 0.172), V3(0.022, 0.44, 0.169), V3(0.058, 0.530, 0.164)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.010, 0.435, 0.170), V3(0.016, 0.485, 0.167), V3(0.004, 0.542, 0.163)]), 5, 0.0085, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.045, 0.485, 0.166), V3(-0.082, 0.530, 0.162)]), 4, 0.008, 4, false)
  ]);

  // Muscular infected neck + front/side veins + brighter back-of-neck veins
  g.neckSkin = _bakePart(new THREE.CylinderGeometry(0.073, 0.085, 0.175, 8), 0, 0.068, 0);
  g.neckFrontVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.052, -0.01, 0.055), V3(-0.066, 0.055, 0.042), V3(-0.058, 0.125, 0.028)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.050, -0.01, 0.055), V3(0.065, 0.055, 0.042), V3(0.056, 0.125, 0.028)]), 5, 0.0095, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.022, 0.005, 0.076), V3(-0.036, 0.068, 0.068)]), 4, 0.008, 4, false)
  ]);
  g.neckBackVein = _mergeParts([
    // Central spinal/nape trunk + bilateral branches (brighter material)
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.0, -0.022, -0.084), V3(0.004, 0.055, -0.080), V3(-0.002, 0.132, -0.077)]), 5, 0.0135, 5, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.008, 0.010, -0.082), V3(-0.042, 0.068, -0.068), V3(-0.060, 0.122, -0.048)]), 5, 0.0105, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.008, 0.012, -0.082), V3(0.044, 0.070, -0.067), V3(0.062, 0.124, -0.046)]), 5, 0.0105, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.028, 0.050, -0.074), V3(-0.018, 0.118, -0.074)]), 4, 0.009, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.028, 0.052, -0.074), V3(0.020, 0.118, -0.074)]), 4, 0.009, 4, false)
  ]);

  // Head: fierce brows, half-face mask + straps, messy dark hair (leaving back of neck clear)
  g.brows = _mergeParts([
    _bakePart(new THREE.BoxGeometry(0.050, 0.016, 0.022), -0.052, 0.092, 0.140, 1, 1, 1, 0, 0, 0.18),
    _bakePart(new THREE.BoxGeometry(0.050, 0.016, 0.022),  0.052, 0.092, 0.140, 1, 1, 1, 0, 0, -0.18)
  ]);
  g.maskBody = _mergeParts([
    // Wrap-around lower-face shell covering mouth, cheeks, jaw (clears eyes above)
    _bakePart(new THREE.CylinderGeometry(0.144, 0.120, 0.126, 10, 1, false, -Math.PI * 0.44, Math.PI * 0.88), 0, -0.034, 0.028),
    // Solid front nose/chin shell so skin never pokes through
    _bakePart(new THREE.SphereGeometry(0.108, 8, 6), 0, -0.034, 0.064, 0.96, 0.92, 0.88),
    // Contoured nose bridge piece
    _bakePart(new THREE.BoxGeometry(0.048, 0.044, 0.050), 0, 0.022, 0.136, 1, 1, 1, -0.35, 0, 0)
  ]);
  g.maskTrim = _mergeParts([
    // Nose bridge / center ridge & upper edge rim
    _bakePart(new THREE.BoxGeometry(0.016, 0.092, 0.020), 0, -0.018, 0.158),
    _bakePart(new THREE.BoxGeometry(0.122, 0.013, 0.026), 0, 0.026, 0.144, 1, 1, 1, 0.15, 0, 0),
    // Slim wrap-around side straps hugging behind ears
    _bakePart(new THREE.BoxGeometry(0.014, 0.022, 0.14), -0.144, 0.012, -0.025, 1, 1, 1, 0, 0.15, 0),
    _bakePart(new THREE.BoxGeometry(0.014, 0.022, 0.14),  0.144, 0.012, -0.025, 1, 1, 1, 0, -0.15, 0),
    _bakePart(new THREE.BoxGeometry(0.24, 0.022, 0.016), 0, 0.012, -0.142)
  ]);
  g.hair = _mergeParts([
    // Upper crown hair dome
    _bakePart(new THREE.SphereGeometry(0.163, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), 0, 0.068, -0.012, 1.0, 1.02, 1.02, -0.14),
    // Upper-back hair volume (stops cleanly above nape so back-of-neck veins remain fully exposed)
    _bakePart(new THREE.SphereGeometry(0.146, 8, 6), 0, 0.058, -0.052, 0.98, 0.80, 0.82),
    // Side temple hair sweeps
    _bakePart(new THREE.BoxGeometry(0.040, 0.088, 0.105), -0.138, 0.095, 0.015, 1, 1, 1, -0.12, 0, 0.10),
    _bakePart(new THREE.BoxGeometry(0.040, 0.088, 0.105),  0.138, 0.095, 0.015, 1, 1, 1, -0.12, 0, -0.10),
    // Messy parted bangs sweeping over forehead (matching turnaround)
    _bakePart(new THREE.ConeGeometry(0.036, 0.105, 5), -0.065, 0.140, 0.125, 1, 1, 0.6, 0.88, 0, 0.35),
    _bakePart(new THREE.ConeGeometry(0.034, 0.100, 5),  0.060, 0.142, 0.125, 1, 1, 0.6, 0.88, 0, -0.32),
    _bakePart(new THREE.ConeGeometry(0.028, 0.088, 5), -0.018, 0.132, 0.136, 1, 1, 0.6, 1.02, 0, 0.22),
    _bakePart(new THREE.ConeGeometry(0.026, 0.082, 5),  0.022, 0.134, 0.134, 1, 1, 0.6, 1.02, 0, -0.24)
  ]);

  // Rolled-up sleeve cuffs + exposed infected forearms + forearm/hand veins (left & right)
  g.rolledCuff = _mergeParts([
    _bakePart(new THREE.TorusGeometry(0.068, 0.024, 6, 10), 0, -0.020, 0, 1, 1, 1, Math.PI / 2),
    _bakePart(new THREE.CylinderGeometry(0.072, 0.074, 0.042, 8), 0, -0.005, 0)
  ]);
  g.forearmSkin = _mergeParts([
    new THREE.SphereGeometry(0.064, 6, 5),
    _bakePart(new THREE.CylinderGeometry(0.060, 0.049, 0.255, 7), 0, -0.130, 0)
  ]);
  g.handSkin = _mergeParts([
    new THREE.SphereGeometry(0.050, 6, 5),
    _bakePart(new THREE.SphereGeometry(0.058, 7, 5), 0, -0.052, 0.008, 0.88, 1.24, 1.02)
  ]);
  g.bootCuff = _bakePart(new THREE.CylinderGeometry(0.072, 0.074, 0.085, 8), 0, -0.355, 0);

  g.forearmVeins = [];
  g.handVeins = [];
  [-1, 1].forEach(function(side, idx){
    g.forearmVeins[idx] = _mergeParts([
      // Outer arm vein
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.057, -0.036, 0.008), V3(side * 0.056, -0.135, 0.014), V3(side * 0.048, -0.254, 0.006)]), 5, 0.0095, 4, false),
      // Front forearm branching vein
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.018, -0.042, 0.055), V3(side * 0.024, -0.145, 0.052), V3(side * 0.016, -0.250, 0.045)]), 5, 0.009, 4, false),
      // Rear-outer forearm vein (clearly visible from 3rd-person follow cam)
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.044, -0.045, -0.038), V3(side * 0.044, -0.145, -0.036), V3(side * 0.036, -0.248, -0.030)]), 5, 0.009, 4, false),
      // Cross-branch
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.054, -0.115, 0.012), V3(side * 0.024, -0.175, 0.048)]), 4, 0.0075, 4, false)
    ]);
    g.handVeins[idx] = _mergeParts([
      // Outer/dorsal hand veins extending down onto fingers
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.046, 0.002, 0.005), V3(side * 0.049, -0.050, 0.016), V3(side * 0.038, -0.098, 0.022)]), 4, 0.0085, 4, false),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.032, -0.010, -0.028), V3(side * 0.040, -0.055, -0.022), V3(side * 0.032, -0.094, -0.010)]), 4, 0.008, 4, false),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(side * 0.014, -0.012, 0.044), V3(side * 0.022, -0.062, 0.050), V3(side * 0.016, -0.098, 0.038)]), 4, 0.008, 4, false)
    ]);
  });

  _pzGeos = g;
  return { m: _pzMats, g: _pzGeos };
}

function makePatientZeroMesh(){
  var a = getPatientZeroAssets(), m = a.m, g = a.g;

  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.12,
    armMul: 1.12,
    legMul: 1.08,
    torsoTilt: 0.04,
    neckTilt: 0,
    baseElbowL: -0.24,
    baseElbowR: -0.24,
    upperMat: m.suitMat,
    sleeveMat: m.suitMat,
    cuffMat: m.skinMat,
    legMat: m.suitMat,
    skinMat: m.skinMat,
    handMat: m.skinMat,
    shoeMat: m.bootMat,
    soleMat: m.soleMat,
    beltMat: m.suitTrimMat,
    eyeMat: m.eyeMat,
    belt: true,
    noHeadMerge: true
  });

  var rig = grp.userData._rig;
  var torso = rig.torso, neck = rig.neck, headG = rig.headG;
  if (rig.chest) rig.chest.castShadow = true;

  // Torso: V-neck infected chest opening, suit lapels & low folded collar, chest veins
  torso.add(new THREE.Mesh(g.vNeckSkin, m.skinMat));
  torso.add(new THREE.Mesh(g.torsoTrim, m.suitTrimMat));
  torso.add(new THREE.Mesh(g.chestVein, m.veinMat));

  // Neck: muscular infected neck + front/side veins + brighter back-of-neck veins
  neck.add(new THREE.Mesh(g.neckSkin, m.skinMat));
  neck.add(new THREE.Mesh(g.neckFrontVein, m.veinMat));
  neck.add(new THREE.Mesh(g.neckBackVein, m.backNeckVeinMat));

  // Head: adjust eyes slightly larger/proud for clear glow above mask, add brows, mask, messy dark hair
  for (var hci = 0; hci < headG.children.length; hci++){
    var ch = headG.children[hci];
    if (ch.material === m.eyeMat){
      ch.scale.set(1.18, 1.12, 1.18);
      ch.position.z = 0.138;
    }
  }
  headG.add(new THREE.Mesh(g.brows, m.browMat));
  headG.add(new THREE.Mesh(g.maskBody, m.maskMat));
  headG.add(new THREE.Mesh(g.maskTrim, m.maskTrimMat));
  var hairMesh = new THREE.Mesh(g.hair, m.hairMat);
  hairMesh.castShadow = true;
  headG.add(hairMesh);

  // Arms: replace full-length forearm sleeve with rolled-up sleeve cuff + exposed infected veined forearms & hands
  [rig.armL, rig.armR].forEach(function(arm, idx){
    if (arm.el.children.length > 0) arm.el.remove(arm.el.children[0]);
    arm.el.add(new THREE.Mesh(g.rolledCuff, m.suitTrimMat));
    arm.el.add(new THREE.Mesh(g.forearmSkin, m.skinMat));
    arm.el.add(new THREE.Mesh(g.forearmVeins[idx], m.veinMat));

    while (arm.wrist.children.length > 0) arm.wrist.remove(arm.wrist.children[0]);
    arm.wrist.add(new THREE.Mesh(g.handSkin, m.skinMat));
    arm.wrist.add(new THREE.Mesh(g.handVeins[idx], m.veinMat));
  });

  // Boots: smooth cuff connecting dark charcoal boots into plain dark gray pants
  rig.legL.knee.add(new THREE.Mesh(g.bootCuff, m.bootMat));
  rig.legR.knee.add(new THREE.Mesh(g.bootCuff, m.bootMat));

  grp.userData.veinMat = m.veinMat;
  grp.userData.backNeckVeinMat = m.backNeckVeinMat;
  return grp;
}

/* ============================================================
   NPC & STANDARD ZOMBIE MODELS — all rebuilt in the detailed
   model-viewer style with 100% connected articulated limbs.
   ============================================================ */
var _civCommonMats = null, _civColMats = {}, _civGeos = null;
function getCivAssets(jacketColor){
  var col = jacketColor || 0xd9a441;
  if (!_civCommonMats){
    var hairPalette = [0x261c15, 0x4b3321, 0x1a1a1d, 0x6a492c, 0x38281d];
    _civCommonMats = {
      shirtMat: new THREE.MeshStandardMaterial({ color: 0xe8e5dc, roughness: .8 }),
      jeansMat: new THREE.MeshStandardMaterial({ color: 0x314a6a, roughness: .86 }),
      skinMat: new THREE.MeshStandardMaterial({ color: 0xe8b98a, roughness: .6 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: 0x25282e, roughness: .84 }),
      soleMat: new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: .78 }),
      hairs: hairPalette.map(function(hc){ return new THREE.MeshStandardMaterial({ color: hc, roughness: .82 }); })
    };
  }
  if (!_civGeos){
    _civGeos = {
      tee: _bakePart(new THREE.BoxGeometry(0.11, 0.34, 0.03), 0, 0.31, 0.13),
      trim: _mergeParts([
        _bakePart(new THREE.BoxGeometry(0.055, 0.28, 0.036), -0.075, 0.34, 0.128, 1, 1, 1, 0, 0, -0.08),
        _bakePart(new THREE.BoxGeometry(0.055, 0.28, 0.036),  0.075, 0.34, 0.128, 1, 1, 1, 0, 0,  0.08),
        _bakePart(new THREE.TorusGeometry(0.10, 0.026, 6, 12), 0, 0.52, 0.015, 1, 1, 1, Math.PI / 2 - 0.15)
      ]),
      hair: _mergeParts([
        _bakePart(new THREE.SphereGeometry(0.16, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.56), 0, 0.064, -0.01, 1, 1, 1, -0.16),
        _bakePart(new THREE.SphereGeometry(0.145, 7, 5), 0, 0.04, -0.045, 0.95, 0.92, 0.8)
      ])
    };
  }
  var cm = _civColMats[col];
  if (!cm){
    var jMat = new THREE.MeshStandardMaterial({ color: col, roughness: .76 });
    var tMat = new THREE.MeshStandardMaterial({ color: col, roughness: .84 });
    tMat.color.multiplyScalar(0.76);
    cm = _civColMats[col] = {
      jacketMat: jMat,
      jacketTrim: tMat,
      hairMat: _civCommonMats.hairs[Math.abs(col) % _civCommonMats.hairs.length]
    };
  }
  return { c: _civCommonMats, m: cm, g: _civGeos };
}
function makeCivilianMesh(jacketColor){
  var a = getCivAssets(jacketColor), c = a.c, m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 1.0,
    wMul: 0.98,
    armMul: 0.96,
    legMul: 0.98,
    upperMat: m.jacketMat,
    sleeveMat: m.jacketMat,
    legMat: c.jeansMat,
    skinMat: c.skinMat,
    handMat: c.skinMat,
    shoeMat: c.shoeMat
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.tee, c.shirtMat));
  rig.torso.add(new THREE.Mesh(g.trim, m.jacketTrim));
  rig.headG.add(new THREE.Mesh(g.hair, m.hairMat));
  return grp;
}

var _polMats = null, _polGeos = null;
function getPoliceAssets(){
  if (_polMats && _polGeos) return { m: _polMats, g: _polGeos };
  _polMats = {
    navyShirt: new THREE.MeshStandardMaterial({ color: 0x1d2e54, roughness: .72 }),
    navyPants: new THREE.MeshStandardMaterial({ color: 0x131e38, roughness: .82 }),
    capMat: new THREE.MeshStandardMaterial({ color: 0x142244, roughness: .68 }),
    visorMat: new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: .28, metalness: .25 }),
    badgeMat: new THREE.MeshStandardMaterial({ color: 0xffd94d, roughness: .25, metalness: .72, emissive: 0x73580c, emissiveIntensity: .35 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xe8b98a, roughness: .6 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x121418, roughness: .52 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: .55 }),
    gunMat: new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: .35, metalness: .65 })
  };
  _polGeos = {
    collar: _bakePart(new THREE.TorusGeometry(0.105, 0.025, 6, 10), 0, 0.52, 0.015, 1, 1, 1, Math.PI / 2 - 0.15),
    tie: _bakePart(new THREE.BoxGeometry(0.042, 0.24, 0.022), 0, 0.37, 0.14),
    badgeBuckle: _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.036, 0.030, 0.016, 6), -0.085, 0.40, 0.145, 1, 1, 1, Math.PI / 2),
      _bakePart(new THREE.BoxGeometry(0.06, 0.052, 0.025), 0, 0.03, 0.142)
    ]),
    holster: _bakePart(new THREE.BoxGeometry(0.05, 0.12, 0.075), 0.195, -0.02, 0.01),
    capCrown: _bakePart(new THREE.CylinderGeometry(0.175, 0.162, 0.095, 10), 0, 0.155, -0.005),
    capVisorBand: _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.164, 0.164, 0.034, 10), 0, 0.115, -0.005),
      _bakePart(new THREE.CylinderGeometry(0.165, 0.165, 0.018, 10, 1, false, -Math.PI * 0.38, Math.PI * 0.76), 0, 0.10, 0.055, 1, 1, 1, 0.2)
    ]),
    capBadge: _bakePart(new THREE.BoxGeometry(0.042, 0.042, 0.018), 0, 0.16, 0.168),
    gunSlide: _bakePart(new THREE.BoxGeometry(0.045, 0.055, 0.24), 0, -0.02, 0.11),
    gunGrip: _bakePart(new THREE.BoxGeometry(0.04, 0.10, 0.052), 0, -0.065, 0.02, 1, 1, 1, 0.25)
  };
  return { m: _polMats, g: _polGeos };
}
function makePoliceMesh(){
  var a = getPoliceAssets(), m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.04,
    armMul: 1.02,
    legMul: 1.02,
    baseElbowL: -0.25,
    baseElbowR: -0.82,
    upperMat: m.navyShirt,
    sleeveMat: m.navyShirt,
    legMat: m.navyPants,
    skinMat: m.skinMat,
    handMat: m.skinMat,
    shoeMat: m.bootMat,
    beltMat: m.beltMat
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.collar, m.navyPants));
  rig.torso.add(new THREE.Mesh(g.tie, m.visorMat));
  rig.torso.add(new THREE.Mesh(g.badgeBuckle, m.badgeMat));
  rig.torso.add(new THREE.Mesh(g.holster, m.beltMat));
  rig.headG.add(new THREE.Mesh(g.capCrown, m.capMat));
  rig.headG.add(new THREE.Mesh(g.capVisorBand, m.visorMat));
  rig.headG.add(new THREE.Mesh(g.capBadge, m.badgeMat));
  /* Signed-off MP officer: black tactical vest, large white MP front+back */
  var vest=new THREE.Mesh(new THREE.BoxGeometry(0.40,0.36,0.32),m.visorMat); vest.position.set(0,0.32,0); rig.torso.add(vest);
  var mpMat=new THREE.MeshBasicMaterial({color:0xffffff});
  [0.165,-0.165].forEach(function(zz){[-0.09,0.09].forEach(function(xx){var bar=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.16,0.012),mpMat);bar.position.set(xx,0.34,zz);rig.torso.add(bar);});
   var diag=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.14,0.012),mpMat);diag.position.set(-0.045,0.34,zz);diag.rotation.z=0.6;rig.torso.add(diag);
   var diag2=diag.clone();diag2.position.x=0.0;diag2.rotation.z=-0.6;rig.torso.add(diag2);
   var pbar=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.035,0.012),mpMat);pbar.position.set(0.09,0.40,zz);rig.torso.add(pbar);});
  var gunGrp = new THREE.Group();
  gunGrp.add(new THREE.Mesh(g.gunSlide, m.gunMat));
  gunGrp.add(new THREE.Mesh(g.gunGrip, m.visorMat));
  gunGrp.scale.set(1.7,1.7,1.7); gunGrp.position.set(0,-0.02,0.05); gunGrp.rotation.x=1.55; /* counter wrist pitch: barrel horizontal forward, not up */ gunGrp.visible=false;
  rig.armR.wrist.add(gunGrp);
  grp.userData.parts.gun = gunGrp;
  return grp;
}

var _milMats = null, _milGeos = null;
function getMilitaryAssets(){
  if (_milMats && _milGeos) return { m: _milMats, g: _milGeos };
  var camoTex = getCamoTexture();
  _milMats = {
    camoMat: new THREE.MeshStandardMaterial({ color: 0x8ea06e, roughness: .82, map: camoTex }),
    vestMat: new THREE.MeshStandardMaterial({ color: 0x353f29, roughness: .75 }),
    pouchMat: new THREE.MeshStandardMaterial({ color: 0x28301e, roughness: .8 }),
    helmetMat: new THREE.MeshStandardMaterial({ color: 0x414d2f, roughness: .64, map: camoTex }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xd9a878, roughness: .62 }),
    gloveMat: new THREE.MeshStandardMaterial({ color: 0x262b1f, roughness: .82 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x1c1d18, roughness: .75 }),
    gunMat: new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: .38, metalness: .62 }),
    faceSkinMat: new THREE.MeshStandardMaterial({ color: 0xe3baa0, roughness: .72 }),
    faceBlackMat: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: .65 }),
    eyeWhiteMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x261712, roughness: .75 }),
    bootBrownMat: new THREE.MeshStandardMaterial({ color: 0x2c2017, roughness: .48 }),
    oliveTrimMat: new THREE.MeshStandardMaterial({ color: 0x3b412c, roughness: .84 }),
    beltWebMat: new THREE.MeshStandardMaterial({ color: 0x2f2a22, roughness: .82 }),
    buckleMat: new THREE.MeshStandardMaterial({ color: 0x33373b, roughness: .32, metalness: .82 }),
    slingMat: new THREE.MeshStandardMaterial({ color: 0x22251d, roughness: .86 }),
    flashMat: new THREE.MeshBasicMaterial({ color: 0xffc845, transparent: true, opacity: .95 })
  };
  _milGeos = {
    vest: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.39, 0.34, 0.295), 0, 0.32, 0),
      _bakePart(new THREE.BoxGeometry(0.075, 0.14, 0.25), -0.11, 0.48, 0),
      _bakePart(new THREE.BoxGeometry(0.075, 0.14, 0.25),  0.11, 0.48, 0)
    ]),
    pouches: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.072, 0.11, 0.045), -0.10, 0.21, 0.16),
      _bakePart(new THREE.BoxGeometry(0.072, 0.11, 0.045),  0,    0.21, 0.16),
      _bakePart(new THREE.BoxGeometry(0.072, 0.11, 0.045),  0.10, 0.21, 0.16),
      _bakePart(new THREE.BoxGeometry(0.28, 0.26, 0.08),    0,    0.34, -0.17)
    ]),
    helm: _bakePart(new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), 0, 0.068, -0.008, 1, 1, 1, -0.12),
    helmBand: _bakePart(new THREE.TorusGeometry(0.176, 0.016, 5, 12), 0, 0.088, -0.006, 1, 1, 1, Math.PI / 2 - 0.12),
    rifleBody: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.052, 0.075, 0.44), 0, -0.015, 0.18),
      _bakePart(new THREE.CylinderGeometry(0.014, 0.016, 0.26, 6), 0, -0.005, 0.50, 1, 1, 1, Math.PI / 2)
    ]),
    rifleMag: _bakePart(new THREE.BoxGeometry(0.036, 0.11, 0.055), 0, -0.085, 0.24, 1, 1, 1, 0.22),
    collar: _bakePart(new THREE.TorusGeometry(0.105, 0.026, 6, 14), 0, 0.55, 0.01, 1, 1, 1, Math.PI/2),
    chestPockets: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.11, 0.12, 0.022), -0.105, 0.36, 0.145),
      _bakePart(new THREE.BoxGeometry(0.11, 0.12, 0.022),  0.105, 0.36, 0.145)]),
    pocketFlaps: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.115, 0.032, 0.026), -0.105, 0.425, 0.148),
      _bakePart(new THREE.BoxGeometry(0.115, 0.032, 0.026),  0.105, 0.425, 0.148)]),
    buckle: _bakePart(new THREE.BoxGeometry(0.08, 0.06, 0.028), 0, 0.03, 0.145),
    hipPouches: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.07, 0.11, 0.09), -0.21, -0.02, 0),
      _bakePart(new THREE.BoxGeometry(0.07, 0.11, 0.09),  0.21, -0.02, 0)]),
    cargoPocket: new THREE.BoxGeometry(0.03, 0.16, 0.13),
    brows: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.055, 0.016, 0.018), -0.055, 0.108, 0.132),
      _bakePart(new THREE.BoxGeometry(0.055, 0.016, 0.018),  0.055, 0.108, 0.132)]),
    eyeWhites: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.052, 0.032, 0.016), -0.055, 0.062, 0.134),
      _bakePart(new THREE.BoxGeometry(0.052, 0.032, 0.016),  0.055, 0.062, 0.134)]),
    pupils: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.018, 0.018, 0.01), -0.055, 0.062, 0.145),
      _bakePart(new THREE.BoxGeometry(0.018, 0.018, 0.01),  0.055, 0.062, 0.145)]),
    mouth: _bakePart(new THREE.BoxGeometry(0.045, 0.009, 0.016), 0, -0.038, 0.126),
    sideburns: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.016, 0.09, 0.04), -0.144, 0.07, 0.03),
      _bakePart(new THREE.BoxGeometry(0.016, 0.09, 0.04),  0.144, 0.07, 0.03)]),
    capCrown: _bakePart(new THREE.CylinderGeometry(0.163, 0.168, 0.11, 16), 0, 0.175, 0, 0.95, 1, 1.04),
    capBand: _bakePart(new THREE.CylinderGeometry(0.17, 0.17, 0.032, 16), 0, 0.13, 0, 0.95, 1, 1.04),
    capVisor: _bakePart(new THREE.BoxGeometry(0.24, 0.018, 0.15), 0, 0.12, 0.19, 1, 1, 1, 0.12),
    sling: _bakePart(new THREE.BoxGeometry(0.045, 0.52, 0.016), 0, 0.30, 0.165, 1, 1, 1, 0, 0, 0.65),
    mp6Body: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.055, 0.085, 0.46), 0, 0, 0.16),
      _bakePart(new THREE.CylinderGeometry(0.015, 0.017, 0.30, 6), 0, 0.012, 0.52, 1, 1, 1, Math.PI/2),
      _bakePart(new THREE.BoxGeometry(0.045, 0.07, 0.20), 0, -0.01, -0.16),
      _bakePart(new THREE.BoxGeometry(0.04, 0.10, 0.05), 0, -0.08, 0.02, 1, 1, 1, 0.3),
      _bakePart(new THREE.BoxGeometry(0.02, 0.06, 0.03), 0, 0.07, 0.30),
      _bakePart(new THREE.BoxGeometry(0.05, 0.05, 0.16), 0, 0.055, 0.10)]),
    mp6Mag: _bakePart(new THREE.BoxGeometry(0.04, 0.15, 0.06), 0, -0.11, 0.24, 1, 1, 1, 0.25),
    flash: _bakePart(new THREE.ConeGeometry(0.07, 0.22, 6), 0, 0, 0, 1, 1, 1, Math.PI/2)
  };
  return { m: _milMats, g: _milGeos };
}
/* Signed-off regular soldier (Dec 20 2026, Aaron sign-off) ported intact:
   full camo jacket/pants/patrol cap, rounded face (thick brows, white eyes,
   nose, mouth, sideburns), MP6 on back while walking, MP6 in hands +
   muzzle flash in attack/shooting. Source: assets/zone3/regular-soldier/
   (createSoldier.ts/createMP6Rifle.ts). Replaces old helmet/vest soldier
   in Zone 1 City + Zone 2 Residential; military conversions only, pop 150. */
function makeMilitaryMesh(customScale, sergeant){
  var a = getMilitaryAssets(), m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: customScale || 1.00, /* Aaron 2026-12-23: soldier civilian size */
    wMul: 1.04, armMul: 1.0, legMul: 1.04,
    baseElbowL: -0.18, baseElbowR: -0.18,
    upperMat: m.camoMat, sleeveMat: m.camoMat, legMat: m.camoMat,
    skinMat: m.faceSkinMat, handMat: m.faceSkinMat,
    shoeMat: m.bootBrownMat, beltMat: m.beltWebMat, eyeMat: m.faceBlackMat
  });
  var rig = grp.userData._rig;
  /* jacket details: collar, chest pockets+flaps, buckle, hip pouches */
  rig.torso.add(new THREE.Mesh(g.collar, m.camoMat));
  rig.torso.add(new THREE.Mesh(g.chestPockets, m.camoMat));
  rig.torso.add(new THREE.Mesh(g.pocketFlaps, m.oliveTrimMat));
  rig.torso.add(new THREE.Mesh(g.buckle, m.buckleMat));
  rig.hips.add(new THREE.Mesh(g.hipPouches, m.oliveTrimMat));
  [-1,1].forEach(function(sd){
    var cargo = new THREE.Mesh(g.cargoPocket, m.camoMat);
    cargo.position.set(sd*0.105,-0.22,0); (sd<0?rig.legL:rig.legR).hip.add(cargo);
  });
  /* rounded face: brows, white eyes+pupils, mouth, sideburns (nose/ears in rig) */
  rig.headG.add(new THREE.Mesh(g.brows, m.faceBlackMat));
  rig.headG.add(new THREE.Mesh(g.eyeWhites, m.eyeWhiteMat));
  rig.headG.add(new THREE.Mesh(g.pupils, m.faceBlackMat));
  rig.headG.add(new THREE.Mesh(g.mouth, m.mouthMat));
  rig.headG.add(new THREE.Mesh(g.sideburns, m.faceBlackMat));
  /* camo patrol cap (not helmet) */
  if (sergeant){ /* signed-off Sergeant: black beret + gold chevrons */
    var beret=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.17,0.07,14),m.faceBlackMat);
    beret.position.set(0.03,0.195,0); beret.rotation.z=-0.18; rig.headG.add(beret);
    var gold=new THREE.MeshBasicMaterial({color:0xffc845});
    [-1,1].forEach(function(sd){for(var ci=0;ci<3;ci++){var ch=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.035,0.09),gold);
      ch.position.set(sd*0.30,0.42-ci*0.055,0.02); ch.rotation.x=0.5; rig.torso.add(ch);}});
  } else {
  rig.headG.add(new THREE.Mesh(g.capCrown, m.camoMat));
  rig.headG.add(new THREE.Mesh(g.capBand, m.oliveTrimMat));
  rig.headG.add(new THREE.Mesh(g.capVisor, m.camoMat));
  }
  /* MP6 builder: receiver/barrel/stock/sight + mag */
  function makeMP6(){
    var gun = new THREE.Group();
    gun.add(new THREE.Mesh(g.mp6Body, m.gunMat));
    gun.add(new THREE.Mesh(g.mp6Mag, m.pouchMat));
    return gun;
  }
  /* walking: MP6 diagonal on back + sling strap across chest */
  var gunBack = makeMP6();
  gunBack.position.set(0.14, 0.38, -0.30);
  gunBack.rotation.set(0.9, 0, 0.55); /* muzzle down at hip, stock over shoulder */ gunBack.scale.set(1.35,1.35,1.35);
  rig.torso.add(gunBack);
  var sling = new THREE.Mesh(g.sling, m.slingMat);
  rig.torso.add(sling);
  /* attack: MP6 in hands, muzzle flash */
  var gunHands = makeMP6();
  gunHands.position.set(-0.02, -0.03, 0.10); gunHands.scale.set(1.3,1.3,1.3); gunHands.rotation.x=1.6; /* counter wrist pitch: MP6 horizontal forward */
  var flash = new THREE.Mesh(g.flash, m.flashMat);
  flash.position.set(0, 0.01, 0.72); flash.visible = false;
  gunHands.add(flash);
  gunHands.visible = false;
  rig.armR.wrist.add(gunHands);
  grp.userData.parts.gun = gunHands;
  grp.userData.soldier = { gunBack: gunBack, gunHands: gunHands, sling: sling, flash: flash };
  return grp;
}

var _gunnerMergedGeos = null;
function makeJeepGunnerMesh(){
  var a = getMilitaryAssets(), m = a.m, rg = getRigGeos(1.08, 1.06, 1.06, false), defs = getRigDefaultMats();
  if (!_gunnerMergedGeos){
    _gunnerMergedGeos = {
      camo: _mergeParts([
        _bakePart(rg.pelvis.clone(), 0, 0.90, 0),
        _bakePart(rg.torso.clone(), 0, 0.94, 0),
        _bakePart(rg.shArm.clone(), -0.275, 1.42, 0, 1, 1, 1, -0.75, 0, 0),
        _bakePart(rg.shArm.clone(),  0.275, 1.42, 0, 1, 1, 1, -0.75, 0, 0),
        _bakePart(rg.elArm.clone(), -0.275, 1.22, 0.18, 1, 1, 1, -1.1, 0, 0),
        _bakePart(rg.elArm.clone(),  0.275, 1.22, 0.18, 1, 1, 1, -1.1, 0, 0)
      ]),
      vest: _bakePart(a.g.vest.clone(), 0, 0.94, 0),
      pouch: _mergeParts([
        _bakePart(rg.belt.clone(), 0, 0.94, 0),
        _bakePart(a.g.pouches.clone(), 0, 0.94, 0),
        _bakePart(a.g.helmBand.clone(), 0, 1.67, 0.02)
      ]),
      skin: _mergeParts([
        _bakePart(rg.neck.clone(), 0, 1.50, 0.01),
        _bakePart(rg.head.clone(), 0, 1.67, 0.02)
      ]),
      helm: _bakePart(a.g.helm.clone(), 0, 1.67, 0.02),
      glove: _mergeParts([
        _bakePart(rg.hand.clone(), -0.275, 1.12, 0.42),
        _bakePart(rg.hand.clone(),  0.275, 1.12, 0.42)
      ]),
      eye: _bakePart(rg.eyes.clone(), 0, 1.67, 0.02)
    };
  }
  var grp = new THREE.Group();
  grp.scale.set(1.00, 1.00, 1.00) /* Aaron 2026-12-23: gunner human height */;
  grp.add(new THREE.Mesh(_gunnerMergedGeos.camo, m.camoMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.vest, m.vestMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.pouch, m.pouchMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.skin, m.skinMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.helm, m.helmetMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.glove, m.gloveMat));
  grp.add(new THREE.Mesh(_gunnerMergedGeos.eye, defs.eyeMat));
  return grp;
}

var _swatMats = null, _swatGeos = null;
function getSwatAssets(){
  if (_swatMats && _swatGeos) return { m: _swatMats, g: _swatGeos };
  _swatMats = {
    tacticalTop: new THREE.MeshStandardMaterial({ color: 0x242830, roughness: .82 }),
    tacticalPants: new THREE.MeshStandardMaterial({ color: 0x171a20, roughness: .88 }),
    vestMat: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: .72 }),
    plateMat: new THREE.MeshStandardMaterial({ color: 0x303642, roughness: .68 }),
    helmetMat: new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: .60 }),
    visorMat: new THREE.MeshStandardMaterial({ color: 0x222c38, roughness: .22, metalness: .35 }),
    badgeMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: .45 }),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xd9aa7d, roughness: .62 }),
    gloveMat: new THREE.MeshStandardMaterial({ color: 0x121418, roughness: .8 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x101215, roughness: .65 }),
    gunMat: new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: .32, metalness: .70 })
  };
  _swatGeos = {
    vest: _bakePart(new THREE.BoxGeometry(0.41, 0.35, 0.31), 0, 0.32, 0),
    plates: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.28, 0.25, 0.045), 0, 0.34, 0.145),
      _bakePart(new THREE.BoxGeometry(0.28, 0.26, 0.045), 0, 0.34, -0.145),
      _bakePart(new THREE.BoxGeometry(0.10, 0.08, 0.22), -0.18, 0.49, 0),
      _bakePart(new THREE.BoxGeometry(0.10, 0.08, 0.22),  0.18, 0.49, 0),
      _bakePart(new THREE.BoxGeometry(0.068, 0.10, 0.045), -0.10, 0.19, 0.165),
      _bakePart(new THREE.BoxGeometry(0.068, 0.10, 0.045),  0,    0.19, 0.165),
      _bakePart(new THREE.BoxGeometry(0.068, 0.10, 0.045),  0.10, 0.19, 0.165)
    ]),
    patch: _bakePart(new THREE.BoxGeometry(0.14, 0.042, 0.018), 0, 0.40, 0.168),
    kneePad: _bakePart(new THREE.BoxGeometry(0.13, 0.11, 0.05), 0, 0, 0.062),
    helm: _bakePart(new THREE.SphereGeometry(0.190, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), 0, 0.064, -0.01, 1, 1, 1, -0.14),
    goggles: _bakePart(new THREE.BoxGeometry(0.18, 0.054, 0.055), 0, 0.062, 0.145),
    ears: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.04, 0.09, 0.08), -0.17, 0.055, -0.01),
      _bakePart(new THREE.BoxGeometry(0.04, 0.09, 0.08),  0.17, 0.055, -0.01)
    ]),
    smgBody: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.052, 0.082, 0.25), 0, -0.015, 0.12),
      _bakePart(new THREE.CylinderGeometry(0.016, 0.018, 0.16, 8), 0, -0.006, 0.31, 1, 1, 1, Math.PI / 2)
    ]),
    smgMag: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.044, 0.055, 0.09), 0, -0.045, 0.21),
      _bakePart(new THREE.BoxGeometry(0.032, 0.17, 0.044), 0, -0.12, 0.06, 1, 1, 1, 0.08)
    ])
  };
  return { m: _swatMats, g: _swatGeos };
}
function makeSwatMesh(){
  var a = getSwatAssets(), m = a.m, g = a.g;
  var grp = buildArticulatedRig({
    scale: 1.00, /* Aaron 2026-12-23: everyone same height */
    wMul: 1.06,
    armMul: 1.04,
    legMul: 1.04,
    baseElbowL: -0.45,
    baseElbowR: -0.90,
    upperMat: m.tacticalTop,
    sleeveMat: m.tacticalTop,
    legMat: m.tacticalPants,
    skinMat: m.skinMat,
    handMat: m.gloveMat,
    shoeMat: m.bootMat,
    belt: false
  });
  var rig = grp.userData._rig;
  rig.torso.add(new THREE.Mesh(g.vest, m.vestMat));
  rig.torso.add(new THREE.Mesh(g.plates, m.plateMat));
  rig.torso.add(new THREE.Mesh(g.patch, m.badgeMat));
  rig.legL.knee.add(new THREE.Mesh(g.kneePad, m.vestMat));
  rig.legR.knee.add(new THREE.Mesh(g.kneePad, m.vestMat));
  rig.headG.add(new THREE.Mesh(g.helm, m.helmetMat));
  rig.headG.add(new THREE.Mesh(g.goggles, m.visorMat));
  rig.headG.add(new THREE.Mesh(g.ears, m.plateMat));
  var smg = new THREE.Group();
  smg.add(new THREE.Mesh(g.smgBody, m.gunMat));
  smg.add(new THREE.Mesh(g.smgMag, m.plateMat));
  smg.rotation.x=1.55; smg.visible=false; rig.armR.wrist.add(smg);
  grp.userData.parts.gun = smg;
  return grp;
}

var _stdZomMats = null;
function makeStandardZombieMesh(){
  if (!_stdZomMats){
    _stdZomMats = {
      shirtMat: new THREE.MeshStandardMaterial({ color: 0x56774b, roughness: .82 }),
      pantsMat: new THREE.MeshStandardMaterial({ color: 0x374932, roughness: .88 }),
      skinMat: new THREE.MeshStandardMaterial({ color: 0x7ba868, roughness: .65 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: 0x222921, roughness: .88 }),
      eyeMat: new THREE.MeshBasicMaterial({ color: 0xd8ffd0 })
    };
  }
  var grp = buildArticulatedRig({
    scale: 1.0,
    wMul: 0.96,
    armMul: 0.94,
    legMul: 0.96,
    torsoTilt: 0.10,
    baseElbowL: -0.52,
    baseElbowR: -0.52,
    upperMat: _stdZomMats.shirtMat,
    sleeveMat: _stdZomMats.shirtMat,
    legMat: _stdZomMats.pantsMat,
    skinMat: _stdZomMats.skinMat,
    handMat: _stdZomMats.skinMat,
    shoeMat: _stdZomMats.shoeMat,
    eyeMat: _stdZomMats.eyeMat
  });
  return grp;
}

function makePerson(opts){
  opts = opts || {};
  if (opts.hood) return makePatientZeroMesh();
  if (opts.cap) return makePoliceMesh();
  if (opts.helmet) return makeMilitaryMesh(opts.scale);
  if (opts.eyes) return makeStandardZombieMesh();
  return makeCivilianMesh(opts.body);
}
/* ---- Part helpers for the two viewer-approved mutation models ---- */
function partSph(r, mat, x, y, z, sx, sy, sz, parent){
  var m = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), mat);
  m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1);
  if (parent) parent.add(m);
  return m;
}
function partCone(r, h, mat, x, y, z, parent){
  var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
function partTube(pts, r, mat, parent){
  var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, r, 5, false), mat);
  if (parent) parent.add(m);
  return m;
}
function V3(x, y, z){ return new THREE.Vector3(x, y, z); }
var _crackTexCache = null;
function makeCrackTexture(){
  if (_crackTexCache) return _crackTexCache;
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.strokeStyle = 'rgba(14,9,6,0.92)'; g.lineCap = 'round';
  for (var i = 0; i < 9; i++){
    var a = (i / 9) * Math.PI * 2 + 0.3, x = 128, y = 128, len = 62 + ((i * 37) % 42);
    g.lineWidth = 4; g.beginPath(); g.moveTo(x, y);
    for (var s = 1; s <= 3; s++){
      x += Math.cos(a + (s - 2) * 0.16) * len * 0.36;
      y += Math.sin(a + (s - 2) * 0.16) * len * 0.36;
      g.lineTo(x, y); g.lineWidth = Math.max(1, 4 - s * 1.2);
    }
    g.stroke();
  }
  _crackTexCache = new THREE.CanvasTexture(c);
  return _crackTexCache;
}
/* ============================================================
   INFECTOR — merged static per-bone geometry + shared materials
   ============================================================ */
var _infMats = null, _infGeos = null;
function getInfectorAssets(){
  if (_infMats && _infGeos) return { m: _infMats, g: _infGeos };
  _infMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0x626f4a, roughness: .62 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x39442f, roughness: .74 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x7e2f27, roughness: .52 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d2ba, roughness: .82 }),
    claw: new THREE.MeshStandardMaterial({ color: 0x2b2620, roughness: .28, metalness: .35 }),
    sac: new THREE.MeshStandardMaterial({ color: 0x7ed321, roughness: .32, emissive: 0x46b814, emissiveIntensity: .85 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xff2a1a })
  };
  var g = { legSkin: [], legDark: [], legClaw: [], armSkin: [], armDark: [], armBone: [], armClaw: [] };
  [-1, 1].forEach(function(side, idx){
    g.legSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.11, 7, 5),
      _bakePart(new THREE.CylinderGeometry(0.085, 0.105, 0.5, 6), 0, -0.25, 0),
      _bakePart(new THREE.SphereGeometry(0.085, 6, 5), 0.01 * side, -0.49, 0.005),
      _bakePart(new THREE.SphereGeometry(0.07, 6, 5), 0.02 * side, -0.97, 0.07, 1.05, 0.5, 1.7)
    ]);
    g.legDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.055, 0.07, 0.44, 6), 0.02 * side, -0.72, 0.01),
      _bakePart(new THREE.SphereGeometry(0.065, 6, 4), 0.02 * side, -0.94, 0.015)
    ]);
    var lc = [];
    for (var ci = 0; ci < 3; ci++) lc.push(_bakePart(new THREE.ConeGeometry(0.022, 0.24, 4), -0.045 + ci * 0.045, -1.0, 0.2, 1, 1, 1, Math.PI / 2 + 0.3));
    g.legClaw[idx] = _mergeParts(lc);

    g.armSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.095, 6, 5),
      _bakePart(new THREE.CylinderGeometry(0.062, 0.085, 0.40, 6), 0.05 * side, -0.20, 0.015),
      _bakePart(new THREE.SphereGeometry(0.072, 6, 4), 0.07 * side, -0.39, 0.03),
      _bakePart(new THREE.SphereGeometry(0.065, 6, 4), 0.11 * side, -0.80, 0.07, 1.1, 0.8, 1.3)
    ]);
    g.armDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.045, 0.062, 0.38, 6), 0.09 * side, -0.59, 0.05),
      _bakePart(new THREE.SphereGeometry(0.056, 5, 4), 0.11 * side, -0.77, 0.065)
    ]);
    g.armBone[idx] = _bakePart(new THREE.ConeGeometry(0.035, 0.2, 4), 0.02 * side, -0.36, -0.07, 1, 1, 1, -0.6, 0, 0.6 * side);
    var ac = [];
    for (var cj = 0; cj < 4; cj++) ac.push(_bakePart(new THREE.ConeGeometry(0.026, 0.4, 4), 0.11 * side - 0.055 + cj * 0.037, -1.02, 0.12, 1, 1, 1, 0.22, 0, Math.PI + (cj - 1.5) * 0.1));
    g.armClaw[idx] = _mergeParts(ac);
  });
  g.upDark = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.30, 7, 5), 0, 0.02, 0, 1.15, 0.82, 0.9),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0.30, -0.24), V3(0, 0.46, -0.26), V3(0, 0.60, -0.24)]), 6, 0.06, 5, false)
  ]);
  g.upSkin = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.27, 7, 5), 0, 0.27, 0.01, 1.05, 0.95, 0.85),
    _bakePart(new THREE.SphereGeometry(0.33, 8, 6), 0, 0.52, 0.02, 1.28, 1.0, 0.92)
  ]);
  g.upMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.17, 6, 5), -0.16, 0.52, 0.24, 1, 0.85, 0.7),
    _bakePart(new THREE.SphereGeometry(0.16, 6, 5),  0.17, 0.54, 0.23, 1, 0.85, 0.7)
  ]);
  var upB = [];
  [0.38, 0.5, 0.62].forEach(function(y, i){
    upB.push(_bakePart(new THREE.TorusGeometry(0.30 - i * 0.015, 0.028, 4, 10), 0, y, 0.01, 1.15, 0.9, 1, Math.PI / 2));
  });
  for (var spi = 0; spi < 5; spi++){
    var tt = spi / 4;
    upB.push(_bakePart(new THREE.ConeGeometry(0.05 - tt * 0.01, 0.26 - tt * 0.04, 4), 0, 0.34 + tt * 0.34, -0.27 - tt * 0.02, 1, 1, 1, -Math.PI / 2 + 0.3));
  }
  g.upBone = _mergeParts(upB);
  g.sacGeo = new THREE.SphereGeometry(1, 7, 5);
  g.hdSkin = _mergeParts([
    new THREE.CylinderGeometry(0.09, 0.11, 0.16, 6),
    _bakePart(new THREE.SphereGeometry(0.185, 8, 6), 0, 0.24, 0.02, 0.92, 1.08, 0.98)
  ]);
  g.hdMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.11, 6, 5), -0.05, 0.40, 0, 1, 0.6, 1.1),
    _bakePart(new THREE.SphereGeometry(0.095, 6, 5), 0.07, 0.41, -0.03, 1, 0.58, 1)
  ]);
  g.hdDark = _bakePart(new THREE.SphereGeometry(0.12, 6, 5), 0, 0.06, 0.06, 1.15, 0.6, 1.1);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.028, 5, 4), -0.07, 0.26, 0.185),
    _bakePart(new THREE.SphereGeometry(0.028, 5, 4),  0.07, 0.26, 0.185)
  ]);
  var tth = [];
  for (var ti = 0; ti < 5; ti++) tth.push(_bakePart(new THREE.ConeGeometry(0.013, 0.06, 4), -0.08 + ti * 0.04, 0.13, 0.19, 1, 1, 1, Math.PI));
  g.hdBone = _mergeParts(tth);
  _infGeos = g;
  return { m: _infMats, g: _infGeos };
}
function makeInfectorMesh(){
  var a = getInfectorAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); grp.add(inner); grp.userData.inner = inner;
  var HIP = 1.02;
  function leg(side, idx){
    var lg = new THREE.Group(); lg.position.set(0.17 * side, HIP, 0); inner.add(lg);
    lg.add(new THREE.Mesh(g.legSkin[idx], m.skin));
    lg.add(new THREE.Mesh(g.legDark[idx], m.dark));
    lg.add(new THREE.Mesh(g.legClaw[idx], m.claw));
    return lg;
  }
  var legL = leg(-1, 0), legR = leg(1, 1);
  var upper = new THREE.Group(); upper.position.y = HIP; inner.add(upper);
  upper.add(new THREE.Mesh(g.upDark, m.dark));
  var infChest = new THREE.Mesh(g.upSkin, m.skin); infChest.castShadow = true; upper.add(infChest);
  upper.add(new THREE.Mesh(g.upMuscle, m.muscle));
  upper.add(new THREE.Mesh(g.upBone, m.bone));
  var sacs = [];
  [[-0.26, 0.58, -0.24, 0.17], [0.26, 0.58, -0.24, 0.16], [-0.30, 0.38, -0.26, 0.14],
   [0.30, 0.38, -0.26, 0.15], [0, 0.68, -0.22, 0.13], [-0.40, 0.50, -0.10, 0.11],
   [0.40, 0.50, -0.10, 0.12]].forEach(function(s){
    var pod = new THREE.Mesh(g.sacGeo, m.sac);
    pod.position.set(s[0], s[1], s[2]); pod.scale.set(s[3], s[3] * 0.95, s[3]);
    pod.userData.baseScale = pod.scale.clone();
    upper.add(pod); sacs.push(pod);
  });
  var headG = new THREE.Group(); headG.position.set(0, 0.68, 0.01); upper.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdMuscle, m.muscle));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  function arm(side, idx){
    var ag = new THREE.Group(); ag.position.set(0.36 * side, 0.56, 0); upper.add(ag);
    ag.add(new THREE.Mesh(g.armSkin[idx], m.skin));
    ag.add(new THREE.Mesh(g.armDark[idx], m.dark));
    ag.add(new THREE.Mesh(g.armBone[idx], m.bone));
    ag.add(new THREE.Mesh(g.armClaw[idx], m.claw));
    return ag;
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  grp.userData.parts = { armL: armL, armR: armR, legL: legL, legR: legR, head: headG, torso: upper };
  grp.userData.upper = upper; grp.userData.hipY = HIP;
  grp.userData.sacs = sacs; grp.userData.sacMat = m.sac;
  return grp;
}
/* ============================================================
   BRUTAL / BRUTE — merged static per-bone geometry + shared base materials
   ============================================================ */
var _brutMats = null, _brutGeos = null;
function getBrutalAssets(){
  if (_brutMats && _brutGeos) return { m: _brutMats, g: _brutGeos };
  _brutMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: .58 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: .72 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: .48 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9cdb4, roughness: .82 }),
    claw: new THREE.MeshStandardMaterial({ color: 0x2b201c, roughness: .26, metalness: .3 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xffc21a })
  };
  var g = { legSkin: [], legDark: [], legClaw: [], armSkin: [], armDark: [], armBone: [], armClaw: [], armVein: [] };
  [-1, 1].forEach(function(side, idx){
    g.legSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.16, 7, 5),
      _bakePart(new THREE.CylinderGeometry(0.13, 0.16, 0.58, 6), 0, -0.29, 0),
      _bakePart(new THREE.SphereGeometry(0.13, 6, 5), 0.015 * side, -0.57, 0.01),
      _bakePart(new THREE.SphereGeometry(0.11, 6, 5), 0.03 * side, -1.13, 0.10, 1.25, 0.55, 2.0)
    ]);
    g.legDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 6), 0.03 * side, -0.83, 0.02),
      _bakePart(new THREE.SphereGeometry(0.10, 6, 4), 0.03 * side, -1.08, 0.03),
      _bakePart(new THREE.SphereGeometry(0.13, 6, 4), 0.11 * side, -0.58, -0.06)
    ]);
    var lc = [];
    for (var ci = 0; ci < 3; ci++) lc.push(_bakePart(new THREE.ConeGeometry(0.03, 0.3, 4), -0.06 + ci * 0.06, -1.16, 0.28, 1, 1, 1, Math.PI / 2 + 0.25));
    g.legClaw[idx] = _mergeParts(lc);

    var oversized = side > 0, thick = oversized ? 0.20 : 0.13;
    g.armSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(thick * 0.92, 6, 5),
      _bakePart(new THREE.CylinderGeometry(thick * 0.8, thick, 0.52, 6), 0.08 * side, -0.26, 0.02),
      _bakePart(new THREE.SphereGeometry(thick * 0.82, 6, 4), 0.11 * side, -0.52, 0.04),
      _bakePart(new THREE.SphereGeometry(oversized ? 0.13 : 0.09, 6, 4), 0.17 * side, -1.05, 0.09, 1.1, 0.85, 1.3)
    ]);
    g.armDark[idx] = _mergeParts([
      _bakePart(new THREE.CylinderGeometry(oversized ? 0.13 : 0.08, oversized ? 0.17 : 0.10, 0.5, 6), 0.14 * side, -0.77, 0.06),
      _bakePart(new THREE.SphereGeometry(oversized ? 0.14 : 0.09, 6, 4), 0.17 * side, -1.01, 0.08)
    ]);
    g.armBone[idx] = _bakePart(new THREE.ConeGeometry(0.05, 0.28, 4), 0.03 * side, -0.47, -0.1, 1, 1, 1, -0.6, 0, 0.6 * side);
    var n = oversized ? 3 : 4, clen = oversized ? 0.85 : 0.38, ac = [];
    for (var cj = 0; cj < n; cj++){
      ac.push(_bakePart(new THREE.ConeGeometry(oversized ? 0.055 : 0.032, clen, 4),
        0.17 * side - 0.07 + cj * (oversized ? 0.07 : 0.045), -1.05 - clen / 2 - 0.04, 0.15, 1, 1, 1, 0.2, 0, Math.PI + (cj - (n - 1) / 2) * 0.14));
    }
    g.armClaw[idx] = _mergeParts(ac);
    g.armVein[idx] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, thick * 0.7), V3(0.08 * side, -0.3, 0.1), V3(0.13 * side, -0.55, 0.12)]), 6, 0.026, 4, false);
  });
  var upD = [_bakePart(new THREE.SphereGeometry(0.42, 7, 5), 0, 0.02, 0, 1.2, 0.85, 0.95)];
  [[-0.3, 0.55, -0.38, 0.16], [0.28, 0.78, -0.36, 0.13], [-0.12, 0.9, -0.34, 0.11], [0.36, 0.35, -0.3, 0.12]].forEach(function(s){
    upD.push(_bakePart(new THREE.SphereGeometry(s[3], 6, 4), s[0], s[1], s[2], 1, 0.9, 1));
  });
  g.upDark = _mergeParts(upD);
  g.upSkin = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.40, 7, 5), 0, 0.34, 0.01, 1.15, 0.95, 0.9),
    _bakePart(new THREE.SphereGeometry(0.50, 8, 6), 0, 0.68, 0.02, 1.35, 1.05, 0.95)
  ]);
  g.upMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.24, 6, 5), -0.22, 0.68, 0.32, 1, 0.85, 0.65),
    _bakePart(new THREE.SphereGeometry(0.23, 6, 5),  0.24, 0.70, 0.31, 1, 0.85, 0.65)
  ]);
  var upB = [];
  [0.52, 0.66, 0.80].forEach(function(y, i){ upB.push(_bakePart(new THREE.TorusGeometry(0.44 - i * 0.02, 0.04, 4, 10), 0, y, 0.02, 1.2, 0.92, 1, Math.PI / 2)); });
  for (var spi = 0; spi < 6; spi++){
    var tt = spi / 5;
    upB.push(_bakePart(new THREE.ConeGeometry(0.085 - tt * 0.02, 0.44 - tt * 0.08, 4), 0, 0.30 + tt * 0.62, -0.40 - tt * 0.03, 1, 1, 1, -Math.PI / 2 - 0.3));
  }
  g.upBone = _mergeParts(upB);
  g.upVein = _mergeParts([
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.34, 0.86, 0.36), V3(-0.42, 0.6, 0.28), V3(-0.3, 0.34, 0.3)]), 6, 0.035, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.36, 0.88, 0.35), V3(0.44, 0.62, 0.27), V3(0.28, 0.36, 0.3)]), 6, 0.035, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.1, 0.95, 0.34), V3(0, 0.7, 0.42), V3(0.08, 0.42, 0.34)]), 6, 0.03, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.44, 0.72, 0.1), V3(-0.46, 0.72, -0.2), V3(-0.3, 0.8, -0.36)]), 6, 0.028, 4, false),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.44, 0.74, 0.1), V3(0.46, 0.74, -0.2), V3(0.3, 0.82, -0.36)]), 6, 0.028, 4, false)
  ]);
  g.hdSkin = _mergeParts([
    new THREE.CylinderGeometry(0.15, 0.17, 0.2, 6),
    _bakePart(new THREE.SphereGeometry(0.24, 8, 6), 0, 0.28, 0.02, 0.95, 1.05, 1.0)
  ]);
  g.hdMuscle = _bakePart(new THREE.SphereGeometry(0.13, 6, 5), -0.06, 0.46, 0, 1, 0.6, 1.1);
  g.hdDark = _bakePart(new THREE.SphereGeometry(0.16, 6, 5), 0, 0.08, 0.07, 1.2, 0.62, 1.1);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.032, 5, 4), -0.085, 0.30, 0.225),
    _bakePart(new THREE.SphereGeometry(0.032, 5, 4),  0.085, 0.30, 0.225)
  ]);
  var hb = [];
  for (var ti = 0; ti < 5; ti++) hb.push(_bakePart(new THREE.ConeGeometry(0.016, 0.08, 4), -0.09 + ti * 0.045, 0.15, 0.23, 1, 1, 1, Math.PI));
  [-0.12, 0, 0.12].forEach(function(x){ hb.push(_bakePart(new THREE.ConeGeometry(0.03, 0.16, 4), x, 0.44, 0.16, 1, 1, 1, 0.5)); });
  g.hdBone = _mergeParts(hb);
  g.hdVein = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.1, 0.05, 0.05), V3(-0.14, 0.22, 0.14), V3(-0.08, 0.36, 0.1)]), 6, 0.025, 4, false);
  g.shSkin = _bakePart(new THREE.SphereGeometry(0.30, 7, 5), 0, 0, 0, 1.15, 0.95, 1.1);
  g.shDark = _bakePart(new THREE.SphereGeometry(0.20, 6, 4), -0.1, 0.12, -0.05);
  g.shMuscle = _bakePart(new THREE.SphereGeometry(0.15, 6, 4), 0.08, -0.05, 0.1);
  var shB = [];
  [[-0.18, 0.22, 0, 0.34], [0, 0.3, -0.08, 0.42], [0.16, 0.2, 0.05, 0.3], [-0.05, 0.26, 0.16, 0.26], [0.1, 0.28, -0.18, 0.28]].forEach(function(s){
    shB.push(_bakePart(new THREE.ConeGeometry(0.06, s[3], 4), s[0], s[1], s[2], 1, 1, 1, s[2] * 1.2, 0, s[0] * -1.2));
  });
  g.shBone = _mergeParts(shB);
  g.shVein = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.2, 0, 0.18), V3(0, 0.14, 0.24), V3(0.18, 0.02, 0.16)]), 6, 0.03, 4, false);
  g.crack = _bakePart(new THREE.PlaneGeometry(3.0, 3.0), 0, 0.03, 0, 1, 1, 1, -Math.PI / 2);
  _brutGeos = g;
  return { m: _brutMats, g: _brutGeos };
}
function makeBrutalMesh(){
  var a = getBrutalAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); grp.add(inner); grp.userData.inner = inner;
  var veinMat = new THREE.MeshStandardMaterial({ color: 0x69b81e, roughness: .3, emissive: 0x46b814, emissiveIntensity: .9 });
  var HIP = 1.25;
  function leg(side, idx){
    var lg = new THREE.Group(); lg.position.set(0.26 * side, HIP, 0); inner.add(lg);
    lg.add(new THREE.Mesh(g.legSkin[idx], m.skin));
    lg.add(new THREE.Mesh(g.legDark[idx], m.dark));
    lg.add(new THREE.Mesh(g.legClaw[idx], m.claw));
    return lg;
  }
  var legL = leg(-1, 0), legR = leg(1, 1);
  var upper = new THREE.Group(); upper.position.y = HIP; inner.add(upper);
  upper.add(new THREE.Mesh(g.upDark, m.dark));
  var brChest = new THREE.Mesh(g.upSkin, m.skin); brChest.castShadow = true; upper.add(brChest);
  upper.add(new THREE.Mesh(g.upMuscle, m.muscle));
  upper.add(new THREE.Mesh(g.upBone, m.bone));
  var veinGroup = new THREE.Group(); upper.add(veinGroup);
  veinGroup.add(new THREE.Mesh(g.upVein, veinMat));
  var headG = new THREE.Group(); headG.position.set(0, 1.03, 0.02); upper.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdMuscle, m.muscle));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  headG.add(new THREE.Mesh(g.hdVein, veinMat));
  var shG = new THREE.Group(); shG.position.set(-0.58, 0.77, 0); upper.add(shG);
  shG.add(new THREE.Mesh(g.shSkin, m.skin));
  shG.add(new THREE.Mesh(g.shDark, m.dark));
  shG.add(new THREE.Mesh(g.shMuscle, m.muscle));
  shG.add(new THREE.Mesh(g.shBone, m.bone));
  shG.add(new THREE.Mesh(g.shVein, veinMat));
  function arm(side, idx){
    var ag = new THREE.Group(); ag.position.set(0.54 * side, 0.73, 0); upper.add(ag);
    ag.add(new THREE.Mesh(g.armSkin[idx], m.skin));
    ag.add(new THREE.Mesh(g.armDark[idx], m.dark));
    ag.add(new THREE.Mesh(g.armBone[idx], m.bone));
    ag.add(new THREE.Mesh(g.armClaw[idx], m.claw));
    ag.add(new THREE.Mesh(g.armVein[idx], veinMat));
    return ag;
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  var crackMat = new THREE.MeshBasicMaterial({ map: makeCrackTexture(), transparent: true, opacity: .35, depthWrite: false });
  var crack = new THREE.Mesh(g.crack, crackMat); crack.renderOrder = 2; grp.add(crack);
  grp.userData.parts = { armL: armL, armR: armR, legL: legL, legR: legR, head: headG, torso: upper };
  grp.userData.upper = upper; grp.userData.hipY = HIP;
  grp.userData.veinMat = veinMat; grp.userData.veinGroup = veinGroup; grp.userData.crackMat = crackMat;
  return grp;
}
/* ============================================================
   STRIDER — merged static per-bone geometry + shared base materials
   ============================================================ */
var striderSkinTex = null;
function getStriderSkinTexture(){
  if (striderSkinTex) return striderSkinTex;
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.fillStyle = '#e9e9e2'; g.fillRect(0, 0, 256, 256);
  var i, x, y, r, gr, tone;
  for (i = 0; i < 420; i++){ /* pale mottling */
    x = Math.random()*256; y = Math.random()*256; r = 3 + Math.random()*20;
    tone = 165 + Math.floor(Math.random()*70);
    gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(' + tone + ',' + tone + ',' + (tone-8) + ',0.35)');
    gr.addColorStop(1, 'rgba(' + tone + ',' + tone + ',' + (tone-8) + ',0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (i = 0; i < 70; i++){ /* dark bruised patches */
    x = Math.random()*256; y = Math.random()*256; r = 4 + Math.random()*16;
    gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(88,74,64,0.4)'); gr.addColorStop(1, 'rgba(88,74,64,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(70,58,50,0.55)'; g.lineWidth = 1; /* cracks */
  for (i = 0; i < 46; i++){
    x = Math.random()*256; y = Math.random()*256;
    g.beginPath(); g.moveTo(x, y);
    var seg = 2 + Math.floor(Math.random()*3);
    for (var s2 = 0; s2 < seg; s2++){ x += (Math.random()-0.5)*22; y += (Math.random()-0.5)*22; g.lineTo(x, y); }
    g.stroke();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  if ('colorSpace' in t && THREE.SRGBColorSpace !== undefined) t.colorSpace = THREE.SRGBColorSpace;
  striderSkinTex = t;
  return t;
}
var _stridMats = null, _stridGeos = null;
function getStriderAssets(){
  if (_stridMats && _stridGeos) return { m: _stridMats, g: _stridGeos };
  var tex = getStriderSkinTexture();
  _stridMats = {
    skin: new THREE.MeshStandardMaterial({ color: 0x86917c, roughness: .62, map: tex }),
    dark: new THREE.MeshStandardMaterial({ color: 0x59634e, roughness: .8, map: tex }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9d2bd, roughness: .55 }),
    muscle: new THREE.MeshStandardMaterial({ color: 0x74302a, roughness: .5 }),
    vein: new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: .4, emissive: 0x39e75f, emissiveIntensity: 1.35 }),
    claw: new THREE.MeshStandardMaterial({ color: 0xe8e2cf, roughness: .4 }),
    eye: new THREE.MeshBasicMaterial({ color: 0x39e75f })
  };
  var g = { shSkin: [], shBone: [], elSkin: [], elBone: [], elMuscle: [], elVein: [], wrClaw: [], hipVein: [], kneeVein: [] };
  g.pelvis = _bakePart(new THREE.SphereGeometry(0.155, 7, 5), 0, 0, 0, 1.15, 0.8, 0.92);
  g.tBelly = _bakePart(new THREE.CapsuleGeometry(0.115, 0.16, 2, 5), 0, 0.08, 0);
  g.tChest = _bakePart(new THREE.CapsuleGeometry(0.15, 0.3, 2, 6), 0, 0.32, 0, 1.14, 1, 0.84);
  var tB = [];
  for (var ri2 = 0; ri2 < 4; ri2++){
    var rg = new THREE.TorusGeometry(0.16 - ri2 * 0.012, 0.013, 4, 8, Math.PI * 1.25);
    rg.scale(1, 1, 0.72);
    rg.rotateZ(Math.PI * 0.5 + 0.35); rg.rotateY(Math.PI * 0.88); rg.rotateX(0.25);
    rg.translate(0, 0.44 - ri2 * 0.075, 0.012);
    tB.push(rg);
  }
  for (var spi = 0; spi < 4; spi++) tB.push(_bakePart(new THREE.ConeGeometry(0.02, 0.09, 4), 0, 0.16 + spi * 0.11, -0.14, 1, 1, 1, -0.7));
  g.tBone = _mergeParts(tB);
  g.tMuscle = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.055, 5, 4), 0.085, 0.27, 0.1, 1.1, 1.3, 0.45),
    _bakePart(new THREE.SphereGeometry(0.04, 5, 4), -0.07, 0.13, 0.098, 1.2, 0.9, 0.4),
    _bakePart(new THREE.BoxGeometry(0.028, 0.085, 0.01), -0.115, 0.21, 0.1, 1, 1, 1, 0.2, 0, -0.15),
    _bakePart(new THREE.BoxGeometry(0.028, 0.085, 0.01),  0.115, 0.21, 0.1, 1, 1, 1, 0.2, 0,  0.15)
  ]);
  g.tVein = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.008, 0.13, 2, 4), -0.055, 0.38, 0.122, 1, 1, 1, 0.15, 0, 0.5),
    _bakePart(new THREE.CapsuleGeometry(0.008, 0.15, 2, 4),  0.06,  0.34, 0.125, 1, 1, 1, -0.1, 0, -0.45),
    _bakePart(new THREE.CapsuleGeometry(0.007, 0.1,  2, 4),  0.005, 0.29, 0.126, 1, 1, 1, 0.05, 0, 0.12),
    _bakePart(new THREE.CapsuleGeometry(0.007, 0.1,  2, 4), -0.03,  0.1,  0.11,  1, 1, 1, 0.1,  0, -0.3)
  ]);
  g.sacGeo = new THREE.SphereGeometry(1, 6, 4);
  g.neckSkin = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.054, 0.1, 2, 5), 0, 0.03, 0),
    new THREE.SphereGeometry(0.062, 5, 4)
  ]);
  g.neckVein = _mergeParts([
    _bakePart(new THREE.CapsuleGeometry(0.006, 0.07, 2, 4),  0.042, 0.03, 0.038, 1, 1, 1, 0.2, 0, 0.3),
    _bakePart(new THREE.CapsuleGeometry(0.006, 0.07, 2, 4), -0.042, 0.03, 0.038, 1, 1, 1, 0.2, 0, -0.3)
  ]);
  g.hdSkin = _bakePart(new THREE.SphereGeometry(0.115, 8, 6), 0, 0, 0, 0.92, 1.08, 0.98);
  g.hdDark = _mergeParts([
    _bakePart(new THREE.BoxGeometry(0.132, 0.071, 0.121), 0, -0.071, 0.025),
    _bakePart(new THREE.BoxGeometry(0.058, 0.015, 0.023), -0.041, 0.048, 0.092, 1, 1, 1, 0, 0, 0.35),
    _bakePart(new THREE.BoxGeometry(0.058, 0.015, 0.023),  0.041, 0.048, 0.092, 1, 1, 1, 0, 0, -0.35)
  ]);
  g.hdEyes = _mergeParts([
    _bakePart(new THREE.SphereGeometry(0.02, 5, 4), -0.041, 0.014, 0.094),
    _bakePart(new THREE.SphereGeometry(0.02, 5, 4),  0.041, 0.014, 0.094)
  ]);
  var hB = [
    _bakePart(new THREE.ConeGeometry(0.016, 0.07, 4), -0.065, 0.085, -0.02, 1, 1, 1, 0, 0, 0.55),
    _bakePart(new THREE.ConeGeometry(0.016, 0.07, 4),  0.065, 0.085, -0.02, 1, 1, 1, 0, 0, -0.55)
  ];
  for (var ti = 0; ti < 4; ti++) hB.push(_bakePart(new THREE.BoxGeometry(0.02, 0.045, 0.012), -0.045 + ti * 0.03, -0.048, 0.083));
  g.hdBone = _mergeParts(hB);
  g.wrDark = _mergeParts([
    new THREE.SphereGeometry(0.052, 5, 4),
    _bakePart(new THREE.SphereGeometry(0.05, 5, 4), 0, -0.025, 0, 0.9, 1.15, 0.95)
  ]);
  var wc = [];
  for (var ci = 0; ci < 3; ci++) wc.push(_bakePart(new THREE.ConeGeometry(0.016, 0.11, 4), (ci - 1) * 0.032, -0.048, 0.03, 1, 1, 1, Math.PI * 0.62));
  g.wrClaw = _mergeParts(wc);
  g.hipDark = new THREE.SphereGeometry(0.083, 6, 4);
  g.hipSkin = _bakePart(new THREE.CapsuleGeometry(0.064, 0.383, 2, 5), 0, -0.23, 0);
  g.hipMuscle = _bakePart(new THREE.SphereGeometry(0.05, 5, 4), 0.01, -0.2, 0.062, 1, 1.5, 0.45);
  g.hipVein = _bakePart(new THREE.CapsuleGeometry(0.007, 0.2, 2, 4), -0.025, -0.22, 0.068, 1, 1, 1, 0, 0, 0.1);
  g.kneeSkin = _mergeParts([
    new THREE.SphereGeometry(0.07, 5, 4),
    _bakePart(new THREE.SphereGeometry(0.0635, 5, 4), 0, -0.129, -0.035, 0.85, 1.7, 0.85)
  ]);
  g.kneeDark = _bakePart(new THREE.CapsuleGeometry(0.047, 0.404, 2, 5), 0, -0.23, 0);
  g.kneeBone = _bakePart(new THREE.ConeGeometry(0.017, 0.075, 4), 0, 0, 0.05, 1, 1, 1, Math.PI / 2);
  g.kneeVein = _bakePart(new THREE.CapsuleGeometry(0.006, 0.18, 2, 4), 0.015, -0.2, 0.052, 1, 1, 1, 0, 0, -0.08);
  g.ankDark = _mergeParts([
    new THREE.SphereGeometry(0.045, 5, 4),
    _bakePart(new THREE.BoxGeometry(0.09, 0.05, 0.23), 0, -0.025, 0.046)
  ]);
  g.ankBone = _bakePart(new THREE.ConeGeometry(0.014, 0.065, 4), 0, -0.005, -0.045, 1, 1, 1, -Math.PI / 2);
  var ac = [];
  for (var cj = 0; cj < 3; cj++) ac.push(_bakePart(new THREE.ConeGeometry(0.0136, 0.094, 4), (cj - 1) * 0.032, -0.012, 0.156, 1, 1, 1, Math.PI * 0.62));
  g.ankClaw = _mergeParts(ac);
  [-1, 1].forEach(function(side, idx){
    g.shSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.068, 5, 4),
      _bakePart(new THREE.CapsuleGeometry(0.047, 0.264, 2, 5), 0, -0.16, 0)
    ]);
    g.shBone[idx] = _bakePart(new THREE.ConeGeometry(0.02, 0.09, 4), side * 0.02, 0.045, -0.01, 1, 1, 1, 0, 0, -side * 0.45);
    g.elSkin[idx] = _mergeParts([
      new THREE.SphereGeometry(0.058, 5, 4),
      _bakePart(new THREE.CapsuleGeometry(0.04, 0.252, 2, 5), 0, -0.15, 0)
    ]);
    g.elBone[idx] = _bakePart(new THREE.ConeGeometry(0.016, 0.075, 4), 0, 0, -0.048, 1, 1, 1, -Math.PI / 2);
    g.elMuscle[idx] = _bakePart(new THREE.SphereGeometry(0.038, 5, 4), 0, -0.1, 0.032, 0.9, 1.5, 0.5);
    g.elVein[idx] = _bakePart(new THREE.CapsuleGeometry(0.006, 0.16, 2, 4), side * 0.008, -0.15, 0.042, 1, 1, 1, 0, 0, side * 0.15);
  });
  _stridGeos = g;
  return { m: _stridMats, g: _stridGeos };
}
function makeStriderMesh(){
  var a = getStriderAssets(), m = a.m, g = a.g;
  var grp = new THREE.Group();
  var inner = new THREE.Group(); inner.scale.set(1.00, 1.00, 1.00) /* Aaron 2026-12-23: Runner human height */; grp.add(inner); grp.userData.inner = inner;
  var sacMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: .35, emissive: 0x39e75f, emissiveIntensity: 1.5 });
  var sacs = [];
  function sacBall(r, x, y, z, parent){
    var s = new THREE.Mesh(g.sacGeo, sacMat);
    s.position.set(x, y, z); s.scale.set(r, r, r);
    s.userData.baseScale = s.scale.clone(); parent.add(s); sacs.push(s); return s;
  }
  var HIPY = 0.99;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);
  hips.add(new THREE.Mesh(g.pelvis, m.dark));
  var torso = new THREE.Group(); torso.position.y = 0.05; hips.add(torso);
  torso.add(new THREE.Mesh(g.tBelly, m.dark));
  var chest = new THREE.Mesh(g.tChest, m.skin); chest.castShadow = true; torso.add(chest);
  torso.add(new THREE.Mesh(g.tBone, m.bone));
  torso.add(new THREE.Mesh(g.tMuscle, m.muscle));
  torso.add(new THREE.Mesh(g.tVein, m.vein));
  sacBall(0.05, -0.085, 0.47, -0.13, torso);
  sacBall(0.05, 0.085, 0.47, -0.13, torso);
  sacBall(0.05, 0, 0.35, -0.13, torso);
  sacBall(0.04, 0, 0.16, -0.112, torso);
  sacBall(0.033, -0.07, 0.23, -0.105, torso);
  sacBall(0.033, 0.07, 0.23, -0.105, torso);
  var neck = new THREE.Group(); neck.position.y = 0.55; torso.add(neck);
  neck.add(new THREE.Mesh(g.neckSkin, m.skin));
  neck.add(new THREE.Mesh(g.neckVein, m.vein));
  var headG = new THREE.Group(); headG.position.y = 0.15; neck.add(headG);
  headG.add(new THREE.Mesh(g.hdSkin, m.skin));
  headG.add(new THREE.Mesh(g.hdDark, m.dark));
  headG.add(new THREE.Mesh(g.hdEyes, m.eye));
  headG.add(new THREE.Mesh(g.hdBone, m.bone));
  function arm(side, idx){
    var sh = new THREE.Group(); sh.position.set(0.2 * side, 0.47, 0); torso.add(sh);
    sh.add(new THREE.Mesh(g.shSkin[idx], m.skin));
    sh.add(new THREE.Mesh(g.shBone[idx], m.bone));
    sh.rotation.z = side * 0.12;
    var el = new THREE.Group(); el.position.y = -0.32; sh.add(el);
    el.add(new THREE.Mesh(g.elSkin[idx], m.skin));
    el.add(new THREE.Mesh(g.elBone[idx], m.bone));
    el.add(new THREE.Mesh(g.elMuscle[idx], m.muscle));
    el.add(new THREE.Mesh(g.elVein[idx], m.vein));
    var wrist = new THREE.Group(); wrist.position.y = -0.3; el.add(wrist);
    wrist.add(new THREE.Mesh(g.wrDark, m.dark));
    wrist.add(new THREE.Mesh(g.wrClaw, m.claw));
    return { sh: sh, el: el, wrist: wrist };
  }
  var armL = arm(-1, 0), armR = arm(1, 1);
  function leg(side){
    var hip = new THREE.Group(); hip.position.set(0.1 * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(g.hipDark, m.dark));
    hip.add(new THREE.Mesh(g.hipSkin, m.skin));
    hip.add(new THREE.Mesh(g.hipMuscle, m.muscle));
    hip.add(new THREE.Mesh(g.hipVein, m.vein));
    var knee = new THREE.Group(); knee.position.y = -0.46; hip.add(knee);
    knee.add(new THREE.Mesh(g.kneeSkin, m.skin));
    knee.add(new THREE.Mesh(g.kneeDark, m.dark));
    knee.add(new THREE.Mesh(g.kneeBone, m.bone));
    knee.add(new THREE.Mesh(g.kneeVein, m.vein));
    sacBall(0.036, 0, -0.18, -0.06, knee);
    var ankle = new THREE.Group(); ankle.position.y = -0.46; knee.add(ankle);
    ankle.add(new THREE.Mesh(g.ankDark, m.dark));
    ankle.add(new THREE.Mesh(g.ankBone, m.bone));
    ankle.add(new THREE.Mesh(g.ankClaw, m.claw));
    return { hip: hip, knee: knee, ankle: ankle };
  }
  var legL = leg(-1), legR = leg(1);
  torso.rotation.x = 0.08;
  grp.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  grp.userData.upper = torso; grp.userData.hipsG = hips; grp.userData.hipY = HIPY;
  grp.userData.baseTorsoX = 0.08;
  grp.userData.sub = { elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck };
  grp.userData.sacs = sacs; grp.userData.sacMat = sacMat; grp.userData.veinMat = m.vein;
  return grp;
}
/* ============================================================
   THE MUTATOR — 3D Character Builder (1.80m hooded figure,
   lofted anatomy, tattered patched coat, evenly webbed pulsing
   neon-green/blue veins, glowing green eyes, forward palm plasma)
   ============================================================ */
function mulberry32(seed){
  var a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function createLoftedGeometry(rings, radialSegments, capTop, capBottom, seed){
  if (radialSegments === undefined) radialSegments = 8;
  if (capTop === undefined) capTop = true;
  if (capBottom === undefined) capBottom = true;
  if (seed === undefined) seed = 17;
  var rng = mulberry32(seed);
  var ringCount = rings.length;
  var minY = Infinity, maxY = -Infinity, ri;
  for (ri = 0; ri < ringCount; ri++){
    if (rings[ri].y < minY) minY = rings[ri].y;
    if (rings[ri].y > maxY) maxY = rings[ri].y;
  }
  var ySpan = (maxY - minY) || 1;
  var stride = radialSegments + 1;
  var positions = [], uvs = [], indices = [];
  for (ri = 0; ri < ringCount; ri++){
    var ring = rings[ri];
    var ox = ring.ox || 0, oz = ring.oz || 0, jit = ring.jitter || 0;
    var jVals = [];
    for (var s = 0; s < radialSegments; s++) jVals.push((rng() - 0.5) * 2 * jit);
    var v = (ring.y - minY) / ySpan;
    for (var c = 0; c <= radialSegments; c++){
      var u = c / radialSegments;
      var theta = u * Math.PI * 2;
      var jf = 1 + jVals[c % radialSegments];
      var x = ox - Math.sin(theta) * ring.rx * jf;
      var z = oz - Math.cos(theta) * ring.rz * jf;
      positions.push(x, ring.y, z);
      uvs.push(u, v);
    }
  }
  for (ri = 0; ri < ringCount - 1; ri++){
    for (var c2 = 0; c2 < radialSegments; c2++){
      var a = ri * stride + c2;
      var b = (ri + 1) * stride + c2;
      var cIdx = (ri + 1) * stride + (c2 + 1);
      var d = ri * stride + (c2 + 1);
      indices.push(a, b, cIdx, a, cIdx, d);
    }
  }
  if (capTop && ringCount > 0){
    var topR = rings[0];
    var topCenterIdx = positions.length / 3;
    positions.push(topR.ox || 0, topR.y, topR.oz || 0);
    uvs.push(0.5, 1);
    for (var ct = 0; ct < radialSegments; ct++){
      indices.push(topCenterIdx, ct, ct + 1);
    }
  }
  if (capBottom && ringCount > 0){
    var botR = rings[ringCount - 1];
    var botStart = (ringCount - 1) * stride;
    var botCenterIdx = positions.length / 3;
    positions.push(botR.ox || 0, botR.y, botR.oz || 0);
    uvs.push(0.5, 0);
    for (var cb = 0; cb < radialSegments; cb++){
      indices.push(botCenterIdx, botStart + cb + 1, botStart + cb);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTatteredCoatSkirtGeometry(){
  var rng = mulberry32(409);
  var radialSegments = 16;
  var rings = [
    { y: 0.06,  rx: 0.165, rz: 0.175, fold: 0.004, tatter: 0 },
    { y: -0.04, rx: 0.195, rz: 0.205, fold: 0.008, tatter: 0 },
    { y: -0.18, rx: 0.225, rz: 0.235, fold: 0.014, tatter: 0 },
    { y: -0.34, rx: 0.255, rz: 0.265, fold: 0.020, tatter: 0.015 },
    { y: -0.50, rx: 0.285, rz: 0.295, fold: 0.026, tatter: 0.085 }
  ];
  var positions = [], uvs = [], indices = [];
  var minY = -0.56, maxY = 0.06, ySpan = maxY - minY;
  var arcHalf = Math.PI * 0.80;
  var stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var wave = Math.sin(ci * 2.35 + ri * 0.6) * r.fold;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.35) * r.tatter * (0.65 + rng() * 0.7)) : 0;
      var x = Math.sin(theta) * (r.rx + wave);
      var z = -Math.cos(theta) * (r.rz + wave);
      var y = r.y + jag;
      positions.push(x, y, z);
      uvs.push(u, Math.max(0, Math.min(1, (y - minY) / ySpan)));
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2;
      var b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1;
      var d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createCoatLiningGeometry(){
  var radialSegments = 14;
  var rings = [
    { y: 0.05,  rx: 0.155, rz: 0.165 },
    { y: -0.14, rx: 0.202, rz: 0.212 },
    { y: -0.34, rx: 0.236, rz: 0.246 },
    { y: -0.45, rx: 0.258, rz: 0.268 }
  ];
  var positions = [], uvs = [], indices = [];
  var arcHalf = Math.PI * 0.78, stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var jag = (ri === rings.length - 1) ? ((ci % 2 === 0 ? -0.04 : 0.01)) : 0;
      positions.push(Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTatteredSleeveGeometry(){
  var rng = mulberry32(733);
  var radialSegments = 10;
  var rings = [
    { y: 0.04,  rx: 0.072, rz: 0.072, tatter: 0 },
    { y: -0.08, rx: 0.076, rz: 0.076, tatter: 0 },
    { y: -0.20, rx: 0.084, rz: 0.084, tatter: 0.015 },
    { y: -0.27, rx: 0.095, rz: 0.095, tatter: 0.048 }
  ];
  var positions = [], uvs = [], indices = [];
  var stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = u * Math.PI * 2;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.3) * r.tatter * (0.6 + rng() * 0.7)) : 0;
      positions.push(-Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, b, c, a, c, d);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function createTornShoulderGeometry(){
  var rng = mulberry32(911);
  var radialSegments = 14;
  var rings = [
    { y: 0.59, rx: 0.115, rz: 0.115, tatter: 0 },
    { y: 0.53, rx: 0.215, rz: 0.195, tatter: 0 },
    { y: 0.45, rx: 0.245, rz: 0.215, tatter: 0.015 },
    { y: 0.37, rx: 0.235, rz: 0.210, tatter: 0.065 }
  ];
  var positions = [], uvs = [], indices = [];
  var arcHalf = Math.PI * 0.86, stride = radialSegments + 1;
  for (var ri = 0; ri < rings.length; ri++){
    var r = rings[ri];
    var v = 1 - ri / (rings.length - 1);
    for (var ci = 0; ci <= radialSegments; ci++){
      var u = ci / radialSegments;
      var theta = (u - 0.5) * 2 * arcHalf;
      var jag = r.tatter > 0 ? ((ci % 2 === 0 ? -1 : 0.25) * r.tatter * (0.65 + rng() * 0.65)) : 0;
      positions.push(Math.sin(theta) * r.rx, r.y + jag, -Math.cos(theta) * r.rz);
      uvs.push(u, v);
    }
  }
  for (var ri2 = 0; ri2 < rings.length - 1; ri2++){
    for (var ci2 = 0; ci2 < radialSegments; ci2++){
      var a = ri2 * stride + ci2, b = (ri2 + 1) * stride + ci2;
      var c = (ri2 + 1) * stride + ci2 + 1, d = ri2 * stride + ci2 + 1;
      indices.push(a, d, c, a, c, b);
    }
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function drawVeinBranch(opts){
  var ctx = opts.ctx;
  var x = opts.x, y = opts.y, angle = opts.angle;
  var length = opts.length, width = opts.width;
  var color = opts.color;
  var glowColor = opts.glowColor || '#1f7a39';
  var glow = opts.glow !== undefined ? opts.glow : 0.18;
  var alpha = opts.alpha !== undefined ? opts.alpha : 0.9;
  var spread = opts.spread !== undefined ? opts.spread : 0.48;
  var stepLen = opts.stepLen !== undefined ? opts.stepLen : 10;
  var branchProb = opts.branchProb !== undefined ? opts.branchProb : 0.34;
  var rng = opts.rng;
  var wrapW = opts.wrapWidth || ctx.canvas.width;
  var steps = Math.max(2, Math.floor(length / stepLen));
  var curX = x, curY = y, curAng = angle;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (var i = 0; i < steps; i++){
    var t = i / steps;
    var w = Math.max(0.65, width * (1 - t * 0.55));
    curAng += (rng() - 0.5) * spread;
    var nx = curX + Math.cos(curAng) * stepLen;
    var ny = curY + Math.sin(curAng) * stepLen;
    var offsets = [0];
    if (curX < 28 || nx < 28) offsets.push(wrapW);
    if (curX > wrapW - 28 || nx > wrapW - 28) offsets.push(-wrapW);
    for (var oi = 0; oi < offsets.length; oi++){
      var ox = offsets[oi];
      if (glow > 0){
        ctx.save();
        ctx.globalAlpha = alpha * glow;
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = w * 2.5;
        ctx.beginPath(); ctx.moveTo(curX + ox, curY); ctx.lineTo(nx + ox, ny); ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(curX + ox, curY); ctx.lineTo(nx + ox, ny); ctx.stroke();
      ctx.restore();
    }
    if (i > 0 && i < steps - 1 && width > 0.85 && rng() < branchProb){
      var dirSign = rng() < 0.5 ? 1 : -1;
      drawVeinBranch({
        ctx: ctx, x: nx, y: ny, angle: curAng + dirSign * (0.35 + rng() * 0.48),
        length: length * 0.58, width: w * 0.68,
        color: color, glowColor: glowColor, glow: glow, alpha: alpha * 0.9,
        spread: spread, stepLen: stepLen, branchProb: branchProb * 0.72,
        rng: rng, wrapWidth: wrapW
      });
    }
    curX = nx; curY = ny;
    if (curX < 0) curX += wrapW;
    if (curX >= wrapW) curX -= wrapW;
  }
}

function createMutatorTextures(maxAnisotropy){
  var aniso = Math.max(1, Math.min(8, maxAnisotropy || 1));
  var SIZE = 256;
  var allTextures = [];
  function prepTex(canvas, repeatWrap){
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeatWrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = aniso;
    if ('colorSpace' in tex && THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    allTextures.push(tex);
    return tex;
  }
  function makeSkinPair(seed, primaryCol, primaryGlow, secondaryCol, secondaryGlow, secondaryChance, tipBlue){
    var rng = mulberry32(seed);
    var colCan = document.createElement('canvas'); colCan.width = colCan.height = SIZE;
    var cCtx = colCan.getContext('2d');
    var emCan = document.createElement('canvas'); emCan.width = emCan.height = SIZE;
    var eCtx = emCan.getContext('2d');

    cCtx.fillStyle = '#28362a';
    cCtx.fillRect(0, 0, SIZE, SIZE);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, SIZE, SIZE);

    // Organic dark grey-green skin mottling (wrapped horizontally)
    for (var mi = 0; mi < 110; mi++){
      var mx = rng() * SIZE, my = rng() * SIZE, mr = 6 + rng() * 18;
      var dark = rng() < 0.55;
      var grad = cCtx.createRadialGradient(mx, my, 0, mx, my, mr);
      grad.addColorStop(0, dark ? 'rgba(22,32,24,0.34)' : 'rgba(62,84,64,0.24)');
      grad.addColorStop(1, 'rgba(32,46,35,0)');
      cCtx.fillStyle = grad;
      cCtx.beginPath(); cCtx.arc(mx, my, mr, 0, Math.PI * 2); cCtx.fill();
      if (mx < mr){
        cCtx.beginPath(); cCtx.arc(mx + SIZE, my, mr, 0, Math.PI * 2); cCtx.fill();
      } else if (mx > SIZE - mr){
        cCtx.beginPath(); cCtx.arc(mx - SIZE, my, mr, 0, Math.PI * 2); cCtx.fill();
      }
    }

    // Evenly spaced grid of thin branching veins covering front, back, sides, top, bottom
    var cols = 5, rows = 5;
    var cw = SIZE / cols, ch = SIZE / rows;
    for (var gy = 0; gy < rows; gy++){
      for (var gx = 0; gx < cols; gx++){
        var ox = (gx + 0.18 + rng() * 0.64) * cw;
        var oy = (gy + 0.18 + rng() * 0.64) * ch;
        var rays = 2 + (rng() < 0.35 ? 1 : 0);
        for (var ri = 0; ri < rays; ri++){
          var useSec = rng() < secondaryChance;
          var vCol = useSec ? secondaryCol : primaryCol;
          var gCol = useSec ? secondaryGlow : primaryGlow;
          var ang = (ri / rays) * Math.PI * 2 + (rng() - 0.5) * 1.1;
          var len = 34 + rng() * 24;
          var w = 1.45 + rng() * 0.7;
          drawVeinBranch({
            ctx: cCtx, x: ox, y: oy, angle: ang, length: len, width: w,
            color: vCol, glowColor: gCol, glow: 0.18, alpha: 0.72,
            spread: 0.48, stepLen: 10, branchProb: 0.34, rng: rng, wrapWidth: SIZE
          });
          drawVeinBranch({
            ctx: eCtx, x: ox, y: oy, angle: ang, length: len, width: w * 0.95,
            color: vCol, glowColor: gCol, glow: 0.24, alpha: 0.92,
            spread: 0.48, stepLen: 10, branchProb: 0.34, rng: rng, wrapWidth: SIZE
          });
        }
      }
    }

    if (tipBlue){
      var tGradC = cCtx.createLinearGradient(0, SIZE * 0.65, 0, SIZE);
      tGradC.addColorStop(0, 'rgba(0,180,255,0)');
      tGradC.addColorStop(1, 'rgba(18,210,255,0.68)');
      cCtx.fillStyle = tGradC;
      cCtx.fillRect(0, SIZE * 0.65, SIZE, SIZE * 0.35);

      var tGradE = eCtx.createLinearGradient(0, SIZE * 0.68, 0, SIZE);
      tGradE.addColorStop(0, 'rgba(0,210,255,0)');
      tGradE.addColorStop(1, 'rgba(0,220,255,0.85)');
      eCtx.fillStyle = tGradE;
      eCtx.fillRect(0, SIZE * 0.68, SIZE, SIZE * 0.32);
    }

    return {
      map: prepTex(colCan, true),
      emissive: prepTex(emCan, true)
    };
  }

  var torsoPair = makeSkinPair(101, '#2aff66', '#1f7a39', '#14d8ff', '#0b5c7a', 0.22, false);
  var armPair   = makeSkinPair(202, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.30, false);
  var handPair  = makeSkinPair(303, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.32, true);
  var legPair   = makeSkinPair(404, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.30, false);
  var footPair  = makeSkinPair(505, '#14d8ff', '#0e5d7a', '#2aff66', '#1f7a39', 0.32, true);

  // Coat map
  var coatCan = document.createElement('canvas'); coatCan.width = coatCan.height = SIZE;
  var cg = coatCan.getContext('2d');
  var cRng = mulberry32(606);
  cg.fillStyle = '#25272e'; cg.fillRect(0, 0, SIZE, SIZE);
  for (var wi = 0; wi < 120; wi++){
    cg.fillStyle = cRng() < 0.5 ? 'rgba(18,20,24,0.35)' : 'rgba(64,68,78,0.22)';
    cg.fillRect(cRng() * SIZE, cRng() * SIZE, 8 + cRng() * 28, 2 + cRng() * 6);
  }
  cg.strokeStyle = 'rgba(72,76,86,0.25)'; cg.lineWidth = 1;
  for (var li = 0; li < SIZE; li += 8){
    cg.beginPath(); cg.moveTo(0, li); cg.lineTo(SIZE, li); cg.stroke();
  }
  var fGrad = cg.createLinearGradient(0, SIZE * 0.72, 0, SIZE);
  fGrad.addColorStop(0, 'rgba(14,15,18,0)');
  fGrad.addColorStop(1, 'rgba(12,13,16,0.68)');
  cg.fillStyle = fGrad; cg.fillRect(0, SIZE * 0.72, SIZE, SIZE * 0.28);
  var coatMap = prepTex(coatCan, true);

  // Patch map
  var patCan = document.createElement('canvas'); patCan.width = patCan.height = 128;
  var pg = patCan.getContext('2d');
  pg.fillStyle = '#363a44'; pg.fillRect(0, 0, 128, 128);
  pg.strokeStyle = '#6f7785'; pg.lineWidth = 3; pg.setLineDash([7, 5]);
  pg.strokeRect(8, 8, 112, 112);
  var patchMap = prepTex(patCan, false);

  // Contact shadow map
  var shCan = document.createElement('canvas'); shCan.width = shCan.height = 128;
  var sg = shCan.getContext('2d');
  var sGrad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.55)');
  sGrad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = sGrad; sg.fillRect(0, 0, 128, 128);
  var contactShadowMap = prepTex(shCan, false);

  // Plasma glow map
  var plCan = document.createElement('canvas'); plCan.width = plCan.height = 128;
  var plg = plCan.getContext('2d');
  var pGrad = plg.createRadialGradient(64, 64, 2, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255,255,255,1)');
  pGrad.addColorStop(0.24, 'rgba(110,255,235,0.92)');
  pGrad.addColorStop(0.55, 'rgba(42,255,102,0.45)');
  pGrad.addColorStop(1, 'rgba(0,217,255,0)');
  plg.fillStyle = pGrad; plg.fillRect(0, 0, 128, 128);
  var plasmaGlowMap = prepTex(plCan, false);

  return {
    torsoMap: torsoPair.map, torsoEmissive: torsoPair.emissive,
    armMap: armPair.map, armEmissive: armPair.emissive,
    handMap: handPair.map, handEmissive: handPair.emissive,
    legMap: legPair.map, legEmissive: legPair.emissive,
    footMap: footPair.map, footEmissive: footPair.emissive,
    coatMap: coatMap, patchMap: patchMap,
    contactShadowMap: contactShadowMap, plasmaGlowMap: plasmaGlowMap,
    dispose: function(){
      for (var i = 0; i < allTextures.length; i++) allTextures[i].dispose();
    }
  };
}
var _mutatorTextures = null;
function getMutatorTextures(){
  if (_mutatorTextures) return _mutatorTextures;
  var maxAniso = (renderer && renderer.capabilities) ? renderer.capabilities.getMaxAnisotropy() : 1;
  _mutatorTextures = createMutatorTextures(maxAniso);
  return _mutatorTextures;
}

function createPlasmaEmitter(glowMap){
  var TENDRIL_COUNT = 6, TENDRIL_SEGMENTS = 10, ARC_COUNT = 6, ARC_SEGMENTS = 5, PARTICLE_COUNT = 36;
  var group = new THREE.Group();
  group.visible = false;
  var disposablesGeo = [], disposablesMat = [];

  var coreMat = new THREE.SpriteMaterial({
    map: glowMap, color: 0x00d9ff, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  disposablesMat.push(coreMat);
  var coreSprite = new THREE.Sprite(coreMat);
  coreSprite.scale.set(0.11, 0.11, 1);
  group.add(coreSprite);

  var haloMat = new THREE.SpriteMaterial({
    map: glowMap, color: 0x2aff66, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  disposablesMat.push(haloMat);
  var haloSprite = new THREE.Sprite(haloMat);
  haloSprite.scale.set(0.24, 0.24, 1);
  group.add(haloSprite);

  var tendrils = [];
  for (var ti = 0; ti < TENDRIL_COUNT; ti++){
    var tPos = new Float32Array(TENDRIL_SEGMENTS * 3);
    var tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    var tMat = new THREE.LineBasicMaterial({
      color: ti % 2 === 0 ? 0x2aff66 : 0x00d9ff,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    disposablesGeo.push(tGeo); disposablesMat.push(tMat);
    var tLine = new THREE.Line(tGeo, tMat);
    tLine.frustumCulled = false;
    group.add(tLine);
    tendrils.push({
      line: tLine, geo: tGeo, mat: tMat, arr: tPos,
      phase: (ti / TENDRIL_COUNT) * Math.PI * 2,
      freq: 2.2 + (ti % 3) * 0.7,
      radius: 0.045 + (ti % 4) * 0.022
    });
  }

  var arcs = [];
  for (var ai = 0; ai < ARC_COUNT; ai++){
    var aPos = new Float32Array(ARC_SEGMENTS * 3);
    var aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    var aMat = new THREE.LineBasicMaterial({
      color: ai % 2 === 0 ? 0x55ffff : 0x4dff88,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    disposablesGeo.push(aGeo); disposablesMat.push(aMat);
    var aLine = new THREE.Line(aGeo, aMat);
    aLine.frustumCulled = false;
    group.add(aLine);
    arcs.push({ line: aLine, geo: aGeo, mat: aMat, arr: aPos, timer: ai * 0.017 });
  }

  var pPos = new Float32Array(PARTICLE_COUNT * 3);
  var pCol = new Float32Array(PARTICLE_COUNT * 3);
  var pMeta = [];
  var pRng = mulberry32(1979);
  for (var pi = 0; pi < PARTICLE_COUNT; pi++){
    var isGreen = pi % 2 === 0;
    pCol[pi * 3]     = isGreen ? 0.17 : 0.0;
    pCol[pi * 3 + 1] = isGreen ? 1.0  : 0.85;
    pCol[pi * 3 + 2] = isGreen ? 0.42 : 1.0;
    pMeta.push({
      life: pRng(),
      speed: 1.1 + pRng() * 1.4,
      vx: (pRng() - 0.5) * 0.22,
      vy: (pRng() - 0.5) * 0.18
    });
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  var pMat = new THREE.PointsMaterial({
    map: glowMap, size: 0.095, vertexColors: true,
    transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  disposablesGeo.push(pGeo); disposablesMat.push(pMat);
  var points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  group.add(points);

  var arcSeed = 881;
  function update(time, dt, intensity){
    var safeDt = Math.min(0.05, Math.max(0.0001, dt || 0.016));
    var inten = Math.max(0, Math.min(1.5, intensity || 0));
    if (inten <= 0.015){
      group.visible = false;
      coreMat.opacity = 0;
      haloMat.opacity = 0;
      return;
    }
    group.visible = true;
    var lightPulse = inten * (1.35 + 0.35 * Math.sin(time * 16));
    coreMat.opacity = Math.min(1, 0.72 * lightPulse);
    var cs = 0.11 * (0.85 + 0.35 * lightPulse);
    coreSprite.scale.set(cs, cs, 1);
    haloMat.opacity = Math.min(0.75, 0.42 * lightPulse);
    var hs = 0.26 * (0.9 + 0.32 * lightPulse);
    haloSprite.scale.set(hs, hs, 1);

    // Streaming forward (+Z) tendrils
    var reach = 0.65 + 0.65 * inten;
    for (var ti2 = 0; ti2 < tendrils.length; ti2++){
      var td = tendrils[ti2];
      td.mat.opacity = Math.min(0.95, 0.68 * inten);
      var arr = td.arr;
      for (var s = 0; s < TENDRIL_SEGMENTS; s++){
        var frac = s / (TENDRIL_SEGMENTS - 1);
        var z = frac * reach;
        var taper = Math.sin(frac * Math.PI * 0.85);
        var ang = td.phase + frac * 5.2 - time * 11.5 * (td.freq * 0.45);
        var rad = td.radius * taper * (0.75 + 0.45 * inten);
        arr[s * 3]     = Math.cos(ang) * rad;
        arr[s * 3 + 1] = Math.sin(ang) * rad * 0.75;
        arr[s * 3 + 2] = z;
      }
      td.geo.attributes.position.needsUpdate = true;
    }

    // Crackling forward (+Z) plasma arcs
    for (var ai2 = 0; ai2 < arcs.length; ai2++){
      var ac = arcs[ai2];
      ac.timer -= safeDt;
      ac.mat.opacity = Math.min(1, 0.78 * inten);
      if (ac.timer <= 0){
        ac.timer = 0.035 + (ai2 % 3) * 0.014;
        arcSeed = (arcSeed * 1664525 + 1013904223) >>> 0;
        var r2 = mulberry32(arcSeed + ai2 * 31);
        var aReach = 0.48 + 0.56 * inten;
        var baseAng = r2() * Math.PI * 2;
        var aArr = ac.arr;
        for (var as = 0; as < ARC_SEGMENTS; as++){
          var af = as / (ARC_SEGMENTS - 1);
          var jit = Math.sin(af * Math.PI) * 0.095;
          aArr[as * 3]     = Math.cos(baseAng) * 0.05 * af + (r2() - 0.5) * jit;
          aArr[as * 3 + 1] = Math.sin(baseAng) * 0.05 * af + (r2() - 0.5) * jit;
          aArr[as * 3 + 2] = af * aReach;
        }
        ac.geo.attributes.position.needsUpdate = true;
      }
    }

    // Sparks streaming horizontally forward (+Z) out of the open palm
    pMat.opacity = Math.min(1, 0.88 * inten);
    for (var pi2 = 0; pi2 < PARTICLE_COUNT; pi2++){
      var pm = pMeta[pi2];
      pm.life = (pm.life + safeDt * pm.speed) % 1;
      var life = pm.life;
      var distF = life * 0.92 * (0.6 + 0.4 * inten);
      pPos[pi2 * 3]     = pm.vx * life;
      pPos[pi2 * 3 + 1] = pm.vy * life;
      pPos[pi2 * 3 + 2] = distF;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  function dispose(){
    for (var i = 0; i < disposablesGeo.length; i++) disposablesGeo[i].dispose();
    for (var j = 0; j < disposablesMat.length; j++) disposablesMat[j].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}

var _stdZombieHeight = null;
function getStandardZombieHeight(){
  if (_stdZombieHeight !== null) return _stdZombieHeight;
  var stdMesh = makeStandardZombieMesh();
  stdMesh.updateMatrixWorld(true);
  var box = new THREE.Box3().setFromObject(stdMesh);
  _stdZombieHeight = box.max.y - box.min.y;
  return _stdZombieHeight;
}

function buildMutator(textures){
  var group = new THREE.Group();
  var inner = new THREE.Group();
  group.add(inner);
  group.userData.inner = inner;

  var localGeos = [], localMats = [];
  function trackGeo(g){ localGeos.push(g); return g; }
  function trackMat(m){ localMats.push(m); return m; }

  var torsoSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.torsoMap, emissiveMap: textures.torsoEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var skinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.armMap, emissiveMap: textures.armEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var legSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.legMap, emissiveMap: textures.legEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var handSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.handMap, emissiveMap: textures.handEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var footSkinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.footMap, emissiveMap: textures.footEmissive,
    emissive: 0x2aff66, emissiveIntensity: 0.78,
    roughness: 0.94, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var skinMat2 = trackMat(new THREE.MeshStandardMaterial({
    map: textures.torsoMap, emissiveMap: textures.torsoEmissive,
    emissive: 0x1e6f42, emissiveIntensity: 0.6,
    roughness: 0.96, metalness: 0.06, envMapIntensity: 0.28, flatShading: true
  }));
  var coatMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.coatMap, color: 0xffffff, emissive: 0x3b3b42, emissiveIntensity: 0.08,
    roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide, envMapIntensity: 0.34
  }));
  var liningMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x15161a, roughness: 0.9, metalness: 0.04, side: THREE.DoubleSide
  }));
  var patchMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.patchMap, color: 0xffffff, roughness: 0.85, metalness: 0.05
  }));
  var eyeGlowMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x003a1f, emissive: 0x33ff66, emissiveIntensity: 2.2, roughness: 0.3, metalness: 0.0
  }));
  var pupilGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xb8ffcf }));
  var shadowFaceMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x080c09, roughness: 0.98, metalness: 0.0
  }));
  var mouthMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x050806, roughness: 0.95
  }));
  var teethMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x9aa896, roughness: 0.7
  }));
  var fingerTipMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x14a8e8, emissive: 0x00d9ff, emissiveIntensity: 1.15, roughness: 0.72, flatShading: true
  }));
  var toeTipMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x14d25e, emissive: 0x00ff44, emissiveIntensity: 1.15, roughness: 0.75, flatShading: true
  }));

  var HIPY = 0.88;
  var hips = new THREE.Group(); hips.position.y = HIPY; inner.add(hips);

  // Single pelvis under torso bridging hips & legs
  var pelvisGeo = trackGeo(createLoftedGeometry([
    { y:  0.055, rx: 0.135, rz: 0.145 },
    { y:  0.000, rx: 0.155, rz: 0.140 },
    { y: -0.065, rx: 0.125, rz: 0.115 },
    { y: -0.105, rx: 0.075, rz: 0.078 }
  ], 10, true, true, 23));
  var pelvisMesh = new THREE.Mesh(pelvisGeo, skinMat2);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Connected legs (hip -> thigh -> knee -> shin -> ankle -> foot + blue/green toes)
  var hipBallGeo = trackGeo(new THREE.SphereGeometry(0.074, 7, 5));
  var thighGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.074, rz: 0.076 },
    { y: -0.18, rx: 0.068, rz: 0.070, jitter: 0.04 },
    { y: -0.41, rx: 0.055, rz: 0.058 }
  ], 8, true, true, 31));
  var kneeBallGeo = trackGeo(new THREE.SphereGeometry(0.058, 7, 5));
  var shinGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.058, rz: 0.060 },
    { y: -0.16, rx: 0.054, rz: 0.058, jitter: 0.04 },
    { y: -0.39, rx: 0.042, rz: 0.045 }
  ], 8, true, true, 37));
  var ankleBallGeo = trackGeo(new THREE.SphereGeometry(0.044, 6, 4));
  var footGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.056, 0.21));
  var toeGeo = trackGeo(new THREE.ConeGeometry(0.016, 0.052, 5));

  function makeLeg(side){
    var hip = new THREE.Group(); hip.position.set(0.102 * side, -0.02, 0); hips.add(hip);
    hip.add(new THREE.Mesh(hipBallGeo, legSkinMat));
    var thigh = new THREE.Mesh(thighGeo, legSkinMat); thigh.castShadow = true; hip.add(thigh);
    var knee = new THREE.Group(); knee.position.set(0, -0.41, 0); hip.add(knee);
    knee.add(new THREE.Mesh(kneeBallGeo, legSkinMat));
    var shin = new THREE.Mesh(shinGeo, legSkinMat); shin.castShadow = true; knee.add(shin);
    var ankle = new THREE.Group(); ankle.position.set(0, -0.39, 0); knee.add(ankle);
    ankle.add(new THREE.Mesh(ankleBallGeo, footSkinMat));
    var foot = new THREE.Mesh(footGeo, footSkinMat);
    foot.position.set(0, -0.032, 0.045); ankle.add(foot);
    for (var ti = 0; ti < 3; ti++){
      var toe = new THREE.Mesh(toeGeo, toeTipMat);
      toe.rotation.x = Math.PI / 2;
      toe.position.set((ti - 1) * 0.026, -0.036, 0.165);
      ankle.add(toe);
    }
    return { hip: hip, knee: knee, ankle: ankle };
  }
  var legL = makeLeg(-1), legR = makeLeg(1);

  // Torso (exact verbatim loft rings)
  var torso = new THREE.Group(); torso.position.set(0, 0.03, 0); hips.add(torso);
  var torsoGeo = trackGeo(createLoftedGeometry([
    { y:  0.61,  rx: 0.06,  rz: 0.085 },
    { y:  0.57,  rx: 0.13,  rz: 0.16 },
    { y:  0.48,  rx: 0.175, rz: 0.19 },
    { y:  0.36,  rx: 0.185, rz: 0.21 },
    { y:  0.24,  rx: 0.185, rz: 0.205 },
    { y:  0.09,  rx: 0.17,  rz: 0.185 },
    { y:  0.0,   rx: 0.14,  rz: 0.15 },
    { y: -0.075, rx: 0.095, rz: 0.105 }
  ], 10, true, true, 41));
  var chestMesh = new THREE.Mesh(torsoGeo, torsoSkinMat);
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Tattered coat skirt + lining + patches + torn shoulder mantle + collar flaps
  var coat = new THREE.Mesh(trackGeo(createTatteredCoatSkirtGeometry()), coatMat);
  coat.position.y = 0.015;
  coat.castShadow = true;
  torso.add(coat);

  var coatLining = new THREE.Mesh(trackGeo(createCoatLiningGeometry()), liningMat);
  coatLining.position.y = 0.015;
  torso.add(coatLining);

  var shoulderMantle = new THREE.Mesh(trackGeo(createTornShoulderGeometry()), coatMat);
  shoulderMantle.castShadow = true;
  torso.add(shoulderMantle);

  var patchGeo = trackGeo(new THREE.BoxGeometry(0.082, 0.076, 0.009));
  [
    { p: [-0.21, -0.18,  0.12], ry: -0.95, rx:  0.10 },
    { p: [ 0.21, -0.22,  0.11], ry:  0.95, rx:  0.08 },
    { p: [-0.14, -0.32, -0.19], ry: -0.58, rx: -0.12 },
    { p: [ 0.12, -0.14, -0.20], ry:  0.45, rx: -0.08 },
    { p: [ 0.00, -0.35, -0.25], ry:  0.05, rx: -0.14 },
    { p: [-0.19,  0.42, -0.12], ry: -0.95, rx: -0.10 }
  ].forEach(function(ps){
    var pm = new THREE.Mesh(patchGeo, patchMat);
    pm.position.set(ps.p[0], ps.p[1], ps.p[2]);
    pm.rotation.set(ps.rx, ps.ry, 0);
    torso.add(pm);
  });

  var collarGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.18, 4));
  [
    { p: [-0.135, 0.565,  0.03], rx:  0.28, rz:  0.52 },
    { p: [ 0.135, 0.565,  0.03], rx:  0.28, rz: -0.52 },
    { p: [-0.08,  0.575, -0.11], rx: -0.45, rz:  0.30 },
    { p: [ 0.08,  0.575, -0.11], rx: -0.45, rz: -0.30 }
  ].forEach(function(cf){
    var cm = new THREE.Mesh(collarGeo, coatMat);
    cm.position.set(cf.p[0], cf.p[1], cf.p[2]);
    cm.rotation.set(cf.rx, 0, cf.rz);
    torso.add(cm);
  });

  // Neck + Head + Pointed Hood + Shadowed Face + Mouth + Glowing Green Eyes
  var neck = new THREE.Group(); neck.position.set(0, 0.57, 0.01); torso.add(neck);
  var neckMesh = new THREE.Mesh(trackGeo(createLoftedGeometry([
    { y:  0.14, rx: 0.064, rz: 0.068 },
    { y:  0.05, rx: 0.062, rz: 0.066 },
    { y: -0.04, rx: 0.072, rz: 0.078 }
  ], 8, true, true, 53)), torsoSkinMat);
  neck.add(neckMesh);

  var headG = new THREE.Group(); headG.position.set(0, 0.21, 0.015); neck.add(headG);
  var headGeo = trackGeo(createLoftedGeometry([
    { y:  0.08,  rx: 0.12,  rz: 0.1 },
    { y:  0.045, rx: 0.135, rz: 0.135 },
    { y:  0.0,   rx: 0.125, rz: 0.14 },
    { y: -0.05,  rx: 0.12,  rz: 0.135 },
    { y: -0.11,  rx: 0.1,   rz: 0.11 },
    { y: -0.16,  rx: 0.07,  rz: 0.075 }
  ], 10, true, true, 61));
  var headMesh = new THREE.Mesh(headGeo, skinMat2);
  headMesh.castShadow = true;
  headG.add(headMesh);

  // Shadowed face recess inside hood
  var faceShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.165, 0.17)), shadowFaceMat);
  faceShadow.position.set(0, -0.02, 0.124);
  headG.add(faceShadow);

  // Visible mouth + teeth slit
  var mouth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.074, 0.026, 0.022)), mouthMat);
  mouth.position.set(0, -0.082, 0.126);
  headG.add(mouth);
  for (var mt = 0; mt < 4; mt++){
    var tooth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.011, 0.011, 0.012)), teethMat);
    tooth.position.set(-0.022 + mt * 0.015, -0.074, 0.136);
    headG.add(tooth);
  }

  // Glowing green eyes + bright pupils
  var eyeGeo = trackGeo(new THREE.SphereGeometry(0.022, 7, 5));
  var pupilGeo = trackGeo(new THREE.SphereGeometry(0.010, 5, 4));
  [-1, 1].forEach(function(sd){
    var eye = new THREE.Mesh(eyeGeo, eyeGlowMat);
    eye.position.set(sd * 0.042, -0.008, 0.130);
    eye.scale.set(1.15, 0.72, 0.75);
    headG.add(eye);
    var pup = new THREE.Mesh(pupilGeo, pupilGlowMat);
    pup.position.set(sd * 0.042, -0.008, 0.144);
    headG.add(pup);
  });

  // Pointed hood (verbatim ConeGeometry(0.21, 0.4, 6, 1, false) scaled (1.4, 1, 0.6) + tip ConeGeometry(0.09, 0.5, 8))
  var hood = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.21, 0.4, 6, 1, false)), coatMat);
  hood.scale.set(1.4, 1, 0.6);
  hood.position.set(0, 0.02, -0.025);
  hood.rotation.x = -0.34;
  hood.castShadow = true;
  headG.add(hood);

  var hoodTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.5, 8)), coatMat);
  hoodTip.position.set(0, 0.09, -0.21);
  hoodTip.rotation.x = -1.28;
  hoodTip.castShadow = true;
  headG.add(hoodTip);

  var hoodBacking = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.118, 0.022, 6, 12)), liningMat);
  hoodBacking.position.set(0, -0.022, 0.072);
  hoodBacking.scale.set(0.92, 1.04, 0.65);
  headG.add(hoodBacking);

  // Connected arms with tattered sleeves, articulated hands, blue-tipped fingers, and palm plasma emitters
  var shBallGeo = trackGeo(new THREE.SphereGeometry(0.064, 7, 5));
  var upperArmGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.058, rz: 0.058 },
    { y: -0.14, rx: 0.052, rz: 0.052, jitter: 0.04 },
    { y: -0.26, rx: 0.044, rz: 0.044 }
  ], 8, true, true, 71));
  var sleeveGeo = trackGeo(createTatteredSleeveGeometry());
  var elBallGeo = trackGeo(new THREE.SphereGeometry(0.048, 6, 5));
  var forearmGeo = trackGeo(createLoftedGeometry([
    { y:  0.00, rx: 0.048, rz: 0.048 },
    { y: -0.12, rx: 0.044, rz: 0.044, jitter: 0.04 },
    { y: -0.24, rx: 0.036, rz: 0.038 }
  ], 8, true, true, 79));
  var wrBallGeo = trackGeo(new THREE.SphereGeometry(0.038, 6, 4));
  var palmGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.082, 0.034));
  var fingerBaseGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.011, 0.044, 5));
  var fingerTipGeo = trackGeo(new THREE.ConeGeometry(0.0095, 0.034, 5));

  function makeArm(side){
    var sh = new THREE.Group(); sh.position.set(0.205 * side, 0.50, 0); torso.add(sh);
    sh.add(new THREE.Mesh(shBallGeo, skinMat));
    var sleeve = new THREE.Mesh(sleeveGeo, coatMat); sleeve.castShadow = true; sh.add(sleeve);
    var uArm = new THREE.Mesh(upperArmGeo, skinMat); uArm.castShadow = true; sh.add(uArm);
    var el = new THREE.Group(); el.position.set(0, -0.26, 0); sh.add(el);
    el.add(new THREE.Mesh(elBallGeo, skinMat));
    var fArm = new THREE.Mesh(forearmGeo, skinMat); fArm.castShadow = true; el.add(fArm);
    var wrist = new THREE.Group(); wrist.position.set(0, -0.24, 0); el.add(wrist);
    wrist.add(new THREE.Mesh(wrBallGeo, handSkinMat));
    var hand = new THREE.Mesh(palmGeo, handSkinMat);
    hand.position.set(0, -0.042, 0);
    wrist.add(hand);
    for (var fi = 0; fi < 4; fi++){
      var fx = (fi - 1.5) * 0.016;
      var fb = new THREE.Mesh(fingerBaseGeo, handSkinMat);
      fb.position.set(fx, -0.10, 0.004);
      fb.rotation.x = 0.22;
      wrist.add(fb);
      var ft = new THREE.Mesh(fingerTipGeo, fingerTipMat);
      ft.position.set(fx, -0.132, 0.014);
      ft.rotation.x = Math.PI + 0.35;
      wrist.add(ft);
    }
    var thumbB = new THREE.Mesh(fingerBaseGeo, handSkinMat);
    thumbB.position.set(-side * 0.038, -0.055, 0.022);
    thumbB.rotation.z = side * 0.55;
    wrist.add(thumbB);
    var thumbT = new THREE.Mesh(fingerTipGeo, fingerTipMat);
    thumbT.position.set(-side * 0.052, -0.082, 0.028);
    thumbT.rotation.set(Math.PI + 0.2, 0, side * 0.55);
    wrist.add(thumbT);

    var plasma = createPlasmaEmitter(textures.plasmaGlowMap);
    plasma.group.position.set(0, -0.062, 0.028);
    plasma.group.rotation.x = Math.PI / 2;
    wrist.add(plasma.group);

    return { sh: sh, el: el, wrist: wrist, hand: hand, plasma: plasma };
  }
  var armL = makeArm(-1), armR = makeArm(1);

  var baseTorsoX = 0.06;
  torso.rotation.x = baseTorsoX;
  armL.el.rotation.x = -0.26;
  armR.el.rotation.x = -0.26;

  // Scale exact total height to equal the Standard Zombie's height with feet planted at y = 0
  var targetH = getStandardZombieHeight();
  group.updateMatrixWorld(true);
  var bbox = new THREE.Box3().setFromObject(inner);
  var rawH = bbox.max.y - bbox.min.y;
  if (rawH > 0.1){
    var normScale = targetH / rawH;
    inner.scale.set(normScale, normScale, normScale);
    inner.position.y = -bbox.min.y * normScale;
  }

  group.userData.parts = { armL: armL.sh, armR: armR.sh, legL: legL.hip, legR: legR.hip, head: headG, torso: torso };
  group.userData.upper = torso;
  group.userData.hipsG = hips;
  group.userData.hipY = HIPY;
  group.userData.baseTorsoX = baseTorsoX;
  group.userData.baseElbowL = -0.26;
  group.userData.baseElbowR = -0.26;
  group.userData.sub = {
    elbowL: armL.el, elbowR: armR.el, wristL: armL.wrist, wristR: armR.wrist,
    kneeL: legL.knee, kneeR: legR.knee, ankleL: legL.ankle, ankleR: legR.ankle, neck: neck
  };

  var rightPlasmaLevel = 0, leftPlasmaLevel = 0;
  var rightRaiseMix = 0, leftRaiseMix = 0;

  function update(mode, time, dt, walkPhase, isMoving){
    var safeDt = Math.min(0.05, Math.max(0.0001, dt || 0.016));
    var t = time || 0;
    var targetRightPlasma = (mode === 'MUTATION_ONE_HAND' || mode === 'MUTATION_TWO_HAND') ? 1.0 : 0.0;
    var targetLeftPlasma  = (mode === 'MUTATION_TWO_HAND') ? 1.0 : 0.0;

    rightPlasmaLevel = THREE.MathUtils.damp(rightPlasmaLevel, targetRightPlasma, 9.0, safeDt);
    leftPlasmaLevel  = THREE.MathUtils.damp(leftPlasmaLevel,  targetLeftPlasma,  9.0, safeDt);
    rightRaiseMix    = THREE.MathUtils.damp(rightRaiseMix,    targetRightPlasma, 8.5, safeDt);
    leftRaiseMix     = THREE.MathUtils.damp(leftRaiseMix,     targetLeftPlasma,  8.5, safeDt);

    // Pulsating / fading neon veins across body
    var channelBoost = Math.max(rightPlasmaLevel, leftPlasmaLevel);
    var veinPulse = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 3.1));
    var emInt = 0.52 + veinPulse * 0.62 + channelBoost * 0.75;
    torsoSkinMat.emissiveIntensity = emInt;
    skinMat.emissiveIntensity = emInt;
    legSkinMat.emissiveIntensity = emInt;
    handSkinMat.emissiveIntensity = emInt;
    footSkinMat.emissiveIntensity = emInt;
    skinMat2.emissiveIntensity = 0.40 + veinPulse * 0.42 + channelBoost * 0.45;
    eyeGlowMat.emissiveIntensity = 1.9 + 0.55 * Math.sin(t * 4.2) + channelBoost * 0.8;

    // Torso lean & idle breathing
    var breath = Math.sin(t * 2.4) * 0.025;
    var torsoPitch = baseTorsoX + 0.14 * Math.max(rightRaiseMix, leftRaiseMix) + breath * 0.5;
    torso.rotation.x = torsoPitch;
    headG.rotation.x = -0.06 * Math.max(rightRaiseMix, leftRaiseMix) + Math.sin(t * 1.9) * 0.03;

    // Legs (walking stride when moving, planted stance when channeling or idle)
    var w = walkPhase || 0;
    var moveMix = isMoving && channelBoost < 0.25 ? 1 : 0;
    var legSwing = Math.sin(w) * 0.52 * moveMix;
    legL.hip.rotation.x = -legSwing;
    legR.hip.rotation.x =  legSwing;
    legL.knee.rotation.x = Math.max(0, -Math.sin(w)) * 0.52 * moveMix + 0.06;
    legR.knee.rotation.x = Math.max(0,  Math.sin(w)) * 0.52 * moveMix + 0.06;

    // Arms: blend smoothly between relaxed/walking pose and raised forward (+Z) palm channeling pose
    var idleArmL = legSwing * 0.8 - 0.10 + breath;
    var idleArmR = -legSwing * 0.8 - 0.10 - breath;
    var idleElb  = -0.26 - moveMix * 0.18;

    var castShX = -1.42 - torsoPitch + Math.sin(t * 8.0) * 0.03 * channelBoost;
    var castElX = -0.15;

    armL.sh.rotation.x = THREE.MathUtils.lerp(idleArmL, castShX, leftRaiseMix);
    armL.sh.rotation.z = THREE.MathUtils.lerp(0.08, -0.12, leftRaiseMix);
    armL.el.rotation.x = THREE.MathUtils.lerp(idleElb, castElX, leftRaiseMix);
    armL.wrist.rotation.x = THREE.MathUtils.lerp(0, 0.0, leftRaiseMix);

    armR.sh.rotation.x = THREE.MathUtils.lerp(idleArmR, castShX, rightRaiseMix);
    armR.sh.rotation.z = THREE.MathUtils.lerp(-0.08, 0.12, rightRaiseMix);
    armR.el.rotation.x = THREE.MathUtils.lerp(idleElb, castElX, rightRaiseMix);
    armR.wrist.rotation.x = THREE.MathUtils.lerp(0, 0.0, rightRaiseMix);

    // Cancel cumulative X pitch so plasma emitter local +Z ALWAYS points horizontally forward (+Z), never upward
    var totalLeftPitch  = torso.rotation.x + armL.sh.rotation.x + armL.el.rotation.x + armL.wrist.rotation.x;
    var totalRightPitch = torso.rotation.x + armR.sh.rotation.x + armR.el.rotation.x + armR.wrist.rotation.x;
    armL.plasma.group.rotation.x = -totalLeftPitch;
    armR.plasma.group.rotation.x = -totalRightPitch;

    armR.plasma.update(t, safeDt, rightPlasmaLevel);
    armL.plasma.update(t, safeDt, leftPlasmaLevel);
  }

  function dispose(){
    armL.plasma.dispose();
    armR.plasma.dispose();
    for (var i = 0; i < localGeos.length; i++) localGeos[i].dispose();
    for (var j = 0; j < localMats.length; j++) localMats[j].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}
var _mutatorPrewarmGuard = null;
function prewarmMutatorShaders(){
  if (!renderer || !scene || !camera) return;
  if (_mutatorPrewarmGuard && _mutatorPrewarmGuard.dispose){
    _mutatorPrewarmGuard.dispose();
    _mutatorPrewarmGuard = null;
  }
  var textures = getMutatorTextures();
  if (typeof renderer.initTexture === 'function'){
    var tKeys = Object.keys(textures);
    for (var ti = 0; ti < tKeys.length; ti++){
      var tex = textures[tKeys[ti]];
      if (tex && tex.isTexture) renderer.initTexture(tex);
    }
  }
  var mut = buildMutator(textures);
  var lbl = makeLabelSprite('MUTATOR', '#5cffb0');
  lbl.position.y = 2.45; lbl.scale.set(2.5, 0.62, 1);
  mut.group.add(lbl);
  var hb = makeHpBar(1.2);
  hb.visible = true;
  hb.position.y = 2.22;
  mut.group.add(hb);
  // Activate both palm plasma emitters so SpriteMaterial, LineBasicMaterial, PointsMaterial & plasmaGlowMap compile/upload
  mut.update('MUTATION_TWO_HAND', 0.25, 0.05, 0, false);
  mut.group.traverse(function(obj){
    obj.frustumCulled = false;
    if (obj.material){
      var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (var mi = 0; mi < mats.length; mi++){
        if (mats[mi].transparent && mats[mi].opacity === 0) mats[mi].opacity = 0.01;
      }
    }
  });
  var fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  mut.group.position.copy(camera.position).addScaledVector(fwd, 2.5);
  mut.group.scale.set(0.001, 0.001, 0.001);
  mut.group.updateMatrixWorld(true);
  scene.add(mut.group);
  if (renderer.shadowMap && renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  renderer.clear();
  scene.remove(mut.group);
  // Keep materials alive off-scene so Three.js programCache retains the compiled Mutator & plasma WebGLPrograms
  _mutatorPrewarmGuard = mut;
  if (renderer.shadowMap && renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
}
function animatePerson(mesh, walk, speedFactor){
  var p = mesh.userData.parts; if (!p || !p.armL) return;
  var sf = speedFactor || 1;
  var sw = Math.sin(walk) * 0.55 * sf;
  p.armL.rotation.x = sw; p.armR.rotation.x = -sw;
  p.legL.rotation.x = -sw; p.legR.rotation.x = sw;
  var sub = mesh.userData.sub;
  if (sub && sub.kneeL){
    var s1 = Math.sin(walk);
    sub.kneeL.rotation.x = Math.max(0, -s1) * 0.55 * sf + 0.04;
    sub.kneeR.rotation.x = Math.max(0,  s1) * 0.55 * sf + 0.04;
    var bElL = mesh.userData.baseElbowL !== undefined ? mesh.userData.baseElbowL : -0.18;
    var bElR = mesh.userData.baseElbowR !== undefined ? mesh.userData.baseElbowR : -0.18;
    if (sub.elbowL) sub.elbowL.rotation.x = bElL - Math.max(0, -sw) * 0.28;
    if (sub.elbowR) sub.elbowR.rotation.x = bElR - Math.max(0,  sw) * 0.28;
  }
}
function faceDir(mesh, dir){ mesh.rotation.y = Math.atan2(Math.cos(dir), Math.sin(dir)); }

/* ============================================================
   GAME STATE (same rules as the 2D prototype)
   ============================================================ */
var S = null;
var CIV_COLORS = [0xb8a888,0xa89878,0x8a8a6a,0xc0b090]; /* unarmed personnel tan shirts */
var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };
var BIO_MAX = 100; /* the Biomass meter tops out at 100 */
var INFECT_RANGE = 72; /* shared by the drawn green ring and doInfect() */
function buildPlayerVisual(){
  var pm = makePatientZeroMesh();
  scene.add(pm); S.player.mesh = pm;
  var lbl = makeLabelSprite('YOU', '#7dff9e'); lbl.position.y = 2.6;
  lbl.material.depthTest = false; lbl.renderOrder = 999; pm.add(lbl);
  return pm;
}
function newGame(isDemo){
  stopAmbientBed();
  var demoMode = !!isDemo;
  // clear old meshes
  if (S){
    S.humans.forEach(function(h){ if (h.mesh) scene.remove(h.mesh); });
    S.zombies.forEach(function(z){ if (z.mesh) scene.remove(z.mesh); });
    S.vehicles.forEach(function(v){ if (v.mesh) scene.remove(v.mesh); });
    (S.roadblocks || []).forEach(function(rb){ if (rb.mesh) scene.remove(rb.mesh); });
    (S.wrecks || []).forEach(function(wk){ if (wk.mesh) scene.remove(wk.mesh); });
    (S.explosions || []).forEach(function(ex){ if (ex.mesh) scene.remove(ex.mesh); });
    (S.husks || []).forEach(function(m){ scene.remove(m); });
    S.shots.forEach(function(s){ if (s.mesh) scene.remove(s.mesh); });
    S.grenades.forEach(function(g){
      if (g.mesh){ scene.remove(g.mesh); if (g.mesh.material) g.mesh.material.dispose(); }
      if (g.ring){ scene.remove(g.ring); if (g.ring.material) g.ring.material.dispose(); }
    });
    (S.gasClouds || []).forEach(function(gc){
      if (gc.mesh) scene.remove(gc.mesh);
      if (gc.mats) for (var mi = 0; mi < gc.mats.length; mi++) gc.mats[mi].dispose();
    });
    (S.smashes || []).forEach(function(sm){
      if (sm.mesh){ scene.remove(sm.mesh); if (sm.mesh.material) sm.mesh.material.dispose(); }
      if (sm.mesh2){ scene.remove(sm.mesh2); if (sm.mesh2.material) sm.mesh2.material.dispose(); }
      if (sm.fill){ scene.remove(sm.fill); if (sm.fill.material) sm.fill.material.dispose(); }
      if (sm.disc){ scene.remove(sm.disc); if (sm.disc.material) sm.disc.material.dispose(); }
    });
    (S.infectBursts || []).forEach(function(ib){
      if (ib.ring){ scene.remove(ib.ring); ib.ring.material.dispose(); }
      if (ib.fill){ scene.remove(ib.fill); ib.fill.material.dispose(); }
      if (ib.puff){ scene.remove(ib.puff); ib.puff.material.dispose(); }
    });
    S.parts.forEach(function(q){ if (q.mesh) scene.remove(q.mesh); });
    (S.traffic || []).forEach(function(c){ if (c.mesh) scene.remove(c.mesh); });
    if (S.player.mesh) scene.remove(S.player.mesh);
    if (S.player.ring) scene.remove(S.player.ring);
    if (S.player.ringMarker){
      scene.remove(S.player.ringMarker);
      if (S.player.ringMarker.userData.core){
        S.player.ringMarker.userData.core.geometry.dispose();
        S.player.ringMarker.userData.core.material.dispose();
      }
      if (S.player.ringMarker.userData.halo){
        S.player.ringMarker.userData.halo.geometry.dispose();
        S.player.ringMarker.userData.halo.material.dispose();
      }
    }
  }
  var hadParkedConverted = !!(S && S.parkedConverted);
  /* Safe open sidewalk spawn points spread across every district and quadrant
     (including near Willow Park in the NW and near Elmwood Park in the SE) */
  var PLAYER_SPAWNS = [
    { x: 3300, y: 3700, dir: -Math.PI / 2 }, /* South gate, inside checkpoint, parade ahead */
    { x: 3300, y: 3050, dir: -Math.PI / 2 }, /* Parade ground south edge */
    { x: 2300, y: 2300, dir: 0 }             /* Parade ground west edge */
  ];
  var chosenSpawn = demoMode
    ? PLAYER_SPAWNS[[0, 1, 2][Math.floor(Math.random() * 3)]]
    : PLAYER_SPAWNS[Math.floor(Math.random() * PLAYER_SPAWNS.length)];
  var startPt = freeNear(chosenSpawn.x, chosenSpawn.y, 18);
  var startX = startPt.x, startY = startPt.y;
  S = {
    running: demoMode, demo: demoMode, demoEnding: false, demoRestartT: 0,
    over: false, paused: false, t: 0,
    biomass: 0, bioEarned: 0, infected: 0, killedByBrute: 0, brutalsMade: 0,
    threat: 0, spawnTimer: 0, shake: 0, humanShots: 0, humanHits: 0,
    outbreakStarted: false, outbreakT: 0, policeWarnT: 0, dmgDirT: 0, dmgDirX: 0, dmgDirY: 0, parkedConverted: false, severeParkedStats: null,
    player: { x: startX, y: startY, r: 11, hp: 100, maxhp: 100, speed: 235,
              face: 1, dir: chosenSpawn.dir, infectCd: 0, ringMissT: 0, walk: 0, healT: 0,
              isInfector: false, grenadeCd: 0, throwAnimT: 0, mesh: null, ring: null },
    humans: [], zombies: [], vehicles: [], roadblocks: [], wrecks: [], explosions: [], husks: [], huskBoxes: [], parts: [], shots: [], grenades: [], gasClouds: [], traffic: [], smashes: [], infectBursts: [],
    camX: to3X(startX), camZ: to3Z(startY)
  };
  fpYaw = S.player.dir;
  if (typeof keys !== 'undefined') keys = {};
  if (typeof joy !== 'undefined'){ joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0; }
  var jk = document.getElementById('joyKnob'); if (jk) jk.style.transform = 'translate(-50%,-50%)';
  var bp = document.getElementById('btnPause'); if (bp) bp.textContent = '⏸ Pause';
  if (!demoMode && typeof setViewMode === 'function' && viewMode !== 'third') setViewMode('third');
  if (typeof resetDemoControllers === 'function') resetDemoControllers(demoMode);
  if (hadParkedConverted && window.__rebuildParkedCarsMesh) window.__rebuildParkedCarsMesh(null);
  if (window.__parkedCarsGroup) window.__parkedCarsGroup.visible = true;
  if (typeof _hudCache !== 'undefined') _hudCache = {};
  if (typeof _lastDayProg !== 'undefined') _lastDayProg = -1;
  if (typeof _lastLightPhase !== 'undefined') _lastLightPhase = -1;
  if (typeof _hGridValid !== 'undefined') _hGridValid = false;
  if (typeof _zGridValid !== 'undefined') _zGridValid = false;
  var dwEl = document.getElementById('dmgDirWrap'); if (dwEl) dwEl.style.opacity = '0';
  // player mesh: exact Zone 2 (Residential) Patient Zero character
  buildPlayerVisual();
  var ring = new THREE.Mesh(new THREE.RingGeometry(INFECT_RANGE*SCALE*0.92, INFECT_RANGE*SCALE, 40),
    new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false, depthTest: true }));
  ring.rotation.x = -Math.PI/2; ring.position.y = 0.14; ring.renderOrder = 4; scene.add(ring); S.player.ring = ring;
  var ringMarker = new THREE.Group();
  var rmCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, depthTest: true })
  );
  rmCore.rotation.x = -Math.PI / 2;
  rmCore.renderOrder = 5;
  var rmHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.34, 20),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, depthTest: true })
  );
  rmHalo.rotation.x = -Math.PI / 2;
  rmHalo.renderOrder = 5;
  ringMarker.add(rmCore);
  ringMarker.add(rmHalo);
  ringMarker.userData.core = rmCore;
  ringMarker.userData.halo = rmHalo;
  ringMarker.visible = false;
  scene.add(ringMarker);
  S.player.ringMarker = ringMarker;
  /* FIXED POPULATION — exactly 150 humans in the world at start, and
     nobody new ever spawns: 130 on foot here (117 civilians: 84 scattered
     + 17 on the player's street + 11 Elmwood Park + 5 Willow Park,
     + 13 police) plus the 20 drivers in the traffic cars spawned below
     = 150 total (Aaron 2026-12-16: drivers 15 -> 20, foot civilians -5).
     The Humans counter (totalHumans) counts all of them. */
  var POP_TOTAL = 150, POP_ON_FOOT = 130, POP_CIVILIANS = 90, POP_POLICE = 15, POP_DRIVERS = 20; /* Zone3: 90 unarmed +25 MP(15 foot+10 drivers)+25 soldiers(15 foot+10 drivers)+10 Sergeants=150 */
  var POP_SCATTERED = 57;
  for (var i = 0; i < POP_SCATTERED; i++) spawnHuman('civ');
  /* A busy, normal street around the player at spawn: civilians strolling the
     wide sidewalks and crossing the wide street, close enough to walk among —
     and to infect first when the player chooses to start the outbreak */
  var streetSpots = [[3300,2750],[3150,2600],[3450,2600],[3000,2450],[3600,2450],[2850,2300],[3750,2300],[3300,2150],[3100,2000],[3500,2000],[1700,1500],[1900,1500],[2100,1500],[1700,950],[1950,950],[2200,950],[5200,2300]];
  streetSpots.forEach(function(sp){ spawnHuman('civ', { x: sp[0], y: sp[1] }); });
  /* Elmwood Park starts busy too — strollers around the pond and paths */
  var parkSpots = [[1200,2900],[1400,3100],[1600,2900],[1800,3300],[2000,3000],[4800,2600],[5100,2800],[5400,2600],[5000,1800],[5300,1800],[5600,2000]];
  parkSpots.forEach(function(sp){ spawnHuman('civ', { x: sp[0], y: sp[1] }); });
  /* Willow Park also starts with 5 existing civilians reassigned as strollers */
  var park2Spots = [[1500,800],[1750,800],[2000,800],[1500,1250],[2000,1250]];
  park2Spots.forEach(function(sp){ spawnHuman('civ', { x: sp[0], y: sp[1] }); });
  for (var j = 0; j < POP_POLICE; j++) spawnHuman('police');
  for (var sj = 0; sj < 15; sj++) spawnHuman('mil');
  for (var gj = 0; gj < 10; gj++) spawnHuman('mil', null, true); /* Sergeants */
  /* Ensure no randomly spawned pedestrian starts directly on top of the player */
  for (var hi = 0; hi < S.humans.length; hi++){
    var hh = S.humans[hi];
    if (dist2(hh, S.player) < 48 * 48 && hh.pAxis){
      var limit = hh.pAxis === 'V' ? WORLD.h : WORLD.w;
      hh.pPos = Math.max(90, Math.min(limit - 90, hh.pPos + (hh.pPos < (hh.pAxis === 'V' ? startY : startX) ? -70 : 70)));
      snapPed(hh);
      clampWorld(hh, hh.r);
    }
  }
  spawnTraffic();
  updateDayLighting();
  syncAllMeshes(0);
  updateHUD(); refreshMutationButtons();
  if (typeof layoutMinimap === 'function') layoutMinimap();
}
/* ============================================================
   LIVING TRAFFIC — cars drive on the right, follow the road grid,
   stop at red lights and stop signs, yield to pedestrians on the
   crosswalks, queue behind each other with brake lights on, and
   blink an indicator before turning at intersections.
   dir: 0=E, 1=S, 2=W, 3=N in the world x/y plane.
   When the outbreak starts, each driver decides once: floor it and
   flee (running the lights, honking) or abandon the car at the
   curb with the hazards blinking.
   ============================================================ */
function dirAngle(d){ return [0, Math.PI / 2, Math.PI, -Math.PI / 2][d]; }
function dirSign(d){ return (d === 0 || d === 1) ? 1 : -1; }
/* Right-hand traffic: E runs on the south lane (+y), W on the north (-y),
   S on the west lane (-x), N on the east (+x). */
function laneOffsetFor(d){ return (d === 0 || d === 3) ? LANE_OFF : -LANE_OFF; }
var _carXY = { x: 0, y: 0 }, _turnTmpCar = { dir: 0, roadIdx: 0, pos: 0, pull: 0 };
function carLaneXY(c){
  var pull = c.pull || 0, pullSign = (c.dir === 0 || c.dir === 3) ? 1 : -1;
  if (c.dir === 0 || c.dir === 2){ _carXY.x = c.pos; _carXY.y = ROAD_YS[c.roadIdx] + laneOffsetFor(c.dir) + pullSign * pull; }
  else { _carXY.x = ROAD_XS[c.roadIdx] + laneOffsetFor(c.dir) + pullSign * pull; _carXY.y = c.pos; }
  return _carXY;
}
/* Block the x=1500 segment between y=600 and y=1020 (which runs through Willow Park)
   so vehicles cannot enter it and must turn East/West at y=600 or y=1020. */
function isCarDirAllowedAtInter(inter, dir){
  if (!inter) return true;
  if (inter.x === 1500 && inter.y === 600 && dir === 1) return false;
  if (inter.x === 1500 && inter.y === 1020 && dir === 3) return false;
  return true;
}
function nextInterAhead(c){
  var list = (c.dir === 0 || c.dir === 2) ? ROAD_XS : ROAD_YS;
  var best = null, bd = 1e9;
  for (var i = 0; i < list.length; i++){
    var delta = (list[i] - c.pos) * dirSign(c.dir);
    if (delta > -ROAD_HALF - 6 && delta < bd){ bd = delta; best = { coord: list[i], idx: i, delta: delta }; }
  }
  if (!best) return null;
  best.inter = (c.dir === 0 || c.dir === 2) ? findInter(best.coord, ROAD_YS[c.roadIdx]) : findInter(ROAD_XS[c.roadIdx], best.coord);
  return best;
}
function spawnTraffic(){
  if (!S) return;
  var colors = [0x8a2f27, 0x2f4d8a, 0xd8dade, 0x3a3f45, 0xc9a227, 0x4a6741, 0xd96c2c, 0x5b8e7d, 0x7a4a8a, 0xb8bcc0];
  var trafficKinds = ['car', 'pickup', 'van', 'car', 'boxtruck', 'car', 'van', 'pickup', 'car', 'boxtruck', 'car', 'pickup', 'van', 'boxtruck', 'car', 'car', 'pickup', 'car', 'van', 'car']; /* 20 drivers, Aaron 2026-12-16 */
  for (var i = 0; i < 20; i++){
    var dir = i % 4;
    var tLen = (dir === 0 || dir === 2) ? WORLD.w : WORLD.h;
    var rIdx = (dir === 0 || dir === 2) ? (i * 2 + 1) % ROAD_YS.length : (i * 3 + 2) % ROAD_XS.length;
    var pos = 260 + ((i * 521) % (tLen - 520));
    if ((dir === 1 || dir === 3) && ROAD_XS[rIdx] === 1500 && pos > 540 && pos < 1080) pos = 1650;
    var vKind = trafficKinds[i % trafficKinds.length];
    var vExt = VEH_HALF_EXTENTS[vKind] || VEH_HALF_EXTENTS.car;
    var vAng = dirAngle(dir);
    var car = { dir: dir, kind: vKind, r: vExt.r, hl: vExt.hl, hw: vExt.hw, hp: 300, maxhp: 300, stunT: 0,
      mesh: makeVehicleSkeleton(i % 2 === 0 ? 'mp' : 'jeep'), skin: i % 2 === 0 ? 'mp' : 'jeep',
      roadIdx: rIdx,
      pos: pos, speed: 40, baseSpeed: 82 + Math.random() * 34,
      angle: vAng, _ca: Math.cos(vAng), _sa: Math.sin(vAng), x: 0, y: 0, planKey: null, planDir: null, clearedKey: null, passedKey: null,
      stopWait: 0, turn: null, pull: 0, state: 'drive', flee: null, brake: false, honkCd: 2 + Math.random() * 5 };
    var xy = carLaneXY(car); car.x = xy.x; car.y = xy.y;
    scene.add(car.mesh);
    S.traffic.push(car);
  }
}
function startCarTurn(c, ahead){
  var inter = ahead.inter, nd = c.planDir;
  var fx = c.x, fy = c.y;
  var curAng = c.angle !== undefined ? c.angle : dirAngle(c.dir);
  var u0x = Math.cos(curAng), u0y = Math.sin(curAng);
  var ndAng = dirAngle(nd);
  var u1x = Math.cos(ndAng), u1y = Math.sin(ndAng);

  var newRoad = (nd === 0 || nd === 2) ? inter.row : inter.col;
  var newPos = ((nd === 0 || nd === 2) ? inter.x : inter.y) + dirSign(nd) * (ROAD_HALF + 26);
  _turnTmpCar.dir = nd; _turnTmpCar.roadIdx = newRoad; _turnTmpCar.pos = newPos; _turnTmpCar.pull = 0;
  var end = carLaneXY(_turnTmpCar), ex = end.x, ey = end.y;

  /* If the vehicle started its turn late, ensure the exit point lies strictly ahead along nd */
  var fwdNew = (ex - fx) * u1x + (ey - fy) * u1y;
  if (fwdNew < 56){
    newPos += dirSign(nd) * (56 - fwdNew);
    _turnTmpCar.pos = newPos;
    end = carLaneXY(_turnTmpCar); ex = end.x; ey = end.y;
  }

  var chord = Math.hypot(ex - fx, ey - fy);
  var cornerX = (c.dir === 0 || c.dir === 2) ? ex : fx;
  var cornerY = (c.dir === 0 || c.dir === 2) ? fy : ey;
  var dIn = (cornerX - fx) * u0x + (cornerY - fy) * u0y;
  var dOut = (ex - cornerX) * u1x + (ey - cornerY) * u1y;

  var l1 = dIn > 16 ? Math.max(24, dIn * 0.62) : Math.max(28, chord * 0.42);
  var l2 = dOut > 16 ? Math.max(28, dOut * 0.62) : Math.max(32, chord * 0.42);
  var p1x = fx + u0x * l1, p1y = fy + u0y * l1;
  var p2x = ex - u1x * l2, p2y = ey - u1y * l2;

  var estLen = 0.5 * (chord + Math.hypot(p1x - fx, p1y - fy) + Math.hypot(p2x - p1x, p2y - p1y) + Math.hypot(ex - p2x, ey - p2y));
  var turnSpeed = Math.max(46, Math.min(130, (c.speed || 60) * 0.72));
  var dur = Math.max(0.88, Math.min(1.95, estLen / turnSpeed));

  c.turn = { t: 0, dur: dur, x0: fx, y0: fy, p1x: p1x, p1y: p1y, p2x: p2x, p2y: p2y, x1: ex, y1: ey,
             newDir: nd, newRoad: newRoad, newPos: newPos, key: inter.key, speed: estLen / dur };
}
function setCarLights(c, braking, planDir, hazard){
  var ud = c.mesh.userData; if (!ud.brakeMat) return;
  ud.brakeMat.color.setHex(braking ? 0xff2418 : 0x5a1210);
  var blinkOn = (cityTime * 2.2) % 1 < 0.55, lOn = false, rOn = false;
  if (c.turn){ lOn = c.turn.newDir === (c.dir + 3) % 4 && blinkOn; rOn = c.turn.newDir === (c.dir + 1) % 4 && blinkOn; }
  else if (hazard){ lOn = blinkOn; rOn = blinkOn; }
  else if (planDir !== null && planDir !== undefined){
    lOn = planDir === (c.dir + 3) % 4 && blinkOn;
    rOn = planDir === (c.dir + 1) % 4 && blinkOn;
  }
  ud.indLMat.color.setHex(lOn ? 0xffa726 : 0x4a2c08);
  ud.indRMat.color.setHex(rOn ? 0xffa726 : 0x4a2c08);
}
var _crossingHumans = [];
function updateTraffic(dt){
  if (!S || !S.traffic) return;
  var outbreak = S.outbreakStarted;
  _crossingHumans.length = 0;
  for (var chi = 0; chi < S.humans.length; chi++){
    if (S.humans[chi].crossing) _crossingHumans.push(S.humans[chi]);
  }
  for (var i = S.traffic.length - 1; i >= 0; i--){
    var c = S.traffic[i];
    var ahead = null;
    if (outbreak && c.flee === null && !c.turn){
      c.flee = Math.random() < 0.55;
      if (c.flee) c.baseSpeed = Math.min(235, c.baseSpeed * 2.15);
      else c.state = 'abandoning';
    }
    if (c.turn){
      var tn = c.turn;
      var tCa = c._ca !== undefined ? c._ca : Math.cos(c.angle || 0);
      var tSa = c._sa !== undefined ? c._sa : Math.sin(c.angle || 0);
      var tBlk = _trafficBlockedAhead(c, c.x, c.y, tCa, tSa, 22, 12.5);
      if (tBlk && tBlk.gap < 14){
        c.speed = 0; c.brake = true;
        c.blockedT = (c.blockedT || 0) + dt;
        setCarLights(c, true, null, false);
        if (c.blockedT >= 4.2){
          if (c.driverGone){ removeMesh(c); S.traffic.splice(i, 1); continue; }
          _relocateTrafficCar(c);
        }
        continue;
      }
      c.blockedT = 0; c._unstuckTried = false;
      tn.t += dt / tn.dur;
      var k = Math.min(1, tn.t), u = 1 - k;
      var u2 = u * u, k2 = k * k;
      c.x = u2 * u * tn.x0 + 3 * u2 * k * tn.p1x + 3 * u * k2 * tn.p2x + k2 * k * tn.x1;
      c.y = u2 * u * tn.y0 + 3 * u2 * k * tn.p1y + 3 * u * k2 * tn.p2y + k2 * k * tn.y1;
      var tdx = 3 * u2 * (tn.p1x - tn.x0) + 6 * u * k * (tn.p2x - tn.p1x) + 3 * k2 * (tn.x1 - tn.p2x);
      var tdy = 3 * u2 * (tn.p1y - tn.y0) + 6 * u * k * (tn.p2y - tn.p1y) + 3 * k2 * (tn.y1 - tn.p2y);
      if (tdx * tdx + tdy * tdy > 1e-6) c.angle = Math.atan2(tdy, tdx);
      c.speed = tn.speed;
      setCarLights(c, false, null, false);
      if (k >= 1){
        c.dir = tn.newDir; c.roadIdx = tn.newRoad; c.pos = tn.newPos; c.pull = 0;
        c.clearedKey = tn.key; c.passedKey = tn.key; c.planKey = null; c.planDir = null; c.turn = null;
        var xy2 = carLaneXY(c); c.x = xy2.x; c.y = xy2.y; c.angle = dirAngle(c.dir);
      }
      c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      _nudgePedOutOfCar(c);
      continue;
    }
    var desired = c.baseSpeed, stopAt = null, waitingCtrl = false, blockedByObstacle = false, fBlkGap = null;
    if (c.stunT > 0){
      c.stunT = Math.max(0, c.stunT - dt);
      desired = 0;
      c.speed = 0;
      c.brake = true;
      setCarLights(c, true, null, true);
      continue;
    }
    if (c.state === 'abandoning' || c.state === 'abandoned'){
      desired = 0;
      c.pull = Math.min(28, (c.pull || 0) + dt * 16);
      if (c.state === 'abandoning' && c.speed < 3 && c.pull >= 27){
        c.state = 'abandoned';
        /* Driver gets out and flees on foot — the hidden driver becomes
           a foot civilian, so the person count does not change. */
        if (!c.driverGone){
          c.driverGone = true;
          var dxy = carLaneXY(c);
          spawnHuman('civ', { x: dxy.x + 28, y: dxy.y + 18 });
          var nh = S.humans[S.humans.length - 1];
          if (nh) nh.panicT = 4;
        }
      }
    } else {
      var fleeing = outbreak && c.flee;
      ahead = nextInterAhead(c);
      if (ahead && ahead.inter){
        var inter = ahead.inter;
        if ((ahead.delta < 210 && c.planKey !== inter.key) || (c.planKey === inter.key && c.planDir !== null && !isCarDirAllowedAtInter(inter, c.planDir))){
          c.planKey = inter.key;
          var straightOk = isCarDirAllowedAtInter(inter, c.dir);
          var leftD = (c.dir + 3) % 4, rightD = (c.dir + 1) % 4;
          var turns = [];
          if (isCarDirAllowedAtInter(inter, leftD)) turns.push(leftD);
          if (isCarDirAllowedAtInter(inter, rightD)) turns.push(rightD);
          var rr = Math.random();
          if (straightOk && (!turns.length || rr < 0.55)) c.planDir = c.dir;
          else if (turns.length) c.planDir = turns[Math.floor(Math.random() * turns.length)];
          else c.planDir = c.dir;
        }
        if (!fleeing && ahead.delta > 4){
          var axis = (c.dir === 0 || c.dir === 2) ? 'EW' : 'NS';
          var stopDist = ahead.delta - (SW_OFF + SW_W / 2 + 30);
          if (inter.type === 'light'){
            var ls = lightState(axis, inter);
            if (ls === 'red' || (ls === 'yellow' && stopDist > 20)){ stopAt = stopDist; if (stopDist <= 3) waitingCtrl = true; }
          } else if (c.clearedKey !== inter.key){ stopAt = stopDist; if (stopDist <= 3) waitingCtrl = true; }
        }
        if (!fleeing && _crossingHumans.length){
          for (var pi = 0; pi < _crossingHumans.length; pi++){
            var ph = _crossingHumans[pi];
            var along = (c.dir === 0 || c.dir === 2) ? ph.x : ph.y;
            var lat = (c.dir === 0 || c.dir === 2) ? ph.y : ph.x;
            var myLat = (c.dir === 0 || c.dir === 2) ? c.y : c.x;
            var pd = (along - c.pos) * dirSign(c.dir);
            if (pd > 2 && pd < ROAD_HALF + 68 && Math.abs(lat - myLat) < ROAD_HALF + 12){
              stopAt = Math.min(stopAt === null ? 1e9 : stopAt, pd - 28);
              waitingCtrl = true;
            }
          }
        }
        var mustTurnNow = !isCarDirAllowedAtInter(inter, c.dir);
        var wantsTurn = (c.planKey === inter.key && c.planDir !== null && c.planDir !== c.dir);
        if (c.passedKey !== inter.key){
          if (wantsTurn && (ahead.delta <= 56 || (mustTurnNow && ahead.delta <= 62))){
            if (c.speed > 3 || mustTurnNow || ahead.delta <= 14){
              c.passedKey = inter.key;
              startCarTurn(c, ahead);
              if (c.turn) continue;
            }
          } else if (!wantsTurn && (ahead.delta <= 2 || (mustTurnNow && ahead.delta <= 14))){
            c.passedKey = inter.key;
            c.clearedKey = inter.key;
          }
        }
      }
      for (var oi = 0; oi < S.traffic.length; oi++){
        if (oi === i) continue;
        var o = S.traffic[oi];
        if (o.turn || o.dir !== c.dir || o.roadIdx !== c.roadIdx) continue;
        if (o.state === 'abandoned' && (o.pull || 0) > 15) continue;
        var gap = (o.pos - c.pos) * dirSign(c.dir);
        if (gap > 0 && gap < 60){
          if (gap < 36){ desired = 0; if (!outbreak) waitingCtrl = true; } else desired = Math.min(desired, o.speed * 0.8);
          if (stopAt === null && gap < 48) stopAt = gap - 30;
        }
      }
      if (S.roadblocks && S.roadblocks.length){
        for (var rbi = 0; rbi < S.roadblocks.length; rbi++){
          var rbl = S.roadblocks[rbi];
          var rAl = (c.dir === 0 || c.dir === 2) ? rbl.x : rbl.y;
          var rLat = (c.dir === 0 || c.dir === 2) ? rbl.y : rbl.x;
          var myLat2 = (c.dir === 0 || c.dir === 2) ? c.y : c.x;
          var rgap = (rAl - c.pos) * dirSign(c.dir);
          if (rgap > 0 && rgap < 130 && Math.abs(rLat - myLat2) < 90){
            if (rgap < 70){ desired = 0; blockedByObstacle = true; }
            stopAt = Math.min(stopAt === null ? 1e9 : stopAt, rgap - 62);
          }
        }
      }
      if (S.wrecks && S.wrecks.length){
        for (var wki = 0; wki < S.wrecks.length; wki++){
          var wkl = S.wrecks[wki];
          var wAl = (c.dir === 0 || c.dir === 2) ? wkl.x : wkl.y;
          var wLat = (c.dir === 0 || c.dir === 2) ? wkl.y : wkl.x;
          var myLat3 = (c.dir === 0 || c.dir === 2) ? c.y : c.x;
          var latLim = (c.dir === 0 || c.dir === 2 ? wkl.ay : wkl.ax) + 18;
          var alHalf = (c.dir === 0 || c.dir === 2) ? wkl.ax : wkl.ay;
          var wgap = (wAl - c.pos) * dirSign(c.dir);
          if (wgap > 0 && wgap < 135 && Math.abs(wLat - myLat3) < latLim){
            if (wgap < alHalf + 40){ desired = 0; blockedByObstacle = true; }
            stopAt = Math.min(stopAt === null ? 1e9 : stopAt, wgap - (alHalf + 30));
          }
        }
      }
      var fBlk = _trafficBlockedAhead(c, c.x, c.y, c._ca !== undefined ? c._ca : Math.cos(c.angle || 0), c._sa !== undefined ? c._sa : Math.sin(c.angle || 0), 42, 12.5);
      if (fBlk){
        fBlkGap = fBlk.gap;
        if (fBlk.gap < 18) desired = 0;
        else desired = Math.min(desired, Math.max(8, fBlk.speed * 0.85));
        stopAt = Math.min(stopAt === null ? 1e9 : stopAt, Math.max(0, fBlk.gap - 4));
      }
      if (stopAt !== null){
        if (stopAt <= 2) desired = 0;
        else desired = Math.min(desired, Math.max(0, stopAt * 1.6));
      }
    }
    if (c.state === 'drive' && desired === 0 && stopAt !== null && stopAt <= 3 && !(outbreak && c.flee)){
      var ah2 = nextInterAhead(c);
      if (ah2 && ah2.inter && ah2.inter.type === 'stop' && c.clearedKey !== ah2.inter.key){
        c.stopWait += dt;
        if (c.stopWait > 0.85){ c.clearedKey = ah2.inter.key; c.stopWait = 0; }
      }
    } else if (desired > 0) c.stopWait = 0;
    var lim = (c.dir === 0 || c.dir === 2) ? WORLD.w : WORLD.h;
    if (c.state === 'drive' && !waitingCtrl && desired <= 2 && c.speed < 4 &&
        (blockedByObstacle || (fBlkGap !== null && fBlkGap < 18) || stopAt === null)){
      c.blockedT = (c.blockedT || 0) + dt;
      if (c.blockedT >= 1.8 && !c._unstuckTried){
        c._unstuckTried = true;
        var rBlk = _trafficBlockedAhead(c, c.x, c.y, -(c._ca || 1), -(c._sa || 0), 28, 12.5);
        if (!rBlk && c.pos > 72 && c.pos < lim - 72){
          c.pos -= dirSign(c.dir) * 20;
          c.planKey = null;
          var rxy = carLaneXY(c); c.x = rxy.x; c.y = rxy.y;
        }
      }
      if (c.blockedT >= 4.2){
        if (c.driverGone){ removeMesh(c); S.traffic.splice(i, 1); continue; }
        if (_relocateTrafficCar(c)) continue;
      }
    } else {
      c.blockedT = 0;
      c._unstuckTried = false;
    }
    var rate = desired < c.speed ? 150 : 55;
    c.speed += Math.max(-rate * dt, Math.min(rate * dt, desired - c.speed));
    if (c.speed < 0.5 && desired === 0) c.speed = 0;
    c.brake = desired < c.speed - 3 || (desired === 0 && c.speed > 2);
    var step = c.speed * dt;
    if (stopAt !== null && desired === 0 && step > Math.max(0, stopAt)) step = Math.max(0, stopAt);
    c.pos += dirSign(c.dir) * step;
    if (c.pos > lim - 30){ c.pos = 36; c.planKey = null; c.passedKey = null; c.clearedKey = null; }
    if (c.pos < 30){ c.pos = lim - 36; c.planKey = null; c.passedKey = null; c.clearedKey = null; }
    var xy3 = carLaneXY(c); c.x = xy3.x; c.y = xy3.y;
    c.angle = dirAngle(c.dir);
    c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
    _nudgePedOutOfCar(c);
    setCarLights(c, c.brake,
      (ahead && ahead.inter && c.planKey === ahead.inter.key && ahead.delta < 150) ? c.planDir : null,
      c.state === 'abandoned');
    if (outbreak && c.flee && c.state === 'drive'){
      c.honkCd -= dt;
      if (c.honkCd <= 0){ c.honkCd = 2.5 + Math.random() * 4; if (dist(c, S.player) < 380) playCarHonkSound(); }
    }
  }
}

function randPos(){
  for (var k = 0; k < 20; k++){
    var x = 60 + Math.random()*(WORLD.w-120), y = 60 + Math.random()*(WORLD.h-120);
    if (!collide(x, y, 20)) return { x: x, y: y };
  }
  return { x: 200, y: 200 };
}
function spawnHuman(kind, atPos, sergeant){
  var p = atPos ? freeNear(atPos.x, atPos.y, 18) : randPos();
  var base = { x: p.x, y: p.y, kind: kind, dir: Math.random()*Math.PI*2, wt: Math.random()*2,
    walk: Math.random()*6, shotCd: 1 + Math.random()*1.5, burstLeft: 0, burstTick: 0, meleeCd: 0, mesh: null,
    panicT: 0, screamCd: 0, sawPanic: false };
  if (kind === 'civ'){ base.r = 13; base.hp = 20; base.maxhp = 20; base.speed = 62; base.color = CIV_COLORS[Math.floor(Math.random()*CIV_COLORS.length)];
    base.mesh = makeNpcFigure('unarmed'); base.skin='unarmed'; }
  if (kind === 'police'){ base.r = 14; base.hp = 45; base.maxhp = 45; base.speed = 96; base.color = 0x2b50aa;
    base.mesh = makeNpcFigure('mp'); base.skin='mp'; }
  if (kind === 'swat'){ base.r = 14; base.hp = 65; base.maxhp = 65; base.speed = 100; base.color = 0x2a2e36;
    base.mesh = makeNpcFigure('mp'); base.skin='mp'; }
  if (kind === 'mil'){ base.r = 15; base.hp = 85; base.maxhp = 85; base.speed = 104; base.color = 0x5a6248;
    base.mesh = makeNpcFigure(sergeant?'sergeant':'soldier'); base.skin=sergeant?'sergeant':'soldier'; base.sergeant = !!sergeant; }
  clampWorld(base, base.r);
  if (atPos && atPos.park){ base.inPark = true; base.parkRect = atPos.parkRect || PARK; base.parkTx = base.x; base.parkTy = base.y; base.parkWt = 0; }
  else if ((kind === 'civ' || kind === 'police' || kind === 'mil') && !(atPos && atPos.foot)) initPed(base);
  var hb = makeHpBar(1.2); hb.position.y = 2.15; base.mesh.add(hb); base.hpBar = hb;
  scene.add(base.mesh);
  S.humans.push(base);
}
/* ============================================================
   SIDEWALK PEDESTRIANS — on a calm day civilians and patrol
   officers walk the sidewalks block to block. At each corner they
   go straight (across the crosswalk, only on a walk signal),
   turn the corner, or turn back. The instant the outbreak starts
   this is abandoned and they scatter (see updateHumans).
   ============================================================ */
function initPed(h){
  var bi = 0, bd = 1e9, bj = 0, hd = 1e9, i, d;
  for (i = 0; i < ROAD_XS.length; i++){ d = Math.abs(h.x - ROAD_XS[i]); if (d < bd){ bd = d; bi = i; } }
  for (i = 0; i < ROAD_YS.length; i++){ d = Math.abs(h.y - ROAD_YS[i]); if (d < hd){ hd = d; bj = i; } }
  if (bd < hd && !(ROAD_XS[bi] === 1500 && h.y > 600 && h.y < 1020)){ h.pAxis = 'V'; h.pRoad = bi; h.pSide = h.x >= ROAD_XS[bi] ? 1 : -1; h.pPos = h.y; }
  else { h.pAxis = 'H'; h.pRoad = bj; h.pSide = h.y >= ROAD_YS[bj] ? 1 : -1; h.pPos = h.x; }
  h.pDir = Math.random() < .5 ? 1 : -1;
  h.pPlan = null; h.pAction = null; h.waitT = 0; h.crossing = false;
  snapPed(h);
}
function snapPed(h){
  if (h.pAxis === 'V'){ h.x = ROAD_XS[h.pRoad] + h.pSide * SW_OFF; h.y = h.pPos; h.dir = h.pDir > 0 ? Math.PI / 2 : -Math.PI / 2; }
  else { h.y = ROAD_YS[h.pRoad] + h.pSide * SW_OFF; h.x = h.pPos; h.dir = h.pDir > 0 ? 0 : Math.PI; }
}
/* Park strollers: on a calm day they wander between spots inside
   their park (Elmwood or Willow) — paths, pond side, playground —
   instead of using the sidewalks. freeNear keeps their targets out
   of the pond/fountain. */
function parkPedUpdate(h, dt){
  h.parkWt -= dt;
  var dx = h.parkTx - h.x, dy = h.parkTy - h.y, d = Math.sqrt(dx * dx + dy * dy);
  if (d < 14 || h.parkWt <= 0){
    var pr = h.parkRect || PARK;
    var np = freeNear(pr.x + 36 + Math.random() * (pr.w - 72), pr.y + 36 + Math.random() * (pr.h - 72), 16);
    h.parkTx = np.x; h.parkTy = np.y; h.parkWt = 7 + Math.random() * 6;
    return;
  }
  moveEntity(h, h.parkTx, h.parkTy, h.speed * 0.55, dt);
}
function calmPedUpdate(h, dt){
  if (h.waitT > 0){ h.waitT -= dt; snapPed(h); return; }
  if (Math.random() < dt * 0.012){ h.waitT = 1 + Math.random() * 1.8; return; }
  var speed = h.kind === 'police' ? 41 : 33;
  var list = h.pAxis === 'V' ? ROAD_YS : ROAD_XS;
  var lim = h.pAxis === 'V' ? WORLD.h : WORLD.w;
  var best = null, bd = 1e9, bi = -1;
  for (var i = 0; i < list.length; i++){
    var delta = (list[i] - h.pPos) * h.pDir;
    if (delta > -SW_OFF - 12 && delta < bd){ bd = delta; best = list[i]; bi = i; }
  }
  var inter = best !== null ? (h.pAxis === 'V' ? findInter(ROAD_XS[h.pRoad], best) : findInter(best, ROAD_YS[h.pRoad])) : null;
  if (inter){
    if (bd < 160 && bd > -6 && h.pPlan !== inter.key){
      h.pPlan = inter.key;
      var r = Math.random();
      h.pAction = r < 0.58 ? 'straight' : (r < 0.88 ? 'turn' : 'reverse');
      if (h.pAxis === 'V' && ROAD_XS[h.pRoad] === 1500 && ((best === 600 && h.pDir === 1) || (best === 1020 && h.pDir === -1)) && h.pAction === 'straight'){
        h.pAction = r < 0.7 ? 'turn' : 'reverse';
      }
      if (h.pAxis === 'H' && best === 1500 && ((ROAD_YS[h.pRoad] === 600 && h.pSide === 1) || (ROAD_YS[h.pRoad] === 1020 && h.pSide === -1)) && h.pAction === 'turn'){
        h.pAction = 'straight';
      }
      if (inter.type === 'stop' && h.pAction === 'straight') h.waitT = Math.max(h.waitT, 0.45);
    }
    if (h.pAction === 'turn' && bd <= SW_OFF && bd >= -2){
      var oldRoadCoord = h.pAxis === 'V' ? ROAD_XS[h.pRoad] : ROAD_YS[h.pRoad];
      var newPos = oldRoadCoord + h.pSide * SW_OFF;
      var newSide = -h.pDir;
      h.pRoad = bi; h.pAxis = h.pAxis === 'V' ? 'H' : 'V';
      h.pSide = newSide; h.pPos = newPos; h.pDir = Math.random() < .5 ? 1 : -1;
      h.pAction = null; snapPed(h); return;
    }
    if (h.pAction === 'reverse' && bd <= SW_OFF + 4 && bd >= -2){
      h.pDir *= -1; h.pAction = null; snapPed(h); return;
    }
    if (h.pAction === 'straight'){
      var enter = ROAD_HALF + 8;
      if (!h.crossing && bd <= enter && bd >= -2){
        if (walkAllowed(h.pAxis === 'V' ? 'NS' : 'EW', inter)) h.crossing = true;
        else { h.pPos = best - h.pDir * enter; snapPed(h); return; }
      }
      if (h.crossing && bd < -enter){ h.crossing = false; h.pAction = null; }
    }
  }
  h.pPos += h.pDir * speed * dt;
  h.walk += dt * 7.5;
  if (h.pPos < 90){ h.pPos = 90; h.pDir = 1; }
  if (h.pPos > lim - 90){ h.pPos = lim - 90; h.pDir = -1; }
  snapPed(h);
  if (collide(h.x, h.y, h.r) || h.x < h.r || h.x > WORLD.w - h.r || h.y < h.r || h.y > WORLD.h - h.r){
    clampWorld(h, h.r);
  }
}

/* ============================================================
   RESPONSE VEHICLES — the challenge escalates with the threat
   level. Threat 1 (police responding): police SQUAD CARS roll
   in, pull up to the horde (or the player), stop, and put TWO
   OFFICERS out on foot to fight — they never shoot from the car.
   Threat 2: military JEEPS join in — open-top, with a standing
   GUNNER in the back who shoots at the player character AND the
   zombies. Threat 3 (severe): more jeeps and squad cars.
   There are NO tanks in this game.
   Both vehicle types carry a crew that can be TURNED: press
   INFECT beside one, or land an Infector's Biomass grenade on
   one, and it stops dead while its whole crew climbs out as
   zombies — two officers from a squad car, the driver AND the
   gunner from a jeep (see infectVehicleCrew).
   ============================================================ */
var _squadShared = null;
function getSquadShared(){
  if (_squadShared) return _squadShared;
  var doorG = new THREE.BoxGeometry(1.15, 0.34, 0.03);
  _squadShared = {
    doorMat: new THREE.MeshStandardMaterial({ color: 0xdfe5ea, roughness: .4, metalness: .3 }),
    barMat: new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: .6 }),
    doorsGeo: _mergeParts([
      _bakePart(doorG.clone(), -0.05, 0.5, -0.57),
      _bakePart(doorG.clone(), -0.05, 0.5,  0.57)
    ]),
    barBaseGeo: _bakePart(new THREE.BoxGeometry(0.85, 0.07, 0.3), -0.1, 1.24, 0),
    barBulbGeo: new THREE.BoxGeometry(0.36, 0.13, 0.26)
  };
  return _squadShared;
}
function makeSquadCarMesh(){
  var grp = makeCar(0x1d2a4a);
  var ss = getSquadShared();
  grp.add(new THREE.Mesh(ss.doorsGeo, ss.doorMat));
  grp.add(new THREE.Mesh(ss.barBaseGeo, ss.barMat));
  var redMat = new THREE.MeshBasicMaterial({ color: 0xff2d20 });
  var blueMat = new THREE.MeshBasicMaterial({ color: 0x2d6bff });
  var rl = new THREE.Mesh(ss.barBulbGeo, redMat);
  rl.position.set(-0.1, 1.34, -0.14); grp.add(rl);
  var bl = new THREE.Mesh(ss.barBulbGeo, blueMat);
  bl.position.set(-0.1, 1.34, 0.14); grp.add(bl);
  grp.userData.barMats = [redMat, blueMat];
  return grp;
}
/* Signed-off Studio military jeep (Dec 20 2026) ported intact:
   army brownish-green olive drab #3d3e21, white circle-star hood,
   seated driver, standing rear gunner + rotating turret, spinning wheels.
   Source: assets/zone3/military-jeep/ (buildJeep.ts/buildSoldiers.ts). */
var _jeepShared = null;
function getJeepShared(){
  if (_jeepShared) return _jeepShared;
  function cnv(w,h,fn){ var c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h);
    var t=new THREE.CanvasTexture(c); return t; }
  var camoTex = cnv(128,128,function(g){ g.fillStyle='#3a3d28'; g.fillRect(0,0,128,128);
    var cols=['#2e3018','#4a4830','#241e10','#55523a','#363a22'];
    for(var i=0;i<70;i++){ g.fillStyle=cols[i%cols.length]; g.beginPath();
      g.ellipse((i*37)%128,(i*53)%128,8+(i%5)*5,5+(i%4)*4,i,0,7); g.fill(); } });
  camoTex.wrapS=camoTex.wrapT=THREE.RepeatWrapping;
  var starTex = cnv(256,256,function(g){ g.clearRect(0,0,256,256); g.strokeStyle='#fafaf5'; g.lineWidth=13;
    g.beginPath(); g.arc(128,128,104,0,7); g.stroke(); g.fillStyle='#fafaf5'; g.beginPath();
    for(var i=0;i<10;i++){ var r=i%2?42:102, a=-Math.PI/2+i*Math.PI/5;
      var x=128+Math.cos(a)*r, y=128+Math.sin(a)*r; if(i===0)g.moveTo(x,y); else g.lineTo(x,y); }
    g.closePath(); g.fill(); });
  _jeepShared = {
    olive: new THREE.MeshStandardMaterial({ color: 0x3d3e21, roughness: .9, metalness: .08 }),
    oliveDark: new THREE.MeshStandardMaterial({ color: 0x2c2d17, roughness: .88, metalness: .12 }),
    chassis: new THREE.MeshStandardMaterial({ color: 0x262924, roughness: .65, metalness: .52 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: .92 }),
    rim: new THREE.MeshStandardMaterial({ color: 0x464827, roughness: .7, metalness: .3 }),
    rimDark: new THREE.MeshStandardMaterial({ color: 0x252725, roughness: .6, metalness: .4 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd9edf7, roughness: .15, metalness: .2, transparent: true, opacity: .5 }),
    seat: new THREE.MeshStandardMaterial({ color: 0x6f6741, roughness: .95 }),
    light: new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0c0, emissiveIntensity: .5 }),
    camo: new THREE.MeshStandardMaterial({ map: camoTex, roughness: .95 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd9aa7d, roughness: .65 }),
    boot: new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: .85 }),
    gun: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .34, metalness: .78 }),
    gunDark: new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: .46, metalness: .68 }),
    star: new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false }),
    flash: new THREE.MeshBasicMaterial({ color: 0xffc845, transparent: true, opacity: .95 })
  };
  return _jeepShared;
}
function _jeepBox(parent,mat,w,h,d,x,y,z,rz){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); if(rz)m.rotation.z=rz; m.castShadow=true; parent.add(m); return m; }
function _jeepSoldierHead(parent,js,x,y,z){
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.145,14,12),js.skin);
  head.scale.set(0.92,1.05,0.95); head.position.set(x,y,z); parent.add(head);
  var helm=new THREE.Mesh(new THREE.SphereGeometry(0.165,14,10,0,Math.PI*2,0,Math.PI*0.55),js.oliveDark);
  helm.position.set(x,y+0.035,z); parent.add(helm);
  var brim=new THREE.Mesh(new THREE.CylinderGeometry(0.185,0.185,0.025,16),js.oliveDark);
  brim.position.set(x,y+0.045,z); parent.add(brim);
  /* eyes + mouth on +X face */
  [-0.05,0.05].forEach(function(dz){ var e=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.035,0.045),
    new THREE.MeshBasicMaterial({color:0x141414})); e.position.set(x+0.13,y+0.01,z+dz); parent.add(e); });
  var mouth=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.018,0.07),
    new THREE.MeshBasicMaterial({color:0x6b3a2a})); mouth.position.set(x+0.135,y-0.07,z); parent.add(mouth);
}
function _jeepArm(parent,js,x,y,z,rz,rx,len){
  var a=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.05,len||0.42,8),js.camo);
  a.position.set(x,y,z); a.rotation.z=rz||0; if(rx)a.rotation.x=rx; parent.add(a); return a;
}
function makeJeepMesh(){
  var js=getJeepShared();
  var grp=new THREE.Group();
  /* chassis + tub + hood (forward = +X, as game vehicles) */
  _jeepBox(grp,js.chassis,2.45,0.16,1.18,0,0.42,0);
  _jeepBox(grp,js.olive,2.55,0.42,1.34,-0.05,0.68,0);
  _jeepBox(grp,js.olive,0.95,0.34,1.16,0.88,0.82,0);           /* hood block */
  _jeepBox(grp,js.olive,0.98,0.07,1.2,0.88,1.0,0);             /* hood top */
  var star=new THREE.Mesh(new THREE.PlaneGeometry(0.82,0.82),js.star);
  star.rotation.set(-Math.PI/2,0,-Math.PI/2); star.position.set(0.88,1.045,0); star.renderOrder=2; grp.add(star);
  /* grille + headlights + bumper */
  _jeepBox(grp,js.oliveDark,0.08,0.52,1.16,1.38,0.72,0);
  for(var gi=-3;gi<=3;gi++) _jeepBox(grp,js.olive,0.05,0.4,0.045,1.43,0.72,gi*0.14);
  [-0.48,0.48].forEach(function(z){ var hl=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.07,12),js.light);
    hl.rotation.z=Math.PI/2; hl.position.set(1.44,0.86,z); grp.add(hl); });
  _jeepBox(grp,js.chassis,0.12,0.14,1.3,1.46,0.4,0);
  /* fenders */
  [-0.72,0.72].forEach(function(z){ _jeepBox(grp,js.olive,0.85,0.07,0.3,0.9,0.92,z);
    _jeepBox(grp,js.olive,0.9,0.07,0.26,-0.88,0.92,z); });
  /* windshield frame + glass */
  var shield=new THREE.Group(); shield.position.set(0.38,0.92,0); shield.rotation.z=-0.1; grp.add(shield);
  _jeepBox(shield,js.olive,0.06,0.58,0.07,0,0.29,-0.62); _jeepBox(shield,js.olive,0.06,0.58,0.07,0,0.29,0.62);
  _jeepBox(shield,js.olive,0.06,0.07,1.3,0,0.58,0); _jeepBox(shield,js.olive,0.06,0.07,1.3,0,0.02,0);
  _jeepBox(shield,js.glass,0.03,0.5,1.18,0,0.3,0);
  /* seats + rear bed walls */
  [-0.34,0.34].forEach(function(z){ _jeepBox(grp,js.seat,0.46,0.1,0.46,0.02,0.82,z);
    _jeepBox(grp,js.seat,0.1,0.48,0.46,-0.22,1.05,z); });
  _jeepBox(grp,js.olive,1.05,0.34,0.08,-0.82,0.95,-0.63);
  _jeepBox(grp,js.olive,1.05,0.34,0.08,-0.82,0.95,0.63);
  _jeepBox(grp,js.olive,0.08,0.42,1.34,-1.34,0.9,0);
  /* wheels: clean olive rims, aligned spokes, spin as rigid groups */
  var wheels=[];
  [[0.9,-0.66],[0.9,0.66],[-0.88,-0.66],[-0.88,0.66]].forEach(function(p){
    var wg=new THREE.Group(); wg.position.set(p[0],0.34,p[1]); grp.add(wg);
    var tire=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,20),js.tire);
    tire.rotation.x=Math.PI/2; tire.castShadow=true; wg.add(tire);
    var dish=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.26,16),js.rimDark);
    dish.rotation.x=Math.PI/2; wg.add(dish);
    for(var s=0;s<5;s++){ var sp=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.34,0.27),js.rim);
      sp.rotation.z=s*Math.PI*2/5; wg.add(sp); }
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.3,12),js.rimDark);
    hub.rotation.x=Math.PI/2; wg.add(hub);
    wheels.push(wg);
  });
  grp.userData.wheels=wheels;
  /* driver: seated camo soldier, hands to steering wheel */
  var driver=new THREE.Group(); driver.position.set(0.02,0.88,-0.34); grp.add(driver);
  _jeepBox(driver,js.camo,0.34,0.52,0.4,0,0.32,0);
  _jeepSoldierHead(driver,js,0.02,0.78,0);
  _jeepArm(driver,js,0.22,0.42,-0.24,1.15); _jeepArm(driver,js,0.22,0.42,0.24,1.15);
  [-0.12,0.12].forEach(function(z){ _jeepBox(driver,js.camo,0.42,0.13,0.14,0.2,0.02,z);
    _jeepBox(driver,js.boot,0.2,0.09,0.12,0.46,-0.16,z); });
  var sw=new THREE.Mesh(new THREE.TorusGeometry(0.19,0.028,8,20),js.chassis);
  sw.position.set(0.34,1.28,-0.34); sw.rotation.y=Math.PI/2; sw.rotation.x=0.25; grp.add(sw);
  grp.userData.driver=driver;
  /* turret: pedestal + standing gunner + M2-style gun, rotates to aim */
  var turret=new THREE.Group(); turret.position.set(-0.78,0.82,0); grp.add(turret);
  var base=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.28,0.08,16),js.gunDark);
  base.position.y=0.04; turret.add(base);
  var post=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.1,0.85,12),js.gunDark);
  post.position.set(0.18,0.48,0); turret.add(post);
  var gunner=new THREE.Group(); gunner.position.set(-0.22,0,0); turret.add(gunner);
  [-0.11,0.11].forEach(function(z){ _jeepBox(gunner,js.camo,0.15,0.62,0.15,0,0.36,z);
    _jeepBox(gunner,js.boot,0.24,0.09,0.13,0.04,0.05,z); });
  _jeepBox(gunner,js.camo,0.36,0.55,0.42,0,0.95,0);
  _jeepSoldierHead(gunner,js,0.02,1.42,0);
  _jeepArm(gunner,js,0.28,1.02,-0.24,1.25); _jeepArm(gunner,js,0.28,1.02,0.24,1.25);
  var gun=new THREE.Group(); gun.position.set(0.18,0.95,0); turret.add(gun);
  _jeepBox(gun,js.gun,0.62,0.16,0.15,0.1,0,0);
  _jeepBox(gun,js.gunDark,0.4,0.05,0.13,0.12,0.11,0);
  var barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.04,0.62,10),js.gunDark);
  barrel.rotation.z=Math.PI/2; barrel.position.set(0.68,0.02,0); gun.add(barrel);
  _jeepBox(gun,js.oliveDark,0.22,0.24,0.1,0.05,-0.18,0.14); /* ammo box */
  var flash=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.34,8),js.flash);
  flash.rotation.z=-Math.PI/2; flash.position.set(1.12,0.02,0); flash.visible=false; gun.add(flash);
  grp.userData.gunner=gunner;
  grp.userData.driverCrew=driver;
  grp.userData.gunnerTurret=turret;
  grp.userData.muzzleFlash=flash;
  return grp;
}
var _swatVanShared = null;
function getSwatVanShared(){
  if (_swatVanShared) return _swatVanShared;
  var wGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.22, 12);
  var sGeo = new THREE.BoxGeometry(2.05, 0.12, 0.03);
  var hGeo = new THREE.BoxGeometry(0.08, 0.14, 0.26);
  _swatVanShared = {
    hullMat: new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: .52, metalness: .45 }),
    trimMat: new THREE.MeshStandardMaterial({ color: 0x101318, roughness: .7, metalness: .35 }),
    glassMat: new THREE.MeshStandardMaterial({ color: 0x202c3a, roughness: .18, metalness: .45 }),
    stripeMat: new THREE.MeshStandardMaterial({ color: 0x9eb0c8, roughness: .4 }),
    wheelMat: new THREE.MeshStandardMaterial({ color: 0x121418, roughness: .9 }),
    headMat: new THREE.MeshBasicMaterial({ color: 0xffe9a8 }),
    hullCabGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(2.25, 1.05, 1.38), -0.22, 0.80, 0),
      _bakePart(new THREE.BoxGeometry(0.76, 0.84, 1.32), 1.18, 0.69, 0)
    ]),
    windshieldGeo: _bakePart(new THREE.BoxGeometry(0.10, 0.34, 1.18), 1.22, 0.90, 0, 1, 1, 1, 0, 0, -0.24),
    trimStaticGeo: _mergeParts([
      _bakePart(new THREE.BoxGeometry(0.22, 0.24, 1.44), 1.56, 0.36, 0),
      _bakePart(new THREE.BoxGeometry(0.32, 0.08, 0.94), 0.88, 1.36, 0)
    ]),
    stripesGeo: _mergeParts([
      _bakePart(sGeo.clone(), -0.20, 0.72, -0.70),
      _bakePart(sGeo.clone(), -0.20, 0.72,  0.70)
    ]),
    wheelsGeo: _mergeParts([[-0.95,-0.68],[0.95,-0.68],[-0.95,0.68],[0.95,0.68]].map(function(p){
      return _bakePart(wGeo.clone(), p[0], 0.30, p[1], 1, 1, 1, Math.PI / 2);
    })),
    headsGeo: _mergeParts([
      _bakePart(hGeo.clone(), 1.57, 0.54, -0.44),
      _bakePart(hGeo.clone(), 1.57, 0.54,  0.44)
    ]),
    barBulbGeo: new THREE.BoxGeometry(0.28, 0.13, 0.38),
    doorGeoL: _bakePart(new THREE.BoxGeometry(0.07, 0.88, 0.64), 0, 0, 0.33),
    doorGeoR: _bakePart(new THREE.BoxGeometry(0.07, 0.88, 0.64), 0, 0, -0.33)
  };
  return _swatVanShared;
}
function makeSwatVanMesh(){
  var sv = getSwatVanShared();
  var grp = new THREE.Group();
  grp.add(new THREE.Mesh(sv.hullCabGeo, sv.hullMat));
  grp.add(new THREE.Mesh(sv.windshieldGeo, sv.glassMat));
  grp.add(new THREE.Mesh(sv.trimStaticGeo, sv.trimMat));
  grp.add(new THREE.Mesh(sv.stripesGeo, sv.stripeMat));
  grp.add(new THREE.Mesh(sv.wheelsGeo, sv.wheelMat));
  grp.add(new THREE.Mesh(sv.headsGeo, sv.headMat));
  var redMat = new THREE.MeshBasicMaterial({ color: 0xff2d20 });
  var blueMat = new THREE.MeshBasicMaterial({ color: 0x2d6bff });
  var rl = new THREE.Mesh(sv.barBulbGeo, redMat);
  rl.position.set(0.88, 1.44, -0.24); grp.add(rl);
  var bl = new THREE.Mesh(sv.barBulbGeo, blueMat);
  bl.position.set(0.88, 1.44, 0.24); grp.add(bl);
  grp.userData.barMats = [redMat, blueMat];
  var doorL = new THREE.Group(); doorL.position.set(-1.35, 0.78, -0.66); grp.add(doorL);
  doorL.add(new THREE.Mesh(sv.doorGeoL, sv.trimMat));
  var doorR = new THREE.Group(); doorR.position.set(-1.35, 0.78, 0.66); grp.add(doorR);
  doorR.add(new THREE.Mesh(sv.doorGeoR, sv.trimMat));
  grp.userData.doorL = doorL;
  grp.userData.doorR = doorR;
  return grp;
}
var VEH_STATS = {
  /* Vehicle health vs the Brute: the Brute's slam deals 130, so
     health sits in the band where TWO slams leave the vehicle alive and
     exactly THREE destroy it — squad 300, swatvan 320, jeep 390. */
  squad:   { hp: 300, r: 30, speed: 118, range: 178, dmg: 2,  cd: 1.3,  big: false, label: 'SQUAD CAR',     color: '#9fc2ff', barW: 1.9, barY: 2.1,  lblY: 2.45 },
  swatvan: { hp: 320, r: 34, speed: 108, range: 185, dmg: 3,  cd: 1.4,  big: false, label: 'SWAT VAN',      color: '#cbd5e1', barW: 2.2, barY: 2.55, lblY: 2.95 },
  jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6, /* Aaron 2026-12-23: jeep gunner damage 5->6, burst stays 6 */  cd: 1.35, big: false, label: 'JEEP · GUNNER', color: '#ffd9a0', barW: 2.0, barY: 2.3,  lblY: 2.7  }
};
function countVehicles(kind){
  var n = 0;
  for (var i = 0; i < S.vehicles.length; i++) if (S.vehicles[i].kind === kind) n++;
  return n;
}
function spawnVehicle(kind, atPos, meta){
  kind = kind || 'squad';
  meta = meta || {};
  var st = VEH_STATS[kind];
  var edge = Math.floor(Math.random()*4);
  var crewCount = meta.crewCount !== undefined ? meta.crewCount : 0;
  var vExt = VEH_HALF_EXTENTS[kind] || VEH_HALF_EXTENTS.squad;
  var v = {
    isVeh: true, r: st.r, hl: vExt.hl, hw: vExt.hw, hp: st.hp, maxhp: st.hp, speed: st.speed, angle: 0, moveDir: 0, aimAngle: 0, _ca: 1, _sa: 0,
    shotCd: 0.45, burstLeft: 0, burstTick: 0, kind: kind, mesh: null,
    crewCount: crewCount, officersInside: meta.officersInside !== undefined ? meta.officersInside : (kind === 'swatvan' ? Math.max(0, crewCount - 1) : crewCount),
    deployed: false, doorsOpen: false, parked: false, patrolDir: Math.random() * Math.PI * 2, patrolT: 0
  };
  if (atPos){ v.x = atPos.x; v.y = atPos.y; }
  else if (edge === 0){ v.x = 80; v.y = Math.random()*WORLD.h; }
  else if (edge === 1){ v.x = WORLD.w-80; v.y = Math.random()*WORLD.h; }
  else if (edge === 2){ v.x = Math.random()*WORLD.w; v.y = 80; }
  else { v.x = Math.random()*WORLD.w; v.y = WORLD.h-80; }
  v.mesh = makeVehicleSkeleton(kind === 'jeep' ? 'jeep' : 'mp'); v.skin = kind === 'jeep' ? 'jeep' : 'mp';
  if (crewCount <= 0 && v.mesh && v.mesh.userData && v.mesh.userData.gunner) v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
  scene.add(v.mesh);
  var lbl = makeLabelSprite(st.label, st.color); lbl.position.y = st.lblY; v.mesh.add(lbl);
  var hb = makeHpBar(st.barW); hb.position.y = st.barY; v.mesh.add(hb); v.hpBar = hb;
  S.vehicles.push(v);
  if (!meta.silent){
    playVehicleSpawnSound(kind);
  }
  return v;
}
function makeZombieMeshFor(cls){
  if (cls === 'brutal'){ var b = makeBrutalMesh();
    var l1 = makeLabelSprite('BRUTE', '#ff8a7a'); l1.position.y = 3.55; b.add(l1); return b; }
  if (cls === 'infector'){ var l = makeInfectorMesh();
    var l2 = makeLabelSprite('INFECTOR', '#a8ff6b'); l2.position.y = 2.55; l2.scale.set(2.6, .65, 1); l.add(l2); return l; }
  if (cls === 'runner'){ var r = makeStriderMesh();
    var l3 = makeLabelSprite('RUNNER', '#ffe27a'); l3.position.y = 2.42; l3.scale.set(2.4, .6, 1); r.add(l3); return r; }
  if (cls === 'mutator'){ var mut = buildMutator(getMutatorTextures());
    var l4 = makeLabelSprite('MUTATOR', '#5cffb0'); l4.position.y = 2.45; l4.scale.set(2.5, .62, 1); mut.group.add(l4);
    mut.group.userData.mutatorCtrl = mut; return mut.group; }
  return makeStandardZombieMesh();
}
var ZOMBIE_SPEEDS = {
  standard: { base: 72, chase: 149, lunge: 240 },
  infector: { base: 85 },
  runner:   { base: 164, leap: 395 },
  brutal:   { base: 68, chaseMid: 88, chaseFar: 118 },
  mutator:  { base: 77 }
};
function makeZombie(cls, x, y){
  var z = { cls: cls, x: x, y: y, dir: Math.random()*Math.PI*2, wt: 0, walk: Math.random()*6,
    atkCd: 0, grenadeCd: 1.5 + Math.random()*1.2, leapT: 0, shudderT: 0, target: null, chasing: false, mesh: null };
  /* Health by class: Standard 20 · Infector 30 · Runner 30 · Mutator 50 · Brute 60. */
  if (cls === 'standard'){ z.r = 14; z.hp = 20; z.maxhp = 20; z.speed = ZOMBIE_SPEEDS.standard.base; z.dmg = 9; }
  if (cls === 'infector'){ z.r = 15; z.hp = 30; z.maxhp = 30; z.speed = ZOMBIE_SPEEDS.infector.base; z.dmg = 8;
    z.throwAnimT = 0; z.lungeAnimT = 0; }
  if (cls === 'runner'){ z.r = 13; z.hp = 30; z.maxhp = 30; z.speed = ZOMBIE_SPEEDS.runner.base; z.dmg = 11;
    z.chaseT = 0; z.chaseTarget = null; z.chaseMaxed = false; /* Tireless Chase build-up */ }
  if (cls === 'brutal'){ z.r = 30; z.hp = 60; z.maxhp = 60; z.speed = ZOMBIE_SPEEDS.brutal.base; z.dmg = 34;
    z.smashCd = 0.4; z.smashRadius = 118; z.smashAnimT = 0; z.smashPending = false; }
  if (cls === 'mutator'){ z.r = 14; z.hp = 50; z.maxhp = 50; z.speed = ZOMBIE_SPEEDS.mutator.base; z.dmg = 0;
    z.mutateCd = 0; z.mutateAnimT = 0; z.mutateTarget = null; z.mutateTargetCls = 'infector'; z.mutateMode = 'IDLE'; z.walking = false; }
  z.mesh = makeZombieMeshFor(cls); scene.add(z.mesh);
  var hb = makeHpBar(cls === 'brutal' ? 2.4 : 1.2);
  hb.position.y = cls === 'brutal' ? 3.2 : cls === 'infector' ? 2.35 : cls === 'mutator' ? 2.22 : cls === 'runner' ? 2.2 : 2.1;
  z.mesh.add(hb); z.hpBar = hb;
  return z;
}
function removeMesh(e){
  if (e && e.mutateHighlightRing){
    if (e.mutateHighlightRing.parent) e.mutateHighlightRing.parent.remove(e.mutateHighlightRing);
    e.mutateHighlightRing = null;
  }
  if (e && e.mutateHighlightMat){ e.mutateHighlightMat.dispose(); e.mutateHighlightMat = null; }
  if (e && e.mesh){
    if (e.mesh.userData && e.mesh.userData.mutatorCtrl && e.mesh.userData.mutatorCtrl.dispose){
      e.mesh.userData.mutatorCtrl.dispose();
    }
    scene.remove(e.mesh); e.mesh = null;
  }
}

/* ---------------- Infection & Biomass ---------------- */
function gainBiomass(n, x, y){
  S.biomass = Math.min(BIO_MAX, S.biomass + n); S.bioEarned += n;
  refreshMutationButtons(); updateHUD();
}
/* Panic spreads through nearby civilians: they scream, throw their arms up
   (handled in the mesh sync) and run. Panicked civilians panic others they pass. */
function panicNearby(x, y, radius, dur){
  if (!S) return;
  var r2 = radius * radius;
  for (var i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    if (h.kind !== 'civ') continue;
    var dx = h.x - x, dy = h.y - y;
    if (dx*dx + dy*dy < r2){
      var fresh = h.panicT <= 0;
      h.panicT = Math.max(h.panicT, (dur || 4) + Math.random() * 2);
      if (fresh) h.screamCd = 1 + Math.random() * 3;
    }
  }
}
/* The turning point the player asked for: the day stops being normal.
   First infection -> witnesses freak out, traffic flees or is abandoned,
   and law enforcement turns hostile. (The sky stays bright daytime.) */
function triggerOutbreak(x, y){
  if (!S || S.outbreakStarted) return;
  S.outbreakStarted = true; S.outbreakT = S.t;
  S.policeWarnT = 2.6; /* Zone 2 uniform: police advance/aim, no fire, no banner */
  panicNearby(x, y, 480, 6);
  playOutbreakAlarmSound();
}
/* Biomass awards — what an infection pays depends on WHO lands it.
   The player and the evolved classes (Infector, Runner, Brute) earn the
   full rate; a regular Standard Zombie earns the lower rate. */
function bioValue(kind, elite){
  if (kind === 'civ') return elite ? 2 : 1;
  if (kind === 'police') return elite ? 4 : 3;
  if (kind === 'swat') return elite ? 5 : 4;
  return elite ? 6 : 5; /* military */
}
function infectHuman(h, byPlayer, elite){
  var idx = S.humans.indexOf(h); if (idx < 0) return;
  var hx = h.x, hy = h.y;
  S.humans.splice(idx, 1); removeMesh(h);
  var nz = makeZombie('standard', hx, hy);
  clampWorld(nz, nz.r);
  nz.shudderT = 0.55;
  S.zombies.push(nz);
  S.infected++;
  gainBiomass(bioValue(h.kind, elite), hx, hy);
  spawnInfectBurst(hx, hy);
  if (byPlayer) playInfectSound();
  if (!S.outbreakStarted) triggerOutbreak(hx, hy);
  else panicNearby(hx, hy, 240, 3.5);
  checkThreat(); updateHUD();
}
/* ============================================================
   DRIVER INFECTION — a moving traffic car has a driver, and the
   driver can be turned. Walk up to a driving car and press
   INFECT, or land an Infector's Biomass grenade on one: the car
   brakes to a stop at the curb, the driver climbs out already
   turned — a new Standard Zombie — and immediately hunts the
   nearest people like any other zombie. The driver counts as a
   civilian infection at the attacker's rate.
   ============================================================ */
function infectDriver(c, byPlayer){
  if (!c || c.driverGone || (c.state !== 'drive' && c.state !== 'abandoning')) return false;
  if (c.turn){
    c.pos = (c.dir === 0 || c.dir === 2) ? c.x : c.y;
    c.turn = null;
    c.pull = 28;
  }
  c.flee = false; c.state = 'abandoned'; c.driverGone = true; c.speed = 0; c.brake = true;
  if (c.mesh) setCarLights(c, true, null, true);
  var px = Math.cos((c.angle || 0) + Math.PI / 2), py = Math.sin((c.angle || 0) + Math.PI / 2);
  var door = freeNear(c.x + px * 30, c.y + py * 30, 14);
  var nz = makeZombie('standard', door.x, door.y);
  nz.shudderT = 0.55;
  S.zombies.push(nz);
  S.infected++;
  gainBiomass(bioValue('civ', true), door.x, door.y);
  spawnInfectBurst(door.x, door.y);
  burst(c.x, c.y, 0xffc857, 6);
  if (byPlayer) playInfectSound();
  if (!S.outbreakStarted) triggerOutbreak(door.x, door.y);
  else panicNearby(door.x, door.y, 260, 3.5);
  checkThreat(); updateHUD();
  return true;
}
/* ============================================================
   RESPONSE-VEHICLE CREWS — a squad car or a jeep is only as good
   as the people inside it, and those people can be TURNED.
   leaveHusk() stops the vehicle dead where it stands: it leaves
   S.vehicles (so nothing hunts it, shoots from it, or syncs it
   any more) and its mesh stays in the street as an empty shell —
   label and HP bar hidden, and a jeep's gunner gone (he climbed
   out). deployOfficers() is the squad car's normal move: pull
   up, stop, and put TWO live officers out on foot to fight.
   infectVehicleCrew() is the infection version: the whole crew
   climbs out already TURNED — two officers from a squad car,
   the driver AND the gunner from a jeep — each paying out at
   the full (elite) rate for their kind.
   ============================================================ */
function leaveHusk(v){
  var hExt = VEH_HALF_EXTENTS[v.kind] || VEH_HALF_EXTENTS.squad;
  var faceA = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
  if (S && S.huskBoxes){
    S.huskBoxes.push({
      x: v.x, y: v.y, hl: v.hl || hExt.hl, hw: v.hw || hExt.hw,
      ca: Math.cos(faceA), sa: Math.sin(faceA)
    });
  }
  if (v.mesh){
    v.mesh.traverse(function(o){ if (o.isSprite) o.visible = false; });
    if (v.mesh.userData.gunner) v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
    if (v.mesh.userData.doorL) v.mesh.userData.doorL.rotation.y = -2.0;
    if (v.mesh.userData.doorR) v.mesh.userData.doorR.rotation.y = 2.0;
    S.husks.push(v.mesh);
    v.mesh = null;
  }
  v.hpBar = null;
}
function crewDoors(v){
  var a = (v.angle !== undefined ? v.angle : 0) + Math.PI / 2;
  var px = Math.cos(a), py = Math.sin(a), out = [];
  for (var s = -1; s <= 1; s += 2) out.push(freeNear(v.x + px * s * 36, v.y + py * s * 36, 14));
  return out;
}
function deployOfficers(v){
  var idx = S.vehicles.indexOf(v); if (idx < 0) return;
  var count = v.crewCount !== undefined ? v.crewCount : 2;
  v.crewCount = 0; v.officersInside = 0;
  S.vehicles.splice(idx, 1);
  leaveHusk(v);
  if (count > 0){
    var doors = crewDoors(v);
    for (var di = 0; di < count; di++){
      var pt = doors[di % doors.length];
      spawnHuman('police', { x: pt.x, y: pt.y, foot: true });
    }
  }
  burst(v.x, v.y, 0x9fc2ff, 8);
  playDeploySound('police');
}
function deploySwatVan(v){
  if (!v || v.deployed) return;
  v.deployed = true;
  v.doorsOpen = true;
  v.parked = true;
  v.speed = 0;
  var count = v.officersInside !== undefined ? v.officersInside : 4;
  var prevCrew = v.crewCount !== undefined ? v.crewCount : (1 + count);
  count = Math.max(0, Math.min(count, prevCrew));
  var backA = (v.moveDir !== undefined ? v.moveDir : v.angle || 0) + Math.PI;
  var bx = Math.cos(backA), by = Math.sin(backA);
  var px = -by, py = bx;
  var offsets = [-34, -12, 12, 34];
  for (var i = 0; i < count; i++){
    var lat = offsets[i % offsets.length];
    var distB = 46 + Math.floor(i / 4) * 26;
    var spot = freeNear(v.x + bx * distB + px * lat, v.y + by * distB + py * lat, 14);
    spawnHuman('swat', { x: spot.x, y: spot.y, foot: true });
  }
  v.officersInside = 0;
  v.crewCount = Math.max(0, prevCrew - count); /* only the remaining driver stays inside the parked SWAT van */
  burst(v.x + bx * 40, v.y + by * 40, 0xcbd5e1, 10);
  playDeploySound('swat');
}
function infectVehicleCrew(v, byPlayer){
  var idx = S.vehicles.indexOf(v); if (idx < 0) return false;
  var crew = v.crewCount !== undefined ? v.crewCount : 2;
  v.crewCount = 0;
  v.officersInside = 0;
  v.deploying = false;
  v.deployT = 0;
  v.speed = 0;
  S.vehicles.splice(idx, 1);
  leaveHusk(v);
  if (crew <= 0){
    burst(v.x, v.y, 0x7dff9e, 6);
    if (byPlayer) playInfectSound();
    updateHUD();
    return true;
  }
  var kind = v.kind === 'squad' ? 'police' : v.kind === 'swatvan' ? 'swat' : 'mil';
  var bioPerCrew = (kind === 'swat') ? 4 : bioValue(kind, true);
  var doors = crewDoors(v);
  for (var i = 0; i < crew; i++){
    var baseDoor = doors[i % doors.length];
    var pt = i < doors.length ? baseDoor : freeNear(baseDoor.x + (i % 2 ? 18 : -18), baseDoor.y + (i * 14 - 20), 14);
    var cnz = makeZombie('standard', pt.x, pt.y);
    cnz.shudderT = 0.55;
    S.zombies.push(cnz);
    S.infected++;
    gainBiomass(bioPerCrew, pt.x, pt.y);
    spawnInfectBurst(pt.x, pt.y);
  }
  burst(v.x, v.y, 0xffc857, 8);
  if (byPlayer) playInfectSound();
  if (!S.outbreakStarted) triggerOutbreak(v.x, v.y);
  else panicNearby(v.x, v.y, 260, 3.5);
  checkThreat(); updateHUD();
  return true;
}
/* ============================================================
   ROLE CONVERSIONS + RESPONSE VEHICLES FROM THE FIXED POPULATION
   Nobody new ever spawns. When threat rises, existing people change
   role where they stand, and response vehicles are CONVERTED from
   regular traffic + foot people (exact zero change in totalHumans).
   Threat thresholds (v0.9):
     Moderate (10):        up to 6 civilians -> police
     High (20):            up to 4 civilians -> police, up to 3 civilians -> swat, +2 squad cars, +2 SWAT vans (4 SWAT deploy)
     Moderately High (30): up to 4 civilians + 2 police -> swat, up to 6 civilians + 5 police -> military, +4 jeeps, +1 SWAT van
     Severe (40):          55% of remaining vehicles (parked & moving alike) -> hunting military jeeps; 55% of remaining on-foot people (civilians + police) -> military soldiers (SWAT stay SWAT); + intersection roadblocks
   ============================================================ */

/* SKELETON + SKIN test (Aaron 2026-12-23): one articulated skeleton
   (buildArticulatedRig: hips/knees/ankles, shoulders/elbows/wrists, neck/head)
   skinned per role with approved assets. Pathing/walk anim drive the skeleton;
   skins are materials + attachments on the same joints. */
var NPC_SKINS={unarmed:{role:'unarmed',shirt:0xb8a888,pants:'camo',hat:'camo',weapon:null},mp:{role:'mp',shirt:0x1d2e54,vest:'MP',hat:'mp-cap',weapon:'pistol'},soldier:{role:'soldier',shirt:'camo',pants:'camo',hat:'camo',weapon:'MP6'},sergeant:{role:'sergeant',shirt:'camo',pants:'camo',hat:'black-beret',chevrons:'gold',weapon:'MP6'}};
function makeUnarmedMesh(){
  var camo=new THREE.MeshStandardMaterial({color:0x8ea06e,roughness:.85,map:getCamoTexture()});
  var tan=new THREE.MeshStandardMaterial({color:0xb8a888,roughness:.8});
  var skinM=new THREE.MeshStandardMaterial({color:0xd9a878,roughness:.62});
  var grp=buildArticulatedRig({scale:1.0,wMul:1.0,armMul:1.0,legMul:1.0,upperMat:tan,sleeveMat:tan,legMat:camo,skinMat:skinM,handMat:skinM,
    shoeMat:new THREE.MeshStandardMaterial({color:0x2c2017,roughness:.6})});
  var rig=grp.userData._rig;
  var cap=new THREE.Mesh(new THREE.CylinderGeometry(0.175,0.162,0.095,10),camo); cap.position.set(0,0.155,-0.005); rig.headG.add(cap);
  var brim=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.025,0.16),camo); brim.position.set(0,0.11,0.17); rig.headG.add(brim);
  return grp;
}
function makeNpcFigure(skin){
  var grp = skin==='mp' ? makePoliceMesh() : skin==='soldier' ? makeMilitaryMesh(null,false)
    : skin==='sergeant' ? makeMilitaryMesh(null,true) : makeUnarmedMesh();
  grp.userData.skeleton='articulated-rig'; grp.userData.skin=skin||'unarmed';
  return grp;
}
/* Vehicle skeleton + skin: shared boxy vehicle skeleton (chassis/cab/wheels/
   driver seat) skinned as MP SUV or military jeep. */
var VEHICLE_SKINS={mp:{label:'MP VEHICLE',body:0xf2f2f2,marking:'MP'},jeep:{label:'JEEP',body:0x3d3e21,marking:'star'}};
function makeMpVehicleMesh(){
  var grp=new THREE.Group();
  var white=new THREE.MeshStandardMaterial({color:0xf2f2f2,roughness:.45,metalness:.15});
  var black=new THREE.MeshStandardMaterial({color:0x14181d,roughness:.6});
  var glass=new THREE.MeshStandardMaterial({color:0x22303c,roughness:.2,metalness:.3});
  function bx(mat,w,h,d,x,y,z){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;grp.add(m);return m;}
  bx(black,2.7,0.22,1.35,0,0.42,0);            /* skeleton chassis */
  bx(white,2.75,0.62,1.38,0,0.82,0);           /* tall SUV body skin */
  bx(glass,1.55,0.55,1.30,-0.15,1.38,0);       /* cab glass */
  bx(white,1.65,0.10,1.36,-0.15,1.70,0);       /* roof */
  bx(black,0.18,0.42,1.30,1.42,0.72,0);        /* black-chrome rear/front trim */
  [-0.68,0.68].forEach(function(z){ /* MP side markings: M + P bars */
    [-0.35,0.35].forEach(function(x){ bx(black,0.07,0.34,0.02,x,0.85,z); });
    bx(black,0.07,0.34,0.02,-0.18,0.85,z).rotation.x=0; bx(black,0.30,0.07,0.02,0.35,0.98,z);
  });
  var red=new THREE.MeshBasicMaterial({color:0xff2d20}), blue=new THREE.MeshBasicMaterial({color:0x2d6bff});
  bx(black,0.55,0.09,0.70,-0.15,1.80,0);
  bx(red,0.24,0.12,0.30,-0.15,1.83,-0.18); bx(blue,0.24,0.12,0.30,-0.15,1.83,0.18);
  grp.userData.barMats=[red,blue];
  var wheelGeo=new THREE.CylinderGeometry(0.34,0.34,0.24,12);
  grp.userData.wheels=[];
  [[0.95,-0.68],[0.95,0.68],[-0.95,-0.68],[-0.95,0.68]].forEach(function(w){
    var wm=new THREE.Mesh(wheelGeo,black); wm.rotation.x=Math.PI/2; wm.position.set(w[0],0.34,w[1]); wm.castShadow=true; grp.add(wm); grp.userData.wheels.push(wm); });
  var driver=makeNpcFigure('mp'); driver.scale.set(0.82,0.82,0.82); driver.position.set(0.25,0.55,-0.32); driver.rotation.y=-Math.PI/2; grp.add(driver);
  grp.userData.driverCrew=driver; grp.userData.skeleton='vehicle-skeleton'; grp.userData.skin='mp';
  var brakeMat=new THREE.MeshBasicMaterial({color:0x5a1210});
  grp.userData.brakeMat=brakeMat; grp.userData.indLMat=new THREE.MeshBasicMaterial({color:0x4a2c08});
  grp.userData.indRMat=new THREE.MeshBasicMaterial({color:0x4a2c08}); grp.userData.headMat=new THREE.MeshBasicMaterial({color:0xfff2c0});
  return grp;
}
function makeVehicleSkeleton(skin){
  var grp = skin==='mp' ? makeMpVehicleMesh() : makeJeepMesh();
  grp.userData.skeleton='vehicle-skeleton'; grp.userData.skin=skin||'jeep';
  return grp;
}
function makeHumanMeshFor(kind){
  if (kind === 'police'||kind==='swat') return makeNpcFigure('mp'); if(kind==='mil'){window.__pzMilN=(window.__pzMilN||0)+1;return makeNpcFigure(window.__pzMilN%5===0?'sergeant':'soldier');} return makeNpcFigure('unarmed');
}
function convertHumanRole(h, newKind){
  if (!h || h.kind === newKind) return false;
  removeMesh(h);
  h.kind = newKind; h.pAxis = null; h.pPlan = null; h.pAction = null; h.inPark = false; h.crossing = false; h.panicT = 0;
  h.burstLeft = 0; h.burstTick = 0;
  if (newKind === 'civ'){ h.r = 13; h.hp = 20; h.maxhp = 20; h.speed = 62; h.color = CIV_COLORS[Math.floor(Math.random()*CIV_COLORS.length)]; h.holdX = undefined; h.holdY = undefined; h.holdR = undefined; }
  if (newKind === 'police'){ h.r = 14; h.hp = 45; h.maxhp = 45; h.speed = 96; h.color = 0x2b50aa; }
  if (newKind === 'swat'){ h.r = 14; h.hp = 65; h.maxhp = 65; h.speed = 100; h.color = 0x2a2e36; }
  if (newKind === 'mil'){ h.r = 15; h.hp = 85; h.maxhp = 85; h.speed = 104; h.color = 0x5a6248; }
  h.mesh = makeHumanMeshFor(newKind); scene.add(h.mesh);
  var hb = makeHpBar(1.2); hb.position.y = 2.15; h.mesh.add(hb); h.hpBar = hb;
  h.shotCd = 0.8 + Math.random();
  burst(h.x, h.y, newKind === 'mil' ? 0xffd9a0 : newKind === 'swat' ? 0xcbd5e1 : newKind === 'police' ? 0x9fc2ff : 0xffd166, 8);
  return true;
}
function convertSome(fromKind, toKind, count){
  var done = 0, list = S.humans.slice();
  for (var i = 0; i < list.length && done < count; i++)
    if (list[i].kind === fromKind && convertHumanRole(list[i], toKind)) done++;
  return done;
}
function spawnVehicleByConversion(kind){
  if (!S || !S.traffic) return false;
  var carIdx = -1, i;
  for (i = 0; i < S.traffic.length; i++) if ((S.traffic[i].state === 'drive' || S.traffic[i].state === 'abandoning') && !S.traffic[i].driverGone && !S.traffic[i].turn){ carIdx = i; break; }
  if (carIdx < 0) return false;
  if (kind === 'swatvan'){
    /* SWAT van holds 1 driver (from traffic car) + up to 4 SWAT officers (converted from foot people) */
    var picks = [];
    var prefOrder = ['civ', 'police', 'swat', 'mil'];
    for (var pk = 0; pk < prefOrder.length && picks.length < 4; pk++){
      for (i = 0; i < S.humans.length && picks.length < 4; i++){
        if (S.humans[i].kind === prefOrder[pk] && picks.indexOf(i) < 0) picks.push(i);
      }
    }
    if (picks.length < 1) return false;
    var vcar = S.traffic[carIdx], vpos = { x: vcar.x, y: vcar.y };
    removeMesh(vcar); S.traffic.splice(carIdx, 1);
    picks.sort(function(a, b){ return b - a; });
    for (var pi = 0; pi < picks.length; pi++){
      var fh = S.humans[picks[pi]]; removeMesh(fh); S.humans.splice(picks[pi], 1);
    }
    spawnVehicle('swatvan', vpos, { crewCount: 1 + picks.length, officersInside: picks.length });
    return true;
  }
  var footIdx = -1;
  /* Second crew member: prefer a police officer for a squad car, then anyone */
  for (i = 0; i < S.humans.length && footIdx < 0; i++) if (kind === 'squad' && S.humans[i].kind === 'police') footIdx = i;
  for (i = 0; i < S.humans.length && footIdx < 0; i++) if (S.humans[i].kind !== 'civ' || kind === 'jeep') footIdx = i;
  for (i = 0; i < S.humans.length && footIdx < 0; i++) footIdx = i;
  if (footIdx < 0) return false;
  var car = S.traffic[carIdx], pos = { x: car.x, y: car.y };
  removeMesh(car); S.traffic.splice(carIdx, 1);
  var foot = S.humans[footIdx]; removeMesh(foot); S.humans.splice(footIdx, 1);
  spawnVehicle(kind, pos, { crewCount: 2, officersInside: 2 });
  return true;
}
function makeRoadblockMesh(rb){
  var grp = new THREE.Group();
  var veh = makeVehicleSkeleton(rb.kind === 'swatvan' ? 'mp' : 'jeep');
  if (rb.kind === 'swatvan'){
    if (veh.userData.doorL) veh.userData.doorL.rotation.y = -1.95;
    if (veh.userData.doorR) veh.userData.doorR.rotation.y = 1.95;
  } else if (veh.userData.gunner){
    veh.userData.gunner.visible = false; if (veh.userData.driverCrew) veh.userData.driverCrew.visible = false; /* roadblock crew gets out and holds position outside */
  }
  veh.rotation.y = rb.vehRot;
  grp.add(veh);
  grp.userData.veh = veh;
  grp.userData.barMats = veh.userData.barMats || null;
  /* Striped tactical road barriers & orange cones flanking the vehicle across the street */
  var barMat = new THREE.MeshStandardMaterial({ color: 0xe66e19, roughness: .55 });
  var stripeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: .5 });
  var legMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: .7 });
  var coneMat = new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: .5, emissive: 0x551800, emissiveIntensity: .35 });
  var sideOffsets = [-2.3, 2.3];
  for (var si = 0; si < sideOffsets.length; si++){
    var off = sideOffsets[si];
    var bar = new THREE.Group();
    if (rb.blockAxis === 'V') bar.position.set(off, 0, 0);
    else { bar.position.set(0, 0, off); bar.rotation.y = Math.PI / 2; }
    var beam = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 0.14), barMat);
    beam.position.y = 0.72; beam.castShadow = true; bar.add(beam);
    var band = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.30, 0.16), stripeMat);
    band.position.set(0, 0.72, 0); bar.add(band);
    [-0.58, 0.58].forEach(function(lx){
      var lg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.84, 0.44), legMat);
      lg.position.set(lx, 0.42, 0); bar.add(lg);
    });
    grp.add(bar);
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 6), coneMat);
    if (rb.blockAxis === 'V') cone.position.set(off * 1.15, 0.26, 0.75);
    else cone.position.set(0.75, 0.26, off * 1.15);
    grp.add(cone);
  }
  return grp;
}
function spawnRoadblocks(){
  if (!S || (S.roadblocks && S.roadblocks.length)) return;
  /* Block 5 key mid-district intersections, leaving surrounding intersections open to route around */
  var specs = [
    { x: 1500, y: 1020, blockAxis: 'V', kind: 'swatvan', vehRot: 0.34 },
    { x: 1940, y: 1440, blockAxis: 'H', kind: 'jeep',    vehRot: Math.PI / 2 + 0.32 },
    { x: 1060, y: 1440, blockAxis: 'H', kind: 'swatvan', vehRot: Math.PI / 2 - 0.34 },
    { x: 1500, y: 1860, blockAxis: 'V', kind: 'swatvan', vehRot: -0.32 },
    { x: 2380, y: 1860, blockAxis: 'V', kind: 'jeep',    vehRot: 0.36 }
  ];
  var usedGuards = [];
  for (var i = 0; i < specs.length; i++){
    var sp = specs[i];
    var hw = sp.blockAxis === 'V' ? 72 : 28;
    var hh = sp.blockAxis === 'V' ? 28 : 72;
    var st = VEH_STATS[sp.kind];
    var rb = {
      x: sp.x, y: sp.y, hw: hw, hh: hh, r: 44, blockAxis: sp.blockAxis,
      kind: sp.kind, vehRot: sp.vehRot, hp: st.hp, maxhp: st.hp, mesh: null
    };
    rb.mesh = makeRoadblockMesh(rb);
    rb.mesh.position.set(to3X(rb.x), 0, to3Z(rb.y));
    scene.add(rb.mesh);
    var lbl = makeLabelSprite('🚧 ROADBLOCK', '#ffd166'); lbl.position.y = 2.9; rb.mesh.add(lbl);
    var hb = makeHpBar(2.2); hb.position.y = 2.5; rb.mesh.add(hb); rb.hpBar = hb;
    S.roadblocks.push(rb);
    /* Roadblock crew gets out and holds position right beside their vehicle —
       reposition existing SWAT/military or convert a remaining traffic driver
       so total population stays exact (zero new humans spawned) */
    var guardSlots = sp.blockAxis === 'V'
      ? [{ x: sp.x - 42, y: sp.y + 48 }, { x: sp.x + 42, y: sp.y - 48 }]
      : [{ x: sp.x + 48, y: sp.y - 42 }, { x: sp.x - 48, y: sp.y + 42 }];
    var wantKind = (S.threat >= 4) ? 'mil' : (sp.kind === 'swatvan' ? 'swat' : 'mil');
    for (var gi = 0; gi < guardSlots.length; gi++){
      var gpos = freeNear(guardSlots[gi].x, guardSlots[gi].y, 15);
      var picked = null, bestD = 1e9;
      for (var hi = 0; hi < S.humans.length; hi++){
        var h = S.humans[hi];
        if (usedGuards.indexOf(h) >= 0) continue;
        if (h.kind !== wantKind && h.kind !== 'swat' && h.kind !== 'mil') continue;
        var hd = dist(h, rb);
        if (h.kind === wantKind) hd *= 0.6;
        if (hd < bestD){ bestD = hd; picked = h; }
      }
      if (picked){
        usedGuards.push(picked);
        picked.x = gpos.x; picked.y = gpos.y;
        picked.holdX = gpos.x; picked.holdY = gpos.y; picked.holdR = 115;
        picked.pAxis = null; picked.inPark = false; picked.wpX = null;
        clampWorld(picked, picked.r);
      }
    }
  }
}
function convertVehicleToMilitary(v){
  if (!v) return;
  if (v.kind === 'jeep'){ v.parked = false; v.deploying = false; v.deployT = 0; v.convertedAtSevere = true; return; }
  if (v.crewCount !== undefined && v.crewCount > 2){
    var extra = v.crewCount - 2;
    var doors = crewDoors(v);
    for (var ei = 0; ei < extra; ei++){
      var dp = ei < doors.length ? doors[ei] : freeNear(doors[ei % doors.length].x + (ei % 2 ? 18 : -18), doors[ei % doors.length].y + (ei * 14 - 20), 14);
      spawnHuman('mil', { x: dp.x, y: dp.y, foot: true });
    }
    v.crewCount = 2;
    v.officersInside = 2;
  }
  removeMesh(v);
  var st = VEH_STATS.jeep;
  v.kind = 'jeep';
  v.isVeh = true;
  v.r = st.r; v.hl = VEH_HALF_EXTENTS.jeep.hl; v.hw = VEH_HALF_EXTENTS.jeep.hw; v.hp = st.hp; v.maxhp = st.hp; v.speed = st.speed;
  v.parked = false; v.deployed = false; v.doorsOpen = false; v.deploying = false; v.deployT = 0;
  v.shotCd = 0.45; v.burstLeft = 0; v.burstTick = 0;
  v.convertedAtSevere = true;
  v.mesh = makeJeepMesh();
  if ((v.crewCount !== undefined && v.crewCount <= 0) && v.mesh && v.mesh.userData && v.mesh.userData.gunner){
    v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
  }
  scene.add(v.mesh);
  var lbl = makeLabelSprite(st.label, st.color); lbl.position.y = st.lblY; v.mesh.add(lbl);
  var hb = makeHpBar(st.barW); hb.position.y = st.barY; v.mesh.add(hb); v.hpBar = hb;
  burst(v.x, v.y, 0xffd9a0, 8);
}
function convertAllVehiclesToMilitary(){
  if (!S) return;
  var i;
  /* Count ALL vehicles present (response vehicles, moving/abandoned traffic cars, and curb parked cars).
     Existing jeeps stay hunting jeeps; pool all remaining vehicles (parked and moving alike) and
     convert enough of them so ~35% of ALL remaining vehicles become hunting military jeeps.
     Conversion NEVER creates humans: each converted jeep carries only the crew its source actually had
     (0 for empty curb cars and abandoned traffic cars, 1 for occupied traffic cars, existing crew for response vehicles). */
  var existingJeeps = 0;
  var pool = [];
  var parkedTotal = 0, movingTotal = 0;

  for (i = 0; i < S.vehicles.length; i++){
    var ev = S.vehicles[i];
    if (ev.kind === 'jeep'){
      existingJeeps++;
      if (ev.parked) parkedTotal++; else movingTotal++;
      ev.parked = false;
      ev.deploying = false;
      ev.deployT = 0;
      ev.convertedAtSevere = true;
    } else {
      if (ev.parked) parkedTotal++; else movingTotal++;
      pool.push({ type: 'response', veh: ev, isParked: !!ev.parked });
    }
  }
  if (S.traffic && S.traffic.length){
    for (i = 0; i < S.traffic.length; i++){
      var c = S.traffic[i];
      var isAband = (c.state === 'abandoned');
      if (isAband) parkedTotal++; else movingTotal++;
      pool.push({ type: 'traffic', car: c, isParked: isAband });
    }
  }
  if (window.__parkedSpecs && window.__parkedSpecs.length && !S.parkedConverted){
    S.parkedConverted = true;
    for (i = 0; i < window.__parkedSpecs.length; i++){
      parkedTotal++;
      pool.push({ type: 'curb', idx: i, spec: window.__parkedSpecs[i], isParked: true });
    }
  }

  for (i = pool.length - 1; i > 0; i--){
    var ri = Math.floor(Math.random() * (i + 1));
    var tmp = pool[i]; pool[i] = pool[ri]; pool[ri] = tmp;
  }

  var totalVehicles = existingJeeps + pool.length;
  var targetJeeps = Math.round(totalVehicles * 0.55); /* Aaron 2026-12-23: Severe 35% too easy -> 55% (was 65% originally) */
  var needConvert = Math.max(0, Math.min(pool.length, targetJeeps - existingJeeps));

  var excludeCurb = {};
  var trafficToRemove = [];
  var convCount = 0, convParked = 0, convMoving = 0;

  for (i = 0; i < needConvert; i++){
    var item = pool[i];
    convCount++;
    if (item.isParked) convParked++; else convMoving++;
    if (item.type === 'response'){
      if (item.veh.parked) item.veh.wasParked = true;
      convertVehicleToMilitary(item.veh);
    } else if (item.type === 'traffic'){
      var tc = item.car;
      var tcCrew = (!tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning')) ? 1 : 0;
      trafficToRemove.push(tc);
      removeMesh(tc);
      var jv = spawnVehicle('jeep', { x: tc.x, y: tc.y }, { crewCount: tcCrew, officersInside: tcCrew, silent: true });
      jv.angle = tc.angle || 0;
      jv.moveDir = tc.angle || 0;
      jv._ca = Math.cos(jv.angle); jv._sa = Math.sin(jv.angle);
      jv.wasParked = !!item.isParked;
      jv.convertedAtSevere = true;
      jv.fromTraffic = true;
    } else if (item.type === 'curb'){
      excludeCurb[item.idx] = true;
      var ps = item.spec;
      var spot = freeNear(ps.x, ps.y, 30);
      var pv = spawnVehicle('jeep', spot, { crewCount: 0, officersInside: 0, silent: true });
      pv.angle = ps.angle || 0;
      pv.moveDir = ps.angle || 0;
      pv._ca = Math.cos(pv.angle); pv._sa = Math.sin(pv.angle);
      pv.wasParked = true;
      pv.convertedAtSevere = true;
      pv.fromParkedCurb = true;
    }
  }

  if (trafficToRemove.length && S.traffic){
    for (i = S.traffic.length - 1; i >= 0; i--){
      if (trafficToRemove.indexOf(S.traffic[i]) >= 0) S.traffic.splice(i, 1);
    }
  }
  if (window.__rebuildParkedCarsMesh) window.__rebuildParkedCarsMesh(excludeCurb);
  if (window.__parkedCarsGroup) window.__parkedCarsGroup.visible = true;

  var totalJeepsAfter = 0;
  for (i = 0; i < S.vehicles.length; i++) if (S.vehicles[i].kind === 'jeep') totalJeepsAfter++;

  S.severeVehicleStats = {
    totalVehicles: totalVehicles,
    existingJeeps: existingJeeps,
    totalJeeps: totalJeepsAfter,
    convertedCount: convCount,
    parkedTotal: parkedTotal,
    movingTotal: movingTotal,
    parkedConverted: convParked,
    movingConverted: convMoving
  };
  S.severeParkedStats = S.severeVehicleStats;
}
function applyThreatStage(lvl){
  if (lvl === 1){ convertSome('civ', 'police', 6); }
  if (lvl === 2){ convertSome('civ', 'police', 4); convertSome('civ', 'swat', 3); spawnVehicleByConversion('squad'); spawnVehicleByConversion('squad'); spawnVehicleByConversion('swatvan'); spawnVehicleByConversion('swatvan'); }
  if (lvl === 3){ convertSome('civ', 'swat', 4); convertSome('police', 'swat', 2); convertSome('civ', 'mil', 6); convertSome('police', 'mil', 5); spawnVehicleByConversion('swatvan'); spawnVehicleByConversion('jeep'); spawnVehicleByConversion('jeep'); spawnVehicleByConversion('jeep'); spawnVehicleByConversion('jeep'); }
  if (lvl === 4){
    /* Severe: 55% of remaining vehicles (parked & moving alike) become hunting military jeeps */
    convertAllVehiclesToMilitary();
    /* Severe: 55% of remaining on-foot people (both civilians and police) become military soldiers;
       SWAT stay SWAT and are NOT converted. */
    var civBefore = 0, policeBefore = 0, swatBefore = 0, milBefore = 0, hi;
    var convPool = [];
    for (hi = 0; hi < S.humans.length; hi++){
      var hk = S.humans[hi].kind;
      if (hk === 'civ'){ civBefore++; convPool.push(S.humans[hi]); }
      else if (hk === 'police'){ policeBefore++; convPool.push(S.humans[hi]); }
      else if (hk === 'swat') swatBefore++;
      else if (hk === 'mil') milBefore++;
    }
    for (hi = convPool.length - 1; hi > 0; hi--){
      var cri = Math.floor(Math.random() * (hi + 1));
      var ctmp = convPool[hi]; convPool[hi] = convPool[cri]; convPool[cri] = ctmp;
    }
    var soldierTarget = Math.round(convPool.length * 0.55); /* Aaron 2026-12-23: Severe 35% too easy -> 55% (was 65% originally) */
    for (hi = 0; hi < soldierTarget; hi++){
      convertHumanRole(convPool[hi], 'mil');
    }
    var civAfter = 0, policeAfter = 0, swatAfter = 0, milAfter = 0;
    for (hi = 0; hi < S.humans.length; hi++){
      var hk2 = S.humans[hi].kind;
      if (hk2 === 'civ') civAfter++;
      else if (hk2 === 'police') policeAfter++;
      else if (hk2 === 'swat') swatAfter++;
      else if (hk2 === 'mil') milAfter++;
    }
    S.severeHumanStats = {
      civBefore: civBefore,
      civAfter: civAfter,
      soldiersAdded: soldierTarget,
      soldiersTotal: milAfter,
      policeBefore: policeBefore,
      policeAfter: policeAfter,
      swatBefore: swatBefore,
      swatAfter: swatAfter,
      milBefore: milBefore,
      milAfter: milAfter
    };
    spawnRoadblocks();
  }
}
function checkThreat(){
  var n = S.infected;
  var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;
  while (lvl > S.threat){
    S.threat++;
    applyThreatStage(S.threat);
    if (S.threat === 4) playSevereAlarmSound();
    else playThreatRiseSound(S.threat);
  }
  updateHUD();
}
/* ============================================================
   BRUTAL GROUND SMASH — the approved overhead slam. The Brutal
   does NOT jump: it throws BOTH fists up overhead (veins flaring
   — the telegraph), holds a beat, then slams them down in front
   with its feet planted. startBrutalSmash begins the wind-up;
   doBrutalSmash fires at the impact moment (see updateZombies
   and the pose code in syncAllMeshes). The burst ring does two
   things: vehicles caught in it take heavy damage, and humans
   caught in it are DAMAGED FIRST (staggered, knocked back) and
   only then — a short delay later — infected and turned.
   ============================================================ */
var _expGeos = null;
function getExpGeos(){
  if (_expGeos) return _expGeos;
  _expGeos = {
    sphere: new THREE.SphereGeometry(1, 10, 8),
    debris: new THREE.BoxGeometry(0.24, 0.14, 0.28),
    ring: new THREE.RingGeometry(0.82, 1.0, 28),
    disc: new THREE.CircleGeometry(1.0, 24),
    flame: new THREE.ConeGeometry(0.24, 0.65, 6),
    smoke: new THREE.SphereGeometry(0.36, 8, 6)
  };
  return _expGeos;
}
function spawnExplosion(x, y){
  if (!S) return;
  if (!S.explosions) S.explosions = [];
  S.shake = Math.max(S.shake || 0, 16);
  var g = getExpGeos();
  var grp = new THREE.Group();
  grp.position.set(to3X(x), 0, to3Z(y));
  scene.add(grp);

  var flashMat = new THREE.MeshBasicMaterial({ color: 0xfff6bf, transparent: true, opacity: 1, depthWrite: false });
  var flashCore = new THREE.Mesh(g.sphere, flashMat);
  flashCore.position.y = 0.85;
  flashCore.scale.set(0.9, 0.9, 0.9);
  grp.add(flashCore);

  var discMat = new THREE.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  var flashDisc = new THREE.Mesh(g.disc, discMat);
  flashDisc.rotation.x = -Math.PI / 2;
  flashDisc.position.y = 0.16;
  flashDisc.renderOrder = 5;
  grp.add(flashDisc);

  var ringMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false });
  var shockRing = new THREE.Mesh(g.ring, ringMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.y = 0.18;
  shockRing.renderOrder = 6;
  grp.add(shockRing);

  var fireballs = [];
  var fbDefs = [
    { ox: 0, oz: 0, oy: 0.95, maxR: 2.0, col: 0xff6a14, delay: 0 },
    { ox: -0.55, oz: 0.35, oy: 0.85, maxR: 1.55, col: 0xff8c24, delay: 0.04 },
    { ox: 0.55, oz: -0.35, oy: 0.90, maxR: 1.55, col: 0xff4508, delay: 0.06 },
    { ox: 0.28, oz: 0.52, oy: 1.25, maxR: 1.45, col: 0xffb347, delay: 0.08 },
    { ox: -0.32, oz: -0.48, oy: 1.15, maxR: 1.4, col: 0xff5a12, delay: 0.10 }
  ];
  for (var fi = 0; fi < fbDefs.length; fi++){
    var fd = fbDefs[fi];
    var fmat = new THREE.MeshBasicMaterial({ color: fd.col, transparent: true, opacity: 0.95, depthWrite: false });
    var fm = new THREE.Mesh(g.sphere, fmat);
    fm.position.set(fd.ox, fd.oy, fd.oz);
    fm.scale.set(0.2, 0.2, 0.2);
    grp.add(fm);
    fireballs.push({ mesh: fm, mat: fmat, ox: fd.ox, oy: fd.oy, oz: fd.oz, maxR: fd.maxR, delay: fd.delay });
  }

  var smokes = [];
  for (var si = 0; si < 7; si++){
    var sa = (si / 7) * Math.PI * 2 + Math.random() * 0.45;
    var sr = 0.25 + Math.random() * 0.55;
    var smat = new THREE.MeshBasicMaterial({ color: si % 2 ? 0x262320 : 0x38332f, transparent: true, opacity: 0, depthWrite: false });
    var sm = new THREE.Mesh(g.sphere, smat);
    sm.position.set(Math.cos(sa) * sr, 0.7, Math.sin(sa) * sr);
    grp.add(sm);
    smokes.push({
      mesh: sm, mat: smat,
      bx: Math.cos(sa) * sr, bz: Math.sin(sa) * sr,
      vx: Math.cos(sa) * (0.45 + Math.random() * 0.55),
      vz: Math.sin(sa) * (0.45 + Math.random() * 0.55),
      vy: 1.8 + Math.random() * 1.1,
      maxR: 1.05 + Math.random() * 0.55,
      delay: 0.08 + si * 0.03
    });
  }

  var debris = [];
  for (var di = 0; di < 10; di++){
    var da = Math.random() * Math.PI * 2;
    var dsp = 2.6 + Math.random() * 4.2;
    var dmat = new THREE.MeshBasicMaterial({ color: di % 3 === 0 ? 0xff7b29 : 0x1e1c1a, transparent: true, opacity: 1 });
    var dm = new THREE.Mesh(g.debris, dmat);
    dm.position.set(0, 0.75 + Math.random() * 0.4, 0);
    dm.scale.set(0.7 + Math.random() * 0.9, 0.7 + Math.random() * 0.7, 0.7 + Math.random() * 0.9);
    grp.add(dm);
    debris.push({
      mesh: dm, mat: dmat,
      vx: Math.cos(da) * dsp, vz: Math.sin(da) * dsp, vy: 4.5 + Math.random() * 4.5,
      rx: (Math.random() - 0.5) * 14, ry: (Math.random() - 0.5) * 14
    });
  }

  S.explosions.push({
    x: x, y: y, t: 0, dur: 2.2, mesh: grp,
    flashCore: flashCore, flashMat: flashMat,
    flashDisc: flashDisc, discMat: discMat,
    shockRing: shockRing, ringMat: ringMat,
    fireballs: fireballs, smokes: smokes, debris: debris
  });
  burst(x, y, 0xff8c42, 14);
  burst(x, y, 0xffd166, 8);
  S.shake = Math.max(S.shake, 16);
  playExplosionSound(true);
}
function updateExplosions(dt){
  if (!S || !S.explosions) return;
  for (var i = S.explosions.length - 1; i >= 0; i--){
    var ex = S.explosions[i];
    ex.t += dt;
    var k = Math.min(1, ex.t / ex.dur);

    var fk = Math.min(1, ex.t / 0.42);
    var fScale = 0.8 + Math.sin(fk * Math.PI * 0.5) * 2.1;
    ex.flashCore.scale.set(fScale, fScale, fScale);
    ex.flashMat.opacity = Math.max(0, 1 - fk * fk);
    ex.flashCore.visible = fk < 1;

    var dk = Math.min(1, ex.t / 0.48);
    var dScale = 0.6 + dk * 3.8;
    ex.flashDisc.scale.set(dScale, dScale, 1);
    ex.discMat.opacity = Math.max(0, 0.9 * (1 - dk));
    ex.flashDisc.visible = dk < 1;

    var rk = Math.min(1, ex.t / 0.95);
    var rScale = 0.6 + (1 - Math.pow(1 - rk, 2)) * 5.6;
    ex.shockRing.scale.set(rScale, rScale, 1);
    ex.ringMat.opacity = Math.max(0, 0.9 * (1 - rk));
    ex.shockRing.visible = rk < 1;

    for (var fi = 0; fi < ex.fireballs.length; fi++){
      var fb = ex.fireballs[fi];
      var ft = Math.max(0, ex.t - fb.delay);
      var fbk = Math.min(1, ft / 1.15);
      if (fbk >= 1){ fb.mesh.visible = false; continue; }
      fb.mesh.visible = true;
      var grow = Math.sin(Math.min(1, fbk * 1.45) * Math.PI * 0.5);
      var sc = 0.25 + fb.maxR * grow;
      fb.mesh.scale.set(sc, sc * 0.95, sc);
      fb.mesh.position.y = fb.oy + fbk * 1.55;
      fb.mat.opacity = 0.92 * Math.max(0, 1 - Math.pow(fbk, 1.5));
    }

    for (var si = 0; si < ex.smokes.length; si++){
      var sm = ex.smokes[si];
      var st = Math.max(0, ex.t - sm.delay);
      var sk = Math.min(1, st / (ex.dur - sm.delay));
      if (sk <= 0 || sk >= 1){ sm.mesh.visible = false; continue; }
      sm.mesh.visible = true;
      var ssc = 0.35 + sm.maxR * Math.pow(sk, 0.55);
      sm.mesh.scale.set(ssc, ssc * 0.9, ssc);
      sm.mesh.position.set(sm.bx + sm.vx * st, 0.75 + sm.vy * st, sm.bz + sm.vz * st);
      sm.mat.opacity = (sk < 0.2 ? sk / 0.2 : 1 - (sk - 0.2) / 0.8) * 0.72;
    }

    for (var di = 0; di < ex.debris.length; di++){
      var db = ex.debris[di];
      db.vy -= 14 * dt;
      db.mesh.position.x += db.vx * dt;
      db.mesh.position.z += db.vz * dt;
      db.mesh.position.y += db.vy * dt;
      if (db.mesh.position.y < 0.12){
        db.mesh.position.y = 0.12;
        db.vy = Math.abs(db.vy) * 0.32;
        db.vx *= 0.65;
        db.vz *= 0.65;
      }
      db.mesh.rotation.x += db.rx * dt;
      db.mesh.rotation.y += db.ry * dt;
      db.mat.opacity = Math.max(0, 1 - Math.max(0, k - 0.55) / 0.45);
    }

    if (k >= 1){
      scene.remove(ex.mesh);
      S.explosions.splice(i, 1);
    }
  }
}

function makeWreckMesh(kind){
  var g = getExpGeos();
  var grp = new THREE.Group();
  var charMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: .94, metalness: .18 });
  var sootMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: .98, metalness: .1 });
  var scorchMat = new THREE.MeshBasicMaterial({ color: 0x0c0b0a, transparent: true, opacity: 0.76, depthWrite: false });
  var scorch = new THREE.Mesh(g.disc, scorchMat);
  scorch.rotation.x = -Math.PI / 2;
  scorch.scale.set(kind === 'swatvan' ? 2.1 : 1.75, kind === 'swatvan' ? 1.55 : 1.35, 1);
  scorch.position.y = 0.05;
  scorch.renderOrder = 2;
  grp.add(scorch);

  var bodyW = kind === 'swatvan' ? 2.85 : kind === 'jeep' ? 2.45 : 2.25;
  var bodyH = kind === 'swatvan' ? 0.85 : 0.48;
  var bodyD = kind === 'swatvan' ? 1.34 : 1.12;
  var hull = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), charMat);
  hull.position.set(0, bodyH * 0.5 + 0.16, 0);
  hull.rotation.z = 0.045;
  hull.rotation.x = -0.04;
  hull.castShadow = true;
  grp.add(hull);

  if (kind !== 'jeep'){
    var cab = new THREE.Mesh(new THREE.BoxGeometry(kind === 'swatvan' ? 1.5 : 1.15, 0.42, bodyD * 0.86), sootMat);
    cab.position.set(kind === 'swatvan' ? 0.15 : -0.1, bodyH + 0.30, 0.03);
    cab.rotation.z = -0.07;
    cab.rotation.x = 0.06;
    cab.castShadow = true;
    grp.add(cab);
  } else {
    var hood = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 1.02), sootMat);
    hood.position.set(0.85, 0.76, 0);
    hood.rotation.z = 0.10;
    hood.castShadow = true;
    grp.add(hood);
  }

  var wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12);
  var wx = kind === 'swatvan' ? 0.92 : 0.82;
  var wz = kind === 'swatvan' ? 0.68 : 0.56;
  [[-wx, -wz], [wx, -wz], [-wx, wz]].forEach(function(p){
    var w = new THREE.Mesh(wheelGeo, sootMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(p[0], 0.22, p[1]);
    grp.add(w);
  });
  var looseWheel = new THREE.Mesh(wheelGeo, sootMat);
  looseWheel.rotation.x = Math.PI / 2 - 0.35;
  looseWheel.position.set(wx + 0.18, 0.14, wz + 0.18);
  grp.add(looseWheel);

  var emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a12 });
  var ember = new THREE.Mesh(g.sphere, emberMat);
  ember.scale.set(0.55, 0.24, 0.38);
  ember.position.set(0.32, bodyH + 0.18, 0);
  grp.add(ember);

  var flames = [];
  var flameCols = [0xff8c1a, 0xff4800, 0xffc845];
  for (var fli = 0; fli < 3; fli++){
    var fmat = new THREE.MeshBasicMaterial({ color: flameCols[fli], transparent: true, opacity: 0.9, depthWrite: false });
    var fl = new THREE.Mesh(g.flame, fmat);
    fl.position.set(0.18 + (fli - 1) * 0.24, bodyH + 0.38, (fli % 2 ? 0.12 : -0.10));
    grp.add(fl);
    flames.push({ mesh: fl, mat: fmat, baseY: bodyH + 0.38, phase: fli * 2.1 });
  }

  var smokes = [];
  for (var si = 0; si < 8; si++){
    var smat = new THREE.MeshBasicMaterial({ color: si % 2 ? 0x22201e : 0x33302d, transparent: true, opacity: 0.55, depthWrite: false });
    var sm = new THREE.Mesh(g.smoke, smat);
    grp.add(sm);
    smokes.push({
      mesh: sm, mat: smat,
      phase: si / 8,
      speed: 0.26 + (si % 3) * 0.04,
      ox: ((si % 3) - 1) * 0.16,
      oz: (((si + 1) % 3) - 1) * 0.14
    });
  }

  grp.userData.emberMat = emberMat;
  grp.userData.flames = flames;
  grp.userData.smokes = smokes;
  return grp;
}
function spawnWreck(src){
  if (!S) return null;
  if (!S.wrecks) S.wrecks = [];
  var kind = src.kind || 'squad';
  var angle = src.angle !== undefined ? src.angle : (src.moveDir !== undefined ? src.moveDir : (src.dir !== undefined ? src.dir : 0));
  var hl = kind === 'swatvan' ? 32 : 28;
  var hw = kind === 'swatvan' ? 16 : 14;
  var ca = Math.cos(angle), sa = Math.sin(angle);
  var ax = Math.abs(ca) * hl + Math.abs(sa) * hw;
  var ay = Math.abs(sa) * hl + Math.abs(ca) * hw;
  var w = {
    x: src.x, y: src.y, kind: kind, angle: angle, ca: ca, sa: sa,
    hl: hl, hw: hw, ax: ax, ay: ay, r: kind === 'swatvan' ? 34 : 30,
    t: Math.random() * 10, mesh: makeWreckMesh(kind)
  };
  w.mesh.position.set(to3X(w.x), 0, to3Z(w.y));
  w.mesh.rotation.y = -w.angle;
  scene.add(w.mesh);
  S.wrecks.push(w);
  return w;
}
function updateWrecks(dt){
  if (!S || !S.wrecks || !S.wrecks.length) return;
  for (var i = 0; i < S.wrecks.length; i++){
    var w = S.wrecks[i];
    w.t += dt;
    if (!w.mesh || !w.mesh.visible) continue;
    var ud = w.mesh.userData;
    if (!ud) continue;
    if (ud.emberMat){
      var eb = 0.65 + 0.35 * Math.sin(w.t * 7.5 + i);
      ud.emberMat.color.setRGB(1.0 * eb, 0.35 * eb, 0.06 * eb);
    }
    if (ud.flames){
      for (var fi = 0; fi < ud.flames.length; fi++){
        var fl = ud.flames[fi];
        var flFlick = 0.65 + 0.45 * Math.sin(w.t * 13 + fl.phase);
        fl.mesh.scale.set(0.85 + 0.2 * Math.cos(w.t * 11 + fl.phase), flFlick, 0.85);
        fl.mesh.position.y = fl.baseY + (flFlick - 0.65) * 0.16;
        fl.mat.opacity = 0.72 + 0.24 * Math.sin(w.t * 9 + fl.phase);
      }
    }
    if (ud.smokes){
      for (var si = 0; si < ud.smokes.length; si++){
        var sm = ud.smokes[si];
        sm.phase = (sm.phase + dt * sm.speed) % 1;
        var ph = sm.phase;
        var sc = 0.65 + ph * 1.9;
        sm.mesh.scale.set(sc, sc * 0.85, sc);
        sm.mesh.position.set(
          sm.ox + ph * 0.95 + Math.sin(w.t * 1.8 + si) * 0.14,
          0.95 + ph * 4.5,
          sm.oz + ph * 0.45 + Math.cos(w.t * 1.5 + si) * 0.12
        );
        sm.mat.opacity = (ph < 0.15 ? ph / 0.15 : 1 - (ph - 0.15) / 0.85) * 0.62;
      }
    }
  }
}
function wreckVehicleByBrute(target, isRoadblock, isTraffic){
  if (!target) return;
  var list = isRoadblock ? S.roadblocks : (isTraffic ? S.traffic : S.vehicles);
  var idx = list ? list.indexOf(target) : -1;
  if (idx < 0) return;
  var tx = target.x, ty = target.y, tkind = target.kind || 'squad';
  var tang = isRoadblock ? -(target.vehRot || 0)
    : (target.moveDir !== undefined ? target.moveDir : (target.dir !== undefined ? target.dir : (target.angle || 0)));
  var hadTrafficDriver = isTraffic && !target.driverGone && (target.state === 'drive' || target.state === 'abandoning');
  if (hadTrafficDriver) target.driverGone = true;
  var vehCrew = (!isRoadblock && !isTraffic) ? (target.crewCount !== undefined ? target.crewCount : 2) : 0;
  var vehDoors = vehCrew > 0 ? crewDoors(target) : null;
  if (!isRoadblock && !isTraffic){
    target.crewCount = 0;
    target.officersInside = 0;
  }
  removeMesh(target);
  list.splice(idx, 1);
  if (hadTrafficDriver){
    var dp = freeNear(tx + 28, ty + 20, 14);
    var dnz = makeZombie('standard', dp.x, dp.y);
    dnz.shudderT = 0.55;
    S.zombies.push(dnz);
    S.infected++;
    gainBiomass(bioValue('civ', true), dp.x, dp.y);
    spawnInfectBurst(dp.x, dp.y);
    if (!S.outbreakStarted) triggerOutbreak(dp.x, dp.y);
    checkThreat(); updateHUD();
  }
  if (vehCrew > 0){
    var vKind = tkind === 'squad' ? 'police' : tkind === 'swatvan' ? 'swat' : 'mil';
    var vBio = (vKind === 'swat') ? 4 : bioValue(vKind, true);
    for (var ci = 0; ci < vehCrew; ci++){
      var baseDoor = vehDoors[ci % vehDoors.length];
      var pt = ci < vehDoors.length ? baseDoor : freeNear(baseDoor.x + (ci % 2 ? 18 : -18), baseDoor.y + (ci * 14 - 20), 14);
      var cnz = makeZombie('standard', pt.x, pt.y);
      cnz.shudderT = 0.55;
      S.zombies.push(cnz);
      S.infected++;
      gainBiomass(vBio, pt.x, pt.y);
      spawnInfectBurst(pt.x, pt.y);
    }
    if (!S.outbreakStarted) triggerOutbreak(tx, ty);
    checkThreat(); updateHUD();
  }
  spawnExplosion(tx, ty);
  spawnWreck({ x: tx, y: ty, kind: tkind, angle: tang });
  panicNearby(tx, ty, 260, 4.5);
  gainBiomass(10, tx, ty);
}

var SMASH_TOTAL = 1.15, SMASH_IMPACT_AT = 0.43; /* anim length · time-left when fists land */
function startBrutalSmash(z){
  z.smashAnimT = SMASH_TOTAL; z.smashPending = true;
  playBruteWindupSound();
}
var _smashGeos = {};
function getSmashGeos(R){
  if (_smashGeos[R]) return _smashGeos[R];
  return (_smashGeos[R] = {
    ring: new THREE.RingGeometry(R * SCALE * 0.88, R * SCALE, 36),
    ring2: new THREE.RingGeometry(R * SCALE * 0.8, R * SCALE * 0.92, 36),
    fill: new THREE.CircleGeometry(R * SCALE * 0.88, 32),
    disc: new THREE.CircleGeometry(R * SCALE * 0.45, 24)
  });
}
function doBrutalSmash(z){
  z.smashCd = 1.6 + Math.random() * 0.35;
  S.shake = Math.max(S.shake, 11);
  playBruteImpactSound();
  burst(z.x, z.y, 0xff5a3c, 16);
  burst(z.x, z.y, 0x8a7a5f, 10);
  burst(z.x, z.y, 0xd9cdb4, 6);
  var R = z.smashRadius, sg = getSmashGeos(R);
  var ring = new THREE.Mesh(sg.ring,
    new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(to3X(z.x), 0.14, to3Z(z.y)); ring.renderOrder = 3; scene.add(ring);
  var ring2 = new THREE.Mesh(sg.ring2,
    new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.set(to3X(z.x), 0.15, to3Z(z.y)); ring2.renderOrder = 3; scene.add(ring2);
  var fill = new THREE.Mesh(sg.fill,
    new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2; fill.position.set(to3X(z.x), 0.12, to3Z(z.y)); fill.renderOrder = 3; scene.add(fill);
  var disc = new THREE.Mesh(sg.disc,
    new THREE.MeshBasicMaterial({ color: 0x1a0c08, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(to3X(z.x), 0.13, to3Z(z.y)); disc.renderOrder = 3; scene.add(disc);
  S.smashes.push({ x: z.x, y: z.y, t: 0, dur: .6, mesh: ring, mesh2: ring2, fill: fill, disc: disc });
  /* Vehicles (response, roadblocks & civilian traffic) take 130 slam damage (3 slams wreck any vehicle) */
  var veh = S.vehicles.slice();
  for (var vi = 0; vi < veh.length; vi++){
    var v = veh[vi];
    if (dist(z, v) <= z.smashRadius + v.r){
      v.hp -= 130; burst(v.x, v.y, 0xffc857, 10);
      if (v.hp <= 0) wreckVehicleByBrute(v, false, false);
    }
  }
  var rbs = (S.roadblocks || []).slice();
  for (var ri = 0; ri < rbs.length; ri++){
    var rb = rbs[ri];
    if (dist(z, rb) <= z.smashRadius + rb.r){
      rb.hp -= 130; burst(rb.x, rb.y, 0xffc857, 10);
      if (rb.hp <= 0) wreckVehicleByBrute(rb, true, false);
    }
  }
  var trfs = (S.traffic || []).slice();
  for (var ti = 0; ti < trfs.length; ti++){
    var tc = trfs[ti];
    if (dist(z, tc) <= z.smashRadius + (tc.r || 26)){
      tc.hp = (tc.hp !== undefined ? tc.hp : 300) - 130;
      tc.stunT = 2.6; tc.speed = 0; tc.turn = null;
      burst(tc.x, tc.y, 0xffc857, 10);
      if (tc.hp <= 0) wreckVehicleByBrute(tc, false, true);
    }
  }
  /* Humans in the ring:
     - Civilians: DAMAGE first (stagger + knockback, flashed pale), then turn via h.turnT (unchanged).
     - Police / SWAT / Military: Brute NEVER turns them — its attacks deal damage and kill them. */
  var victims = S.humans.slice(), caught = 0;
  for (var hi = 0; hi < victims.length; hi++){
    var h = victims[hi];
    if (dist(z, h) <= z.smashRadius + h.r){
      caught++;
      var dx = h.x - z.x, dy = h.y - z.y, dd = Math.sqrt(dx * dx + dy * dy) || 1;
      moveWithSlide(h, h.x + dx / dd * 30, h.y + dy / dd * 30);
      if (isArmedHuman(h)){
        h.hp -= 45;
        burst(h.x, h.y, 0xff5a4e, 8);
        if (h.hp <= 0) killHuman(h);
      } else {
        h.hp -= 34;
        burst(h.x, h.y, 0xe8dcc8, 5);
        h.turnT = 0.35;
        h.panicT = Math.max(h.panicT || 0, 3);
      }
    }
  }
  panicNearby(z.x, z.y, z.smashRadius + 170, 3.5);
}
function updateSmashes(dt){
  if (!S || !S.smashes) return;
  for (var i = S.smashes.length - 1; i >= 0; i--){
    var sm = S.smashes[i]; sm.t += dt;
    var k = Math.min(1, sm.t / sm.dur), sc = 0.18 + 0.82 * k;
    if (sm.mesh){ sm.mesh.scale.set(sc, sc, 1); sm.mesh.material.opacity = 0.9 * (1 - k); }
    if (sm.mesh2){ sm.mesh2.scale.set(sc * 0.92, sc * 0.92, 1); sm.mesh2.material.opacity = 0.8 * (1 - k); }
    if (sm.fill){ sm.fill.scale.set(sc, sc, 1); sm.fill.material.opacity = 0.22 * (1 - k); }
    if (sm.disc){ sm.disc.material.opacity = 0.5 * Math.max(0, 1 - k * 1.7); }
    if (k >= 1){
      if (sm.mesh){ scene.remove(sm.mesh); if (sm.mesh.material) sm.mesh.material.dispose(); }
      if (sm.mesh2){ scene.remove(sm.mesh2); if (sm.mesh2.material) sm.mesh2.material.dispose(); }
      if (sm.fill){ scene.remove(sm.fill); if (sm.fill.material) sm.fill.material.dispose(); }
      if (sm.disc){ scene.remove(sm.disc); if (sm.disc.material) sm.disc.material.dispose(); }
      S.smashes.splice(i, 1);
    }
  }
}
function tryMutate(cls, fromAI){
  if (!S || S.over || (S.demo && !fromAI)) return;
  if (!S.running && !fromAI) return;
  if (S.paused && !fromAI){
    playMutateDeniedSound();
    flashMutDenied(cls);
    return;
  }
  var cost = COSTS[cls];
  if (S.biomass < cost){
    playMutateDeniedSound();
    flashMutDenied(cls);
    return;
  }
  var best = null, bd = 1e9;
  for (var i = 0; i < S.zombies.length; i++){
    var z = S.zombies[i];
    if (z.cls !== 'standard') continue;
    var d = dist(z, S.player);
    if (d <= INFECT_RANGE && d < bd){ bd = d; best = z; }
  }
  if (!best){
    playMutateDeniedSound();
    flashMutDenied(cls);
    return;
  }
  S.biomass -= cost;
  var pos = { x: best.x, y: best.y };
  removeMesh(best);
  var nz = makeZombie(cls, pos.x, pos.y);
  clampWorld(nz, nz.r);
  attachMutateHighlight(nz);
  S.zombies[S.zombies.indexOf(best)] = nz;
  burst(pos.x, pos.y, 0xc77dff, 22);
  if (cls === 'brutal'){ S.brutalsMade++; S.shake = 8; }
  playMutateSound(cls, false);
  refreshMutationButtons(); updateHUD();
}
function refreshMutationButtons(){
  if (!S) return;
  [['btnInfector','infector'],['btnRunner','runner'],['btnMutator','mutator'],['btnBrutal','brutal']].forEach(function(pair){
    var el = document.getElementById(pair[0]); if (!el) return;
    var cost = COSTS[pair[1]], ready = S.biomass >= cost;
    el.classList.toggle('locked', !ready);
    el.classList.toggle('ready', ready);
    el.querySelector('.cost').textContent = String(cost);
  });
}

/* ---------------- FX ---------------- */
var partGeo = new THREE.SphereGeometry(0.11, 5, 4);
var partMatCache = {};
var partPool = [];
var MAX_PARTS = 72;
function releasePartMesh(m){
  if (!m) return;
  scene.remove(m);
  if (partPool.length < MAX_PARTS) partPool.push(m);
}
function burst(x, y, color, n){
  var mat = partMatCache[color] || (partMatCache[color] = new THREE.MeshBasicMaterial({ color: color }));
  for (var i = 0; i < n; i++){
    var a = Math.random()*Math.PI*2, sp = 40 + Math.random()*130;
    var m;
    if (S.parts.length >= MAX_PARTS){
      var old = S.parts.shift();
      m = old.mesh;
      if (m) m.material = mat;
    } else if (partPool.length){
      m = partPool.pop();
      m.material = mat;
      scene.add(m);
    } else {
      m = new THREE.Mesh(partGeo, mat);
      scene.add(m);
    }
    if (m) m.position.set(to3X(x), 1 + Math.random()*0.6, to3Z(y));
    S.parts.push({ x: x, y: y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, vz: 2.2 + Math.random()*2.5,
      life: .5 + Math.random()*.4, mesh: m });
  }
}
var infectBurstRingGeo = new THREE.RingGeometry(0.55, 0.92, 20);
var infectBurstFillGeo = new THREE.CircleGeometry(0.75, 16);
var infectBurstPuffGeo = new THREE.SphereGeometry(0.65, 10, 8);
var MAX_INFECT_BURSTS = 12;
function spawnInfectBurst(x, y){
  burst(x, y, 0x57e389, 14);
  burst(x, y, 0xa8ff6b, 10);
  if (!S || !S.infectBursts) return;
  while (S.infectBursts.length >= MAX_INFECT_BURSTS){
    var oldIb = S.infectBursts.shift();
    if (oldIb.ring){ scene.remove(oldIb.ring); oldIb.ring.material.dispose(); }
    if (oldIb.fill){ scene.remove(oldIb.fill); oldIb.fill.material.dispose(); }
    if (oldIb.puff){ scene.remove(oldIb.puff); oldIb.puff.material.dispose(); }
  }
  var ring = new THREE.Mesh(infectBurstRingGeo,
    new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(to3X(x), 0.16, to3Z(y));
  ring.scale.set(0.45, 0.45, 1);
  ring.renderOrder = 4;
  scene.add(ring);
  var fill = new THREE.Mesh(infectBurstFillGeo,
    new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2;
  fill.position.set(to3X(x), 0.14, to3Z(y));
  fill.scale.set(0.45, 0.45, 1);
  fill.renderOrder = 4;
  scene.add(fill);
  var puff = new THREE.Mesh(infectBurstPuffGeo,
    new THREE.MeshBasicMaterial({ color: 0x7dff9e, transparent: true, opacity: 0.72, depthWrite: false }));
  puff.position.set(to3X(x), 0.95, to3Z(y));
  puff.scale.set(0.55, 0.55, 0.55);
  puff.renderOrder = 5;
  scene.add(puff);
  S.infectBursts.push({ x: x, y: y, t: 0, dur: 0.72, ring: ring, fill: fill, puff: puff });
}
function updateInfectBursts(dt){
  if (!S || !S.infectBursts) return;
  for (var i = S.infectBursts.length - 1; i >= 0; i--){
    var ib = S.infectBursts[i];
    ib.t += dt;
    var k = Math.min(1, ib.t / ib.dur);
    var sc = 0.45 + 2.45 * k;
    if (ib.ring){
      ib.ring.scale.set(sc, sc, 1);
      ib.ring.material.opacity = 0.95 * (1 - k);
    }
    if (ib.fill){
      var fsc = 0.45 + 1.65 * k;
      ib.fill.scale.set(fsc, fsc, 1);
      ib.fill.material.opacity = 0.52 * Math.max(0, 1 - k * 1.15);
    }
    if (ib.puff){
      var psc = 0.55 + 1.45 * k;
      ib.puff.scale.set(psc, psc, psc);
      ib.puff.position.y = 0.95 + k * 1.35;
      ib.puff.material.opacity = 0.72 * Math.max(0, 1 - k * 1.1);
    }
    if (k >= 1){
      if (ib.ring){ scene.remove(ib.ring); ib.ring.material.dispose(); }
      if (ib.fill){ scene.remove(ib.fill); ib.fill.material.dispose(); }
      if (ib.puff){ scene.remove(ib.puff); ib.puff.material.dispose(); }
      S.infectBursts.splice(i, 1);
    }
  }
}
var hudEls = {};
function hudEl(id){ return hudEls[id] || (hudEls[id] = document.getElementById(id)); }
/* HUD: bars + Threat indicator + exactly two counters.
   Humans = living humans in the whole city (S.humans.length) — starts
   at the full population and counts DOWN as people are infected.
   Infected = S.infected — starts at 0 and counts UP per infection.
   All explanations live in the Guide. */
var THREAT_LABELS = ['Calm', 'Moderate', 'High', 'Moderately High', 'Severe'];
/* True person count of the world: foot humans + drivers still in
   driving/pulling-over traffic cars (1 each) + crews inside active
   response vehicles (2 each: squad = 2 officers, jeep = driver+gunner).
   Deploying a crew moves them hidden->foot (net 0); infecting a driver
   or a crew moves them hidden->zombie (Humans -1 per person, Infected
   +1 per person) — no double-counting, no phantom people. */
function hiddenPeopleCount(){
  if (!S) return 0;
  var n = 0, i;
  if (S.traffic) for (i = 0; i < S.traffic.length; i++){
    var c = S.traffic[i];
    if (!c.driverGone && (c.state === 'drive' || c.state === 'abandoning')) n++;
  }
  if (S.vehicles) for (i = 0; i < S.vehicles.length; i++){
    var v = S.vehicles[i];
    n += (v.crewCount !== undefined ? v.crewCount : 2);
  }
  return n;
}
function totalHumans(){ if (!S) return 0; return S.humans.length + hiddenPeopleCount(); }
var _hudCache = {};
var GRENADE_COST = 5, GRENADE_RADIUS = 96, GRENADE_THROW_DIST = 230, GAS_CLOUD_DUR = 4.5;
function updateHUD(){
  if (!S) return;
  var p = S.player;
  var lifePct = Math.max(0, Math.min(100, Math.ceil(p.hp / p.maxhp * 100)));
  var lw = Math.max(0, p.hp / p.maxhp * 100).toFixed(1) + '%';
  var ln = lifePct + '%';
  var bioPts = Math.max(0, Math.min(BIO_MAX, Math.round(S.biomass)));
  var bw = Math.min(100, S.biomass / BIO_MAX * 100).toFixed(1) + '%';
  var bn = bioPts + ' / ' + BIO_MAX;
  var th = totalHumans();
  var inf = S.infected;
  var lvl = S.threat || 0;
  var gOnCd = p.grenadeCd > 0;
  var gNoBio = p.grenadeCd <= 0 && S.biomass < GRENADE_COST;
  var gcd = gOnCd ? p.grenadeCd.toFixed(1) + 's' : (gNoBio ? GRENADE_COST + ' BIO' : 'READY');
  if (_hudCache.lw !== lw){ _hudCache.lw = lw; hudEl('lifeFill').style.width = lw; }
  if (_hudCache.ln !== ln){ _hudCache.ln = ln; hudEl('lifeNum').textContent = ln; }
  if (_hudCache.bw !== bw){ _hudCache.bw = bw; hudEl('bioFill').style.width = bw; }
  if (_hudCache.bn !== bn){ _hudCache.bn = bn; hudEl('bioNum').textContent = bn; }
  if (_hudCache.th !== th){ _hudCache.th = th; hudEl('humansNum').textContent = th; }
  if (_hudCache.inf !== inf){ _hudCache.inf = inf; hudEl('infNum').textContent = inf; }
  if (_hudCache.gcd !== gcd){
    _hudCache.gcd = gcd;
    var gTxt = hudEl('grenadeCdTxt'); if (gTxt) gTxt.textContent = gcd;
  }
  if (_hudCache.gOnCd !== gOnCd){
    _hudCache.gOnCd = gOnCd;
    var gBtn = hudEl('btnGrenade'); if (gBtn) gBtn.classList.toggle('on-cd', gOnCd);
  }
  if (_hudCache.gNoBio !== gNoBio){
    _hudCache.gNoBio = gNoBio;
    var gBtn2 = hudEl('btnGrenade'); if (gBtn2) gBtn2.classList.toggle('no-bio', gNoBio);
  }
  if (_hudCache.lvl !== lvl){
    _hudCache.lvl = lvl;
    hudEl('threatNum').textContent = THREAT_LABELS[lvl] || 'Calm';
    var chip = hudEl('threatChip'); if (chip) chip.setAttribute('data-lvl', String(lvl));
  }
}

/* ---------------- Input ---------------- */
var keys = {}, joy = { active: false, id: null, dx: 0, dy: 0 };
window.addEventListener('keydown', function(e){
  if (S && S.demo) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key === ' '){ e.preventDefault(); if (!e.repeat) doInfect(); }
  if (e.key.toLowerCase() === 'g' && !e.repeat) doGrenade();
  if (e.key.toLowerCase() === 'v' || e.key.toLowerCase() === 'c') setViewMode(viewMode === 'fp' ? 'third' : 'fp');
  if (e.key === '1') tryMutate('infector');
  if (e.key === '2') tryMutate('runner');
  if (e.key === '3') tryMutate('brutal');
  if (e.key === '4') tryMutate('mutator');
});
window.addEventListener('keyup', function(e){ keys[e.key.toLowerCase()] = false; });
var joyBase = document.getElementById('joyBase'), joyKnob = document.getElementById('joyKnob');
function joyMove(t){
  var r = joyBase.getBoundingClientRect();
  var cx = r.left + r.width/2, cy = r.top + r.height/2;
  var dx = t.clientX - cx, dy = t.clientY - cy;
  var d = Math.sqrt(dx*dx + dy*dy), max = r.width/2 - 8;
  if (d > max){ dx = dx/d*max; dy = dy/d*max; }
  joy.dx = dx / max; joy.dy = dy / max;
  joyKnob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
}
joyBase.addEventListener('pointerdown', function(e){ joy.active = true; joy.id = e.pointerId; joyBase.setPointerCapture(e.pointerId); joyMove(e); });
joyBase.addEventListener('pointermove', function(e){ if (joy.active && e.pointerId === joy.id) joyMove(e); });
function joyEnd(e){ if (e.pointerId === joy.id){ joy.active = false; joy.dx = 0; joy.dy = 0; joyKnob.style.transform = 'translate(-50%,-50%)'; } }
joyBase.addEventListener('pointerup', joyEnd); joyBase.addEventListener('pointercancel', joyEnd);
function bindBtn(id, fn){
  var el = document.getElementById(id);
  var lastPtr = 0;
  el.addEventListener('pointerdown', function(e){ e.preventDefault(); lastPtr = Date.now(); fn(); });
  el.addEventListener('pointerup', function(){ lastPtr = Date.now(); });
  el.addEventListener('click', function(e){ if (Date.now() - lastPtr < 450) return; e.preventDefault(); fn(); });
}
bindBtn('btnInfect', doInfect);
bindBtn('btnGrenade', doGrenade);
bindBtn('btnInfector', function(){ tryMutate('infector'); });
bindBtn('btnRunner', function(){ tryMutate('runner'); });
bindBtn('btnBrutal', function(){ tryMutate('brutal'); });
bindBtn('btnMutator', function(){ tryMutate('mutator'); });
function doGrenade(fromAI){
  if (!S || !S.running || S.paused || S.over || (S.demo && !fromAI)) return;
  var p = S.player;
  if (p.grenadeCd > 0){ playDenyBlipSound(); return; }
  if (S.biomass < GRENADE_COST){
    playDenyBlipSound();
    return;
  }
  S.biomass -= GRENADE_COST;
  var gx = Math.max(40, Math.min(WORLD.w - 40, p.x + Math.cos(p.dir) * GRENADE_THROW_DIST));
  var gy = Math.max(40, Math.min(WORLD.h - 40, p.y + Math.sin(p.dir) * GRENADE_THROW_DIST));
  p.grenadeCd = 4.0;
  p.throwAnimT = 0.55;
  launchGrenade(p.x, p.y, gx, gy, true);
  refreshMutationButtons();
  updateHUD();
}
function doInfect(fromAI){
  if (!S || !S.running || S.paused || S.over || (S.demo && !fromAI)) return;
  var p = S.player;
  if (p.infectCd > 0) return;
  var best = null, bestEdge = Infinity;
  for (var i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    var d = dist(p, h);
    if (d <= INFECT_RANGE + h.r){
      var ed = d - h.r;
      if (ed < bestEdge){ bestEdge = ed; best = h; }
    }
  }
  var bv = null, bvEdge = Infinity;
  for (var vi = 0; vi < S.vehicles.length; vi++){
    var v = S.vehicles[vi];
    if (v.crewCount !== undefined && v.crewCount <= 0) continue;
    var reachV = Math.max(92, INFECT_RANGE + v.r);
    var vd = dist(p, v);
    if (vd <= reachV){
      var ved = vd - v.r;
      if (ved < bvEdge){ bvEdge = ved; bv = v; }
    }
  }
  var bc = null, bcEdge = Infinity;
  for (var ci = 0; ci < S.traffic.length; ci++){
    var car = S.traffic[ci];
    if (car.driverGone || (car.state !== 'drive' && car.state !== 'abandoning')) continue;
    var cr = car.r || 26;
    var reachC = Math.max(92, INFECT_RANGE + cr);
    var cd = dist(p, car);
    if (cd <= reachC){
      var ced = cd - cr;
      if (ced < bcEdge){ bcEdge = ced; bc = car; }
    }
  }
  if (best && bestEdge <= bvEdge && bestEdge <= bcEdge){
    p.infectCd = .38;
    burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 5);
    infectHuman(best, true, true); /* the player earns the full rate */
    return;
  }
  if (bv && bvEdge <= bcEdge){
    p.infectCd = .38;
    burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 5);
    infectVehicleCrew(bv, true);
    return;
  }
  if (bc){
    p.infectCd = .38;
    burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 5);
    infectDriver(bc, true);
    return;
  }
  /* Missed (nobody inside the green circle): Zone 2 uniform red ring
     pulse + whiff, no INFECT cooldown, no popup text */
  p.ringMissT = 0.45;
  burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0xff7b6b, 3);
  playInfectWhiffSound();
}

/* ---------------- AI (unchanged rules) ---------------- */
/* ============================================================
   PATHING (item 10) — corner-waypoint steering. When the straight
   line to the target is blocked by a building, the mover commits
   to the best padded CORNER of that building as a temporary
   waypoint (shortest corner route: mover->corner + corner->target),
   walks to it, and only then resumes the straight chase. The
   commitment matters: bend-only steering wedges head-on at a
   wall's midpoint (both sides look equal forever), while a chosen
   corner is a fixed goal the mover actually reaches. An axis-slide
   fallback in moveEntity covers the pond/fountain and any residual
   contact, so nothing grinds against a wall.
   ============================================================ */
var _blkBox = { x: 0, y: 0, w: 0, h: 0 };
function blockingBuilding(e, ux, uy, tx, ty){
  var probe = e.r + 34;
  var px = e.x + ux * probe, py = e.y + uy * probe;
  if (_bGrid){
    var gx = Math.max(0, Math.min(_bGridCols - 1, (px / _bGridCell) | 0));
    var gy = Math.max(0, Math.min(_bGridRows - 1, (py / _bGridCell) | 0));
    var cell = _bGrid[gy * _bGridCols + gx];
    if (cell){
      for (var i = 0; i < cell.length; i++){
        var b = cell[i];
        if (px > b.x - e.r && px < b.x + b.w + e.r && py > b.y - e.r && py < b.y + b.h + e.r) return b;
      }
    }
  }
  if (S && S.roadblocks){
    for (var j = 0; j < S.roadblocks.length; j++){
      var rb = S.roadblocks[j];
      var rbx = rb.x - rb.hw, rby = rb.y - rb.hh, rbw = rb.hw * 2, rbh = rb.hh * 2;
      if (px > rbx - e.r && px < rbx + rbw + e.r && py > rby - e.r && py < rby + rbh + e.r){
        _blkBox.x = rbx; _blkBox.y = rby; _blkBox.w = rbw; _blkBox.h = rbh;
        return _blkBox;
      }
    }
  }
  if (S && S.wrecks){
    for (var k = 0; k < S.wrecks.length; k++){
      var wk = S.wrecks[k];
      var wkx = wk.x - wk.ax, wky = wk.y - wk.ay, wkw = wk.ax * 2, wkh = wk.ay * 2;
      if (px > wkx - e.r && px < wkx + wkw + e.r && py > wky - e.r && py < wky + wkh + e.r){
        _blkBox.x = wkx; _blkBox.y = wky; _blkBox.w = wkw; _blkBox.h = wkh;
        return _blkBox;
      }
    }
  }
  if (!(e && e.isVeh)){
    var hasT = (tx !== undefined && ty !== undefined);
    if (_pGrid){
      var pgx = Math.max(0, Math.min(_bGridCols - 1, (px / _bGridCell) | 0));
      var pgy = Math.max(0, Math.min(_bGridRows - 1, (py / _bGridCell) | 0));
      var pcell = _pGrid[pgy * _bGridCols + pgx];
      if (pcell){
        var pExcl = window.__parkedExcluded;
        for (var pi = 0; pi < pcell.length; pi++){
          var pk = pcell[pi];
          if (!pk.noConvert && pExcl && pExcl[pk.specIdx]) continue;
          var pkAx = Math.abs(pk.ca) * pk.hl + Math.abs(pk.sa) * pk.hw;
          var pkAy = Math.abs(pk.sa) * pk.hl + Math.abs(pk.ca) * pk.hw;
          if (px > pk.x - pkAx - e.r && px < pk.x + pkAx + e.r && py > pk.y - pkAy - e.r && py < pk.y + pkAy + e.r){
            if (hasT && Math.abs(tx - pk.x) < pkAx + 20 && Math.abs(ty - pk.y) < pkAy + 20) continue;
            _blkBox.x = pk.x - pkAx; _blkBox.y = pk.y - pkAy; _blkBox.w = pkAx * 2; _blkBox.h = pkAy * 2;
            return _blkBox;
          }
        }
      }
    }
    if (S && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var tc = S.traffic[ti];
        var tca = tc._ca !== undefined ? tc._ca : Math.cos(tc.angle || 0);
        var tsa = tc._sa !== undefined ? tc._sa : Math.sin(tc.angle || 0);
        var thl = tc.hl || 25.5, thw = tc.hw || 12.5;
        var tax = Math.abs(tca) * thl + Math.abs(tsa) * thw;
        var tay = Math.abs(tsa) * thl + Math.abs(tca) * thw;
        if (px > tc.x - tax - e.r && px < tc.x + tax + e.r && py > tc.y - tay - e.r && py < tc.y + tay + e.r){
          if (hasT && Math.abs(tx - tc.x) < tax + 24 && Math.abs(ty - tc.y) < tay + 24) continue;
          _blkBox.x = tc.x - tax; _blkBox.y = tc.y - tay; _blkBox.w = tax * 2; _blkBox.h = tay * 2;
          return _blkBox;
        }
      }
    }
    if (S && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var vh = S.vehicles[vi];
        var vfa = vh.moveDir !== undefined ? vh.moveDir : (vh.dir !== undefined ? vh.dir : (vh.angle || 0));
        var vca = vh._ca !== undefined ? vh._ca : Math.cos(vfa);
        var vsa = vh._sa !== undefined ? vh._sa : Math.sin(vfa);
        var vhl = vh.hl || 28, vhw = vh.hw || 14;
        var vax = Math.abs(vca) * vhl + Math.abs(vsa) * vhw;
        var vay = Math.abs(vsa) * vhl + Math.abs(vca) * vhw;
        if (px > vh.x - vax - e.r && px < vh.x + vax + e.r && py > vh.y - vay - e.r && py < vh.y + vay + e.r){
          if (hasT && Math.abs(tx - vh.x) < vax + 24 && Math.abs(ty - vh.y) < vay + 24) continue;
          _blkBox.x = vh.x - vax; _blkBox.y = vh.y - vay; _blkBox.w = vax * 2; _blkBox.h = vay * 2;
          return _blkBox;
        }
      }
    }
    if (S && S.huskBoxes){
      for (var hbi = 0; hbi < S.huskBoxes.length; hbi++){
        var hb = S.huskBoxes[hbi];
        var hax = Math.abs(hb.ca) * hb.hl + Math.abs(hb.sa) * hb.hw;
        var hay = Math.abs(hb.sa) * hb.hl + Math.abs(hb.ca) * hb.hw;
        if (px > hb.x - hax - e.r && px < hb.x + hax + e.r && py > hb.y - hay - e.r && py < hb.y + hay + e.r){
          _blkBox.x = hb.x - hax; _blkBox.y = hb.y - hay; _blkBox.w = hax * 2; _blkBox.h = hay * 2;
          return _blkBox;
        }
      }
    }
  }
  return null;
}
var _cornerOut = { x: 0, y: 0 };
function pickCorner(e, b, tx, ty){
  var pad = e.r + 16;
  var c0x = b.x - pad, c0y = b.y - pad;
  var c1x = b.x + b.w + pad, c1y = b.y - pad;
  var c2x = b.x - pad, c2y = b.y + b.h + pad;
  var c3x = b.x + b.w + pad, c3y = b.y + b.h + pad;
  var bestScore = 1e18, bx = c0x, by = c0y, found = false;
  var cx, cy, dc, score;
  for (var i = 0; i < 4; i++){
    if (i === 0){ cx = c0x; cy = c0y; }
    else if (i === 1){ cx = c1x; cy = c1y; }
    else if (i === 2){ cx = c2x; cy = c2y; }
    else { cx = c3x; cy = c3y; }
    dc = Math.sqrt((cx - e.x) * (cx - e.x) + (cy - e.y) * (cy - e.y));
    score = dc + Math.sqrt((tx - cx) * (tx - cx) + (ty - cy) * (ty - cy));
    if (cx < e.r || cx > WORLD.w - e.r || cy < e.r || cy > WORLD.h - e.r || collide(cx, cy, e.r)) score += 400;
    if (dc < 44) score += 500;
    if (score < bestScore){ bestScore = score; bx = cx; by = cy; found = true; }
  }
  if (!found) return null;
  _cornerOut.x = bx; _cornerOut.y = by;
  return _cornerOut;
}
var _eGridCell = 180;
var _eGridCols = Math.ceil(WORLD.w / _eGridCell) + 1;
var _eGridRows = Math.ceil(WORLD.h / _eGridCell) + 1;
var _hGrid = null, _zGrid = null, _hGridValid = false, _zGridValid = false;
function initEntityGrids(){
  var total = _eGridCols * _eGridRows, i;
  _hGrid = new Array(total);
  _zGrid = new Array(total);
  for (i = 0; i < total; i++){ _hGrid[i] = []; _zGrid[i] = []; }
}
function rebuildEntityGrids(){
  if (!_hGrid) initEntityGrids();
  var total = _eGridCols * _eGridRows, i, e, gx, gy;
  for (i = 0; i < total; i++){ _hGrid[i].length = 0; _zGrid[i].length = 0; }
  if (S && S.humans){
    for (i = 0; i < S.humans.length; i++){
      e = S.humans[i];
      gx = Math.max(0, Math.min(_eGridCols - 1, (e.x / _eGridCell) | 0));
      gy = Math.max(0, Math.min(_eGridRows - 1, (e.y / _eGridCell) | 0));
      _hGrid[gy * _eGridCols + gx].push(e);
    }
    _hGridValid = true;
  } else _hGridValid = false;
  if (S && S.zombies){
    for (i = 0; i < S.zombies.length; i++){
      e = S.zombies[i];
      gx = Math.max(0, Math.min(_eGridCols - 1, (e.x / _eGridCell) | 0));
      gy = Math.max(0, Math.min(_eGridRows - 1, (e.y / _eGridCell) | 0));
      _zGrid[gy * _eGridCols + gx].push(e);
    }
    _zGridValid = true;
  } else _zGridValid = false;
}
function nearestInGrid(grid, list, from){
  if (!list || !list.length) return null;
  if (!grid || list.length <= 16){
    var sb = null, sd2 = 1e24, sx = from.x, sy = from.y;
    for (var si = 0; si < list.length; si++){
      var it = list[si], dx = sx - it.x, dy = sy - it.y, d2 = dx * dx + dy * dy;
      if (d2 < sd2){ sd2 = d2; sb = it; }
    }
    return sb;
  }
  var cx = Math.max(0, Math.min(_eGridCols - 1, (from.x / _eGridCell) | 0));
  var cy = Math.max(0, Math.min(_eGridRows - 1, (from.y / _eGridCell) | 0));
  var maxRing = Math.max(_eGridCols, _eGridRows);
  var best = null, bd2 = 1e24, fx = from.x, fy = from.y;
  var stopRing = maxRing;
  for (var r = 0; r <= stopRing; r++){
    var y0 = Math.max(0, cy - r), y1 = Math.min(_eGridRows - 1, cy + r);
    var x0 = Math.max(0, cx - r), x1 = Math.min(_eGridCols - 1, cx + r);
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        if (r > 0 && gx !== x0 && gx !== x1 && gy !== y0 && gy !== y1) continue;
        var cell = grid[gy * _eGridCols + gx];
        for (var k = 0; k < cell.length; k++){
          var o = cell[k], odx = fx - o.x, ody = fy - o.y, d2o = odx * odx + ody * ody;
          if (d2o < bd2){
            bd2 = d2o; best = o;
            var needRings = Math.ceil(Math.sqrt(bd2) / _eGridCell) + 1;
            if (needRings < stopRing) stopRing = needRings;
          }
        }
      }
    }
  }
  return best;
}
function moveEntity(e, tx, ty, speed, dt){
  var dx = tx - e.x, dy = ty - e.y, d = Math.sqrt(dx*dx + dy*dy);
  if (d < 4){ e.wpX = null; return; }
  var ux = dx / d, uy = dy / d;
  var blk = blockingBuilding(e, ux, uy, tx, ty);
  /* Waypoint lifecycle: drop it once reached, or once the straight
     line to the real target is clear again */
  if (e.wpX !== undefined && e.wpX !== null){
    var wd = Math.sqrt((e.x - e.wpX) * (e.x - e.wpX) + (e.y - e.wpY) * (e.y - e.wpY));
    if (wd < 24 || !blk) e.wpX = null;
  }
  if (blk && (e.wpX === undefined || e.wpX === null)){
    var c = pickCorner(e, blk, tx, ty);
    if (c){ e.wpX = c.x; e.wpY = c.y; }
  }
  var gx = tx, gy = ty;
  if (e.wpX !== undefined && e.wpX !== null){ gx = e.wpX; gy = e.wpY; }
  var gdx = gx - e.x, gdy = gy - e.y, gd = Math.sqrt(gdx * gdx + gdy * gdy) || 1;
  ux = gdx / gd; uy = gdy / gd;
  var step = speed * dt;
  var nx = e.x + ux * step, ny = e.y + uy * step;
  moveWithSlide(e, nx, ny);
  e.dir = Math.atan2(uy, ux); e.walk += dt * 9;
}
function nearest(list, from, filter){
  if (!filter){
    if (S && list === S.humans && _hGridValid) return nearestInGrid(_hGrid, list, from);
    if (S && list === S.zombies && _zGridValid) return nearestInGrid(_zGrid, list, from);
  }
  var best = null, bd2 = 1e24, fx = from.x, fy = from.y;
  for (var i = 0; i < list.length; i++){
    var item = list[i];
    if (filter && !filter(item)) continue;
    var dx = fx - item.x, dy = fy - item.y;
    var d2 = dx * dx + dy * dy;
    if (d2 < bd2){ bd2 = d2; best = item; }
  }
  return best;
}
var _shotGeoCache = {}, _shotMatCache = {};
function spawnShot(x, y, dir, dmg, from, big, kind){
  if (S && from === 'human') S.humanShots = (S.humanShots || 0) + 1;
  var isBurst = kind === 'swat' || kind === 'mil' || kind === 'mg';
  var sp = kind === 'mg' ? 530 : kind === 'mil' ? 500 : kind === 'swat' ? 470 : (big ? 380 : 430);
  var col = kind === 'mg' ? 0xff9f38 : kind === 'mil' ? 0xffb347 : kind === 'swat' ? 0xfff08a : (big ? 0xffb347 : 0xffe27a);
  var gKey = isBurst ? (kind === 'mg' ? 'mg' : 'burst') : (big ? 'big' : 'std');
  var geo = _shotGeoCache[gKey] || (_shotGeoCache[gKey] = isBurst ? new THREE.BoxGeometry(kind === 'mg' ? 0.50 : 0.42, 0.08, 0.08) : new THREE.SphereGeometry(big ? 0.28 : 0.15, 8, 6));
  var mat = _shotMatCache[col] || (_shotMatCache[col] = new THREE.MeshBasicMaterial({ color: col }));
  var m = new THREE.Mesh(geo, mat);
  if (isBurst) m.rotation.y = -dir;
  m.position.set(to3X(x), kind === 'mg' ? 1.45 : 1.15, to3Z(y)); scene.add(m);
  if (isBurst) burst(x + Math.cos(dir) * 16, y + Math.sin(dir) * 16, col, kind === 'mg' ? 3 : 2);
  S.shots.push({ x: x, y: y, ox: x, oy: y, vx: Math.cos(dir) * sp, vy: Math.sin(dir) * sp, dmg: dmg, life: kind === 'mg' ? 1.05 : big ? 1.1 : .85, from: from, big: big, kind: kind || 'police', mesh: m });
}
function updateHumans(dt){
  for (var i = S.humans.length - 1; i >= 0; i--){
    var h = S.humans[i];
    h.panicT = Math.max(0, (h.panicT || 0) - dt);
    h.screamCd = Math.max(0, (h.screamCd || 0) - dt);
    /* Brutal slam victims: damaged first, THEN they turn (viewer order) */
    if (h.turnT){ h.turnT -= dt; if (h.turnT <= 0){ h.turnT = 0; infectHuman(h, false, true); continue; } } /* turned by a Brute slam — full rate */
    /* ---- CALM DAY: before the first infection nobody is a threat and
       nobody is threatened. Civilians stroll, officers patrol slowly,
       nobody flees the player and nobody shoots. ---- */
    if (!S.outbreakStarted){
      if (h.inPark) parkPedUpdate(h, dt);
      else if (h.pAxis) calmPedUpdate(h, dt);
      else { h.wt -= dt; if (h.wt <= 0){ h.wt = 2 + Math.random()*3; h.dir = Math.random()*Math.PI*2; }
        moveEntity(h, h.x + Math.cos(h.dir)*55, h.y + Math.sin(h.dir)*55, h.speed * .5, dt); }
      h.meleeCd -= dt;
      continue;
    }
    h.crossing = false;
    var threat = nearest(S.zombies, h); var tp = S.player;
    var td = threat ? dist(h, threat) : 1e9, pd = dist(h, tp);
    var nw = (h.kind === 'civ' && S.wrecks && S.wrecks.length) ? nearest(S.wrecks, h) : null;
    var wd = nw ? dist(h, nw) : 1e9;
    var fleeFrom = null;
    if (td < 210) fleeFrom = threat;
    else if (pd < 150 && h.kind === 'civ') fleeFrom = tp;
    else if (wd < 210 && h.kind === 'civ') fleeFrom = nw;
    if (h.kind === 'civ' && fleeFrom && h.panicT <= 0){
      h.panicT = 3.5 + Math.random()*1.5;
      panicNearby(h.x, h.y, 160, 3);
    }
    if (h.kind === 'civ'){
      if (fleeFrom){
        var panicked = h.panicT > 0;
        if (panicked && h.screamCd <= 0){ h.screamCd = 3 + Math.random()*3; }
        moveEntity(h, h.x + (h.x - fleeFrom.x), h.y + (h.y - fleeFrom.y), h.speed * (panicked ? 2.35 : 1.7), dt);
      }
      else { h.wt -= dt; if (h.wt <= 0){ h.wt = 1.5 + Math.random()*2.5; h.dir = Math.random()*Math.PI*2; }
        moveEntity(h, h.x + Math.cos(h.dir)*40, h.y + Math.sin(h.dir)*40, h.speed * (h.panicT > 0 ? 1.1 : .5), dt); }
    } else {
      var target = null, bestD = 1e9;
      if (pd < bestD){ target = tp; bestD = pd; }
      if (threat && td < bestD){ target = threat; bestD = td; }
      var maxEngage = (S.threat >= 4 && h.kind === 'mil' && h.holdX === undefined) ? 1e9 : 460;
      if (target && bestD > maxEngage) target = null;
      if (target){
        var d = bestD;
        var fireRange = h.kind === 'mil' ? 195 : h.kind === 'swat' ? 190 : 180;
        var policeHold = h.kind === 'police' && (S.policeWarnT || 0) > 0;
        var canSee = hasBuildingLOS(h.x, h.y, target.x, target.y);
        if (policeHold){
          h.burstLeft = 0;
          if (d > 115){
            if (h.holdX !== undefined){
              var hDist0 = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
              if (hDist0 < (h.holdR || 115) && d < 320) moveEntity(h, target.x, target.y, h.speed, dt);
              else h.dir = Math.atan2(target.y - h.y, target.x - h.x);
            } else {
              moveEntity(h, target.x, target.y, h.speed, dt);
            }
          } else {
            h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          }
        } else if (h.burstLeft > 0){
          if (!canSee){
            h.burstLeft = 0;
            moveEntity(h, target.x, target.y, h.speed, dt);
          } else {
            h.dir = Math.atan2(target.y - h.y, target.x - h.x);
            h.burstTick -= dt;
            if (h.burstTick <= 0){
              h.burstTick = h.kind === 'mil' ? 0.095 : 0.085;
              h.burstLeft--;
              var spread = (Math.random() - 0.5) * (h.kind === 'mil' ? 0.11 : 0.14);
              var bDmg = h.kind === 'mil' ? 5 : 4;
              spawnShot(h.x, h.y, h.dir + spread, bDmg, 'human', false, h.kind);
              playGunshotSound(h.kind);
            }
          }
        } else if (d > fireRange || !canSee){
          if (h.holdX !== undefined){
            var hDist = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
            if (hDist < (h.holdR || 115) && d < 320) moveEntity(h, target.x, target.y, h.speed, dt);
            else if (hDist > 22) moveEntity(h, h.holdX, h.holdY, h.speed * 0.75, dt);
            else h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          } else {
            moveEntity(h, target.x, target.y, h.speed, dt);
          }
        } else {
          h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          h.shotCd -= dt;
          if (h.shotCd <= 0){
            if (h.kind === 'police'){
              h.shotCd = 0.50;
              spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');
              playGunshotSound('police');
            } else if (h.kind === 'swat'){
              h.shotCd = 1.45;
              h.burstLeft = 5;
              h.burstTick = 0;
            } else {
              h.shotCd = 1.35;
              h.burstLeft = 5; /* Aaron 2026-12-23: soldier burst 6->5, dmg stays 5 */
              h.burstTick = 0;
            }
          }
        }
      } else {
        h.burstLeft = 0;
        if (h.holdX !== undefined){
          var hdBack = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
          if (hdBack > 14) moveEntity(h, h.holdX, h.holdY, h.speed * 0.75, dt);
        } else {
          h.wt -= dt; if (h.wt <= 0){ h.wt = 2 + Math.random()*2; h.dir = Math.random()*Math.PI*2; }
          moveEntity(h, h.x + Math.cos(h.dir)*50, h.y + Math.sin(h.dir)*50, h.speed * .45, dt);
        }
      }
    }
    h.meleeCd -= dt;
  }
}
function damageZombie(z, dmg){
  z.hp -= dmg;
  if (z.hp <= 0){ burst(z.x, z.y, 0x3f7a3a, 10); removeMesh(z); S.zombies.splice(S.zombies.indexOf(z), 1); }
}
var _sepOut = { x: 0, y: 0, mag: 0 };
function zombieSeparation(z, idx){
  var sx = 0, sy = 0;
  if (_zGridValid && _zGrid){
    var cx = Math.max(0, Math.min(_eGridCols - 1, (z.x / _eGridCell) | 0));
    var cy = Math.max(0, Math.min(_eGridRows - 1, (z.y / _eGridCell) | 0));
    var y0 = Math.max(0, cy - 1), y1 = Math.min(_eGridRows - 1, cy + 1);
    var x0 = Math.max(0, cx - 1), x1 = Math.min(_eGridCols - 1, cx + 1);
    for (var gy = y0; gy <= y1; gy++){
      for (var gx = x0; gx <= x1; gx++){
        var cell = _zGrid[gy * _eGridCols + gx];
        for (var k = 0; k < cell.length; k++){
          var o = cell[k];
          if (o === z) continue;
          var dx = z.x - o.x, dy = z.y - o.y;
          var sepDist = (z.r + o.r) * 1.25 + 8;
          var d2 = dx * dx + dy * dy;
          if (d2 >= sepDist * sepDist) continue;
          if (d2 < 0.01){
            var ang = ((idx * 2.39996) + (k * 1.047)) % (Math.PI * 2);
            sx += Math.cos(ang); sy += Math.sin(ang);
          } else {
            var d = Math.sqrt(d2);
            var w = (sepDist - d) / sepDist;
            sx += (dx / d) * w;
            sy += (dy / d) * w;
          }
        }
      }
    }
  } else {
    var len = S.zombies.length;
    for (var j = 0; j < len; j++){
      if (j === idx) continue;
      var o2 = S.zombies[j];
      var dx2 = z.x - o2.x, dy2 = z.y - o2.y;
      var sepDist2 = (z.r + o2.r) * 1.25 + 8;
      var d22 = dx2 * dx2 + dy2 * dy2;
      if (d22 >= sepDist2 * sepDist2) continue;
      if (d22 < 0.01){
        var ang2 = ((idx * 2.39996) + (j * 1.047)) % (Math.PI * 2);
        sx += Math.cos(ang2); sy += Math.sin(ang2);
      } else {
        var d2s = Math.sqrt(d22);
        var w2 = (sepDist2 - d2s) / sepDist2;
        sx += (dx2 / d2s) * w2;
        sy += (dy2 / d2s) * w2;
      }
    }
  }
  var mag = Math.sqrt(sx * sx + sy * sy);
  if (mag > 1){ sx /= mag; sy /= mag; mag = 1; }
  _sepOut.x = sx; _sepOut.y = sy; _sepOut.mag = mag;
  return _sepOut;
}
function findGrenadeTarget(ox, oy, minR, maxR){
  if (!S) return null;
  var best = null, bestScore = -1, bestD2 = 1e18;
  var minR2 = minR * minR, maxR2 = maxR * maxR, r96_2 = 96 * 96;
  for (var i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    var dx = h.x - ox, dy = h.y - oy, d2 = dx * dx + dy * dy;
    if (d2 < minR2 || d2 > maxR2) continue;
    var cnt = 0;
    if (_hGridValid && _hGrid){
      var hcx = Math.max(0, Math.min(_eGridCols - 1, (h.x / _eGridCell) | 0));
      var hcy = Math.max(0, Math.min(_eGridRows - 1, (h.y / _eGridCell) | 0));
      var y0 = Math.max(0, hcy - 1), y1 = Math.min(_eGridRows - 1, hcy + 1);
      var x0 = Math.max(0, hcx - 1), x1 = Math.min(_eGridCols - 1, hcx + 1);
      for (var gy = y0; gy <= y1; gy++){
        for (var gx = x0; gx <= x1; gx++){
          var cell = _hGrid[gy * _eGridCols + gx];
          for (var jk = 0; jk < cell.length; jk++){
            var oh = cell[jk], odx = oh.x - h.x, ody = oh.y - h.y;
            if (odx * odx + ody * ody <= r96_2) cnt++;
          }
        }
      }
    } else {
      for (var j = 0; j < S.humans.length; j++){
        var o = S.humans[j];
        var odx2 = o.x - h.x, ody2 = o.y - h.y;
        if (odx2 * odx2 + ody2 * ody2 <= r96_2) cnt++;
      }
    }
    if (cnt > bestScore || (cnt === bestScore && d2 < bestD2)){
      bestScore = cnt; bestD2 = d2; best = { x: h.x, y: h.y };
    }
  }
  if (best) return best;
  for (var vi = 0; vi < (S.vehicles || []).length; vi++){
    var v = S.vehicles[vi];
    if (v.crewCount !== undefined && v.crewCount <= 0) continue;
    var vdx = v.x - ox, vdy = v.y - oy, vd2 = vdx * vdx + vdy * vdy;
    if (vd2 >= minR2 && vd2 <= maxR2 && vd2 < bestD2){ bestD2 = vd2; best = { x: v.x, y: v.y }; }
  }
  if (best) return best;
  for (var ti = 0; ti < (S.traffic || []).length; ti++){
    var tc = S.traffic[ti];
    if (tc.driverGone || (tc.state !== 'drive' && tc.state !== 'abandoning')) continue;
    var tdx = tc.x - ox, tdy = tc.y - oy, td2 = tdx * tdx + tdy * tdy;
    if (td2 >= minR2 && td2 <= maxR2 && td2 < bestD2){ bestD2 = td2; best = { x: tc.x, y: tc.y }; }
  }
  return best;
}
var _grenadeShared = null;
function getGrenadeShared(){
  if (_grenadeShared) return _grenadeShared;
  _grenadeShared = {
    ballGeo: new THREE.SphereGeometry(0.42, 10, 8),
    ringGeo: new THREE.RingGeometry(GRENADE_RADIUS * SCALE * 0.88, GRENADE_RADIUS * SCALE, 32),
    detRingGeo: new THREE.RingGeometry(GRENADE_RADIUS * SCALE * 0.90, GRENADE_RADIUS * SCALE, 36),
    detFillGeo: new THREE.CircleGeometry(GRENADE_RADIUS * SCALE * 0.90, 32),
    gasDiscGeo: new THREE.CircleGeometry(GRENADE_RADIUS * SCALE, 28),
    gasRingGeo: new THREE.RingGeometry(GRENADE_RADIUS * SCALE * 0.90, GRENADE_RADIUS * SCALE, 32),
    gasPuffGeo: new THREE.SphereGeometry(1, 7, 5)
  };
  return _grenadeShared;
}
function launchGrenade(ox, oy, tx, ty, byPlayer){
  if (!S || !S.grenades) return;
  var gs = getGrenadeShared();
  var gm = new THREE.Mesh(gs.ballGeo,
    new THREE.MeshBasicMaterial({ color: 0xa8ff6b }));
  gm.position.set(to3X(ox), 1.4, to3Z(oy));
  scene.add(gm);
  var ring = new THREE.Mesh(gs.ringGeo,
    new THREE.MeshBasicMaterial({ color: 0xa8ff6b, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(to3X(tx), 0.12, to3Z(ty));
  ring.renderOrder = 3;
  scene.add(ring);
  S.grenades.push({ x: ox, y: oy, tx: tx, ty: ty, t: 0, dur: .85, byPlayer: !!byPlayer, mesh: gm, ring: ring });
  playGrenadeLaunchSound();
}
var MAX_GAS_PUFFS = 28;
function spawnGasCloud(x, y, byPlayer){
  if (!S) return;
  if (!S.gasClouds) S.gasClouds = [];
  var gs = getGrenadeShared();
  var grp = new THREE.Group();
  grp.position.set(to3X(x), 0, to3Z(y));
  scene.add(grp);
  var mats = [];
  var discMat = new THREE.MeshBasicMaterial({ color: 0x7dff66, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  mats.push(discMat);
  var disc = new THREE.Mesh(gs.gasDiscGeo, discMat);
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.09; disc.renderOrder = 3;
  grp.add(disc);
  var ringMat = new THREE.MeshBasicMaterial({ color: 0xa8ff6b, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  mats.push(ringMat);
  var ring = new THREE.Mesh(gs.gasRingGeo, ringMat);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.11; ring.renderOrder = 3;
  grp.add(ring);
  var puffs = [];
  var activePuffs = 0;
  for (var gi = 0; gi < S.gasClouds.length; gi++) activePuffs += S.gasClouds[gi].puffs.length;
  var puffCount = Math.min(6, Math.max(2, MAX_GAS_PUFFS - activePuffs));
  var puffRadius = GRENADE_RADIUS * SCALE * 0.56;
  for (var i = 0; i < puffCount; i++){
    var ang = (i / puffCount) * Math.PI * 2 + Math.random() * 0.35;
    var rad = (i === 0) ? 0.15 : puffRadius * (0.45 + (i % 2) * 0.45);
    var pmat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8ee63f : 0x57e389, transparent: true, opacity: 0.46, depthWrite: false });
    mats.push(pmat);
    var pm = new THREE.Mesh(gs.gasPuffGeo, pmat);
    var bx = Math.cos(ang) * rad, bz = Math.sin(ang) * rad;
    var baseScale = 1.15 + (i % 3) * 0.28;
    pm.position.set(bx, 0.72 + (i % 2) * 0.25, bz);
    pm.scale.set(baseScale, baseScale * 0.72, baseScale);
    pm.renderOrder = 4;
    grp.add(pm);
    puffs.push({ mesh: pm, mat: pmat, bx: bx, bz: bz, by: pm.position.y, ang: ang, baseScale: baseScale, phase: i * 1.15 });
  }
  S.gasClouds.push({
    x: x, y: y, r: GRENADE_RADIUS, t: 0, dur: GAS_CLOUD_DUR, byPlayer: !!byPlayer,
    mesh: grp, discMat: discMat, ringMat: ringMat, puffs: puffs, mats: mats
  });
}
function updateGasClouds(dt){
  if (!S || !S.gasClouds || !S.gasClouds.length) return;
  for (var i = S.gasClouds.length - 1; i >= 0; i--){
    var gc = S.gasClouds[i];
    gc.t += dt;
    var k = Math.min(1, gc.t / gc.dur);
    var r = gc.r || GRENADE_RADIUS;
    var r2 = r * r;
    /* Infect any human standing in or walking into the gas zone */
    for (var hi = S.humans.length - 1; hi >= 0; hi--){
      var h = S.humans[hi];
      var dx = h.x - gc.x, dy = h.y - gc.y;
      if (dx * dx + dy * dy <= r2) infectHuman(h, gc.byPlayer, true);
    }
    /* Infect any occupied traffic driver entering or inside the gas zone */
    for (var ti = S.traffic.length - 1; ti >= 0; ti--){
      var tc = S.traffic[ti];
      if (tc.driverGone || (tc.state !== 'drive' && tc.state !== 'abandoning')) continue;
      var tr = r + (tc.r || 26), tdx = tc.x - gc.x, tdy = tc.y - gc.y;
      if (tdx * tdx + tdy * tdy <= tr * tr) infectDriver(tc, gc.byPlayer);
    }
    /* Infect any occupied response vehicle entering or inside the gas zone */
    var rvehs = S.vehicles.slice();
    for (var vi = 0; vi < rvehs.length; vi++){
      var rv = rvehs[vi];
      var vr = r + rv.r, rdx = rv.x - gc.x, rdy = rv.y - gc.y;
      if (rdx * rdx + rdy * rdy <= vr * vr && (rv.crewCount === undefined || rv.crewCount > 0)){
        infectVehicleCrew(rv, gc.byPlayer);
      }
    }
    /* Animate & fade the toxic gas cloud */
    var fade = k < 0.72 ? 1 : Math.max(0, 1 - (k - 0.72) / 0.28);
    if (gc.discMat) gc.discMat.opacity = 0.28 * fade;
    if (gc.ringMat) gc.ringMat.opacity = (0.65 + 0.15 * Math.sin(gc.t * 4.5)) * fade;
    for (var pi = 0; pi < gc.puffs.length; pi++){
      var pf = gc.puffs[pi];
      var swirl = pf.ang + gc.t * 0.45;
      var sc = pf.baseScale * (0.95 + 0.18 * Math.sin(gc.t * 2.2 + pf.phase) + k * 0.25);
      pf.mesh.position.set(
        pf.bx + Math.cos(swirl) * 0.35,
        pf.by + Math.sin(gc.t * 2.0 + pf.phase) * 0.14 + k * 0.25,
        pf.bz + Math.sin(swirl) * 0.35
      );
      pf.mesh.scale.set(sc, sc * 0.72, sc);
      pf.mat.opacity = 0.44 * fade;
    }
    if (k >= 1){
      if (gc.mesh) scene.remove(gc.mesh);
      if (gc.mats) for (var mi = 0; mi < gc.mats.length; mi++) gc.mats[mi].dispose();
      S.gasClouds.splice(i, 1);
    }
  }
}
function isArmedHuman(h){
  return !!(h && (h.kind === 'police' || h.kind === 'swat' || h.kind === 'mil'));
}
function killHuman(h){
  if (!S || !h) return;
  var idx = S.humans.indexOf(h);
  if (idx < 0) return;
  var hx = h.x, hy = h.y;
  S.humans.splice(idx, 1);
  removeMesh(h);
  S.killedByBrute = (S.killedByBrute || 0) + 1;
  burst(hx, hy, 0xff5a4e, 14);
  playHumanKilledSound();
  updateHUD();
}
function attackArmedHuman(h, z, hitPoints, elite){
  if (!h || !z) return false;
  h.infHits = (h.infHits || 0) + hitPoints;
  h.attacksTaken = (h.attacksTaken || 0) + 1;
  if (z.cls === 'standard') h.stdHits = (h.stdHits || 0) + 1;
  else if (z.cls === 'runner') h.runnerHits = (h.runnerHits || 0) + 1;
  else if (z.cls === 'infector') h.infTouchHits = (h.infTouchHits || 0) + 1;
  z.attacksLanded = (z.attacksLanded || 0) + 1;
  burst(h.x, h.y, 0x7dff9e, 5);
  if (h.infHits >= 4){
    panicNearby(h.x, h.y, 190, 3);
    infectHuman(h, false, elite);
    return true;
  }
  return false;
}
function chooseMutatorClass(z){
  var bestSoldierD = 1e9, bestPoliceD = 1e9, bestCivD = 1e9, i, d;
  for (i = 0; i < S.humans.length; i++){
    var h = S.humans[i];
    d = dist(z, h);
    if (h.kind === 'mil'){ if (d < bestSoldierD) bestSoldierD = d; }
    else if (h.kind === 'police' || h.kind === 'swat'){ if (d < bestPoliceD) bestPoliceD = d; }
    else if (h.kind === 'civ'){ if (d < bestCivD) bestCivD = d; }
  }
  for (i = 0; i < (S.vehicles || []).length; i++){
    var v = S.vehicles[i];
    d = dist(z, v);
    if (v.kind === 'jeep'){ if (d < bestSoldierD) bestSoldierD = d; }
    else if (v.kind === 'squad' || v.kind === 'swatvan'){ if (d < bestPoliceD) bestPoliceD = d; }
  }
  if (bestSoldierD <= 260) return 'brutal';
  if (bestPoliceD <= 240 && bestPoliceD <= bestSoldierD) return 'runner';
  if (bestCivD <= 320 && bestCivD < bestPoliceD && bestCivD < bestSoldierD) return 'infector';
  if (bestSoldierD <= bestPoliceD && bestSoldierD <= bestCivD && bestSoldierD < 1e9) return 'brutal';
  if (bestPoliceD <= bestCivD && bestPoliceD < 1e9) return 'runner';
  return 'infector';
}
var _aiTick = 0;
function _vehHasCrewFilter(v){ return v.crewCount === undefined || v.crewCount > 0; }
function _trafficHasDriverFilter(tc){ return !tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning'); }
function _nearestOtherStdZombie(z){
  var best = null, bd2 = 1e24, zx = z.x, zy = z.y;
  for (var i = 0; i < S.zombies.length; i++){
    var oz = S.zombies[i];
    if (oz === z || oz.cls !== 'standard') continue;
    var dx = zx - oz.x, dy = zy - oz.y, d2 = dx * dx + dy * dy;
    if (d2 < bd2){ bd2 = d2; best = oz; }
  }
  return best;
}
function updateZombies(dt){
  _aiTick++;
  var p = S.player, zLen = S.zombies.length, staggerEnabled = zLen >= 30;
  var distSqLim = 480 * 480, nearTgtSqLim = 140 * 140;
  for (var i = zLen - 1; i >= 0; i--){
    var z = S.zombies[i];
    if (z._aiPhase === undefined) z._aiPhase = (i & 1);
    if (z.shudderT > 0) z.shudderT = Math.max(0, z.shudderT - dt);
    if (z.atkCd > 0) z.atkCd -= dt;
    if (z.vehInfectCd > 0) z.vehInfectCd -= dt;
    if (z.cls === 'standard'){
      if (z.lungeCd > 0) z.lungeCd -= dt;
      if (z.lungeT > 0) z.lungeT -= dt;
    }
    if (z.cls === 'infector'){
      if (z.throwAnimT > 0) z.throwAnimT -= dt;
      if (z.lungeAnimT > 0) z.lungeAnimT -= dt;
      z.grenadeCd -= dt;
    }
    if (z.cls === 'mutator') z.mutateCd = Math.max(0, (z.mutateCd || 0) - dt);
    if (z.cls === 'brutal') z.smashCd -= dt;

    var pdx0 = z.x - p.x, pdy0 = z.y - p.y;
    var isActiveSpecial = (z.cls === 'brutal' && z.smashAnimT > 0) ||
      (z.cls === 'mutator' && z.mutateAnimT > 0) ||
      (z.cls === 'runner' && z.leapT > 0) ||
      (z.cls === 'standard' && z.lungeT > 0);
    var isDistant = staggerEnabled && !isActiveSpecial && (pdx0 * pdx0 + pdy0 * pdy0 > distSqLim) && (!z._lastTgtD2 || z._lastTgtD2 > nearTgtSqLim);
    if (isDistant && ((z._aiPhase + _aiTick) & 1) !== 0){
      if (z.chasing) z.walk += dt * 9;
      continue;
    }
    var effDt = isDistant ? Math.min(0.066, dt * 2) : dt;

    if (z.cls === 'mutator'){
      z.walking = false;
      var mSep = zombieSeparation(z, i);
      if (z.mutateAnimT > 0){
        var mt = z.mutateTarget;
        var mtIdx = mt ? S.zombies.indexOf(mt) : -1;
        if (!mt || mtIdx < 0 || mt.cls !== 'standard'){
          z.mutateAnimT = 0; z.mutateTarget = null; z.mutateMode = 'IDLE';
        } else {
          z.dir = Math.atan2(mt.y - z.y, mt.x - z.x);
          var md = dist(z, mt);
          if (md > 62){
            moveEntity(z, mt.x, mt.y, z.speed, effDt);
            z.dir = Math.atan2(mt.y - z.y, mt.x - z.x);
          }
          z.mutateAnimT -= dt;
          if (z.mutateAnimT <= 0){
            z.mutateAnimT = 0;
            var chosenCls = chooseMutatorClass(z);
            var mx = mt.x, my = mt.y;
            removeMesh(mt);
            var evolved = makeZombie(chosenCls, mx, my);
            clampWorld(evolved, evolved.r);
            evolved.shudderT = 0.55;
            S.zombies[mtIdx] = evolved;
            burst(mx, my, 0x39ff9e, 18);
            burst(mx, my, 0x00d9ff, 12);
            if (chosenCls === 'brutal') S.brutalsMade++;
            playMutateSound(chosenCls, true);
            z.mutateCd = 4.0;
            z.mutateTarget = null;
            z.mutateMode = 'IDLE';
          }
          z._lastTgtD2 = 0;
          continue;
        }
      }
      z.mutateMode = 'IDLE';
      var stdTarget = _nearestOtherStdZombie(z);
      if (stdTarget){
        var sd = dist(z, stdTarget);
        z._lastTgtD2 = sd * sd;
        var mutateRange = 54;
        if (sd <= mutateRange && z.mutateCd <= 0){
          var nextCls = chooseMutatorClass(z);
          z.mutateTarget = stdTarget;
          z.mutateTargetCls = nextCls;
          z.mutateMode = (nextCls === 'brutal') ? 'MUTATION_TWO_HAND' : ((S.t * 10 | 0) % 2 === 0 ? 'MUTATION_ONE_HAND' : 'MUTATION_TWO_HAND');
          z.mutateAnimT = 1.15;
          z.dir = Math.atan2(stdTarget.y - z.y, stdTarget.x - z.x);
          z.chasing = false;
          continue;
        } else if (sd > mutateRange){
          var mux = (stdTarget.x - z.x) / (sd || 1), muy = (stdTarget.y - z.y) / (sd || 1);
          var msx = mux + mSep.x * 0.85, msy = muy + mSep.y * 0.85;
          var mfwd = msx * mux + msy * muy;
          if (mfwd < 0.45){ msx += (0.45 - mfwd) * mux; msy += (0.45 - mfwd) * muy; }
          var msm = Math.sqrt(msx * msx + msy * msy) || 1;
          msx /= msm; msy /= msm;
          var mSteer = Math.max(sd, 70);
          moveEntity(z, z.x + msx * mSteer, z.y + msy * mSteer, z.speed, effDt);
          z.chasing = true; z.walking = true;
          continue;
        } else {
          z.dir = Math.atan2(stdTarget.y - z.y, stdTarget.x - z.x);
          z.chasing = false;
          if (sd < z.r + stdTarget.r + 6 && mSep.mag > 0.1){
            moveEntity(z, z.x + mSep.x * 28, z.y + mSep.y * 28, z.speed * 0.4, effDt);
            z.walking = true;
          }
          continue;
        }
      } else {
        z._lastTgtD2 = 1e9;
        z.chasing = false;
        var mpdp = dist(z, p);
        if (mpdp > 140){
          var mpux = (p.x - z.x) / (mpdp || 1), mpuy = (p.y - z.y) / (mpdp || 1);
          var mpsx = mpux + mSep.x * 0.85, mpsy = mpuy + mSep.y * 0.85;
          moveEntity(z, z.x + mpsx * mpdp, z.y + mpsy * mpdp, z.speed, effDt);
          z.walking = true;
        } else if (mSep.mag > 0.05){
          moveEntity(z, z.x + mSep.x * 42, z.y + mSep.y * 42, z.speed * 0.55, effDt);
          z.walking = true;
        }
        continue;
      }
    }
    var target = null, isVehicle = false, isRoadblock = false, isTraffic = false;
    if (z.cls === 'brutal'){
      if (z.smashAnimT > 0){
        z.smashAnimT -= dt;
        if (z.smashPending && z.smashAnimT <= SMASH_IMPACT_AT){ z.smashPending = false; doBrutalSmash(z); }
        z._lastTgtD2 = 0;
        continue;
      }
      var bh = nearest(S.humans, z), bv = nearest(S.vehicles, z), brb = nearest(S.roadblocks || [], z), btc = nearest(S.traffic || [], z);
      var bhd = bh ? dist(z, bh) : 1e9;
      var bestVeh = null, bestVehD = 1e9, bestVehKind = '';
      if (bv){ var bvd = dist(z, bv); if (bvd < bestVehD){ bestVehD = bvd; bestVeh = bv; bestVehKind = 'veh'; } }
      if (brb){ var brbd = dist(z, brb); if (brbd < bestVehD){ bestVehD = brbd; bestVeh = brb; bestVehKind = 'rb'; } }
      if (btc){ var btcd = dist(z, btc); if (btcd < bestVehD){ bestVehD = btcd; bestVeh = btc; bestVehKind = 'traffic'; } }
      if (bestVeh && (!bh || bestVehD <= 175 || bhd > 190 || bestVehD < bhd * 1.25)){
        target = bestVeh; isVehicle = true;
        isRoadblock = (bestVehKind === 'rb');
        isTraffic = (bestVehKind === 'traffic');
      } else if (bh){
        target = bh;
      } else if (bestVeh){
        target = bestVeh; isVehicle = true;
        isRoadblock = (bestVehKind === 'rb');
        isTraffic = (bestVehKind === 'traffic');
      }
      if (z.smashCd <= 0){
        var anyone = false, si, sj, srk, stc;
        for (si = 0; si < S.humans.length && !anyone; si++) if (dist(z, S.humans[si]) <= z.smashRadius + S.humans[si].r) anyone = true;
        if (!anyone) for (sj = 0; sj < S.vehicles.length && !anyone; sj++) if (dist(z, S.vehicles[sj]) <= z.smashRadius + S.vehicles[sj].r) anyone = true;
        if (!anyone && S.roadblocks) for (srk = 0; srk < S.roadblocks.length && !anyone; srk++) if (dist(z, S.roadblocks[srk]) <= z.smashRadius + S.roadblocks[srk].r) anyone = true;
        if (!anyone && S.traffic) for (stc = 0; stc < S.traffic.length && !anyone; stc++) if (dist(z, S.traffic[stc]) <= z.smashRadius + (S.traffic[stc].r || 26)) anyone = true;
        if (anyone){ startBrutalSmash(z); z._lastTgtD2 = 0; continue; }
      }
    } else if (z.cls === 'infector'){
      var ih = nearest(S.humans, z);
      var ivt = S.vehicles.length ? nearest(S.vehicles, z, _vehHasCrewFilter) : null;
      var itct = (S.traffic && S.traffic.length) ? nearest(S.traffic, z, _trafficHasDriverFilter) : null;
      var ihd = ih ? dist(z, ih) : 1e9;
      var ivd = ivt ? dist(z, ivt) : 1e9;
      var itcd = itct ? dist(z, itct) : 1e9;
      if (ivt && ivd <= itcd && (!ih || ivd <= ihd * 1.15)){
        target = ivt; isVehicle = true;
      } else if (itct && (!ih || itcd <= ihd * 1.15)){
        target = itct; isVehicle = true; isTraffic = true;
      } else {
        target = ih;
      }
    } else {
      target = nearest(S.humans, z);
      if (!target && S.vehicles.length){ target = nearest(S.vehicles, z, _vehHasCrewFilter); isVehicle = !!target; }
      if (!target && S.traffic && S.traffic.length){ target = nearest(S.traffic, z, _trafficHasDriverFilter); isVehicle = !!target; isTraffic = !!target; }
    }
    var sep = zombieSeparation(z, i);
    if (z.cls === 'infector'){
      if (z.grenadeCd <= 0){
        var gt = findGrenadeTarget(z.x, z.y, 0, 380);
        if (gt){
          z.grenadeCd = 3.0;
          z.throwAnimT = 0.55;
          launchGrenade(z.x, z.y, gt.x, gt.y, false);
        } else {
          z.grenadeCd = 0.35;
        }
      }
      /* Infector contact infects any occupied vehicle right next to it */
      if ((z.vehInfectCd || 0) <= 0){
        for (var iv = 0; iv < S.vehicles.length; iv++){
          var ivh = S.vehicles[iv];
          if ((ivh.crewCount === undefined || ivh.crewCount > 0) && dist(z, ivh) <= z.r + ivh.r + 14){
            z.vehInfectCd = 0.25; z.lungeAnimT = 0.35;
            infectVehicleCrew(ivh, false);
            break;
          }
        }
        if ((z.vehInfectCd || 0) <= 0 && S.traffic){
          for (var itc = 0; itc < S.traffic.length; itc++){
            var itcar = S.traffic[itc];
            if (!itcar.driverGone && (itcar.state === 'drive' || itcar.state === 'abandoning') && dist(z, itcar) <= z.r + (itcar.r || 26) + 14){
              z.vehInfectCd = 0.25; z.lungeAnimT = 0.35;
              infectDriver(itcar, false);
              break;
            }
          }
        }
      }
    }
    if (!target){
      z._lastTgtD2 = 1e9;
      z.chasing = false;
      var pdp = dist(z, p);
      if (pdp > 120){
        var pux = (p.x - z.x) / (pdp || 1), puy = (p.y - z.y) / (pdp || 1);
        var psx = pux + sep.x * 0.85, psy = puy + sep.y * 0.85;
        moveEntity(z, z.x + psx * pdp, z.y + psy * pdp, z.speed * .8, effDt);
      } else if (sep.mag > 0.05){
        moveEntity(z, z.x + sep.x * 42, z.y + sep.y * 42, z.speed * 0.55, effDt);
      }
      continue;
    }
    z.chasing = true;
    var tr = target.r || 26;
    var d = dist(z, target), reach = z.r + tr + 4;
    z._lastTgtD2 = d * d;
    if (z.cls === 'runner'){
      if (!isVehicle && target){
        if (z.chaseTarget === target) z.chaseT = Math.min(12, z.chaseT + effDt);
        else { z.chaseTarget = target; z.chaseT = 0; z.chaseMaxed = false; }
        if (z.chaseT >= 6 && !z.chaseMaxed){ z.chaseMaxed = true; }
      } else { z.chaseTarget = null; z.chaseT = 0; }
    }
    var sp = z.speed;
    if (z.cls === 'standard' && !isVehicle && target){
      sp = ZOMBIE_SPEEDS.standard.chase;
      if (d < 54 && d > reach && (z.lungeCd || 0) <= 0 && (z.lungeT || 0) <= 0){
        z.lungeT = 0.28;
        z.lungeCd = 2.2;
      }
      if (z.lungeT > 0) sp = ZOMBIE_SPEEDS.standard.lunge;
    }
    if (z.cls === 'runner' && z.chaseT > 0) sp = z.speed * (1 + Math.min(0.55, z.chaseT * 0.07));
    if (z.cls === 'brutal'){ if (d > 210) sp = ZOMBIE_SPEEDS.brutal.chaseFar; else if (d > 90) sp = ZOMBIE_SPEEDS.brutal.chaseMid; }
    if (z.cls === 'runner' && d < 130 && z.leapT <= 0){ z.leapT = .5; }
    if (z.leapT > 0){ z.leapT -= effDt; sp = ZOMBIE_SPEEDS.runner.leap; }
    var touchReach = isVehicle ? (z.r + tr + (z.cls === 'infector' ? 16 : 8)) : (z.r + tr + 8);
    if (d > touchReach){
      var ux = (target.x - z.x) / (d || 1), uy = (target.y - z.y) / (d || 1);
      var sx = ux + sep.x * 0.85, sy = uy + sep.y * 0.85;
      var fwd = sx * ux + sy * uy;
      if (fwd < 0.45){ sx += (0.45 - fwd) * ux; sy += (0.45 - fwd) * uy; }
      var sm = Math.sqrt(sx * sx + sy * sy) || 1;
      sx /= sm; sy /= sm;
      var steerDist = Math.max(d, 70);
      moveEntity(z, z.x + sx * steerDist, z.y + sy * steerDist, sp, effDt);
      d = dist(z, target);
      z._lastTgtD2 = d * d;
    } else if (isVehicle && sep.mag > 0.15){
      moveEntity(z, z.x + sep.x * 32, z.y + sep.y * 32, sp * 0.45, effDt);
      d = dist(z, target);
      z._lastTgtD2 = d * d;
    }
    if (!isVehicle){
      if (d <= touchReach){
        if (!isArmedHuman(target)){
          if (z.cls === 'standard'){
            panicNearby(target.x, target.y, 190, 3);
            infectHuman(target, false, false);
          } else {
            if (z.cls === 'infector') z.lungeAnimT = 0.35;
            panicNearby(target.x, target.y, 190, 3);
            infectHuman(target, false, true);
          }
        } else if (z.atkCd <= 0){
          if (z.cls === 'brutal'){
            z.atkCd = 0.8;
            target.hp -= z.dmg;
            burst(target.x, target.y, 0xff5a4e, 6);
            if (target.hp <= 0) killHuman(target);
          } else if (z.cls === 'runner'){
            z.atkCd = 0.65;
            attackArmedHuman(target, z, 2, true);
          } else if (z.cls === 'infector'){
            z.atkCd = 0.75;
            z.lungeAnimT = 0.35;
            attackArmedHuman(target, z, 1, true);
          } else {
            z.atkCd = 0.75;
            attackArmedHuman(target, z, 1, false);
          }
        }
      }
    } else if (d <= touchReach && z.cls !== 'brutal'){
      if (z.cls === 'infector'){
        if ((z.vehInfectCd || 0) <= 0){
          z.vehInfectCd = 0.25; z.lungeAnimT = 0.35;
          if (isTraffic) infectDriver(target, false);
          else infectVehicleCrew(target, false);
        }
      } else if (z.atkCd <= 0){
        z.atkCd = .8;
        target.hp = (target.hp !== undefined ? target.hp : 300) - z.dmg;
        burst(target.x, target.y, 0xffc857, 6);
        if (target.hp <= 0) wreckVehicleByBrute(target, isRoadblock, isTraffic);
      }
    }
  }
}
function _syncVehHeading(v){
  var vfa = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
  v._ca = Math.cos(vfa); v._sa = Math.sin(vfa);
}
function updateVehicles(dt){
  for (var i = S.vehicles.length - 1; i >= 0; i--){
    var v = S.vehicles[i];
    var st = VEH_STATS[v.kind] || VEH_STATS.squad;
    if (v.kind === 'swatvan' && v.parked){
      v.shooting = false;
      _syncVehHeading(v);
      continue;
    }
    var nz = nearest(S.zombies, v);
    var pd = dist(v, S.player);
    var zd = nz ? dist(v, nz) : 1e9;
    var t = (nz && zd < pd) ? nz : S.player;
    var d = Math.min(pd, zd);
    v.angle = Math.atan2(t.y - v.y, t.x - v.x);
    if (v.kind === 'squad'){
      v.shooting = false;
      v.moveDir = v.angle;
      if (v.deploying){
        v.deployT -= dt;
        if (v.deployT <= 0){ v.deploying = false; deployOfficers(v); }
        _syncVehHeading(v);
        continue;
      }
      if (d <= 155){
        v.deploying = true;
        v.deployT = 1.4;
        _syncVehHeading(v);
        continue;
      }
      moveEntity(v, t.x, t.y, v.speed, dt);
      v.moveDir = v.dir !== undefined ? v.dir : v.angle;
      _syncVehHeading(v);
      continue;
    }
    if (v.kind === 'swatvan'){
      v.shooting = false;
      v.moveDir = v.angle;
      if (v.deploying){
        v.doorsOpen = true;
        v.deployT -= dt;
        if (v.deployT <= 0){ v.deploying = false; deploySwatVan(v); }
        _syncVehHeading(v);
        continue;
      }
      if (d <= 175){
        v.deploying = true;
        v.deployT = 1.4;
        v.doorsOpen = true;
        _syncVehHeading(v);
        continue;
      }
      moveEntity(v, t.x, t.y, v.speed, dt);
      v.moveDir = v.dir !== undefined ? v.dir : v.angle;
      _syncVehHeading(v);
      continue;
    }
    if (v.crewCount !== undefined && v.crewCount <= 0){
      v.shooting = false;
      if (v.mesh && v.mesh.userData.gunner) v.mesh.userData.gunner.visible = false; if (v.mesh.userData.driverCrew) v.mesh.userData.driverCrew.visible = false;
      _syncVehHeading(v);
      continue;
    }
    var canSeeTgt = hasBuildingLOS(v.x, v.y, t.x, t.y);
    if (v.burstLeft > 0 && !canSeeTgt) v.burstLeft = 0;
    var inRange = d <= st.range && canSeeTgt;
    v.shooting = inRange || (v.burstLeft > 0);
    if (v.shooting){
      v.aimAngle = v.angle;
      if (v.burstLeft > 0){
        v.burstTick -= dt;
        if (v.burstTick <= 0){
          v.burstTick = 0.065;
          v.burstLeft--;
          var jspread = (Math.random() - 0.5) * 0.24;
          var mgX = v.x - Math.cos(v.moveDir || 0) * 14;
          var mgY = v.y - Math.sin(v.moveDir || 0) * 14;
          spawnShot(mgX, mgY, v.aimAngle + jspread, st.dmg, v.kind, st.big, 'mg');
          playGunshotSound('mg');
        }
      } else {
        v.shotCd -= dt;
        if (v.shotCd <= 0){
          v.shotCd = st.cd;
          v.burstLeft = v.kind === 'jeep' ? 6 : 10; /* Aaron 2026-12-23: jeep gunner burst 10->6 */
          v.burstTick = 0;
        }
      }
    } else {
      v.aimAngle = v.moveDir !== undefined ? v.moveDir : v.angle;
      if (d < 620 || S.threat >= 4 || v.convertedAtSevere){
        moveEntity(v, t.x, t.y, v.speed, dt);
        v.moveDir = v.dir !== undefined ? v.dir : v.angle;
      } else {
        v.patrolT -= dt;
        if (v.patrolT <= 0){ v.patrolT = 3 + Math.random() * 2.5; v.patrolDir = Math.random() * Math.PI * 2; }
        moveEntity(v, v.x + Math.cos(v.patrolDir) * 160, v.y + Math.sin(v.patrolDir) * 160, v.speed * 0.75, dt);
        v.moveDir = v.dir !== undefined ? v.dir : v.patrolDir;
      }
    }
    _syncVehHeading(v);
  }
}
function updateProjectiles(dt){
  for (var i = S.shots.length - 1; i >= 0; i--){
    var s = S.shots[i];
    var px0 = s.x, py0 = s.y;
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    var hit = s.life <= 0;
    if (!hit && !hasBuildingLOS(px0, py0, s.x, s.y)){
      burst(px0, py0, 0xd8cfc2, 2);
      hit = true;
    }
    if (!hit && dist(s, S.player) < S.player.r + 4){
      if (s.from === 'human') S.humanHits = (S.humanHits || 0) + 1;
      hurtPlayer(s.dmg, s.ox !== undefined ? s.ox : px0, s.oy !== undefined ? s.oy : py0);
      hit = true;
    }
    if (!hit){ for (var j = 0; j < S.zombies.length; j++){ if (dist(s, S.zombies[j]) < S.zombies[j].r + 4){ if (s.from === 'human') S.humanHits = (S.humanHits || 0) + 1; damageZombie(S.zombies[j], s.dmg); hit = true; break; } } }
    if (hit){ removeMesh(s); S.shots.splice(i, 1); }
    else if (s.mesh) s.mesh.position.set(to3X(s.x), 1.15, to3Z(s.y));
  }
  var gs = getGrenadeShared();
  for (var g = S.grenades.length - 1; g >= 0; g--){
    var gr = S.grenades[g]; gr.t += dt;
    var pr = Math.min(1, gr.t / gr.dur);
    if (gr.mesh) gr.mesh.position.set(
      to3X(gr.x + (gr.tx - gr.x) * pr),
      0.7 + Math.sin(pr * Math.PI) * 4.2,
      to3Z(gr.y + (gr.ty - gr.y) * pr));
    if (gr.t >= gr.dur){
      /* Detonation: splat + expanding ground ring + lingering toxic gas cloud */
      burst(gr.tx, gr.ty, 0xa8ff6b, 16);
      burst(gr.tx, gr.ty, 0x8ee63f, 10);
      playExplosionSound(false);
      var dring = new THREE.Mesh(gs.detRingGeo,
        new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }));
      dring.rotation.x = -Math.PI/2; dring.position.set(to3X(gr.tx), 0.13, to3Z(gr.ty)); dring.renderOrder = 3; scene.add(dring);
      var dfill = new THREE.Mesh(gs.detFillGeo,
        new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: .24, side: THREE.DoubleSide, depthWrite: false }));
      dfill.rotation.x = -Math.PI/2; dfill.position.set(to3X(gr.tx), 0.11, to3Z(gr.ty)); dfill.renderOrder = 3; scene.add(dfill);
      S.smashes.push({ x: gr.tx, y: gr.ty, t: 0, dur: .55, mesh: dring, fill: dfill });
      var byPl = !!gr.byPlayer;
      var victims = S.humans.slice();
      for (var k = 0; k < victims.length; k++){
        var vdx = victims[k].x - gr.tx, vdy = victims[k].y - gr.ty;
        if (Math.sqrt(vdx * vdx + vdy * vdy) <= GRENADE_RADIUS) infectHuman(victims[k], byPl, true);
      }
      var tcars = S.traffic.slice();
      for (var tk = 0; tk < tcars.length; tk++){
        var tc = tcars[tk];
        if (tc.driverGone || (tc.state !== 'drive' && tc.state !== 'abandoning')) continue;
        var tdx = tc.x - gr.tx, tdy = tc.y - gr.ty;
        if (Math.sqrt(tdx * tdx + tdy * tdy) <= GRENADE_RADIUS + (tc.r || 26)) infectDriver(tc, byPl);
      }
      var rvehs = S.vehicles.slice();
      for (var rk = 0; rk < rvehs.length; rk++){
        var rv = rvehs[rk];
        var rdx = rv.x - gr.tx, rdy = rv.y - gr.ty;
        if (Math.sqrt(rdx * rdx + rdy * rdy) <= GRENADE_RADIUS + rv.r && (rv.crewCount === undefined || rv.crewCount > 0)){
          infectVehicleCrew(rv, byPl);
        }
      }
      spawnGasCloud(gr.tx, gr.ty, byPl);
      if (gr.mesh){ scene.remove(gr.mesh); if (gr.mesh.material) gr.mesh.material.dispose(); gr.mesh = null; }
      if (gr.ring){ scene.remove(gr.ring); if (gr.ring.material) gr.ring.material.dispose(); }
      S.grenades.splice(g, 1);
    }
  }
}
function hurtPlayer(dmg, fromX, fromY){
  var p = S.player;
  p.hp -= dmg; burst(p.x, p.y, 0xff5a4e, 4); updateHUD();
  if (fromX !== undefined && fromY !== undefined && !S.demo){
    S.dmgDirX = fromX; S.dmgDirY = fromY; S.dmgDirT = 0.72;
  }
  if (p.hp <= 0 && !S.over){
    if (S.demo){
      p.hp = 0;
      triggerDemoRestart();
    } else {
      gameOver(false);
    }
  }
}
function gameOver(won){
  if (S && S.demo){ triggerDemoRestart(); return; }
  S.over = true; S.running = false;
  stopAmbientBed();
  if (won) playWinSound(); else playLoseSound();
  document.getElementById('overTitle').innerHTML = won ? 'DISTRICT <em style="color:var(--green)">TAKEN</em>' : 'YOU <em>FELL</em>';
  document.getElementById('overText').textContent = won
    ? 'Your horde owns this district. The infection wins — this time.'
    : 'The main character went down, and the horde scattered. Infect civilians first, mutate early, and let your army do the fighting.';
  document.getElementById('finalInf').textContent = S.infected;
  document.getElementById('finalBio').textContent = S.bioEarned;
  document.getElementById('finalBrutal').textContent = S.brutalsMade;
  var m = Math.floor(S.t / 60), s = Math.floor(S.t % 60);
  document.getElementById('finalTime').textContent = m + ':' + (s < 10 ? '0' : '') + s;
  document.getElementById('overOverlay').classList.remove('hidden');
}

/* ============================================================
   ATTRACT / DEMO MODE (runs behind the main menu)
   - AI casually pilots Patient Zero: infects civilians, kites
     armed threats when hurt, throws occasional grenades, and
     mutates all special zombie classes so the full game shows.
   - Camera randomly switches focus between player, civilians,
     standard zombies, Infector, Runner, Mutator, Brute, police,
     and military soldiers, dwelling ~4-5.5s on each subject.
   ============================================================ */
var demoAI = {
  target: null, targetKind: '', retargetT: 0, pauseT: 0,
  mutDelay: 0, grenadeDelay: 0.8, stuckT: 0, lastX: 0, lastY: 0, checkT: 0
};
var demoCam = {
  target: null, kind: 'player', dwellLeft: 3.6, lastKind: '',
  holdX: 0, holdY: 0, lostT: 0, snap: false,
  fadePhase: 'idle', fadeT: 0, fadeAlpha: 0
};
var _demoFadeEl = null;
function setDemoFadeAlpha(a){
  if (!_demoFadeEl) _demoFadeEl = document.getElementById('demoFade');
  if (_demoFadeEl){
    var clamped = Math.max(0, Math.min(1, a));
    _demoFadeEl.style.opacity = clamped > 0.002 ? clamped.toFixed(3) : '0';
  }
}
function resetDemoControllers(active){
  demoAI.target = null; demoAI.targetKind = ''; demoAI.retargetT = 0;
  demoAI.pauseT = active ? 0.8 : 0; demoAI.mutDelay = 0.6; demoAI.grenadeDelay = 1.2;
  demoAI.stuckT = 0; demoAI.checkT = 0;
  demoAI.lastX = S ? S.player.x : 0; demoAI.lastY = S ? S.player.y : 0;
  demoCam.target = active && S ? S.player : null;
  demoCam.kind = 'player';
  demoCam.dwellLeft = 3.6;
  demoCam.lastKind = '';
  demoCam.holdX = S ? S.player.x : 0;
  demoCam.holdY = S ? S.player.y : 0;
  demoCam.lostT = 0;
  demoCam.snap = false;
  demoCam.fadePhase = 'idle';
  demoCam.fadeT = 0;
  demoCam.fadeAlpha = 0;
  setDemoFadeAlpha(0);
}
function triggerDemoRestart(){
  if (!S || !S.demo || S.demoEnding) return;
  S.demoEnding = true;
  S.demoRestartT = 1.4;
}
function _isDemoTargetAlive(ent, kind){
  if (!S || !ent) return false;
  if (kind === 'player') return !S.demoEnding && S.player && S.player.hp > 0;
  if (kind === 'civ' || kind === 'police' || kind === 'mil') return S.humans.indexOf(ent) >= 0;
  return S.zombies.indexOf(ent) >= 0;
}
function _pickFromCategory(list, cat){
  if (!list || !list.length) return null;
  var active = [];
  for (var i = 0; i < list.length; i++){
    var it = list[i];
    if (cat === 'civ' && (it.panicT > 0 || it.crossing)) active.push(it);
    else if ((cat === 'police' || cat === 'mil') && (it.burstLeft > 0 || S.outbreakStarted)) active.push(it);
    else if (cat === 'standard' && it.chasing) active.push(it);
  }
  if (active.length && Math.random() < 0.72) return active[Math.floor(Math.random() * active.length)];
  return list[Math.floor(Math.random() * list.length)];
}
function pickDemoCamSubject(forceSnap){
  if (!S) return;
  var pools = [];
  if (!S.demoEnding && S.player && S.player.hp > 0) pools.push({ cat: 'player', list: [S.player] });
  var civs = [], pols = [], mils = [], stds = [], infs = [], runs = [], muts = [], bruts = [];
  var i, h, z;
  for (i = 0; i < S.humans.length; i++){
    h = S.humans[i];
    if (h.kind === 'civ') civs.push(h);
    else if (h.kind === 'police' || h.kind === 'swat') pols.push(h);
    else if (h.kind === 'mil') mils.push(h);
  }
  for (i = 0; i < S.zombies.length; i++){
    z = S.zombies[i];
    if (z.cls === 'standard') stds.push(z);
    else if (z.cls === 'infector') infs.push(z);
    else if (z.cls === 'runner') runs.push(z);
    else if (z.cls === 'mutator') muts.push(z);
    else if (z.cls === 'brutal') bruts.push(z);
  }
  if (civs.length) pools.push({ cat: 'civ', list: civs });
  if (stds.length) pools.push({ cat: 'standard', list: stds });
  if (infs.length) pools.push({ cat: 'infector', list: infs });
  if (runs.length) pools.push({ cat: 'runner', list: runs });
  if (muts.length) pools.push({ cat: 'mutator', list: muts });
  if (bruts.length) pools.push({ cat: 'brutal', list: bruts });
  if (pols.length) pools.push({ cat: 'police', list: pols });
  if (mils.length) pools.push({ cat: 'mil', list: mils });
  if (!pools.length) return;
  var choices = pools;
  if (pools.length > 1){
    var filtered = pools.filter(function(p){ return p.cat !== demoCam.kind; });
    if (filtered.length) choices = filtered;
  }
  var pick = choices[Math.floor(Math.random() * choices.length)];
  var chosen = _pickFromCategory(pick.list, pick.cat);
  if (!chosen) return;
  var oldX = demoCam.holdX, oldY = demoCam.holdY;
  demoCam.lastKind = demoCam.kind;
  demoCam.kind = pick.cat;
  demoCam.target = chosen;
  demoCam.holdX = chosen.x;
  demoCam.holdY = chosen.y;
  demoCam.dwellLeft = 3.8 + Math.random() * 1.9;
  demoCam.lostT = 0;
  var jdx = to3X(chosen.x) - to3X(oldX), jdz = to3Z(chosen.y) - to3Z(oldY);
  if (forceSnap || jdx * jdx + jdz * jdz > 32 * 32) demoCam.snap = true;
}
function updateDemoCamera(dt){
  if (!S || !S.demo) return;
  var FADE_OUT = 0.24, FADE_IN = 0.26;
  if (demoCam.fadePhase === 'out'){
    demoCam.fadeT += dt;
    var kOut = Math.min(1, demoCam.fadeT / FADE_OUT);
    demoCam.fadeAlpha = kOut * kOut * (3 - 2 * kOut);
    if (demoCam.fadeT >= FADE_OUT){
      pickDemoCamSubject(true);
      demoCam.fadePhase = 'in';
      demoCam.fadeT = 0;
      demoCam.fadeAlpha = 1;
    }
    setDemoFadeAlpha(demoCam.fadeAlpha);
    return;
  }
  if (demoCam.fadePhase === 'in'){
    if (_isDemoTargetAlive(demoCam.target, demoCam.kind)){
      demoCam.holdX = demoCam.target.x;
      demoCam.holdY = demoCam.target.y;
    }
    demoCam.fadeT += dt;
    var kIn = Math.min(1, demoCam.fadeT / FADE_IN);
    demoCam.fadeAlpha = 1 - kIn * kIn * (3 - 2 * kIn);
    if (demoCam.fadeT >= FADE_IN){
      demoCam.fadePhase = 'idle';
      demoCam.fadeT = 0;
      demoCam.fadeAlpha = 0;
    }
    setDemoFadeAlpha(demoCam.fadeAlpha);
    return;
  }
  var alive = _isDemoTargetAlive(demoCam.target, demoCam.kind);
  if (alive){
    demoCam.holdX = demoCam.target.x;
    demoCam.holdY = demoCam.target.y;
    demoCam.dwellLeft -= dt;
    if (demoCam.dwellLeft <= 0){
      demoCam.fadePhase = 'out';
      demoCam.fadeT = 0;
    }
  } else {
    if (demoCam.lostT <= 0) demoCam.lostT = 0.75;
    demoCam.lostT -= dt;
    if (demoCam.lostT <= 0){
      demoCam.fadePhase = 'out';
      demoCam.fadeT = 0;
    }
  }
}
function getDemoCamFocus(){
  if (!S) return { x: 0, y: 0 };
  if (_isDemoTargetAlive(demoCam.target, demoCam.kind)) return demoCam.target;
  return { x: demoCam.holdX || S.player.x, y: demoCam.holdY || S.player.y };
}
function updateDemoAI(dt){
  if (!S || !S.demo || S.demoEnding) return;
  var p = S.player;
  if (p.hp <= 0) return;

  /* 1. Smart mutations: unlock Infector -> Runner -> Mutator -> Brute so all special types appear */
  var cnt = { standard: 0, infector: 0, runner: 0, mutator: 0, brutal: 0 };
  for (var zi = 0; zi < S.zombies.length; zi++){
    var zc = S.zombies[zi].cls;
    if (cnt[zc] !== undefined) cnt[zc]++;
  }
  if (cnt.standard > 0){
    var wantCls = null;
    if (cnt.infector === 0) wantCls = 'infector';
    else if (cnt.runner === 0) wantCls = 'runner';
    else if (cnt.mutator === 0) wantCls = 'mutator';
    else if (cnt.brutal === 0) wantCls = 'brutal';
    else if (S.biomass >= 65){
      var allCls = ['infector', 'runner', 'mutator', 'brutal'];
      wantCls = allCls[Math.floor(Math.random() * allCls.length)];
    }
    if (wantCls && S.biomass >= COSTS[wantCls]){
      demoAI.mutDelay -= dt;
      if (demoAI.mutDelay <= 0){
        tryMutate(wantCls, true);
        demoAI.mutDelay = 1.6 + Math.random() * 1.4;
      }
    }
  }

  /* 2. Occasional grenade throw once specials are rolling */
  var hasAllSpecials = cnt.infector > 0 && cnt.runner > 0 && cnt.mutator > 0 && cnt.brutal > 0;
  var minBioForGrenade = hasAllSpecials ? GRENADE_COST : (cnt.infector > 0 ? 32 : 999);
  if (p.grenadeCd <= 0 && S.biomass >= minBioForGrenade){
    demoAI.grenadeDelay -= dt;
    if (demoAI.grenadeDelay <= 0){
      var gx = p.x + Math.cos(p.dir) * GRENADE_THROW_DIST;
      var gy = p.y + Math.sin(p.dir) * GRENADE_THROW_DIST;
      var cluster = 0;
      for (var gi = 0; gi < S.humans.length; gi++){
        var gh = S.humans[gi];
        var gdx = gh.x - gx, gdy = gh.y - gy;
        if (gdx * gdx + gdy * gdy <= GRENADE_RADIUS * GRENADE_RADIUS) cluster++;
      }
      if (cluster >= 2){
        doGrenade(true);
        demoAI.grenadeDelay = 5.5 + Math.random() * 3.0;
      } else {
        demoAI.grenadeDelay = 1.2;
      }
    }
  }

  /* 3. Infect nearby target inside the green circle */
  if (p.infectCd <= 0){
    var canHit = false;
    for (var hi = 0; hi < S.humans.length && !canHit; hi++){
      if (dist(p, S.humans[hi]) <= INFECT_RANGE * 0.92 + S.humans[hi].r) canHit = true;
    }
    if (!canHit && S.traffic){
      for (var ci = 0; ci < S.traffic.length && !canHit; ci++){
        var tc = S.traffic[ci];
        if (!tc.driverGone && (tc.state === 'drive' || tc.state === 'abandoning') && dist(p, tc) <= INFECT_RANGE * 0.95 + (tc.r || 26)) canHit = true;
      }
    }
    if (!canHit && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length && !canHit; vi++){
        var rv = S.vehicles[vi];
        if ((rv.crewCount === undefined || rv.crewCount > 0) && dist(p, rv) <= INFECT_RANGE * 0.95 + rv.r) canHit = true;
      }
    }
    if (canHit){
      doInfect(true);
      demoAI.pauseT = 0.35 + Math.random() * 0.45;
      demoAI.target = null;
      return;
    }
  }

  if (demoAI.pauseT > 0){
    demoAI.pauseT -= dt;
    return;
  }

  /* 4. Check armed danger nearby so Patient Zero kites smartly */
  var nearestThreat = null, nearestThreatD = 1e9;
  if (S.outbreakStarted){
    for (var ti = 0; ti < S.humans.length; ti++){
      var th = S.humans[ti];
      if (!isArmedHuman(th)) continue;
      var td = dist(p, th);
      if (td < nearestThreatD){ nearestThreatD = td; nearestThreat = th; }
    }
    for (var tvi = 0; tvi < S.vehicles.length; tvi++){
      var tv = S.vehicles[tvi];
      if (tv.kind !== 'jeep' || (tv.crewCount !== undefined && tv.crewCount <= 0)) continue;
      var tvd = dist(p, tv);
      if (tvd < nearestThreatD){ nearestThreatD = tvd; nearestThreat = tv; }
    }
  }
  var needKite = nearestThreat && ((p.hp < 58 && nearestThreatD < 250) || (S.zombies.length >= 3 && nearestThreatD < 155));
  if (needKite){
    var ax = p.x - nearestThreat.x, ay = p.y - nearestThreat.y;
    var ad = Math.sqrt(ax * ax + ay * ay) || 1;
    var kx = Math.max(80, Math.min(WORLD.w - 80, p.x + (ax / ad) * 180));
    var ky = Math.max(80, Math.min(WORLD.h - 80, p.y + (ay / ad) * 180));
    moveEntity(p, kx, ky, p.speed * 0.86, dt);
    p.face = Math.cos(p.dir) >= 0 ? 1 : -1;
    return;
  }

  /* 5. Pick a civilian (or fallback target) to casually pursue */
  demoAI.retargetT -= dt;
  var tgtAlive = demoAI.target && (
    (demoAI.targetKind === 'human' && S.humans.indexOf(demoAI.target) >= 0) ||
    (demoAI.targetKind === 'car' && S.traffic.indexOf(demoAI.target) >= 0 && !demoAI.target.driverGone && (demoAI.target.state === 'drive' || demoAI.target.state === 'abandoning')) ||
    (demoAI.targetKind === 'veh' && S.vehicles.indexOf(demoAI.target) >= 0 && (demoAI.target.crewCount === undefined || demoAI.target.crewCount > 0))
  );
  if (!tgtAlive || demoAI.retargetT <= 0){
    demoAI.retargetT = 0.9 + Math.random() * 0.6;
    var best = null, bestScore = 1e18, bestKind = '';
    for (var i = 0; i < S.humans.length; i++){
      var h = S.humans[i];
      var d = dist(p, h);
      var score = d + (h.kind === 'civ' ? 0 : 420);
      if (nearestThreat && dist(h, nearestThreat) < 160) score += 260;
      if (score < bestScore){ bestScore = score; best = h; bestKind = 'human'; }
    }
    if (!best && S.traffic){
      for (var j = 0; j < S.traffic.length; j++){
        var c = S.traffic[j];
        if (c.driverGone || (c.state !== 'drive' && c.state !== 'abandoning')) continue;
        var dc = dist(p, c);
        if (dc < bestScore){ bestScore = dc; best = c; bestKind = 'car'; }
      }
    }
    if (!best && S.vehicles){
      for (var k = 0; k < S.vehicles.length; k++){
        var v = S.vehicles[k];
        if (v.crewCount !== undefined && v.crewCount <= 0) continue;
        var dv = dist(p, v);
        if (dv < bestScore){ bestScore = dv; best = v; bestKind = 'veh'; }
      }
    }
    demoAI.target = best;
    demoAI.targetKind = bestKind;
  }

  if (demoAI.target){
    var td2 = dist(p, demoAI.target);
    var moveSp = td2 < 140 ? p.speed * 0.82 : p.speed * 0.72;
    moveEntity(p, demoAI.target.x, demoAI.target.y, moveSp, dt);
    p.face = Math.cos(p.dir) >= 0 ? 1 : -1;
    demoAI.checkT += dt;
    if (demoAI.checkT >= 1.2){
      var moved = Math.hypot(p.x - demoAI.lastX, p.y - demoAI.lastY);
      demoAI.lastX = p.x; demoAI.lastY = p.y; demoAI.checkT = 0;
      if (moved < 18){
        p.wpX = null;
        if (S.humans.length > 1){
          demoAI.target = S.humans[Math.floor(Math.random() * S.humans.length)];
          demoAI.targetKind = 'human';
          demoAI.retargetT = 2.0;
        }
      }
    }
  }
}

/* ---------------- Update ---------------- */
function update(dt){
  var p = S.player; S.t += dt;
  p.infectCd = Math.max(0, p.infectCd - dt);
  p.ringMissT = Math.max(0, (p.ringMissT || 0) - dt);
  S.policeWarnT = Math.max(0, (S.policeWarnT || 0) - dt);
  S.dmgDirT = Math.max(0, (S.dmgDirT || 0) - dt);
  if (S.demo){
    if (!S.demoEnding) updateDemoAI(dt);
  } else {
    var mx = joy.dx, my = joy.dy;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;
    if (keys['w'] || keys['arrowup']) my -= 1;
    if (keys['s'] || keys['arrowdown']) my += 1;
    var ml = Math.sqrt(mx*mx + my*my);
    if (ml > 0.12){
      if (ml > 1){ mx /= ml; my /= ml; }
      var sp = p.speed;
      moveWithSlide(p, p.x + mx * sp * dt, p.y + my * sp * dt);
      p.dir = Math.atan2(my, mx);
      if (Math.abs(mx) > .1) p.face = mx > 0 ? 1 : -1;
      p.walk += dt * 10;
    }
  }
  if (p.hp > 0 && p.hp < p.maxhp){
    p.healT = (p.healT || 0) + dt;
    while (p.healT >= 2){
      p.healT -= 2;
      p.hp = Math.min(p.maxhp, p.hp + 2);
    }
  } else {
    p.healT = 0;
  }
  if (p.throwAnimT > 0) p.throwAnimT = Math.max(0, p.throwAnimT - dt);
  if (p.grenadeCd > 0) p.grenadeCd = Math.max(0, p.grenadeCd - dt);
  rebuildEntityGrids();
  updateHumans(dt); updateZombies(dt); updateVehicles(dt); updateProjectiles(dt); updateGasClouds(dt); updateSmashes(dt); updateInfectBursts(dt); updateExplosions(dt); updateWrecks(dt); updateTraffic(dt);
  resolveCharVehicleOverlaps();
  S.spawnTimer -= dt;
  if (S.spawnTimer <= 0){
    S.spawnTimer = 2.4;
    if (S.threat >= 2 && S.threat < 4 && countVehicles('squad') < 2 && Math.random() < .45) spawnVehicleByConversion('squad');
    if (S.threat >= 3 && S.threat < 4 && countVehicles('jeep') < (S.threat - 2) && Math.random() < .4) spawnVehicleByConversion('jeep');
  }
  /* Win: no humans left anywhere — on foot, driving, or crewing a vehicle */
  if (!S.over && totalHumans() <= 0){
    if (S.demo) triggerDemoRestart();
    else gameOver(true);
  }
  for (var i = S.parts.length - 1; i >= 0; i--){ var q = S.parts[i];
    q.x += q.vx*dt; q.y += q.vy*dt; q.vz -= dt * 6;
    if (q.mesh){ q.mesh.position.x += q.vx * SCALE * dt; q.mesh.position.z += q.vy * SCALE * dt; q.mesh.position.y = Math.max(0.15, q.mesh.position.y + q.vz * dt); }
    q.life -= dt; if (q.life <= 0){ releasePartMesh(q.mesh); S.parts.splice(i, 1); } }
  S.shake = Math.max(0, S.shake - dt * 22);
  updateHUD();
}

/* ---------------- 3D sync + camera ---------------- */
function syncEntity(e, liftY, animSpeed){
  if (!e.mesh) return;
  var bob = Math.sin(e.walk || 0) * 0.06;
  e.mesh.position.set(to3X(e.x), (liftY || 0) + Math.max(0, bob), to3Z(e.y));
  if (e.dir !== undefined) faceDir(e.mesh, e.dir);
  animatePerson(e.mesh, e.walk || 0, animSpeed || 1);
  /* Signed-off soldier: MP6 on back walking, in hands + flash attacking */
  if ((e.kind === 'police' || e.kind === 'swat') && S.outbreakStarted && e.mesh.userData.parts){
    e.mesh.userData.parts.armR.rotation.x = -1.45;
    e.mesh.userData.parts.armL.rotation.x = -1.25;
    e.mesh.userData.parts.armR.rotation.z = -0.08;
    e.mesh.userData.parts.armL.rotation.z = 0.32; /* left hand meets right on grip */
    if (e.mesh.userData.sub){ e.mesh.userData.sub.elbowR.rotation.x = -0.1; e.mesh.userData.sub.elbowL.rotation.x = -0.35; }
    if (e.mesh.userData.parts.gun) e.mesh.userData.parts.gun.visible = true;
  }
  if (e.kind === 'mil' && e.mesh.userData.soldier){
    var _sd = e.mesh.userData.soldier, _atk = (e.burstLeft || 0) > 0 || !!S.outbreakStarted;
    _sd.gunBack.visible = !_atk; _sd.sling.visible = !_atk; _sd.gunHands.visible = _atk;
    _sd.flash.visible = (e.burstLeft||0)>0 && ((e.burstTick || 0) > 0.03);
    if (_atk && e.mesh.userData.parts){
      e.mesh.userData.parts.armR.rotation.x = -1.35;
      e.mesh.userData.parts.armL.rotation.x = -1.15;
      e.mesh.userData.parts.armR.rotation.z = -0.06;
      e.mesh.userData.parts.armL.rotation.z = 0.38; /* left hand forward on handguard */
      if (e.mesh.userData.sub){ e.mesh.userData.sub.elbowR.rotation.x = -0.25; e.mesh.userData.sub.elbowL.rotation.x = -0.55; }
    }
  }
  if (e.hpBar && e.maxhp) setHpBar(e.hpBar, e.hp / e.maxhp, e.hp / e.maxhp < .3 ? 0xff5a4e : 0x57e389);
}
function syncAllMeshes(t, dt){
  if (!S) return;
  var animDt = dt || 0.016;
  var p = S.player;
  syncEntity(p, 0, 1);
  if (p.mesh){
    p.mesh.position.y = Math.abs(Math.sin(p.walk)) * 0.05;
    var pud = p.mesh.userData;
    var pVeinPulse = 0.5 + 0.5 * Math.sin(t * 3.4);
    if (pud.veinMat) pud.veinMat.emissiveIntensity = 1.15 + pVeinPulse * 1.05;
    if (pud.backNeckVeinMat) pud.backNeckVeinMat.emissiveIntensity = 1.85 + pVeinPulse * 1.30;
    if (pud.sacs) for (var psi = 0; psi < pud.sacs.length; psi++){
      var pbs = pud.sacs[psi].userData.baseScale, psc = 1 + Math.sin(t * 2.8 + psi * 1.4) * 0.08;
      pud.sacs[psi].scale.set(pbs.x * psc, pbs.y * psc, pbs.z * psc);
    }
    if (p.throwAnimT > 0 && pud.parts && pud.parts.armR){
      var ptp = 1 - p.throwAnimT / 0.55, parmRot;
      if (ptp < 0.4) parmRot = 0.85 * (ptp / 0.4);
      else if (ptp < 0.65){ var ptq = (ptp - 0.4) / 0.25; parmRot = 0.85 - 2.95 * (1 - Math.pow(1 - ptq, 3)); }
      else parmRot = -2.1 * (1 - (ptp - 0.65) / 0.35);
      pud.parts.armR.rotation.x = parmRot;
    }
  }
  if (p.ring){
    p.ring.position.set(to3X(p.x), 0.14, to3Z(p.y));
    p.ring.visible = viewMode !== 'fp' && p.infectCd <= 0;
    if (p.ring.material){
      if ((p.ringMissT || 0) > 0){
        var mk = p.ringMissT / 0.45;
        var msc = 1 + 0.14 * Math.sin((1 - mk) * Math.PI * 2);
        p.ring.scale.set(msc, msc, 1);
        p.ring.material.color.setHex(0xff5a4e);
        p.ring.material.opacity = 0.85 * mk;
      } else {
        p.ring.scale.set(1, 1, 1);
        p.ring.material.color.setHex(0x57e389);
        p.ring.material.opacity = 0.55;
      }
    }
  }
  var cullX = S.camX, cullZ = S.camZ;
  var CULL_X = viewMode === 'fp' ? 45 : 23, CULL_Z_F = viewMode === 'fp' ? 45 : 26, CULL_Z_B = viewMode === 'fp' ? 45 : 15;
  for (var hi = 0; hi < S.humans.length; hi++){
    var h = S.humans[hi];
    var h3z = to3Z(h.y);
    var hIn = Math.abs(to3X(h.x) - cullX) <= CULL_X && h3z >= cullZ - CULL_Z_F && h3z <= cullZ + CULL_Z_B;
    if (h.mesh) h.mesh.visible = hIn;
    if (!hIn) continue;
    syncEntity(h, 0, h.panicT > 0 ? 2.1 : 1);
    /* Panicking civilians throw both arms up while they run */
    if (h.mesh && h.panicT > 0){
      var pp = h.mesh.userData.parts, psub = h.mesh.userData.sub;
      if (pp && pp.armL){ pp.armL.rotation.z = 2.6; pp.armR.rotation.z = -2.6; pp.armL.rotation.x = 0; pp.armR.rotation.x = 0; }
      if (psub && psub.elbowL){ psub.elbowL.rotation.x = -0.2; psub.elbowR.rotation.x = -0.2; }
    } else if (h.mesh){
      var pq = h.mesh.userData.parts;
      if (pq && pq.armL && !(S.outbreakStarted && (h.kind==='police'||h.kind==='swat'||h.kind==='mil'))){ pq.armL.rotation.z = 0; pq.armR.rotation.z = 0; }
    }
  }
  var trk = S.traffic || [];
  for (var ti = 0; ti < trk.length; ti++){
    var c = trk[ti];
    if (!c.mesh) continue;
    var c3x = to3X(c.x), c3z = to3Z(c.y);
    var cIn = Math.abs(c3x - cullX) <= CULL_X + 3 && c3z >= cullZ - CULL_Z_F - 3 && c3z <= cullZ + CULL_Z_B + 3;
    c.mesh.visible = cIn;
    if (!cIn) continue;
    c.mesh.position.set(c3x, 0, c3z);
    /* Car length runs along its local +x, so rotate directly from its
       travel angle (not faceDir, which is tuned for the people models) */
    c.mesh.rotation.y = -(c.angle || 0);
  }
  updateLightVisuals(cullX, cullZ, CULL_X + 6, CULL_Z_F + 6);
  updateDayLighting();
  for (var zi = 0; zi < S.zombies.length; zi++){
    var z = S.zombies[zi];
    if (z.mutateHighlightT > 0 && z.mutateHighlightRing){
      z.mutateHighlightT = Math.max(0, z.mutateHighlightT - animDt);
      var mhk = z.mutateHighlightT / 1.45;
      var mhsc = 1.0 + (1 - mhk) * 0.55 + Math.sin(t * 16) * 0.08;
      z.mutateHighlightRing.scale.set(mhsc, mhsc, 1);
      if (z.mutateHighlightMat) z.mutateHighlightMat.opacity = mhk * 0.95;
      if (z.mutateHighlightT <= 0){
        if (z.mutateHighlightRing.parent) z.mutateHighlightRing.parent.remove(z.mutateHighlightRing);
        z.mutateHighlightRing = null;
        if (z.mutateHighlightMat){ z.mutateHighlightMat.dispose(); z.mutateHighlightMat = null; }
      }
    }
    var z3z = to3Z(z.y);
    var zIn = Math.abs(to3X(z.x) - cullX) <= CULL_X && z3z >= cullZ - CULL_Z_F && z3z <= cullZ + CULL_Z_B;
    if (z.mesh) z.mesh.visible = zIn;
    if (!zIn) continue;
    if (z.cls === 'mutator'){
      var mBob = (z.walking && z.mutateAnimT <= 0) ? Math.max(0, Math.sin(z.walk || 0) * 0.04) : 0;
      z.mesh.position.set(to3X(z.x), mBob, to3Z(z.y));
      if (z.dir !== undefined) faceDir(z.mesh, z.dir);
      if (z.hpBar && z.maxhp) setHpBar(z.hpBar, z.hp / z.maxhp, z.hp / z.maxhp < .3 ? 0xff5a4e : 0x57e389);
      if (z.mesh.userData && z.mesh.userData.mutatorCtrl){
        var mutMode = z.mutateAnimT > 0 ? (z.mutateMode || 'MUTATION_ONE_HAND') : 'IDLE';
        z.mesh.userData.mutatorCtrl.update(mutMode, t, animDt, z.walk || 0, !!z.walking);
      }
      continue;
    }
    var lift = (z.cls === 'runner' && z.leapT > 0) ? 0.9 : 0;
    /* NOTE: the Brutal gets NO lift here — its slam keeps its feet planted */
    syncEntity(z, lift, z.cls === 'runner' ? 1.7 : z.cls === 'brutal' ? 1.15 : 0.8);
    if (!z.mesh) continue;
    var ud = z.mesh.userData, pp = ud.parts;
    if (z.cls === 'standard'){
      var zsub = ud.sub, zph = z.walk || 0, zsw = Math.sin(zph);
      if (pp && z.chasing){
        // Classic zombie chase: both arms stretched straight out in front, stiff legs & shambling forward lean
        pp.armL.rotation.x = -1.62 + zsw * 0.10;
        pp.armR.rotation.x = -1.62 + Math.sin(zph + 0.9) * 0.10;
        pp.armL.rotation.z = -0.05;
        pp.armR.rotation.z = 0.05;
        pp.legL.rotation.x = -zsw * 0.34;
        pp.legR.rotation.x = zsw * 0.28;
        if (zsub){
          zsub.elbowL.rotation.x = -0.10;
          zsub.elbowR.rotation.x = -0.10;
          zsub.kneeL.rotation.x = 0.10 + Math.max(0, -zsw) * 0.16;
          zsub.kneeR.rotation.x = 0.10 + Math.max(0, zsw) * 0.16;
        }
        if (ud.upper){
          ud.upper.rotation.x = 0.24 + Math.abs(zsw) * 0.06;
          ud.upper.rotation.z = zsw * 0.07;
        }
      } else if (pp){
        // Not chasing (wandering/idle): arms hang lower with relaxed shamble posture
        pp.armL.rotation.x = -0.16 + zsw * 0.16;
        pp.armR.rotation.x = -0.16 - zsw * 0.16;
        pp.armL.rotation.z = 0;
        pp.armR.rotation.z = 0;
        if (zsub){
          zsub.elbowL.rotation.x = -0.36;
          zsub.elbowR.rotation.x = -0.36;
        }
        if (ud.upper){
          ud.upper.rotation.x = 0.12;
          ud.upper.rotation.z = 0;
        }
      }
      if (ud && z.shudderT > 0){
        var shK = z.shudderT / 0.55;
        z.mesh.position.x += Math.sin(t * 72 + zi) * 0.13 * shK;
        z.mesh.position.z += Math.cos(t * 64 + zi) * 0.13 * shK;
        if (ud.upper){
          ud.upper.rotation.z = Math.sin(t * 80 + zi) * 0.36 * shK;
          ud.upper.rotation.x = -0.18 + Math.sin(t * 58) * 0.24 * shK;
        }
      }
    }
    if (z.cls === 'infector'){
      /* Biomass sacs pulse on the back/shoulders */
      if (ud.sacs) for (var si2 = 0; si2 < ud.sacs.length; si2++){
        var bs = ud.sacs[si2].userData.baseScale, sc2 = 1 + Math.sin(t * 3.2 + si2 * 1.7) * 0.10;
        ud.sacs[si2].scale.set(bs.x * sc2, bs.y * sc2, bs.z * sc2);
      }
      if (pp){
        /* Grenade throw: arm swings back (wind-up), then hurls forward overhead */
        if (z.throwAnimT > 0){
          var tp = 1 - z.throwAnimT / 0.55, armRot;
          if (tp < 0.4) armRot = 0.85 * (tp / 0.4);
          else if (tp < 0.65){ var tq = (tp - 0.4) / 0.25; armRot = 0.85 - 2.95 * (1 - Math.pow(1 - tq, 3)); }
          else armRot = -2.1 * (1 - (tp - 0.65) / 0.35);
          pp.armR.rotation.x = armRot;
        }
        /* Claw lunge: upper body pitches in, both arms strike */
        if (ud.upper){
          var lp = z.lungeAnimT > 0 ? Math.sin((1 - z.lungeAnimT / 0.35) * Math.PI) : 0;
          ud.upper.rotation.x = 0.24 * lp;
          if (lp > 0){ pp.armR.rotation.x = -1.9 * lp; pp.armL.rotation.x = -1.1 * lp; }
        }
      }
    }
    if (z.cls === 'runner'){
      /* STRIDER pose: animatePerson already swings the shoulders and
         hips — here the jointed limbs finish the sprint: knees drive
         and fold, elbows pump bent, ankles push off, the torso leans
         in, and the lung sacs swell and brighten as Tireless Chase
         builds. Mid-leap the legs tuck instead. */
      var sub = ud.sub, ph = z.walk || 0;
      var s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
      var chaseK = Math.min(1, (z.chaseT || 0) / 8);
      var pulseRate = 3 + chaseK * 5;
      if (ud.sacMat) ud.sacMat.emissiveIntensity = 1.1 + chaseK * 1.6 + Math.sin(t * pulseRate) * 0.25;
      if (ud.sacs) for (var rj = 0; rj < ud.sacs.length; rj++){
        var rb = ud.sacs[rj].userData.baseScale, rp2 = 1 + chaseK * 0.18 + Math.sin(t * pulseRate + rj * 1.7) * (0.08 + chaseK * 0.10);
        ud.sacs[rj].scale.set(rb.x * rp2, rb.y * rp2, rb.z * rp2);
      }
      if (sub){
        if (z.leapT > 0){
          sub.kneeL.rotation.x = 1.25; sub.kneeR.rotation.x = 1.1;
          sub.ankleL.rotation.x = -0.5; sub.ankleR.rotation.x = -0.5;
          sub.elbowL.rotation.x = -0.5; sub.elbowR.rotation.x = -0.5;
        } else {
          sub.kneeL.rotation.x = Math.max(0, -s1) * 1.15 + 0.15;
          sub.kneeR.rotation.x = Math.max(0, -s2) * 1.15 + 0.15;
          sub.ankleL.rotation.x = Math.max(0, s1) * 0.5;
          sub.ankleR.rotation.x = Math.max(0, s2) * 0.5;
          sub.elbowL.rotation.x = -0.9 - Math.max(0, s2) * 0.4;
          sub.elbowR.rotation.x = -0.9 - Math.max(0, s1) * 0.4;
        }
        if (ud.upper) ud.upper.rotation.x = (ud.baseTorsoX || 0.08) + 0.14 + chaseK * 0.08 + (z.leapT > 0 ? -0.1 : 0);
      }
    }
    if (z.cls === 'brutal'){
      var pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + z.x * 0.05);
      var elapsed = z.smashAnimT > 0 ? SMASH_TOTAL - z.smashAnimT : -1;
      /* Veins pulse always — and FLARE while the fists are rising/held */
      if (ud.veinMat) ud.veinMat.emissiveIntensity = (elapsed >= 0 && elapsed < 0.72) ? 2.3 : 0.9 + pulse * 0.6;
      if (ud.veinGroup){ var vs = 1 + pulse * 0.10; ud.veinGroup.scale.set(vs, 1, vs); }
      if (ud.crackMat) ud.crackMat.opacity = (elapsed >= 0.72) ? 0.85 : 0.32 + Math.abs(Math.sin(z.walk || 0)) * 0.15;
      if (pp && ud.upper){
        if (elapsed >= 0){
          /* Overhead slam pose — the mesh NEVER leaves the ground:
             raise both fists overhead → trembling hold → drive down
             in front as the upper body pitches into a deep crouch */
          var armRot2, pitch, drop, splay;
          if (elapsed < 0.45){ var k1 = elapsed / 0.45, es = k1 * k1 * (3 - 2 * k1);
            armRot2 = -2.6 * es; pitch = -0.12 * es; drop = 0.10 * es; splay = 0.35 * es; }
          else if (elapsed < 0.60){ armRot2 = -2.6 + Math.sin(t * 40) * 0.03; pitch = -0.12; drop = 0.10; splay = 0.35; }
          else if (elapsed < 0.72){ var k2 = (elapsed - 0.60) / 0.12, e2 = k2 * k2;
            armRot2 = -2.6 + 2.05 * e2; pitch = -0.12 + 0.50 * e2; drop = 0.10 + 0.24 * e2; splay = 0.35 * (1 - e2); }
          else { var ha = elapsed < 0.90 ? 1 : Math.max(0, 1 - (elapsed - 0.90) / 0.25);
            armRot2 = -0.55 * ha; pitch = 0.38 * ha; drop = 0.34 * ha; splay = 0; }
          pp.armL.rotation.x = armRot2; pp.armR.rotation.x = armRot2;
          pp.armL.rotation.z = -splay; pp.armR.rotation.z = splay;
          ud.upper.rotation.x = pitch;
          ud.upper.position.y = ud.hipY - drop;
        } else {
          ud.upper.rotation.x = 0; ud.upper.position.y = ud.hipY;
          pp.armL.rotation.z = 0; pp.armR.rotation.z = 0;
        }
      }
    }
  }
  for (var vi = 0; vi < S.vehicles.length; vi++){
    var v = S.vehicles[vi];
    if (!v.mesh) continue;
    var vx3 = to3X(v.x), vz3 = to3Z(v.y);
    var vIn = Math.abs(vx3 - cullX) <= CULL_X + 3 && vz3 >= cullZ - CULL_Z_F - 3 && vz3 <= cullZ + CULL_Z_B + 3;
    v.mesh.visible = vIn;
    if (!vIn) continue;
    v.mesh.position.set(vx3, 0, vz3);
    var faceA = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : v.angle);
    v.mesh.rotation.y = -(faceA || 0);
    if (v.mesh.userData.gunnerTurret){
      var relAim = (v.aimAngle !== undefined ? v.aimAngle : faceA) - (faceA || 0);
      v.mesh.userData.gunnerTurret.rotation.y = -relAim;
      if (v.mesh.userData.wheels){
        var _px=v.mesh.userData._px, _pz=v.mesh.userData._pz;
        if (_px!==undefined){ var _dd=Math.sqrt((vx3-_px)*(vx3-_px)+(vz3-_pz)*(vz3-_pz));
          v.mesh.userData._wheelA=(v.mesh.userData._wheelA||0)-_dd/0.34;
          for(var _wi=0;_wi<v.mesh.userData.wheels.length;_wi++) v.mesh.userData.wheels[_wi].rotation.z=v.mesh.userData._wheelA; }
        v.mesh.userData._px=vx3; v.mesh.userData._pz=vz3;
      }
      if (v.mesh.userData.muzzleFlash) v.mesh.userData.muzzleFlash.visible = (v.burstLeft>0);
    }
    if (v.mesh.userData.doorL && v.mesh.userData.doorR){
      var dTarget = v.doorsOpen ? 2.0 : 0;
      v.mesh.userData.doorL.rotation.y += (-dTarget - v.mesh.userData.doorL.rotation.y) * 0.2;
      v.mesh.userData.doorR.rotation.y += ( dTarget - v.mesh.userData.doorR.rotation.y) * 0.2;
    }
    var bm = v.mesh.userData.barMats;
    if (bm){
      var ph = Math.floor(t * 5) % 2;
      bm[0].color.setHex(ph ? 0xff2d20 : 0x57120d);
      bm[1].color.setHex(ph ? 0x12275c : 0x2d6bff);
    }
    if (v.hpBar) setHpBar(v.hpBar, v.hp / v.maxhp, 0x9fc2ff);
  }
  if (S.wrecks && S.wrecks.length){
    for (var wi = 0; wi < S.wrecks.length; wi++){
      var wk = S.wrecks[wi];
      if (!wk.mesh) continue;
      var wz3 = to3Z(wk.y);
      wk.mesh.visible = Math.abs(to3X(wk.x) - cullX) <= CULL_X + 4 && wz3 >= cullZ - CULL_Z_F - 4 && wz3 <= cullZ + CULL_Z_B + 4;
    }
  }
  if (S.husks && S.husks.length){
    for (var hki = 0; hki < S.husks.length; hki++){
      var hm = S.husks[hki];
      if (!hm) continue;
      hm.visible = Math.abs(hm.position.x - cullX) <= CULL_X + 4 && hm.position.z >= cullZ - CULL_Z_F - 4 && hm.position.z <= cullZ + CULL_Z_B + 4;
    }
  }
  if (S.roadblocks && S.roadblocks.length){
    for (var rbi = 0; rbi < S.roadblocks.length; rbi++){
      var rb = S.roadblocks[rbi];
      if (!rb.mesh) continue;
      var rz3 = to3Z(rb.y);
      var rIn = Math.abs(to3X(rb.x) - cullX) <= CULL_X + 5 && rz3 >= cullZ - CULL_Z_F - 5 && rz3 <= cullZ + CULL_Z_B + 5;
      rb.mesh.visible = rIn;
      if (!rIn) continue;
      var rbm = rb.mesh.userData.barMats;
      if (rbm){
        var rph = Math.floor(t * 5) % 2;
        rbm[0].color.setHex(rph ? 0xff2d20 : 0x57120d);
        rbm[1].color.setHex(rph ? 0x12275c : 0x2d6bff);
      }
      if (rb.hpBar) setHpBar(rb.hpBar, rb.hp / rb.maxhp, 0xffd166);
    }
  }
  if (_parkGroup){
    _parkGroup.visible = Math.abs(to3X(PARK.cx) - cullX) <= CULL_X + 18 && Math.abs(to3Z(PARK.cy) - cullZ) <= CULL_Z_F + 18;
  }
  if (_park2Group){
    _park2Group.visible = Math.abs(to3X(PARK2.cx) - cullX) <= CULL_X + 22 && Math.abs(to3Z(PARK2.cy) - cullZ) <= CULL_Z_F + 18;
  }
  // Camera: demo director camera OR third-person follow OR first person at the character's eyes
  var shx = (!REDUCED && S.shake) ? (Math.random()-.5) * S.shake * 0.06 : 0;
  var shz = (!REDUCED && S.shake) ? (Math.random()-.5) * S.shake * 0.06 : 0;
  if (S.demo){
    updateDemoCamera(animDt);
    var df = getDemoCamFocus();
    var dtx = to3X(df.x), dtz = to3Z(df.y);
    if (demoCam.snap){
      S.camX = dtx; S.camZ = dtz;
      demoCam.snap = false;
    } else {
      var dAlpha = 1 - Math.exp(-3.4 * animDt);
      S.camX += (dtx - S.camX) * dAlpha;
      S.camZ += (dtz - S.camZ) * dAlpha;
    }
    var dPortrait = window.innerHeight > window.innerWidth;
    var dCamDist = dPortrait ? 18.5 : 14.5, dCamH = dPortrait ? 14.0 : 11.5;
    camera.position.set(S.camX + shx, dCamH, S.camZ + dCamDist + shz);
    camera.lookAt(S.camX, 1.0, S.camZ - 1.2);
    if (p.mesh) p.mesh.visible = !S.demoEnding && p.hp > 0;
    if (p.ring) p.ring.visible = !S.demoEnding && p.hp > 0 && p.infectCd <= 0;
  } else {
    setDemoFadeAlpha(0);
    var tx = to3X(p.x), tz = to3Z(p.y);
    if (viewMode === 'fp'){
      S.camX = tx; S.camZ = tz;
      fpYaw = angleLerp(fpYaw, p.dir, 0.16);
      var eyeY = 1.78 + Math.abs(Math.sin(p.walk)) * 0.04;
      camera.position.set(tx + shx * 0.3, eyeY, tz + shz * 0.3);
      camera.lookAt(tx + Math.cos(fpYaw) * 10, eyeY - 0.35, tz + Math.sin(fpYaw) * 10);
      if (p.mesh) p.mesh.visible = false;
      if (p.ring) p.ring.visible = false;
    } else {
      S.camX += (tx - S.camX) * 0.12; S.camZ += (tz - S.camZ) * 0.12;
      var portrait = window.innerHeight > window.innerWidth;
      var camDist = portrait ? 18.5 : 14.5, camH = portrait ? 14.0 : 11.5;
      camera.position.set(S.camX + shx, camH, S.camZ + camDist + shz);
      camera.lookAt(S.camX, 1.0, S.camZ - 1.2);
      if (p.mesh) p.mesh.visible = true;
      if (p.ring) p.ring.visible = p.infectCd <= 0;
    }
  }
  if (p.ringMarker){
    var humansRemaining = totalHumans();
    var showMarker = !S.over && !S.demoEnding && p.hp > 0 && (S.demo || viewMode !== 'fp') && humansRemaining > 0 && humansRemaining <= 25;
    if (showMarker){
      var nearH = null, nearD2 = Infinity, ndx, ndy, nd2;
      for (var nhi = 0; nhi < S.humans.length; nhi++){
        var nh = S.humans[nhi];
        ndx = nh.x - p.x; ndy = nh.y - p.y; nd2 = ndx * ndx + ndy * ndy;
        if (nd2 < nearD2){ nearD2 = nd2; nearH = nh; }
      }
      if (S.traffic){
        for (var nci = 0; nci < S.traffic.length; nci++){
          var nc = S.traffic[nci];
          if (nc.driverGone || (nc.state !== 'drive' && nc.state !== 'abandoning')) continue;
          ndx = nc.x - p.x; ndy = nc.y - p.y; nd2 = ndx * ndx + ndy * ndy;
          if (nd2 < nearD2){ nearD2 = nd2; nearH = nc; }
        }
      }
      if (S.vehicles){
        for (var nvi = 0; nvi < S.vehicles.length; nvi++){
          var nv = S.vehicles[nvi];
          if ((nv.crewCount !== undefined ? nv.crewCount : 2) <= 0) continue;
          ndx = nv.x - p.x; ndy = nv.y - p.y; nd2 = ndx * ndx + ndy * ndy;
          if (nd2 < nearD2){ nearD2 = nd2; nearH = nv; }
        }
      }
      if (nearH){
        var hdx = nearH.x - p.x, hdy = nearH.y - p.y;
        var hd = Math.sqrt(hdx * hdx + hdy * hdy);
        var hux = hd > 1e-4 ? hdx / hd : 1, huy = hd > 1e-4 ? hdy / hd : 0;
        var ringEdgeR = INFECT_RANGE * SCALE * 0.96;
        p.ringMarker.position.set(to3X(p.x) + hux * ringEdgeR, 0.16, to3Z(p.y) + huy * ringEdgeR);
        var pulse = REDUCED ? 0.5 : (0.5 + 0.5 * Math.sin(t * 5.2));
        var coreSc = 0.88 + pulse * 0.34;
        p.ringMarker.userData.core.scale.set(coreSc, coreSc, 1);
        var haloSc = 0.85 + pulse * 0.7;
        p.ringMarker.userData.halo.scale.set(haloSc, haloSc, 1);
        p.ringMarker.userData.halo.material.opacity = 0.85 - pulse * 0.45;
        p.ringMarker.visible = true;
      } else {
        p.ringMarker.visible = false;
      }
    } else {
      p.ringMarker.visible = false;
    }
  }
  updateBuildingTransparency();
  var dmgWrap = document.getElementById('dmgDirWrap');
  if (dmgWrap){
    if (S.running && !S.demo && !S.over && (S.dmgDirT || 0) > 0){
      var ddx = S.dmgDirX - p.x, ddy = S.dmgDirY - p.y;
      var sxD, syD;
      if (viewMode === 'fp'){
        var fwdD = ddx * Math.cos(fpYaw) + ddy * Math.sin(fpYaw);
        var rgtD = -ddx * Math.sin(fpYaw) + ddy * Math.cos(fpYaw);
        sxD = rgtD; syD = -fwdD;
      } else {
        sxD = ddx; syD = ddy;
      }
      var slD = Math.hypot(sxD, syD) || 1;
      var uxD = sxD / slD, uyD = syD / slD;
      var rxD = Math.min(240, window.innerWidth * 0.34);
      var ryD = Math.min(180, window.innerHeight * 0.32);
      var rotD = Math.atan2(uxD, -uyD);
      var dArrow = document.getElementById('dmgDirArrow');
      if (dArrow){
        dArrow.style.transform = 'translate(' + (uxD * rxD).toFixed(1) + 'px,' + (uyD * ryD).toFixed(1) + 'px) rotate(' + rotD.toFixed(3) + 'rad)';
      }
      dmgWrap.style.opacity = Math.min(1, S.dmgDirT / 0.36).toFixed(3);
    } else {
      dmgWrap.style.opacity = '0';
    }
  }
  if (p.beaconTip) p.beaconTip.position.y = 8.7 + Math.sin(t * 2.4) * 0.22;
  if (daySun){ daySun.position.set(S.camX + 38, 55, S.camZ + 22); daySun.target.position.set(S.camX, 0, S.camZ); }
  if (window.__lampBulbMat && !REDUCED){
    window.__lampBulbMat.emissiveIntensity = 1.45 + Math.sin(t * 2.1) * 0.22;
  }
}

/* ---------------- Loop ---------------- */
var minimapCanvas = null, minimapCtx = null, minimapBg = null;
function layoutMinimap(){
  var hud = document.getElementById('hud');
  var mm = document.getElementById('minimapWrap');
  if (!hud || !mm) return;
  mm.style.top = '';
  var mmr = mm.getBoundingClientRect();
  if (mmr.width > 0){
    hud.style.paddingRight = Math.ceil(mmr.width + 20) + 'px';
  }
}
window.addEventListener('resize', layoutMinimap);
function ensureMinimapBg(cw, ch){
  if (minimapBg && minimapBg.width === cw && minimapBg.height === ch) return minimapBg;
  var bg = document.createElement('canvas');
  bg.width = cw; bg.height = ch;
  var bctx = bg.getContext('2d');
  if (!bctx) return null;
  var sx = cw / WORLD.w, sy = ch / WORLD.h;
  bctx.clearRect(0, 0, cw, ch);
  bctx.fillStyle = 'rgba(54, 80, 62, 0.32)';
  bctx.fillRect(0, 0, cw, ch);
  /* Elmwood Park & Willow Park */
  bctx.fillStyle = 'rgba(84, 178, 102, 0.48)';
  bctx.fillRect(PARK.x * sx, PARK.y * sy, PARK.w * sx, PARK.h * sy);
  bctx.fillRect(PARK2.x * sx, PARK2.y * sy, PARK2.w * sx, PARK2.h * sy);
  /* City streets clearly visible */
  bctx.strokeStyle = 'rgba(236, 245, 238, 0.52)';
  bctx.lineWidth = Math.max(2.5, ROAD_HALF * 2 * sx);
  ROAD_XS.forEach(function(rx){
    if (rx === 1500){
      bctx.beginPath(); bctx.moveTo(rx * sx, 0); bctx.lineTo(rx * sx, 600 * sy); bctx.stroke();
      bctx.beginPath(); bctx.moveTo(rx * sx, 1020 * sy); bctx.lineTo(rx * sx, ch); bctx.stroke();
    } else {
      bctx.beginPath(); bctx.moveTo(rx * sx, 0); bctx.lineTo(rx * sx, ch); bctx.stroke();
    }
  });
  ROAD_YS.forEach(function(ry){
    bctx.beginPath(); bctx.moveTo(0, ry * sy); bctx.lineTo(cw, ry * sy); bctx.stroke();
  });
  /* City buildings clearly drawn inside blocks */
  if (typeof buildings !== 'undefined' && buildings.length){
    bctx.fillStyle = 'rgba(198, 218, 204, 0.48)';
    bctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    bctx.lineWidth = 0.7;
    for (var bi = 0; bi < buildings.length; bi++){
      var b = buildings[bi];
      var bx = b.x * sx, by = b.y * sy, bw = Math.max(1.5, b.w * sx), bh = Math.max(1.5, b.h * sy);
      bctx.fillRect(bx, by, bw, bh);
      bctx.strokeRect(bx, by, bw, bh);
    }
  }
  minimapBg = bg;
  return minimapBg;
}
function updateMinimap(){
  if (!minimapCanvas){
    minimapCanvas = document.getElementById('minimapCanvas');
    if (minimapCanvas) minimapCtx = minimapCanvas.getContext('2d');
    layoutMinimap();
  }
  if (!minimapCtx || !S) return;
  var cw = minimapCanvas.width, ch = minimapCanvas.height;
  var sx = cw / WORLD.w, sy = ch / WORLD.h;
  var bg = ensureMinimapBg(cw, ch);
  minimapCtx.clearRect(0, 0, cw, ch);
  if (bg){
    minimapCtx.drawImage(bg, 0, 0);
  } else {
    minimapCtx.fillStyle = 'rgba(54, 80, 62, 0.32)';
    minimapCtx.fillRect(0, 0, cw, ch);
  }

  // Zombies (bright green dots with dark outline for readability)
  if (S.zombies){
    for (var zi = 0; zi < S.zombies.length; zi++){
      var zm = S.zombies[zi];
      var zx = zm.x * sx, zy = zm.y * sy;
      minimapCtx.fillStyle = 'rgba(8,14,10,0.85)';
      minimapCtx.fillRect(zx - 2, zy - 2, 4, 4);
      minimapCtx.fillStyle = '#39ff14';
      minimapCtx.fillRect(zx - 1.3, zy - 1.3, 2.6, 2.6);
    }
  }

  // Humans by type (yellow civ, blue police, purple SWAT, green military)
  if (S.humans){
    for (var i = 0; i < S.humans.length; i++){
      var h = S.humans[i];
      var hx = h.x * sx, hy = h.y * sy;
      minimapCtx.fillStyle = 'rgba(8,14,10,0.85)';
      minimapCtx.fillRect(hx - 2.1, hy - 2.1, 4.2, 4.2);
      minimapCtx.fillStyle = h.kind === 'police' ? '#60a5fa' : h.kind === 'swat' ? '#c084fc' : h.kind === 'mil' ? '#86efac' : '#ffd166';
      minimapCtx.fillRect(hx - 1.5, hy - 1.5, 3, 3);
    }
  }

  // Player arrow (white with crisp dark outline)
  var px = S.player.x * sx, py = S.player.y * sy;
  minimapCtx.save();
  minimapCtx.translate(px, py);
  minimapCtx.rotate(S.player.dir || 0);
  minimapCtx.beginPath();
  minimapCtx.moveTo(5.5, 0);
  minimapCtx.lineTo(-4.2, -3.8);
  minimapCtx.lineTo(-2, 0);
  minimapCtx.lineTo(-4.2, 3.8);
  minimapCtx.closePath();
  minimapCtx.lineWidth = 1.6;
  minimapCtx.strokeStyle = 'rgba(0,0,0,0.92)';
  minimapCtx.stroke();
  minimapCtx.fillStyle = '#ffffff';
  minimapCtx.fill();
  minimapCtx.restore();
}
var last = 0, _mmTick = 0, _shTick = 0;
function frame(ts){
  requestAnimationFrame(frame);
  try{
    if (!S) return;

    var rawDt = last ? (ts - last) / 1000 : .016;
    if (!(rawDt > 0 && rawDt < 5)) rawDt = .016;
    var dt = Math.min(.033, rawDt); last = ts;
    if (!S.paused) cityTime += dt;
    if (S.demo && S.demoEnding){
      S.demoRestartT -= dt;
      if (S.demoRestartT <= 0){
        newGame(true);
      }
    }
    if (S.running && !S.paused && !S.over){
      update(dt);
    } else if (!S.over && !S.paused){ _hGridValid = false; _zGridValid = false; updateTraffic(dt); updateHumans(dt); resolveCharVehicleOverlaps(); }
    syncAllMeshes(ts / 1000, dt);
    if (renderer.shadowMap && renderer.shadowMap.enabled && (_shTick++ % 6) === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    if ((_mmTick++ % 6) === 0 || !minimapCtx) updateMinimap();
  }catch(err){
    var b = document.getElementById('errBox');
    if (b && b.style.display !== 'block'){ b.style.display = 'block'; b.textContent = '3D view hit a snag: ' + err.message; }
  }
}

/* ---------------- UI buttons ---------------- */
var startPressed = false;
document.getElementById('btnStart').addEventListener('click', function(){
  if (startPressed) return;
  startPressed = true;
  document.getElementById('startOverlay').classList.add('hidden');
  /* Cleanly exit attract/demo mode and start a fresh real game with all counters reset */
  newGame(false);
  S.running = true;
  syncAmbientBed();
  playUiClickSound();
});
/* ---------------- Guide ---------------- */
var guideOpenedDuringPlay = false, guideWasPaused = false;
function openGuide(){
  var startHidden = document.getElementById('startOverlay').classList.contains('hidden');
  var inPlay = !!(S && S.running && !S.demo && !S.over && startHidden);
  guideOpenedDuringPlay = inPlay;
  if (inPlay){
    guideWasPaused = !!S.paused;
    if (!S.paused){
      S.paused = true;
      document.getElementById('btnPause').textContent = '▶ Resume';
    }
  }
  document.getElementById('guideOverlay').classList.remove('hidden');
  playUiClickSound();
}
function closeGuide(){
  document.getElementById('guideOverlay').classList.add('hidden');
  if (guideOpenedDuringPlay && S && !guideWasPaused && !S.over){
    S.paused = false;
    document.getElementById('btnPause').textContent = '⏸ Pause';
  }
  guideOpenedDuringPlay = false;
}
document.getElementById('btnGuide').addEventListener('click', openGuide);
document.getElementById('btnGuideHud').addEventListener('click', openGuide);
document.getElementById('btnGuideClose').addEventListener('click', closeGuide);
document.getElementById('btnGuideDone').addEventListener('click', closeGuide);
document.getElementById('guideOverlay').addEventListener('click', function(e){
  if (e.target === this) closeGuide();
});
window.addEventListener('keydown', function(e){
  if (e.key === 'Escape' && !document.getElementById('guideOverlay').classList.contains('hidden')) closeGuide();
});
document.getElementById('btnRestart').addEventListener('click', function(){
  document.getElementById('overOverlay').classList.add('hidden');
  startPressed = true;
  newGame(false); S.running = true; /* restart after game over: exactly one fresh world */
  syncAmbientBed();
});
document.getElementById('btnPause').addEventListener('click', function(){
  if (!S || S.over || S.demo) return;
  S.paused = !S.paused;
  this.textContent = S.paused ? '▶ Resume' : '⏸ Pause';
});
document.getElementById('btnSound').addEventListener('click', function(){
  soundOn = !soundOn; this.textContent = soundOn ? '🔊' : '🔇';
  syncAmbientBed();
});
document.getElementById('btnView').addEventListener('click', function(){
  if (S && S.demo) return;
  setViewMode(viewMode === 'fp' ? 'third' : 'fp');
  playUiClickSound();
});
/* ---------------- Boot ---------------- */
initThree();
newGame(true); // live attract/demo mode behind the start card
requestAnimationFrame(frame);
    // [JOHNNY FIVE] Extraction epilogue (new): read-only diagnostics so the
    // adapter/tests can prove the real City booted with locked values on
    // the engine-owned renderer/scene/camera, plus narrow test hooks used
    // only by Chromium automation to set up scenarios (teleport/grant/hp).
    // The hooks change no gameplay values; the mechanics under test still
    // run through the verbatim button handlers (doInfect/tryMutate/
    // doGrenade/gameOver/btnRestart).
    return {
      diagnostics: function () {
        var kinds = {}, zombieClasses = {};
        if (S) S.humans.forEach(function (h) { kinds[h.kind] = (kinds[h.kind] || 0) + 1; });
        if (S) S.zombies.forEach(function (z) { zombieClasses[z.cls] = (zombieClasses[z.cls] || 0) + 1; });
        return {
          totalHumans: totalHumans(), zone3Composition:{unarmed:90,mp:25,soldiers:25,sergeants:10,total:150}, world:{w:WORLD.w,h:WORLD.h},
          onFoot: S ? S.humans.length : 0,
          kinds: kinds,
          skins: S ? S.humans.reduce(function(m,h){m[h.skin||'none']=(m[h.skin||'none']||0)+1;return m;},{}) : {},
          vehicleSkins: S ? S.traffic.concat(S.vehicles||[]).reduce(function(m,c){var k=c.skin||(c.mesh&&c.mesh.userData.skin)||'none';m[k]=(m[k]||0)+1;return m;},{}) : {},
          skeletonParts: S && S.humans[0] && S.humans[0].mesh ? Object.keys(S.humans[0].mesh.userData.parts||{}) : [],
          drivers: S ? S.traffic.filter(function (c) { return !c.driverGone; }).length : 0,
          traffic: S ? S.traffic.length : 0,
          trafficKinds: S ? S.traffic.concat(S.vehicles || []).reduce(function (m, c) { m[c.kind] = (m[c.kind] || 0) + 1; return m; }, {}) : {},
          vehicleKinds: S ? (S.vehicles || []).reduce(function (m, c) { m[c.kind] = (m[c.kind] || 0) + 1; return m; }, {}) : {},
          trafficPositions: S ? S.traffic.map(function (c) {
            return { kind: c.kind, dir: c.dir, roadIdx: c.roadIdx,
              pos: Math.round(c.pos), x: Math.round(c.x), y: Math.round(c.y),
              driverGone: !!c.driverGone, state: c.state };
          }) : [],
          minTrafficCenterGap: S && S.traffic.length > 1 ? Math.round(Math.min.apply(null,
            S.traffic.flatMap(function (a, i) {
              return S.traffic.slice(i + 1).map(function (b) { return dist(a, b); });
            }))) : null,
          infected: S ? S.infected : null,
          threat: S ? S.threat : null,
          demo: S ? !!S.demo : null,
          running: S ? !!S.running : null,
          over: S ? !!S.over : null,
          paused: S ? !!S.paused : null,
          outbreakStarted: S ? !!S.outbreakStarted : null,
          biomass: S ? S.biomass : null,
          bioEarned: S ? S.bioEarned : null,
          zombies: S ? S.zombies.length : 0,
          zombieClasses: zombieClasses,
          playerHp: S ? S.player.hp : null,
          playerCharacter: S && S.player.mesh ? (S.player.mesh.userData.character || ((S.player.mesh.userData.veinMat && S.player.mesh.userData.backNeckVeinMat) ? 'zone2-exact-v1.7' : null)) : null,
          playerHasBeacon: S ? !!S.player.beacon : null,
          playerMeshParts: S && S.player.mesh ? (function () {
            var n = 0; S.player.mesh.traverse(function () { n++; }); return n;
          })() : null,
          playerRadius: S ? S.player.r : null,
          policeWarnT: S ? (S.policeWarnT || 0) : null,
          dmgDirT: S ? (S.dmgDirT || 0) : null,
          ringMissT: S ? (S.player.ringMissT || 0) : null,
          boundaryBuilt: !!_cityBoundaryBuilt,
          mutateHighlights: S ? S.zombies.filter(function (z) { return !!z.mutateHighlightRing; }).length : 0,
          trafficBlockedMax: S ? S.traffic.reduce(function (m, c) { return Math.max(m, c.blockedT || 0); }, 0) : 0,
          grenades: S ? S.grenades.length : 0,
          gasClouds: S ? S.gasClouds.length : 0,
          shots: S ? S.shots.length : 0,
          humanShots: S ? S.humanShots : 0,
          humanHits: S ? S.humanHits : 0,
          sceneChildren: scene && scene.children ? scene.children.length : null,
          costs: { infector: COSTS.infector, runner: COSTS.runner, brutal: COSTS.brutal, mutator: COSTS.mutator },
          biomassCap: BIO_MAX,
          infectRange: INFECT_RANGE,
          hasRenderer: !!renderer, hasScene: !!scene, hasCamera: !!camera,
          _renderer: renderer, _scene: scene, _camera: camera
        };
      },
      testHooks: {
        teleportPlayerToNearest: function (kind) {
          if (!S) return null;
          var pool = kind === 'zombie' ? S.zombies
            : S.humans.filter(function (h) { return !kind || kind === 'human' || h.kind === kind; });
          var best = null, bd = 1e18;
          if (kind === 'police') {
            // Deterministic test-only police probe. Choose a clear firing
            // position around an officer, rather than requiring LOS from the
            // player's unrelated starting position (which buildings may block).
            var removedZombies = S.zombies.length;
            S.zombies.forEach(function (z) { removeMesh(z); });
            S.zombies.length = 0;
            var bestPos = null;
            pool.forEach(function (h) {
              for (var radius of [100, 130, 160]) {
                for (var step = 0; step < 16; step++) {
                  var angle = step * Math.PI / 8;
                  var px = h.x + Math.cos(angle) * radius;
                  var py = h.y + Math.sin(angle) * radius;
                  if (px < 32 || py < 32 || px > WORLD.w - 32 || py > WORLD.h - 32) continue;
                  if (!hasBuildingLOS(h.x, h.y, px, py)) continue;
                  var d = Math.hypot(S.player.x - px, S.player.y - py);
                  if (d < bd) { best = h; bestPos = { x: px, y: py }; bd = d; }
                }
              }
            });
            if (!best || !bestPos) return { kind: 'police', lineOfSight: false, found: false, removedZombies: removedZombies };
            S.player.x = bestPos.x; S.player.y = bestPos.y;
            S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
            // Patrol officers may carry a parked-position leash. Clear it for
            // this deterministic test so the officer can engage the player.
            best.holdX = undefined; best.holdY = undefined;
            best.shotCd = 0; best.burstLeft = 0;
            return { kind: 'police', distance: Math.round(dist(S.player, best)),
              lineOfSight: hasBuildingLOS(best.x, best.y, S.player.x, S.player.y),
              found: true, removedZombies: removedZombies };
          }
          pool.forEach(function (e) {
            var d = dist(S.player, e);
            if (d < bd) { bd = d; best = e; }
          });
          if (!best) return null;
          S.player.x = best.x + 30; S.player.y = best.y;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind || best.cls, distanceBefore: Math.round(bd) };
        },
        grantBiomass: function (n) {
          if (!S) return null;
          S.biomass = Math.min(BIO_MAX, S.biomass + n);
          refreshMutationButtons(); updateHUD();
          return S.biomass;
        },
        setPlayerDir: function (dir) {
          if (!S) return null;
          S.player.dir = dir;
          return S.player.dir;
        },
        teleportPlayerNearTraffic: function () {
          if (!S || !S.traffic.length) return null;
          var best = null, bd = 1e18;
          S.traffic.forEach(function (c) {
            var d = dist(S.player, c);
            if (d < bd) { bd = d; best = c; }
          });
          S.player.x = best.x + 70; S.player.y = best.y + 55;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind, x: Math.round(best.x), y: Math.round(best.y),
            traffic: S.traffic.length };
        },
        teleportPlayerToEmptySpot: function () {
          if (!S) return null;
          var best = null, bestD = -1;
          for (var gx = 240; gx < WORLD.w - 200; gx += 160) {
            for (var gy = 240; gy < WORLD.h - 200; gy += 160) {
              var md = 1e18;
              S.humans.forEach(function (h) {
                var d = Math.hypot(h.x - gx, h.y - gy); if (d < md) md = d;
              });
              S.traffic.forEach(function (c) {
                if (!c.driverGone) {
                  var d = Math.hypot(c.x - gx, c.y - gy); if (d < md) md = d;
                }
              });
              if (md > bestD) { bestD = md; best = { x: gx, y: gy }; }
            }
          }
          S.player.x = best.x; S.player.y = best.y;
          return { x: best.x, y: best.y, nearestHumanOrDriver: Math.round(bestD) };
        },
        teleportPlayerTo: function (x, y) {
          if (!S) return null;
          S.player.x = x; S.player.y = y;
          return { x: S.player.x, y: S.player.y };
        },
        hurtPlayerFrom: function (x, y, dmg) {
          if (!S) return null;
          hurtPlayer(dmg || 3, x, y);
          return { hp: S.player.hp, dmgDirT: S.dmgDirT };
        },
        losProbe: function () {
          var b = buildings.filter(function (bb) { return bb.x > 100 && bb.y > 100 && bb.x + bb.w < WORLD.w - 100 && bb.y + bb.h < WORLD.h - 100; })[0];
          if (!b) return null;
          var cy = b.y + b.h / 2;
          return {
            building: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) },
            throughBuilding: hasBuildingLOS(b.x - 60, cy, b.x + b.w + 60, cy),
            openRoad: hasBuildingLOS(180, 180, 620, 180),
            shotThroughBuilding: (function () {
              var before = S.shots.length, hpBefore = S.player.hp;
              S.player.x = b.x + b.w + 40; S.player.y = cy;
              spawnShot(b.x - 60, cy, 0, 3, 'human', false, 'police');
              return { shotsBefore: before, hpBefore: hpBefore };
            })()
          };
        },
        setPlayerHp: function (hp) {
          if (!S) return null;
          S.player.hp = hp;
          return S.player.hp;
        }
      }
    };
  }
  // ---- End verbatim City runtime ----

  function assertLocked(ctx, diag) {
    var L = ctx.locked;
    if (!L) throw new Error('City zone requires ctx.locked from the engine');
    var checks = [
      ['population', L.population, 150], ['biomassCap', L.biomassCap, diag.biomassCap],
      ['costs.infector', L.costs.infector, diag.costs.infector],
      ['costs.runner', L.costs.runner, diag.costs.runner],
      ['costs.mutator', L.costs.mutator, diag.costs.mutator],
      ['costs.brute/brutal', L.costs.brute, diag.costs.brutal],
      ['infectRange', L.infectRange, diag.infectRange],
      ['totalHumans', L.population, diag.totalHumans]
    ];
    for (var i = 0; i < checks.length; i++) {
      if (checks[i][1] !== checks[i][2])
        throw new Error('City locked-value mismatch ' + checks[i][0] +
          ': engine=' + checks[i][1] + ' city=' + checks[i][2]);
    }
    if (JSON.stringify(L.threat) !== '[10,20,30,40]')
      throw new Error('City locked-value mismatch threat: ' + JSON.stringify(L.threat));
  }

  function createMilitaryZone(deps) {
    deps = deps || {};
    var active = null;

    function teardown(state) {
      if (!state || state.disposed) return;
      state.disposed = true;
      state.pendingFrame = null;
      state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      state.timers.clear();
      state.listeners.forEach(function (l) {
        try { state.win.removeEventListener(l.type, l.fn, l.opts); } catch (_) {}
      });
      state.listeners = [];
      // Engine-owned AudioContext (shell item 49): suspend, never close —
      // it outlives the zone and the shell closes it at shutdown. Closing
      // a context with scheduled City nodes produced InvalidStateError
      // page errors in Chromium; suspend stops the ambient bed cleanly
      // and City resumes it on next start.
      if (state.engineAudioContext && state.engineAudioContext.suspend &&
          state.engineAudioContext.state === 'running') {
        try {
          var sp = state.engineAudioContext.suspend();
          if (sp && sp.catch) sp.catch(function () {});
        } catch (_) {}
      }
      state.audioContexts.forEach(function (ac) {
        try {
          if (ac.close && ac.state !== 'closed') {
            var p = ac.close();
            if (p && p.catch) p.catch(function () {});
          }
        } catch (_) {}
      });
      state.audioContexts = [];
      // Engine-owned scene: dispose + remove only the children City added
      // (baseline children, if any, are left untouched), then restore the
      // scene background/fog snapshot. The engine renderer/canvas are
      // NEVER disposed, force-lost or removed here — they outlive the zone.
      if (state.engineScene) {
        var scene = state.engineScene;
        var baseline = state.baselineChildren || [];
        var cityChildren = (scene.children || []).filter(function (c) {
          return baseline.indexOf(c) === -1;
        });
        cityChildren.forEach(function (child) {
          if (child.traverse) child.traverse(function (obj) {
            if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
            var mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
            mats.forEach(function (m) {
              if (m.map && m.map.dispose) m.map.dispose();
              if (m.dispose) m.dispose();
            });
          });
          else {
            if (child.geometry && child.geometry.dispose) child.geometry.dispose();
            if (child.material && child.material.dispose) child.material.dispose();
          }
          scene.remove(child);
        });
        if (state.snapshot) {
          scene.background = state.snapshot.background;
          scene.fog = state.snapshot.fog;
        }
      }
      if (state.gpuResources) {
        state.gpuResources.forEach(function (res) {
          try { if (res.dispose) res.dispose(); } catch (_) {}
        });
        state.gpuResources.clear();
      }
      if (state.placeholder && state.placeholder.remove) state.placeholder.remove();
      state.placeholder = null; state.facade = null;
      // Restore engine camera + renderer settings City changed in initThree
      // (fov/near/far, pixel ratio, tone mapping, shadow map) to baseline.
      if (state.snapshot && state.engineCamera) {
        var cam = state.engineCamera, cs = state.snapshot.camera;
        cam.fov = cs.fov; cam.aspect = cs.aspect; cam.near = cs.near; cam.far = cs.far;
        if (cs.position && cam.position) {
          cam.position.x = cs.position.x; cam.position.y = cs.position.y; cam.position.z = cs.position.z;
        }
        if (cs.quaternion && cam.quaternion) {
          cam.quaternion.x = cs.quaternion.x; cam.quaternion.y = cs.quaternion.y;
          cam.quaternion.z = cs.quaternion.z; cam.quaternion.w = cs.quaternion.w;
        }
        if (cam.updateProjectionMatrix) cam.updateProjectionMatrix();
      }
      if (state.snapshot && state.engineRenderer) {
        var r = state.engineRenderer, rs = state.snapshot.renderer;
        if (rs.pixelRatio !== null && r.setPixelRatio) r.setPixelRatio(rs.pixelRatio);
        r.toneMapping = rs.toneMapping;
        r.toneMappingExposure = rs.toneMappingExposure;
        r.outputColorSpace = rs.outputColorSpace;
        if (rs.shadowMap && r.shadowMap) {
          r.shadowMap.enabled = rs.shadowMap.enabled;
          r.shadowMap.type = rs.shadowMap.type;
          r.shadowMap.autoUpdate = rs.shadowMap.autoUpdate;
          r.shadowMap.needsUpdate = true;
        }
      }
      if (state.shadow) state.shadow.innerHTML = '';
      if (state.host) { state.host.innerHTML = ''; if (state.host.remove) state.host.remove(); }
      if (active === state) active = null;
    }

    var definition = {
      id: 'military',
      // [ORIN a804ce1] City uses the engine-owned renderer/scene/camera;
      // it renders through them inside its own frame (drivesRender) and
      // hides the shell diagnostic UI while active (hidesShellUi).
      ownsRenderer: false,
      drivesRender: true,
      hidesShellUi: true,
      // Presentation only — no locked keys (engine rejects overrides).
      config: { presentation: 'military', district: 'zone-3' },
      build: function (ctx) {
        if (active && !active.disposed) throw new Error('City zone already active');
        var doc = deps.document || ctx.document || (root && root.document);
        var win = deps.window || ctx.window || root;
        var THREE = deps.THREE || ctx.THREE || (root && root.THREE);
        if (!doc || !win || !THREE || typeof doc.createElement !== 'function')
          throw new Error('City zone requires a browser document/window/THREE; refusing to fake a load');
        var engineRenderer = deps.renderer || ctx.renderer || null;
        var engineScene = deps.scene || ctx.scene || null;
        var engineCamera = deps.camera || ctx.camera || null;
        if (!engineRenderer || !engineScene || !engineCamera)
          throw new Error('City zone requires engine-owned renderer/scene/camera via ctx; ' +
            'refusing to create a second WebGL context');

        var mount = deps.mount || ctx.mount || null;
        var host;
        if (mount) {
          host = doc.createElement('div');
          host.className = 'military-zone-host';
          mount.appendChild(host);
        } else {
          host = doc.createElement('div');
          host.className = 'military-zone-host';
          doc.body.appendChild(host);
        }
        // The engine canvas shows through the shadow host: City CSS paints
        // :host opaque (it used to own the canvas), so force transparency.
        if (host.style) host.style.background = 'transparent';
        var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
        shadow.innerHTML = '<style>' + MILITARY_CSS + '</style>' + MILITARY_HTML;

        var state = {
          disposed: false, host: host, shadow: shadow, win: win, runtime: null,
          listeners: [], timers: new Set(), audioContexts: [],
          engineRenderer: engineRenderer, engineScene: engineScene,
          engineCamera: engineCamera, facade: null, placeholder: null,
          rendererCreations: 0, sceneCreations: 0, cameraCreations: 0,
          baselineChildren: (engineScene.children || []).slice(),
          gpuResources: new Set(),
          engineAudioContext: deps.audioContext ||
            (ctx.audio && ctx.audio.context ? ctx.audio.context() : null),
          snapshot: {
            background: engineScene.background,
            fog: engineScene.fog || null,
            camera: {
              fov: engineCamera.fov, aspect: engineCamera.aspect,
              near: engineCamera.near, far: engineCamera.far,
              position: engineCamera.position ? {
                x: engineCamera.position.x, y: engineCamera.position.y,
                z: engineCamera.position.z } : null,
              quaternion: engineCamera.quaternion ? {
                x: engineCamera.quaternion.x, y: engineCamera.quaternion.y,
                z: engineCamera.quaternion.z, w: engineCamera.quaternion.w } : null
            },
            renderer: {
              pixelRatio: engineRenderer.getPixelRatio ? engineRenderer.getPixelRatio() : null,
              toneMapping: engineRenderer.toneMapping,
              toneMappingExposure: engineRenderer.toneMappingExposure,
              outputColorSpace: engineRenderer.outputColorSpace,
              shadowMap: engineRenderer.shadowMap ? {
                enabled: engineRenderer.shadowMap.enabled,
                type: engineRenderer.shadowMap.type,
                autoUpdate: engineRenderer.shadowMap.autoUpdate } : null
            }
          },
          pendingFrame: null, ts: 0, frames: 0
        };
        active = state;
        // Register rollback BEFORE starting the runtime so a partial-build
        // failure still removes listeners/DOM/GPU resources.
        ctx.registerCleanup(function () { teardown(state); });
        ctx.registerResource(function () { teardown(state); }, 'city runtime');

        var localWindowProps = {};
        var winProxy = new Proxy(win, {
          get: function (target, prop) {
            if (prop === 'addEventListener') return function (type, fn, opts) {
              state.listeners.push({ type: type, fn: fn, opts: opts });
              return target.addEventListener(type, fn, opts);
            };
            if (prop === 'removeEventListener') return function (type, fn, opts) {
              state.listeners = state.listeners.filter(function (l) {
                return !(l.type === type && l.fn === fn);
              });
              return target.removeEventListener(type, fn, opts);
            };
            if (prop === 'AudioContext' || prop === 'webkitAudioContext') {
              var RealAC = target[prop];
              if (!RealAC) return RealAC;
              return function () {
                if (state.engineAudioContext) return state.engineAudioContext;
                var ac = new RealAC();
                state.audioContexts.push(ac);
                return ac;
              };
            }
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return localWindowProps[prop];
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          },
          set: function (target, prop, value) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0) {
              localWindowProps[prop] = value; return true;
            }
            return Reflect.set(target, prop, value, target);
          },
          has: function (target, prop) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return prop in localWindowProps;
            return prop in target;
          }
        });
        var docProxy = new Proxy(doc, {
          get: function (target, prop) {
            if (prop === 'getElementById') return function (id) {
              if (shadow.getElementById) return shadow.getElementById(id);
              return shadow.querySelector ? shadow.querySelector('#' + id) : null;
            };
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          }
        });
        // [ORIN a804ce1] Single-context injection: City's verbatim
        // constructor calls receive the engine-owned objects. The renderer
        // facade delegates everything to the engine renderer except
        // domElement, which is a hidden placeholder — City appends it to
        // its #gl holder, and the real engine canvas must never be moved
        // into (or removed from) the shadow DOM.
        var THREEProxy = Object.create(THREE);
        // Track every City-created geometry/material/texture so teardown
        // disposes GPU resources even for meshes already removed from the
        // scene during gameplay (parts pool, cleared waves, husks).
        Object.keys(THREE).forEach(function (key) {
          if (!/(Geometry|Material|Texture)$/.test(key)) return;
          var Real = THREE[key];
          if (typeof Real !== 'function') return;
          THREEProxy[key] = function () {
            var inst = new (Function.prototype.bind.apply(
              Real, [null].concat([].slice.call(arguments))))();
            state.gpuResources.add(inst);
            return inst;
          };
        });
        THREEProxy.WebGLRenderer = function () {
          state.rendererCreations++;
          if (!state.facade) {
            state.placeholder = doc.createElement('div');
            state.placeholder.className = 'city-engine-canvas-placeholder';
            if (state.placeholder.style) state.placeholder.style.display = 'none';
            state.facade = new Proxy(engineRenderer, {
              get: function (target, prop) {
                if (prop === 'domElement') return state.placeholder;
                var v = Reflect.get(target, prop, target);
                return typeof v === 'function' ? v.bind(target) : v;
              },
              set: function (target, prop, value) {
                return Reflect.set(target, prop, value, target);
              }
            });
          }
          return state.facade;
        };
        THREEProxy.Scene = function () {
          state.sceneCreations++;
          return engineScene;
        };
        THREEProxy.PerspectiveCamera = function (fov, aspect, near, far) {
          state.cameraCreations++;
          if (fov !== undefined) engineCamera.fov = fov;
          if (aspect !== undefined) engineCamera.aspect = aspect;
          if (near !== undefined) engineCamera.near = near;
          if (far !== undefined) engineCamera.far = far;
          if (engineCamera.updateProjectionMatrix) engineCamera.updateProjectionMatrix();
          return engineCamera;
        };

        var env = {
          window: winProxy, document: docProxy, THREE: THREEProxy,
          requestAnimationFrame: function (cb) { state.pendingFrame = cb; return 1; },
          cancelAnimationFrame: function () { state.pendingFrame = null; },
          setTimeout: function (fn, ms) {
            var t = setTimeout(function () { state.timers.delete(t); if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          setInterval: function (fn, ms) {
            var t = setInterval(function () { if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          clearTimeout: function (t) { state.timers.delete(t); clearTimeout(t); },
          clearInterval: function (t) { state.timers.delete(t); clearInterval(t); },
          performance: (win && win.performance) || (typeof performance !== 'undefined' ? performance : { now: function () { return Date.now(); } })
        };

        try {
          state.runtime = (deps.runtime || cityRuntime)(env);
          var diag = state.runtime.diagnostics();
          assertLocked(ctx, diag);
          if (!diag.hasRenderer || !diag.hasScene || !diag.hasCamera)
            throw new Error('City runtime booted without renderer/scene/camera');
          if (diag._renderer !== state.facade || diag._scene !== engineScene ||
              diag._camera !== engineCamera)
            throw new Error('City runtime is not on the engine-owned renderer/scene/camera');
        } catch (e) {
          teardown(state);
          throw e;
        }
        ctx.militaryDiagnostics = function () { return definition.diagnostics(); };
      },
      update: function (dt) {
        if (!active || active.disposed) return;
        active.ts += Math.max(0, dt || 0.016) * 1000;
        var cb = active.pendingFrame;
        active.pendingFrame = null;
        if (cb) { active.frames++; cb(active.ts); }
      },
      cleanup: function () { if (active) teardown(active); },
      testHooks: function () {
        return active && active.runtime ? active.runtime.testHooks : null;
      },
      diagnostics: function () {
        if (!active || !active.runtime) return null;
        var d = active.runtime.diagnostics();
        d.rendererIsEngineFacade = d._renderer === active.facade;
        d.sceneIsEngine = d._scene === active.engineScene;
        d.cameraIsEngine = d._camera === active.engineCamera;
        delete d._renderer; delete d._scene; delete d._camera;
        d.frames = active.frames;
        d.listeners = active.listeners.length;
        d.timers = active.timers.size;
        d.audioContexts = active.audioContexts.length;
        d.usesEngineAudio = !!active.engineAudioContext;
        // Exactly one real renderer/context serves City: the engine's.
        d.renderers = 1;
        d.rendererCreations = active.rendererCreations;
        d.sceneCreations = active.sceneCreations;
        d.cameraCreations = active.cameraCreations;
        d.baselineSceneChildren = active.baselineChildren.length;
        d.gpuTracked = active.gpuResources ? active.gpuResources.size : 0;
        var info = active.engineRenderer && active.engineRenderer.info;
        if (info) {
          d.rendererGeometries = info.memory ? info.memory.geometries : null;
          d.rendererTextures = info.memory ? info.memory.textures : null;
          d.rendererDrawCalls = info.render ? info.render.calls : null;
          d.rendererTriangles = info.render ? info.render.triangles : null;
        }
        return d;
      }
    };
    return definition;
  }

  if (typeof module !== 'undefined' && module.exports)
    module.exports = { createMilitaryZone: createMilitaryZone };
  if (root) {
    root.MilitaryZoneFactory = createMilitaryZone;
    if (root.THREE) root.MilitaryZone = createMilitaryZone({ THREE: root.THREE, window: root, document: root.document });
  }
})(typeof window !== 'undefined' ? window : null);
