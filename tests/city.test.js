// [JOHNNY FIVE] City extraction tests — composition, locked values, lifecycle.
// Honest scope: Node cannot run the real City runtime (DOM/WebGL); the real
// boot is verified in headless Chromium (tools/run-city-chromium.mjs).
// Here the adapter lifecycle runs against an injected fake runtime, and the
// extracted source is asserted verbatim for population/locked literals.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { createEngine, LOCKED, validateConfig } = require('../engine/core.js');
const { createCityZone } = require('../zones/city.js');

const citySrc = fs.readFileSync(path.join(__dirname, '..', 'zones', 'city.js'), 'utf8');
const shellSrc = fs.readFileSync(path.join(__dirname, '..', 'engine', 'shell.js'), 'utf8');
const indexSrc = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// --- 1. Verbatim locked literals in the extracted runtime ---
for (const marker of [
  'var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };',
  'var BIO_MAX = 100;',
  'var INFECT_RANGE = 72;',
  'var POP_TOTAL = 150, POP_ON_FOOT = 135, POP_CIVILIANS = 122, POP_POLICE = 13, POP_DRIVERS = 15;',
  'var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;',
  'h.shotCd = 0.50;',
  "spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');",
  "var bDmg = h.kind === 'mil' ? 5 : 4;",
  'jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6,',
  'initThree();',
  'newGame(true); // live attract/demo mode behind the start card',
  'requestAnimationFrame(frame);',
  'function totalHumans()',
]) assert.ok(citySrc.includes(marker), 'missing verbatim marker: ' + marker);

// --- 2. Population composition arithmetic: 122 civ + 13 police + 15 drivers ---
const scattered = Number(citySrc.match(/var POP_SCATTERED = (\d+);/)[1]);
function spotCount(name) {
  const block = citySrc.match(new RegExp('var ' + name + ' = \\[([\\s\\S]*?)\\];'))[1];
  return (block.match(/\[\d+,\s*\d+\]/g) || []).length;
}
const street = spotCount('streetSpots');
const park = spotCount('parkSpots');
const park2 = spotCount('park2Spots');
assert.strictEqual(scattered + street + park + park2, 122,
  `civilians ${scattered}+${street}+${park}+${park2} !== 122`);
assert.ok(citySrc.includes("for (var j = 0; j < POP_POLICE; j++) spawnHuman('police');"));
assert.ok(citySrc.includes('for (var i = 0; i < 15; i++){'), 'traffic loop must spawn 15 drivers');
assert.strictEqual(122 + 13 + 15, LOCKED.population);
assert.deepStrictEqual(
  { cap: LOCKED.biomassCap, costs: LOCKED.costs, threat: [...LOCKED.threat],
    range: LOCKED.infectRange, gun: LOCKED.gunDamage, interval: LOCKED.policeFireIntervalSec },
  { cap: 100, costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    threat: [10, 20, 30, 40], range: 72,
    gun: { police: 3, swat: 4, military: 5, jeep: 6 }, interval: 0.5 });

// --- 3. Definition shape: no locked override, ownsRenderer, real hooks ---
const def = createCityZone({});
assert.strictEqual(def.id, 'city');
assert.strictEqual(def.ownsRenderer, true);
assert.doesNotThrow(() => validateConfig(def.config));
assert.ok(!/population|biomass|costs|threat|infectRange/.test(JSON.stringify(def.config)),
  'config must not carry locked keys');
for (const fn of ['build', 'update', 'cleanup', 'diagnostics'])
  assert.strictEqual(typeof def[fn], 'function', fn);

// --- 4. Shell wiring present ---
for (const marker of ['zoneMount', 'window.CityZone', 'ownsRenderer', 'zone=city'])
  assert.ok(shellSrc.includes(marker), 'shell missing ' + marker);
for (const marker of ['id="city"', 'zones/city.js', 'id="zoneMount"'])
  assert.ok(indexSrc.includes(marker), 'index missing ' + marker);

