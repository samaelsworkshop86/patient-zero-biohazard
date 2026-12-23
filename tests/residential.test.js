// [JOHNNY FIVE] Residential extraction tests — provenance, composition,
// locked values, single engine renderer/scene/camera, lifecycle.
// Honest scope: Node cannot run the real Residential runtime (DOM/WebGL);
// real boot + gameplay is verified in headless Chromium
// (tools/run-residential-chromium.mjs). Here the adapter lifecycle runs
// against an injected fake runtime mimicking Residential's verbatim
// constructor calls, and the extracted source is asserted for provenance,
// population and locked literals.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createEngine, LOCKED, validateConfig } = require('../engine/core.js');
const { createResidentialZone } = require('../zones/residential.js');

const src = fs.readFileSync(path.join(__dirname, '..', 'zones', 'residential.js'), 'utf8');
const genSrc = fs.readFileSync(path.join(__dirname, '..', 'tools', 'extract-residential.py'), 'utf8');
const shellSrc = fs.readFileSync(path.join(__dirname, '..', 'engine', 'shell.js'), 'utf8');
const indexSrc = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// --- 1. Provenance: exact Dec 13 v1.7 export, not the Dec 10 backup ---
assert.ok(src.includes('sha256 6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a'),
  'adapter must record exact Dec 13 export hash');
assert.ok(genSrc.includes('assert sha == "6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a"'),
  'generator must hash-gate the exact source');
assert.ok(src.includes('Zone 2 \\u00b7 v1.8') || src.includes('Zone 2 · v1.8'), 'campaign v1.8 label');
// Aaron Dec 17: SCHOOL sign centered on grass strip (x1020-1215 y942-1082) behind bike racks at center (1118,1012), racks at (1075,1140/1195).
assert.ok(src.includes('var msX = to3X(1118), msZ = to3Z(1012);'), 'school sign centered on grass strip behind bike racks');
assert.ok(!src.includes('to3X(1365)'), 'school sign off sidewalk edge');

// --- 2. Verbatim locked literals + Residential content ---
for (const marker of [
  'var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };',
  'var BIO_MAX = 100;',
  'var INFECT_RANGE = 72;',
  'var ZONE_POP = 150;',
  'var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;',
  'h.shotCd = 0.50;',
  "spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');",
  "var bDmg = h.kind === 'mil' ? 5 : 4;",
  'jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6,',
  'var targetJeeps = Math.round(totalVehicles * 0.55);',
  'var soldierTarget = Math.round(convPool.length * 0.55);',
  "v.burstLeft = v.kind === 'jeep' ? 6 : 10;",
  'scale: customScale || 1.00,',
  'player: { x: startX, y: startY, r: 11,',
  'var EDGE_BOUND = 28;',
  'S.policeWarnT = 2.6;',
  'function hasBuildingLOS(',
  'function buildNeighborhoodBoundary()',
  'function updatePlaygroundKids(',
  'function assignPlaygroundKid(',
  "var yardSlots = ['swing0', 'swing1', 'slide', 'seesaw0', 'seesaw1'];",
  "var extraPgSlots = ['dome', 'tower'];",
  "makeLabelSprite('BRUTE'",
  "makeLabelSprite('RUNNER'",
  "makeLabelSprite('INFECTOR'",
  "makeLabelSprite('MUTATOR'",
  'initThree();',
  'newGame(true); // live attract/demo mode behind the start card',
  'requestAnimationFrame(frame);',
  'function totalHumans()',
]) assert.ok(src.includes(marker), 'missing marker: ' + marker);
assert.ok(!src.includes("makeLabelSprite('BRUTAL'"), 'BRUTAL floating label must be gone');
assert.ok(!src.includes("makeLabelSprite('STRIDER'"), 'STRIDER floating label must be gone');

