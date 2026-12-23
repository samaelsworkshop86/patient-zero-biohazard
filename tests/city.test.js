// [JOHNNY FIVE] City extraction + renderer-correction tests — composition,
// locked values, single engine renderer/scene/camera, lifecycle.
// Honest scope: Node cannot run the real City runtime (DOM/WebGL); the real
// boot + gameplay is verified in headless Chromium
// (tools/run-city-chromium.mjs). Here the adapter lifecycle runs against an
// injected fake runtime that mimics City's verbatim constructor calls, and
// the extracted source is asserted verbatim for population/locked literals.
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
  'var POP_TOTAL = 150, POP_ON_FOOT = 130, POP_CIVILIANS = 117, POP_POLICE = 13, POP_DRIVERS = 20;',
  'var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;',
  'h.shotCd = 0.50;',
  "spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');",
  "var bDmg = h.kind === 'mil' ? 5 : 4;",
  'jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6,',
  'var targetJeeps = Math.round(totalVehicles * 0.55);',
  'var soldierTarget = Math.round(convPool.length * 0.55);',
  "v.burstLeft = v.kind === 'jeep' ? 6 : 10;",
  'scale: customScale || 1.00,',
  'initThree();',
  'newGame(true); // live attract/demo mode behind the start card',
  'requestAnimationFrame(frame);',
  'function totalHumans()',
]) assert.ok(citySrc.includes(marker), 'missing verbatim marker: ' + marker);

// --- 1b. Exact Zone 2 character transplant (Aaron 2026-12-16) ---
// Verbatim from Studio Zone 2 export snapshot Dec 13, 2026 8:14:55 PM
// (Zone 2 v1.7). Function hashes must match the export exactly; the
// earlier recreation ('residential-zone2-look') must be gone.
const crypto = require('node:crypto');
function fnHash(src, name) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, 'missing function ' + name);
  const b = src.indexOf('{', i); let depth = 0;
  for (let j = b; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}' && --depth === 0)
      return crypto.createHash('sha256').update(src.slice(i, j + 1)).digest('hex');
  }
  throw new Error('brace match failed: ' + name);
}
assert.strictEqual(fnHash(citySrc, 'makeNeutralCharcoalSuitMat'),
  '328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392');
assert.strictEqual(fnHash(citySrc, 'getPatientZeroAssets'),
  '17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd');
assert.strictEqual(fnHash(citySrc, 'makePatientZeroMesh'),
  'fe51661e73fc1e58b8020b3d5ed2448b2374c59d8766de2bb7833531b0f71311');
assert.strictEqual(fnHash(citySrc, 'buildPlayerVisual'),
  'b1288ae2492ab4fc95c57dbce376fddef5d908f9205056e8a851efcc2b6b090a',
  'buildPlayerVisual must match exact Zone 2 (no beacon, YOU label)');
for (const marker of [
  'PATIENT ZERO — Approved Turnaround Model:',
  'suitMat: makeNeutralCharcoalSuitMat(0x2f3338, 0.80, 0.04),',
  'veinMat: new THREE.MeshStandardMaterial({ color: 0x34f560',
  'backNeckVeinMat: new THREE.MeshStandardMaterial({ color: 0x8cff9f',
  'grp.userData.veinMat = m.veinMat;',
  'grp.userData.backNeckVeinMat = m.backNeckVeinMat;',
  'if (pud.veinMat) pud.veinMat.emissiveIntensity = 1.15 + pVeinPulse * 1.05;',
  "// player mesh: exact Zone 2 (Residential) Patient Zero character",
]) assert.ok(citySrc.includes(marker), 'missing exact character marker: ' + marker);
assert.ok(!citySrc.includes('residential-zone2-look'), 'recreation must be gone');
assert.ok(!citySrc.includes('Classic hooded'), 'classic hooded player must be gone');
assert.ok(!citySrc.includes('hoodieMat'), 'hoodie materials must be gone');
const buildPlayerBlock = citySrc.split('function buildPlayerVisual(){')[1].split('function newGame')[0];
assert.ok(!buildPlayerBlock.includes('beacon'), 'no beacon (exact Zone 2 match)');
assert.ok(buildPlayerBlock.includes("makeLabelSprite('YOU'"), 'YOU label retained');

