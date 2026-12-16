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
const counters = { geometryDispose: 0, materialDispose: 0, renders: 0 };

function makeElement(id) {
  return {
    id, textContent: '', listeners: {},
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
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
  constructor() { this.info = { render: { calls: 1, triangles: 12 }, memory: { geometries: 1, textures: 0 } }; }
  setPixelRatio() {} setSize() {}
  render() { counters.renders++; }
}
const THREE = {
  Color, Scene, WebGLRenderer, Mesh, MeshBasicMaterial,
  BoxGeometry: class extends Geometry {}, SphereGeometry: class extends Geometry {},
  PerspectiveCamera: class { constructor() { this.position = { set() {} }; } updateProjectionMatrix() {} }
};

let rafCallback = null;
const windowListeners = {};
const sandbox = {
  console, performance, setTimeout, clearTimeout, setInterval, clearInterval, AbortController,
  THREE,
  document: {
    hidden: false,
    getElementById: id => elements[id] || null,
    addEventListener() {}
  },
  innerWidth: 800, innerHeight: 600, devicePixelRatio: 3,
  addEventListener(type, fn) { (windowListeners[type] = windowListeners[type] || []).push(fn); },
  requestAnimationFrame(fn) { rafCallback = fn; }
};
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

  await shell.engine.shutdown();
  console.log('BROWSER SHELL TESTS PASS (stubbed DOM/WebGL): script order, namespace, boot A, controls B/Reload/Failure/Recover, keyboard, rapid queued clicks, diagnostics. NOT a real Chromium/phone run.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
