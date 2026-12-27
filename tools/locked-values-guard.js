// [JOHNNY FIVE] B13 guard v4 — exact declaration checks vs actual backup source.
// [ORIN] consolidated audit items 38, 39, 40.
// Naming reconciliation (38): the preserved originals literally declare
// `brutal: 60`; the approved design/engine name is `brute: 60`. The guard
// checks the backup source as-is (changing it would alter a protected
// backup); engine/core.js LOCKED uses `brute`. Cost 60 unchanged either way.
// Automated: COSTS, BIO_MAX, INFECT_RANGE (both zones, exactly once each),
// City POP_TOTAL breakdown. Manual-only: threat stages, gun damage, police
// interval, HUD/control constraints, Residential population composition —
// see evidence report; no fake automation claimed.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = process.argv[2] || path.join(__dirname, '..');
let fail = 0;
function checkExactlyOnce(zone, name, source, regex) {
  const matches = source.match(new RegExp(regex.source, 'g')) || [];
  const ok = matches.length === 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${zone} ${name} (found ${matches.length}, require exactly 1)`);
  if (!ok) fail++;
}
for (const zone of ['zone1-city', 'zone2-residential']) {
  const p = path.join(root, 'backups', zone, 'index.html');
  let s;
  try { s = fs.readFileSync(p, 'utf8'); }
  catch (e) { console.log('FAIL missing', p); fail++; continue; }
  console.log(`${zone} sha256 ${crypto.createHash('sha256').update(s).digest('hex')}`);
  checkExactlyOnce(zone, 'COSTS exact (backup key brutal=60, design name Brute)', s,
    /var COSTS = \{ infector: 20, runner: 40, brutal: 60, mutator: 50 \};/);
  checkExactlyOnce(zone, 'BIO_MAX=100', s, /var BIO_MAX = 100;/);
  checkExactlyOnce(zone, 'INFECT_RANGE=72', s, /var INFECT_RANGE = 72;/);
  if (zone === 'zone1-city') {
    checkExactlyOnce(zone, 'POP_TOTAL=150 (122 civ + 13 police + 15 drivers)', s,
      /var POP_TOTAL = 150, POP_ON_FOOT = 135, POP_CIVILIANS = 122, POP_POLICE = 13, POP_DRIVERS = 15;/);
  }
}
console.log('MANUAL-ONLY (report audit): Residential pop 150 (12 police + 138 civ), threat 10/20/30/40, Zones1/2 gun 3/4/5/6, police 0.50s, HUD layout.');
try {
  const z3 = fs.readFileSync(path.join(root, 'zones', 'military-export.js'), 'utf8');
  checkExactlyOnce('zone3-military', 'Zone3-only damage MP4 soldier6 Sergeant7 jeep8', z3,
    /damage: \{ mp: 4, soldier: 6, sergeant: 7, jeep: 8 \}/);
  checkExactlyOnce('zone3-military', 'Zone3 bursts soldier/Sergeant5 jeep6', z3,
    /burst: \{ soldier: 5, sergeant: 5, jeep: 6 \}/);
  checkExactlyOnce('zone3-military', 'Zone3 conversion 25/45/65/80', z3,
    /var cumulative = \[0, 0\.25, 0\.45, 0\.65, LOCKED\.severeConversion\]\[level\];/);
} catch (e) { console.log('FAIL missing Zone3 military-export', e.message); fail++; }
console.log(fail ? `GUARD FAIL (${fail})` : 'GUARD PASS');
process.exit(fail ? 1 : 0);
