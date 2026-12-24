// Proof B staging only: one exact approved MP officer via registry/loader/
// factory, on canonical Studio Zone 3 route 'mp-perimeter-loop' first segment.
// Canonical export routesData.ts: s(v)=v*1.85; waypoint0 {x:s(0),z:s(66)},
// waypoint1 {x:s(-40),z:s(74)}. Officer starts at waypoint0 and walks the
// first 4m of that segment, stops/turns, resumes back. No skeleton character,
// no fallback, no population.
(function () {
  'use strict';
  var S = function (v) { return v * 1.85; };
  var ROUTE = {
    id: 'mp-perimeter-loop',
    start: { x: S(0), z: S(66) },
    next: { x: S(-40), z: S(74) },
    walkMeters: 4
  };
  var stats = window.__PZ_PROOF_B = window.__PZ_PROOF_B || {
    builds: 0, cleanups: 0, disposed: 0, active: false, errors: []
  };
  var entity = null, ground = null, marker = null, obstacle = null;
  var state = null;

  function dirTo(a, b) {
    var dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    return { x: dx / len, z: dz / len, len: len };
  }

  window.ProceduralMpTestZone = {
    id: 'procedural-mp-test',
    config: { presentation: 'proof-b-mp-officer' },
    drivesRender: false,
    hidesShellUi: true,
    build: function (ctx) {
      stats.builds++; stats.active = true;
      var THREE = ctx.THREE, scene = ctx.scene;
      scene.background = new THREE.Color(0x87a8c8);
      scene.fog = new THREE.Fog(0x87a8c8, 30, 160);
      var hemi = new THREE.HemisphereLight(0xffffff, 0x445533, 0.95);
      var sun = new THREE.DirectionalLight(0xfff2dd, 1.6);
      sun.position.set(18, 30, 10);
      sun.castShadow = true;
      scene.add(hemi); scene.add(sun);
      ctx.registerResource(function () { scene.remove(hemi); scene.remove(sun); }, 'proof-b lights');

      ground = new THREE.Mesh(
        new THREE.PlaneGeometry(60, 60),
        new THREE.MeshStandardMaterial({ color: 0x6b7a5e, roughness: 1 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(ROUTE.start.x, 0, ROUTE.start.z);
      ground.receiveShadow = true;
      ground.name = 'ProofBGround';
      scene.add(ground);
      ctx.registerResource(function () {
        scene.remove(ground); ground.geometry.dispose(); ground.material.dispose();
      }, 'proof-b ground');

      // One static obstacle circle for collision query proof (off route).
      obstacle = { x: ROUTE.start.x + 2.5, z: ROUTE.start.z + 2.5, r: 0.8 };
      var obsMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(obstacle.r, obstacle.r, 1, 20),
        new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.9 })
      );
      obsMesh.position.set(obstacle.x, 0.5, obstacle.z);
      obsMesh.name = 'ProofBObstacle';
      scene.add(obsMesh);
      ctx.registerResource(function () {
        scene.remove(obsMesh); obsMesh.geometry.dispose(); obsMesh.material.dispose();
      }, 'proof-b obstacle');

      marker = document.createElement('div');
      marker.id = 'proof-b-marker';
      marker.textContent = 'PROOF B — EXACT MP OFFICER (STAGING)';
      marker.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:40;' +
        'background:#10233a;color:#d8ecff;border:2px solid #7cc4ff;border-radius:10px;' +
        'padding:8px 14px;font:700 15px system-ui,sans-serif;pointer-events:none';
      ctx.mount.appendChild(marker);
      ctx.registerCleanup(function () {
        if (marker && marker.parentNode) marker.parentNode.removeChild(marker);
        marker = null;
      });

      var maxAniso = ctx.renderer.capabilities.getMaxAnisotropy
        ? ctx.renderer.capabilities.getMaxAnisotropy() : 4;
      return window.PZEntityFactory.createCharacter('mp-officer', { maxAnisotropy: maxAniso })
        .then(function (ent) {
          entity = ent;
          var d = dirTo(ROUTE.start, ROUTE.next);
          entity.root.position.set(ROUTE.start.x, 0, ROUTE.start.z);
          entity.root.rotation.y = Math.atan2(d.x, d.z);
          entity.root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
          scene.add(entity.root);
          state = {
            phase: 'walk-out', t: 0, dist: 0, speed: 1.25,
            dir: d, ankleMin: 1e9, ankleMax: -1e9,
            ankleSamples: 0, rootStart: { x: ROUTE.start.x, z: ROUTE.start.z },
            events: ['spawned']
          };
          ctx.registerResource(function () {
            scene.remove(entity.root);
            entity.dispose();
            stats.disposed++;
          }, 'proof-b mp-officer');
          // Camera: front three-quarter close-up at spawn.
          setCamera(ctx, 'front');
        })
        .catch(function (e) {
          stats.errors.push(String(e && e.message || e));
          throw e; // loud failure, no fallback
        });
    },
    update: function (dt, ctx) {
      if (!entity || !state) return;
      state.t += dt;
      var moving = state.phase === 'walk-out' || state.phase === 'walk-back';
      entity.update(dt, 'WALK', !moving);
      if (moving) {
        var step = state.speed * dt;
        var sign = state.phase === 'walk-out' ? 1 : -1;
        entity.root.position.x += state.dir.x * step * sign;
        entity.root.position.z += state.dir.z * step * sign;
        state.dist += step;
        // Ankle height sampling for feet-lift evidence.
        var v = new ctx.THREE.Vector3();
        [entity.rig.leftAnkle, entity.rig.rightAnkle].forEach(function (a) {
          a.getWorldPosition(v);
          if (v.y < state.ankleMin) state.ankleMin = v.y;
          if (v.y > state.ankleMax) state.ankleMax = v.y;
        });
        state.ankleSamples++;
        if (state.phase === 'walk-out' && state.dist >= ROUTE.walkMeters) {
          state.phase = 'stop-turn'; state.t = 0; state.events.push('stopped-at-route-end');
        } else if (state.phase === 'walk-back' && state.dist >= ROUTE.walkMeters * 2) {
          state.phase = 'done'; state.events.push('returned-to-start');
        }
      } else if (state.phase === 'stop-turn') {
        // Turn 180 over 1.2s while stopped, then resume back along route.
        var target = Math.atan2(-state.dir.x, -state.dir.z);
        var cur = entity.root.rotation.y;
        var diff = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
        entity.root.rotation.y = cur + diff * Math.min(1, dt / 0.35);
        if (state.t >= 1.4) {
          state.phase = 'walk-back'; state.t = 0; state.events.push('turned-resumed');
        }
      }
    },
    cleanup: function () {
      stats.cleanups++; stats.active = false;
      entity = null; state = null; ground = null; obstacle = null;
    },
    diagnostics: function () {
      return {
        zone: 'procedural-mp-test', demo: true, over: false, totalHumans: 150,
        proofB: Object.assign({}, stats),
        entity: entity ? {
          name: entity.root.name,
          pos: { x: entity.root.position.x, y: entity.root.position.y, z: entity.root.position.z },
          rotY: entity.root.rotation.y,
          colliderRadius: entity.colliderRadius,
          phase: state ? state.phase : null,
          dist: state ? state.dist : null,
          events: state ? state.events.slice() : []
        } : null
      };
    },
    testHooks: function () {
      return {
        proofBState: function () {
          if (!entity || !state) return null;
          var box = new THREE.Box3().setFromObject(entity.root);
          return {
            phase: state.phase, dist: state.dist, events: state.events.slice(),
            pos: { x: entity.root.position.x, y: entity.root.position.y, z: entity.root.position.z },
            rotY: entity.root.rotation.y,
            bbox: { minY: box.min.y, maxY: box.max.y, height: box.max.y - box.min.y,
                    sizeX: box.max.x - box.min.x, sizeZ: box.max.z - box.min.z },
            ankleMin: state.ankleMin, ankleMax: state.ankleMax, ankleSamples: state.ankleSamples,
            route: ROUTE, obstacle: obstacle,
            colliderRadius: entity.colliderRadius
          };
        },
        setCamera: function (view) {
          var sh = window.PatientZeroShell;
          setCamera({ camera: sh.camera, THREE: window.THREE }, view);
          return view;
        },
        freeze: function () { if (state) { state.phase = 'frozen'; } return true; },
        collisionProbe: function (x, z) {
          if (!entity || !obstacle) return null;
          var dObs = Math.hypot(x - obstacle.x, z - obstacle.z);
          var dEnt = Math.hypot(x - entity.root.position.x, z - entity.root.position.z);
          return {
            hitsObstacle: dObs < obstacle.r + entity.colliderRadius,
            hitsOfficer: dEnt < entity.colliderRadius,
            distObstacle: dObs, distOfficer: dEnt
          };
        }
      };
    }
  };

  function setCamera(ctx, view) {
    if (!entity) return;
    var p = entity.root.position;
    var yaw = entity.root.rotation.y;
    var fwd = { x: Math.sin(yaw), z: Math.cos(yaw) };
    var right = { x: fwd.z, z: -fwd.x };
    var dist = 3.4, h = 1.45;
    var off;
    if (view === 'back') off = { x: -fwd.x * dist, z: -fwd.z * dist };
    else if (view === 'side') off = { x: right.x * dist, z: right.z * dist };
    else off = { x: fwd.x * dist, z: fwd.z * dist }; // front
    ctx.camera.position.set(p.x + off.x, h, p.z + off.z);
    ctx.camera.lookAt(p.x, 0.95, p.z);
    if (ctx.camera.fov !== 42) { ctx.camera.fov = 42; ctx.camera.updateProjectionMatrix(); }
  }
})();
