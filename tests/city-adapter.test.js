'use strict';
const assert = require('node:assert/strict');
const { createEngine, LOCKED } = require('../engine/core.js');
const CityZone = require('../zones/city.js');

async function main() {
  assert.equal(CityZone.id, 'city');
  assert.deepEqual(CityZone.config, {});
  assert.equal(CityZone.integrationStatus, 'blocked-pending-legacy-extraction');
  assert.equal(LOCKED.population, 150);
  assert.equal(Object.hasOwn(CityZone.config, 'population'), false);

  const engine = createEngine();
  await assert.rejects(
    engine.load(CityZone),
    /City integration is not implemented: extract the preserved legacy City runtime/
  );
  assert.equal(engine.state, 'idle', 'placeholder must not report a successful active City zone');
  assert.equal(engine.zone, null);
  assert.deepEqual(engine.diagnostics().resources, 0);
  assert.deepEqual(engine.diagnostics().listeners, 0);
  assert.deepEqual(engine.diagnostics().timers, 0);
  await engine.shutdown();
  console.log('CITY ADAPTER SAFETY GATE PASS: no locked-value override; incomplete adapter fails explicitly and rolls back cleanly.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