// --- 1c. Zone 2 uniform features port A1-A10 (Aaron 2026-12-16) ---
for (const [name, hash] of [
  ['_segHitsBox2D', 'fcb1524ec518ca0242f23b4e41ddb6094e604cde9f67aee85f816d5551b515e2'],
  ['hasBuildingLOS', '8b3bb4a0ddf93dc13f7b3d4d24d670ab650971ffac94af862a8c7cd34580e336'],
  ['flashMutDenied', '435438339b5c13f3cf181cfebe7847ed169ce8a979453b451385595b158f3f82'],
  ['attachMutateHighlight', 'c62ecb0f77e9a7306336aea43ec3589a62deeaffb414a1f97b5e5882cb8af232'],
  ['_trafficBlockedAhead', '5187c2a8ef5fac6befaaaa0892a92c81dcca8034da5002c7e346bcd4ea6706a4'],
  ['clampWorldBounds', '70e0e417bd9be0f6b55fdd451ea76b21c2c55a9e68d94a22cabacef2b34d53a7'],
  ['clampWorld', '571dad7b61d2f12f52eee8976fd92c19adb77bd74247712085eb9d476a8d1d3e'],
  ['moveWithSlide', '727a2cbae322e9cdfcfbf49ce24e0226070753d1ecea766cf4142722f32b103c'],
  ['tryMutate', 'b67b593d97d697d8e7ed3fe89b409b34bdb7c31385ecb636f77540cd82788160'],
  ['hurtPlayer', '9471764bc36bc37423e739458fbb7ab7d9ed6d60cafb874ec589c28311e43993'],
]) assert.strictEqual(fnHash(citySrc, name), hash, name + ' must match Zone 2 v1.7 verbatim');
for (const marker of [
  'id=\\"dmgDirWrap\\"', '#dmgDirArrow', '.mut.denied', // A1+A6 CSS/markup (JSON-escaped)
  'S.policeWarnT = 2.6;', 'var policeHold =', 'var canSee = hasBuildingLOS(h.x, h.y, target.x, target.y);',
  'var canSeeTgt = hasBuildingLOS(v.x, v.y, t.x, t.y);',
  '!hasBuildingLOS(px0, py0, s.x, s.y)', // A2 shot dies on building
  '_relocateTrafficCar(c)', 'c.blockedT >= 4.2', 'c.blockedT >= 1.8', '_nudgePedOutOfCar(c);', // A4
  'player: { x: startX, y: startY, r: 11,', 'var EDGE_BOUND = 28;', // A5+A10
  'attachMutateHighlight(nz);', 'flashMutDenied(cls);', // A6
  "makeLabelSprite('BRUTE', '#ff8a7a')", "makeLabelSprite('RUNNER', '#ffe27a')", // A7
  'p.ringMissT = 0.45;', // A8
  'if (td < 210) fleeFrom = threat;', 'else if (pd < 150 && h.kind === \'civ\') fleeFrom = tp;',
  'panicNearby(h.x, h.y, 160, 3);', // A9
  'buildCityBoundary();', "concrete.name = 'city-boundary-concrete';", // A10
  'ringMarker', 'humansRemaining <= 25', // last-humans marker preserved
]) assert.ok(citySrc.includes(marker), 'missing uniform-port marker: ' + marker);
assert.ok(!citySrc.includes("makeLabelSprite('BRUTAL'"), 'BRUTAL floating label must be gone');
assert.ok(!citySrc.includes("makeLabelSprite('STRIDER'"), 'STRIDER floating label must be gone');
assert.ok(citySrc.includes('brutal: 60'), 'locked brutal:60 key unchanged');
// Aaron Dec 17: edge barrier segments subtract building footprints.
assert.ok(citySrc.includes('inBuildingFootprint') && citySrc.includes('barrierSegments(gaps'), 'barrier gaps around edge buildings');
assert.ok(citySrc.includes('BARRIER_PAD = 40'), 'Studio barrier pad ported');
const tryMutateBlock = citySrc.split('function tryMutate(cls, fromAI){')[1].split('\nfunction ')[0];
assert.ok(!/toast|popup/i.test(tryMutateBlock), 'no mutation toast/popups (Aaron rule)');

// --- 2. Population composition: 117 civ + 13 police + 20 drivers = 150
// (Aaron 2026-12-16 drivers 15->20, foot civilians -5; Zone 2 matching
// composition is an integration spec in docs/CITY_DRIVERS_20_2026-12-16.md,
// Studio/Residential not edited) ---
const scattered = Number(citySrc.match(/var POP_SCATTERED = (\d+);/)[1]);
function spotCount(name) {
  const block = citySrc.match(new RegExp('var ' + name + ' = \\[([\\s\\S]*?)\\];'))[1];
  return (block.match(/\[\d+,\s*\d+\]/g) || []).length;
}
const street = spotCount('streetSpots');
const park = spotCount('parkSpots');
const park2 = spotCount('park2Spots');
assert.strictEqual(scattered, 84, 'scattered civilians 89->84');
assert.strictEqual(scattered + street + park + park2, 117,
  `civilians ${scattered}+${street}+${park}+${park2} !== 117`);
