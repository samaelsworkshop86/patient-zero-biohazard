// [JOHNNY FIVE] Proof A ONLY (staging, Dec 23 2026): minimal test procedural
// runtime zone. No approved assets, no gameplay. Exists to measure shell
// switching + teardown: timers, listeners, resources, scene objects, DOM.
(function () {
  'use strict';
  var stats = window.__PZ_PROOF_A = window.__PZ_PROOF_A || {
    builds: 0, cleanups: 0, updates: 0, intervalTicks: 0, timeoutFired: 0,
    listenerHits: 0, resourcesDisposed: 0, domRemoved: 0, active: false
  };
  var mesh = null, marker = null;
  window.ProceduralTestZone = {
    id: 'procedural-test',
    config: { presentation: 'proof-a-test' },
    drivesRender: false,
    hidesShellUi: false,
    build: function (ctx) {
      stats.builds++; stats.active = true;
      var THREE = ctx.THREE, scene = ctx.scene;
      scene.background = new THREE.Color(0x10233a);
      scene.fog = new THREE.Fog(0x10233a, 10, 60);
      ctx.renderer.toneMappingExposure = 1.7; // must be baseline-restored on switch
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2, 2, 2),
        new THREE.MeshBasicMaterial({ color: 0x33ccff })
      );
      mesh.name = 'ProofAProceduralTestMesh';
      mesh.position.set(0, 0, -6);
      scene.add(mesh);
      ctx.registerResource(function () {
        scene.remove(mesh); mesh.geometry.dispose(); stats.resourcesDisposed++;
      }, 'proof-a geometry');
      ctx.registerResource(function () {
        mesh.material.dispose(); stats.resourcesDisposed++;
      }, 'proof-a material');
      marker = document.createElement('div');
      marker.id = 'proof-a-marker';
      marker.textContent = 'PROOF A PROCEDURAL TEST RUNTIME';
      marker.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:40;' +
        'background:#0b2a44;color:#bfe9ff;border:2px solid #33ccff;border-radius:10px;' +
        'padding:10px 16px;font:700 18px system-ui,sans-serif;pointer-events:none';
      ctx.mount.appendChild(marker);
      ctx.registerCleanup(function () {
        if (marker && marker.parentNode) { marker.parentNode.removeChild(marker); stats.domRemoved++; }
        marker = null;
      });
      ctx.on('proof-a-ping', function () { stats.listenerHits++; });
      ctx.setInterval(function () { stats.intervalTicks++; }, 100);
      ctx.setTimeout(function () { stats.timeoutFired++; }, 60000);
      var onResize = function () { stats.listenerHits++; };
      window.addEventListener('resize', onResize);
      ctx.registerCleanup(function () { window.removeEventListener('resize', onResize); });
    },
    update: function (dt) {
      stats.updates++;
      if (mesh) { mesh.rotation.y += dt; mesh.rotation.x += dt * 0.5; }
    },
    cleanup: function () { stats.cleanups++; stats.active = false; mesh = null; },
    diagnostics: function () {
      return { zone: 'procedural-test', demo: true, over: false, totalHumans: 150, proofA: Object.assign({}, stats) };
    },
    testHooks: function () { return { proofAStats: function () { return Object.assign({}, stats); } }; }
  };
})();
