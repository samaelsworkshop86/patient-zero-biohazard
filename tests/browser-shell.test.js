// [JOHNNY FIVE] Browser-shell integration test — loads the ACTUAL
// engine/core.js, zones/mock.js, engine/shell.js in script order inside a
// window-like VM with DOM/THREE/WebGL stubbed. [ORIN] audit items 36, 37.
// Honest limit: stubbed WebGL is NOT a real Chromium/phone/GPU run.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const counters = { geometryDispose: 0, materialDispose: 0, textureDispose: 0, audioClose: 0, audioSuspend: 0, sourceStop: 0, sourceDisconnect: 0, renders: 0, rendererDispose: 0, rafCancel: 0 };

function makeElement(id) {
  return {
    id, textContent: '', listeners: {},
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
    removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); },
    click() { (this.listeners.click || []).forEach(fn => fn({})); }
  };
}
const elements = {};
['c', 'status', 'diag', 'a', 'b', 'r', 'f', 'recover', 'pause'].forEach(id => { elements[id] = makeElement(id); });
elements.c.getContext = () => ({});

class Color { constructor(c) { this.c = c; } }
class Geometry { dispose() { counters.geometryDispose++; } }
class MeshBasicMaterial { dispose() { counters.materialDispose++; } }
class Mesh { constructor(g, m) { this.geometry = g; this.material = m; this.rotation = { x: 0, y: 0 }; } }
class Scene {
  constructor() { this.background = null; this.fog = null; this.children = []; }
  add(o) { this.children.push(o); }
  remove(o) { this.children = this.children.filter(c => c !== o); }
}
class WebGLRenderer {
  constructor() {
    this.info = { render: { calls: 1, triangles: 12 }, memory: { geometries: 1, textures: 0 } };
    this.shadowMap = { enabled: false, type: 0, autoUpdate: true, needsUpdate: false };
    this.toneMapping = 0; this.toneMappingExposure = 1; this.outputColorSpace = 'srgb';
    this._pixelRatio = 1;
  }
  setPixelRatio(v) { this._pixelRatio = v; }
  getPixelRatio() { return this._pixelRatio; }
  setSize() {} dispose() { counters.rendererDispose++; }
  render() { counters.renders++; }
}
const THREE = {
  Color, Scene, WebGLRenderer, Mesh, MeshBasicMaterial,
  BoxGeometry: class extends Geometry {}, SphereGeometry: class extends Geometry {},
  PerspectiveCamera: class {
    constructor(fov, aspect, near, far) {
      this.fov = fov; this.aspect = aspect; this.near = near; this.far = far;
      this.position = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    }
    lookAt() {} updateProjectionMatrix() {}
  }
};

let rafCallback = null;
const windowListeners = {};
const sandbox = {
  console, performance, setTimeout, clearTimeout, setInterval, clearInterval, AbortController,
  THREE,
  document: {
    hidden: false, listeners: {},
    getElementById: id => elements[id] || null,
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
    removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); },
    querySelectorAll(sel) { return sel === 'button' ? ['a','b','r','f','recover','pause'].map(id => elements[id]) : []; }
  },
  innerWidth: 800, innerHeight: 600, devicePixelRatio: 3,
  location: { search: '?dev=1' },
  localStorage: { _d:{}, getItem(k){return this._d[k]||null;}, setItem(k,v){this._d[k]=v;} },
  // [ORIN e441a4e review] counting AudioContext fake: shell suspends (does
  // not close) the one engine-owned context on shutdown — closing with
  // scheduled zone nodes emitted InvalidStateError in real Chromium.
  AudioContext: class {
    constructor() { this.state = 'running'; }
    async suspend() { counters.audioSuspend++; this.state = 'suspended'; }
    async close() { counters.audioClose++; this.state = 'closed'; }
  },
  addEventListener(type, fn) { (windowListeners[type] = windowListeners[type] || []).push(fn); },
  removeEventListener(type, fn) { windowListeners[type] = (windowListeners[type] || []).filter(f => f !== fn); },
  requestAnimationFrame(fn) { rafCallback = fn; return 42; },
  cancelAnimationFrame() { counters.rafCancel++; rafCallback = null; }
};
sandbox.cancelAnimationFrame = sandbox.cancelAnimationFrame;
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const file of ['engine/core.js', 'zones/mock.js', 'engine/shell.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
}
const tick = () => new Promise(r => setTimeout(r, 20));