// Exact character Aaron chose (hashes match Studio export / City transplant).
function fnHash(s, name) {
  const i = s.indexOf('function ' + name + '(');
  assert.ok(i >= 0, 'missing function ' + name);
  const b = s.indexOf('{', i); let depth = 0;
  for (let j = b; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}' && --depth === 0)
      return crypto.createHash('sha256').update(s.slice(i, j + 1)).digest('hex');
  }
  throw new Error('brace match failed: ' + name);
}
for (const [name, hash] of [
  ['makeNeutralCharcoalSuitMat', '328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392'],
  ['getPatientZeroAssets', '17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd'],
  ['makePatientZeroMesh', 'fe51661e73fc1e58b8020b3d5ed2448b2374c59d8766de2bb7833531b0f71311'],
  ['buildPlayerVisual', 'b1288ae2492ab4fc95c57dbce376fddef5d908f9205056e8a851efcc2b6b090a'],
  ['hasBuildingLOS', '8b3bb4a0ddf93dc13f7b3d4d24d670ab650971ffac94af862a8c7cd34580e336'],
  ['tryMutate', 'b67b593d97d697d8e7ed3fe89b409b34bdb7c31385ecb636f77540cd82788160'],
  ['hurtPlayer', '9471764bc36bc37423e739458fbb7ab7d9ed6d60cafb874ec589c28311e43993'],
]) assert.strictEqual(fnHash(src, name), hash, name + ' must match Zone 2 v1.7 verbatim');
const buildPlayerBlock = src.split('function buildPlayerVisual(){')[1].split('function newGame')[0];
assert.ok(!buildPlayerBlock.includes('beacon'), 'no beacon (exact Zone 2)');
assert.ok(buildPlayerBlock.includes("makeLabelSprite('YOU'"), 'YOU label retained');

// --- 3. Aaron composition: 20 drivers (16 civ + mail + garbage + 2 patrol)
// + 120 foot civilians (kids included) + 10 foot police = 150; police 12 ---
assert.ok(src.includes('var remainingCivs = ZONE_POP - (S.humans.length + 20);'),
  'scattered remainder must reserve 20 drivers');
assert.ok(!src.includes('S.humans.length + 15'), 'old 15-driver reserve must be gone');
const trafficKinds = src.match(/var trafficKinds = \[([^\]]+)\]; \/\* 20 drivers/)[1]
  .match(/'[a-z]+'/g).map(x => x.slice(1, -1));
assert.strictEqual(trafficKinds.length, 20, '20 traffic kinds/drivers');
assert.deepStrictEqual(trafficKinds.slice(0, 15),
  ['car', 'pickup', 'van', 'car', 'mailtruck', 'car', 'van', 'pickup', 'car',
   'garbagetruck', 'car', 'pickup', 'van', 'squad', 'squad'],
  'first 15 spawn slots preserved (mail/garbage/patrol fixed spots)');
assert.deepStrictEqual(trafficKinds.slice(15), ['car', 'pickup', 'car', 'van', 'car'],
  '5 added civilian vehicles appended');
const kindCount = k => trafficKinds.filter(x => x === k).length;
assert.strictEqual(kindCount('mailtruck'), 1);
assert.strictEqual(kindCount('garbagetruck'), 1);
assert.strictEqual(kindCount('squad'), 2, '2 patrol drivers');
assert.strictEqual(20 - 1 - 1 - 2, 16, '16 civilian drivers');
assert.strictEqual(120 + 10 + 20, LOCKED.population);
assert.deepStrictEqual(
  { cap: LOCKED.biomassCap, costs: LOCKED.costs, threat: [...LOCKED.threat],
    range: LOCKED.infectRange, gun: LOCKED.gunDamage, interval: LOCKED.policeFireIntervalSec },
  { cap: 100, costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    threat: [10, 20, 30, 40], range: 72,
    gun: { police: 3, swat: 4, military: 5, jeep: 6 }, interval: 0.5 });

// --- 4. Definition shape + shell wiring ---
const def = createResidentialZone({});
assert.strictEqual(def.id, 'residential');
assert.strictEqual(def.ownsRenderer, false, 'Residential must not own a renderer');
assert.strictEqual(def.drivesRender, true);
assert.strictEqual(def.hidesShellUi, true);
assert.doesNotThrow(() => validateConfig(def.config));
assert.ok(!/population|biomass|costs|threat|infectRange/.test(JSON.stringify(def.config)),
  'config must not carry locked keys');
