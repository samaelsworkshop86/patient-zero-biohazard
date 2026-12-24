// [JOHNNY FIVE] Mixed Zone 3 PERFORMANCE FIX candidate — STAGING ONLY.
// Dec 24 WP36 baseline: 104.55s avg24.8fps median33.4ms p95/worst50ms
// 1%low20 shadows768 calls375 tris51079 hp0 biomass18 infected3 shots959.
// Fixes: legacy Zones1/2 camera, caps16/28 near19 far58, shadow512
// default, map 40m-cell rebatch + distance/shadow culling, lazy rigs,
// derived parked duplicates removed, combat accuracy/cap/LOS/horde
// sharing (staging approximation, locked damage values unchanged),
// compact portrait HUD, smaller muzzle flash, static-post relocation,
// player vein accent + zombie tint. Sergeant visual only.
// Exact Studio map export Dec 24 round 3 (layout/routes/world/textures/types,
// npcRig skeleton skins excluded) + derived round-flat-face assets via
// cross-unit instancing + Zones 1/2 shadows (768 default / 512 fallback).
// Simulate 150 records (90/25/25/10), render detailed nearby capped,
// distant/culled tiers. Sergeant visual only — no invented behaviour.
// Zone 3 stays hidden live. Nothing here is production approval.
(function () {
  'use strict';
  var MANIFEST = {
    stagingOnly: true,
    map: 'Studio ZIP sha256 266615c7 Zones1/2 rescale, BASE_SCALE 0.92, 216.66x154.56m',
    population: { unarmed: 90, mp: 25, soldier: 25, sergeant: 10, total: 150 },
    vehicleScale: { suvVec: [0.671,0.690,0.625], jeepVec: [0.531,0.649,0.621], targetM: 'L2.85-3.00 H1.45-1.55 W1.6-1.75', officerM: 1.761 },
    shadows: 'zone12-512 default ENFORCED, 768 toggle only, blob in safe mode',
    camera: 'Zones1/2 legacy FOV55 portrait dist18.5 h14 lookahead1.2 / landscape 14.5 h11.5',
    perfFix: 'caps16/28 near19 far58 map40m-rebatch lazy-rigs combat-cap-accuracy-LOS',
    sergeant: 'visual only, rules undefined, excluded from combat',
    completeness: 'mixed staging candidate — NOT production, NOT published'
  };
  var stats = window.__PZ_MIXED = window.__PZ_MIXED || { builds: 0, cleanups: 0, disposals: 0, active: false, errors: [] };
  var S = null;
  var NEAR_CAP = window.__PZ_SAFE ? 12 : 16, DIST_CAP = window.__PZ_SAFE ? 20 : 28;

  function loadScript(src, check, label) {
    if (check()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script'); sc.src = src;
      sc.onload = function () { check() ? resolve() : reject(new Error(label + ' global missing: ' + src)); };
      sc.onerror = function () { reject(new Error(label + ' failed: ' + src)); };
      document.head.appendChild(sc);
    });
  }
  function angleDiff(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }
  function turnToward(cur, target, maxStep) {
    var d = angleDiff(target, cur);
    return Math.abs(d) <= maxStep ? target : cur + Math.sign(d) * maxStep;
  }
  // Deterministic RNG for combat accuracy (seedable in tests).
  var rngState = 123456789;
  function rng() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; }
  // LEGACY Zones 1/2 values (city.js): SCALE 0.045 m/unit.
  var LEG = { scale: 0.045, infectRange: 72 * 0.045, infectCd: 0.38,
    playerSpeed: 235 * 0.045, grenadeCost: 5, grenadeCd: 4.0,
    grenadeRadius: 96 * 0.045, grenadeThrow: 230 * 0.045, gasDur: 4.5,
    costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    hp: { standard: 20, infector: 30, runner: 30, mutator: 50, brute: 60 },
    speed: { standard: 72 * 0.045, standardChase: 149 * 0.045,
      standardLunge: 240 * 0.045, infector: 85 * 0.045,
      runner: 164 * 0.045, runnerLeap: 395 * 0.045,
      brute: 68 * 0.045, bruteMid: 88 * 0.045, bruteFar: 118 * 0.045,
      mutator: 77 * 0.045 } };
  function bioValue(role, elite) {
    // legacy bioValue: civ 2/1, police 4/3, swat 5/4, military 6/5
    if (role === 'unarmed') return elite ? 2 : 1;
    if (role === 'mp') return elite ? 4 : 3;
    return elite ? 6 : 5; // soldier + sergeant = military
  }
  function routeArc(route) {
    var pts = route.waypoints, segs = [], total = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      var len = Math.hypot(b.x - a.x, b.z - a.z);
      segs.push({ a: a, b: b, len: len, start: total });
      total += len;
    }
    return { segs: segs, total: total };
  }
  function posAtArc(arc, dist) {
    var d = ((dist % arc.total) + arc.total) % arc.total;
    for (var i = 0; i < arc.segs.length; i++) {
      var sg = arc.segs[i];
      if (d <= sg.start + sg.len || i === arc.segs.length - 1) {
        var t = sg.len > 0 ? (d - sg.start) / sg.len : 0;
        return { x: sg.a.x + (sg.b.x - sg.a.x) * t, z: sg.a.z + (sg.b.z - sg.a.z) * t,
          yaw: Math.atan2(sg.b.x - sg.a.x, sg.b.z - sg.a.z) };
      }
    }
  }

  function buildRecords(map, colliders) {
    var records = [], id = 0;
    map.ROUTE_GROUPS.forEach(function (g) {
      var route = null;
      map.BASE_ROUTES.forEach(function (r) { if (r.id === g.routeId) route = r; });
      if (!route) throw new Error('Mixed: route missing ' + g.routeId);
      var arc = routeArc(route);
      var members = [];
      ['sergeant', 'soldier', 'mp', 'unarmed'].forEach(function (role) {
        for (var i = 0; i < g[role]; i++) members.push(role);
      });
      members.forEach(function (role, i) {
        var spread = g.formation ? 0 : arc.total * (i / Math.max(1, members.length));
        var baseDist = arc.total * ((g.startWaypointOffset || 0) / route.waypoints.length) + spread;
        var p = posAtArc(arc, baseDist);
        var lateral = g.formation ? ((i % 3) - 1) * 1.6 : 0;
        var back = g.formation ? Math.floor(i / 3) * 2.0 : 0;
        records.push({ id: id++, role: role, kind: 'route', routeId: route.id, arc: arc,
          arcDist: baseDist, lateral: lateral, back: back,
          x: p.x, z: p.z, yaw: p.yaw, speed: role === 'unarmed' ? 1.25 : 1.45,
          state: 'human', hp: role === 'unarmed' ? 20 : role === 'mp' ? 45 : 85, // legacy civ/police/mil
          poseMode: 'walk', fireT: rng() * 0.5, burstLeft: 0, phase: (id % 13) * 0.37 });
      });
    });
    map.buildStaticPosts().forEach(function (p) {
      // PERF FIX: 2 Studio static posts sit inside a collider radius.
      // Relocate in STAGING DATA to nearest walkable unblocked point
      // (spiral search); Studio source placement still needs fixing.
      var px = p.x, pz = p.z, moved = 0;
      if (colliders && map.isBlockedByColliders(px, pz, 0.35, colliders)) {
        outer:
        for (var rad = 0.5; rad <= 6; rad += 0.5) {
          for (var ai = 0; ai < 16; ai++) {
            var ang = ai / 16 * Math.PI * 2;
            var tx = p.x + Math.cos(ang) * rad, tz = p.z + Math.sin(ang) * rad;
            if (map.isInsideWalkableArea(tx, tz) &&
                !map.isBlockedByColliders(tx, tz, 0.35, colliders)) {
              px = tx; pz = tz; moved = rad; break outer;
            }
          }
        }
      }
      records.push({ id: id++, role: p.role, kind: 'static', routeId: p.nearestRouteId,
        x: px, z: pz, yaw: p.yaw, speed: 0, state: 'human', postMoved: moved,
        postOriginal: moved ? { x: p.x, z: p.z } : null,
        hp: p.role === 'unarmed' ? 20 : p.role === 'mp' ? 45 : 85,
        poseMode: 'idle', fireT: rng() * 0.5, burstLeft: 0, phase: (id % 13) * 0.37 });
    });
    var counts = { unarmed: 0, mp: 0, soldier: 0, sergeant: 0 };
    records.forEach(function (r) { counts[r.role]++; });
    if (records.length !== 150 || counts.unarmed !== 90 || counts.mp !== 25 ||
        counts.soldier !== 25 || counts.sergeant !== 10) {
      throw new Error('Mixed: population allocation ' + JSON.stringify(counts) +
        ' total ' + records.length + ' != 90/25/25/10=150 — aborting, no fill-in');
    }
    return records;
  }

  function poseOverride(unit) {
    var rec = unit.record;
    unit.onRigBuilt = function (u) { wrapPose(u); };
    if (unit.handle) wrapPose(unit);
  }
  function wrapPose(unit) {
    var rec = unit.record, h = unit.handle, orig = h.update.bind(h);
    h.update = function (dt) {
      if (rec.poseMode === 'aim') {
        if (rec.role === 'mp' && h.officer) { h.officer.advance(dt, 'AIM', false); return; }
        if (rec.role === 'soldier' && h.setMode) { h.setMode('shoot'); orig(dt); return; }
        if (rec.role === 'sergeant' && h.squad) { h.squad.setPhase(3, true); orig(dt); return; }
      }
      if (rec.role === 'soldier' && h.setMode) h.setMode(rec.moving ? 'walk' : 'auto');
      if (rec.role === 'sergeant' && h.squad) h.squad.setPhase(0, true);
      orig(dt);
    };
  }


  /* PERF FIX map rebatch (staging post-process, Studio source untouched):
     Studio batches static meshes into ~100 m cells, so one bucket's
     bounding sphere intersects the frustum from most of the base
     (spawn: 175 map meshes / 14.5k tris submitted). Re-split every
     static triangle by centroid into 40 m cells, regroup by
     cell|material|cast|receive. Tighter bounds = real frustum culling.
     Excluded: InstancedMesh, multi-material, debug groups, heli rotor,
     beacons. Map patrol/parked vehicles are static here (updateVehicles
     never called) so they rebatch as environment — they cannot be
     separated from batched parked vehicles without Studio source edit.
     Distance visibility + shadow-caster range applied in stepWorld. */
  function rebatchMap(world, THREE) {
    var exclude = new Set();
    [world.routeDebugGroup, world.colliderDebugGroup, world.heliRotor]
      .forEach(function (o) { if (o) o.traverse(function (c) { exclude.add(c); }); });
    (world.beacons || []).forEach(function (o) {
      if (o) o.traverse(function (c) { exclude.add(c); });
    });
    world.root.updateMatrixWorld(true);
    var meshes = [];
    world.root.traverse(function (o) {
      if (!o.isMesh || o.isInstancedMesh || exclude.has(o)) return;
      if (Array.isArray(o.material)) return;
      var vis = true, q = o;
      while (q) { if (!q.visible) { vis = false; break; } q = q.parent; }
      if (vis) meshes.push(o);
    });
    var CELL = 40, buckets = new Map(), trisIn = 0;
    var v = new THREE.Vector3(), nm = new THREE.Matrix3();
    meshes.forEach(function (mesh) {
      var geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      var pos = geo.attributes.position;
      var nor = geo.attributes.normal, uv = geo.attributes.uv;
      nm.getNormalMatrix(mesh.matrixWorld);
      var nTri = pos.count / 3; trisIn += nTri;
      for (var t = 0; t < nTri; t++) {
        var cx = 0, cz = 0, verts = [];
        for (var k = 0; k < 3; k++) {
          v.fromBufferAttribute(pos, t * 3 + k).applyMatrix4(mesh.matrixWorld);
          verts.push(v.x, v.y, v.z); cx += v.x; cz += v.z;
        }
        cx /= 3; cz /= 3;
        var key = Math.floor(cx / CELL) + '_' + Math.floor(cz / CELL) + '|' +
          mesh.material.uuid + '|' + (mesh.castShadow ? 1 : 0) + '|' +
          (mesh.receiveShadow ? 1 : 0);
        var b = buckets.get(key);
        if (!b) {
          b = { material: mesh.material, cast: mesh.castShadow,
            recv: mesh.receiveShadow, pos: [], nor: [], uv: [] };
          buckets.set(key, b);
        }
        for (var k2 = 0; k2 < 3; k2++) {
          b.pos.push(verts[k2 * 3], verts[k2 * 3 + 1], verts[k2 * 3 + 2]);
          if (nor) {
            v.fromBufferAttribute(nor, t * 3 + k2).applyMatrix3(nm).normalize();
            b.nor.push(v.x, v.y, v.z);
          } else b.nor.push(0, 1, 0);
          if (uv) b.uv.push(uv.getX(t * 3 + k2), uv.getY(t * 3 + k2));
          else b.uv.push(0, 0);
        }
      }
      if (geo !== mesh.geometry) geo.dispose();
    });
    var group = new THREE.Group(); group.name = 'perf-rebatch-40m';
    var out = [], trisOut = 0;
    buckets.forEach(function (b) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.nor), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.uv), 2));
      g.computeBoundingBox(); g.computeBoundingSphere();
      var m = new THREE.Mesh(g, b.material);
      m.castShadow = b.cast; m.receiveShadow = b.recv;
      var c = g.boundingSphere.center;
      m.userData.perf = { cx: c.x, cz: c.z, r: g.boundingSphere.radius,
        cast0: b.cast, tris: b.pos.length / 9 };
      trisOut += m.userData.perf.tris;
      group.add(m); out.push(m);
    });
    meshes.forEach(function (m) { if (m.parent) m.parent.remove(m); });
    world.root.add(group);
    return { meshesIn: meshes.length, meshesOut: out.length,
      trisIn: Math.round(trisIn), trisOut: Math.round(trisOut),
      cell: CELL, list: out, group: group };
  }
  function cullMapMeshes(S) {
    if (!S.mapCull) return;
    var p = S.player, overview = p.overview;
    var vis = 0, casters = 0;
    S.mapCull.list.forEach(function (m) {
      var u = m.userData.perf;
      var d = Math.hypot(u.cx - p.x, u.cz - p.z) - u.r;
      // small detail past 62 m, medium 105 m, large landmark buckets
      // (buildings/HQ/trees) stay to 175 m so horizon does not pop empty
      m.visible = overview ? u.r >= 6
        : d < (u.r < 4 ? 62 : u.r < 10 ? 105 : 140);
      // shadow camera is 60x60 around player: casters beyond 48 m only
      // cost shadow-pass calls, they cannot land in the shadow map.
      // Overview: no map shadow casting (not a gameplay view).
      m.castShadow = u.cast0 && !overview && d < 48;
      if (m.visible) vis++;
      if (m.visible && m.castShadow) casters++;
    });
    S.mapCull.visibleNow = vis; S.mapCull.castersNow = casters;
  }

  function makeHud(ctx) {
    var host = document.createElement('div');
    host.id = 'mixed-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;font-family:system-ui,sans-serif;color:#eaf6ff';
    var portrait = window.innerHeight > window.innerWidth;
    var btn = 'pointer-events:auto;padding:' + (portrait ? '4px 7px' : '8px 11px') +
      ';font-size:' + (portrait ? '12px' : '14px') +
      ';border-radius:9px;border:2px solid #7cc4ff;background:#173a5e;color:#eaf6ff;font-weight:700';
    host.innerHTML =
      '<div id="mixed-hud" style="position:absolute;top:' + (portrait ? 'calc(env(safe-area-inset-top, 0px) + 6px)' : '6px') + ';left:6px;right:' + (portrait ? '6px' : 'auto') + ';background:rgba(8,20,32,.88);border:1px solid #7cc4ff;border-radius:9px;padding:' +
        (portrait ? '4px 6px' : '9px 12px') + ';font-size:' + (portrait ? '10px' : '15px') +
        ';line-height:' + (portrait ? '1.12' : '1.5') + ';pointer-events:auto;width:' + (portrait ? 'auto' : 'min(94vw,440px)') + ';max-height:' + (portrait ? '16vh' : 'none') + ';overflow:hidden;box-sizing:border-box;z-index:41">' +
      '<div style="font-weight:800;letter-spacing:.03em;margin-bottom:2px">ZONE 3 · MILITARY</div>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px">' +
      '<span style="white-space:nowrap">LIFE <b id="mx-life">100</b>%</span>' +
      '<span style="white-space:nowrap">BIOMASS <b id="mx-bio">0</b>/100</span>' +
      '<span style="white-space:nowrap">INF <b id="mx-inf">0</b></span>' +
      '<span style="white-space:nowrap">HORDE <b id="mx-horde">0</b></span>' +
      '<span style="white-space:nowrap">HUM <b id="mx-hum">150</b></span>' +
      '<span style="white-space:nowrap">THREAT <b id="mx-threat">0</b></span></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:2px 8px;margin-top:2px"><span id="mx-zone">South Gate</span><span id="mx-fps">-- FPS</span><span id="mx-draws">DC --</span><span id="mx-tier"></span></div>' +
      (portrait ? '' : '<br><span style="color:#ffd27c;font-size:13px">Sergeant visual only. Vehicles Zones 1/2 scale ~2.3-2.4m.</span><br>') +
      '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' +
      '<button id="mx-menu" style="' + btn + '">Menu</button>' +
      '<button id="mx-view" style="' + btn + '">View: spawn</button>' +
      '<button id="mx-shadow" style="' + btn + '">Shadows ' + (window.__PZ_SAFE ? 'blob' : '512') + '</button>' +
      '<button id="mx-hide" style="' + btn + '">Hide</button></div></div>' +
      '<button id="mx-show" style="display:none;position:absolute;top:' + (portrait ? 'calc(env(safe-area-inset-top, 0px) + 6px)' : '8px') + ';right:8px;' + btn + '">Controls</button>' +
      '<div id="mx-stick" style="position:absolute;left:12px;bottom:12px;width:' + (portrait ? '76px' : '118px') + ';height:' + (portrait ? '76px' : '118px') + ';border-radius:50%;background:rgba(10,24,40,.45);border:2px solid rgba(124,196,255,.8);pointer-events:auto;touch-action:none">' +
      '<div id="mx-knob" style="position:absolute;left:' + (portrait ? '22px' : '37px') + ';top:' + (portrait ? '22px' : '37px') + ';width:' + (portrait ? '32px' : '44px') + ';height:' + (portrait ? '32px' : '44px') + ';border-radius:50%;background:rgba(124,196,255,.85)"></div></div>' +
      '<div id="mx-actions" style="position:absolute;right:8px;bottom:8px;width:' + (portrait ? '128px' : '190px') + ';height:' + (portrait ? '128px' : '190px') + ';pointer-events:none">' +
      '<button id="mx-attack" style="position:absolute;right:0;bottom:0;width:' + (portrait ? '68px' : '104px') + ';height:' + (portrait ? '68px' : '104px') + ';border-radius:50%;' + btn + ';font-size:15px">ATTACK / INFECT</button>' +
      mutationBtn('infector', 'INFECTOR 20', portrait ? 'right:74px;bottom:0' : 'right:118px;bottom:6px') +
      mutationBtn('runner', 'RUNNER 40', portrait ? 'right:66px;bottom:38px' : 'right:104px;bottom:64px') +
      mutationBtn('mutator', 'MUTATOR 50', portrait ? 'right:38px;bottom:72px' : 'right:64px;bottom:110px') +
      mutationBtn('brute', 'BRUTE 60', portrait ? 'right:0;bottom:78px' : 'right:6px;bottom:122px') +
      mutationBtn('grenade', 'GRENADE 5', portrait ? 'right:94px;bottom:72px' : 'right:150px;bottom:118px') +
      '</div>' +
      '<div id="mx-death" style="display:none;position:absolute;inset:0;z-index:70;background:rgba(0,0,0,.82);align-items:center;justify-content:center;padding:20px;pointer-events:auto;text-align:center">' +
      '<div style="max-width:300px;background:rgba(12,18,16,.98);border:1px solid #ff5a4e;border-radius:12px;padding:18px;color:#fff">' +
      '<div style="font-size:25px;font-weight:900;color:#ff6b61">YOU WERE ELIMINATED</div>' +
      '<div style="font-size:13px;margin:8px 0 14px">The military neutralized Patient Zero.</div>' +
      '<button id="mx-death-menu" style="' + btn + '">RETURN TO MENU</button></div></div>';
    function mutationBtn(id, label, pos) {
      var sz = portrait ? '42px' : '62px';
      return '<button id="mx-' + id + '" style="position:absolute;' + pos + ';width:' + sz + ';height:' + sz + ';border-radius:50%;' +
        btn + ';font-size:10.5px;padding:2px">' + label + '</button>';
    }
    ctx.mount.appendChild(host);
    return host;
  }

  window.ProceduralZone3MixedZone = {
    id: 'procedural-zone3-mixed',
    config: { presentation: 'zone3-mixed-candidate-staging' },
    drivesRender: false, hidesShellUi: true,
    build: function (ctx) {
      stats.builds++; stats.active = true;
      var THREE = ctx.THREE, scene = ctx.scene, renderer = ctx.renderer, camera = ctx.camera;
      var base = window.__PZ_MIXED_BASE || '';
      var chain = Promise.resolve();
      if (!window.__PZ_INLINE) {
        chain = chain
          .then(function () { return loadScript(base + 'engine/assets.js', function () { return !!window.PZAssets; }, 'assets'); })
          .then(function () { return loadScript(base + 'engine/assets-derived.js', function () { return !!window.PZAssetsDerived; }, 'assets-derived'); })
          .then(function () { return loadScript(base + 'engine/asset-core.js', function () { return typeof buildAsset === 'function'; }, 'core'); })
          .then(function () { return loadScript(base + 'engine/reduction.js', function () { return typeof buildDerived === 'function'; }, 'reduction'); })
          .then(function () { return loadScript(base + 'engine/crossunit.js', function () { return !!window.CrossUnit; }, 'crossunit'); })
          .then(function () { return loadScript(base + 'engine/legacy-zombies.js', function () { return !!window.PZLegacy; }, 'legacy'); })
          .then(function () { return loadScript(base + 'assets/generated/zone3-map.js?v=20261224z3', function () { return !!window.PZZone3Map; }, 'map'); });
      }
      return chain.then(async function () { var Y = window.__PZ_YIELD || function () { return Promise.resolve(); }; await Y('Building map…');
        var map = window.PZZone3Map;
        if (!map || !window.CrossUnit || !window.PZLegacy || typeof buildDerived !== 'function')
          throw new Error('Mixed: map/crossunit/derived missing — no fallback');
        renderer.setPixelRatio(1); // PERF: enforced, phone + staging
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.35; // legacy City
        if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
        // BRIGHT MORNING (Aaron): legacy City sky/fog, not dark/washed.
        // SKY_CALM 0x9ed7f7, fog 90-210 legacy (240 far adapt for base size)
        scene.background = new THREE.Color(0x9ed7f7);
        scene.fog = new THREE.Fog(0x9ed7f7, 90, 240);
        // CAMERA FIX (Aaron): match Zones 1/2 legacy framing exactly —
        // FOV 55, near 0.4 (City far 225 / Residential 230; Zone 3 base
        // is larger so far 320, fog pushed out, documented deviation).
        camera.fov = 55; camera.near = 0.4; camera.far = 320; camera.updateProjectionMatrix();

        var hemi = new THREE.HemisphereLight(0xeef7ff, 0x8fa088, 1.85); // legacy City
        var sun = new THREE.DirectionalLight(0xfff8e6, 3.4); // legacy City
        var fill = new THREE.DirectionalLight(0xbad8ff, 1.15); // legacy City
        fill.position.set(-30, 24, -28);
        var amb = fill;
        [hemi, sun, amb].forEach(function (l) { scene.add(l); });
        scene.add(sun.target);

        var maxAniso = Math.min(2, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
        var textures = map.createProceduralTextures(maxAniso);
        var world = map.buildMilitaryBaseWorld(textures, false);
        if (!world || !world.root || !world.colliders) throw new Error('Mixed: BuiltWorld incomplete');
        world.routeDebugGroup.visible = false;
        world.colliderDebugGroup.visible = false;
        // Map builder patrol meshes and CrossUnit patrols shared route starts,
        // creating duplicate vehicles. Keep the derived, combat-aware patrols.
        (world.patrolStates || []).forEach(function (p) {
          if (p.mesh && p.mesh.parent) p.mesh.parent.remove(p.mesh);
        });
        scene.add(world.root);
        await Y('Optimising map batches…');
        var mapCull = rebatchMap(world, THREE);
        await Y('Map ready. Placing 150 population records…');

        var records = buildRecords(map, world.colliders);
        var templates = {};
        for (var tk of ['unarmed', 'soldier', 'mp', 'jeep', 'suv']) {
          await Y('Preparing ' + tk + ' models…');
          templates[tk] = CrossUnit.createTemplate(tk);
        }
        await Y('Preparing sergeant models…');
        templates.sergeant = CrossUnit.createTemplate('sergeant', { subtreeTopChild: 0 });

        var shadowMode = window.__PZ_SAFE ? 'blob' : 'zone12-512';
        var cu = new CrossUnit.Renderer(scene, {
          nearDist: 19, farDist: 58, vehicleNearDist: 16, vehicleFarDist: 52,
          maxDetailed: NEAR_CAP, maxDistant: DIST_CAP,
          shadowMode: shadowMode, capacity: 180
        });
        Object.keys(templates).forEach(function (k) { cu.addTemplate(k, templates[k]); });
        await Y('Adding population units…');
        var units = [];
        for (var ri = 0; ri < records.length; ri++) {
          var r = records[ri];
          var u = cu.addUnit(r.role, r); poseOverride(u); r.unit = u; units.push(u);
          if (ri % 40 === 39) await Y('Adding population units… ' + (ri + 1) + '/150');
        }
        // Derived gameplay vehicles (proposal scale, not locked).
        var vehicles = [];
        map.VEHICLE_ROUTES.forEach(function (vr, i) {
          var kind = vr.vehicleKind === 'mp-suv' ? 'suv' : 'jeep';
          var rec = { role: kind, kind: 'vehicle', x: vr.waypoints[2][0], z: vr.waypoints[2][1],
            yaw: 0, scale: kind === 'suv' ? 0.625 : 0.621, scaleVec: kind === 'suv' ? [0.671,0.690,0.625] : [0.531,0.649,0.621], phase: i, route: vr, wpIdx: 3,
            speed: vr.speedMps || 6, poseMode: 'walk' };
          var u = cu.addUnit(kind, rec); rec.unit = u; vehicles.push(rec);
        });
        // VEHICLE DUPLICATION FIX: derived PARKED showcase vehicles
        // REMOVED (were jeep+suv motorpool, suv gate). The map's own
        // batched parked vehicles/trucks already fill those spots at a
        // larger scale; adding derived parked copies doubled them.
        // Only derived PATROL vehicles remain (moving, distinct role).
        // Map batched parked vehicles cannot be removed/scaled without
        // Studio source edit — documented limitation.

        // Player: EXACT legacy Zones 1/2 Patient Zero character
        // (makePatientZeroMesh verbatim via PZLegacy) + YOU label +
        // legacy infect ring (72 units x SCALE 0.045 = 3.24 m).
        await Y('Preparing player…');
        window.PZLegacy.init(renderer);
        var playerHandle = { root: window.PZLegacy.makePlayer(),
          update: function () {}, dispose: function () {} };
        var youLbl = window.PZLegacy.makeLabel('YOU', '#7dff9e');
        youLbl.position.y = 2.6; youLbl.material.depthTest = false;
        youLbl.renderOrder = 999; playerHandle.root.add(youLbl);
        playerHandle.root.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
        scene.add(playerHandle.root);
        var veins = null;
        // Visual-only marker; infection range remains unchanged.
        var ringGeo = new THREE.RingGeometry(LEG.infectRange * 0.92, LEG.infectRange, 40); // exact Zone 1/2 72-unit visual radius
        var playerRing = new THREE.Mesh(ringGeo,
          new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.55,
            side: THREE.DoubleSide, depthWrite: false }));
        playerRing.rotation.x = -Math.PI / 2; playerRing.position.y = 0.14;
        playerRing.renderOrder = 4;
        scene.add(playerRing);
        // Infected markers for distant derived-tier zombies (near zombies
        // render as exact legacy meshes, see syncLegacyZombies).
        var infRing = new THREE.InstancedMesh(new THREE.RingGeometry(0.42, 0.58, 32),
          new THREE.MeshBasicMaterial({ color: 0x7CFC00, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), 160);
        infRing.count = 0; infRing.frustumCulled = false;
        infRing.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        scene.add(infRing);

        var hud = makeHud(ctx);
        S = {
          map: map, world: world, textures: textures, templates: templates, cu: cu,
          records: records, units: units, vehicles: vehicles,
          playerHandle: playerHandle, playerRing: playerRing, infRing: infRing,
          // Reused scratch objects avoid per-infected, per-frame allocations.
          ringMatrix: new THREE.Matrix4(),
          ringQuaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)),
          ringPosition: new THREE.Vector3(), ringScale: new THREE.Vector3(1, 1, 1),
          lights: [hemi, sun, amb], sun: sun, hud: hud, ctx: ctx, listeners: [], mapCull: mapCull, veins: veins, gasClouds: [], legacyZombies: 0,
          shadowMode: shadowMode, frame: 0, frozen: false, disposed: false,
          player: { x: map.PLAYER_SPAWN[0], z: map.PLAYER_SPAWN[2], yaw: Math.PI,
            camYaw: Math.PI, camZoom: 1, overview: false,
            hp: 100, biomass: 0, healT: 0, attackCd: 0, grenadeCd: 0, walk: 0, moving: false, blockedEvents: 0 },
          keys: {}, joy: { x: 0, y: 0, active: false },
          simT: 0, shotsFired: 0, shotsHit: 0, zombieDeaths: 0, infections: 0, mutations: 0,
          updateMsEma: 0, frames: 0, fpsT: 0, fps: 0, view: 'spawn'
        };
        CrossUnit.configureShadows(renderer, sun, shadowMode, S.player);
        function listen(t, type, fn, opts) {
          t.addEventListener(type, fn, opts);
          S.listeners.push({ target: t, type: type, fn: fn, opts: opts });
        }
        listen(window, 'keydown', function (e) { S.keys[e.key.toLowerCase()] = true; });
        listen(window, 'keyup', function (e) { S.keys[e.key.toLowerCase()] = false; });
        var dragging = false, lx = 0, ly = 0;
        listen(renderer.domElement, 'pointerdown', function (e) { dragging = true; lx = e.clientX; ly = e.clientY; });
        listen(window, 'pointermove', function (e) {
          if (!dragging || !S) return;
          S.player.camYaw -= (e.clientX - lx) * 0.005;
          S.player.camZoom = Math.max(0.6, Math.min(1.7,
            S.player.camZoom + (e.clientY - ly) * 0.003));
          lx = e.clientX; ly = e.clientY;
        });
        listen(window, 'pointerup', function () { dragging = false; });
        listen(window, 'wheel', function (e) {
          if (S) S.player.camZoom = Math.max(0.6, Math.min(1.7,
            S.player.camZoom + e.deltaY * 0.0012));
        }, { passive: true });
        var stick = hud.querySelector('#mx-stick'), knob = hud.querySelector('#mx-knob');
        function stickMove(e) {
          var r = stick.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          var len = Math.hypot(dx, dy), max = stick.clientWidth / 2 - 20;
          if (len > max) { dx = dx / len * max; dy = dy / len * max; }
          var kb = (stick.clientWidth - knob.clientWidth) / 2; knob.style.left = (kb + dx) + 'px'; knob.style.top = (kb + dy) + 'px';
          S.joy.x = dx / max; S.joy.y = dy / max; S.joy.active = true;
        }
        listen(stick, 'pointerdown', function (e) { stick.setPointerCapture(e.pointerId); stickMove(e); });
        listen(stick, 'pointermove', function (e) { if (S.joy.active) stickMove(e); });
        function stickEnd() { S.joy.x = 0; S.joy.y = 0; S.joy.active = false; var kb2 = (stick.clientWidth - knob.clientWidth) / 2; knob.style.left = kb2 + 'px'; knob.style.top = kb2 + 'px'; }
        listen(stick, 'pointerup', stickEnd); listen(stick, 'pointercancel', stickEnd);
        listen(hud.querySelector('#mx-menu'), 'click', function () {
          if (window.PatientZeroCampaign) window.PatientZeroCampaign.show();
          else if (window.__PZ_MIXED_MENU) window.__PZ_MIXED_MENU();
        });
        var views = ['spawn', 'gate', 'parade', 'motorpool', 'crowded', 'overview'];
        listen(hud.querySelector('#mx-view'), 'click', function () {
          var i = (views.indexOf(S.view) + 1) % views.length;
          setView(views[i]);
          hud.querySelector('#mx-view').textContent = 'View: ' + S.view;
        });
        listen(hud.querySelector('#mx-shadow'), 'click', function () {
          S.shadowMode = S.shadowMode === 'zone12-512' ? 'zone12-768' : 'zone12-512';
          CrossUnit.configureShadows(renderer, sun, S.shadowMode, S.player);
          hud.querySelector('#mx-shadow').textContent = 'Shadows ' + (S.shadowMode === 'zone12-768' ? '768' : '512');
        });
        listen(hud.querySelector('#mx-hide'), 'click', function () {
          hud.querySelector('#mx-hud').style.display = 'none';
          hud.querySelector('#mx-actions').style.display = 'none';
          stick.style.display = 'none';
          hud.querySelector('#mx-show').style.display = 'block';
        });
        listen(hud.querySelector('#mx-show'), 'click', function () {
          hud.querySelector('#mx-hud').style.display = 'block';
          hud.querySelector('#mx-actions').style.display = 'block';
          stick.style.display = 'block';
          hud.querySelector('#mx-show').style.display = 'none';
        });
        listen(hud.querySelector('#mx-attack'), 'click', function () { if (!S.player.dead) attack(); });
        listen(hud.querySelector('#mx-death-menu'), 'click', function () {
          if (window.PatientZeroCampaign) window.PatientZeroCampaign.show();
          else if (window.__PZ_MIXED_MENU) window.__PZ_MIXED_MENU();
        });
        [['infector', 20], ['runner', 40], ['mutator', 50], ['brute', 60], ['grenade', 5]].forEach(function (pair) {
          listen(hud.querySelector('#mx-' + pair[0]), 'click', function () { mutate(pair[0], pair[1]); });
        });
        ctx.registerResource(function () { disposeState(); }, 'zone3 mixed candidate');
        setView('spawn'); stepWorld(0.016, true); updateCamera(ctx); refreshHud();
      }).catch(function (e) {
        stats.errors.push(String(e && e.message || e)); throw e;
      });
    },
    update: function (dt, ctx) {
      if (!S || S.disposed) return;
      var t0 = performance.now();
      if (!S.frozen) stepWorld(Math.min(dt, 0.05), false);
      updateCamera(ctx);
      var ms = performance.now() - t0;
      S.updateMsEma = S.updateMsEma ? S.updateMsEma * 0.92 + ms * 0.08 : ms;
      S.frames++; S.fpsT += dt;
      if (S.fpsT >= 0.5) {
        S.fps = Math.round(S.frames / S.fpsT); S.frames = 0; S.fpsT = 0; refreshHud();
      }
    },
    cleanup: function () { stats.cleanups++; stats.active = false; disposeState(); S = null; },
    diagnostics: function () {
      if (!S) return { zone: 'procedural-zone3-mixed', demo: true, over: false, totalHumans: 150, manifest: MANIFEST, active: false };
      var c = counts();
      return { zone: 'procedural-zone3-mixed', demo: true, over: S.player.dead || c.humans <= 0, dead: !!S.player.dead,
        totalHumans: c.humans, manifest: MANIFEST, active: true,
        infected: c.infected, threat: threatLevel(), playerHp: S.player.hp,
        biomass: S.player.biomass, tier: S.cu.stats, fps: S.fps };
    },
    testHooks: function () {
      return {
        manifest: function () { return MANIFEST; },
        state: function () {
          if (!S) return null;
          var c = counts(), mapMeshes = 0, mapNodes = 0;
          S.world.root.traverse(function (o) { mapNodes++; if (o.isMesh) mapMeshes++; });
          return { counts: c, threat: threatLevel(), severe: severeActive(),
            colliders: S.world.colliders.length, mapNodes: mapNodes, mapMeshes: mapMeshes,
            mapRootChildren: S.world.root.children.length,
            player: { x: +S.player.x.toFixed(2), z: +S.player.z.toFixed(2), hp: S.player.hp, dead: !!S.player.dead, biomass: S.player.biomass },
            spawn: S.map.PLAYER_SPAWN, tier: S.cu.stats, shadowMode: S.shadowMode,
            vehicles: S.vehicles.map(function (v) { return { role: v.role, kind: v.kind, scale: v.scale, x: +v.x.toFixed(1), z: +v.z.toFixed(1) }; }),
            shotsFired: S.shotsFired, shotsHit: S.shotsHit, zombieDeaths: S.zombieDeaths,
            infections: S.infections, mutations: S.mutations,
            mapCull: S.mapCull ? { meshesIn: S.mapCull.meshesIn, meshesOut: S.mapCull.meshesOut,
              trisIn: S.mapCull.trisIn, trisOut: S.mapCull.trisOut, cell: S.mapCull.cell,
              visibleNow: S.mapCull.visibleNow, castersNow: S.mapCull.castersNow } : null,
            camera: (function () { var c = S.ctx.camera, lc = legacyCam();
              return { fov: c.fov, near: c.near, far: c.far,
                pos: c.position.toArray().map(function (v) { return +v.toFixed(2); }),
                legacyDist: lc.dist, legacyH: lc.h, lookahead: 1.2, zoom: S.player.camZoom }; })(),
            legacyZombies: S.legacyZombies,
            zombieClasses: (function () { var c = {}; S.records.forEach(function (r) {
              if (r.state === 'infected') c[r.mutation] = (c[r.mutation] || 0) + 1; }); return c; })(),
            postsMoved: S.records.filter(function (r) { return r.postMoved; })
              .map(function (r) { return { role: r.role, moved: r.postMoved,
                from: r.postOriginal, to: { x: +r.x.toFixed(2), z: +r.z.toFixed(2) } }; }),
            blockedAtPost: S.records.filter(function (r) {
              return r.kind === 'static' && S.map.isBlockedByColliders(r.x, r.z, 0.35, S.world.colliders);
            }).length,
            hudText: S.hud.textContent.replace(/\s+/g, ' ').trim() };
        },
        setView: function (v) { setView(v); if (S) { stepWorld(0.016, true); updateCamera(S.ctx); } return v; },
        freeze: function (on) { if (S) S.frozen = on !== false; return S ? S.frozen : null; },
        damagePlayer: function (amount) { if (!S) return null; S.player.hp = Math.max(0, S.player.hp - Math.max(0, Number(amount) || 0)); if (S.player.hp <= 0) endPlayerRun(); return { hp: S.player.hp, dead: !!S.player.dead, frozen: S.frozen }; },
        renderInfo: function () {
          if (!S) return null;
          var r = S.ctx.renderer;
          r.info.reset(); r.render(S.ctx.scene, S.ctx.camera);
          return { calls: r.info.render.calls, triangles: r.info.render.triangles,
            geometries: r.info.memory.geometries, textures: r.info.memory.textures,
            pixelRatio: r.getPixelRatio(), tier: S.cu.stats, view: S.view };
        },
        stepSim: function (seconds, dt) {
          if (!S) return null;
          dt = dt || 1 / 30;
          var before = S.records.map(function (r) { return { x: r.x, z: r.z }; });
          for (var i = 0; i < Math.round(seconds / dt); i++) stepWorld(dt, true);
          var moved = 0, maxDisp = 0;
          S.records.forEach(function (r, j) {
            var d = Math.hypot(r.x - before[j].x, r.z - before[j].z);
            if (d > 0.5) moved++; if (d > maxDisp) maxDisp = d;
          });
          return { seconds: seconds, movedRecords: moved, maxDisplacement: +maxDisp.toFixed(2),
            counts: counts(), tier: S.cu.stats, shotsFired: S.shotsFired };
        },
        teleportPlayer: function (x, z) {
          if (!S) return null;
          S.player.x = x; S.player.z = z; S.player.overview = false;
          cullMapMeshes(S); stepWorld(0.016, true); updateCamera(S.ctx);
          return { x: x, z: z };
        },
        drivePlayer: function (dx, dz, seconds, dt) {
          if (!S) return null;
          dt = dt || 1 / 30;
          var len = Math.hypot(dx, dz) || 1, start = { x: S.player.x, z: S.player.z };
          for (var i = 0; i < Math.round(seconds / dt); i++)
            movePlayer(dx / len, dz / len, 7, dt);
          stepWorld(0.016, true); updateCamera(S.ctx);
          return { start: start, end: { x: S.player.x, z: S.player.z },
            displacement: Math.hypot(S.player.x - start.x, S.player.z - start.z),
            blockedHere: S.map.isBlockedByColliders(S.player.x, S.player.z, 0.45, S.world.colliders),
            walkableHere: S.map.isInsideWalkableArea(S.player.x, S.player.z),
            zone: (S.map.detectZoneAt(S.player.x, S.player.z) || {}).id };
        },
        collisionProbe: function (x, z) {
          if (!S) return null;
          return { blocked: S.map.isBlockedByColliders(x, z, 0.45, S.world.colliders),
            walkable: S.map.isInsideWalkableArea(x, z),
            insideBase: S.map.isPointInsideBase(x, z),
            zone: (S.map.detectZoneAt(x, z) || {}).id };
        },
        attack: function () { return attack(); },
        mutate: function (kind) {
          var costs = { infector: 20, runner: 40, mutator: 50, brute: 60, grenade: 5 };
          return mutate(kind, costs[kind]);
        },
        giveBiomass: function (n) { if (S) S.player.biomass = Math.min(100, S.player.biomass + n); return S ? S.player.biomass : null; },
        poseShowcase: function () {
          if (!S) return null;
          var picks = {};
          S.records.forEach(function (r) {
            if (!picks[r.role] && (r.role === 'soldier' || r.role === 'mp' || r.role === 'sergeant')) picks[r.role] = r;
          });
          Object.keys(picks).forEach(function (k) { picks[k].poseMode = 'aim'; picks[k].moving = false; });
          var c = picks.soldier || picks.mp;
          S.player.x = c.x; S.player.z = c.z; S.player.overview = false;
          S.player.camYaw = c.yaw + Math.PI; S.player.camZoom = 0.42;
          for (var i = 0; i < 45; i++) stepWorld(1 / 30, true);
          updateCamera(S.ctx);
          return Object.keys(picks).map(function (k) {
            return { role: k, x: +picks[k].x.toFixed(1), z: +picks[k].z.toFixed(1), poseMode: picks[k].poseMode };
          });
        },
        setShadows: function (mode) {
          if (!S) return null;
          S.shadowMode = mode;
          CrossUnit.configureShadows(S.ctx.renderer, S.sun, mode, S.player);
          return mode;
        },
        setSeed: function (n) { rngState = n >>> 0; return rngState; },
        zombieList: function () { return S.records.filter(function (r) { return r.state === 'infected'; })
          .map(function (r) { return { cls: r.mutation, x: +r.x.toFixed(2), z: +r.z.toFixed(2), hp: r.hp, legacy: !!r.legacyMesh }; }); },
        templateStats: function () {
          if (!S) return null;
          var out = {}, totalTris = 0;
          Object.keys(S.templates).forEach(function (k) {
            var t = S.templates[k];
            out[k] = { nearGroups: t.near.length, distantGroups: t.distant.length,
              nearTris: t.nearTris, distantTris: t.distantTris, visibleParts: t.visibleParts };
            totalTris += t.nearTris + t.distantTris;
          });
          // Offline precompute size estimate: non-indexed verts,
          // pos+normal+uv+color = 11 float32/vert, base64 +33%.
          var rawBytes = totalTris * 3 * 11 * 4;
          return { templates: out, totalTemplateTris: totalTris,
            precomputeRawBytes: rawBytes,
            precomputeBase64Bytes: Math.round(rawBytes * 4 / 3) };
        },
        scaleMeasurements: function () {
          if (!S) return null;
          var THREE = window.THREE;
          function bbox(root, scale) {
            root.updateMatrixWorld(true);
            var b = new THREE.Box3().setFromObject(root), sz = b.getSize(new THREE.Vector3());
            var v = Array.isArray(scale) ? scale : [scale||1,scale||1,scale||1];
            return { x: +(sz.x*v[0]).toFixed(3), y: +(sz.y*v[1]).toFixed(3), z: +(sz.z*v[2]).toFixed(3),
              length: +Math.max(sz.x*v[0], sz.z*v[2]).toFixed(3) };
          }
          var parked = S.world.colliders.filter(function(c){return /jeep|suv|truck|van|tanker/i.test(c.id||'');})
            .map(function(c){return {id:c.id, w:+(c.halfW*2).toFixed(2), d:+(c.halfD*2).toFixed(2)};});
          return {
            footprint: { w: S.map.BASE_WIDTH_M, d: S.map.BASE_DEPTH_M, baseScale: S.map.BASE_SCALE, spawn: S.map.PLAYER_SPAWN },
            officer: bbox(S.templates.mp.handle.root, 1),
            unarmed: bbox(S.templates.unarmed.handle.root, 1),
            player: bbox(S.playerHandle.root, 1),
            jeepNative: bbox(S.templates.jeep.handle.root, 1),
            suvNative: bbox(S.templates.suv.handle.root, 1),
            jeepScaled: bbox(S.templates.jeep.handle.root, [0.531,0.649,0.621]),
            suvScaled: bbox(S.templates.suv.handle.root, [0.671,0.690,0.625]),
            parkedColliders: parked,
            scaleRefFigures: S.map.SCALE_REF_FIGURES
          };
        },
        combatSim: function (seconds, dt) {
          // Scripted active player: chase nearest human, attack in
          // range, retreat-heal pause when hp < 35. Real step code.
          if (!S) return null;
          dt = dt || 1 / 30;
          var hpMin = S.player.hp, deathAt = null;
          for (var i = 0; i < Math.round(seconds / dt); i++) {
            var best = null, bd = 1e9;
            S.records.forEach(function (r) {
              if (r.state !== 'human') return;
              var d = Math.hypot(r.x - S.player.x, r.z - S.player.z);
              if (d < bd) { bd = d; best = r; }
            });
            if (best && S.player.hp > 0) {
              if (bd <= LEG.infectRange + 0.5) attack();
              else if (S.player.hp >= 35 || bd < 8) {
                movePlayer((best.x - S.player.x) / bd, (best.z - S.player.z) / bd, LEG.playerSpeed, dt); S.player.moving = true; S.player.walk += dt * 10;
                S.player.camYaw = S.player.yaw;
              }
            }
            stepWorld(dt, true);
            if (S.player.hp < hpMin) hpMin = S.player.hp;
            if (S.player.hp <= 0 && deathAt === null) deathAt = +(i * dt).toFixed(1);
          }
          updateCamera(S.ctx);
          return { seconds: seconds, counts: counts(), threat: threatLevel(),
            severe: severeActive(), playerHp: Math.round(S.player.hp), hpMin: Math.round(hpMin),
            deathAtSec: deathAt, biomass: S.player.biomass,
            shotsFired: S.shotsFired, shotsHit: S.shotsHit,
            hitRate: S.shotsFired ? +(S.shotsHit / S.shotsFired).toFixed(3) : 0,
            infections: S.infections, zombieDeaths: S.zombieDeaths,
            tier: S.cu.stats };
        },
        cpuTiming: function (iterations) {
          if (!S) return null;
          iterations = iterations || 60;
          var t0 = performance.now();
          for (var i = 0; i < iterations; i++) stepWorld(1 / 30, true);
          var total = performance.now() - t0;
          return { iterations: iterations, msPerUpdate: total / iterations };
        }
      };
    }
  };

  function counts() {
    if (S._countsCache && S._countsFrame === S.frame) return S._countsCache;
    var c = { unarmed: 0, mp: 0, soldier: 0, sergeant: 0, humans: 0, infected: 0, dead: 0 };
    S.records.forEach(function (r) {
      if (r.state === 'human') { c[r.role]++; c.humans++; }
      else if (r.state === 'infected') c.infected++;
      else c.dead++;
    });
    S._countsCache = c; S._countsFrame = S.frame;
    return c;
  }
  function threatLevel() {
    var inf = counts().infected;
    return inf >= 40 ? 4 : inf >= 30 ? 3 : inf >= 20 ? 2 : inf >= 10 ? 1 : 0;
  }
  function severeActive() { return counts().infected >= 83; } // >=55% of 150
  function biomassGain(role, elite) { return bioValue(role, elite !== false); }

  function infect(r, elite) {
    if (r.state !== 'human') return false;
    r.state = 'infected'; r.poseMode = 'walk'; r.mutation = 'standard';
    r.hp = LEG.hp.standard; r.maxhp = LEG.hp.standard;
    r.atkCd = 0; r.lungeCd = 0; r.lungeT = 0; r.walk = rng() * 6;
    r.grenadeCd = 1.5 + rng() * 1.2; r.chaseT = 0; r.mutateCd = 0;
    removeLegacyZombie(r);
    S.player.biomass = Math.min(100, S.player.biomass + bioValue(r.role, elite !== false));
    S.infections++; S._countsCache = null;
    return true;
  }
  function attack() {
    if (!S || S.player.attackCd > 0) return { ok: false, reason: 'cooldown' };
    var best = null, bd = LEG.infectRange + 0.63; // legacy 72u + human r
    S.records.forEach(function (r) {
      if (r.state !== 'human') return;
      var d = Math.hypot(r.x - S.player.x, r.z - S.player.z);
      if (d < bd) { bd = d; best = r; }
    });
    if (!best) return { ok: false, reason: 'no human in infect range' };
    S.player.attackCd = LEG.infectCd;
    infect(best, true); refreshHud();
    return { ok: true, role: best.role, dist: +bd.toFixed(2), counts: counts(), biomass: S.player.biomass };
  }
  function throwGrenade(x, z, tx, tz, byPlayer) {
    // Legacy: burst radius 96u=4.32m + lingering gas cloud 4.5 s.
    var cloud = { x: tx, z: tz, t: 0, dur: LEG.gasDur, byPlayer: byPlayer, tick: 0 };
    var disc = new THREE.Mesh(new THREE.CircleGeometry(LEG.grenadeRadius, 28),
      new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.28,
        depthWrite: false, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; disc.position.set(tx, 0.12, tz);
    disc.renderOrder = 3; S.ctx.scene.add(disc); cloud.mesh = disc;
    S.gasClouds.push(cloud);
    gasTick(cloud, true);
  }
  function gasTick(cloud, burst) {
    var n = 0;
    S.records.forEach(function (r) {
      if (r.state === 'human' &&
          Math.hypot(r.x - cloud.x, r.z - cloud.z) <= LEG.grenadeRadius &&
          infect(r, cloud.byPlayer)) n++;
    });
    return n;
  }
  function mutate(kind, cost) {
    if (!S) return { ok: false };
    if (kind === 'grenade') {
      if (S.player.grenadeCd > 0) return { ok: false, reason: 'cooldown' };
      if (S.player.biomass < LEG.grenadeCost)
        return { ok: false, reason: 'biomass', biomass: S.player.biomass, cost: LEG.grenadeCost };
      S.player.biomass -= LEG.grenadeCost; S.player.grenadeCd = LEG.grenadeCd;
      var tx = S.player.x + Math.sin(S.player.yaw) * LEG.grenadeThrow;
      var tz = S.player.z + Math.cos(S.player.yaw) * LEG.grenadeThrow;
      throwGrenade(S.player.x, S.player.z, tx, tz, true);
      refreshHud();
      return { ok: true, kind: kind, biomass: S.player.biomass };
    }
    if (S.player.biomass < cost) return { ok: false, reason: 'biomass', biomass: S.player.biomass, cost: cost };
    // Legacy tryMutate: nearest STANDARD zombie inside infect ring.
    var best = null, bd = LEG.infectRange;
    S.records.forEach(function (r) {
      if (r.state !== 'infected' || r.mutation !== 'standard') return;
      var d = Math.hypot(r.x - S.player.x, r.z - S.player.z);
      if (d <= bd) { bd = d; best = r; }
    });
    if (!best) return { ok: false, reason: 'no standard zombie in ring' };
    S.player.biomass -= cost;
    setZombieClass(best, kind);
    S.mutations++; refreshHud();
    return { ok: true, kind: kind, role: best.role, biomass: S.player.biomass };
  }
  function setZombieClass(r, kind) {
    removeLegacyZombie(r);
    r.mutation = kind; r.hp = LEG.hp[kind]; r.maxhp = LEG.hp[kind];
    r.atkCd = 0; r.grenadeCd = 1.5 + rng() * 1.2; r.chaseT = 0;
    r.mutateCd = 0; r.mutateAnimT = 0; r.smashCd = 0.4;
  }
  function removeLegacyZombie(r) {
    if (r.legacyMesh) {
      S.ctx.scene.remove(r.legacyMesh);
      if (r.legacyMesh.userData.mutatorCtrl) r.legacyMesh.userData.mutatorCtrl.dispose();
      r.legacyMesh = null; r.legacyActive = false;
    }
  }

  function movePlayer(dirX, dirZ, speed, dt) {
    var map = S.map, p = S.player;
    var nx = p.x + dirX * speed * dt, nz = p.z + dirZ * speed * dt;
    if (map.isInsideWalkableArea(nx, p.z)) p.x = nx; else p.blockedEvents++;
    if (map.isInsideWalkableArea(p.x, nz)) p.z = nz; else p.blockedEvents++;
    if (map.isBlockedByColliders(p.x, p.z, 0.45, S.world.colliders)) {
      var pos = { x: p.x, z: p.z };
      map.resolvePlayerCollisions(pos, 0.45, S.world.colliders);
      if (map.isInsideWalkableArea(pos.x, pos.z)) { p.x = pos.x; p.z = pos.z; }
      p.blockedEvents++;
    }
    p.yaw = Math.atan2(dirX, dirZ);
  }

  function nearestHuman(x, z) {
    var best = null, bd = 1e9;
    S.records.forEach(function (h) {
      if (h.state !== 'human') return;
      var d = Math.hypot(h.x - x, h.z - z);
      if (d < bd) { bd = d; best = h; }
    });
    return { h: best, d: bd };
  }
  function moveZombie(r, tx, tz, speed, dt) {
    var dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz);
    if (d < 0.01) { r.moving = false; return; }
    // separation from nearby zombies (legacy zombieSeparation, simplified)
    var sx = 0, sz = 0;
    S.records.forEach(function (o) {
      if (o === r || o.state !== 'infected') return;
      var ox = r.x - o.x, oz = r.z - o.z, od = Math.hypot(ox, oz);
      if (od > 0.01 && od < 1.1) { sx += ox / od * (1.1 - od); sz += oz / od * (1.1 - od); }
    });
    var ux = dx / d + sx * 0.85, uz = dz / d + sz * 0.85;
    var ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    var nx = r.x + ux * speed * dt, nz = r.z + uz * speed * dt;
    if (!S.map.isBlockedByColliders(nx, r.z, 0.35, S.world.colliders)) r.x = nx;
    if (!S.map.isBlockedByColliders(r.x, nz, 0.35, S.world.colliders)) r.z = nz;
    r.yaw = turnToward(r.yaw, Math.atan2(dx, dz), dt * 5);
    r.moving = true; r.walk = (r.walk || 0) + dt * 9;
  }
  function chooseMutatorClass(r) {
    // Legacy chooseMutatorClass thresholds (units x 0.045).
    var bd = { soldier: 1e9, mp: 1e9, unarmed: 1e9 };
    S.records.forEach(function (h) {
      if (h.state !== 'human') return;
      var d = Math.hypot(h.x - r.x, h.z - r.z);
      var k = h.role === 'soldier' || h.role === 'sergeant' ? 'soldier'
        : h.role === 'mp' ? 'mp' : 'unarmed';
      if (d < bd[k]) bd[k] = d;
    });
    if (bd.soldier <= 260 * LEG.scale) return 'brute';
    if (bd.mp <= 240 * LEG.scale && bd.mp <= bd.soldier) return 'runner';
    if (bd.unarmed <= 320 * LEG.scale && bd.unarmed < bd.mp && bd.unarmed < bd.soldier) return 'infector';
    if (bd.soldier <= bd.mp && bd.soldier <= bd.unarmed && bd.soldier < 1e8) return 'brute';
    if (bd.mp <= bd.unarmed && bd.mp < 1e8) return 'runner';
    return 'infector';
  }
  function stepZombie(r, dt) {
    // LEGACY updateZombies adapted to Zone 3 records/map colliders.
    // Exact: speeds, contact infect unarmed, armed infHits>=4
    // (standard/infector 1, runner 2), brute dmg34, mutator cycle,
    // infector grenades, runner tireless+leap, standard lunge.
    // Adapted: no vehicles-as-targets except brute vs patrol vehicle,
    // no panic/sound/bursts, collider slide instead of corner pathing.
    var cls = r.mutation || 'standard';
    r.atkCd = Math.max(0, (r.atkCd || 0) - dt);
    if (cls === 'mutator') {
      r.mutateCd = Math.max(0, (r.mutateCd || 0) - dt);
      if (r.mutateAnimT > 0) {
        var mt = r.mutateTarget;
        if (!mt || mt.state !== 'infected' || mt.mutation !== 'standard') {
          r.mutateAnimT = 0; r.mutateTarget = null;
        } else {
          r.yaw = turnToward(r.yaw, Math.atan2(mt.x - r.x, mt.z - r.z), dt * 5);
          if (Math.hypot(mt.x - r.x, mt.z - r.z) > 62 * LEG.scale)
            moveZombie(r, mt.x, mt.z, LEG.speed.mutator, dt);
          r.mutateAnimT -= dt;
          if (r.mutateAnimT <= 0) {
            setZombieClass(mt, chooseMutatorClass(r));
            r.mutateCd = 4.0; r.mutateTarget = null;
          }
          return;
        }
      }
      var std = null, sd = 1e9;
      S.records.forEach(function (o) {
        if (o === r || o.state !== 'infected' || o.mutation !== 'standard') return;
        var d = Math.hypot(o.x - r.x, o.z - r.z);
        if (d < sd) { sd = d; std = o; }
      });
      if (std) {
        if (sd <= 54 * LEG.scale && r.mutateCd <= 0) {
          r.mutateTarget = std; r.mutateAnimT = 1.15; r.moving = false;
        } else if (sd > 54 * LEG.scale) moveZombie(r, std.x, std.z, LEG.speed.mutator, dt);
        else r.moving = false;
      } else {
        var pd = Math.hypot(S.player.x - r.x, S.player.z - r.z);
        if (pd > 140 * LEG.scale) moveZombie(r, S.player.x, S.player.z, LEG.speed.mutator, dt);
        else r.moving = false;
      }
      return;
    }
    if (cls === 'infector') {
      r.grenadeCd = (r.grenadeCd || 0) - dt;
      if (r.grenadeCd <= 0) {
        var nh = nearestHuman(r.x, r.z);
        if (nh.h && nh.d <= 380 * LEG.scale && nh.d > LEG.grenadeRadius) {
          r.grenadeCd = 3.0;
          throwGrenade(r.x, r.z, nh.h.x, nh.h.z, false);
        } else r.grenadeCd = 0.35;
      }
    }
    if (cls === 'brute') {
      r.smashCd = (r.smashCd || 0) - dt;
      var veh = null, vd = 1e9;
      S.vehicles.forEach(function (v) {
        if (v.kind !== 'vehicle' || v.wrecked) return;
        var d = Math.hypot(v.x - r.x, v.z - r.z);
        if (d < vd) { vd = d; veh = v; }
      });
      var nh2 = nearestHuman(r.x, r.z);
      if (veh && vd <= 175 * LEG.scale && vd < nh2.d * 1.25) {
        if (vd > 2.6) moveZombie(r, veh.x, veh.z, LEG.speed.bruteMid, dt);
        else if (r.smashCd <= 0) {
          r.smashCd = 0.8; veh.hp = (veh.hp == null ? 390 : veh.hp) - 130;
          if (veh.hp <= 0) { veh.wrecked = true; veh.speed = 0; }
        }
        return;
      }
    }
    var tgt = nearestHuman(r.x, r.z);
    if (!tgt.h) {
      var pdp = Math.hypot(S.player.x - r.x, S.player.z - r.z);
      if (pdp > 120 * LEG.scale) moveZombie(r, S.player.x, S.player.z, LEG.speed[cls] * 0.8, dt);
      else r.moving = false;
      return;
    }
    var h = tgt.h, d = tgt.d;
    var sp = LEG.speed[cls];
    if (cls === 'standard') {
      sp = LEG.speed.standardChase;
      r.lungeCd = Math.max(0, (r.lungeCd || 0) - dt);
      r.lungeT = Math.max(0, (r.lungeT || 0) - dt);
      if (d < 54 * LEG.scale && d > 1.1 && r.lungeCd <= 0 && r.lungeT <= 0) {
        r.lungeT = 0.28; r.lungeCd = 2.2;
      }
      if (r.lungeT > 0) sp = LEG.speed.standardLunge;
    }
    if (cls === 'runner') {
      if (r.chaseTarget === h) r.chaseT = Math.min(12, (r.chaseT || 0) + dt);
      else { r.chaseTarget = h; r.chaseT = 0; }
      sp = LEG.speed.runner * (1 + Math.min(0.55, r.chaseT * 0.07));
      r.leapT = Math.max(0, (r.leapT || 0) - dt);
      if (d < 130 * LEG.scale && r.leapT <= 0 && d > 1.2) r.leapT = 0.5;
      if (r.leapT > 0) sp = LEG.speed.runnerLeap;
    }
    if (cls === 'brute')
      sp = d > 210 * LEG.scale ? LEG.speed.bruteFar : d > 90 * LEG.scale ? LEG.speed.bruteMid : LEG.speed.brute;
    var touch = 1.15;
    if (d > touch) { moveZombie(r, h.x, h.z, sp, dt); d = Math.hypot(h.x - r.x, h.z - r.z); }
    if (d <= touch + 0.35) {
      r.yaw = turnToward(r.yaw, Math.atan2(h.x - r.x, h.z - r.z), dt * 5);
      if (h.role === 'unarmed') {
        infect(h, cls !== 'standard');
      } else if (r.atkCd <= 0) {
        if (cls === 'brute') {
          r.atkCd = 0.8; h.hp -= 34;
          if (h.hp <= 0) { h.state = 'dead'; S._countsCache = null; }
        } else {
          r.atkCd = cls === 'runner' ? 0.65 : 0.75;
          h.infHits = (h.infHits || 0) + (cls === 'runner' ? 2 : 1);
          if (h.infHits >= 4) infect(h, cls !== 'standard');
        }
      }
    }
  }
  function syncLegacyZombies(dt) {
    // Exact legacy meshes for near zombies (cap 14), derived tinted
    // instances beyond. Player always legacy.
    var active = 0;
    var sorted = S.records.filter(function (r) { return r.state === 'infected'; })
      .sort(function (a, b) {
        return Math.hypot(a.x - S.player.x, a.z - S.player.z) -
               Math.hypot(b.x - S.player.x, b.z - S.player.z);
      });
    sorted.forEach(function (r) {
      var d = Math.hypot(r.x - S.player.x, r.z - S.player.z);
      var want = d <= 24 && active < 14;
      if (want && !r.legacyMesh) {
        r.legacyMesh = window.PZLegacy.makeZombie(r.mutation || 'standard');
        r.legacyMesh.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
        var hb = window.PZLegacy.makeHpBar(r.mutation === 'brute' ? 2.4 : 1.2);
        hb.position.y = r.mutation === 'brute' ? 3.2 : 2.2;
        r.legacyMesh.add(hb); r.hpBar = hb;
        S.ctx.scene.add(r.legacyMesh);
      }
      if (!want && r.legacyMesh && d > 28) removeLegacyZombie(r);
      r.legacyActive = !!r.legacyMesh;
      if (r.legacyMesh) {
        active++;
        r.legacyMesh.position.set(r.x, 0, r.z);
        r.legacyMesh.rotation.y = r.yaw;
        if (r.legacyMesh.userData.mutatorCtrl) {
          r.legacyMesh.userData.mutatorCtrl.update(
            r.mutateAnimT > 0 ? 'MUTATION_TWO_HAND' : 'IDLE',
            S.simT, dt, r.walk || 0, !!r.moving);
        } else {
          window.PZLegacy.animatePerson(r.legacyMesh, r.walk || 0, r.moving ? 1 : 0.12);
        }
        if (r.hpBar) window.PZLegacy.setHpBar(r.hpBar,
          Math.max(0, r.hp / (r.maxhp || 20)), 0x57e389);
      }
    });
    S.records.forEach(function (r) {
      if (r.state !== 'infected' && r.legacyMesh) removeLegacyZombie(r);
    });
    S.legacyZombies = active;
  }
  function stepRecord(r, dt) {
    if (r.state === 'dead') { r.moving = false; return; }
    if (r.state === 'infected') { stepZombie(r, dt); return; }
    // Legacy civilian panic/flee after outbreak: flee zombie <210u,
    // player <150u, speed 62u x2.35 panicked.
    if (r.role === 'unarmed' && counts().infected > 0) {
      var threat = null, td = 210 * LEG.scale;
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var d = Math.hypot(z.x - r.x, z.z - r.z);
        if (d < td) { td = d; threat = z; }
      });
      var pd = Math.hypot(S.player.x - r.x, S.player.z - r.z);
      var flee = threat || (pd < 150 * LEG.scale ? S.player : null);
      if (flee) {
        var fx = r.x - flee.x, fz = r.z - flee.z, fl = Math.hypot(fx, fz) || 1;
        var fs = 62 * LEG.scale * 2.35;
        var fnx = r.x + fx / fl * fs * dt, fnz = r.z + fz / fl * fs * dt;
        if (!S.map.isBlockedByColliders(fnx, r.z, 0.35, S.world.colliders)) r.x = fnx;
        if (!S.map.isBlockedByColliders(r.x, fnz, 0.35, S.world.colliders)) r.z = fnz;
        r.yaw = turnToward(r.yaw, Math.atan2(fx, fz), dt * 5);
        r.moving = true; return;
      }
    }
    if (r.kind === 'static' || r.poseMode === 'aim') { r.moving = false; return; }
    r.arcDist += r.speed * dt;
    var p = posAtArc(r.arc, r.arcDist - r.back);
    var rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
    var nx2 = p.x + rx * r.lateral, nz2 = p.z + rz * r.lateral;
    if (!S.map.isBlockedByColliders(nx2, nz2, 0.35, S.world.colliders)) { r.x = nx2; r.z = nz2; }
    else { r.x = p.x; r.z = p.z; }
    r.yaw = turnToward(r.yaw, p.yaw, dt * 2.4);
    r.moving = true;
  }

  // LOS staging approximation: segment vs oriented collider boxes
  // (sampled). Tall colliders only (halfW+halfD > 1.2) so low barriers
  // do not block shots. Not legacy raycast — labelled approximation.
  function losClear(x1, z1, x2, z2) {
    var steps = 12;
    for (var i = 2; i < steps - 1; i++) {
      var t = i / steps;
      var x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
      var cols = S.world.colliders;
      for (var j = 0; j < cols.length; j++) {
        var c = cols[j];
        if (c.halfW + c.halfD < 1.2) continue;
        var dx = x - c.cx, dz = z - c.cz;
        if (dx * dx + dz * dz > (c.halfW + c.halfD + 2) * (c.halfW + c.halfD + 2)) continue;
        var cos = Math.cos(c.rotY), sin = Math.sin(c.rotY);
        var lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
        if (Math.abs(lx) < c.halfW && Math.abs(lz) < c.halfD) return false;
      }
    }
    return true;
  }
  function endPlayerRun() {
    if (!S || S.player.dead) return;
    S.player.hp = 0; S.player.dead = true; S.frozen = true;
    S.player.moving = false; S.joy.active = false; S.joy.x = 0; S.joy.y = 0;
    S.keys = {};
    if (S.hud) { var overlay = S.hud.querySelector('#mx-death'); if (overlay) overlay.style.display = 'flex'; }
    refreshHud();
  }

  function stepCombat(dt) {
    // LOCKED legacy damage/cadence: MP 3 dmg every 0.50 s; soldier
    // 5 rounds x 5 dmg (0.095 s burst spacing, 1.35 s next-burst cooldown);
    // jeep gunner 6 rounds x 6 dmg (0.065 s spacing, 1.35 s cooldown).
    // Severe is the legacy 55% conversion threshold, NOT a fire-rate buff.
    // Ranges are legacy units x 0.045 m: MP 8.10 m, soldier 8.775 m,
    // jeep 10.575 m. Sergeant excluded (rules undefined, visual only).
    // STAGING safety layer: distance accuracy, sampled collider LOS,
    // 0.9/1.1 s acquisition delay, max 2+threat concurrent foot shooters
    // (cap 6), closest target shared between player and infected horde.
    // These safety layers are approximations; legacy projectiles use
    // building LOS + spread, and are not hitscan. Infected HP remains staged.
    var threat = threatLevel();
    if (counts().infected === 0 || S.player.hp <= 0 || S.player.dead) {
      if (S.player.hp <= 0) endPlayerRun();
      S.records.forEach(function (r) {
        if (r.state === 'human' && r.poseMode === 'aim')
          r.poseMode = r.kind === 'static' ? 'idle' : 'walk';
        r.acquireT = 0;
      });
      return;
    }
    var cap = Math.min(6, 2 + threat);
    var candidates = [];
    S.records.forEach(function (r) {
      if (r.state !== 'human' || (r.role !== 'mp' && r.role !== 'soldier')) return;
      var range = (r.role === 'mp' ? 180 : 195) * LEG.scale; // legacy fireRange police180/mil195u
      // Legacy target priority: nearest among Patient Zero and the horde.
      var target = S.player, td = Math.hypot(S.player.x - r.x, S.player.z - r.z);
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var d = Math.hypot(z.x - r.x, z.z - r.z);
        if (d < td) { td = d; target = z; }
      });
      if (td > range) target = null;
      if (!target) {
        r.poseMode = r.kind === 'static' ? 'idle' : 'walk'; r.acquireT = 0; return;
      }
      candidates.push({ r: r, target: target, d: td, range: range });
    });
    candidates.sort(function (a, b) { return a.d - b.d; });
    var active = candidates.slice(0, cap);
    var activeSet = new Set(active.map(function (c) { return c.r; }));
    candidates.forEach(function (c) {
      if (!activeSet.has(c.r)) { // holds aim, does not fire (cap)
        c.r.poseMode = 'aim'; c.r.moving = false;
        c.r.fireT = Math.max(c.r.fireT, 0.35);
      }
    });
    active.forEach(function (c) {
      if (S.player.dead) return;
      var r = c.r, target = c.target;
      r.poseMode = 'aim'; r.moving = false;
      r.yaw = turnToward(r.yaw, Math.atan2(target.x - r.x, target.z - r.z), dt * 4);
      r.acquireT = (r.acquireT || 0) + dt;
      if (r.acquireT < 0.9) return; // reaction delay
      r.fireT -= dt;
      if (r.fireT > 0) return;
      if (!losClear(r.x, r.z, target.x, target.z)) { r.fireT = 0.4; return; }
      // accuracy: 62% point-blank falling to ~24% at max range
      var hitChance = 0.62 - 0.38 * (c.d / c.range);
      if (target !== S.player) hitChance *= 0.8;
      var dmg = r.role === 'mp' ? 3 : 5;
      S.shotsFired++;
      if (rng() < hitChance) {
        S.shotsHit++;
        if (target === S.player) { S.player.hp = Math.max(0, S.player.hp - dmg); if (S.player.hp <= 0) endPlayerRun(); }
        else {
          target.hp -= dmg;
          if (target.hp <= 0 && target.state === 'infected') {
            target.state = 'dead'; S.zombieDeaths++; S._countsCache = null;
          }
        }
      }
      if (r.role === 'mp') r.fireT = 0.5;
      else {
        if (r.burstLeft <= 0) r.burstLeft = 5;
        r.burstLeft--;
        r.fireT = r.burstLeft > 0 ? 0.095 : 1.35;
      }
    });
    S.vehicles.forEach(function (v) {
      if (v.kind !== 'vehicle' || v.role !== 'jeep') return;
      // Legacy gunner selects the nearer of Patient Zero and any zombie.
      var target = S.player, d = Math.hypot(v.x - S.player.x, v.z - S.player.z);
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var zd = Math.hypot(v.x - z.x, v.z - z.z);
        if (zd < d) { d = zd; target = z; }
      });
      if (d <= 235 * LEG.scale && threat >= 2 && S.player.hp > 0) { // legacy jeep range 235u
        if (v.acquireTarget !== target) { v.acquireTarget = target; v.acquireT = 0; }
        v.acquireT = (v.acquireT || 0) + dt;
        if (v.acquireT < 1.1) return;
        v.fireT = (v.fireT || 0) - dt;
        if (v.fireT <= 0) {
          if (!losClear(v.x, v.z, target.x, target.z)) { v.fireT = 0.5; return; }
          if (!v.burstLeft) v.burstLeft = 6;
          S.shotsFired++;
          var hitChance = 0.55 - 0.3 * (d / (235 * LEG.scale));
          if (target !== S.player) hitChance *= 0.8;
          if (rng() < hitChance) {
            S.shotsHit++;
            if (target === S.player) { S.player.hp = Math.max(0, S.player.hp - 6); if (S.player.hp <= 0) endPlayerRun(); }
            else {
              target.hp -= 6;
              if (target.hp <= 0 && target.state === 'infected') {
                target.state = 'dead'; S.zombieDeaths++; S._countsCache = null;
              }
            }
          }
          v.burstLeft--;
          v.fireT = v.burstLeft > 0 ? 0.065 : 1.35;
        }
      } else { v.acquireT = 0; v.acquireTarget = null; }
    });
  }

  function stepWorld(dt, skipInput) {
    if (S.player.dead) return;
    S.frame++; S.simT += dt;
    var p = S.player;
    if (!skipInput) {
      var ix = 0, iz = 0;
      if (S.keys['w'] || S.keys['arrowup']) iz -= 1;
      if (S.keys['s'] || S.keys['arrowdown']) iz += 1;
      if (S.keys['a'] || S.keys['arrowleft']) ix -= 1;
      if (S.keys['d'] || S.keys['arrowright']) ix += 1;
      if (S.joy.active) { ix += S.joy.x; iz += S.joy.y; }
      var len = Math.hypot(ix, iz);
      if (len > 0.12) {
        var fwdX = Math.sin(p.camYaw), fwdZ = Math.cos(p.camYaw);
        var dx = -fwdZ * (ix / len) - fwdX * (iz / len);
        var dz = fwdX * (ix / len) - fwdZ * (iz / len);
        var dl = Math.hypot(dx, dz) || 1;
        movePlayer(dx / dl, dz / dl, LEG.playerSpeed * Math.min(1, len), dt); p.moving = true; p.walk += dt * 10;
        p.overview = false;
      }
      if (S.keys[' ']) attack();
    }
    if (!skipInput && !(S.joy.active || S.keys['w'] || S.keys['a'] || S.keys['s'] || S.keys['d'])) p.moving = false;
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.grenadeCd = Math.max(0, (p.grenadeCd || 0) - dt);
    for (var gi = S.gasClouds.length - 1; gi >= 0; gi--) {
      var gc = S.gasClouds[gi]; gc.t += dt; gc.tick -= dt;
      if (gc.tick <= 0) { gc.tick = 0.5; gasTick(gc, false); }
      if (gc.mesh) gc.mesh.material.opacity = 0.28 * Math.max(0, 1 - gc.t / gc.dur);
      if (gc.t >= gc.dur) {
        S.ctx.scene.remove(gc.mesh); gc.mesh.geometry.dispose(); gc.mesh.material.dispose();
        S.gasClouds.splice(gi, 1);
      }
    }
    p.healT += dt;
    if (p.hp > 0 && !p.dead && p.healT >= 2) { p.healT = 0; p.hp = Math.min(100, p.hp + 2); }
    S.records.forEach(function (r) { stepRecord(r, dt); });
    stepCombat(dt);
    S.vehicles.forEach(function (v) {
      if (v.kind !== 'vehicle') return;
      var wp = v.route.waypoints[v.wpIdx];
      var dx = wp[0] - v.x, dz = wp[1] - v.z, d = Math.hypot(dx, dz);
      if (d < 1.5) v.wpIdx = (v.wpIdx + 1) % v.route.waypoints.length;
      else {
        v.yaw = turnToward(v.yaw, Math.atan2(dx, dz), dt * 1.6);
        v.x += Math.sin(v.yaw) * v.speed * dt;
        v.z += Math.cos(v.yaw) * v.speed * dt;
      }
      v.unit.wrapper.position.set(v.x, 0, v.z);
      v.unit.wrapper.rotation.y = v.yaw;
    });
    S.records.forEach(function (r) {
      r.unit.wrapper.position.set(r.x, 0, r.z);
      r.unit.wrapper.rotation.y = r.yaw;
    });
    S.cu.update(dt, { x: p.x, z: p.z }, S.ctx.camera);
    CrossUnit.tickShadows(S.ctx.renderer, S.sun, S.shadowMode, p, S.frame);
    if (S.frame % 15 === 1) cullMapMeshes(S);
    if (S.world.heliRotor) S.world.heliRotor.rotation.y += dt * 2.2;
    // Player visual + rings.
    S.playerHandle.root.position.set(p.x, 0, p.z);
    S.playerHandle.root.rotation.y = p.yaw;
    window.PZLegacy.animatePerson(S.playerHandle.root, p.walk || 0, p.moving ? 1 : 0.12);
    var pud = S.playerHandle.root.userData;
    if (pud.veinMat) pud.veinMat.emissiveIntensity = 1.6 + Math.sin(S.simT * 3.2) * 0.7;
    syncLegacyZombies(dt);
    S.playerRing.position.set(p.x, 0.06, p.z);
    var m4 = S.ringMatrix, q = S.ringQuaternion, pos = S.ringPosition, scale = S.ringScale;
    var n = 0;
    S.records.forEach(function (r) {
      if (r.state !== 'infected') return;
      pos.set(r.x, 0.05, r.z);
      m4.compose(pos, q, scale);
      S.infRing.setMatrixAt(n++, m4);
    });
    S.infRing.count = n; S.infRing.instanceMatrix.needsUpdate = true;
  }

  function setView(view) {
    if (!S) return;
    var p = S.player, map = S.map;
    S.view = view; p.overview = false; p.camZoom = 1;
    if (worldOverview) worldOverview(false);
    // All gameplay views use Zones 1/2 legacy framing (updateCamera);
    // only the player position / facing differs per view.
    if (view === 'spawn') {
      p.x = map.PLAYER_SPAWN[0]; p.z = map.PLAYER_SPAWN[2];
      p.yaw = Math.PI; p.camYaw = Math.PI;
    } else if (view === 'gate') {
      p.x = 0; p.z = map.s(52); p.camYaw = 0;
    } else if (view === 'parade') {
      p.x = 0; p.z = map.s(22); p.camYaw = Math.PI;
    } else if (view === 'motorpool') {
      p.x = map.s(46); p.z = map.s(30); p.camYaw = Math.PI * 0.75;
    } else if (view === 'crowded') {
      p.x = map.s(-6); p.z = map.s(14); p.camYaw = Math.PI;
    } else if (view === 'overview') {
      p.overview = true; if (worldOverview) worldOverview(true);
    }
    // overview camera sits ~400 m out: far plane must cover it
    if (S.ctx && S.ctx.camera) {
      S.ctx.camera.far = p.overview ? 900 : 320;
      S.ctx.camera.updateProjectionMatrix();
    }
    cullMapMeshes(S);
    if (S.ctx) updateCamera(S.ctx);
  }
  function worldOverview(on) {
    if (S && S.world.setOverviewMode) S.world.setOverviewMode(on);
  }
  function legacyCam() {
    // Zones 1/2 exact (city.js/residential.js third-person):
    // portrait camDist 18.5 camH 14.0; landscape 14.5 / 11.5;
    // lookAt(player.x, 1.0, player.z - 1.2) facing north.
    var portrait = window.innerHeight > window.innerWidth;
    return portrait ? { dist: 18.5, h: 14.0 } : { dist: 14.5, h: 11.5 };
  }
  function updateCamera(ctx) {
    if (!S) return;
    var camera = ctx.camera, p = S.player;
    if (p.overview) {
      camera.position.set(S.map.BASE_CENTER_X_M, 330, S.map.BASE_CENTER_Z_M + 215);
      camera.lookAt(S.map.BASE_CENTER_X_M, 0, S.map.BASE_CENTER_Z_M);
      return;
    }
    var lc = legacyCam(), zoom = p.camZoom || 1;
    var dist = lc.dist * zoom, h = lc.h * zoom;
    // camYaw = facing direction; camera sits opposite, legacy offset.
    camera.position.set(p.x - Math.sin(p.camYaw) * dist, h,
      p.z - Math.cos(p.camYaw) * dist);
    camera.lookAt(p.x + Math.sin(p.camYaw) * 1.2, 1.0,
      p.z + Math.cos(p.camYaw) * 1.2);
  }
  function refreshHud() {
    if (!S) return;
    var c = counts(), h = S.hud;
    function set(id, v) { var e = h.querySelector(id); if (e) e.textContent = v; }
    set('#mx-life', Math.round(S.player.hp));
    set('#mx-bio', S.player.biomass);
    set('#mx-inf', c.infected); set('#mx-horde', c.infected);
    set('#mx-hum', c.humans); set('#mx-threat', threatLevel());
    set('#mx-fps', S.fps + ' FPS');
    var zone = S.map.detectZoneAt(S.player.x, S.player.z);
    set('#mx-zone', zone ? (zone.shortLabel || zone.label || zone.id) : '');
    var renderInfo = S.ctx.renderer && S.ctx.renderer.info && S.ctx.renderer.info.render;
    if (renderInfo) set('#mx-draws', 'DC ' + renderInfo.calls + ' · ' + Math.round(renderInfo.triangles / 1000) + 'k tris');
    if (S.cu.stats) set('#mx-tier', 'N' + S.cu.stats.near + ' D' + S.cu.stats.distant + ' C' + S.cu.stats.culled);
    [['infector', 20], ['runner', 40], ['mutator', 50], ['brute', 60], ['grenade', 5]].forEach(function (pair) {
      var e = h.querySelector('#mx-' + pair[0]);
      if (e) e.style.opacity = S.player.biomass >= pair[1] ? '1' : '0.45';
    });
  }
  function disposeState() {
    if (!S || S.disposed) return;
    S.disposed = true; stats.disposals++;
    var scene = S.ctx.scene;
    S.listeners.forEach(function (l) {
      if (l.target.removeEventListener) l.target.removeEventListener(l.type, l.fn, l.opts);
    });
    if (S.hud && S.hud.parentNode) S.hud.parentNode.removeChild(S.hud);
    S.cu.dispose();
    Object.keys(S.templates).forEach(function (k) { S.templates[k].dispose(); });
    scene.remove(S.playerHandle.root);
    scene.remove(S.playerRing); S.playerRing.geometry.dispose(); S.playerRing.material.dispose();
    scene.remove(S.infRing); S.infRing.dispose();
    S.infRing.geometry.dispose(); S.infRing.material.dispose();
    S.records.forEach(function (r) { removeLegacyZombie(r); });
    S.gasClouds.forEach(function (gc) { scene.remove(gc.mesh); gc.mesh.geometry.dispose(); gc.mesh.material.dispose(); });
    if (S.mapCull) S.mapCull.list.forEach(function (m) { m.geometry.dispose(); });
    if (S.veins) S.veins.children.forEach(function (m) { m.geometry.dispose(); m.material.dispose(); });
    scene.remove(S.world.root);
    if (S.world.dispose) S.world.dispose();
    if (S.textures && S.textures.dispose) S.textures.dispose();
    S.lights.forEach(function (l) { scene.remove(l); });
    scene.remove(S.sun.target);
    if (S.sun.shadow.map) { S.sun.shadow.map.dispose(); S.sun.shadow.map = null; }
  }
})();