// --- 5. Honest failure without a browser (no placeholder success) ---
async function noBrowser() {
  const engine = createEngine();
  await assert.rejects(engine.load(createCityZone({})), /requires a browser/);
  assert.strictEqual(engine.state, 'idle', 'rollback must return engine to idle');
}

// --- 6. Adapter lifecycle against injected runtime (3 cycles) ---
function fakeDeps(record) {
  const listeners = new Map();
  const win = {
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    performance: { now: () => 0 },
    addEventListener(type, fn) { listeners.set(type, fn); record.added.push(type); },
    removeEventListener(type) { listeners.delete(type); record.removed.push(type); },
    matchMedia: () => ({ matches: false }),
  };
  const doc = {
    createElement: () => ({ className: '', innerHTML: '', style: {} }),
    body: { appendChild() {} },
  };
  const mount = { children: [], appendChild(c) { this.children.push(c); record.host = c; } };
  const runtime = (env) => {
    env.window.addEventListener('resize', () => {});
    env.window.addEventListener('keydown', () => {});
    let frame = (ts) => { record.frames.push(ts); env.requestAnimationFrame(frame); };
    env.requestAnimationFrame(frame);
    return {
      diagnostics: () => ({
        totalHumans: 150, onFoot: 135, kinds: { civ: 122, police: 13 },
        drivers: 15, traffic: 15, infected: 0, threat: 0, demo: true, running: true,
        costs: { infector: 20, runner: 40, brutal: 60, mutator: 50 },
        biomassCap: 100, infectRange: 72,
        hasRenderer: true, hasScene: true, hasCamera: true,
      }),
    };
  };
  return { window: win, document: doc, THREE: {}, mount, runtime };
}

async function lifecycle() {
  for (let cycle = 0; cycle < 3; cycle++) {
    const record = { added: [], removed: [], frames: [], host: null };
    const engine = createEngine();
    const zone = createCityZone(fakeDeps(record));
    await engine.load(zone);
    assert.strictEqual(engine.state, 'active');
    assert.strictEqual(zone.diagnostics().totalHumans, 150);
    engine.update(0.016); engine.update(0.016); engine.update(0.016);
    assert.strictEqual(record.frames.length, 3, 'engine update must drive City frame');
    assert.ok(record.host.innerHTML.includes('id="wrap"'), 'City markup mounted');
    assert.ok(record.host.innerHTML.includes('Patient Zero'), 'City start card mounted');
    await engine.unload();
    assert.strictEqual(engine.state, 'idle');
    assert.deepStrictEqual(record.removed.sort(), ['keydown', 'resize'],
      'window listeners removed on unload');
    assert.strictEqual(record.host.innerHTML, '', 'mount cleared on unload');
    assert.strictEqual(zone.diagnostics(), null);
    const d = engine.diagnostics();
    assert.strictEqual(d.listeners, 0); assert.strictEqual(d.timers, 0);
    assert.strictEqual(d.resources, 0); assert.strictEqual(d.cleanups, 0);
  }
}

// --- 7. Locked mismatch in runtime diagnostics fails the build ---
async function mismatch() {
  const record = { added: [], removed: [], frames: [], host: null };
  const deps = fakeDeps(record);
  const realRuntime = deps.runtime;
  deps.runtime = (env) => {
    const r = realRuntime(env);
    const d = r.diagnostics();
    d.totalHumans = 149;
    return { diagnostics: () => d };
  };
  const engine = createEngine();
  await assert.rejects(engine.load(createCityZone(deps)), /locked-value mismatch totalHumans/);
  assert.strictEqual(engine.state, 'idle');
}

(async () => {
  await noBrowser();
  await lifecycle();
  await mismatch();
  console.log('CITY TESTS PASS: verbatim locked literals, composition 122+13+15=150 ' +
    `(civ ${scattered}+${street}+${park}+${park2}), no locked config override, ` +
    'shell wiring, honest no-browser failure + rollback, 3 adapter lifecycle ' +
    'cycles (mount/frame-drive/listener+DOM cleanup, registries empty), ' +
    'locked-mismatch build rejection.');
})().catch((e) => { console.error('CITY TESTS FAIL:', e); process.exit(1); });
