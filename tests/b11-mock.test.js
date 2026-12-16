// [JOHNNY FIVE] B11 — assertion tests against the ACTUAL mock zone
// definitions (zones/mock.js) through the ACTUAL engine lifecycle.
// [ORIN] consolidated audit items 29-34, 37. Non-zero exit on any failure.
'use strict';
const assert = require('node:assert/strict');
const { createEngine, createTransitionQueue } = require('../engine/core.js');
const { createMockZones } = require('../zones/mock.js');

// Counting THREE fake: geometry/material dispose spies (item 34).
function fakeTHREE(counters) {
  class Color { constructor(c) { this.c = c; } }
  class Geometry { dispose() { counters.geometryDispose++; } }
  class BoxGeometry extends Geometry {}
  class SphereGeometry extends Geometry {}
  class MeshBasicMaterial { constructor(o) { this.color = o.color; } dispose() { counters.materialDispose++; } }
  class Mesh {
    constructor(geometry, material) { this.geometry = geometry; this.material = material; this.rotation = { x: 0, y: 0 }; }
  }
  return { Color, BoxGeometry, SphereGeometry, MeshBasicMaterial, Mesh };
}
function fakeScene() {
  return {
    background: null, fog: null, children: [],
    add(o) { this.children.push(o); },
    remove(o) { this.children = this.children.filter(c => c !== o); }
  };
}
function wrap(def, scene) {
  return {
    id: def.id, config: def.config,
    build(ctx) { ctx.scene = scene; return def.build(ctx); },
    update(dt, ctx) { ctx.scene = scene; if (def.update) def.update(dt, ctx); },
    cleanup(ctx) { ctx.scene = scene; if (def.cleanup) return def.cleanup(ctx); }
  };
}

async function main() {
  const counters = { geometryDispose: 0, materialDispose: 0 };
  const zones = createMockZones(fakeTHREE(counters));
  const scene = fakeScene();
  const baseline = { children: 0, background: null };
  const engine = createEngine();
  const baseDiag = engine.diagnostics();
  assert.equal(baseDiag.listeners, 0);
  assert.equal(baseDiag.resources, 0);

  // A -> B -> A plus 10 alternating cycles (item 30), leak-checked each time.
  const seq = [zones.A, zones.B, zones.A];
  for (let i = 0; i < 10; i++) seq.push(i % 2 ? zones.A : zones.B);
  for (const def of seq) {
    await engine.load(wrap(def, scene));
    assert.equal(engine.state, 'active');
    assert.equal(engine.zone.def.id, def.id);
    assert.equal(scene.children.length, 1);
    engine.update(1 / 60);
    assert.equal(await engine.unload(), true);
    const d = engine.diagnostics();
    assert.equal(d.state, 'idle');
    assert.equal(d.listeners, 0, 'listeners back to baseline');
    assert.equal(d.timers, 0, 'timers back to baseline');
    assert.equal(d.resources, 0, 'resources back to baseline');
    assert.equal(scene.children.length, baseline.children);
    assert.equal(scene.background, baseline.background, 'scene background restored');
  }
  // Every cycle disposed geometry+material exactly once (13 cycles).
  assert.equal(counters.geometryDispose, seq.length);
  assert.equal(counters.materialDispose, seq.length);

  // Failure rollback (item 31): real objects/resources/listener/timer cleaned.
  const beforeFail = { ...counters };
  await assert.rejects(engine.load(wrap(zones.Fail, scene)), /intentional partial-build failure/);
  assert.equal(engine.state, 'idle');
  assert.equal(scene.children.length, 0);
  assert.equal(scene.background, null);
  assert.equal(engine.diagnostics().listeners, 0);
  assert.equal(engine.diagnostics().timers, 0);
  assert.equal(counters.geometryDispose, beforeFail.geometryDispose + 1);
  assert.equal(counters.materialDispose, beforeFail.materialDispose + 1);
  // Recovery after failure (item 7).
  await engine.load(wrap(zones.A, scene));
  assert.equal(engine.state, 'active');
  await engine.unload();

  // Rapid A/B/reload/failure through the shell transition queue (item 32).
  const queue = createTransitionQueue();
  let current = null;
  const load = def => queue.enqueue(async () => {
    try {
      if (engine.state === 'active') await engine.unload();
      await engine.load(wrap(def, scene));
      current = def;
    } catch (e) { current = null; }
  });
  await Promise.all([load(zones.A), load(zones.B), load(zones.Fail), load(zones.A), load(zones.B)]);
  assert.equal(engine.state, 'active');
  assert.equal(current.id, 'mock-b', 'last queued request wins, no overlap corruption');
  assert.equal(scene.children.length, 1);
  await engine.unload();
  assert.equal(scene.children.length, 0);
  assert.equal(engine.diagnostics().listeners, 0);

  console.log('B11 MOCK TESTS PASS: actual mock A/B/Fail, A-B-A + 10 cycles, failure rollback, recovery, rapid queued transitions, dispose-once, leak baselines.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
