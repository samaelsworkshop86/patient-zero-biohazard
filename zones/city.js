// [ORIN] Safety gate: this is deliberately NOT a playable City adapter yet.
// The preserved legacy City page owns its own renderer, DOM/HUD, input handlers,
// audio context, and requestAnimationFrame loop. Running it inside the engine
// without extracting those responsibilities would create a second runtime.
(function (root, factory) {
  'use strict';
  const zone = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = zone;
  if (root) root.CityZone = zone;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  return Object.freeze({
    id: 'city',
    // Population is engine-owned LOCKED data. Never put it in zone config.
    config: Object.freeze({}),
    integrationStatus: 'blocked-pending-legacy-extraction',
    build: async function () {
      throw new Error(
        'City integration is not implemented: extract the preserved legacy City runtime ' +
        'into the single-engine zone contract before activating this zone.'
      );
    },
    update: function () {},
    cleanup: function () {}
  });
});