for (const fn of ['build', 'update', 'cleanup', 'diagnostics', 'testHooks'])
  assert.strictEqual(typeof def[fn], 'function', fn);
for (const marker of ['ResidentialZone', 'bootReq', "bind('residential'"])
  assert.ok(shellSrc.includes(marker), 'shell missing ' + marker);
for (const marker of ['id="residential"', 'residential-zone-host'])
  assert.ok(indexSrc.includes(marker), 'index missing ' + marker);
assert.ok(shellSrc.includes("residential:'zones/residential.js'"), 'shell missing lazy residential script');

// --- 5. Honest failure without a browser ---
async function noBrowser() {
  const engine = createEngine();
  await assert.rejects(engine.load(createResidentialZone({})), /requires a browser/);
  assert.strictEqual(engine.state, 'idle');
}

// --- 6. Adapter lifecycle + single engine renderer (repeated transitions) ---
function freshRecord() {
  return { added: [], removed: [], frames: [], host: null, holderChildren: [],
    renders: 0, rendererDispose: 0, forceContextLoss: 0, canvasRemoved: 0,
    geometryDispose: 0, materialDispose: 0, textureDispose: 0 };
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
    createElement: () => ({ className: '', innerHTML: '', style: {}, remove() {} }),
    body: { appendChild() {} },
  };
  const mount = { children: [], appendChild(c) { this.children.push(c); record.host = c; } };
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
    getPixelRatio() { return this._pr; }, setPixelRatio(v) { this._pr = v; },
    setSize() {}, render() { record.renders++; },
    dispose() { record.rendererDispose++; },
    forceContextLoss() { record.forceContextLoss++; },
  };
  const camera = {
    fov: 60, aspect: 1.6, near: 0.1, far: 100,
    position: { x: 0, y: 2, z: 7, set(x, y, z) { this.x = x; this.y = y; this.z = z; } },
    quaternion: { x: 0, y: 0, z: 0, w: 1 }, updateProjectionMatrix() {},
  };
  const runtime = (env) => {
    env.window.addEventListener('resize', () => {});
    env.window.addEventListener('keydown', () => {});
    const r = new env.THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(1); r.toneMapping = 4; r.toneMappingExposure = 1.2;
    r.shadowMap.enabled = true; r.shadowMap.type = 1; r.shadowMap.autoUpdate = false;
    const holder = { children: [], appendChild(c) { this.children.push(c); record.holderChildren = this.children; } };
    holder.appendChild(r.domElement);
    const sc = new env.THREE.Scene();
    sc.background = 'sunset-sky'; sc.fog = { near: 90, far: 210 };
    const cam = new env.THREE.PerspectiveCamera(55, 1.6, 0.4, 225);
    cam.position.set(10, 20, 30);
    const mesh = {
      geometry: { dispose() { record.geometryDispose++; } },
      material: { dispose() { record.materialDispose++; }, map: { dispose() { record.textureDispose++; } } },
      traverse(fn) { fn(this); },
    };
    sc.add(mesh);
    r.render(sc, cam);
    let frame = (ts) => { record.frames.push(ts); env.requestAnimationFrame(frame); };
    env.requestAnimationFrame(frame);
    return {
      diagnostics: () => ({
        totalHumans: 150, onFoot: 130, kinds: { civ: 120, police: 10 },
        drivers: 20, traffic: 20, policeTotal: 12, kids: 30, playgroundKids: 7,
        infected: 0, threat: 0, demo: true, running: true,
        costs: { infector: 20, runner: 40, brutal: 60, mutator: 50 },
        biomassCap: 100, infectRange: 72, sceneChildren: sc.children.length,
        hasRenderer: true, hasScene: true, hasCamera: true,
        _renderer: r, _scene: sc, _camera: cam,
      }),
      testHooks: {},
    };
  };
  return { window: win, document: doc, THREE: {}, mount, runtime, renderer, scene, camera };
}

