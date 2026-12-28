// [JOHNNY FIVE] Campaign route + version test (Orin Dec 27 audit, Issue #4 item 2).
// Proves the ACTUAL campaign path: the campaign menu's Zone 3 button starts
// 'military-export' (zones/military-export.js) when Zone 2 is complete, and
// the campaign API reports v2.1. Static source checks plus the VM boot in
// browser-shell.test.js (which asserts PatientZeroCampaign.version === '2.1'
// against the real engine/shell.js). Static checks are labeled as such; they
// are not a browser or phone run.
// Run: node tests/campaign-route.test.js
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const shell = fs.readFileSync(path.join(root, 'engine/shell.js'), 'utf8');
const exportZone = fs.readFileSync(path.join(root, 'zones/military-export.js'), 'utf8');

// 1. Campaign API version is v2.1.
assert.match(shell, /version: '2\.1'/, 'PatientZeroCampaign.version must be 2.1');
assert.doesNotMatch(shell, /version: '2\.0'/, 'stale campaign version 2.0 must not remain');

// 2. The zone loader maps the campaign Zone 3 id to the export runtime file.
assert.match(
  shell,
  /'military-export':'zones\/military-export\.js'/,
  "zoneScripts must map 'military-export' to zones/military-export.js"
);
assert.match(
  shell,
  /'military-export':'MilitaryExportZone'/,
  "zoneGlobals must map 'military-export' to MilitaryExportZone"
);

// 3. The campaign Zone 3 button (the real campaign route, Zone 2 complete)
//    starts 'military-export', not the frozen dev 'military' port.
assert.match(
  shell,
  /bind\('camp-military',function\(\)\{if\(camp\.residential\)campStartId\('military-export'\)/,
  "camp-military must start 'military-export' when Zone 2 is complete"
);

// 4. The export runtime registers the global the loader expects.
assert.match(
  exportZone,
  /MilitaryExportZone/,
  'zones/military-export.js must register MilitaryExportZone'
);

console.log('campaign-route.test.js: PASS — campaign loads military-export and reports v2.1 (static source checks)');
