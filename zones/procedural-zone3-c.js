// [JOHNNY FIVE] Zone 3 C candidate — STAGING ONLY, dev route only.
// Canonical Studio map (assets/generated/zone3-map.js, mechanically compiled
// from pz-exact2/map layoutData/routesData/worldBuilders/textures/types)
// + 25 MP officers at Variant C (cell 0.022 m, instanced-merged).
// Completeness: map + 25 MP C ONLY. NOT full 150 population, NOT production
// LOD/population approval, Zone 3 stays hidden live. Absent categories are
// NOT substituted: no placeholder meshes, no skeleton skins, no simplified
// stand-ins. Missing map/builder fails loud.
(function () {
  'use strict';

  // Population manifest preserved as data (canonical POPULATION_TARGET).
  // Present in this candidate: mp 25 (Variant C). Absent: unarmed 90
  // (optimization not approved), soldier 25, sergeant 10 (rules undefined,
  // not invented). Vehicle routes preserved in canonical data; canonical
  // map world includes its own parked/patrol vehicles via worldBuilders.
  var MANIFEST = {
    stagingOnly: true,
    present: { mp: 25, variant: 'C', cellMeters: 0.022 },
    absent: { unarmed: 90, soldier: 25, sergeant: 10 },
    populationTarget: { unarmed: 90, mp: 25, soldier: 25, sergeant: 10, total: 150 },
    vehicleRoutesPreserved: ['veh-mp-perimeter-ring', 'veh-inner-grid-jeep'],
    completeness: 'map + 25 MP C only — NOT full Zone 3 / 150'
  };
  var MP_COUNT = 25;
  var OFFICER_SPEED = 1.45; // m/s, matches builder walk cadence approx.
  var PLAYER_SPEED = 7, PLAYER_SPRINT = 14, PLAYER_RADIUS = 0.45, OFFICER_RADIUS = 0.35;

  var stats = window.__PZ_ZONE3C = window.__PZ_ZONE3C || {
    builds: 0, cleanups: 0, disposals: 0, active: false, errors: []
  };
  var S = null; // per-build state

  function loadScript(src, check, label) {
    if (check()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = src;
      sc.onload = function () {
        if (check()) resolve();
        else reject(new Error(label + ' script loaded but global missing: ' + src));
      };
      sc.onerror = function () { reject(new Error(label + ' script failed to load: ' + src)); };
      document.head.appendChild(sc);
    });
  }
  function angleDiff(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }
  function turnToward(cur, target, maxStep) {
    var d = angleDiff(target, cur);
    if (Math.abs(d) <= maxStep) return target;
    return cur + Math.sign(d) * maxStep;
  }

  function routeArc(route) {
    var pts = route.waypoints, segs = [], total = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      var len = Math.hypot(b.x - a.x, b.z - a.z);
      segs.push({ a: a, b: b, len: len, start: total, nextIdx: (i + 1) % pts.length });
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
        return {
          x: sg.a.x + (sg.b.x - sg.a.x) * t,
          z: sg.a.z + (sg.b.z - sg.a.z) * t,
          nextIdx: sg.nextIdx,
          yaw: Math.atan2(sg.b.x - sg.a.x, sg.b.z - sg.a.z)
        };
      }
    }
    return null;
  }

  function buildOfficerEntities(map) {
    var entities = [];
    var groups = map.ROUTE_GROUPS.filter(function (g) { return g.mp > 0; });
    groups.forEach(function (g) {
      var route = null;
      map.BASE_ROUTES.forEach(function (r) { if (r.id === g.routeId) route = r; });
      if (!route) throw new Error('Zone3C: canonical MP route missing: ' + g.routeId);
      var arc = routeArc(route);
      for (var i = 0; i < g.mp; i++) {
        var p = posAtArc(arc, arc.total * (i / g.mp));
        entities.push({
          kind: 'route', routeId: route.id, route: route,
          x: p.x, z: p.z, yaw: p.yaw, wpIdx: p.nextIdx,
          dwellT: 0, settling: 0, moving: true, phaseCycles: 0.24,
          distWalked: 0, turnTotal: 0, blockedEvents: 0, pose: 'walk'
        });
      }
    });
    var posts = map.buildStaticPosts().filter(function (p) { return p.role === 'mp'; });
    posts.forEach(function (p, i) {
      entities.push({
        kind: 'static', routeId: p.nearestRouteId, postIndex: i,
        x: p.x, z: p.z, yaw: p.yaw, wpIdx: -1,
        dwellT: 0, settling: 0, moving: false, phaseCycles: 0.24,
        distWalked: 0, turnTotal: 0, blockedEvents: 0, pose: p.pose
      });
    });
    if (entities.length !== MP_COUNT) {
      throw new Error('Zone3C: canonical MP allocation = ' + entities.length +
        ', expected 25 (6 perimeter + 4 east-watch + 15 static) — aborting, no fill-in');
    }
    return entities;
  }

  function advanceOfficer(e, handle, dt, moving) {
    handle.advance(dt, 'WALK', !moving);
    if (moving) e.phaseCycles += dt * 0.96; // builder WALK_CYCLES_PER_SEC
  }
  // Bring feet to neutral stride (phase ~0) over real steps, not a snap,
  // except at build time where instant is invisible.
  function neutralize(e, handle, instant) {
    var deltaCycles = (1 - (e.phaseCycles % 1)) % 1;
    if (deltaCycles < 0.02) return 0;
    if (instant) {
      var dtTotal = deltaCycles / 0.96;
      while (dtTotal > 0) { var step = Math.min(0.1, dtTotal); advanceOfficer(e, handle, step, true); dtTotal -= step; }
      return 0;
    }
    return deltaCycles / 0.96; // seconds of settling steps remaining
  }

  function stepOfficer(e, handle, dt, map, colliders) {
    if (e.kind === 'static') { advanceOfficer(e, handle, dt, false); return; }
    if (e.settling > 0) {
      var sdt = Math.min(dt, e.settling);
      advanceOfficer(e, handle, sdt, true);
      e.settling -= sdt;
      e.moving = false;
      return;
    }
    if (e.dwellT > 0) {
      e.dwellT -= dt;
      e.moving = false;
      var wp0 = e.route.waypoints[e.wpIdx];
      if (wp0 && typeof wp0.faceYaw === 'number') {
        var ny = turnToward(e.yaw, wp0.faceYaw, dt * 1.8);
        e.turnTotal += Math.abs(angleDiff(ny, e.yaw)); e.yaw = ny;
      }
      advanceOfficer(e, handle, dt, false);
      return;
    }
    var wp = e.route.waypoints[e.wpIdx];
    var dx = wp.x - e.x, dz = wp.z - e.z;
    var dist = Math.hypot(dx, dz);
    if (dist < 0.6) {
      var dwell = wp.dwellSeconds || 0;
      e.wpIdx = (e.wpIdx + 1) % e.route.waypoints.length;
      if (dwell > 0.3) {
        e.dwellT = dwell;
        e.settling = neutralize(e, handle, false);
        e.moving = false;
        advanceOfficer(e, handle, dt, e.settling > 0);
        if (e.settling > 0) e.settling = Math.max(0, e.settling - dt);
        return;
      }
      wp = e.route.waypoints[e.wpIdx];
      dx = wp.x - e.x; dz = wp.z - e.z; dist = Math.hypot(dx, dz);
      if (dist < 1e-4) { advanceOfficer(e, handle, dt, false); return; }
    }
    var targetYaw = Math.atan2(dx, dz);
    var newYaw = turnToward(e.yaw, targetYaw, dt * 2.4);
    e.turnTotal += Math.abs(angleDiff(newYaw, e.yaw));
    e.yaw = newYaw;
    var step = Math.min(dist, OFFICER_SPEED * dt);
    var nx = e.x + (dx / dist) * step, nz = e.z + (dz / dist) * step;
    // Collision query vs canonical colliders + slide/stop response.
    if (map.isBlockedByColliders(nx, nz, OFFICER_RADIUS, colliders)) {
      var pos = { x: nx, z: nz };
      map.resolvePlayerCollisions(pos, OFFICER_RADIUS, colliders);
      e.blockedEvents++;
      nx = pos.x; nz = pos.z;
    }
    e.distWalked += Math.hypot(nx - e.x, nz - e.z);
    e.x = nx; e.z = nz; e.moving = true;
    advanceOfficer(e, handle, dt, true);
  }

  function makeHud(ctx) {
    var host = document.createElement('div');
    host.id = 'zone3c-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;' +
      'font-family:system-ui,sans-serif;color:#eaf6ff';
    host.innerHTML =
      '<div id="zone3c-hud" style="position:absolute;top:8px;left:8px;max-width:min(92vw,430px);' +
      'background:rgba(8,20,32,.88);border:2px solid #7cc4ff;border-radius:12px;padding:9px 12px;' +
      'font-size:15px;line-height:1.45;pointer-events:auto">' +
      '<b>ZONE 3 — MILITARY BASE (C CANDIDATE, STAGING)</b><br>' +
      '<span id="zone3c-zone">South Gate</span> · MP officers: <b>25</b> (Variant C) · ' +
      '<span id="zone3c-fps">-- FPS</span><br>' +
      '<span style="color:#ffd27c">Absent, not substituted: 90 unarmed, 25 soldier, ' +
      '10 sergeant. Map + 25 MP only — not full 150.</span><br>' +
      '<span style="font-size:13px">WASD/arrows or joystick move · drag look · Shift sprint</span><br>' +
      '<button id="zone3c-menu" type="button" style="pointer-events:auto;padding:9px 14px;font-size:15px;' +
      'border-radius:9px;border:2px solid #7cc4ff;background:#173a5e;color:#eaf6ff;font-weight:700">Menu</button> ' +
      '<button id="zone3c-spawn" type="button" style="pointer-events:auto;padding:9px 14px;font-size:15px;' +
      'border-radius:9px;border:2px solid #7cc4ff;background:#173a5e;color:#eaf6ff;font-weight:700">Spawn view</button> ' +
      '<button id="zone3c-overview" type="button" style="pointer-events:auto;padding:9px 14px;font-size:15px;' +
      'border-radius:9px;border:2px solid #7cc4ff;background:#173a5e;color:#eaf6ff;font-weight:700">Overview</button> ' +
      '<button id="zone3c-hide" type="button" style="pointer-events:auto;padding:9px 14px;font-size:15px;' +
      'border-radius:9px;border:2px solid #7cc4ff;background:#173a5e;color:#eaf6ff;font-weight:700">Hide</button>' +
      '</div>' +
      '<button id="zone3c-show" type="button" style="display:none;position:absolute;top:8px;right:8px;' +
      'pointer-events:auto;padding:9px 14px;font-size:15px;border-radius:9px;border:2px solid #7cc4ff;' +
      'background:rgba(8,20,32,.88);color:#eaf6ff;font-weight:700">Controls</button>' +
      '<div id="zone3c-stick" style="position:absolute;left:18px;bottom:22px;width:118px;height:118px;' +
      'border-radius:50%;background:rgba(10,24,40,.45);border:2px solid rgba(124,196,255,.8);pointer-events:auto;touch-action:none">' +
      '<div id="zone3c-knob" style="position:absolute;left:37px;top:37px;width:44px;height:44px;border-radius:50%;' +
      'background:rgba(124,196,255,.85)"></div></div>';
    ctx.mount.appendChild(host);
    return host;
  }

  window.ProceduralZone3CZone = {
    id: 'procedural-zone3-c',
    config: { presentation: 'zone3-c-candidate-staging' },
    drivesRender: false,
    hidesShellUi: true,
    build: function (ctx) {
      stats.builds++; stats.active = true;
      var THREE = ctx.THREE, scene = ctx.scene, renderer = ctx.renderer, camera = ctx.camera;
      if (!window.PZMpVariantC) throw new Error('Zone3C: PZMpVariantC missing (engine/mp-variant-c.js) — no fallback');
      if (!window.PZAssetLoader) throw new Error('Zone3C: PZAssetLoader missing — no fallback');

      return loadScript('assets/generated/zone3-map.js?v=zone3c',
          function () { return !!window.PZZone3Map; }, 'Zone3C canonical map')
        .then(function () {
          var map = window.PZZone3Map;
          if (typeof map.buildMilitaryBaseWorld !== 'function' ||
              typeof map.createProceduralTextures !== 'function') {
            throw new Error('Zone3C: PZZone3Map builder/textures missing — no fallback map');
          }
          return window.PZAssetLoader.load('mp-officer').then(function (builder) {
            return { map: map, builder: builder };
          });
        })
        .then(function (loaded) {
          var map = loaded.map, builder = loaded.builder;

          // Canonical morning presentation (BaseEngine values; BaseEngine
          // itself is NOT compiled — lighting rig values only).
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.06;
          if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
          scene.background = new THREE.Color(0xc5d0d9);
          scene.fog = null;
          camera.fov = 46; camera.near = 0.5; camera.far = 2500;
          camera.updateProjectionMatrix();

          var lights = [];
          var hemi = new THREE.HemisphereLight(0x88b6e0, 0x7a6548, 0.72);
          var sun = new THREE.DirectionalLight(0xffbe73, 3.05);
          sun.position.set(295.0, 96.0, 73.5);
          sun.castShadow = true;
          sun.shadow.mapSize.set(2048, 2048);
          sun.shadow.camera.near = 35; sun.shadow.camera.far = 680;
          sun.shadow.camera.left = -255; sun.shadow.camera.right = 255;
          sun.shadow.camera.top = 195; sun.shadow.camera.bottom = -195;
          sun.shadow.bias = -0.00018; sun.shadow.normalBias = 0.014;
          sun.shadow.radius = 1.2;
          // Shell three.min.js has no RoomEnvironment addon (canonical PMREM env);
          // low ambient compensates so morning scene is not crushed black.
          var amb = new THREE.AmbientLight(0xbfd4e6, 0.35);
          var rim = new THREE.DirectionalLight(0x8fb5de, 0.38);
          rim.position.set(-190, 65, -45);
          var warm = new THREE.DirectionalLight(0xffcf92, 0.45);
          warm.position.set(235, 38, 55);
          [hemi, sun, amb, rim, warm].forEach(function (l) { scene.add(l); lights.push(l); });
          scene.add(sun.target);

          var maxAniso = renderer.capabilities.getMaxAnisotropy
            ? renderer.capabilities.getMaxAnisotropy() : 4;
          var textures = map.createProceduralTextures(maxAniso);
          var world = map.buildMilitaryBaseWorld(textures, false);
          if (!world || !world.root || !world.colliders) {
            throw new Error('Zone3C: buildMilitaryBaseWorld returned incomplete BuiltWorld');
          }
          world.routeDebugGroup.visible = false;
          world.colliderDebugGroup.visible = false;
          scene.add(world.root);

          var entities = buildOfficerEntities(map);
          var officers = window.PZMpVariantC.create(THREE, builder, MP_COUNT, maxAniso);
          scene.add(officers.group);
          entities.forEach(function (e, i) {
            if (e.kind === 'static') neutralize(e, officers.handles[i], true);
            else {
              // Stagger walk phase so patrols do not step in lockstep.
              var off = (i % 7) * 0.13;
              while (off > 0) { var st = Math.min(0.1, off); advanceOfficer(e, officers.handles[i], st, true); off -= st; }
            }
            officers.wrappers[i].position.set(e.x, 0, e.z);
            officers.wrappers[i].rotation.y = e.yaw;
          });
          officers.updateInstances();

          // Player marker at canonical spawn (marker only, not a character).
          var marker = new THREE.Group(); marker.name = 'Zone3CPlayerMarker';
          var ring = new THREE.Mesh(
            new THREE.RingGeometry(0.42, 0.58, 40),
            new THREE.MeshBasicMaterial({ color: 0x39ff14, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
          );
          ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
          var tick = new THREE.Mesh(
            new THREE.ConeGeometry(0.18, 0.55, 4),
            new THREE.MeshBasicMaterial({ color: 0x39ff14 })
          );
          tick.rotation.x = Math.PI / 2; tick.position.set(0, 0.06, 0.85); // local +Z = facing
          marker.add(ring); marker.add(tick);
          scene.add(marker);

          var hud = makeHud(ctx);
          var player = {
            x: map.PLAYER_SPAWN[0], z: map.PLAYER_SPAWN[2],
            yaw: Math.PI, // facing north (-Z), canonical spawn facing
            camYaw: Math.PI, camPitch: 0.30, camDist: 18, overview: false, lookAhead: 7,
            blockedEvents: 0
          };
          S = {
            map: map, world: world, textures: textures, officers: officers,
            entities: entities, lights: lights, sun: sun, marker: marker,
            hud: hud, player: player, keys: {}, joy: { x: 0, y: 0, active: false },
            shadows: true, frozen: false, disposed: false,
            updateMsEma: 0, updateMsLast: 0, frames: 0, fpsT: 0, fps: 0,
            ankleMin: 1e9, ankleMax: -1e9, ankleSamples: 0,
            ctx: ctx, listeners: []
          };
          function listen(target, type, fn, opts) {
            target.addEventListener(type, fn, opts);
            S.listeners.push({ target: target, type: type, fn: fn, opts: opts });
          }
          listen(window, 'keydown', function (ev) { S.keys[ev.key.toLowerCase()] = true; });
          listen(window, 'keyup', function (ev) { S.keys[ev.key.toLowerCase()] = false; });
          // Drag look on canvas.
          var dragging = false, lastX = 0, lastY = 0;
          listen(ctx.renderer.domElement, 'pointerdown', function (ev) {
            dragging = true; lastX = ev.clientX; lastY = ev.clientY;
          });
          listen(window, 'pointermove', function (ev) {
            if (!dragging || !S) return;
            S.player.camYaw -= (ev.clientX - lastX) * 0.005;
            S.player.camPitch = Math.max(0.08, Math.min(1.25,
              S.player.camPitch + (ev.clientY - lastY) * 0.004));
            lastX = ev.clientX; lastY = ev.clientY;
          });
          listen(window, 'pointerup', function () { dragging = false; });
          listen(window, 'wheel', function (ev) {
            if (!S) return;
            S.player.camDist = Math.max(6, Math.min(90, S.player.camDist + ev.deltaY * 0.03));
          }, { passive: true });
          // Touch joystick.
          var stick = hud.querySelector('#zone3c-stick');
          var knob = hud.querySelector('#zone3c-knob');
          function stickMove(ev) {
            var r = stick.getBoundingClientRect();
            var dx = ev.clientX - (r.left + r.width / 2);
            var dy = ev.clientY - (r.top + r.height / 2);
            var len = Math.hypot(dx, dy), max = 42;
            if (len > max) { dx = dx / len * max; dy = dy / len * max; }
            knob.style.left = (37 + dx) + 'px'; knob.style.top = (37 + dy) + 'px';
            S.joy.x = dx / max; S.joy.y = dy / max; S.joy.active = true;
          }
          listen(stick, 'pointerdown', function (ev) { stick.setPointerCapture(ev.pointerId); stickMove(ev); });
          listen(stick, 'pointermove', function (ev) { if (S.joy.active) stickMove(ev); });
          function stickEnd() {
            S.joy.x = 0; S.joy.y = 0; S.joy.active = false;
            knob.style.left = '37px'; knob.style.top = '37px';
          }
          listen(stick, 'pointerup', stickEnd);
          listen(stick, 'pointercancel', stickEnd);
          listen(hud.querySelector('#zone3c-menu'), 'click', function () {
            if (window.PatientZeroCampaign) window.PatientZeroCampaign.show();
          });
          listen(hud.querySelector('#zone3c-spawn'), 'click', function () { setView('spawn'); });
          listen(hud.querySelector('#zone3c-overview'), 'click', function () { setView('overview'); });
          listen(hud.querySelector('#zone3c-hide'), 'click', function () {
            hud.querySelector('#zone3c-hud').style.display = 'none';
            hud.querySelector('#zone3c-stick').style.display = 'none';
            hud.querySelector('#zone3c-show').style.display = 'block';
          });
          listen(hud.querySelector('#zone3c-show'), 'click', function () {
            hud.querySelector('#zone3c-hud').style.display = 'block';
            hud.querySelector('#zone3c-stick').style.display = 'block';
            hud.querySelector('#zone3c-show').style.display = 'none';
          });

          ctx.registerResource(function () { disposeState(); }, 'zone3c candidate');
          setView('spawn');
          updateCamera(ctx);
        })
        .catch(function (e) {
          stats.errors.push(String(e && e.message || e));
          throw e; // loud failure, no fallback
        });
    },
    update: function (dt, ctx) {
      if (!S || S.disposed) return;
      var t0 = performance.now();
      if (!S.frozen) stepWorld(dt, ctx);
      updateCamera(ctx);
      var ms = performance.now() - t0;
      S.updateMsLast = ms;
      S.updateMsEma = S.updateMsEma ? S.updateMsEma * 0.92 + ms * 0.08 : ms;
      S.frames++; S.fpsT += dt;
      if (S.fpsT >= 0.5) {
        S.fps = Math.round(S.frames / S.fpsT); S.frames = 0; S.fpsT = 0;
        var f = S.hud.querySelector('#zone3c-fps');
        if (f) f.textContent = S.fps + ' FPS';
        var z = S.hud.querySelector('#zone3c-zone');
        if (z) {
          var zone = S.map.detectZoneAt(S.player.x, S.player.z);
          z.textContent = zone ? (zone.shortLabel || zone.label || zone.id) : '';
        }
      }
    },
    cleanup: function () {
      stats.cleanups++; stats.active = false;
      disposeState();
      S = null;
    },
    diagnostics: function () {
      if (!S) return { zone: 'procedural-zone3-c', demo: true, over: false, totalHumans: 150, manifest: MANIFEST, active: false };
      return {
        zone: 'procedural-zone3-c', demo: true, over: false, totalHumans: 150,
        manifest: MANIFEST, active: true,
        mpCount: S.entities.length,
        routeOfficers: S.entities.filter(function (e) { return e.kind === 'route'; }).length,
        staticOfficers: S.entities.filter(function (e) { return e.kind === 'static'; }).length,
        colliders: S.world.colliders.length,
        player: { x: S.player.x, z: S.player.z },
        updateMsEma: S.updateMsEma, fps: S.fps
      };
    },
    testHooks: function () {
      return {
        manifest: function () { return MANIFEST; },
        state: function () {
          if (!S) return null;
          var mapChildren = 0, mapMeshes = 0;
          S.world.root.traverse(function (o) { mapChildren++; if (o.isMesh) mapMeshes++; });
          return {
            mpCount: S.entities.length,
            assignment: S.entities.map(function (e, i) {
              return { i: i, kind: e.kind, routeId: e.routeId,
                postIndex: e.postIndex == null ? null : e.postIndex,
                x: +e.x.toFixed(2), z: +e.z.toFixed(2), yaw: +e.yaw.toFixed(3),
                moving: e.moving, pose: e.pose, distWalked: +e.distWalked.toFixed(2),
                turnTotal: +e.turnTotal.toFixed(3), blockedEvents: e.blockedEvents };
            }),
            colliders: S.world.colliders.length,
            colliderIds: S.world.colliders.map(function (c) { return c.id; }),
            mapNodes: mapChildren, mapMeshes: mapMeshes,
            mapRootChildren: S.world.root.children.length,
            routeDebugVisible: S.world.routeDebugGroup.visible,
            colliderDebugVisible: S.world.colliderDebugGroup.visible,
            player: { x: S.player.x, z: S.player.z, blockedEvents: S.player.blockedEvents },
            spawn: S.map.PLAYER_SPAWN,
            trisPerOfficerMerged: S.officers.trisPerOfficerMerged,
            simplify: S.officers.simplifyStats[0],
            instancedMeshes: S.officers.instancedMeshes.length,
            visibleInstanced: S.officers.instancedMeshes.filter(function (m) { return m.visible; }).length,
            updateMsEma: S.updateMsEma, updateMsLast: S.updateMsLast,
            ankleMin: S.ankleMin, ankleMax: S.ankleMax, ankleSamples: S.ankleSamples,
            shadows: S.shadows,
            officersBlockedAtPost: S.entities.filter(function (e) {
              return S.map.isBlockedByColliders(e.x, e.z, OFFICER_RADIUS, S.world.colliders);
            }).length,
            hudText: S.hud.textContent.replace(/\s+/g, ' ').trim()
          };
        },
        setView: function (view) { setView(view); if (S) updateCamera(S.ctx); return view; },
        freeze: function (on) { if (S) S.frozen = on !== false; return S ? S.frozen : null; },
        setOfficersVisible: function (on) { if (S) S.officers.setVisible(!!on); return !!on; },
        setShadows: function (on) {
          if (!S) return null;
          S.shadows = !!on; S.sun.castShadow = !!on; S.officers.setShadows(!!on);
          return S.shadows;
        },
        setPixelRatio: function (r) {
          if (!S) return null;
          S.ctx.renderer.setPixelRatio(r);
          S.ctx.renderer.setSize(window.innerWidth, window.innerHeight);
          return S.ctx.renderer.getPixelRatio();
        },
        renderInfo: function () {
          if (!S) return null;
          var r = S.ctx.renderer;
          r.render(S.ctx.scene, S.ctx.camera);
          return {
            calls: r.info.render.calls, triangles: r.info.render.triangles,
            geometries: r.info.memory.geometries, textures: r.info.memory.textures,
            sceneChildren: S.ctx.scene.children.length,
            pixelRatio: r.getPixelRatio()
          };
        },
        // Deterministic simulation for headless tests (real step functions).
        stepOfficers: function (seconds, dt) {
          if (!S) return null;
          dt = dt || 1 / 30;
          var before = S.entities.map(function (e) { return { x: e.x, z: e.z, yaw: e.yaw, d: e.distWalked, t: e.turnTotal }; });
          var steps = Math.round(seconds / dt);
          for (var s2 = 0; s2 < steps; s2++) {
            S.entities.forEach(function (e, i) {
              stepOfficer(e, S.officers.handles[i], dt, S.map, S.world.colliders);
              S.officers.wrappers[i].position.set(e.x, 0, e.z);
              S.officers.wrappers[i].rotation.y = e.yaw;
              if (e.kind === 'route') sampleAnkles(i);
            });
            if (S.world.updateVehicles) S.world.updateVehicles(dt);
          }
          S.officers.updateInstances();
          return {
            seconds: seconds, steps: steps,
            moved: S.entities.map(function (e, i) {
              return { i: i, kind: e.kind,
                displacement: +Math.hypot(e.x - before[i].x, e.z - before[i].z).toFixed(2),
                walked: +(e.distWalked - before[i].d).toFixed(2),
                turned: +(e.turnTotal - before[i].t).toFixed(3),
                moving: e.moving, blockedEvents: e.blockedEvents };
            }),
            ankleMin: S.ankleMin, ankleMax: S.ankleMax, ankleSamples: S.ankleSamples
          };
        },
        teleportPlayer: function (x, z) {
          if (!S) return null;
          S.player.x = x; S.player.z = z; S.player.overview = false;
          updateCamera(S.ctx);
          return { x: S.player.x, z: S.player.z };
        },
        // Drive player with the real movement+collision code along a vector.
        drivePlayer: function (dx, dz, seconds, dt) {
          if (!S) return null;
          dt = dt || 1 / 30;
          var len = Math.hypot(dx, dz) || 1;
          var start = { x: S.player.x, z: S.player.z };
          var steps = Math.round(seconds / dt);
          for (var i = 0; i < steps; i++) {
            movePlayer(dx / len, dz / len, PLAYER_SPEED, dt);
          }
          updateCamera(S.ctx);
          return {
            start: start, end: { x: S.player.x, z: S.player.z },
            displacement: Math.hypot(S.player.x - start.x, S.player.z - start.z),
            blockedEvents: S.player.blockedEvents,
            blockedHere: S.map.isBlockedByColliders(S.player.x, S.player.z, PLAYER_RADIUS, S.world.colliders),
            walkableHere: S.map.isInsideWalkableArea(S.player.x, S.player.z)
          };
        },
        collisionProbe: function (x, z) {
          if (!S) return null;
          return {
            blocked: S.map.isBlockedByColliders(x, z, PLAYER_RADIUS, S.world.colliders),
            walkable: S.map.isInsideWalkableArea(x, z),
            insideBase: S.map.isPointInsideBase(x, z),
            zone: (S.map.detectZoneAt(x, z) || {}).id
          };
        },
        colliders: function () { return S ? S.world.colliders : null; },
        routes: function () {
          if (!S) return null;
          return {
            base: S.map.BASE_ROUTES.map(function (r) { return { id: r.id, category: r.category, waypoints: r.waypoints.length }; }),
            vehicle: S.map.VEHICLE_ROUTES.map(function (r) { return { id: r.id, kind: r.vehicleKind, waypoints: r.waypoints.length }; }),
            groups: S.map.ROUTE_GROUPS,
            staticMp: S.map.buildStaticPosts().filter(function (p) { return p.role === 'mp'; }).length,
            staticTotal: S.map.buildStaticPosts().length,
            zones: S.map.ZONES.map(function (z) { return z.id; })
          };
        },
        cpuUpdateTiming: function (iterations) {
          if (!S) return null;
          iterations = iterations || 60;
          var dt = 1 / 30, t0 = performance.now();
          for (var i = 0; i < iterations; i++) stepWorld(dt, S.ctx, true);
          var total = performance.now() - t0;
          return { iterations: iterations, totalMs: total, msPerUpdate: total / iterations, dt: dt };
        }
      };
    }
  };

  function sampleAnkles(i) {
    if (!S) return;
    var rig = S.officers.handles[i].rig;
    if (!rig || !rig.leftAnkle) return;
    var v = new S.ctx.THREE.Vector3();
    [rig.leftAnkle, rig.rightAnkle].forEach(function (a) {
      a.getWorldPosition(v);
      if (v.y < S.ankleMin) S.ankleMin = v.y;
      if (v.y > S.ankleMax) S.ankleMax = v.y;
    });
    S.ankleSamples++;
  }

  function movePlayer(dirX, dirZ, speed, dt) {
    var map = S.map, p = S.player;
    var nx = p.x + dirX * speed * dt;
    var nz = p.z + dirZ * speed * dt;
    // Axis-separated walkable clamp (slide along perimeter), then collider resolve.
    if (map.isInsideWalkableArea(nx, p.z)) p.x = nx; else S.player.blockedEvents++;
    if (map.isInsideWalkableArea(p.x, nz)) p.z = nz; else S.player.blockedEvents++;
    if (map.isBlockedByColliders(p.x, p.z, PLAYER_RADIUS, S.world.colliders)) {
      var pos = { x: p.x, z: p.z };
      map.resolvePlayerCollisions(pos, PLAYER_RADIUS, S.world.colliders);
      if (map.isInsideWalkableArea(pos.x, pos.z)) { p.x = pos.x; p.z = pos.z; }
      S.player.blockedEvents++;
    }
    p.yaw = Math.atan2(dirX, dirZ);
  }

  function stepWorld(dt, ctx, skipPlayerInput) {
    var map = S.map;
    if (!skipPlayerInput) {
      var ix = 0, iz = 0;
      if (S.keys['w'] || S.keys['arrowup']) iz -= 1;
      if (S.keys['s'] || S.keys['arrowdown']) iz += 1;
      if (S.keys['a'] || S.keys['arrowleft']) ix -= 1;
      if (S.keys['d'] || S.keys['arrowright']) ix += 1;
      if (S.joy.active) { ix += S.joy.x; iz += S.joy.y; }
      var len = Math.hypot(ix, iz);
      if (len > 0.12) {
        // Camera-relative: camYaw PI = looking north (-Z).
        var fwdX = Math.sin(S.player.camYaw), fwdZ = Math.cos(S.player.camYaw);
        var rightX = -fwdZ, rightZ = fwdX;
        var dx = rightX * (ix / len) - fwdX * (iz / len);
        var dz = rightZ * (ix / len) - fwdZ * (iz / len);
        var dl = Math.hypot(dx, dz) || 1;
        var speed = (S.keys['shift'] ? PLAYER_SPRINT : PLAYER_SPEED) * Math.min(1, len);
        movePlayer(dx / dl, dz / dl, speed, dt);
        S.player.overview = false;
      }
    }
    S.entities.forEach(function (e, i) {
      stepOfficer(e, S.officers.handles[i], dt, map, S.world.colliders);
      S.officers.wrappers[i].position.set(e.x, 0, e.z);
      S.officers.wrappers[i].rotation.y = e.yaw;
    });
    S.officers.updateInstances();
    if (S.world.updateVehicles) S.world.updateVehicles(dt);
    if (S.world.heliRotor) S.world.heliRotor.rotation.y += dt * 2.2;
    if (S.world.beacons) {
      var pulse = 0.6 + 0.4 * Math.sin(performance.now() * 0.004);
      S.world.beacons.forEach(function (b) {
        if (b.material && 'emissiveIntensity' in b.material) b.material.emissiveIntensity = pulse;
      });
    }
    S.marker.position.set(S.player.x, 0, S.player.z);
    S.marker.rotation.y = S.player.yaw;
  }

  function setView(view) {
    if (!S) return;
    var p = S.player, map = S.map;
    p.overview = false;
    p.lookAhead = 7;
    if (view === 'spawn') {
      p.x = map.PLAYER_SPAWN[0]; p.z = map.PLAYER_SPAWN[2];
      p.yaw = Math.PI; p.camYaw = Math.PI; p.camPitch = 0.30; p.camDist = 18;
    } else if (view === 'gate') {
      // Inside looking south at the gate + flanking MP posts.
      p.x = 0; p.z = map.PLAYER_SPAWN[2]; p.camYaw = 0; p.camPitch = 0.28; p.camDist = 30;
    } else if (view === 'parade') {
      p.x = 0; p.z = map.s(10); p.camYaw = Math.PI; p.camPitch = 0.34; p.camDist = 42;
    } else if (view === 'overview') {
      p.overview = true;
    } else if (view.indexOf('mp-') === 0) {
      // Frame a static South Gate MP (first static post) at close/gameplay/distant.
      var e = null;
      S.entities.forEach(function (en) { if (!e && en.kind === 'static') e = en; });
      if (!e) e = S.entities[0];
      p.x = e.x; p.z = e.z;
      p.camYaw = e.yaw + Math.PI; // camera in front of officer -> front view
      p.lookAhead = 0;
      p.camPitch = view === 'mp-close' ? 0.10 : 0.32;
      p.camDist = view === 'mp-close' ? 3.2 : view === 'mp-gameplay' ? 11 : 34;
    }
    if (S.ctx) updateCamera(S.ctx);
  }

  function updateCamera(ctx) {
    if (!S) return;
    var camera = ctx.camera, p = S.player;
    if (p.overview) {
      camera.position.set(S.map.BASE_CENTER_X_M, 500, S.map.BASE_CENTER_Z_M + 320);
      camera.lookAt(S.map.BASE_CENTER_X_M, 0, S.map.BASE_CENTER_Z_M);
      return;
    }
    var r = Math.cos(p.camPitch) * p.camDist;
    var y = Math.sin(p.camPitch) * p.camDist + 1.6;
    // camYaw PI (looking north): camera sits south of player.
    camera.position.set(p.x - Math.sin(p.camYaw) * r, y, p.z - Math.cos(p.camYaw) * r);
    var la = p.lookAhead || 0;
    camera.lookAt(p.x + Math.sin(p.camYaw) * la, 1.4, p.z + Math.cos(p.camYaw) * la);
  }

  function disposeState() {
    if (!S || S.disposed) return;
    S.disposed = true;
    stats.disposals++;
    var scene = S.ctx.scene;
    S.listeners.forEach(function (l) {
      if (l.target.removeEventListener) l.target.removeEventListener(l.type, l.fn, l.opts);
    });
    S.listeners = [];
    if (S.hud && S.hud.parentNode) S.hud.parentNode.removeChild(S.hud);
    scene.remove(S.officers.group);
    S.officers.dispose();
    scene.remove(S.marker);
    S.marker.traverse(function (o) {
      if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); }
    });
    scene.remove(S.world.root);
    if (S.world.dispose) S.world.dispose();
    if (S.textures && S.textures.dispose) S.textures.dispose();
    S.lights.forEach(function (l) { scene.remove(l); });
    if (S.sun && S.sun.target) scene.remove(S.sun.target);
  }
})();