async function lifecycle() {
  const record = freshRecord();
  const deps = fakeDeps(record);
  const engine = createEngine();
  const zone = createResidentialZone(deps);
  for (let cycle = 0; cycle < 5; cycle++) {
    record.added = []; record.removed = []; record.frames = [];
    await engine.load(zone);
    assert.strictEqual(engine.state, 'active');
    const d0 = zone.diagnostics();
    assert.strictEqual(d0.totalHumans, 150);
    assert.strictEqual(d0.renderers, 1, 'exactly one renderer serves Residential');
    assert.strictEqual(d0.rendererCreations, 1);
    assert.strictEqual(d0.sceneCreations, 1);
    assert.strictEqual(d0.cameraCreations, 1);
    assert.strictEqual(d0.rendererIsEngineFacade, true);
    assert.strictEqual(d0.sceneIsEngine, true);
    assert.strictEqual(d0.cameraIsEngine, true);
    assert.strictEqual(d0._renderer, undefined, 'raw refs stripped');
    assert.notStrictEqual(record.holderChildren[0], deps.renderer.domElement,
      'engine canvas never appended into Residential shadow DOM');
    assert.strictEqual(deps.scene.children.length, 1);
    engine.update(0.016); engine.update(0.016); engine.update(0.016);
    assert.strictEqual(record.frames.length, 3, 'engine update drives Residential frame');
    assert.ok(record.host.innerHTML.includes('id="wrap"'), 'Residential markup mounted');
    assert.ok(record.host.innerHTML.includes('Patient Zero'), 'Residential start card mounted');
    await engine.unload();
    assert.strictEqual(engine.state, 'idle');
    assert.deepStrictEqual(record.removed.sort(), ['keydown', 'resize']);
    assert.strictEqual(record.host.innerHTML, '', 'mount cleared on unload');
    assert.strictEqual(zone.diagnostics(), null);
    const d = engine.diagnostics();
    assert.strictEqual(d.listeners, 0); assert.strictEqual(d.timers, 0);
    assert.strictEqual(d.resources, 0); assert.strictEqual(d.cleanups, 0);
    assert.strictEqual(deps.scene.children.length, 0, 'Residential children removed');
    assert.strictEqual(deps.scene.background, 'baseline-bg');
    assert.strictEqual(deps.scene.fog, null);
    assert.strictEqual(deps.camera.fov, 60);
    assert.strictEqual(deps.renderer.getPixelRatio(), 2);
    assert.strictEqual(record.rendererDispose, 0, 'engine renderer never disposed by zone');
    assert.strictEqual(record.forceContextLoss, 0);
    assert.strictEqual(record.canvasRemoved, 0);
  }
  assert.strictEqual(record.geometryDispose, 5);
  assert.strictEqual(record.materialDispose, 5);
  assert.strictEqual(record.textureDispose, 5);
}

async function noEngineRenderer() {
  const record = freshRecord();
  const deps = fakeDeps(record);
  delete deps.renderer; delete deps.scene; delete deps.camera;
  const engine = createEngine();
  await assert.rejects(engine.load(createResidentialZone(deps)), /second WebGL context/);
  assert.strictEqual(engine.state, 'idle');
  assert.strictEqual(record.host, null, 'no DOM mounted on refusal');
}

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
  await assert.rejects(engine.load(createResidentialZone(deps)), /locked-value mismatch totalHumans/);
  assert.strictEqual(engine.state, 'idle');
}

(async () => {
  await noBrowser();
  await lifecycle();
  await noEngineRenderer();
  await mismatch();
  console.log('RESIDENTIAL TESTS PASS: exact Dec 13 v1.7 provenance hash-gated ' +
    '(not Dec 10 backup), verbatim locked literals, exact character hashes, ' +
    'playground-kids slots, composition 120 foot civ + 10 foot police + 20 drivers ' +
    '(16 civilian + mail + garbage + 2 patrol, police total 12) = 150, ' +
    'no locked config override, ownsRenderer=false/drivesRender, shell wiring, ' +
    'honest no-browser failure + rollback, 5 repeated Residential transitions on ' +
    'one engine renderer/scene/camera (single-context identity, placeholder ' +
    'domElement, baseline restore, engine renderer/canvas never disposed/' +
    'force-lost/removed, registries empty), missing-engine-renderer refusal, ' +
    'locked-mismatch build rejection.');
})().catch((e) => { console.error('RESIDENTIAL TESTS FAIL:', e); process.exit(1); });
