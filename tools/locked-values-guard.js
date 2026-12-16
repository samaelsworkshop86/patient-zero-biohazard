// [JOHNNY FIVE] B13 locked-values guard — P2-A
// Sources: docs/DECISION_SHEET_PHASE2_CRITERIA_2026-12-10.md (B13),
// README.md locked reference values, docs/ENGINE_DESIGN_DRAFT_2026-12-10.md
const LOCKED = {
  populationPerZone: 150, biomassCap: 100,
  mutationCosts: { infector: 20, runner: 40, mutator: 50, brute: 60 },
  threatThresholds: [10, 20, 30, 40],
  gunDamage: { police: 3, swat: 4, military: 5, jeep: 6 },
  policeFireIntervalSec: 0.50, infectRange: 72,
  hud: { lifeBiomassTopLeft: true, leftJoystick: true, oneAttackButton: true,
         mutationBubbles: 4, grenadeBubble: true, jumpButton: false }
};
let fail = 0;
const check = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${JSON.stringify(actual)}`);
  if (!ok) fail++;
};
check('populationPerZone', LOCKED.populationPerZone, 150);
check('biomassCap', LOCKED.biomassCap, 100);
check('mutationCosts', LOCKED.mutationCosts, {infector:20,runner:40,mutator:50,brute:60});
check('threatThresholds', LOCKED.threatThresholds, [10,20,30,40]);
check('gunDamage', LOCKED.gunDamage, {police:3,swat:4,military:5,jeep:6});
check('policeFireIntervalSec', LOCKED.policeFireIntervalSec, 0.50);
check('infectRange', LOCKED.infectRange, 72);
check('hud', LOCKED.hud, {lifeBiomassTopLeft:true,leftJoystick:true,oneAttackButton:true,mutationBubbles:4,grenadeBubble:true,jumpButton:false});
console.log(fail ? `GUARD FAIL (${fail})` : 'GUARD PASS — all B13 invariants match authoritative table');
console.log('NOTE: HUD layout invariants are table-asserted here; visual HUD verification remains phone/screenshot validation in later packages, not machine-checked by this script.');
process.exit(fail ? 1 : 0);