assert.ok(citySrc.includes("for (var j = 0; j < POP_POLICE; j++) spawnHuman('police');"));
assert.ok(citySrc.includes('for (var i = 0; i < 20; i++){'), 'traffic loop must spawn 20 drivers');
const trafficKinds = citySrc.match(/var trafficKinds = \[([^\]]+)\]; \/\* 20 drivers/)[1]
  .match(/'[a-z]+'/g).map(x => x.slice(1, -1));
assert.strictEqual(trafficKinds.length, 20, '20 traffic kinds/drivers');
assert.deepStrictEqual(trafficKinds.slice(15), ['car', 'pickup', 'car', 'van', 'car'],
  '5 added civilian vehicles appended, first 15 slots preserved');
// Deterministic spawn distribution: recompute lane positions, no overlap.
{
  const RX = [180, 620, 1060, 1500, 1940, 2380, 2820, 3260, 3900];
  const RY = [180, 600, 1020, 1440, 1860, 2280, 2880];
  const cars = [];
  for (let i = 0; i < 20; i++) {
    const dir = i % 4, tLen = (dir === 0 || dir === 2) ? 4260 : 3060;
    const rIdx = (dir === 0 || dir === 2) ? (i * 2 + 1) % RY.length : (i * 3 + 2) % RX.length;
    let pos = 260 + ((i * 521) % (tLen - 520));
    if ((dir === 1 || dir === 3) && RX[rIdx] === 1500 && pos > 540 && pos < 1080) pos = 1650;
    const lane = (dir === 0 || dir === 3) ? 24 : -24;
    cars.push((dir === 0 || dir === 2) ? { x: pos, y: RY[rIdx] + lane, dir, rIdx, pos }
                                       : { x: RX[rIdx] + lane, y: pos, dir, rIdx, pos });
  }
  let minGap = 1e9;
  for (let a = 0; a < 20; a++) for (let b = a + 1; b < 20; b++)
    minGap = Math.min(minGap, Math.hypot(cars[a].x - cars[b].x, cars[a].y - cars[b].y));
  assert.ok(minGap >= 120, 'traffic spawn min center gap ' + minGap + ' must avoid overlap/jam');
  const lanes = {};
  for (const c of cars) (lanes[c.dir + ':' + c.rIdx] ||= []).push(c.pos);
  for (const v of Object.values(lanes)) {
    v.sort((a, b) => a - b);
    for (let i = 1; i < v.length; i++)
      assert.ok(v[i] - v[i - 1] >= 500, 'same-lane spawn gap too small');
  }
}
assert.strictEqual(117 + 13 + 20, LOCKED.population);
assert.deepStrictEqual(
  { cap: LOCKED.biomassCap, costs: LOCKED.costs, threat: [...LOCKED.threat],
    range: LOCKED.infectRange, gun: LOCKED.gunDamage, interval: LOCKED.policeFireIntervalSec },
  { cap: 100, costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    threat: [10, 20, 30, 40], range: 72,
    gun: { police: 3, swat: 4, military: 5, jeep: 6 }, interval: 0.5 });

// --- 3. Definition shape: no locked override, engine renderer, real hooks ---
const def = createCityZone({});
assert.strictEqual(def.id, 'city');
assert.strictEqual(def.ownsRenderer, false, 'City must not own a renderer [ORIN a804ce1]');
assert.strictEqual(def.drivesRender, true);
assert.strictEqual(def.hidesShellUi, true);
assert.doesNotThrow(() => validateConfig(def.config));
assert.ok(!/population|biomass|costs|threat|infectRange/.test(JSON.stringify(def.config)),
  'config must not carry locked keys');
for (const fn of ['build', 'update', 'cleanup', 'diagnostics', 'testHooks'])
  assert.strictEqual(typeof def[fn], 'function', fn);

// --- 4. Shell wiring present ---
for (const marker of ['zoneMount', 'CityZone', 'drivesRender', 'hidesShellUi',
  'ctx.renderer = renderer', 'ctx.camera = camera', 'bootReq'])
  assert.ok(shellSrc.includes(marker), 'shell missing ' + marker);
