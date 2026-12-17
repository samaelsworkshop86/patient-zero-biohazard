'use strict';
// Compatibility entry point retained for older instructions. The former
// safety-gate assertion described the pre-extraction placeholder and is
// obsolete now that zones/city.js contains the real City adapter.
// Run the current extraction, contract, rollback and lifecycle checks.
require('./city.test.js');
