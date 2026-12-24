// Proof B staging only: minimum asset loader. Loads generated pack script,
// verifies builder registered, fails loud. No fallback meshes.
(function () {
  'use strict';
  var loading = {};
  window.PZAssetLoader = {
    load: function (id) {
      var entry = window.PZAssetRegistry.get(id);
      var builders = window.PZAssetBuilders || {};
      if (typeof builders[entry.builderGlobal] === 'function') {
        return Promise.resolve(builders[entry.builderGlobal]);
      }
      if (loading[id]) return loading[id];
      loading[id] = new Promise(function (resolve, reject) {
        var sc = document.createElement('script');
        sc.src = entry.pack;
        sc.onload = function () {
          var b = (window.PZAssetBuilders || {})[entry.builderGlobal];
          if (typeof b === 'function') resolve(b);
          else { delete loading[id]; reject(new Error('asset pack loaded but builder missing: ' + id)); }
        };
        sc.onerror = function () { delete loading[id]; reject(new Error('asset pack failed to load: ' + id)); };
        document.head.appendChild(sc);
      });
      return loading[id];
    }
  };
})();
