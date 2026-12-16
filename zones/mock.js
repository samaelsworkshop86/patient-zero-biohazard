// [JOHNNY FIVE] Mock zones A/B/Fail — real definitions used by shell AND tests.
// Dual Node/browser. THREE is injected so Node tests use counting fakes and
// the browser uses pinned r158. Scene arrives via ctx.scene (shell-injected).
(function (root) {
  'use strict';
  function createMockZones(THREE) {
    function makeZone(id, color, makeMesh, spin) {
      return {
        id, config: { presentation: id },
        build(ctx) {
          const scene = ctx.scene;
          const prevBackground = scene.background;
          const prevFog = scene.fog || null;
          scene.background = new THREE.Color(color);
          const mesh = makeMesh();
          scene.add(mesh);
          ctx._mesh = mesh;
          // Zone-owned GPU resources disposed exactly once by engine (15).
          ctx.registerResource(() => { scene.remove(mesh); mesh.geometry.dispose(); }, id + ' geometry');
          ctx.registerResource(() => { mesh.material.dispose(); }, id + ' material');
          // Scene-state restore on unload/failure (17).
          ctx.registerCleanup(() => { scene.background = prevBackground; scene.fog = prevFog; });
          ctx.on('mock-ping', () => {});
          ctx.setTimeout(() => {}, 60000); // tracked; cleared on teardown (10)
        },
        update(dt, ctx) { if (ctx._mesh) spin(ctx._mesh, dt); },
        cleanup() {}
      };
    }
    const A = makeZone('mock-a', 0x1a3a2a,
      () => new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ color: 0x66ff88 })),
      (m, dt) => { m.rotation.y += dt; });
    const B = makeZone('mock-b', 0x2a1a3a,
      () => new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffaa33 })),
      (m, dt) => { m.rotation.x += dt; });
    const Fail = {
      id: 'mock-fail', config: {},
      build(ctx) {
        // Register real resources/listener/timer, then fail mid-build (31).
        const scene = ctx.scene;
        const prevBackground = scene.background;
        scene.background = new THREE.Color(0x3a1a1a);
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff4444 }));
        scene.add(mesh);
        ctx.registerResource(() => { scene.remove(mesh); mesh.geometry.dispose(); }, 'fail geometry');
        ctx.registerResource(() => { mesh.material.dispose(); }, 'fail material');
        ctx.registerCleanup(() => { scene.background = prevBackground; });
        ctx.on('mock-ping', () => {});
        ctx.setTimeout(() => {}, 60000);
        throw new Error('intentional partial-build failure');
      },
      update() {}, cleanup() {}
    };
    return { A, B, Fail };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { createMockZones };
  if (root) {
    root.MockZonesFactory = createMockZones;
    if (root.THREE) root.MockZones = createMockZones(root.THREE);
  }
})(typeof window !== 'undefined' ? window : null);