async function main() {
  assert.equal(typeof sandbox.PatientZeroEngine.createEngine, 'function', 'browser namespace export');
  assert.ok(sandbox.PatientZeroShell, 'shell booted');
  await tick();
  const shell = sandbox.PatientZeroShell;
  assert.equal(sandbox.PatientZeroCampaign.version, '1.8', 'campaign v1.8 exposed');
  assert.equal(sandbox.PatientZeroCampaign.state().city, false, 'campaign starts locked'); assert.equal(sandbox.PatientZeroCampaign.state().residential, false);
  // Hidden zones (Aaron Dec 17): player menu shows only unlocked zones;
  // this sandbox is ?dev=1, so dev/test mode shows all. Index defaults
  // hide Zone 2/3/4 buttons before any JS runs.
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const mixedSource = fs.readFileSync(path.join(root, 'zones/procedural-zone3-mixed.js'), 'utf8');
  assert.match(mixedSource, /S\.player\.dead = true; S\.frozen = true/, 'Zone 3 zero health is terminal');
  assert.match(mixedSource, /p\.hp > 0 && !p\.dead/, 'dead player cannot regenerate health');
  assert.match(mixedSource, /YOU WERE ELIMINATED/, 'Zone 3 presents a visible elimination state');
  assert.match(mixedSource, /sergeant: 'visual only, rules undefined, excluded from combat'/, 'sergeant remains noncombat until rules are defined');
  for (const id of ['camp-residential', 'camp-military', 'camp-biocorp'])
    assert.ok(indexHtml.includes('class="zone-btn hidden" id="' + id + '"'), id + ' hidden by default for players');
  assert.ok(!indexHtml.includes('Four zones'), 'menu does not reveal unbuilt zones');
  // Win flow (Aaron Dec 17): CONTINUE — NEXT ZONE + PLAY AGAIN + BACK TO MENU.
  for (const s of ['▶ CONTINUE — NEXT ZONE', 'PLAY AGAIN', 'BACK TO MENU', 'id="camp-next"', 'id="camp-again"', 'id="camp-menu"'])
    assert.ok(indexHtml.includes(s), 'win screen has ' + s);
  assert.equal(typeof sandbox.PatientZeroCampaign.showWin, 'function', 'showWin exposed');
  assert.equal(sandbox.PatientZeroCampaign.visibleZones().join(','), 'city,residential,military,biocorp', 'dev mode shows all zones for testing');
  sandbox.PatientZeroCampaign.complete('city');
  assert.equal(sandbox.PatientZeroCampaign.state().city, true, 'city completion unlocks residential');
  assert.equal(shell.engine.state, 'active');
  assert.equal(shell.engine.zone.def.id, 'mock-a');
  assert.match(elements.status.textContent, /Loaded mock-a/);
  assert.match(elements.diag.textContent, /zone=mock-a/);
  assert.match(elements.diag.textContent, /drawCalls=/);

  // Frame loop renders and updates without error.
  assert.equal(typeof rafCallback, 'function');
  rafCallback(performance.now() + 16);
  assert.ok(counters.renders >= 1);

  // Controls: Load B, Reload, Failure, Recover (item 25).
  elements.b.click(); await tick();
  assert.equal(shell.engine.zone.def.id, 'mock-b');
  elements.r.click(); await tick();
  assert.equal(shell.engine.zone.def.id, 'mock-b');
  elements.f.click(); await tick();
  assert.equal(shell.engine.state, 'idle');
  assert.match(elements.status.textContent, /Rollback/);
  assert.equal(shell.scene.children.length, 0, 'failure left no scene objects');
  elements.recover.click(); await tick();
  assert.equal(shell.engine.zone.def.id, 'mock-a');

  // Keyboard input still works after transitions (item 26).
  const keydown = windowListeners.keydown[0];
  assert.equal(windowListeners.keydown.length, 1, 'exactly one keyboard listener, no accumulation');
  keydown({ key: '2' }); await tick();
  assert.equal(shell.engine.zone.def.id, 'mock-b');
  keydown({ key: '1' }); await tick();
  assert.equal(shell.engine.zone.def.id, 'mock-a');

  // Rapid clicks serialize through the queue (item 6/32).
  elements.b.click(); elements.a.click(); elements.b.click(); elements.a.click();
  await tick(); await tick();
  assert.equal(shell.engine.state, 'active');
  assert.equal(shell.engine.zone.def.id, 'mock-a', 'last queued request wins');
  assert.equal(shell.scene.children.length, 1);
  assert.equal(shell.queue.pending, 0);

  // [ORIN 7782516122] shutdown while a transition is held at a deferred
  // build, with another request queued behind it: shutdown must not
  // resolve until the queue settles, and the held task must not mutate
  // status/diagnostics/scene after shutdown begins.
  const geoBefore = counters.geometryDispose, matBefore = counters.materialDispose;
  let releaseBuild; const buildGate = new Promise(r => { releaseBuild = r; });
  let heldCleaned = 0;
  const heldLoad = shell.load({ id: 'held', build: async ctx => {
    ctx.registerCleanup(() => { heldCleaned++; });
    // [ORIN e441a4e review] texture + audio owned by this zone: texture
    // disposal via registered resource, source stop/disconnect via the
    // shell audio registry, context close via shell shutdown.
    const texture = { dispose() { counters.textureDispose++; } };
    ctx.registerResource(() => texture.dispose(), 'held texture');
    const audioCtx = ctx.audio.context();
    assert.equal(audioCtx.state, 'running', 'shell created the AudioContext');
    ctx.audio.registerSource({
      stop() { counters.sourceStop++; },
      disconnect() { counters.sourceDisconnect++; }
    });
    await buildGate;
  }});
  heldLoad.catch(() => {});
  await tick();
  assert.equal(shell.engine.state, 'loading', 'held transition is in its deferred build');
  const queuedLoad = shell.load(sandbox.MockZones.B); queuedLoad.catch(() => {});
  assert.equal(shell.queue.pending, 2, 'held + queued transitions pending');
  const statusBefore = elements.status.textContent;
  const diagBefore = elements.diag.textContent;
  const childrenBefore = shell.scene.children.length;

  // [ORIN] actual shell shutdown: RAF, listeners, buttons, disposal counters.
  let shutdownDone = false;
  const shutdownP = shell.shutdown().then(() => { shutdownDone = true; });
  await tick();
  assert.equal(shutdownDone, false, 'shell shutdown waits for the held transition queue');
  releaseBuild();
  await shutdownP;
  await shell.shutdown(); // idempotent
  assert.equal(shell.queue.pending, 0, 'queue fully settled before shutdown resolved');
  assert.equal(heldCleaned, 1, 'held build cleanup ran exactly once');
  assert.equal(elements.status.textContent, statusBefore, 'no post-shutdown status mutation');
  assert.equal(elements.diag.textContent, diagBefore, 'no post-shutdown diagnostics mutation');
  assert.equal(shell.scene.children.length, childrenBefore, 'no post-shutdown scene mutation');
  assert.equal(shell.engine.state, 'shutdown');
  assert.equal(shell.diagnostics().shellListeners, 0, 'all shell listeners removed');
  assert.equal((windowListeners.keydown || []).length, 0);
  assert.equal((windowListeners.resize || []).length, 0);
  assert.equal((sandbox.document.listeners.visibilitychange || []).length, 0);
  assert.equal((elements.c.listeners.pointerdown || []).length, 0);
  assert.equal((elements.b.listeners.click || []).length, 0);
  assert.ok(counters.rafCancel >= 1, 'RAF cancelled');
  assert.equal(counters.rendererDispose, 1, 'renderer disposed exactly once');
  assert.ok(counters.geometryDispose > geoBefore && counters.materialDispose > matBefore, 'zone geometry/material disposed');
  assert.equal(counters.textureDispose, 1, 'zone texture disposed exactly once');
  assert.equal(counters.sourceStop, 1, 'registered audio source stopped exactly once');
  assert.equal(counters.sourceDisconnect, 1, 'registered audio source disconnected exactly once');
  assert.equal(counters.audioClose, 0, 'AudioContext not closed on shell shutdown (Chromium InvalidStateError evidence)');
  assert.ok(counters.audioSuspend >= 1, 'AudioContext suspended on shell shutdown');
  assert.ok(['a','b','r','f','recover','pause'].every(id => elements[id].disabled), 'buttons disabled');
  const d = shell.engine.diagnostics();
  assert.deepEqual([d.listeners, d.timers, d.resources, d.cleanups], [0, 0, 0, 0]);
  // Queued/keyboard actions after shutdown are no-ops.
  keydown({ key: '2' }); elements.b.click(); await tick();
  assert.equal(shell.engine.state, 'shutdown');
  console.log('BROWSER SHELL TESTS PASS (stubbed DOM/WebGL): script order, namespace, boot A, controls B/Reload/Failure/Recover, keyboard, rapid queued clicks, diagnostics, shell shutdown RAF/listeners/buttons/disposal, held-transition queue drain with no post-shutdown mutation, texture disposal + audio source stop/disconnect + AudioContext suspend-not-close. NOT a real Chromium/phone run.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
