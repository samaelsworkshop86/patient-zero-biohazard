// Proof B staging only: minimum entity factory for one character asset.
// Adapter normalizes builder handle {root,rig,advance,dispose} without
// altering geometry/materials.
(function () {
  'use strict';
  window.PZEntityFactory = {
    createCharacter: function (id, opts) {
      opts = opts || {};
      var entry = window.PZAssetRegistry.get(id);
      return window.PZAssetLoader.load(id).then(function (builder) {
        var handle = builder(opts.maxAnisotropy || 4);
        if (!handle || !handle.root) throw new Error('builder returned no root: ' + id);
        // Adapter wrapper: builder advance() writes root.rotation.y itself
        // (aim yaw), so entity facing/placement must live on a parent group.
        var wrapper = new window.THREE.Group();
        wrapper.name = handle.root.name + 'Entity';
        wrapper.add(handle.root);
        var entity = {
          id: id,
          entry: entry,
          root: wrapper,
          modelRoot: handle.root,
          rig: handle.rig,
          colliderRadius: entry.colliderRadius,
          update: function (dt, mode, paused) { return handle.advance(dt, mode || 'WALK', !!paused); },
          dispose: function () { handle.dispose(); }
        };
        return entity;
      });
    }
  };
})();
