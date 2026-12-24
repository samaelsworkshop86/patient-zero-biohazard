// [JOHNNY FIVE] Zone 3 map — mechanically compiled from Studio ZIP
// sha256 266615c7f68da658a4a9f52f54b7e4be12cd4f1ec785b89d686c2152ab13d450
// (layoutData/routesData/worldBuilders/textures/types only;
// npcRig skeleton + population skins excluded, crew/scale-ref stubbed empty).
// BASE_SCALE 0.92, footprint 216.66x154.56m. [ORIN 2026-12-24] Export-side deterministic scale fit now normalizes parked/route jeep, SUV, and cargo-truck meshes to the existing 1.66x1.50x2.96m collision envelope; fuel tank, rotorcraft, and helipad corrections are also applied here. Mirror these scale/layout corrections into the Studio source before the next export so they are not lost.
(() => {
  var __create = Object.create;
  var __getProtoOf = Object.getPrototypeOf;
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toESMCache_node;
  var __toESMCache_esm;
  var __toESM = (mod, isNodeMode, target) => {
    var canCache = mod != null && typeof mod === "object";
    if (canCache) {
      var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
      var cached = cache.get(mod);
      if (cached)
        return cached;
    }
    target = mod != null ? __create(__getProtoOf(mod)) : {};
    const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
    if (mod && typeof mod === "object" || typeof mod === "function") {
      for (let key of __getOwnPropNames(mod))
        if (!__hasOwnProp.call(to, key))
          __defProp(to, key, {
            get: __accessProp.bind(mod, key),
            enumerable: true
          });
    }
    if (canCache)
      cache.set(mod, to);
    return to;
  };
  var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
  var __returnValue = (v) => v;
  function __exportSetter(name, newValue) {
    this[name] = __returnValue.bind(null, newValue);
  }
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, {
        get: all[name],
        enumerable: true,
        configurable: true,
        set: __exportSetter.bind(all, name)
      });
  };

  // shim:three
  var require_three = __commonJS(function(exports, module) {
    module.exports = window.THREE;
  });

  // shim:bgu
  var require_bgu = __commonJS(function(exports, module) {
    function mergeGeometries(geometries, useGroups) {
      if (!geometries || !geometries.length)
        return null;
      var isIndexed = geometries[0].index !== null;
      var attributesUsed = new Set(Object.keys(geometries[0].attributes));
      var merged = new window.THREE.BufferGeometry;
      var indexOffset = 0, mergedIndex = [], mergedAttributes = {};
      for (var i = 0;i < geometries.length; i++) {
        var g = geometries[i];
        if (isIndexed !== (g.index !== null))
          return null;
        for (var name in g.attributes)
          if (!attributesUsed.has(name))
            return null;
        for (var n2 of attributesUsed)
          if (!(n2 in g.attributes))
            return null;
        if (isIndexed) {
          for (var j = 0;j < g.index.count; j++)
            mergedIndex.push(g.index.getX(j) + indexOffset);
          indexOffset += g.attributes.position.count;
        }
        for (var n3 in g.attributes) {
          (mergedAttributes[n3] = mergedAttributes[n3] || []).push(g.attributes[n3]);
        }
      }
      if (isIndexed)
        merged.setIndex(mergedIndex);
      for (var name4 in mergedAttributes) {
        var attrs = mergedAttributes[name4], itemSize = attrs[0].itemSize, total = 0;
        attrs.forEach((a) => total += a.count);
        var arr = new attrs[0].array.constructor(total * itemSize), off = 0;
        attrs.forEach((a) => {
          arr.set(a.array, off);
          off += a.array.length;
        });
        merged.setAttribute(name4, new window.THREE.BufferAttribute(arr, itemSize, attrs[0].normalized));
      }
      return merged;
    }
    module.exports = { mergeGeometries };
  });

  // shim:npc
  var require_npc = __commonJS(function(exports, module) {
    function empty() {
      return new window.THREE.Group;
    }
    module.exports = { buildApprovedCamoCrewMesh: empty, buildScaleRefOfficerMesh: empty };
  });

  // studio-src/src/game/layoutData.ts
  var exports_layoutData = {};
  __export(exports_layoutData, {
    BARRACKS_CABINS: () => BARRACKS_CABINS,
    BASE_ASPECT: () => BASE_ASPECT,
    BASE_CENTER_X_M: () => BASE_CENTER_X_M,
    BASE_CENTER_Z_M: () => BASE_CENTER_Z_M,
    BASE_DEPTH_M: () => BASE_DEPTH_M,
    BASE_MAX_X_M: () => BASE_MAX_X_M,
    BASE_MAX_Z_M: () => BASE_MAX_Z_M,
    BASE_MIN_X_M: () => BASE_MIN_X_M,
    BASE_MIN_Z_M: () => BASE_MIN_Z_M,
    BASE_SCALE: () => BASE_SCALE,
    BASE_WIDTH_M: () => BASE_WIDTH_M,
    FIELD_TENTS: () => FIELD_TENTS,
    PERIMETER_POINTS: () => PERIMETER_POINTS,
    PLAYER_SPAWN: () => PLAYER_SPAWN,
    POPULATION_TARGET: () => POPULATION_TARGET,
    PORT_AXIS_MAP: () => PORT_AXIS_MAP,
    PORT_PLAYER_SPAWN: () => PORT_PLAYER_SPAWN,
    PORT_SOUTH_GATE_POS: () => PORT_SOUTH_GATE_POS,
    PORT_TARGET_ASPECT: () => PORT_TARGET_ASPECT,
    PORT_UNITS_PER_METER_X: () => PORT_UNITS_PER_METER_X,
    PORT_UNITS_PER_METER_Z: () => PORT_UNITS_PER_METER_Z,
    PORT_WORLD_DEPTH: () => PORT_WORLD_DEPTH,
    PORT_WORLD_WIDTH: () => PORT_WORLD_WIDTH,
    SCALE_REF_FIGURES: () => SCALE_REF_FIGURES,
    WATCH_TOWERS: () => WATCH_TOWERS,
    ZONES: () => ZONES,
    detectZoneAt: () => detectZoneAt,
    isBlockedByColliders: () => isBlockedByColliders,
    isInsideWalkableArea: () => isInsideWalkableArea,
    isPointInsideBase: () => isPointInsideBase,
    metersDeltaToPort: () => metersDeltaToPort,
    metersToPort: () => metersToPort,
    resolvePlayerCollisions: () => resolvePlayerCollisions,
    s: () => s
  });

  // studio-src/src/game/routesData.ts
  var exports_routesData = {};
  __export(exports_routesData, {
    BASE_ROUTES: () => BASE_ROUTES,
    ROUTE_GROUPS: () => ROUTE_GROUPS,
    VEHICLE_ROUTES: () => VEHICLE_ROUTES,
    buildStaticPosts: () => buildStaticPosts
  });

  // studio-src/src/game/worldBuilders.ts
  var THREE = __toESM(require_three());
  var import_BufferGeometryUtils = __toESM(require_bgu());

  // studio-src/src/game/layoutData.ts
  var BASE_SCALE = 0.92;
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
    [s(108), s(-86)],
    [s(119), s(-56)],
    [s(119), s(44)],
    [s(101), s(63)],
    [s(62), s(76)],
    [s(14), s(78)],
    [s(-14), s(78)],
    [s(-96), s(82)],
    [s(-116.5), s(42)],
    [s(-115), s(-14)],
    [s(-107), s(-86)]
  ];
  var PORT_WORLD_WIDTH = 5600;
  var PORT_WORLD_DEPTH = 4000;
  var PORT_TARGET_ASPECT = PORT_WORLD_WIDTH / PORT_WORLD_DEPTH;
  var BASE_MIN_X_M = s(-116.5);
  var BASE_MAX_X_M = s(119);
  var BASE_MIN_Z_M = s(-86);
  var BASE_MAX_Z_M = s(82);
  var BASE_WIDTH_M = BASE_MAX_X_M - BASE_MIN_X_M;
  var BASE_DEPTH_M = BASE_MAX_Z_M - BASE_MIN_Z_M;
  var BASE_ASPECT = BASE_WIDTH_M / BASE_DEPTH_M;
  var BASE_CENTER_X_M = (BASE_MIN_X_M + BASE_MAX_X_M) * 0.5;
  var BASE_CENTER_Z_M = (BASE_MIN_Z_M + BASE_MAX_Z_M) * 0.5;
  var PORT_UNITS_PER_METER_X = PORT_WORLD_WIDTH / BASE_WIDTH_M;
  var PORT_UNITS_PER_METER_Z = PORT_WORLD_DEPTH / BASE_DEPTH_M;
  var PORT_AXIS_MAP = {
    north: "-Z",
    south: "+Z",
    east: "+X",
    west: "-X",
    centeredOriginMeters: [BASE_CENTER_X_M, BASE_CENTER_Z_M]
  };
  function metersToPort(xM, zM) {
    return {
      portX: Math.round((xM - BASE_CENTER_X_M) * PORT_UNITS_PER_METER_X * 100) / 100,
      portZ: Math.round((zM - BASE_CENTER_Z_M) * PORT_UNITS_PER_METER_Z * 100) / 100,
      mapX: Math.round((xM - BASE_MIN_X_M) * PORT_UNITS_PER_METER_X * 100) / 100,
      mapZ: Math.round((zM - BASE_MIN_Z_M) * PORT_UNITS_PER_METER_Z * 100) / 100
    };
  }
  function metersDeltaToPort(dxM, dzM) {
    return {
      dxPort: Math.round(dxM * PORT_UNITS_PER_METER_X * 100) / 100,
      dzPort: Math.round(dzM * PORT_UNITS_PER_METER_Z * 100) / 100
    };
  }
  var PORT_PLAYER_SPAWN = metersToPort(PLAYER_SPAWN[0], PLAYER_SPAWN[2]);
  var PORT_SOUTH_GATE_POS = metersToPort(0, s(76));
  var ZONES = [
    {
      id: "south-gate",
      label: "South Gate & MP Checkpoint",
      shortLabel: "SOUTH GATE · MP",
      minX: s(-18),
      maxX: s(18),
      minZ: s(50),
      maxZ: s(82),
      labelWorldPos: [0, 5.2, s(51.5)],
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
      labelWorldPos: [s(-1.5), 1, s(23.5)],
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
      labelWorldPos: [0, 8.5, s(-56)],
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
      labelWorldPos: [s(-34), 5.5, s(23)],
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
      labelWorldPos: [s(-60), 5, s(55)],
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
      labelWorldPos: [s(-74), 5, s(12)],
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
      labelWorldPos: [s(-68), 4, s(-62)],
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
      labelWorldPos: [s(-68), 4, s(-35)],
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
      labelWorldPos: [s(-28), 11, s(-56)],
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
      labelWorldPos: [s(62), 4.5, s(-56)],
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
      labelWorldPos: [s(62), 4.5, s(-31)],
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
      labelWorldPos: [s(63), 4.5, s(16)],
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
      labelWorldPos: [s(48), 4.5, s(56)],
      priority: 8
    },
    {
      id: "base-road",
      label: "Base Perimeter & Roads",
      shortLabel: "BASE ROADS",
      minX: s(-116.5),
      maxX: s(119),
      minZ: s(-86),
      maxZ: s(82),
      labelWorldPos: [0, 5, s(40)],
      priority: 1
    }
  ];
  function detectZoneAt(x, z) {
    let best = ZONES[ZONES.length - 1];
    for (const zone of ZONES) {
      if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ && zone.priority >= best.priority) {
        best = zone;
      }
    }
    return best;
  }
  var BARRACKS_CABINS = [
    { num: "01", x: s(-85), z: s(-11.5), rotY: -0.18 },
    { num: "02", x: s(-87), z: s(-2.5), rotY: -0.18 },
    { num: "03", x: s(-89), z: s(6.5), rotY: -0.18 },
    { num: "04", x: s(-60), z: s(-10.5), rotY: -0.18 },
    { num: "05", x: s(-62), z: s(0), rotY: -0.18 }
  ];
  var FIELD_TENTS = [
    { x: s(-60), z: s(20.1), rotY: -0.22 },
    { x: s(-85), z: s(20.2), rotY: -0.22 },
    { x: s(-92), z: s(26), rotY: -0.28 },
    { x: s(-82.5), z: s(26.2), rotY: -0.28 },
    { x: s(-65.5), z: s(26), rotY: -0.28 },
    { x: s(-56.5), z: s(26.2), rotY: -0.28 },
    { x: s(-92), z: s(32.1), rotY: -0.28 },
    { x: s(-82.5), z: s(32.3), rotY: -0.28 },
    { x: s(-65.5), z: s(31.7), rotY: -0.28 },
    { x: s(-56.5), z: s(31.9), rotY: -0.28 }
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
  var SCALE_REF_FIGURES = [
    { id: "south-gate", x: -2.8, z: s(58), yaw: 0.25 },
    { id: "parade-ground", x: s(-2), z: s(11.5), yaw: Math.PI },
    { id: "hq", x: 2.2, z: s(-43.2), yaw: 0 },
    { id: "motorpool", x: s(53), z: s(12), yaw: -1.4 },
    { id: "barracks", x: s(-76.5), z: s(-6), yaw: 1.4 },
    { id: "helipad", x: s(50), z: s(-56), yaw: 1.57 }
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
  function isInsideWalkableArea(x, z) {
    if (isPointInsideBase(x, z))
      return true;
    return Math.abs(x) <= 3.1 && z >= s(74) && z <= s(94);
  }
  function isBlockedByColliders(x, z, radius, colliders) {
    for (let i = 0;i < colliders.length; i++) {
      const c = colliders[i];
      const dx = x - c.cx;
      const dz = z - c.cz;
      const cos = Math.cos(c.rotY);
      const sin = Math.sin(c.rotY);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      const clampedX = Math.max(-c.halfW, Math.min(c.halfW, lx));
      const clampedZ = Math.max(-c.halfD, Math.min(c.halfD, lz));
      const distX = lx - clampedX;
      const distZ = lz - clampedZ;
      if (distX * distX + distZ * distZ < radius * radius) {
        return true;
      }
    }
    return false;
  }
  function resolvePlayerCollisions(pos, radius, colliders) {
    for (let pass = 0;pass < 2; pass++) {
      for (let i = 0;i < colliders.length; i++) {
        const c = colliders[i];
        const dx = pos.x - c.cx;
        const dz = pos.z - c.cz;
        const cos = Math.cos(c.rotY);
        const sin = Math.sin(c.rotY);
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        const clampedX = Math.max(-c.halfW, Math.min(c.halfW, lx));
        const clampedZ = Math.max(-c.halfD, Math.min(c.halfD, lz));
        const diffX = lx - clampedX;
        const diffZ = lz - clampedZ;
        const distSq = diffX * diffX + diffZ * diffZ;
        if (distSq < radius * radius) {
          let pushLX = 0;
          let pushLZ = 0;
          if (distSq > 0.000001) {
            const dist = Math.sqrt(distSq);
            const overlap = radius - dist;
            pushLX = diffX / dist * overlap;
            pushLZ = diffZ / dist * overlap;
          } else {
            const penX = c.halfW - Math.abs(lx);
            const penZ = c.halfD - Math.abs(lz);
            if (penX < penZ) {
              pushLX = (lx >= 0 ? 1 : -1) * (penX + radius);
            } else {
              pushLZ = (lz >= 0 ? 1 : -1) * (penZ + radius);
            }
          }
          pos.x += pushLX * cos + pushLZ * sin;
          pos.z += -pushLX * sin + pushLZ * cos;
        }
      }
    }
  }

  // studio-src/src/game/worldBuilders.ts
  var import_npcRig = __toESM(require_npc());

  // studio-src/src/game/routesData.ts
  var BASE_ROUTES = [
    {
      id: "squad-alpha",
      name: "Squad Alpha · Parade ↔ Barracks ↔ Obstacle",
      category: "squad",
      colorHex: 8702998,
      loop: true,
      waypoints: [
        { x: s(-6), z: s(4), dwellSeconds: 4, dwellPose: "at_ease", faceYaw: 0 },
        { x: s(0), z: s(4), dwellSeconds: 0.2 },
        { x: s(0), z: s(-24), dwellSeconds: 0.4 },
        { x: s(-22), z: s(-23.5), dwellSeconds: 0.4 },
        { x: s(-43), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-72), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-75.5), z: s(14.5), dwellSeconds: 3.5, dwellPose: "at_ease" },
        { x: s(-72), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-61), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-61), z: s(-35), dwellSeconds: 4, dwellPose: "at_ease" },
        { x: s(-61), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-43), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-47), z: s(1), dwellSeconds: 0.4 },
        { x: s(-20.6), z: s(1), dwellSeconds: 0.4 },
        { x: s(-20.6), z: s(17), dwellSeconds: 0.3 },
        { x: s(-20.6), z: s(1), dwellSeconds: 0.2 }
      ]
    },
    {
      id: "squad-bravo",
      name: "Squad Bravo · South Gate ↔ Parade ↔ Barracks",
      category: "squad",
      colorHex: 6660877,
      loop: true,
      waypoints: [
        { x: s(5.6), z: s(51.8), dwellSeconds: 4.5, dwellPose: "at_ease", faceYaw: 2.55 },
        { x: 0, z: s(44), dwellSeconds: 0.4 },
        { x: 0, z: s(20), dwellSeconds: 0.4 },
        { x: 0, z: s(4), dwellSeconds: 3.5, dwellPose: "at_ease", faceYaw: Math.PI },
        { x: s(20), z: s(4), dwellSeconds: 0.4 },
        { x: s(26), z: s(4), dwellSeconds: 0.3 },
        { x: s(26), z: s(-21), dwellSeconds: 0.4 },
        { x: s(0), z: s(-24), dwellSeconds: 0.4 },
        { x: s(-22), z: s(-23.5), dwellSeconds: 0.4 },
        { x: s(-43), z: s(-20), dwellSeconds: 0.4 },
        { x: s(-46.5), z: s(14), dwellSeconds: 0.4 },
        { x: s(-75.5), z: s(14.5), dwellSeconds: 3.5, dwellPose: "at_ease" },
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
        { x: s(-96), z: s(60) },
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
        { x: s(84), z: s(52) },
        { x: s(72), z: s(65) },
        { x: s(48), z: s(70) },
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
        { x: s(-46.5), z: s(14) },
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
        { x: s(-46.5), z: s(14) },
        { x: s(-75.5), z: s(14.5), dwellSeconds: 2.5, dwellPose: "idle" },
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
  var VEHICLE_ROUTES = [
    {
      id: "veh-mp-perimeter-ring",
      vehicleKind: "mp-suv",
      speedMps: 9.2,
      waypoints: [
        [0, s(66)],
        [s(-16), s(70)],
        [s(-40), s(74)],
        [s(-82), s(76.5)],
        [s(-96), s(60)],
        [s(-100), s(40)],
        [s(-101), s(12)],
        [s(-101), s(-20)],
        [s(-101), s(-45.5)],
        [s(-101), s(-76.8)],
        [s(-22), s(-76.8)],
        [s(26), s(-76.8)],
        [s(62), s(-76.8)],
        [s(97), s(-76.8)],
        [s(97), s(-18)],
        [s(97), s(36.5)],
        [s(97), s(40)],
        [s(84), s(52)],
        [s(72), s(65)],
        [s(48), s(70)],
        [s(26), s(68)]
      ]
    },
    {
      id: "veh-inner-grid-jeep",
      vehicleKind: "jeep",
      speedMps: 8.4,
      waypoints: [
        [s(26), s(46)],
        [s(26), s(4)],
        [s(26), s(-21)],
        [s(0), s(-24)],
        [s(-22), s(-23.5)],
        [s(-43), s(-20)],
        [s(-43), s(-12)],
        [s(-47), s(5)],
        [s(-46), s(22)],
        [s(-44), s(38)],
        [s(-20), s(42)],
        [0, s(44)]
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
  function buildStaticPosts() {
    const posts = [];
    posts.push({ role: "sergeant", x: s(5.4), z: s(55.5), yaw: -0.45, pose: "salute", nearestRouteId: "mp-perimeter-loop" });
    posts.push({ role: "sergeant", x: s(-3.5), z: s(2), yaw: -Math.PI / 2, pose: "salute", nearestRouteId: "squad-alpha" });
    posts.push({ role: "sergeant", x: s(0), z: s(-40), yaw: 0, pose: "at_ease", nearestRouteId: "logistics-supply-loop" });
    posts.push({ role: "sergeant", x: s(-74), z: s(8), yaw: Math.PI / 2, pose: "at_ease", nearestRouteId: "squad-bravo" });
    const staticSoldiers = [
      [s(-14), s(0), Math.PI / 2, "at_ease", "squad-alpha"],
      [s(-11), s(0), Math.PI / 2, "at_ease", "squad-alpha"],
      [s(-14), s(3.2), Math.PI / 2, "at_ease", "squad-alpha"],
      [s(-11), s(3.2), Math.PI / 2, "at_ease", "squad-alpha"],
      [s(-12.5), s(6.4), Math.PI / 2, "at_ease", "squad-alpha"],
      [s(44), s(-56), -1.2, "at_ease", "mp-east-watch"],
      [s(44), s(-50), -1.2, "at_ease", "mp-east-watch"]
    ];
    for (const [x, z, yaw, pose, rid] of staticSoldiers) {
      posts.push({ role: "soldier", x, z, yaw, pose, nearestRouteId: rid });
    }
    const staticMps = [
      [s(-4.8), s(71), Math.PI, "salute", "mp-perimeter-loop"],
      [s(4.8), s(71), Math.PI, "salute", "mp-perimeter-loop"],
      [s(-5.6), s(56.5), 0.55, "at_ease", "mp-perimeter-loop"],
      [s(5.4), s(59.2), -0.55, "salute", "mp-perimeter-loop"],
      [s(-9.5), s(52), 0.4, "at_ease", "mp-perimeter-loop"],
      [s(-5.8), s(-30), 0, "salute", "mp-perimeter-loop"],
      [s(5.8), s(-30), 0, "salute", "mp-perimeter-loop"],
      [s(-99), s(50), 0.4, "at_ease", "mp-perimeter-loop"],
      [s(-94), s(16), 1.4, "at_ease", "mp-perimeter-loop"],
      [s(-94), s(-32), 1.55, "at_ease", "range-rotation"],
      [s(-96), s(-81.5), 2.3, "at_ease", "range-rotation"],
      [s(94), s(-81.5), -2.3, "at_ease", "mp-east-watch"],
      [s(104), s(-38), -1.4, "at_ease", "mp-east-watch"],
      [s(104), s(12), -1.55, "at_ease", "mp-east-watch"],
      [s(87), s(56), -0.8, "at_ease", "mp-east-watch"]
    ];
    for (const [x, z, yaw, pose, rid] of staticMps) {
      posts.push({ role: "mp", x, z, yaw, pose, nearestRouteId: rid });
    }
    const staticUnarmed = [
      [s(-5.8), s(53.2), 0.45, "idle", "base-support-walk"],
      [s(7.5), s(53.2), -0.55, "idle", "base-support-walk"],
      [s(-12), s(65), 1.2, "idle", "base-support-walk"],
      [s(12.5), s(64), -1.1, "idle", "base-support-walk"],
      [s(-22.5), s(10.5), 0.6, "idle", "base-support-walk"],
      [s(-22.5), s(21), -0.4, "idle", "base-support-walk"],
      [s(-35), s(23), 1.1, "idle", "base-support-walk"],
      [s(-29), s(26), 0.2, "idle", "base-support-walk"],
      [s(-49), s(57), 0.2, "idle", "logistics-supply-loop"],
      [s(-54), s(62), -0.5, "idle", "logistics-supply-loop"],
      [s(-46), s(59), -1.2, "idle", "logistics-supply-loop"],
      [s(-62), s(62), 0.8, "idle", "logistics-supply-loop"],
      [s(-76), s(-4), 0.3, "idle", "squad-alpha"],
      [s(-78), s(10), -0.4, "idle", "squad-bravo"],
      [s(-74), s(24), 0.5, "idle", "base-support-walk"],
      [s(-78), s(32), 1, "idle", "base-support-walk"],
      [s(-74), s(33.5), -0.6, "idle", "base-support-walk"],
      [s(-87), s(30), 0.4, "idle", "base-support-walk"],
      [s(54), s(-25), 0.1, "idle", "logistics-supply-loop"],
      [s(70), s(-25), -0.2, "idle", "logistics-supply-loop"],
      [s(62), s(38), Math.PI, "idle", "motorpool-aisle-walk"],
      [s(56), s(18), 1.4, "idle", "motorpool-aisle-walk"],
      [s(-12), s(-10), 0.2, "idle", "squad-alpha"],
      [s(10), s(-10), -0.3, "idle", "squad-bravo"]
    ];
    for (const [x, z, yaw, pose, rid] of staticUnarmed) {
      posts.push({ role: "unarmed", x, z, yaw, pose, nearestRouteId: rid });
    }
    return posts;
  }

  // studio-src/src/game/worldBuilders.ts
  function buildMilitaryBaseWorld(textures, isSoftwareGl) {
    const root = new THREE.Group;
    const routeDebugGroup = new THREE.Group;
    routeDebugGroup.visible = false;
    root.add(routeDebugGroup);
    const colliderDebugGroup = new THREE.Group;
    colliderDebugGroup.visible = false;
    root.add(colliderDebugGroup);
    const colliders = [];
    const beacons = [];
    const overviewHideObjects = [];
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
    const localToWorld = (px, pz, rotY, lx, lz) => {
      const cos = Math.cos(rotY);
      const sin = Math.sin(rotY);
      return [px + lx * cos + lz * sin, pz - lx * sin + lz * cos];
    };
    const matConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 9999240, roughness: 0.88, metalness: 0.04, flatShading: true }));
    const matDarkConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 6053990, roughness: 0.9, metalness: 0.06, flatShading: true }));
    const matAsphalt = trackMat(new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.92, metalness: 0.04, flatShading: true }));
    const matCurb = trackMat(new THREE.MeshStandardMaterial({ color: 10262672, roughness: 0.84, metalness: 0.04, flatShading: true }));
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
    const matHqWindow = trackMat(new THREE.MeshStandardMaterial({
      color: 1979725,
      emissive: 1057334,
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.38,
      flatShading: true
    }));
    const matSkylight = trackMat(new THREE.MeshStandardMaterial({
      color: 2969195,
      roughness: 0.24,
      metalness: 0.42,
      flatShading: true
    }));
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
    const matCamo = trackMat(new THREE.MeshStandardMaterial({ map: textures.soldierCamo, roughness: 0.82, metalness: 0.04, flatShading: true }));
    const matSkin = trackMat(new THREE.MeshStandardMaterial({ color: 14990744, roughness: 0.82, metalness: 0.02, flatShading: true }));
    const matFaceBlack = trackMat(new THREE.MeshStandardMaterial({ color: 1118742, roughness: 0.85, flatShading: true }));
    const matGunmetal = trackMat(new THREE.MeshStandardMaterial({ color: 2237996, roughness: 0.45, metalness: 0.55, flatShading: true }));
    const matSuvBlack = trackMat(new THREE.MeshStandardMaterial({ color: 1580066, roughness: 0.48, metalness: 0.22, flatShading: true }));
    const matBlue = trackMat(new THREE.MeshStandardMaterial({
      color: 2450411,
      emissive: 1920728,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.15,
      flatShading: true
    }));
    const matAmber = trackMat(new THREE.MeshStandardMaterial({ color: 16096779, roughness: 0.4, metalness: 0.12, flatShading: true }));
    const matMpSuvDoor = trackMat(new THREE.MeshStandardMaterial({ map: textures.mpSuvDoor, roughness: 0.5, metalness: 0.08, flatShading: true }));
    const matMpSignShared = trackMat(new THREE.MeshStandardMaterial({ map: textures.mpSign, roughness: 0.55, flatShading: true }));
    // [ORIN 2026-12-24] Fit exported static vehicles to the same measured
    // 1.66 W x 1.50 H x 2.96 L metre envelope used by their collision bays.
    // The Studio export omitted the intended scale on parked/route models.
    const fitMilitaryVehicle = (vehicle) => {
      vehicle.scale.set(1, 1, 1);
      vehicle.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(vehicle);
      const size = bounds.getSize(new THREE.Vector3());
      if (!(size.x > 0 && size.y > 0 && size.z > 0)) throw new Error('Zone 3 vehicle has invalid bounds: ' + (vehicle.name || 'unnamed'));
      vehicle.scale.set(1.66 / size.x, 1.50 / size.y, 2.96 / size.z);
      vehicle.updateMatrixWorld(true);
      vehicle.userData = vehicle.userData || {};
      vehicle.userData.zone3ScaleTargetM = { width: 1.66, height: 1.50, length: 2.96 };
      return vehicle;
    };
    const createApprovedJeep = () => fitMilitaryVehicle(buildLightUtilityJeep(matOlive, matOliveDark, matTire, matGlassDark, matWhite, matRed, matSteel, matCamo, matSkin, matFaceBlack, matGunmetal, matAmber, trackGeo));
    const createApprovedMpSuv = () => fitMilitaryVehicle(buildMpPatrolSuv(matWhite, matSuvBlack, matTire, matSilver, matGlassDark, matRed, matBlue, matAmber, matMpSuvDoor, matMpSignShared, trackGeo));
    const createApprovedCargoTruck = (...args) => fitMilitaryVehicle(buildLightCargoTruck(...args));
    const matSand = trackMat(new THREE.MeshStandardMaterial({ map: textures.sand, roughness: 0.95, metalness: 0.02, flatShading: true }));
    const matDirtWorn = trackMat(new THREE.MeshStandardMaterial({ color: 7035460, roughness: 0.96, metalness: 0.02, flatShading: true }));
    const matGravel = trackMat(new THREE.MeshStandardMaterial({ map: textures.gravel, roughness: 0.94, metalness: 0.04, flatShading: true }));
    const matExteriorGrass = trackMat(new THREE.MeshStandardMaterial({
      map: textures.grass,
      color: 8033874,
      roughness: 0.94,
      metalness: 0.02,
      flatShading: true
    }));
    const matBush = trackMat(new THREE.MeshStandardMaterial({ color: 2508835, roughness: 0.9, metalness: 0.02, flatShading: true }));
    const matBaseEarth = trackMat(new THREE.MeshStandardMaterial({ color: 6248006, roughness: 0.96, metalness: 0.02, flatShading: true }));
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
    const addSandbagWall = (parent, wx, wz, count, rotY = 0, twoHigh = true, colliderId) => {
      const g = new THREE.Group;
      g.position.set(wx, 0, wz);
      g.rotation.y = rotY;
      for (let i = 0;i < count; i++) {
        const bx = (i - (count - 1) / 2) * 0.88;
        const b1 = makeBox(0.86, 0.36, 0.58, matSandbag, true, true);
        b1.position.set(bx, 0.18, 0);
        g.add(b1);
        if (twoHigh && i < count - 1) {
          const b2 = makeBox(0.82, 0.34, 0.54, matSandbag, false, true);
          b2.position.set(bx + 0.44, 0.52, 0);
          g.add(b2);
        }
      }
      parent.add(g);
      if (colliderId) {
        const [worldX, worldZ] = localToWorld(parent.position.x, parent.position.z, parent.rotation.y, wx, wz);
        addCollider(colliderId, worldX, worldZ, count * 0.88 * 0.5, 0.3, parent.rotation.y + rotY);
      }
    };
    const addPropCluster = (cx, cz, seedIdx) => {
      const g = new THREE.Group;
      g.position.set(cx, 0, cz);
      const c1 = makeBox(1.15, 0.95, 1.15, matCrate, false, true);
      c1.position.set(-0.6, 0.475, 0);
      const c2 = makeBox(0.92, 0.78, 0.92, matWood, false, true);
      c2.position.set(0.62, 0.39, 0.15);
      c2.rotation.y = 0.25;
      g.add(c1, c2);
      if (seedIdx % 2 === 0) {
        const cTop = makeBox(0.76, 0.65, 0.76, matCrate, false, true);
        cTop.position.set(-0.6, 1.275, 0);
        g.add(cTop);
      }
      const dGeo = trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 7));
      const d1 = new THREE.Mesh(dGeo, seedIdx % 3 === 0 ? matRed : matOliveDark);
      d1.position.set(0.15, 0.45, -0.82);
      d1.castShadow = false;
      d1.receiveShadow = true;
      g.add(d1);
      root.add(g);
    };
    const FRINGE_POINTS = [
      [s(-124), s(-101)],
      [s(126), s(-101)],
      [s(137), s(-64)],
      [s(137), s(52)],
      [s(112), s(74)],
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
      [s(-66), s(-51), s(72), s(60), 0, matGravel, 0.011],
      [s(-4), s(-54), s(72), s(54), 0, matGravel, 0.011],
      [s(68), s(-50), s(76), s(60), 0, matGravel, 0.011],
      [s(-78), s(14), s(64), s(62), -0.18, matDirtWorn, 0.013],
      [s(-60), s(54), s(56), s(36), -0.25, matGravel, 0.013],
      [s(0), s(8), s(62), s(64), 0, matGravel, 0.011],
      [s(-18), s(62), s(32), s(28), 0, matDarkConcrete, 0.014],
      [s(18), s(62), s(32), s(28), 0, matDarkConcrete, 0.014],
      [s(70), s(14), s(76), s(66), 0, matGravel, 0.011],
      [s(54), s(54), s(66), s(26), -0.22, matGravel, 0.012]
    ];
    for (const [dx, dz, w, d, rot, padMat, py] of interiorPads) {
      const patch = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, d)), padMat);
      patch.rotation.x = -Math.PI / 2;
      patch.rotation.z = rot;
      patch.position.set(dx, py, dz);
      patch.receiveShadow = true;
      root.add(patch);
    }
    const yardPatches = [
      [s(-80), s(-62), 9.8, 6.3, 0.2, false],
      [s(-48), s(-52), 8.4, 5.6, -0.3, true],
      [s(-20), s(-65), 7.7, 4.9, 0.15, false],
      [s(18), s(-65), 7, 4.9, -0.2, true],
      [s(42), s(-64), 9.1, 5.6, 0.25, false],
      [s(86), s(-44), 8.4, 6.3, -0.18, true],
      [s(76), s(-10), 7.7, 4.9, 0.12, true],
      [s(72), s(28), 9.1, 5.6, -0.22, false],
      [s(-76), s(52), 8.4, 5.6, 0.25, false],
      [s(-46), s(62), 7, 4.2, -0.15, true],
      [s(22), s(16), 6.3, 4.9, 0.1, false],
      [s(-26), s(-4), 7, 4.9, -0.2, true]
    ];
    const matPuddle = trackMat(new THREE.MeshStandardMaterial({ color: 4538424, roughness: 0.42, metalness: 0.08, flatShading: true }));
    for (const [px, pz, pw, pd, prot, isDamp] of yardPatches) {
      const pMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(pw, pd)), isDamp ? matPuddle : matDirtWorn);
      pMesh.rotation.x = -Math.PI / 2;
      pMesh.rotation.z = prot;
      pMesh.position.set(px, 0.022, pz);
      pMesh.receiveShadow = true;
      root.add(pMesh);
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
        const shoulder = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width + 2, len + 0.9)), matGravel);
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
      if (curbLen > 1) {
        const curbL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.2, curbLen)), matCurb);
        curbL.rotation.x = -Math.PI / 2;
        curbL.position.set(-width / 2 - 0.1, 0.004, curbOffsetZ);
        curbL.receiveShadow = true;
        g.add(curbL);
        const curbR = curbL.clone();
        curbR.position.x = width / 2 + 0.1;
        g.add(curbR);
      }
      if (dashed && curbLen > 3.6) {
        const dashCount = Math.floor(curbLen / 3);
        const dashGeo = trackGeo(new THREE.PlaneGeometry(0.08, 0.95));
        const startZ = curbOffsetZ - curbLen / 2 + 1.5;
        for (let i = 0;i < dashCount; i++) {
          const dash = new THREE.Mesh(dashGeo, matYellow);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(0, 0.016, startZ + i * 3);
          g.add(dash);
        }
      }
      root.add(g);
    };
    const addJunctionDisc = (cx, cz, radius, y = 0.033) => {
      const disc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(radius, 8)), matAsphalt);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(cx, y, cz);
      disc.receiveShadow = true;
      root.add(disc);
    };
    const addCrosswalk = (cx, cz, rotY, width) => {
      const cw = new THREE.Group;
      cw.position.set(cx, 0.054, cz);
      cw.rotation.y = rotY;
      for (let sOff = -width / 2 + 0.34;sOff <= width / 2 - 0.34; sOff += 0.56) {
        const bar = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.2, 0.85)), matWhite);
        bar.rotation.x = -Math.PI / 2;
        bar.position.x = sOff;
        cw.add(bar);
      }
      root.add(cw);
    };
    const addStopLine = (cx, cz, rotY, width) => {
      const bar = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, 0.16)), matWhite);
      bar.rotation.x = -Math.PI / 2;
      bar.rotation.z = rotY;
      bar.position.set(cx, 0.056, cz);
      root.add(bar);
    };
    const addRoadArrow = (cx, cz, rotY) => {
      const g = new THREE.Group;
      g.position.set(cx, 0.056, cz);
      g.rotation.y = rotY;
      const shaft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.11, 0.42)), matWhite);
      shaft.rotation.x = -Math.PI / 2;
      shaft.position.z = 0.09;
      const head = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.19, 0.28, 3)), matWhite);
      head.rotation.x = -Math.PI / 2;
      head.scale.z = 0.02;
      head.position.z = -0.23;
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
    addRoadSegment(0, s(96), 0, s(44), 4.6, true, 0.03, 0, 2.7);
    addRoadSegment(0, s(44), 0, s(18), 4, false, 0.034, 2.4, 0.3);
    addRoadSegment(0, s(-10), 0, s(-24), 3.8, false, 0.034, 0.3, 2.2);
    addRoadSegment(0, s(-24), 0, s(-40.5), 3.8, false, 0.034, 2.2, 0.3);
    addJunctionDisc(0, s(44), 2.9, 0.035);
    addJunctionDisc(0, s(-24), 2.6, 0.035);
    addCrosswalk(0, s(49.5), 0, 4.2);
    addCrosswalk(0, s(38.5), 0, 3.6);
    addCrosswalk(0, s(-13), 0, 3.4);
    addCrosswalk(0, s(-29), 0, 3.4);
    addStopLine(0, s(66), 0, 4.2);
    addStopLine(0, s(52.5), 0, 4.2);
    addRoadArrow(s(-1.25), s(82), 0);
    addRoadArrow(s(1.25), s(82), Math.PI);
    addRoadArrow(s(-1.25), s(57.5), 0);
    addRoadArrow(s(1.25), s(57.5), Math.PI);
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
    addPolylineRoad(westCurvePts, 4, true, 0.032);
    addCrosswalk(s(-12), s(43), 1.45, 3.6);
    addCrosswalk(s(-14), s(-24), Math.PI / 2, 3.6);
    addCrosswalk(s(-46.5), s(10), 0.1, 3.6);
    addRoadSegment(s(-22), s(-23.5), s(-22), s(-45.5), 3.2, true, 0.033, 2.2, 1.6);
    addRoadSegment(s(-22), s(-45.5), s(-22), s(-76.8), 3.2, true, 0.033, 1.6, 1.9);
    addJunctionDisc(s(-22), s(-23.5), 2.4, 0.034);
    addJunctionDisc(s(-22), s(-45.5), 2, 0.034);
    addRoadSegment(s(26), s(68), s(26), s(46), 4, true, 0.033, 2, 2.4);
    addRoadSegment(s(26), s(46), s(26), s(-21), 4, true, 0.034, 2.4, 2.4);
    addRoadSegment(s(26), s(-21), s(26), s(-54), 3.8, true, 0.034, 2.4, 2);
    addRoadSegment(s(26), s(-54), s(26), s(-76.8), 3.8, true, 0.034, 2, 2);
    addRoadSegment(0, s(44), s(26), s(46), 3.8, true, 0.033, 2.7, 2.4);
    addJunctionDisc(s(26), s(46), 2.6, 0.035);
    addJunctionDisc(s(26), s(-21), 2.6, 0.035);
    addJunctionDisc(s(26), s(-54), 2.4, 0.035);
    addCrosswalk(s(26), s(-14), 0, 3.6);
    addCrosswalk(s(26), s(39), 0, 3.6);
    addStopLine(s(26), s(-30), 0, 3.6);
    addRoadArrow(s(24.95), s(14), 0);
    addRoadArrow(s(27.05), s(14), Math.PI);
    addRoadSegment(s(26), s(46), s(58.5), s(45.5), 3.8, true, 0.032, 2.4, 1.6);
    addRoadSegment(s(58.5), s(45.5), s(82), s(43), 3.8, true, 0.032, 1.6, 2.1);
    addRoadSegment(s(82), s(43), s(97), s(40), 3.6, true, 0.032, 2.1, 2);
    addRoadSegment(s(26), s(-21), s(40), s(-19), 3.8, true, 0.032, 2.4, 1.4);
    addRoadSegment(s(40), s(-19), s(97), s(-18), 3.8, true, 0.032, 1.4, 2);
    addJunctionDisc(s(82), s(43), 2.3, 0.034);
    addJunctionDisc(s(40), s(-19), 2.3, 0.034);
    addJunctionDisc(s(58.5), s(45.5), 2.3, 0.034);
    addRoadSegment(s(-101), s(-76.8), s(-22), s(-76.8), 3.6, true, 0.031, 1.9, 1.6);
    addRoadSegment(s(-22), s(-76.8), s(26), s(-76.8), 3.6, true, 0.031, 1.6, 2.2);
    addRoadSegment(s(26), s(-76.8), s(62), s(-76.8), 3.6, true, 0.031, 2.2, 1.6);
    addRoadSegment(s(62), s(-76.8), s(97), s(-76.8), 3.6, true, 0.031, 1.6, 1.9);
    addJunctionDisc(s(-22), s(-76.8), 2.1, 0.034);
    addJunctionDisc(s(26), s(-76.8), 2.6, 0.035);
    addJunctionDisc(s(62), s(-76.8), 2.1, 0.034);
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
    addPolylineRoad(westPerimeterPts, 3.6, true, 0.031);
    addJunctionDisc(s(-101), s(-76.8), 2.1, 0.034);
    addJunctionDisc(s(-101), s(-45.5), 2.1, 0.034);
    addJunctionDisc(s(-101), s(-20), 2.1, 0.034);
    addJunctionDisc(s(-101), s(12), 2.1, 0.034);
    addJunctionDisc(s(-100), s(40), 2.3, 0.034);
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
    addPolylineRoad(eastPerimeterPts, 3.8, true, 0.031);
    addJunctionDisc(s(97), s(-76.8), 2.1, 0.034);
    addJunctionDisc(s(97), s(-18), 2.4, 0.034);
    addJunctionDisc(s(97), s(40), 2.3, 0.034);
    addJunctionDisc(s(26), s(68), 2.6, 0.034);
    addJunctionDisc(0, s(66), 2.9, 0.035);
    addCrosswalk(s(-12), s(68.2), 1.35, 3.2);
    addCrosswalk(s(12), s(66.8), 1.5, 3.2);
    addRoadSegment(s(-72), s(-20), s(-75.5), s(14.5), 3.2, true, 0.032, 1.8, 1.8);
    addRoadSegment(s(-75.5), s(14.5), s(-74), s(39), 3.2, true, 0.032, 1.8, 1.9);
    addJunctionDisc(s(-75.5), s(14.5), 2, 0.034);
    addRoadSegment(s(-61), s(-20), s(-61), s(-45.5), 3, false, 0.033, 1.8, 1.8, true);
    addJunctionDisc(s(-61), s(-20), 2, 0.034);
    addJunctionDisc(s(-61), s(-45.5), 2, 0.034);
    addRoadSegment(s(-101), s(-45.5), s(-61), s(-45.5), 3, false, 0.032, 2, 1.6, true);
    addRoadSegment(s(-61), s(-45.5), s(-22), s(-45.5), 3, false, 0.032, 1.6, 1.8, true);
    addCrosswalk(s(-61), s(-24), 0, 2.8);
    addStopLine(s(-61), s(-40.5), 0, 2.8);
    addRoadSegment(s(-101), s(-20), s(-72), s(-20), 3.4, true, 0.032, 2, 1.8);
    addRoadSegment(s(-72), s(-20), s(-61), s(-20), 3.4, true, 0.032, 1.8, 1.8);
    addRoadSegment(s(-61), s(-20), s(-43), s(-20), 3.4, true, 0.032, 1.8, 2.4);
    addJunctionDisc(s(-72), s(-20), 2, 0.034);
    addJunctionDisc(s(-43), s(-20), 2.4, 0.034);
    addRoadSegment(s(-101), s(12), s(-75.5), s(14.5), 3, true, 0.032, 2, 1.8);
    addRoadSegment(s(-75.5), s(14.5), s(-46.5), s(14), 3, true, 0.032, 1.8, 2.4);
    addRoadSegment(s(-47), s(1), s(-20.5), s(1), 3.2, false, 0.033, 2.4, 0.3);
    addRoadSegment(s(-46.5), s(17), s(-37.5), s(17), 3, false, 0.033, 2.3, 0.2);
    addRoadSegment(s(-20.6), s(17), s(-20.6), s(1), 3, false, 0.033, 0.3, 1.8);
    addJunctionDisc(s(-20.6), s(1), 1.9, 0.034);
    addCrosswalk(s(-23), s(1), Math.PI / 2, 2.8);
    addRoadSegment(s(17), s(4), s(26), s(4), 3.2, false, 0.033, 0.3, 2.4);
    addCrosswalk(s(20), s(4), Math.PI / 2, 3);
    addRoadSegment(s(-100), s(40), s(-74), s(39), 3.4, true, 0.032, 2, 1.9);
    addRoadSegment(s(-74), s(39), s(-44), s(38), 3.4, true, 0.032, 1.9, 2.4);
    addJunctionDisc(s(-74), s(39), 2.1, 0.034);
    addJunctionDisc(s(-44), s(38), 2.4, 0.034);
    addRoadSegment(s(-45), s(38), s(-48), s(48.5), 3, false, 0.033, 2.3, 0.2, true);
    addStopLine(s(-46.5), s(44), -0.25, 2.8);
    addRoadSegment(s(18), s(-54), s(26), s(-54), 3.4, true, 0.033, 0.2, 2.4);
    addRoadSegment(s(26), s(-54), s(39.5), s(-54), 3.4, true, 0.033, 2.4, 0.2);
    addRoadSegment(s(62), s(-76.8), s(62), s(-69.5), 3.2, false, 0.033, 1.9, 0.2);
    addCrosswalk(s(36.5), s(-54), Math.PI / 2, 3);
    addRoadSegment(s(40), s(-19), s(40), s(45.5), 3, false, 0.033, 2.4, 2.4);
    addRoadSegment(s(40), s(1.5), s(58.5), s(1.5), 2.8, false, 0.033, 1.5, 1.5);
    addRoadSegment(s(58.5), s(1.5), s(58.5), s(45.5), 3, false, 0.033, 1.5, 2.4);
    addRoadSegment(s(58.5), s(36.5), s(97), s(36.5), 3, false, 0.033, 1.5, 2);
    addJunctionDisc(s(40), s(1.5), 1.6, 0.034);
    addJunctionDisc(s(58.5), s(1.5), 1.6, 0.034);
    addJunctionDisc(s(58.5), s(36.5), 1.6, 0.034);
    addJunctionDisc(s(97), s(36.5), 2, 0.034);
    addRoadArrow(s(40), s(12), 0);
    addRoadArrow(s(58.5), s(20), Math.PI);
    {
      const pgGroup = new THREE.Group;
      pgGroup.position.set(s(-2), 0.042, s(4));
      const pgW = s(36);
      const pgD = s(26);
      const padMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.paradeGround, roughness: 0.86, metalness: 0.04, flatShading: true }));
      const pad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(pgW, pgD)), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.receiveShadow = true;
      pgGroup.add(pad);
      const borderN = makeBox(pgW + 0.6, 0.035, 0.36, matCurb, false, true);
      borderN.position.set(0, 0.0175, -pgD / 2 - 0.18);
      const borderS = borderN.clone();
      borderS.position.z = pgD / 2 + 0.18;
      const borderW = makeBox(0.36, 0.035, pgD + 0.72, matCurb, false, true);
      borderW.position.set(-pgW / 2 - 0.18, 0.0175, 0);
      const borderE = borderW.clone();
      borderE.position.x = pgW / 2 + 0.18;
      pgGroup.add(borderN, borderS, borderW, borderE);
      const flagMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.greenFlag, roughness: 0.72, side: THREE.DoubleSide, flatShading: true }));
      for (const fx of [s(-9), s(9)]) {
        const plinth = makeBox(0.95, 0.32, 0.95, matConcrete, false, true);
        plinth.position.set(fx, 0.16, pgD / 2 + 1.5);
        const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 8.6, 6)), matSilver);
        pole.position.set(fx, 4.46, pgD / 2 + 1.5);
        pole.castShadow = true;
        const gaffTop = makeBox(2.5, 0.09, 0.09, matSteel, false, false);
        gaffTop.position.set(fx + 1.25, 8.58, pgD / 2 + 1.5);
        const gaffBot = makeBox(2.5, 0.08, 0.08, matSteel, false, false);
        gaffBot.position.set(fx + 1.25, 7.08, pgD / 2 + 1.5);
        const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.4, 1.44)), flagMat);
        flag.position.set(fx + 1.25, 7.83, pgD / 2 + 1.5);
        pgGroup.add(plinth, pole, gaffTop, gaffBot, flag);
      }
      for (const [bx, bz, rot] of [
        [s(-12), -pgD / 2 - 1.5, 0],
        [s(8), -pgD / 2 - 1.5, 0],
        [s(-13), pgD / 2 + 1.5, Math.PI],
        [s(13), pgD / 2 + 1.5, Math.PI],
        [-pgW / 2 - 1.5, 0, Math.PI / 2],
        [pgW / 2 + 1.5, 0, -Math.PI / 2]
      ]) {
        const bench = new THREE.Group;
        bench.position.set(bx, 0, bz);
        bench.rotation.y = rot;
        const seat = makeBox(2.1, 0.12, 0.56, matWood, false, true);
        seat.position.y = 0.46;
        const back = makeBox(2.1, 0.42, 0.1, matWood, false, true);
        back.position.set(0, 0.72, -0.22);
        const legL = makeBox(0.12, 0.46, 0.48, matSteel, false, true);
        legL.position.set(-0.88, 0.23, 0);
        const legR = legL.clone();
        legR.position.x = 0.88;
        bench.add(seat, back, legL, legR);
        pgGroup.add(bench);
      }
      root.add(pgGroup);
    }
    {
      const hq = new THREE.Group;
      hq.position.set(0, 0, s(-54));
      const plaza = makeBox(s(40), 0.06, s(30), matConcrete, false, true);
      plaza.position.y = 0.03;
      hq.add(plaza);
      const floor1 = makeBox(30, 3.8, 16.5, matWallLight);
      floor1.position.set(0, 1.9, 0);
      for (const px of [-14.7, 14.7]) {
        for (const pz of [-7.95, 7.95]) {
          const pilaster = makeBox(1.4, 4, 1.4, matDarkConcrete);
          pilaster.position.set(px, 2, pz);
          hq.add(pilaster);
        }
      }
      const midBand = makeBox(30.8, 0.65, 17.3, matTrimRed);
      midBand.position.set(0, 3.95, 0);
      const floor2 = makeBox(21.5, 3.2, 12.2, matWallLight);
      floor2.position.set(0, 5.85, -0.4);
      const parapet = makeBox(22.4, 0.65, 13, matDarkConcrete);
      parapet.position.set(0, 7.65, -0.4);
      const steps = makeBox(8.6, 0.36, 2.6, matCurb, false, true);
      steps.position.set(0, 0.18, 9.5);
      const portico = makeBox(7.2, 3.5, 1.9, matTrimRed);
      portico.position.set(0, 2.05, 8.65);
      const awning = makeBox(7.8, 0.36, 2.25, matDarkConcrete);
      awning.position.set(0, 3.78, 8.85);
      const doorFrame = makeBox(2.9, 2.75, 0.28, matDarkConcrete, false, false);
      doorFrame.position.set(0, 1.65, 9.58);
      const door = makeBox(2.45, 2.45, 0.32, matHqWindow, false, false);
      door.position.set(0, 1.56, 9.64);
      const doorMullion = makeBox(0.14, 2.45, 0.36, matWhite, false, false);
      doorMullion.position.set(0, 1.56, 9.66);
      const doorHandleL = makeBox(0.08, 0.42, 0.14, matYellow, false, false);
      doorHandleL.position.set(-0.26, 1.42, 9.84);
      const doorHandleR = doorHandleL.clone();
      doorHandleR.position.x = 0.26;
      hq.add(floor1, midBand, floor2, parapet, steps, portico, awning, doorFrame, door, doorMullion, doorHandleL, doorHandleR);
      for (const wx of [-10.6, -6.4, 6.4, 10.6]) {
        const frame = makeBox(2.75, 1.85, 0.34, matDarkConcrete, false, false);
        frame.position.set(wx, 2.15, 8.26);
        const win1 = makeBox(2.3, 1.45, 0.4, matHqWindow, false, false);
        win1.position.set(wx, 2.15, 8.3);
        const sill = makeBox(2.85, 0.16, 0.5, matWhite, false, false);
        sill.position.set(wx, 1.26, 8.32);
        const mul = makeBox(0.1, 1.45, 0.44, matWhite, false, false);
        mul.position.set(wx, 2.15, 8.31);
        const frameBack = frame.clone();
        frameBack.position.z = -8.26;
        const winBack = win1.clone();
        winBack.position.z = -8.3;
        hq.add(frame, win1, sill, mul, frameBack, winBack);
      }
      for (const wz of [-4, 0, 4]) {
        const frameW = makeBox(0.34, 1.8, 2.5, matDarkConcrete, false, false);
        frameW.position.set(-15, 2.15, wz);
        const winW = makeBox(0.4, 1.42, 2.08, matHqWindow, false, false);
        winW.position.set(-15.04, 2.15, wz);
        const frameE = frameW.clone();
        frameE.position.x = 15;
        const winE = winW.clone();
        winE.position.x = 15.04;
        hq.add(frameW, winW, frameE, winE);
      }
      for (const wx of [-6.4, 0, 6.4]) {
        const frame2 = makeBox(3.55, 1.75, 0.34, matDarkConcrete, false, false);
        frame2.position.set(wx, 5.85, 5.7);
        const win2 = makeBox(3.1, 1.38, 0.4, matHqWindow, false, false);
        win2.position.set(wx, 5.85, 5.74);
        const sill2 = makeBox(3.65, 0.14, 0.48, matWhite, false, false);
        sill2.position.set(wx, 5, 5.76);
        const mul2 = makeBox(0.1, 1.38, 0.44, matWhite, false, false);
        mul2.position.set(wx, 5.85, 5.75);
        const frame2Back = frame2.clone();
        frame2Back.position.z = -6.5;
        const win2Back = win2.clone();
        win2Back.position.z = -6.54;
        hq.add(frame2, win2, sill2, mul2, frame2Back, win2Back);
      }
      const hqSignMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.hqSign, roughness: 0.55, flatShading: true }));
      const hqSignBoard = makeBox(7.2, 1.05, 0.22, hqSignMat, false, false);
      hqSignBoard.position.set(0, 4.18, 9.95);
      const hqSignStrutL = makeBox(0.2, 0.55, 0.3, matSteel, false, false);
      hqSignStrutL.position.set(-2.6, 3.95, 9.75);
      const hqSignStrutR = hqSignStrutL.clone();
      hqSignStrutR.position.x = 2.6;
      hq.add(hqSignBoard, hqSignStrutL, hqSignStrutR);
      const hqSkylight = makeBox(9.2, 0.18, 3, matSkylight, false, false);
      hqSkylight.position.set(0, 8.04, 2.6);
      const hqSkylightFrame = makeBox(9.6, 0.12, 3.4, matWhite, false, false);
      hqSkylightFrame.position.set(0, 8, 2.6);
      hq.add(hqSkylightFrame, hqSkylight);
      for (const acx of [-6.8, -3.5]) {
        const hvac = makeBox(2.4, 1.05, 2, matSteel, false, true);
        hvac.position.set(acx, 8.45, -1);
        const fan = makeBox(1.25, 0.26, 1.25, matDarkConcrete, false, false);
        fan.position.set(acx, 9.1, -1);
        hq.add(hvac, fan);
      }
      const dishBase = makeBox(0.85, 1.35, 0.85, matSilver, false, true);
      dishBase.position.set(5.2, 8.6, -1.4);
      const dishBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 0.36, 0.72, 8)), matWhite);
      dishBowl.position.set(5.2, 9.55, -1.4);
      dishBowl.rotation.x = 0.7;
      dishBowl.castShadow = true;
      hq.add(dishBase, dishBowl);
      const hqFlagBase = makeBox(0.75, 0.28, 0.75, matDarkConcrete, false, true);
      hqFlagBase.position.set(8.2, 8.1, 2.2);
      const hqPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.12, 7.6, 6)), matSilver);
      hqPole.position.set(8.2, 11.75, 2.2);
      hqPole.castShadow = true;
      const hqFlagGaffTop = makeBox(3.6, 0.09, 0.09, matSteel, false, false);
      hqFlagGaffTop.position.set(10, 15.4, 2.2);
      const hqFlagGaffBot = makeBox(3.6, 0.08, 0.08, matSteel, false, false);
      hqFlagGaffBot.position.set(10, 13.3, 2.2);
      const hqFlagMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.biohazardFlag, roughness: 0.72, side: THREE.DoubleSide, flatShading: true }));
      const hqFlag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.45, 2.02)), hqFlagMat);
      hqFlag.position.set(10, 14.35, 2.2);
      hq.add(hqFlagBase, hqPole, hqFlagGaffTop, hqFlagGaffBot, hqFlag);
      addSandbagWall(hq, -8.5, 11.2, 5, 0.15, true, "hq-sandbag-L");
      addSandbagWall(hq, 8.5, 11.2, 5, -0.15, true, "hq-sandbag-R");
      const hqCrate = makeBox(1.25, 0.95, 1.15, matCrate, false, true);
      hqCrate.position.set(-12.2, 0.475, 9.2);
      hq.add(hqCrate);
      hq.scale.set(0.75, 0.86, 0.75);
      root.add(hq);
      addCollider("hq-main", 0, s(-54), 15.1 * 0.75, 8.35 * 0.75, 0);
      addCollider("hq-steps", 0, s(-54) + 9.5 * 0.75, 4.25 * 0.75, 1.3 * 0.75, 0);
      for (const bx of [s(-5.2), s(5.2)]) {
        const shed = makeBox(2.2, 2.25, 2, matDarkConcrete);
        shed.position.set(bx, 1.125, s(-31.5));
        const roof = makeBox(2.65, 0.34, 2.45, matTrimRed);
        roof.position.set(bx, 2.4, s(-31.5));
        const win = makeBox(1.5, 0.76, 2.06, matWindowLit, false, false);
        win.position.set(bx, 1.45, s(-31.5));
        root.add(shed, roof, win);
        addCollider(`hq-shed-${bx}`, bx, s(-31.5), 1.12, 1.02, 0);
      }
      for (const jx of [s(-11), s(-8.2), s(8.2), s(11)]) {
        const bar = makeBox(1.65, 0.72, 0.5, Math.abs(jx) > s(9) ? matYellow : matDarkConcrete);
        bar.position.set(jx, 0.36, s(-28.5));
        root.add(bar);
        addCollider(`hq-bar-${jx}`, jx, s(-28.5), 0.83, 0.26, 0);
      }
      const hqJeep = createApprovedJeep();
      hqJeep.position.set(s(12.5), 0.06, s(-40));
      hqJeep.rotation.y = -0.3;
      root.add(hqJeep);
      addCollider("hq-jeep", s(12.5), s(-40), 0.85, 1.55, -0.3);
      const hqSuv = createApprovedMpSuv();
      hqSuv.position.set(s(-12.5), 0.06, s(-40));
      hqSuv.rotation.y = 0.25;
      root.add(hqSuv);
      addCollider("hq-mp-suv", s(-12.5), s(-40), 0.82, 1.55, 0.25);
    }
    {
      const tower = new THREE.Group;
      tower.position.set(s(-28), 0, s(-52));
      const pad = makeBox(9.6, 0.2, 9.6, matDarkConcrete, false, true);
      pad.position.y = 0.1;
      const shed = makeBox(4.2, 2.6, 3.6, matConcrete);
      shed.position.set(-2.9, 1.3, -2.9);
      const shedRoof = makeBox(4.6, 0.32, 4, matSteel);
      shedRoof.position.set(-2.9, 2.74, -2.9);
      tower.add(pad, shed, shedRoof);
      const legGeo = trackGeo(new THREE.BoxGeometry(0.32, 19, 0.32));
      for (const [lx, lz] of [
        [-1.55, -1.55],
        [1.55, -1.55],
        [-1.55, 1.55],
        [1.55, 1.55]
      ]) {
        const leg = new THREE.Mesh(legGeo, matSteel);
        leg.position.set(lx * 0.72, 9.4, lz * 0.72);
        leg.rotation.z = lx > 0 ? 0.06 : -0.06;
        leg.rotation.x = lz > 0 ? -0.06 : 0.06;
        leg.castShadow = true;
        tower.add(leg);
      }
      for (const py of [4.2, 8.6, 13, 17.4]) {
        const ringW = 3.35 - py * 0.095;
        const ring = makeBox(ringW, 0.28, ringW, matTrimRed, false, false);
        ring.position.y = py;
        tower.add(ring);
      }
      const towerCap = makeBox(1.65, 0.34, 1.65, matSteel, false, false);
      towerCap.position.y = 18.8;
      const mast = makeBox(0.24, 4, 0.24, matSilver, false, false);
      mast.position.y = 20.8;
      const beaconMat = trackMat(new THREE.MeshStandardMaterial({ color: 16720418, emissive: 16716049, emissiveIntensity: 1.6, flatShading: true }));
      const beacon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.58, 0.58)), beaconMat);
      beacon.position.y = 22.9;
      beacons.push(beacon);
      tower.add(towerCap, mast, beacon);
      for (const [cx, cz] of [
        [-4.2, 4.2],
        [-0.9, 4.9],
        [3.5, 4.3],
        [4, 1]
      ]) {
        const crate = makeBox(2.3, 1.8, 2.1, matOliveDark, false, true);
        crate.position.set(cx, 0.9, cz);
        tower.add(crate);
        addCollider(`comms-crate-${cx}-${cz}`, s(-28) + cx, s(-52) + cz, 1.15, 1.05, 0);
      }
      root.add(tower);
      addCollider("comms-tower", s(-28), s(-52), 1.35, 1.35, 0);
      addCollider("comms-shed", s(-28) - 2.9, s(-52) - 2.9, 2.1, 1.8, 0);
    }
    {
      const rangeSand = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(53), s(26))), matSand);
      rangeSand.rotation.x = -Math.PI / 2;
      rangeSand.position.set(s(-62), 0.04, s(-60));
      rangeSand.receiveShadow = true;
      root.add(rangeSand);
      const bermBase = makeBox(s(51), 2.6, 5.8, matSand);
      bermBase.position.set(s(-62), 1.3, s(-71));
      const bermTop = makeBox(s(49), 1.5, 3.6, matDirtWorn);
      bermTop.position.set(s(-62), 3.1, s(-71.2));
      root.add(bermBase, bermTop);
      addCollider("range-berm", s(-62), s(-71), s(25.5), 2.9, 0);
      const targetMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.rangeTarget, roughness: 0.74, flatShading: true }));
      for (let i = 0;i < 8; i++) {
        const tx = s(-82 + i * 5.7);
        const stand = new THREE.Group;
        stand.position.set(tx, 0, s(-67.2));
        const post = makeBox(0.28, 2, 0.28, matWood, false, true);
        post.position.y = 1;
        const board = makeBox(2, 2, 0.2, targetMat, false, false);
        board.position.y = 2;
        stand.add(post, board);
        root.add(stand);
        const laneLine = makeBox(0.24, 0.05, s(18), matWhite, false, true);
        laneLine.position.set(tx - s(2.8), 0.055, s(-58.2));
        root.add(laneLine);
        const laneNumMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.rangeLaneSigns[i], roughness: 0.65, flatShading: true }));
        const lanePad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.6, 1.6)), laneNumMat);
        lanePad.rotation.x = -Math.PI / 2;
        lanePad.position.set(tx, 0.065, s(-52.4));
        const lanePlaque = makeBox(1, 0.65, 0.1, laneNumMat, false, false);
        lanePlaque.position.set(tx, 0.45, s(-49.2) + 0.6);
        root.add(lanePad, lanePlaque);
        const bench = makeBox(3.2, 0.82, 1.15, matWood, false, true);
        bench.position.set(tx, 0.41, s(-49.2));
        const bag = makeBox(1.15, 0.42, 0.65, matSandbag, false, true);
        bag.position.set(tx, 1.02, s(-49.32));
        root.add(bench, bag);
        addCollider(`range-bench-${i}`, tx, s(-49.2), 1.6, 0.58, 0);
      }
      {
        const shelterX = s(-62.05);
        const shelterZ = s(-49.2);
        const canopySlab = makeBox(s(45.5), 0.36, 3.6, matSteel);
        canopySlab.position.set(shelterX, 3.2, shelterZ);
        const canopyFascia = makeBox(s(45.8), 0.25, 0.22, matTrimRed, false, false);
        canopyFascia.position.set(shelterX, 3.12, shelterZ + 1.82);
        root.add(canopySlab, canopyFascia);
        for (let c = 0;c <= 8; c++) {
          const cx = s(-84.85 + c * 5.7);
          const cz = shelterZ + 1.3;
          const post = makeBox(0.24, 3.1, 0.24, matSteel, true, true);
          post.position.set(cx, 1.55, cz);
          root.add(post);
          addCollider(`range-shelter-col-${c}`, cx, cz, 0.14, 0.14, 0);
        }
        const rShedX = s(-86.8);
        const rShedZ = s(-55.5);
        const rShed = makeBox(3.4, 2.9, 4, matBrick);
        rShed.position.set(rShedX, 1.45, rShedZ);
        const rShedRoof = makeBox(4, 0.38, 4.6, matTrimRed);
        rShedRoof.position.set(rShedX, 3.05, rShedZ);
        const rShedDoor = makeBox(0.24, 2.12, 1, matWood, false, false);
        rShedDoor.position.set(rShedX + 1.72, 1.06, rShedZ + 0.85);
        const rShedWinE = makeBox(0.26, 0.95, 1.45, matWindowLit, false, false);
        rShedWinE.position.set(rShedX + 1.72, 1.82, rShedZ - 0.85);
        const rShedWinN = makeBox(1.55, 0.95, 0.26, matWindowLit, false, false);
        rShedWinN.position.set(rShedX, 1.82, rShedZ - 2.02);
        root.add(rShed, rShedRoof, rShedDoor, rShedWinE, rShedWinN);
        addCollider("range-safety-shed", rShedX, rShedZ, 1.72, 2.02, 0);
      }
      const obsPad = makeBox(s(25), 0.1, s(23), matDarkConcrete, false, true);
      obsPad.position.set(s(-74), 0.05, s(-34));
      root.add(obsPad);
      for (let r = 0;r < 3; r++) {
        const rx = s(-82 + r * 7.2);
        const rz = s(-35);
        const rig = new THREE.Group;
        rig.position.set(rx, 0, rz);
        for (const px of [-1.95, 1.95]) {
          for (const pz of [-4.2, 4.2]) {
            const post = makeBox(0.26, 3, 0.26, matSteel, true, true);
            post.position.set(px, 1.5, pz);
            rig.add(post);
          }
          const rail = makeBox(0.22, 0.22, 8.7, matYellow, false, false);
          rail.position.set(px, 2.9, 0);
          rig.add(rail);
        }
        for (let b = -3.6;b <= 3.6; b += 0.96) {
          const rung = makeBox(3.9, 0.14, 0.14, matSteel, false, false);
          rung.position.set(0, 2.9, b);
          rig.add(rung);
        }
        root.add(rig);
        addCollider(`obs-rig-${r}`, rx, rz, 2.08, 4.35, 0);
      }
      for (let h = 0;h < 3; h++) {
        const hx = s(-82 + h * 7.2);
        const hurdle = makeBox(3.4, 0.92, 0.32, h % 2 === 0 ? matRed : matWhite, false, true);
        hurdle.position.set(hx, 0.46, s(-26.5));
        root.add(hurdle);
        addCollider(`obs-hurdle-${h}`, hx, s(-26.5), 1.7, 0.16, 0);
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
        const wallL = makeBox(3.6, 2.4, 0.3, matWood, true, true);
        wallL.position.set(0, 1.08, -0.72);
        wallL.rotation.x = 0.45;
        const wallR = makeBox(3.6, 2.4, 0.3, matWood, true, true);
        wallR.position.set(0, 1.08, 0.72);
        wallR.rotation.x = -0.45;
        aframe.add(wallL, wallR);
        root.add(aframe);
        addCollider(`obs-aframe-${ax}`, ax, az, 1.8, 1.25, 0);
      }
      const beam = makeBox(6.8, 0.28, 0.55, matWood, false, true);
      beam.position.set(s(-50), 0.62, s(-34));
      const beamLegL = makeBox(0.34, 0.62, 0.55, matSteel, false, true);
      beamLegL.position.set(s(-50) - 2.85, 0.31, s(-34));
      const beamLegR = beamLegL.clone();
      beamLegR.position.x = s(-50) + 2.85;
      root.add(beam, beamLegL, beamLegR);
      const tireGeo = trackGeo(new THREE.CylinderGeometry(0.52, 0.52, 0.3, 8));
      for (let t = 0;t < 8; t++) {
        const tire = new THREE.Mesh(tireGeo, matTire);
        tire.position.set(s(-42) - t % 2 * 1.15, 0.15, s(-25) - Math.floor(t / 2) * 1.15);
        tire.castShadow = false;
        tire.receiveShadow = true;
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
        const meshPanel = makeBox(0.16, 2.2, len, matFenceMesh, false, false);
        meshPanel.position.y = 1.1;
        const rail = makeBox(0.22, 0.18, len, matSteel, true, false);
        rail.position.y = 2.2;
        f.add(meshPanel, rail);
        root.add(f);
        addCollider(`train-fence-${x1}-${z1}`, (x1 + x2) / 2, (z1 + z2) / 2, 0.16, len / 2, ang);
      };
      addInnerFence(s(-89), s(-73), s(-89), s(-50));
      addInnerFence(s(-89), s(-41), s(-89), s(-23.2));
      addInnerFence(s(-89), s(-23.2), s(-70), s(-23.2));
      addInnerFence(s(-56), s(-23.2), s(-36), s(-23.2));
      addInnerFence(s(-36), s(-23.2), s(-36), s(-41));
      addInnerFence(s(-36), s(-52), s(-36), s(-73));
    }
    for (const b of BARRACKS_CABINS) {
      const g = new THREE.Group;
      g.position.set(b.x, 0, b.z);
      g.rotation.y = b.rotY;
      const base = makeBox(11.6, 0.14, 7.2, matConcrete, false, true);
      base.position.y = 0.07;
      const body = makeBox(10.8, 3.1, 6.2, matBrick);
      body.position.y = 1.69;
      const roofMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barracksRoofs[b.num], roughness: 0.7, metalness: 0.15, flatShading: true }));
      const roofL = makeBox(11.6, 0.34, 3.7, roofMat);
      roofL.position.set(0, 3.72, -1.62);
      roofL.rotation.x = -0.35;
      const roofR = makeBox(11.6, 0.34, 3.7, matSteel);
      roofR.position.set(0, 3.72, 1.62);
      roofR.rotation.x = 0.35;
      const ridgeBeam = makeBox(11.6, 0.24, 0.3, matSteel, false, false);
      ridgeBeam.position.set(0, 4.38, 0);
      const gableLow = makeBox(10.7, 0.5, 3, matBrick, false, false);
      gableLow.position.set(0, 3.36, 0);
      const gableHigh = makeBox(10.7, 0.5, 1.3, matBrick, false, false);
      gableHigh.position.set(0, 3.82, 0);
      const porch = makeBox(3, 0.12, 1.7, matCurb, false, true);
      porch.position.set(0, 0.06, 3.75);
      const porchRoof = makeBox(3.2, 0.24, 1.75, matDarkConcrete, true, true);
      porchRoof.position.set(0, 2.45, 3.75);
      const porchPostL = makeBox(0.18, 2.38, 0.18, matSteel, false, true);
      porchPostL.position.set(-1.32, 1.24, 4.4);
      const porchPostR = porchPostL.clone();
      porchPostR.position.x = 1.32;
      const door = makeBox(1.05, 2.15, 0.24, matWood, false, false);
      door.position.set(0, 1.195, 3.16);
      for (const wx of [-3.2, 3.2]) {
        const wFrame = makeBox(1.9, 1.3, 0.24, matDarkConcrete, false, false);
        wFrame.position.set(wx, 1.78, 3.14);
        const w = makeBox(1.6, 1.05, 0.3, matWindowLit, false, false);
        w.position.set(wx, 1.78, 3.16);
        const wFrameBack = makeBox(1.9, 1.3, 0.24, matDarkConcrete, false, false);
        wFrameBack.position.set(wx, 1.78, -3.14);
        const wBack = makeBox(1.6, 1.05, 0.3, matWindowLit, false, false);
        wBack.position.set(wx, 1.78, -3.16);
        g.add(wFrame, w, wFrameBack, wBack);
      }
      for (const sx of [-5.44, 5.44]) {
        const sFrame = makeBox(0.24, 1.2, 1.7, matDarkConcrete, false, false);
        sFrame.position.set(sx, 1.78, sx > 0 ? -0.95 : 0);
        const sWin = makeBox(0.3, 0.95, 1.4, matWindowLit, false, false);
        sWin.position.set(sx, 1.78, sx > 0 ? -0.95 : 0);
        g.add(sFrame, sWin);
      }
      const vent = makeBox(1.05, 0.78, 1.05, matSilver, false, false);
      vent.position.set(-3.2, 4.05, 0);
      const acUnit = makeBox(1.05, 0.9, 0.75, matSteel, false, true);
      acUnit.position.set(5.72, 1.1, 0);
      const bCrate = makeBox(0.95, 0.85, 0.95, matCrate, false, true);
      bCrate.position.set(-5.95, 0.425, 1.9);
      const bDrum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 7)), matOliveDark);
      bDrum.position.set(-5.95, 0.45, 0.65);
      bDrum.castShadow = false;
      bDrum.receiveShadow = true;
      g.add(base, body, roofL, roofR, ridgeBeam, gableLow, gableHigh, porch, porchRoof, porchPostL, porchPostR, door, vent, acUnit, bCrate, bDrum);
      g.scale.set(0.76, 0.95, 0.76);
      root.add(g);
      addCollider(`barracks-${b.num}`, b.x, b.z, 5.45 * 0.76, 3.15 * 0.76, b.rotY);
      const [porchX, porchZ] = localToWorld(b.x, b.z, b.rotY, 0, 3.75 * 0.76);
      addCollider(`barracks-${b.num}-porch`, porchX, porchZ, 1.5 * 0.76, 0.85 * 0.76, b.rotY);
    }
    const bWalk1 = makeBox(2.4, 0.045, s(21), matConcrete, false, true);
    bWalk1.position.set(s(-79.5), 0.024, s(-2.5));
    bWalk1.rotation.y = -0.18;
    const bWalk2 = makeBox(2.4, 0.045, s(15), matConcrete, false, true);
    bWalk2.position.set(s(-54.5), 0.024, s(-5.2));
    bWalk2.rotation.y = -0.18;
    root.add(bWalk1, bWalk2);
    for (let i = 0;i < FIELD_TENTS.length; i++) {
      const t = FIELD_TENTS[i];
      const g = new THREE.Group;
      g.position.set(t.x, 0, t.z);
      g.rotation.y = t.rotY;
      const pad = makeBox(7.4, 0.06, 5.9, matWood, false, true);
      pad.position.y = 0.03;
      const wall = makeBox(6.8, 1.65, 5.2, matOlive);
      wall.position.y = 0.855;
      const ridgeL = makeBox(7.1, 0.24, 3.15, matOliveDark);
      ridgeL.position.set(0, 2.32, -1.34);
      ridgeL.rotation.x = -0.46;
      const ridgeR = makeBox(7.1, 0.24, 3.15, matOliveDark);
      ridgeR.position.set(0, 2.32, 1.34);
      ridgeR.rotation.x = 0.46;
      const ridgeCap = makeBox(7.2, 0.22, 0.34, matOliveDark, false, false);
      ridgeCap.position.set(0, 2.95, 0);
      const flap = makeBox(1.35, 1.9, 0.22, matTire, false, false);
      flap.position.set(0, 0.98, 2.64);
      for (const [sx, sz] of [
        [-3.55, -2.75],
        [3.55, -2.75],
        [-3.55, 2.75],
        [3.55, 2.75]
      ]) {
        const stake = makeBox(0.14, 0.45, 0.14, matWood, false, false);
        stake.position.set(sx, 0.22, sz);
        g.add(stake);
      }
      const crate = makeBox(1.05, 0.85, 1.05, matCrate, false, true);
      crate.position.set(4.05, 0.425, 1.45);
      const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 7)), matRed);
      drum.position.set(4.05, 0.45, -0.35);
      drum.castShadow = false;
      drum.receiveShadow = true;
      g.add(pad, wall, ridgeL, ridgeR, ridgeCap, flap, crate, drum);
      g.scale.set(0.74, 0.85, 0.74);
      root.add(g);
      addCollider(`tent-${i}`, t.x, t.z, 3.45 * 0.74, 2.65 * 0.74, t.rotY);
    }
    {
      const med = new THREE.Group;
      med.position.set(s(-30), 0, s(17));
      med.rotation.y = -0.18;
      const medStruct = new THREE.Group;
      medStruct.scale.set(0.78, 0.88, 0.78);
      med.add(medStruct);
      const apron = makeBox(19.5, 0.05, 14.5, matConcrete, false, true);
      apron.position.set(1.2, 0.025, 0);
      medStruct.add(apron);
      const ambBay = makeBox(5.2, 0.04, 12.2, matAsphalt, false, true);
      ambBay.position.set(8.2, 0.05, 0);
      medStruct.add(ambBay);
      const body = makeBox(12.6, 4.2, 11.2, matWhite);
      body.position.set(-1.4, 2.12, 0);
      const band = makeBox(13, 0.56, 11.6, matRed);
      band.position.set(-1.4, 4.02, 0);
      const roofMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.medicalRoof, roughness: 0.74, flatShading: true }));
      const roof = makeBox(12.9, 0.42, 11.5, roofMat);
      roof.position.set(-1.4, 4.5, 0);
      const wallSignMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.medicalWall, roughness: 0.65, flatShading: true }));
      const sideCross = makeBox(0.22, 2.2, 2.2, wallSignMat, false, false);
      sideCross.position.set(4.95, 2.35, 2.25);
      const frontCross = makeBox(2.2, 2.2, 0.22, wallSignMat, false, false);
      frontCross.position.set(-1.4, 2.4, 5.66);
      const medFasciaMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.medicalSign, roughness: 0.55, flatShading: true }));
      const medFascia = makeBox(0.22, 0.92, 3.8, medFasciaMat, false, false);
      medFascia.position.set(7.15, 2.85, -1.7);
      for (const wx of [-4.75, 1.95]) {
        const mWinF = makeBox(2.2, 1.5, 0.24, matDarkConcrete, false, false);
        mWinF.position.set(wx, 2.2, 5.64);
        const mWinG = makeBox(1.9, 1.25, 0.3, matWindowLit, false, false);
        mWinG.position.set(wx, 2.2, 5.66);
        const mWinBF = mWinF.clone();
        mWinBF.position.z = -5.64;
        const mWinBG = mWinG.clone();
        mWinBG.position.z = -5.66;
        medStruct.add(mWinF, mWinG, mWinBF, mWinBG);
      }
      const canopy = makeBox(2.55, 0.42, 4.1, matRed);
      canopy.position.set(5.9, 2.85, -1.7);
      const medPostN = makeBox(0.16, 2.8, 0.16, matSteel, false, true);
      medPostN.position.set(7, 1.4, -3.5);
      const medPostS = medPostN.clone();
      medPostS.position.z = 0.1;
      const medDoor = makeBox(0.24, 2.25, 1.85, matGlassDark, false, false);
      medDoor.position.set(4.92, 1.15, -1.7);
      const hvac = makeBox(2.6, 1, 2.15, matSilver, false, true);
      hvac.position.set(-4, 5.2, -2.5);
      const curbFront = makeBox(9.6, 0.12, 0.85, matDarkConcrete, false, true);
      curbFront.position.set(-1.4, 0.06, 6.25);
      const annexPad = makeBox(11.5, 0.045, 7.6, matConcrete, false, true);
      annexPad.position.set(-1.4, 0.022, 10.6);
      const triageBody = makeBox(8.2, 2, 4.8, matWhite, true, true);
      triageBody.position.set(-1.4, 1, 10.6);
      const triageRoof = makeBox(8.8, 0.45, 5.4, matRed, true, true);
      triageRoof.position.set(-1.4, 2.2, 10.6);
      const triageCross = makeBox(2, 0.14, 2, matWhite, false, false);
      triageCross.position.set(-1.4, 2.46, 10.6);
      medStruct.add(annexPad, triageBody, triageRoof, triageCross);
      medStruct.add(body, band, roof, sideCross, frontCross, medFascia, canopy, medPostN, medPostS, medDoor, hvac, curbFront);
      const aidVan = createApprovedCargoTruck(matWhite, matWhite, matTire, matGlassDark, trackGeo, matRed, wallSignMat, matWhite);
      aidVan.position.set(6.75, 0.055, -2.1);
      aidVan.rotation.y = Math.PI;
      med.add(aidVan);
      const aidVan2 = createApprovedCargoTruck(matWhite, matWhite, matTire, matGlassDark, trackGeo, matRed, wallSignMat, matWhite);
      aidVan2.position.set(6.75, 0.055, 2.4);
      aidVan2.rotation.y = Math.PI;
      med.add(aidVan2);
      root.add(med);
      const [clinicWX, clinicWZ] = localToWorld(s(-30), s(17), -0.18, -1.4 * 0.78, 0);
      addCollider("medical-clinic", clinicWX, clinicWZ, 6.35 * 0.78, 5.65 * 0.78, -0.18);
      const [triageWX, triageWZ] = localToWorld(s(-30), s(17), -0.18, -1.4 * 0.78, 10.6 * 0.78);
      addCollider("medical-triage-tent", triageWX, triageWZ, 4.15 * 0.78, 2.45 * 0.78, -0.18);
      const [vanWX, vanWZ] = localToWorld(s(-30), s(17), -0.18, 6.75, -2.1);
      addCollider("medical-van", vanWX, vanWZ, 0.83, 1.48, -0.18);
      const [van2WX, van2WZ] = localToWorld(s(-30), s(17), -0.18, 6.75, 2.4);
      addCollider("medical-van-2", van2WX, van2WZ, 0.83, 1.48, -0.18);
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
      const tankGeo = trackGeo(new THREE.CylinderGeometry(1.45, 1.45, 8.4, 10));
      tankGeo.rotateZ(Math.PI / 2);
      for (let i = 0;i < 3; i++) {
        const tx = s(-9.5 + i * 7.2);
        const tz = s(-1.5 + i * 1.4);
        const pad = makeBox(9.2, 0.26, 4.2, matConcrete, false, true);
        pad.position.set(tx, 0.13, tz);
        const hazTrim = makeBox(9.4, 0.05, 4.4, matYellow, false, false);
        hazTrim.position.set(tx, 0.03, tz);
        const cradleL = makeBox(0.78, 1.1, 2.7, matRed, false, true);
        cradleL.position.set(tx - 2.7, 0.68, tz);
        const cradleR = cradleL.clone();
        cradleR.position.x = tx + 2.7;
        const tank = new THREE.Mesh(tankGeo, matSilver);
        tank.scale.setScalar(0.75); // [ORIN] reduce the oversized tank shell to match personnel/yard props
        tank.position.set(tx, 2.15, tz);
        tank.castShadow = true;
        tank.receiveShadow = true;
        const domeCap = makeBox(0.82, 0.48, 0.82, matRed, false, false);
        domeCap.position.set(tx, 3.72, tz);
        const pipe = makeBox(6.4, 0.22, 0.22, matYellow, false, false);
        pipe.position.set(tx, 3.65, tz + 0.78);
        const pipePostL = makeBox(0.16, 0.44, 0.16, matYellow, false, false);
        pipePostL.position.set(tx - 2.4, 3.35, tz + 0.78);
        const pipePostR = pipePostL.clone();
        pipePostR.position.x = tx + 2.4;
        fuel.add(pad, hazTrim, cradleL, cradleR, tank, domeCap, pipe, pipePostL, pipePostR);
        const [wx, wz] = localToWorld(s(-60), s(55), -0.25, tx, tz);
        addCollider(`fuel-tank-${i}`, wx, wz, 3.15, 1.5, -0.25);
      }
      const tanker = createApprovedCargoTruck(matOlive, matSilver, matTire, matGlassDark, trackGeo, matRed, undefined, matWhite);
      tanker.position.set(s(-11), 0.045, s(7.2));
      tanker.rotation.y = Math.PI / 2;
      fuel.add(tanker);
      const [tankerWX, tankerWZ] = localToWorld(s(-60), s(55), -0.25, s(-11), s(7.2));
      addCollider("fuel-tanker", tankerWX, tankerWZ, 0.83, 1.48, -0.25 + Math.PI / 2);
      const pump = makeBox(4, 2.6, 3.4, matBrick);
      pump.position.set(s(11.5), 1.3, s(-4.5));
      const pumpRoof = makeBox(4.5, 0.34, 3.9, matSteel);
      pumpRoof.position.set(s(11.5), 2.74, s(-4.5));
      const pumpDoor = makeBox(0.22, 2.1, 0.95, matSteel, false, false);
      pumpDoor.position.set(s(11.5) - 2.02, 1.05, s(-4.5));
      const pumpWin = makeBox(1.4, 0.85, 0.22, matWindowLit, false, false);
      pumpWin.position.set(s(11.5), 1.62, s(-4.5) - 1.72);
      fuel.add(pump, pumpRoof, pumpDoor, pumpWin);
      addSandbagWall(fuel, s(11.5), s(-8.6), 5, 0, true, "fuel-sandbag");
      {
        const [pumpWX, pumpWZ] = localToWorld(s(-60), s(55), -0.25, s(11.5), s(-4.5));
        addCollider("fuel-pump", pumpWX, pumpWZ, 2.02, 1.72, -0.25);
      }
      const drumGeo = trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 7));
      for (let d = 0;d < 28; d++) {
        const dx = s(3.2) + d % 7 * 0.95;
        const dz = s(3.2) + Math.floor(d / 7) * 0.95;
        const drum = new THREE.Mesh(drumGeo, d % 3 === 0 ? matYellow : d % 2 === 0 ? matRed : matOliveDark);
        drum.position.set(dx, 0.45, dz);
        drum.castShadow = false;
        drum.receiveShadow = true;
        fuel.add(drum);
      }
      for (const [bx, bz] of [
        [s(-16.5), s(-9)],
        [s(-16.5), s(9)],
        [s(16.5), s(9)],
        [s(16.5), s(-9)]
      ]) {
        const bol = makeBox(0.42, 0.95, 0.42, matYellow, false, true);
        bol.position.set(bx, 0.475, bz);
        fuel.add(bol);
      }
      const addFuelWall = (id, fx, fz, w, d) => {
        const wall = makeBox(w, 2.2, d, matFenceMesh, false, false);
        wall.position.set(fx, 1.1, fz);
        fuel.add(wall);
        const [wallWX, wallWZ] = localToWorld(s(-60), s(55), -0.25, fx, fz);
        addCollider(id, wallWX, wallWZ, w * 0.5, d * 0.5, -0.25);
      };
      addFuelWall("fuel-wall-S", 0, s(11.5), s(38), 0.18);
      addFuelWall("fuel-wall-W", s(-19), 0, 0.18, s(23));
      addFuelWall("fuel-wall-E", s(19), 0, 0.18, s(23));
      addFuelWall("fuel-wall-NW", s(-7.5), s(-11.5), s(23), 0.18);
      root.add(fuel);
    }
    let heliRotor = new THREE.Group;
    {
      const hGroup = new THREE.Group;
      hGroup.position.set(s(62), 0, s(-56));
      const padBase = makeBox(s(30), 0.12, s(22), matDarkConcrete, false, true);
      padBase.position.y = 0.06;
      const padTopMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.helipad, roughness: 0.86, metalness: 0.04, flatShading: true }));
      const padTop = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(28), s(20))), padTopMat);
      padTop.rotation.x = -Math.PI / 2;
      padTop.position.y = 0.125;
      padTop.receiveShadow = true;
      const rampN = makeBox(s(9), 0.1, 2.4, matConcrete, false, true);
      rampN.position.set(0, 0.05, -s(10.5) - 0.9);
      rampN.rotation.x = 0.04;
      const rampS = makeBox(s(10), 0.1, 2.4, matConcrete, false, true);
      rampS.position.set(0, 0.05, s(10.5) + 0.9);
      rampS.rotation.x = -0.04;
      hGroup.add(padBase, padTop, rampN, rampS);
      for (const [lx, lz] of [
        [s(-14), s(-10.5)],
        [s(14), s(-10.5)],
        [s(-14), s(10.5)],
        [s(14), s(10.5)]
      ]) {
        const pod = makeBox(0.75, 0.36, 0.75, matYellow, false, true);
        pod.position.set(lx, 0.3, lz);
        hGroup.add(pod);
      }
      for (const [sx, sz, sw, sd, sid] of [
        [-s(9), s(-10.5), s(11.5), 1, "helipad-sandbag-NW"],
        [s(9), s(-10.5), s(11.5), 1, "helipad-sandbag-NE"],
        [s(-14.8), 0, 1, s(18), "helipad-sandbag-W"],
        [s(14.8), 0, 1, s(18), "helipad-sandbag-E"]
      ]) {
        const sb = makeBox(sw, 0.85, sd, matSandbag, true, true);
        sb.position.set(sx, 0.425, sz);
        hGroup.add(sb);
        addCollider(sid, s(62) + sx, s(-56) + sz, sw * 0.5, sd * 0.5, 0);
      }
      const H = 0.35; // [ORIN] right-size rotorcraft against 1.7 m personnel and Zone 1/2 vehicle envelope
      const heli = new THREE.Group;
      heli.position.set(2.5, 0.13, 0);
      heli.rotation.y = -0.35;
      const hull = makeBox(7.8 * H, 3.8 * H, 16.4 * H, matOlive);
      hull.position.set(0, 3 * H, 0);
      const nose = makeBox(6.6 * H, 2.8 * H, 4 * H, matGlassDark);
      nose.position.set(0, 2.6 * H, 8.8 * H);
      nose.rotation.x = 0.25;
      const engineCowling = makeBox(4.2 * H, 2 * H, 7.6 * H, matOliveDark);
      engineCowling.position.set(0, 5.4 * H, -0.6 * H);
      const tailBoom = makeBox(1.6 * H, 1.6 * H, 12.6 * H, matOlive);
      tailBoom.position.set(0, 3.5 * H, -13 * H);
      const tailFin = makeBox(0.55 * H, 3.8 * H, 2.6 * H, matOliveDark);
      tailFin.position.set(0, 5 * H, -18.8 * H);
      tailFin.rotation.x = -0.25;
      const tailRotor = makeBox(0.28 * H, 3.6 * H, 0.48 * H, matTire, false, false);
      tailRotor.position.set(0.65 * H, 5.1 * H, -19 * H);
      for (const sx of [-3 * H, 3 * H]) {
        const skid = makeBox(0.45 * H, 0.35 * H, 14.5 * H, matSteel, false, true);
        skid.position.set(sx, 0.18 * H, 0.6 * H);
        const strutF = makeBox(0.3 * H, 1.4 * H, 0.3 * H, matSteel, false, false);
        strutF.position.set(sx * 0.85, 0.9 * H, 4 * H);
        const strutR = strutF.clone();
        strutR.position.z = -3.2 * H;
        heli.add(skid, strutF, strutR);
      }
      heliRotor = new THREE.Group;
      heliRotor.position.set(0, 6.7 * H, 0);
      const hub = makeBox(1.5 * H, 1 * H, 1.5 * H, matSteel, false, false);
      heliRotor.add(hub);
      for (let b = 0;b < 4; b++) {
        const blade = makeBox(0.85 * H, 0.16 * H, 14.8 * H, matTire, false, false);
        blade.rotation.y = b * Math.PI / 2;
        blade.position.set(Math.sin(b * Math.PI / 2) * 7.4 * H, 0.25 * H, Math.cos(b * Math.PI / 2) * 7.4 * H);
        heliRotor.add(blade);
      }
      heli.add(hull, nose, engineCowling, tailBoom, tailFin, tailRotor, heliRotor);
      hGroup.add(heli);
      root.add(hGroup);
      const [heliHullWX, heliHullWZ] = localToWorld(s(62) + 2.5, s(-56), -0.35, 0, 1 * H);
      addCollider("helicopter-hull", heliHullWX, heliHullWZ, 3.9 * H, 9.2 * H, -0.35);
      const [heliTailWX, heliTailWZ] = localToWorld(s(62) + 2.5, s(-56), -0.35, 0, -13.6 * H);
      addCollider("helicopter-tail", heliTailWX, heliTailWZ, 0.95 * H, 5.6 * H, -0.35);
      const office = new THREE.Group;
      office.position.set(s(62), 0, s(-31));
      const officeSlab = makeBox(s(39), 0.06, s(12), matConcrete, false, true);
      officeSlab.position.y = 0.03;
      const officeRoof = makeBox(s(38.5), 0.36, s(11.4), matSteel);
      officeRoof.position.y = 3.3;
      for (let r = -s(15);r <= s(15); r += s(6)) {
        const seam = makeBox(0.22, 0.12, s(11.1), matDarkConcrete, false, true);
        seam.position.set(r, 3.54, 0);
        office.add(seam);
      }
      const officeSkyL = makeBox(8.5, 0.12, 2, matSkylight, false, false);
      officeSkyL.position.set(-s(9.5), 3.55, s(1.6));
      const officeSkyR = officeSkyL.clone();
      officeSkyR.position.x = s(9.5);
      const roofTrimN = makeBox(s(38.6), 0.14, 0.32, matYellow, false, false);
      roofTrimN.position.set(0, 3.55, -s(5.55));
      const roofTrimS = roofTrimN.clone();
      roofTrimS.position.z = s(5.55);
      const roofTrimW = makeBox(0.32, 0.14, s(11.4), matYellow, false, false);
      roofTrimW.position.set(-s(19.2), 3.55, 0);
      const roofTrimE = roofTrimW.clone();
      roofTrimE.position.x = s(19.2);
      const roofHvac1 = makeBox(1.9, 0.72, 1.45, matSilver, false, true);
      roofHvac1.position.set(-s(9), 3.84, -s(2));
      const roofHvac2 = makeBox(1.9, 0.72, 1.45, matSilver, false, true);
      roofHvac2.position.set(s(10.5), 3.84, -s(2));
      const roofVent1 = makeBox(0.68, 0.44, 0.68, matDarkConcrete, false, false);
      roofVent1.position.set(-s(1), 3.7, -s(2.4));
      const roofVent2 = roofVent1.clone();
      roofVent2.position.x = s(3);
      const roofMast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.09, 2.8, 5)), matSilver);
      roofMast.position.set(s(16), 4.9, -s(3.2));
      const officeWall = makeBox(s(37.5), 3.1, 0.4, matDarkConcrete);
      officeWall.position.set(0, 1.55, -s(5.2));
      const booth = makeBox(7.4, 2.6, 4.8, matWallLight);
      booth.position.set(-s(12), 1.33, -s(1.2));
      const boothWinFrame = makeBox(5, 1.3, 4.92, matDarkConcrete, false, false);
      boothWinFrame.position.set(-s(12), 1.65, -s(1.2));
      const boothWin = makeBox(4.6, 1.08, 4.98, matHqWindow, false, false);
      boothWin.position.set(-s(12), 1.65, -s(1.2));
      const boothDoor = makeBox(1.1, 2.1, 0.22, matDarkConcrete, false, false);
      boothDoor.position.set(-s(12), 1.08, -s(1.2) + 2.44);
      const boothRollDoor = makeBox(2.8, 2.25, 0.2, matSteel, false, false);
      boothRollDoor.position.set(s(12.2), 1.16, -s(4.94));
      const boothRollTrim = makeBox(3.05, 0.18, 0.24, matYellow, false, false);
      boothRollTrim.position.set(s(12.2), 2.34, -s(4.92));
      const boothAwning = makeBox(1.75, 0.18, 0.78, matTrimRed, false, false);
      boothAwning.position.set(-s(12), 2.18, -s(1.2) + 2.75);
      const officeSignMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.motorpoolSign, roughness: 0.55, flatShading: true }));
      const officeSign = makeBox(8.6, 0.72, 0.2, officeSignMat, false, false);
      officeSign.position.set(0, 3.32, s(5.7) + 0.1);
      const officeRoofSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11.6, 1.76)), officeSignMat);
      officeRoofSign.rotation.x = -Math.PI / 2;
      officeRoofSign.position.set(0, 3.53, s(1.6));
      office.add(officeSlab, officeRoof, officeSkyL, officeSkyR, roofTrimN, roofTrimS, roofTrimW, roofTrimE, roofHvac1, roofHvac2, roofVent1, roofVent2, roofMast, officeWall, booth, boothWinFrame, boothWin, boothDoor, boothRollDoor, boothRollTrim, boothAwning, officeSign, officeRoofSign);
      let colIdx = 0;
      for (let p = -s(17);p <= s(17); p += s(8.5)) {
        const col = makeBox(0.34, 3.25, 0.34, matSteel, true, true);
        col.position.set(p, 1.625, s(5.1));
        office.add(col);
        addCollider(`motorpool-office-col-${colIdx++}`, s(62) + p, s(-31) + s(5.1), 0.18, 0.18, 0);
      }
      for (const [cx, cz, sz] of [
        [-s(4), -s(1.8), 1.05],
        [-s(1), -s(2.4), 0.92],
        [s(7), -s(1.2), 1.02],
        [s(10), -s(2.2), 0.88],
        [s(14), -s(2), 0.98],
        [-s(14), s(3.2), 0.92],
        [s(13), s(3.2), 0.92]
      ]) {
        const crate = makeBox(sz, sz * 0.85, sz, matCrate, false, true);
        crate.position.set(cx, sz * 0.425 + 0.06, cz);
        office.add(crate);
      }
      addCollider("motorpool-office-booth", s(62) - s(12), s(-31) - s(1.2), 3.72, 2.42, 0);
      addCollider("motorpool-office-back", s(62), s(-31) - s(5.2), s(18.75), 0.22, 0);
      for (const [fx, fz, frot] of [
        [0, s(3.4), -0.5],
        [s(9.5), s(3.6), 0.8],
        [s(-7.5), s(3.4), 0.3]
      ]) {
        const fork = buildForklift(matYellow, matTire, matSteel, trackGeo);
        fork.position.set(fx, 0.06, fz);
        fork.rotation.y = frot;
        office.add(fork);
        addCollider(`office-fork-${fx}`, s(62) + fx, s(-31) + fz, 0.42, 0.72, frot);
      }
      root.add(office);
    }
    {
      const mpGroup = new THREE.Group;
      mpGroup.position.set(s(63), 0, s(16));
      const mpMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.motorpool, roughness: 0.9, metalness: 0.04, flatShading: true }));
      const mpPad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(s(48), s(50))), mpMat);
      mpPad.rotation.x = -Math.PI / 2;
      mpPad.position.y = 0.022;
      mpPad.receiveShadow = true;
      mpGroup.add(mpPad);
      const contMats = [matOlive, matBrick, matSteel, matOliveDark, matTrimRed];
      for (let i = 0;i < 6; i++) {
        const cx = s(-18 + i * 7.2);
        const cz = s(-20.8);
        const cont = buildShippingContainer(1.9, 2.05, 4.4, contMats[i % contMats.length], trackGeo);
        cont.position.set(cx, 0.03, cz);
        mpGroup.add(cont);
        if (i % 2 === 0) {
          const contTop = buildShippingContainer(1.9, 2.05, 4.4, contMats[(i + 2) % contMats.length], trackGeo);
          contTop.position.set(cx, 2.08, cz);
          mpGroup.add(contTop);
        }
        addCollider(`mp-cont-${i}`, s(63) + cx, s(16) + cz, 0.96, 2.22, 0);
      }
      for (let i = 0;i < 7; i++) {
        const jx = s(-13.2);
        const jq = s(-12.5 + i * 4.5);
        const jeep = createApprovedJeep();
        jeep.position.set(jx, 0.04, jq);
        jeep.rotation.y = 1.15;
        mpGroup.add(jeep);
        addCollider(`mp-jeep-w-${i}`, s(63) + jx, s(16) + jq, 0.85, 1.55, 1.15);
      }
      for (let i = 0;i < 6; i++) {
        const ex = s(17.5);
        const ez = s(-12.5 + i * 5.2);
        const roof = makeBox(4.2, 0.2, 2.8, matSilver);
        roof.position.set(ex, 2.45, ez);
        const roofEdge = makeBox(0.18, 0.22, 2.85, matYellow, false, false);
        roofEdge.position.set(ex - 2.06, 2.46, ez);
        mpGroup.add(roof, roofEdge);
        for (const [pxOff, pzOff, pTag] of [
          [-1.9, -1.25, "fl"],
          [-1.9, 1.25, "fr"],
          [1.9, -1.25, "rl"],
          [1.9, 1.25, "rr"]
        ]) {
          const post = makeBox(0.16, 2.45, 0.16, matSteel, true, true);
          post.position.set(ex + pxOff, 1.225, ez + pzOff);
          mpGroup.add(post);
          addCollider(`mp-post-${i}-${pTag}`, s(63) + ex + pxOff, s(16) + ez + pzOff, 0.09, 0.09, 0);
        }
        if (i % 2 === 0) {
          const truck = createApprovedCargoTruck(matOlive, matOliveDark, matTire, matGlassDark, trackGeo, undefined, undefined, matWhite);
          truck.position.set(ex, 0.045, ez);
          truck.rotation.y = -Math.PI / 2;
          mpGroup.add(truck);
          addCollider(`mp-truck-${i}`, s(63) + ex, s(16) + ez, 0.83, 1.48, -Math.PI / 2);
        } else {
          const jeep = createApprovedJeep();
          jeep.position.set(ex, 0.045, ez);
          jeep.rotation.y = -Math.PI / 2;
          mpGroup.add(jeep);
          addCollider(`mp-jeep-e-${i}`, s(63) + ex, s(16) + ez, 0.85, 1.55, -Math.PI / 2);
        }
      }
      const centerTrucks = [
        [s(3.2), s(-6.8), 0, "mp-truck-center-0", false],
        [s(3.2), s(6.2), Math.PI, "mp-truck-center-1", false],
        [s(7.2), s(-3.6), -Math.PI / 2, "mp-truck-east-0", false],
        [s(7.2), s(2.8), -Math.PI / 2, "mp-truck-east-1", true]
      ];
      for (const [tx, tz, rot, id, isUtilityWhite] of centerTrucks) {
        const tr = createApprovedCargoTruck(isUtilityWhite ? matWhite : matOlive, isUtilityWhite ? matSilver : matOliveDark, matTire, matGlassDark, trackGeo, isUtilityWhite ? matYellow : undefined, undefined, matWhite);
        tr.position.set(tx, 0.045, tz);
        tr.rotation.y = rot;
        mpGroup.add(tr);
        addCollider(id, s(63) + tx, s(16) + tz, 0.83, 1.48, rot);
      }
      const centerJeeps = [
        [s(7.2), s(-10.5), -Math.PI / 2, "mp-jeep-center-0"],
        [s(7.2), s(9.5), -Math.PI / 2, "mp-jeep-center-1"],
        [s(3.2), s(13.2), Math.PI, "mp-jeep-center-2"],
        [s(7.2), s(-15.6), -Math.PI / 2, "mp-jeep-center-3"]
      ];
      for (const [jx, jz, rot, id] of centerJeeps) {
        const jp = createApprovedJeep();
        jp.position.set(jx, 0.045, jz);
        jp.rotation.y = rot;
        mpGroup.add(jp);
        addCollider(id, s(63) + jx, s(16) + jz, 0.85, 1.55, rot);
      }
      for (const [fx, fz, frot] of [
        [s(1.6), s(-14.5), 2.2],
        [s(3.5), s(18.5), -0.8]
      ]) {
        const mpFork = buildForklift(matYellow, matTire, matSteel, trackGeo);
        mpFork.position.set(fx, 0.04, fz);
        mpFork.rotation.y = frot;
        mpGroup.add(mpFork);
        addCollider(`mp-fork-${fx}`, s(63) + fx, s(16) + fz, 0.42, 0.72, frot);
      }
      for (const [px, pz] of [
        [s(-21.5), s(-15)],
        [s(-21.5), s(10)],
        [s(22.5), s(-18)],
        [s(22.5), s(16)],
        [s(22.5), s(-2)],
        [s(22.5), s(7)]
      ]) {
        const pallet = makeBox(1.2, 0.14, 1.1, matWood, false, true);
        pallet.position.set(px, 0.07, pz);
        const box1 = makeBox(0.75, 0.65, 0.75, matCrate, false, true);
        box1.position.set(px - 0.16, 0.46, pz);
        const tireStack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.56, 6)), matTire);
        tireStack.position.set(px + 0.32, 0.42, pz + 0.12);
        tireStack.castShadow = false;
        tireStack.receiveShadow = true;
        mpGroup.add(pallet, box1, tireStack);
      }
      root.add(mpGroup);
      for (const [sx, sz, srot] of [
        [s(34.1), s(24), 0.15],
        [s(49.5), s(24.5), 0.2],
        [s(34.1), s(-6.5), 0.1]
      ]) {
        const bayLine = makeBox(2, 0.02, 3.4, matWhite, false, true);
        bayLine.position.set(sx, 0.018, sz);
        bayLine.rotation.y = srot;
        const bayInner = makeBox(1.8, 0.025, 3.2, matDarkConcrete, false, true);
        bayInner.position.set(sx, 0.022, sz);
        bayInner.rotation.y = srot;
        const suv = createApprovedMpSuv();
        suv.position.set(sx, 0.05, sz);
        suv.rotation.y = srot;
        root.add(bayLine, bayInner, suv);
        addCollider(`mp-suv-${sx}-${sz}`, sx, sz, 0.82, 1.55, srot);
      }
      const seContainers = [
        [s(36), s(52.5), -0.3, 0, true],
        [s(34), s(60.5), -0.4, 2, false],
        [s(42.5), s(62), -0.4, 0, true],
        [s(51), s(63), -0.4, 1, false],
        [s(60), s(61), -0.4, 4, true],
        [s(69), s(57), -0.1, 0, false],
        [s(76), s(53), 0.3, 3, true]
      ];
      seContainers.forEach(([cx, cz, rot, ci, stacked], idx) => {
        const c = buildShippingContainer(1.9, 2.05, 4.4, contMats[ci % contMats.length], trackGeo);
        c.position.set(cx, 0.02, cz);
        c.rotation.y = rot;
        root.add(c);
        if (stacked) {
          const cTop = buildShippingContainer(1.9, 2.05, 4.4, contMats[(ci + 1) % contMats.length], trackGeo);
          cTop.position.set(cx, 2.07, cz);
          cTop.rotation.y = rot;
          root.add(cTop);
        }
        addCollider(`se-cont-${idx}`, cx, cz, 0.96, 2.22, rot);
      });
    }
    {
      const gate = new THREE.Group;
      gate.position.set(0, 0, s(76));
      const mpSignMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.mpSign, roughness: 0.55, flatShading: true }));
      for (const gx of [-5.6, 5.6]) {
        const booth = makeBox(2.7, 2.3, 2.7, matConcrete);
        booth.position.set(gx, 1.15, 0);
        const roof = makeBox(3.2, 0.36, 3.2, matTrimRed);
        roof.position.set(gx, 2.48, 0);
        const trim = makeBox(3.4, 0.16, 3.4, matDarkConcrete, false, false);
        trim.position.set(gx, 2.72, 0);
        const roofBeacon = makeBox(0.72, 0.2, 0.38, matRed, false, false);
        roofBeacon.position.set(gx, 2.9, 0);
        const win = makeBox(1.9, 0.9, 2.8, matWindowLit, false, false);
        win.position.set(gx, 1.52, 0);
        const sign = makeBox(1.6, 0.7, 0.14, mpSignMat, false, false);
        sign.position.set(gx, 0.76, 1.4);
        const signBack = sign.clone();
        signBack.position.z = -1.4;
        gate.add(booth, roof, trim, roofBeacon, win, sign, signBack);
        addCollider(`south-booth-${gx}`, gx, s(76), 1.37, 1.37, 0);
      }
      const gateLeafL = makeBox(3, 2, 0.22, matSteel);
      gateLeafL.position.set(-5.2, 1, 0);
      const gateLeafR = gateLeafL.clone();
      gateLeafR.position.x = 5.2;
      gate.add(gateLeafL, gateLeafR);
      addCollider("south-gate-leaf-L", -5.2, s(76), 1.5, 0.12, 0);
      addCollider("south-gate-leaf-R", 5.2, s(76), 1.5, 0.12, 0);
      for (const side of [-1, 1]) {
        const post = makeBox(0.2, 0.85, 0.2, matYellow, true, true);
        post.position.set(side * 3.5, 0.425, -3);
        const armPivot = new THREE.Group;
        armPivot.position.set(side * 3.5, 0.75, -3);
        armPivot.rotation.z = side * -0.58;
        const armBar = makeBox(2.65, 0.09, 0.07, matWhite, false, false);
        armBar.position.x = side * -1.325;
        const s1 = makeBox(0.46, 0.1, 0.085, matRed, false, false);
        s1.position.x = side * -0.6;
        const s2 = s1.clone();
        s2.position.x = side * -1.5;
        const s3 = s1.clone();
        s3.position.x = side * -2.32;
        armPivot.add(armBar, s1, s2, s3);
        gate.add(post, armPivot);
        addCollider(`gate-arm-post-${side > 0 ? "R" : "L"}`, side * 3.5, s(76) - 3, 0.12, 0.12, 0);
      }
      const innerZ = -s(24.5);
      {
        const ibX = -4.6;
        const ib = makeBox(2, 2.2, 2, matConcrete);
        ib.position.set(ibX, 1.1, innerZ);
        const ibRoof = makeBox(2.45, 0.3, 2.45, matTrimRed);
        ibRoof.position.set(ibX, 2.35, innerZ);
        const ibWin = makeBox(1.4, 0.82, 2.08, matWindowLit, false, false);
        ibWin.position.set(ibX, 1.5, innerZ);
        const ibWinE = makeBox(2.08, 0.82, 1.4, matWindowLit, false, false);
        ibWinE.position.set(ibX, 1.5, innerZ);
        const ibSign = makeBox(1.35, 0.62, 0.12, mpSignMat, false, false);
        ibSign.position.set(ibX, 0.68, innerZ + 1.06);
        const ibSignN = ibSign.clone();
        ibSignN.position.z = innerZ - 1.06;
        gate.add(ib, ibRoof, ibWin, ibWinE, ibSign, ibSignN);
        addCollider("inner-mp-booth", ibX, s(76) + innerZ, 1.02, 1.02, 0);
        const portalColL = makeBox(0.24, 3.6, 0.24, matSteel, true, true);
        portalColL.position.set(-3.3, 1.8, innerZ + 0.5);
        const portalColR = portalColL.clone();
        portalColR.position.x = 3.3;
        const portalBeam = makeBox(7.1, 0.36, 0.4, matDarkConcrete, true, true);
        portalBeam.position.set(0, 3.72, innerZ + 0.5);
        const portalBanner = makeBox(2.6, 0.66, 0.14, mpSignMat, false, false);
        portalBanner.position.set(0, 3.72, innerZ + 0.78);
        const portalBannerBack = portalBanner.clone();
        portalBannerBack.position.z = innerZ + 0.22;
        gate.add(portalColL, portalColR, portalBeam, portalBanner, portalBannerBack);
        addCollider("inner-portal-L", -3.3, s(76) + innerZ + 0.5, 0.13, 0.13, 0);
        addCollider("inner-portal-R", 3.3, s(76) + innerZ + 0.5, 0.13, 0.13, 0);
        for (const side of [-1, 1]) {
          const bp = makeBox(0.2, 0.85, 0.2, matYellow, true, true);
          bp.position.set(side * 3.3, 0.425, innerZ + 2.2);
          const pivot = new THREE.Group;
          pivot.position.set(side * 3.3, 0.75, innerZ + 2.2);
          pivot.rotation.z = side * -0.52;
          const bar = makeBox(2.65, 0.09, 0.07, matWhite, false, false);
          bar.position.x = side * -1.325;
          const st1 = makeBox(0.46, 0.1, 0.085, matRed, false, false);
          st1.position.x = side * -0.6;
          const st2 = st1.clone();
          st2.position.x = side * -1.5;
          const st3 = st1.clone();
          st3.position.x = side * -2.32;
          pivot.add(bar, st1, st2, st3);
          gate.add(bp, pivot);
          addCollider(`inner-arm-post-${side > 0 ? "R" : "L"}`, side * 3.3, s(76) + innerZ + 2.2, 0.12, 0.12, 0);
        }
      }
      for (const jx of [s(-14.5), s(-10.8), s(10.8), s(14.5)]) {
        const jer = makeBox(1.8, 0.72, 0.5, jx < 0 ? matWhite : matRed);
        jer.position.set(jx, 0.36, -s(25));
        gate.add(jer);
        addCollider(`gate-jersey-${jx}`, jx, s(51), 0.9, 0.26, 0);
      }
      const coneGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.46, 6));
      const coneBaseGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.03, 0.28));
      for (const [cx, cz] of [
        [-3.8, -6.5],
        [3.8, -6.5],
        [-3.7, -15.2],
        [3.7, -15.2],
        [-3.8, -17.2],
        [3.8, -17.2],
        [-4.1, -20],
        [4.1, -20],
        [-3.1, -21.2],
        [3.1, -21.2]
      ]) {
        const base = new THREE.Mesh(coneBaseGeo, matTire);
        base.position.set(cx, 0.04, cz);
        base.castShadow = false;
        base.receiveShadow = true;
        const cone = new THREE.Mesh(coneGeo, matOrange);
        cone.position.set(cx, 0.285, cz);
        cone.castShadow = false;
        cone.receiveShadow = true;
        gate.add(base, cone);
      }
      addSandbagWall(gate, -8.8, -5.5, 4, 0.3, true, "gate-sandbag-NW");
      addSandbagWall(gate, 8.8, -5.5, 4, -0.3, true, "gate-sandbag-NE");
      addSandbagWall(gate, -9.2, 3.8, 4, -0.2, true, "gate-sandbag-SW");
      addSandbagWall(gate, 9.2, 3.8, 4, 0.2, true, "gate-sandbag-SE");
      for (const side of [-1, 1]) {
        const stPad = makeBox(8.6, 0.04, 7.2, matConcrete, false, true);
        stPad.position.set(side * s(20), 0.02, -s(14));
        const cA = makeBox(1.75, 1.05, 1.45, matCrate, false, true);
        cA.position.set(side * s(20) - 1.75, 0.54, -s(14) - 1.2);
        const cB = makeBox(1.45, 0.92, 1.45, matOliveDark, false, true);
        cB.position.set(side * s(20) + 1.45, 0.48, -s(14) + 1.1);
        gate.add(stPad, cA, cB);
      }
      for (const [jx, jz, rot, id] of [
        [-6.8, -s(18.6), 0.36, "gate-jeep-L"],
        [11.4, -s(18.6), -0.22, "gate-jeep-R"]
      ]) {
        const bayBorder = makeBox(2, 0.02, 3.4, matWhite, false, true);
        bayBorder.position.set(jx, 0.022, jz);
        bayBorder.rotation.y = rot;
        const bayPad = makeBox(1.8, 0.025, 3.2, matAsphalt, false, true);
        bayPad.position.set(jx, 0.026, jz);
        bayPad.rotation.y = rot;
        const jeep = createApprovedJeep();
        jeep.position.set(jx, 0.05, jz);
        jeep.rotation.y = rot;
        gate.add(bayBorder, bayPad, jeep);
        addCollider(id, jx, s(76) + jz, 0.85, 1.55, rot);
      }
      {
        const sx = 6.8;
        const sz = -s(18.6);
        const srot = -0.42;
        const suvBorder = makeBox(2, 0.02, 3.4, matWhite, false, true);
        suvBorder.position.set(sx, 0.022, sz);
        suvBorder.rotation.y = srot;
        const suvPad = makeBox(1.8, 0.025, 3.2, matAsphalt, false, true);
        suvPad.position.set(sx, 0.026, sz);
        suvPad.rotation.y = srot;
        const gateSuv = createApprovedMpSuv();
        gateSuv.position.set(sx, 0.05, sz);
        gateSuv.rotation.y = srot;
        gate.add(suvBorder, suvPad, gateSuv);
        addCollider("gate-mp-suv", sx, s(76) + sz, 0.82, 1.55, srot);
      }
      root.add(gate);
    }
    for (let i = 0;i < WATCH_TOWERS.length; i++) {
      const wt = WATCH_TOWERS[i];
      const tower = new THREE.Group;
      tower.position.set(wt.x, 0, wt.z);
      tower.rotation.y = wt.rotY;
      const basePad = makeBox(5.2, 0.28, 5.2, matConcrete, false, true);
      basePad.position.y = 0.14;
      tower.add(basePad);
      for (const [lx, lz] of [
        [-1.7, -1.7],
        [1.7, -1.7],
        [-1.7, 1.7],
        [1.7, 1.7]
      ]) {
        const leg = makeBox(0.42, 6.8, 0.42, matWood, true, true);
        leg.position.set(lx, 3.4, lz);
        tower.add(leg);
      }
      const brace1 = makeBox(0.2, 4.6, 0.2, matWood, false, false);
      brace1.position.set(0, 3.3, 1.7);
      brace1.rotation.z = 0.65;
      const brace2 = brace1.clone();
      brace2.rotation.z = -0.65;
      const ladderL = makeBox(0.14, 6.8, 0.14, matSteel, false, false);
      ladderL.position.set(-0.38, 3.4, -1.8);
      const ladderR = ladderL.clone();
      ladderR.position.x = 0.38;
      tower.add(brace1, brace2, ladderL, ladderR);
      const deck = makeBox(4.8, 0.4, 4.8, matWood);
      deck.position.y = 6.8;
      for (const rz of [-2.28, 2.28]) {
        const rail = makeBox(4.8, 0.85, 0.16, matWood, false, false);
        rail.position.set(0, 7.42, rz);
        tower.add(rail);
      }
      const cabin = makeBox(3.6, 2.4, 3.6, matDarkConcrete);
      cabin.position.y = 8.2;
      const cornice = makeBox(3.9, 0.24, 3.9, matDarkConcrete, false, false);
      cornice.position.y = 9.42;
      const win = makeBox(3.74, 0.95, 3.74, matWindowLit, false, false);
      win.position.y = 8.45;
      const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.6, 2, 4)), matTrimRed);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 10.4;
      roof.castShadow = true;
      tower.add(deck, cabin, cornice, win, roof);
      root.add(tower);
      addCollider(`watchtower-${i}`, wt.x, wt.z, 1.95, 1.95, wt.rotY);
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
      const curb = makeBox(0.72, 0.55, len, matCurb, true, true);
      curb.position.y = 0.275;
      const wire = makeBox(0.16, 2.6, len, matFenceMesh, false, false);
      wire.position.y = 1.85;
      const topBar = makeBox(0.26, 0.22, len, matSteel, true, false);
      topBar.position.y = 3.15;
      seg.add(curb, wire, topBar);
      const postCount = Math.max(2, Math.floor(len / 9.5));
      for (let p = 0;p <= postCount; p++) {
        const pz = -len / 2 + p / postCount * len;
        const post = makeBox(0.26, 3.3, 0.26, matSteel, false, false);
        post.position.set(0, 1.65, pz);
        seg.add(post);
      }
      root.add(seg);
      addCollider(`perimeter-${i}`, (x1 + x2) / 2, (z1 + z2) / 2, 0.38, len / 2, angle);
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
      const plinth = makeBox(0.46, 0.2, 0.46, matDarkConcrete, false, true);
      plinth.position.set(lx, 0.1, lz);
      const pole = makeBox(0.18, 5.4, 0.18, matSteel, false, false);
      pole.position.set(lx, 2.7, lz);
      const arm = makeBox(1.1, 0.16, 0.18, matSteel, false, false);
      arm.position.set(lx + 0.45, 5.32, lz);
      const headHousing = makeBox(0.76, 0.14, 0.48, matDarkConcrete, false, false);
      headHousing.position.set(lx + 0.78, 5.24, lz);
      const headLens = makeBox(0.62, 0.14, 0.38, matWindowLit, false, false);
      headLens.position.set(lx + 0.78, 5.14, lz);
      root.add(plinth, pole, arm, headHousing, headLens);
    }
    const propClusters = [
      [s(-13), s(61.6)],
      [s(13), s(61.6)],
      [s(-18.4), s(49.7)],
      [s(17.3), s(53)],
      [s(18.9), s(18.4)],
      [s(18.9), s(8.6)],
      [s(18.9), s(-3.2)],
      [s(13), s(-16.2)],
      [s(-15.1), s(-36.8)],
      [s(15.1), s(-36.8)],
      [s(13), s(-58.4)],
      [s(-20.5), s(49.7)],
      [s(18.4), s(51.9)],
      [s(-78.9), s(19.5)],
      [s(-82.2), s(4.3)],
      [s(78.9), s(46.5)]
    ];
    propClusters.forEach(([px, pz], idx) => addPropCluster(px, pz, idx));
    {
      const treePositions = [];
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const isClearOutsideBase = (x, z, pad) => !isPointInsideBase(x, z) && !isPointInsideBase(x + pad, z) && !isPointInsideBase(x - pad, z) && !isPointInsideBase(x, z + pad) && !isPointInsideBase(x, z - pad);
      const isInsideFringeInset = (x, z, pad) => isPointInsideFringe(x, z) && isPointInsideFringe(x + pad, z) && isPointInsideFringe(x - pad, z) && isPointInsideFringe(x, z + pad) && isPointInsideFringe(x, z - pad);
      for (let attempt = 0;attempt < 4800 && treePositions.length < 220; attempt++) {
        const tx = (rand() - 0.5) * s(280);
        const tz = (rand() - 0.5) * s(212);
        if (!isInsideFringeInset(tx, tz, 3.6))
          continue;
        if (!isClearOutsideBase(tx, tz, 6.5))
          continue;
        if (Math.abs(tx) < 32 && tz > s(50))
          continue;
        let tooClose = false;
        for (let j = Math.max(0, treePositions.length - 48);j < treePositions.length; j++) {
          const dx = treePositions[j][0] - tx;
          const dz = treePositions[j][1] - tz;
          if (dx * dx + dz * dz < 48) {
            tooClose = true;
            break;
          }
        }
        if (tooClose)
          continue;
        const scale = 0.78 + rand() * 0.5;
        const isAutumn = rand() < 0.12 ? 1 : 0;
        treePositions.push([tx, tz, scale, isAutumn]);
      }
      const trunkGeo = trackGeo(new THREE.BoxGeometry(0.5, 2.5, 0.5));
      const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 4534558, roughness: 0.92, flatShading: true }));
      const crownLowGeo = trackGeo(new THREE.ConeGeometry(2.2, 4, 5, 1, true));
      const crownTopGeo = trackGeo(new THREE.ConeGeometry(1.55, 3.6, 5, 1, true));
      const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.88, flatShading: true }));
      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
      const crownsLow = new THREE.InstancedMesh(crownLowGeo, crownMat, treePositions.length);
      const crownsTop = new THREE.InstancedMesh(crownTopGeo, crownMat, treePositions.length);
      trunks.castShadow = false;
      trunks.receiveShadow = true;
      crownsLow.castShadow = true;
      crownsLow.receiveShadow = true;
      crownsTop.castShadow = true;
      crownsTop.receiveShadow = true;
      const dummy = new THREE.Object3D;
      const col = new THREE.Color;
      treePositions.forEach(([tx, tz, sTree, isAutumn], idx) => {
        dummy.position.set(tx, 1.25 * sTree, tz);
        dummy.scale.setScalar(sTree);
        dummy.rotation.y = idx * 0.7;
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(tx, 3.7 * sTree, tz);
        dummy.updateMatrix();
        crownsLow.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(tx, 5.8 * sTree, tz);
        dummy.rotation.y = idx * 0.7 + 0.55;
        dummy.updateMatrix();
        crownsTop.setMatrixAt(idx, dummy.matrix);
        if (isAutumn) {
          col.setHex(idx % 2 === 0 ? 10245664 : 11565092);
        } else {
          col.setHex(idx % 3 === 0 ? 2047009 : idx % 3 === 1 ? 2772777 : 3497264);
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
      overviewHideObjects.push(trunks, crownsLow);
      root.add(trunks, crownsLow, crownsTop);
      const bushCoords = [];
      for (let attempt = 0;attempt < 900 && bushCoords.length < 36; attempt++) {
        const bx = (rand() - 0.5) * s(270);
        const bz = (rand() - 0.5) * s(210);
        if (!isInsideFringeInset(bx, bz, 2.6))
          continue;
        if (!isClearOutsideBase(bx, bz, 3.6))
          continue;
        if (Math.abs(bx) < 28 && bz > s(54))
          continue;
        bushCoords.push([bx, bz, 0.58 + rand() * 0.45]);
      }
      if (bushCoords.length > 0) {
        const bushGeo = trackGeo(new THREE.OctahedronGeometry(1.25, 0));
        const bushes = new THREE.InstancedMesh(bushGeo, matBush, bushCoords.length);
        bushes.castShadow = false;
        bushes.receiveShadow = true;
        bushCoords.forEach(([bx, bz, bScale], idx) => {
          dummy.position.set(bx, 0.5 * bScale, bz);
          dummy.scale.set(bScale * 1.25, bScale * 0.78, bScale * 1.25);
          dummy.rotation.set(0, idx * 0.85, 0);
          dummy.updateMatrix();
          bushes.setMatrixAt(idx, dummy.matrix);
        });
        bushes.instanceMatrix.needsUpdate = true;
        bushes.computeBoundingSphere();
        overviewHideObjects.push(bushes);
        root.add(bushes);
      }
      const rockCoords = [];
      for (let attempt = 0;attempt < 850 && rockCoords.length < 28; attempt++) {
        const rx = (rand() - 0.5) * s(270);
        const rz = (rand() - 0.5) * s(210);
        if (!isInsideFringeInset(rx, rz, 3))
          continue;
        if (!isClearOutsideBase(rx, rz, 4))
          continue;
        if (Math.abs(rx) < 28 && rz > s(54))
          continue;
        rockCoords.push([rx, rz, 0.55 + rand() * 0.65]);
      }
      if (rockCoords.length > 0) {
        const rockGeo = trackGeo(new THREE.OctahedronGeometry(1.85, 0));
        const rockMat = trackMat(new THREE.MeshStandardMaterial({ color: 6446679, roughness: 0.92, flatShading: true }));
        const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCoords.length);
        rocks.castShadow = false;
        rocks.receiveShadow = true;
        rockCoords.forEach(([rx, rz, rScale], idx) => {
          dummy.position.set(rx, 0.58 * rScale, rz);
          dummy.scale.set(rScale * 1.35, rScale * 0.72, rScale * 1.2);
          dummy.rotation.set(idx * 0.3, idx * 1.1, idx * 0.2);
          dummy.updateMatrix();
          rocks.setMatrixAt(idx, dummy.matrix);
        });
        rocks.instanceMatrix.needsUpdate = true;
        rocks.computeBoundingSphere();
        overviewHideObjects.push(rocks);
        root.add(rocks);
      }
      const yardFillGroup = new THREE.Group;
      yardFillGroup.name = "yard-fill-details";
      const apronSpecs = [
        [s(44), s(-54), 10.5, 8.5, 0, matConcrete],
        [s(86), s(-56), 11, 9.5, 0, matConcrete],
        [s(-12), s(-69), 12, 6.5, 0, matConcrete],
        [s(14), s(-69), 11, 6.5, 0, matConcrete],
        [s(-28), s(56), 11.5, 8.5, 0, matConcrete],
        [s(46), s(52), 11.5, 8, 0, matConcrete],
        [s(-72), s(-4), 2.6, 26, -0.18, matConcrete],
        [s(-60), s(8), 2.4, 20, -0.18, matConcrete],
        [s(-24), s(4), 2.8, 22, 0, matConcrete],
        [s(19), s(4), 2.6, 20, 0, matConcrete],
        [s(90), s(26), 8.5, 10.5, 0, matDarkConcrete]
      ];
      for (const [ax, az, aw, ad, arot, amat] of apronSpecs) {
        const p = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(aw, ad)), amat);
        p.rotation.x = -Math.PI / 2;
        p.rotation.z = arot;
        p.position.set(ax, 0.024, az);
        p.receiveShadow = true;
        yardFillGroup.add(p);
      }
      for (const [px, pz] of [
        [s(44), s(-54)],
        [s(86), s(-56)],
        [s(-12), s(-69)],
        [s(14), s(-69)],
        [s(-28), s(56)],
        [s(46), s(52)],
        [s(90), s(26)]
      ]) {
        const cA = makeBox(1.8, 1.15, 1.5, matCrate, false, true);
        cA.position.set(px - 1.5, 0.6, pz - 1.2);
        const cB = makeBox(1.4, 0.95, 1.4, matOliveDark, false, true);
        cB.position.set(px + 1.4, 0.5, pz + 1.1);
        const strip = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(6.8, 0.25)), matYellow);
        strip.rotation.x = -Math.PI / 2;
        strip.position.set(px, 0.032, pz + 2.8);
        yardFillGroup.add(cA, cB, strip);
      }
      root.add(yardFillGroup);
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
    {
      const debugLineMat = trackMat(new THREE.LineBasicMaterial({ color: 2282478, transparent: true, opacity: 0.95 }));
      const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      const unitEdgesGeo = trackGeo(new THREE.EdgesGeometry(unitBoxGeo));
      unitBoxGeo.dispose();
      for (const c of colliders) {
        const wire = new THREE.LineSegments(unitEdgesGeo, debugLineMat);
        wire.position.set(c.cx, 1.5, c.cz);
        wire.rotation.y = c.rotY;
        wire.scale.set(c.halfW * 2, 3, c.halfD * 2);
        colliderDebugGroup.add(wire);
      }
    }
    const patrolStates = [];
    {
      for (let vi = 0;vi < VEHICLE_ROUTES.length; vi++) {
        const vr = VEHICLE_ROUTES[vi];
        const mesh = vr.vehicleKind === "mp-suv" ? createApprovedMpSuv() : createApprovedJeep();
        const startIdx = vi === 0 ? 8 : 2;
        const nextIdx = (startIdx + 1) % vr.waypoints.length;
        const [sx, sz] = vr.waypoints[startIdx];
        const [nx, nz] = vr.waypoints[nextIdx];
        const yaw = Math.atan2(nx - sx, nz - sz);
        mesh.position.set(sx, 0.045, sz);
        mesh.rotation.y = yaw;
        root.add(mesh);
        patrolStates.push({
          mesh,
          waypoints: vr.waypoints,
          wpIdx: nextIdx,
          speed: vr.speedMps,
          yaw
        });
      }
    }
    const updateVehicles = (delta) => {
      const dt = Math.min(delta, 0.05);
      for (const ps of patrolStates) {
        const [tx, tz] = ps.waypoints[ps.wpIdx];
        const dx = tx - ps.mesh.position.x;
        const dz = tz - ps.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 1.2) {
          ps.wpIdx = (ps.wpIdx + 1) % ps.waypoints.length;
        } else {
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - ps.yaw;
          while (diff > Math.PI)
            diff -= Math.PI * 2;
          while (diff < -Math.PI)
            diff += Math.PI * 2;
          ps.yaw += diff * Math.min(1, dt * 6.5);
          ps.mesh.rotation.y = ps.yaw;
          const step = Math.min(dist, ps.speed * dt);
          ps.mesh.position.x += dx / dist * step;
          ps.mesh.position.z += dz / dist * step;
        }
      }
    };
    const scaleRefGroup = new THREE.Group;
    scaleRefGroup.name = "scale-reference-figures";
    const matRefNavy = trackMat(new THREE.MeshStandardMaterial({ color: 1714244, roughness: 0.78, metalness: 0.06, flatShading: true }));
    const matRefRing = trackMat(new THREE.MeshBasicMaterial({ color: 3718648, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    const matRefBlob = trackMat(new THREE.MeshBasicMaterial({ color: 724758, transparent: true, opacity: 0.32, depthWrite: false }));
    for (const ref of SCALE_REF_FIGURES) {
      const fig = import_npcRig.buildScaleRefOfficerMesh(matRefNavy, matWhite, matSkin, matRefRing, matRefBlob, trackGeo);
      fig.name = `scale-ref-${ref.id}`;
      fig.position.set(ref.x, 0.04, ref.z);
      fig.rotation.y = ref.yaw;
      scaleRefGroup.add(fig);
    }
    overviewHideObjects.push(scaleRefGroup);
    root.add(scaleRefGroup);
    {
      const excludeSet = new Set([
        routeDebugGroup,
        colliderDebugGroup,
        heliRotor,
        ...beacons,
        ...patrolStates.map((p) => p.mesh)
      ]);
      root.updateMatrixWorld(true);
      const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
      const relMat = new THREE.Matrix4;
      const buckets = new Map;
      const collectStatic = (obj) => {
        if (excludeSet.has(obj))
          return;
        if (obj.isInstancedMesh)
          return;
        if (obj.isMesh) {
          const mesh = obj;
          if (Array.isArray(mesh.material))
            return;
          const geo = mesh.geometry;
          if (!geo || !geo.attributes.position)
            return;
          let cloned = geo.index ? geo.toNonIndexed() : geo.clone();
          relMat.multiplyMatrices(rootInv, mesh.matrixWorld);
          if (relMat.determinant() < 0) {
            cloned.dispose();
            return;
          }
          cloned.applyMatrix4(relMat);
          if (!cloned.attributes.normal) {
            cloned.computeVertexNormals();
          }
          const posCount = cloned.attributes.position.count;
          if (!cloned.attributes.uv) {
            cloned.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
          }
          for (const attrName of Object.keys(cloned.attributes)) {
            if (attrName !== "position" && attrName !== "normal" && attrName !== "uv") {
              cloned.deleteAttribute(attrName);
            }
          }
          const tmpCenter = new THREE.Vector3;
          geo.computeBoundingSphere();
          if (geo.boundingSphere) {
            tmpCenter.copy(geo.boundingSphere.center).applyMatrix4(relMat);
          }
          const cellX = Math.floor((tmpCenter.x + 150) / 100);
          const cellZ = Math.floor((tmpCenter.z + 110) / 100);
          const mat = mesh.material;
          const key = `${cellX}_${cellZ}|${mat.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
          let bucket = buckets.get(key);
          if (!bucket) {
            bucket = {
              material: mat,
              castShadow: mesh.castShadow,
              receiveShadow: mesh.receiveShadow,
              geos: [],
              meshes: []
            };
            buckets.set(key, bucket);
          }
          bucket.geos.push(cloned);
          bucket.meshes.push(mesh);
          return;
        }
        for (const child of obj.children) {
          collectStatic(child);
        }
      };
      for (const child of [...root.children]) {
        collectStatic(child);
      }
      const batchedGroup = new THREE.Group;
      batchedGroup.name = "batched-static-world";
      for (const bucket of buckets.values()) {
        if (bucket.geos.length < 2) {
          bucket.geos.forEach((g) => g.dispose());
          continue;
        }
        const merged = import_BufferGeometryUtils.mergeGeometries(bucket.geos, false);
        bucket.geos.forEach((g) => g.dispose());
        if (!merged)
          continue;
        merged.computeBoundingSphere();
        trackGeo(merged);
        const mergedMesh = new THREE.Mesh(merged, bucket.material);
        mergedMesh.castShadow = bucket.castShadow;
        mergedMesh.receiveShadow = bucket.receiveShadow;
        batchedGroup.add(mergedMesh);
        if (bucket.material === matTire || bucket.material === matOrange || bucket.material === matCrate || bucket.material === matWood || bucket.material === matSandbag || bucket.material === matGlassDark) {
          overviewHideObjects.push(mergedMesh);
        }
        for (const oldMesh of bucket.meshes) {
          if (oldMesh.parent)
            oldMesh.parent.remove(oldMesh);
        }
      }
      root.add(batchedGroup);
    }
    let overviewMode = false;
    const setOverviewMode = (enabled) => {
      if (overviewMode === enabled)
        return;
      overviewMode = enabled;
      for (let i = 0;i < overviewHideObjects.length; i++) {
        overviewHideObjects[i].visible = !enabled;
      }
    };
    return {
      root,
      routeDebugGroup,
      colliderDebugGroup,
      colliders,
      heliRotor,
      beacons,
      patrolStates,
      updateVehicles,
      setOverviewMode,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
      }
    };
  }
  function buildLightUtilityJeep(matBody, matTrim, matTire, matGlass, matLight, matTailRed, matSteel, matCamo, matSkin, matFaceBlack, matGunmetal, matAmber, trackGeo) {
    const g = new THREE.Group;
    const V = 0.69;
    const hullBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.12 * V, 0.56 * V, 4.2 * V)), matBody);
    hullBase.position.y = 0.62 * V;
    hullBase.castShadow = true;
    hullBase.receiveShadow = true;
    const sideWallL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18 * V, 0.42 * V, 2.55 * V)), matBody);
    sideWallL.position.set(-0.97 * V, 1.06 * V, -0.78 * V);
    const sideWallR = sideWallL.clone();
    sideWallR.position.x = 0.97 * V;
    const tailgate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88 * V, 0.42 * V, 0.16 * V)), matBody);
    tailgate.position.set(0, 1.06 * V, -2.02 * V);
    const hood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.94 * V, 0.4 * V, 1.4 * V)), matTrim);
    hood.position.set(0, 1.06 * V, 1.3 * V);
    const grilleFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36 * V, 0.48 * V, 0.12 * V)), matTrim);
    grilleFrame.position.set(0, 0.84 * V, 2.08 * V);
    for (let sIdx = -1;sIdx <= 1; sIdx++) {
      const slot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14 * V, 0.36 * V, 0.14 * V)), matFaceBlack);
      slot.position.set(sIdx * 0.34 * V, 0.84 * V, 2.1 * V);
      g.add(slot);
    }
    const wsFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88 * V, 0.64 * V, 0.14 * V)), matTrim);
    wsFrame.position.set(0, 1.48 * V, 0.56 * V);
    wsFrame.rotation.x = -0.22;
    wsFrame.castShadow = true;
    const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.68 * V, 0.48 * V, 0.18 * V)), matGlass);
    windshield.position.set(0, 1.49 * V, 0.57 * V);
    windshield.rotation.x = -0.22;
    const pillarGeo = trackGeo(new THREE.BoxGeometry(0.1 * V, 0.96 * V, 0.1 * V));
    for (const [rx, rz] of [
      [-0.92 * V, -0.3 * V],
      [0.92 * V, -0.3 * V],
      [-0.92 * V, -1.92 * V],
      [0.92 * V, -1.92 * V]
    ]) {
      const post = new THREE.Mesh(pillarGeo, matTrim);
      post.position.set(rx, 1.66 * V, rz);
      post.castShadow = true;
      g.add(post);
    }
    const railL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1 * V, 0.1 * V, 1.72 * V)), matTrim);
    railL.position.set(-0.92 * V, 2.12 * V, -1.11 * V);
    const railR = railL.clone();
    railR.position.x = 0.92 * V;
    const rollCross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.94 * V, 0.1 * V, 0.1 * V)), matTrim);
    rollCross.position.set(0, 2.12 * V, -1.92 * V);
    const rollMid = rollCross.clone();
    rollMid.position.z = -0.3 * V;
    const frontBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.14 * V, 0.24 * V, 0.24 * V)), matSteel);
    frontBumper.position.set(0, 0.45 * V, 2.18 * V);
    const towL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14 * V, 0.14 * V, 0.16 * V)), matTailRed);
    towL.position.set(-0.62 * V, 0.45 * V, 2.3 * V);
    const towR = towL.clone();
    towR.position.x = 0.62 * V;
    const spare = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4 * V, 0.4 * V, 0.28 * V, 6)), matTire);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(-0.32 * V, 0.9 * V, -2.2 * V);
    spare.castShadow = true;
    const jerrycan = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38 * V, 0.5 * V, 0.24 * V)), matTailRed);
    jerrycan.position.set(0.56 * V, 0.92 * V, -2.18 * V);
    jerrycan.castShadow = true;
    const seatBackGeo = trackGeo(new THREE.BoxGeometry(0.56 * V, 0.54 * V, 0.16 * V));
    const seatL = new THREE.Mesh(seatBackGeo, matTrim);
    seatL.position.set(-0.45 * V, 1.12 * V, -0.05 * V);
    const seatR = seatL.clone();
    seatR.position.x = 0.45 * V;
    const steerCol = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045 * V, 0.045 * V, 0.45 * V, 6)), matSteel);
    steerCol.position.set(-0.45 * V, 1.06 * V, 0.44 * V);
    steerCol.rotation.x = -0.55;
    const steerWheel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32 * V, 0.06 * V, 0.32 * V)), matFaceBlack);
    steerWheel.position.set(-0.45 * V, 1.22 * V, 0.34 * V);
    steerWheel.rotation.x = -0.55;
    const driver = import_npcRig.buildApprovedCamoCrewMesh("driver", matCamo, matSkin, matLight, matFaceBlack, matTrim, trackGeo);
    driver.scale.setScalar(0.68);
    driver.position.set(-0.45 * V, 0.86 * V, 0.1 * V);
    const pintlePost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1 * V, 0.13 * V, 0.94 * V, 6)), matSteel);
    pintlePost.position.set(0, 1.24 * V, -0.82 * V);
    const gunMount = new THREE.Group;
    gunMount.position.set(0, 1.72 * V, -0.82 * V);
    const gunReceiver = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18 * V, 0.22 * V, 0.68 * V)), matGunmetal);
    const gunBarrel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08 * V, 0.08 * V, 0.86 * V)), matGunmetal);
    gunBarrel.position.set(0, 0.03 * V, 0.72 * V);
    const ammoBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22 * V, 0.24 * V, 0.28 * V)), matTrim);
    ammoBox.position.set(-0.2 * V, -0.02 * V, 0.05 * V);
    const spadeGrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26 * V, 0.16 * V, 0.08 * V)), matFaceBlack);
    spadeGrip.position.set(0, 0.02 * V, -0.36 * V);
    gunMount.add(gunReceiver, gunBarrel, ammoBox, spadeGrip);
    const gunner = import_npcRig.buildApprovedCamoCrewMesh("gunner", matCamo, matSkin, matLight, matFaceBlack, matTrim, trackGeo);
    gunner.scale.setScalar(0.68);
    gunner.position.set(0, 1.16 * V, -1.3 * V);
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.46 * V, 0.46 * V, 0.38 * V, 6));
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.04 * V, 1.32 * V],
      [1.04 * V, 1.32 * V],
      [-1.04 * V, -1.32 * V],
      [1.04 * V, -1.32 * V]
    ]) {
      const w = new THREE.Mesh(wheelGeo, matTire);
      w.position.set(wx, 0.46 * V, wz);
      g.add(w);
    }
    const hlL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28 * V, 0.22 * V, 0.12 * V)), matLight);
    hlL.position.set(-0.76 * V, 0.84 * V, 2.12 * V);
    const hlR = hlL.clone();
    hlR.position.x = 0.76 * V;
    const ambL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14 * V, 0.14 * V, 0.12 * V)), matAmber);
    ambL.position.set(-0.96 * V, 0.82 * V, 2.12 * V);
    const ambR = ambL.clone();
    ambR.position.x = 0.96 * V;
    const tailL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28 * V, 0.18 * V, 0.12 * V)), matTailRed);
    tailL.position.set(-0.82 * V, 0.8 * V, -2.12 * V);
    const tailR = tailL.clone();
    tailR.position.x = 0.82 * V;
    g.add(hullBase, sideWallL, sideWallR, tailgate, hood, grilleFrame, wsFrame, windshield, railL, railR, rollCross, rollMid, frontBumper, towL, towR, spare, jerrycan, seatL, seatR, steerCol, steerWheel, driver, pintlePost, gunMount, gunner, hlL, hlR, ambL, ambR, tailL, tailR);
    return g;
  }
  function buildLightCargoTruck(matBody, matCanvas, matTire, matGlass, trackGeo, matRedStripe, matMedCross, matLight) {
    const g = new THREE.Group;
    const V = 0.43;
    g.scale.set(1.57, 1.29, 1.2);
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
    if (matRedStripe && matMedCross) {
      const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.44 * V, 0.28 * V, 3.54 * V)), matRedStripe);
      stripe.position.set(0, 1.45 * V, -1.08 * V);
      const crossL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1 * V, 0.9 * V, 0.9 * V)), matMedCross);
      crossL.position.set(-1.22 * V, 2.15 * V, -1.08 * V);
      const crossR = crossL.clone();
      crossR.position.x = 1.22 * V;
      const crossRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15 * V, 0.08 * V, 1.15 * V)), matMedCross);
      crossRoof.position.set(0, 2.74 * V, -1.08 * V);
      const beacon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75 * V, 0.2 * V, 0.32 * V)), matRedStripe);
      beacon.position.set(0, 2.46 * V, 1.9 * V);
      g.add(stripe, crossL, crossR, crossRoof, beacon);
    }
    if (matLight) {
      const hlL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32 * V, 0.22 * V, 0.12 * V)), matLight);
      hlL.position.set(-0.78 * V, 1.15 * V, 2.73 * V);
      const hlR = hlL.clone();
      hlR.position.x = 0.78 * V;
      g.add(hlL, hlR);
    }
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.5 * V, 0.5 * V, 0.4 * V, 6));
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
  function buildMpPatrolSuv(matWhite, matBlack, matTire, matAlloy, matGlass, matRed, matBlue, matAmber, matDoorMp, matMpPlate, trackGeo) {
    const g = new THREE.Group;
    const V = 0.66;
    const lowerRocker = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.14 * V, 0.34 * V, 4.52 * V)), matBlack);
    lowerRocker.position.y = 0.56 * V;
    lowerRocker.castShadow = true;
    const hoodBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.12 * V, 0.58 * V, 1.54 * V)), matBlack);
    hoodBlock.position.set(0, 1 * V, 1.49 * V);
    hoodBlock.castShadow = true;
    const rearBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.12 * V, 0.64 * V, 1.18 * V)), matBlack);
    rearBlock.position.set(0, 1.03 * V, -1.67 * V);
    rearBlock.castShadow = true;
    const midWhite = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15 * V, 0.64 * V, 1.8 * V)), matWhite);
    midWhite.position.set(0, 1.03 * V, -0.18 * V);
    midWhite.castShadow = true;
    const doorL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08 * V, 0.5 * V, 1.32 * V)), matDoorMp);
    doorL.position.set(-1.08 * V, 1.04 * V, -0.18 * V);
    const doorR = doorL.clone();
    doorR.position.x = 1.08 * V;
    const rearMpPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95 * V, 0.38 * V, 0.08 * V)), matMpPlate);
    rearMpPlate.position.set(0, 0.98 * V, -2.28 * V);
    const cabinGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.94 * V, 0.72 * V, 2.74 * V)), matGlass);
    cabinGlass.position.set(0, 1.66 * V, -0.32 * V);
    cabinGlass.castShadow = true;
    const pillarGeo = trackGeo(new THREE.BoxGeometry(0.14 * V, 0.74 * V, 0.14 * V));
    for (const [px, pz] of [
      [-0.93 * V, 0.98 * V],
      [0.93 * V, 0.98 * V],
      [-0.93 * V, -0.15 * V],
      [0.93 * V, -0.15 * V],
      [-0.93 * V, -1.62 * V],
      [0.93 * V, -1.62 * V]
    ]) {
      const pil = new THREE.Mesh(pillarGeo, matBlack);
      pil.position.set(px, 1.66 * V, pz);
      g.add(pil);
    }
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.98 * V, 0.16 * V, 2.66 * V)), matWhite);
    roof.position.set(0, 2.08 * V, -0.32 * V);
    roof.castShadow = true;
    const railL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08 * V, 0.08 * V, 2.2 * V)), matBlack);
    railL.position.set(-0.84 * V, 2.18 * V, -0.36 * V);
    const railR = railL.clone();
    railR.position.x = 0.84 * V;
    const mirrorL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2 * V, 0.14 * V, 0.16 * V)), matBlack);
    mirrorL.position.set(-1.12 * V, 1.38 * V, 0.72 * V);
    const mirrorR = mirrorL.clone();
    mirrorR.position.x = 1.12 * V;
    const lbBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3 * V, 0.08 * V, 0.36 * V)), matBlack);
    lbBase.position.set(0, 2.18 * V, 0.12 * V);
    const lbRed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46 * V, 0.16 * V, 0.32 * V)), matRed);
    lbRed.position.set(-0.41 * V, 2.26 * V, 0.12 * V);
    const lbCenter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32 * V, 0.16 * V, 0.32 * V)), matWhite);
    lbCenter.position.set(0, 2.26 * V, 0.12 * V);
    const lbBlue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46 * V, 0.16 * V, 0.32 * V)), matBlue);
    lbBlue.position.set(0.41 * V, 2.26 * V, 0.12 * V);
    const frontBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.14 * V, 0.22 * V, 0.22 * V)), matBlack);
    frontBumper.position.set(0, 0.54 * V, 2.3 * V);
    const bullUpL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11 * V, 0.6 * V, 0.14 * V)), matBlack);
    bullUpL.position.set(-0.44 * V, 0.84 * V, 2.36 * V);
    const bullUpR = bullUpL.clone();
    bullUpR.position.x = 0.44 * V;
    const bullTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.22 * V, 0.1 * V, 0.12 * V)), matBlack);
    bullTop.position.set(0, 1.12 * V, 2.36 * V);
    const bullMid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98 * V, 0.08 * V, 0.1 * V)), matBlack);
    bullMid.position.set(0, 0.84 * V, 2.36 * V);
    const frontGrille = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16 * V, 0.32 * V, 0.1 * V)), matAlloy);
    frontGrille.position.set(0, 0.94 * V, 2.25 * V);
    const hlL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32 * V, 0.18 * V, 0.1 * V)), matWhite);
    hlL.position.set(-0.76 * V, 0.96 * V, 2.25 * V);
    const hlR = hlL.clone();
    hlR.position.x = 0.76 * V;
    const ambL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14 * V, 0.14 * V, 0.1 * V)), matAmber);
    ambL.position.set(-0.96 * V, 0.96 * V, 2.25 * V);
    const ambR = ambL.clone();
    ambR.position.x = 0.96 * V;
    const tailL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3 * V, 0.24 * V, 0.1 * V)), matRed);
    tailL.position.set(-0.84 * V, 1 * V, -2.26 * V);
    const tailR = tailL.clone();
    tailR.position.x = 0.84 * V;
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.46 * V, 0.46 * V, 0.34 * V, 6));
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.04 * V, 1.38 * V],
      [1.04 * V, 1.38 * V],
      [-1.04 * V, -1.38 * V],
      [1.04 * V, -1.38 * V]
    ]) {
      const w = new THREE.Mesh(wheelGeo, matTire);
      w.position.set(wx, 0.46 * V, wz);
      g.add(w);
    }
    g.add(lowerRocker, hoodBlock, rearBlock, midWhite, doorL, doorR, rearMpPlate, cabinGlass, roof, railL, railR, mirrorL, mirrorR, lbBase, lbRed, lbCenter, lbBlue, frontBumper, bullUpL, bullUpR, bullTop, bullMid, frontGrille, hlL, hlR, ambL, ambR, tailL, tailR);
    return g;
  }
  function buildForklift(matYellow, matTire, matSteel, trackGeo) {
    const g = new THREE.Group;
    const V = 0.56;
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
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.3 * V, 0.3 * V, 0.25 * V, 6));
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
    for (let z = -d * 0.32;z <= d * 0.321; z += d * 0.32) {
      const rib = new THREE.Mesh(ribGeo, mat);
      rib.position.set(0, h / 2, z);
      g.add(rib);
    }
    g.add(main);
    return g;
  }

  // studio-src/src/game/textures.ts
  var THREE2 = __toESM(require_three());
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
      ctx.fillStyle = "#6f6a61";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(34,31,27,0.32)";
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
      for (let i = 0;i < 1600; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.045)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
      }
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 14;
      ctx.strokeRect(42, 42, w - 84, h - 84);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 7;
      ctx.strokeRect(72, 72, w - 144, h - 144);
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = "rgba(28,32,38,0.42)";
      ctx.beginPath();
      ctx.arc(cx, cy, 345, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, 345, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, 298, 0, Math.PI * 2);
      ctx.stroke();
      const drawStar = (outerR, innerR) => {
        ctx.beginPath();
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
      };
      drawStar(274, 114);
      ctx.fillStyle = "rgba(18,22,28,0.5)";
      ctx.fill();
      drawStar(262, 108);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 6;
      ctx.stroke();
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
      ctx.fillStyle = "#3f454e";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 2400; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.035)" : i % 3 === 1 ? "rgba(15,18,22,0.075)" : "rgba(92,86,74,0.045)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
      }
      ctx.fillStyle = "rgba(22,25,30,0.28)";
      for (const tx of [w * 0.16, w * 0.21, w * 0.44, w * 0.49]) {
        ctx.fillRect(tx, h * 0.12, 16, h * 0.78);
      }
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.2);
      ctx.lineTo(w * 0.36, h * 0.92);
      ctx.stroke();
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0;i < 7; i++) {
        const y = h * 0.22 + i * (h * 0.105);
        ctx.strokeStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(w * 0.36, y);
        ctx.lineTo(w * 0.14, y + h * 0.05);
        ctx.stroke();
        ctx.fillStyle = "rgba(15,16,18,0.34)";
        ctx.beginPath();
        ctx.ellipse(w * 0.25, y + h * 0.05, 14, 8, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.fillText(`0${i + 1}`, w * 0.33, y + h * 0.044);
      }
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.7, h * 0.22);
      ctx.lineTo(w * 0.7, h * 0.92);
      ctx.stroke();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 4;
      for (let i = 0;i < 6; i++) {
        const y = h * 0.24 + i * (h * 0.112);
        ctx.beginPath();
        ctx.moveTo(w * 0.7, y);
        ctx.lineTo(w * 0.95, y);
        ctx.stroke();
        ctx.fillStyle = "rgba(15,16,18,0.34)";
        ctx.beginPath();
        ctx.ellipse(w * 0.83, y + h * 0.056, 16, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.fillText(`B${i + 1}`, w * 0.735, y + h * 0.054);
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
      ctx.fillStyle = "#363b42";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 2000; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(220,226,236,0.05)" : i % 3 === 1 ? "rgba(14,16,20,0.11)" : "rgba(90,96,106,0.06)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 5, 5);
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
      ctx.fillStyle = "#6e6a61";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0;i < 24; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(72,62,48,0.22)" : "rgba(38,36,34,0.18)";
        ctx.beginPath();
        ctx.ellipse(Math.random() * w, Math.random() * h, 24 + Math.random() * 44, 16 + Math.random() * 34, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(52,49,44,0.10)";
      ctx.fillRect(w * 0.22, 0, 18, h);
      ctx.fillRect(w * 0.34, 0, 18, h);
      ctx.fillRect(0, h * 0.68, w, 16);
      for (let i = 0;i < 3000; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(218,212,202,0.22)" : i % 3 === 1 ? "rgba(42,40,36,0.24)" : "rgba(136,118,92,0.14)";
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
    const makeLabelSign = (bg, border, fg, text, fontSize = 44) => track(makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = border;
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = fg;
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2 + 2);
    }, maxAnisotropy));
    const hqSign = makeLabelSign("#1d2630", "#d4a338", "#f8fafc", "ZONE 3 · HQ COMMAND", 38);
    const motorpoolSign = makeLabelSign("#252a30", "#eab308", "#f8fafc", "MOTORPOOL DISPATCH", 38);
    const medicalSign = makeLabelSign("#f8fafc", "#dc2626", "#b91c1c", "MEDICAL · AID BAY", 40);
    const rangeLaneSigns = [];
    for (let lane = 1;lane <= 8; lane++) {
      rangeLaneSigns.push(track(makeCanvasTexture(128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 8;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 74px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(lane), w / 2, h / 2 + 3);
      }, maxAnisotropy)));
    }
    const soldierCamo = track(makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#5c7238";
      ctx.fillRect(0, 0, w, h);
      const patches = [
        ["#3f5126", 32, 34, 48, 28, 0.3],
        ["#3f5126", 165, 58, 54, 30, -0.4],
        ["#3f5126", 84, 148, 58, 32, 0.2],
        ["#3f5126", 205, 195, 46, 28, -0.2],
        ["#798a4f", 110, 26, 38, 22, -0.3],
        ["#798a4f", 28, 128, 42, 24, 0.5],
        ["#798a4f", 184, 134, 44, 24, 0.15],
        ["#798a4f", 118, 218, 48, 24, -0.25],
        ["#4b3d2a", 76, 84, 36, 20, -0.2],
        ["#4b3d2a", 210, 26, 34, 20, 0.4],
        ["#4b3d2a", 142, 168, 40, 22, 0.35],
        ["#4b3d2a", 36, 212, 38, 22, -0.35],
        ["#262e1c", 136, 94, 26, 16, 0.25],
        ["#262e1c", 58, 184, 24, 16, -0.4],
        ["#262e1c", 216, 96, 24, 18, 0.1]
      ];
      for (const [col, px, py, rx, ry, rot] of patches) {
        ctx.fillStyle = col;
        for (const ox of [-w, 0, w]) {
          for (const oy of [-h, 0, h]) {
            ctx.beginPath();
            ctx.ellipse(px + ox, py + oy, rx, ry, rot, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }, maxAnisotropy, [1, 1]));
    const mpSuvDoor = track(makeCanvasTexture(256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#f3f5f7";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#181d25";
      ctx.fillRect(0, h - 22, w, 22);
      ctx.fillStyle = "#d4a338";
      ctx.fillRect(0, h - 28, w, 6);
      ctx.fillStyle = "#141920";
      ctx.font = "bold 68px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("MP", w / 2, h * 0.42);
    }, maxAnisotropy));
    const npcFace = track(makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#111216";
      ctx.fillRect(w * 0.14, h * 0.25, w * 0.28, h * 0.08);
      ctx.fillRect(w * 0.58, h * 0.25, w * 0.28, h * 0.08);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(w * 0.16, h * 0.36, w * 0.24, h * 0.16);
      ctx.fillRect(w * 0.6, h * 0.36, w * 0.24, h * 0.16);
      ctx.fillStyle = "#111216";
      ctx.fillRect(w * 0.24, h * 0.37, w * 0.11, h * 0.14);
      ctx.fillRect(w * 0.65, h * 0.37, w * 0.11, h * 0.14);
      ctx.fillStyle = "rgba(130,86,58,0.45)";
      ctx.fillRect(w * 0.46, h * 0.5, w * 0.08, h * 0.14);
      ctx.fillStyle = "#1a1412";
      ctx.fillRect(w * 0.33, h * 0.74, w * 0.34, h * 0.055);
    }, maxAnisotropy));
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
      hqSign,
      motorpoolSign,
      medicalSign,
      rangeTarget,
      rangeLaneSigns,
      barracksRoofs,
      soldierCamo,
      mpSuvDoor,
      npcFace,
      dispose: () => {
        all.forEach((t) => t.dispose());
      }
    };
  }

  // build/zone3-map-entry.ts
  window.PZZone3Map = { buildMilitaryBaseWorld, createProceduralTextures, ...exports_layoutData, ...exports_routesData };
})();
