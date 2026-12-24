// Proof B staging only: minimum asset registry (one asset).
(function () {
  'use strict';
  var entries = {
    'mp-officer': {
      id: 'mp-officer',
      category: 'character',
      pack: 'assets/generated/mp-officer.js?v=proofb',
      builderGlobal: 'mp-officer',
      source: 'assets/zone3/mp-officer (exact approved TS, mechanically compiled)',
      colliderRadius: 0.35
    }
  };
  window.PZAssetRegistry = {
    get: function (id) {
      var e = entries[id];
      if (!e) throw new Error('unknown asset id: ' + id); // loud, no fallback
      return e;
    },
    has: function (id) { return !!entries[id]; },
    ids: function () { return Object.keys(entries); }
  };
})();