assert.ok(!shellSrc.includes('ownsRenderer'), 'shell must not carry ownsRenderer');
for (const marker of ['id="city"', 'id="zoneMount"'])
  assert.ok(indexSrc.includes(marker), 'index missing ' + marker);
assert.ok(shellSrc.includes("city:'zones/city.js'"), 'shell missing lazy city script');
assert.ok(!indexSrc.includes('#c{display:none}'),
  'engine canvas must stay visible while City is active (single context)');

// --- 5. Honest failure without a browser (no placeholder success) ---
async function noBrowser() {
  const engine = createEngine();
  await assert.rejects(engine.load(createCityZone({})), /requires a browser/);
  assert.strictEqual(engine.state, 'idle', 'rollback must return engine to idle');
}

// --- 6. Adapter lifecycle + single engine renderer (repeated transitions) ---
function fakeEngine(record) {
  const scene = {
    children: [], background: 'baseline-bg', fog: null,
    add(c) { this.children.push(c); },
    remove(c) { this.children = this.children.filter(x => x !== c); },
  };
  const renderer = {
    domElement: { remove() { record.canvasRemoved++; } },
    shadowMap: { enabled: false, type: 0, autoUpdate: true, needsUpdate: false },
    toneMapping: 0, toneMappingExposure: 1, outputColorSpace: 'srgb',
    _pr: 2, info: { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 } },
    getPixelRatio() { return this._pr; },
    setPixelRatio(v) { this._pr = v; },
    setSize() {}, render() { record.renders++; },
    dispose() { record.rendererDispose++; },
    forceContextLoss() { record.forceContextLoss++; },
  };
  const camera = {
    fov: 60, aspect: 1.6, near: 0.1, far: 100,
    position: { x: 0, y: 2, z: 7, set(x, y, z) { this.x = x; this.y = y; this.z = z; } },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    updateProjectionMatrix() {},
  };
  return { scene, renderer, camera };
}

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
    createElement: () => ({ className: '', innerHTML: '', style: {}, remove() { record.placeholderRemoved++; } }),
    body: { appendChild() {} },
  };
  const mount = { children: [], appendChild(c) { this.children.push(c); record.host = c; } };
  const eng = fakeEngine(record);
  // Mimics City's verbatim initThree constructor calls + settings changes.
  const runtime = (env) => {
    env.window.addEventListener('resize', () => {});
    env.window.addEventListener('keydown', () => {});
    const renderer = new env.THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(1);
    renderer.toneMapping = 4; renderer.toneMappingExposure = 1.35;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = 1;
    renderer.shadowMap.autoUpdate = false;
    const holder = { children: [], appendChild(c) { this.children.push(c); record.holderChildren = this.children; } };
    holder.appendChild(renderer.domElement);
    const scene = new env.THREE.Scene();
    scene.background = 'city-sky'; scene.fog = { near: 90, far: 210 };
    const camera = new env.THREE.PerspectiveCamera(55, 1.6, 0.4, 225);
    camera.position.set(10, 20, 30);
    const mesh = {
      geometry: { dispose() { record.geometryDispose++; } },
      material: { dispose() { record.materialDispose++; }, map: { dispose() { record.textureDispose++; } } },
      traverse(fn) { fn(this); },
    };
    scene.add(mesh);
    renderer.render(scene, camera);
    let frame = (ts) => { record.frames.push(ts); env.requestAnimationFrame(frame); };
    env.requestAnimationFrame(frame);
    return {
      diagnostics: () => ({
        totalHumans: 150, onFoot: 130, kinds: { civ: 117, police: 13 },
        drivers: 20, traffic: 20, infected: 0, threat: 0, demo: true, running: true,
        costs: { infector: 20, runner: 40, brutal: 60, mutator: 50 },
        biomassCap: 100, infectRange: 72, sceneChildren: scene.children.length,
        hasRenderer: true, hasScene: true, hasCamera: true,
        _renderer: renderer, _scene: scene, _camera: camera,
      }),
      testHooks: {},
    };
  };
  return { window: win, document: doc, THREE: {}, mount, runtime,
    renderer: eng.renderer, scene: eng.scene, camera: eng.camera, _eng: eng };
}

function freshRecord() {
  return { added: [], removed: [], frames: [], host: null, holderChildren: [],
    renders: 0, rendererDispose: 0, forceContextLoss: 0, canvasRemoved: 0,
    placeholderRemoved: 0, geometryDispose: 0, materialDispose: 0, textureDispose: 0 };
}

async function lifecycle() {
  // Repeated City transitions on ONE engine + ONE engine renderer/scene/
  // camera: cleanup/resource counts must return to baseline every cycle.
  const record = freshRecord();
  const deps = fakeDeps(record);
  const engine = createEngine();
  const zone = createCityZone(deps);
  for (let cycle = 0; cycle < 5; cycle++) {
    record.added = []; record.removed = []; record.frames = [];
    await engine.load(zone);
    assert.strictEqual(engine.state, 'active');
    const d0 = zone.diagnostics();
    assert.strictEqual(d0.totalHumans, 150);
    assert.strictEqual(d0.renderers, 1, 'exactly one renderer serves City');
    assert.strictEqual(d0.rendererCreations, 1);
    assert.strictEqual(d0.sceneCreations, 1);
    assert.strictEqual(d0.cameraCreations, 1);
    assert.strictEqual(d0.rendererIsEngineFacade, true);
    assert.strictEqual(d0.sceneIsEngine, true);
    assert.strictEqual(d0.cameraIsEngine, true);
    assert.strictEqual(d0._renderer, undefined, 'raw refs stripped from diagnostics');
    assert.strictEqual(record.holderChildren.length, 1);
    assert.notStrictEqual(record.holderChildren[0], deps.renderer.domElement,
      'engine canvas must never be appended into City shadow DOM');
    assert.strictEqual(deps.camera.fov, 55, 'City camera params applied to engine camera');
    assert.strictEqual(deps.scene.children.length, 1, 'City child in engine scene');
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
    // Engine objects survive City teardown, restored to baseline.
    assert.strictEqual(deps.scene.children.length, 0, 'City children removed from engine scene');
    assert.strictEqual(deps.scene.background, 'baseline-bg');
    assert.strictEqual(deps.scene.fog, null);
    assert.strictEqual(deps.camera.fov, 60); assert.strictEqual(deps.camera.near, 0.1);
    assert.strictEqual(deps.camera.far, 100);
    assert.deepStrictEqual(
      [deps.camera.position.x, deps.camera.position.y, deps.camera.position.z], [0, 2, 7]);
    assert.strictEqual(deps.renderer.getPixelRatio(), 2);
    assert.strictEqual(deps.renderer.toneMapping, 0);
    assert.strictEqual(deps.renderer.shadowMap.enabled, false);
    assert.strictEqual(record.rendererDispose, 0, 'engine renderer never disposed by zone');
    assert.strictEqual(record.forceContextLoss, 0, 'engine context never force-lost by zone');
    assert.strictEqual(record.canvasRemoved, 0, 'engine canvas never removed by zone');
  }
  assert.strictEqual(record.geometryDispose, 5, 'City geometry disposed once per cycle');
  assert.strictEqual(record.materialDispose, 5);
  assert.strictEqual(record.textureDispose, 5);
  assert.strictEqual(record.renders, 5);
}

// --- 6b. Missing engine renderer/scene/camera refuses a second context ---
async function noEngineRenderer() {
  const record = freshRecord();
  const deps = fakeDeps(record);
  delete deps.renderer; delete deps.scene; delete deps.camera;
  const engine = createEngine();
  await assert.rejects(engine.load(createCityZone(deps)), /second WebGL context/);
  assert.strictEqual(engine.state, 'idle');
  assert.strictEqual(record.host, null, 'no DOM mounted on refusal');
}

// --- 7. Locked mismatch in runtime diagnostics fails the build ---
async function mismatch() {
  const record = freshRecord();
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
  await noEngineRenderer();
  await mismatch();
  console.log('CITY TESTS PASS: Zone 2 uniform features A1-A10 (verbatim function hashes, damage arc, LOS, police warn 2.6, unstuck, r11/slide, highlight/denied no toast, BRUTE/RUNNER, ring miss, flee radii, boundary), exact Zone 2 v1.7 character transplant ' +
    '(function hashes match Studio export, vein pulse, no recreation, ' +
    'no classic hoodie, no beacon, YOU label), verbatim locked literals, composition 117+13+20=150 ' +
    `(civ ${scattered}+${street}+${park}+${park2}), no locked config override, ` +
    'ownsRenderer=false/drivesRender, shell ctx renderer/camera wiring, ' +
    'honest no-browser failure + rollback, 5 repeated City transitions on ' +
    'one engine renderer/scene/camera (single-context identity, placeholder ' +
    'domElement, baseline restore, engine renderer/canvas never disposed/' +
    'force-lost/removed, registries empty), missing-engine-renderer refusal, ' +
    'locked-mismatch build rejection.');
})().catch((e) => { console.error('CITY TESTS FAIL:', e); process.exit(1); });
