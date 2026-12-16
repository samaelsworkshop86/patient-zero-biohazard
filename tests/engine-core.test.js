'use strict';

const assert = require('node:assert/strict');
const { createEngine, createAssetCache, LOCKED, validateConfig } = require('../engine/core.js');

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

async function main() {
  assert.ok(Object.isFrozen(LOCKED));
  assert.ok(Object.isFrozen(LOCKED.costs));
  assert.ok(Object.isFrozen(LOCKED.threat));
  assert.ok(Object.isFrozen(LOCKED.gunDamage));
  assert.deepEqual(LOCKED, {
    population: 150,
    biomassCap: 100,
    costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    threat: [10, 20, 30, 40],
    infectRange: 72,
    gunDamage: { police: 3, swat: 4, military: 5, jeep: 6 },
    policeFireIntervalSec: 0.5
  });

  const engine = createEngine();
  const baselineListeners = engine.listenerCount();
  const mock = id => ({
    id,
    config: {},
    build(ctx) {
      ctx.on('zone-event', () => {});
      ctx.registerCleanup(() => {});
    },
    update() {},
    cleanup() {}
  });

  for (let cycle = 0; cycle < 10; cycle++) {
    await engine.load(mock('cycle-' + cycle));
    await assert.rejects(engine.load(mock('overlap')), /overlap load rejected/);
    engine.update(1 / 60);
    assert.equal(await engine.unload(), true);
    assert.equal(engine.state, 'idle');
    assert.equal(engine.listenerCount(), baselineListeners);
  }

  await assert.rejects(
    engine.load({ id: 'locked-override', config: { population: 99 }, build() {} }),
    /locked value override rejected/
  );

  // Partial build failure rolls back registered disposers and zone cleanup.
  const rollbackOrder = [];
  await assert.rejects(engine.load({
    id: 'partial-failure',
    build(ctx) {
      ctx.registerCleanup(async () => { await Promise.resolve(); rollbackOrder.push('first'); });
      ctx.registerCleanup(() => { rollbackOrder.push('second'); });
      throw new Error('intentional build failure');
    },
    cleanup: async () => { rollbackOrder.push('zone'); }
  }), /intentional build failure/);
  assert.deepEqual(rollbackOrder, ['second', 'first', 'zone']);
  assert.equal(engine.state, 'idle');
  assert.equal(engine.listenerCount(), baselineListeners);

  // Async disposers are awaited, run in LIFO order, and all are attempted.
  const disposalOrder = [];
  await engine.load({
    id: 'async-disposal',
    build(ctx) {
      ctx.registerCleanup(async () => {
        await new Promise(resolve => setTimeout(resolve, 5));
        disposalOrder.push('async');
      });
      ctx.registerCleanup(() => { disposalOrder.push('throws'); throw 'primitive disposer failure'; });
    },
    cleanup: () => { disposalOrder.push('zone-cleanup'); }
  });
  await assert.rejects(engine.unload(), error => {
    assert.ok(error instanceof AggregateError);
    assert.match(error.message, /cleanup errors/);
    assert.equal(error.errors.length, 1);
    assert.match(error.errors[0].message, /primitive disposer failure/);
    return true;
  });
  assert.deepEqual(disposalOrder, ['throws', 'async', 'zone-cleanup']);
  assert.equal(engine.state, 'failed-cleanup');
  assert.equal(await engine.unload(), false);
  await assert.rejects(engine.load(mock('must-not-reload')), /failed-cleanup/);

  // A cancellation aborts the build signal; load waits for build to settle,
  // then rolls back instead of allowing a late build to become active.
  const cancelEngine = createEngine();
  const buildGate = deferred();
  let cancelCleanupCount = 0;
  let sawAbort = false;
  const loading = cancelEngine.load({
    id: 'cancel-during-build',
    async build(ctx) {
      ctx.registerCleanup(() => { cancelCleanupCount++; });
      ctx.signal.addEventListener('abort', () => { sawAbort = true; }, { once: true });
      await buildGate.promise;
      // Simulate late async build completion after cancellation.
    }
  });
  await Promise.resolve();
  assert.equal(cancelEngine.state, 'loading');
  assert.equal(cancelEngine.cancelLoad(), true);
  assert.equal(cancelEngine.cancelLoad(), true);
  assert.equal(sawAbort, true);
  assert.equal(cancelEngine.state, 'loading', 'load remains pending until build settles');
  buildGate.resolve();
  await assert.rejects(loading, /zone load cancelled/);
  assert.equal(cancelEngine.state, 'idle');
  assert.equal(cancelCleanupCount, 1);
  assert.equal(cancelEngine.zone, null);
  assert.equal(cancelEngine.cancelLoad(), false);

  // A pending asynchronous build rejection is normalized and rolled back.
  const primitiveEngine = createEngine();
  let primitiveCleanup = false;
  await assert.rejects(primitiveEngine.load({
    id: 'primitive-rejection',
    async build(ctx) {
      ctx.registerCleanup(() => { primitiveCleanup = true; });
      await Promise.resolve();
      throw 'primitive build failure';
    }
  }), error => {
    assert.ok(error instanceof Error);
    assert.match(error.message, /primitive build failure/);
    return true;
  });
  assert.equal(primitiveCleanup, true);
  assert.equal(primitiveEngine.state, 'idle');

  // Timers are invalidated on unload and cannot execute stale callbacks.
  const timerEngine = createEngine();
  let staleTimerRan = false;
  await timerEngine.load({
    id: 'timer-zone',
    build(ctx) { ctx.setTimeout(() => { staleTimerRan = true; }, 10); }
  });
  await timerEngine.unload();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(staleTimerRan, false);

  // A failed build that also has cleanup errors reports both safely.
  const errorEngine = createEngine();
  await assert.rejects(errorEngine.load({
    id: 'dual-failure',
    build(ctx) {
      ctx.registerCleanup(() => { throw 'cleanup primitive'; });
      throw 'build primitive';
    }
  }), error => {
    assert.ok(error instanceof AggregateError);
    assert.match(error.primaryError.message, /build primitive/);
    assert.match(error.cleanupErrors[0].message, /cleanup primitive/);
    return true;
  });
  assert.equal(errorEngine.state, 'failed-cleanup');

  // --- [ORIN] consolidated audit additions ---
  const { createTransitionQueue } = require('../engine/core.js');
  const e2 = createEngine();
  // Malformed / nested / alias locked overrides rejected (items 2, 3, 35).
  await assert.rejects(e2.load({ id: '', build() {} }), /non-empty/);
  await assert.rejects(e2.load({ id: 'x' }), /build/);
  await assert.rejects(e2.load({ id: 'x', config: 'nope', build() {} }), /plain object/);
  await assert.rejects(e2.load({ id: 'x', config: { nested: { brute: 1 } }, build() {} }), /locked value override/);
  await assert.rejects(e2.load({ id: 'x', config: { brutal: 60 }, build() {} }), /locked value override/);
  assert.throws(() => validateConfig({ presentation: [{ population: 99 }] }), /locked value override/);
  assert.throws(() => validateConfig({ presentation: [[{ brute: 1 }]] }), /locked value override/);
  assert.throws(() => validateConfig(Object.assign(Object.create({ inherited: true }), { safe: true })), /plain object/);
  assert.throws(() => validateConfig({ custom: new Date() }), /plain object/);
  const cyclicConfig = {}; cyclicConfig.self = cyclicConfig;
  assert.throws(() => validateConfig(cyclicConfig), /cyclic zone config/);
  assert.equal(e2.state, 'idle');

  // Shared asset cache: one factory, reference-counted ownership, dispose at zero.
  {
    const cache = createAssetCache(); let factories = 0, disposals = 0;
    const first = cache.acquire('shared-geometry', () => { factories++; return { id: 'g1' }; }, () => { disposals++; });
    const second = cache.acquire('shared-geometry', () => { factories++; return { id: 'g2' }; }, () => { disposals++; });
    assert.strictEqual(first.value, second.value);
    assert.equal(factories, 1);
    assert.deepEqual(cache.diagnostics(), { entries: 1, references: 2 });
    assert.equal(first.release(), true);
    assert.equal(disposals, 0, 'first owner cannot dispose an asset still held by second owner');
    assert.deepEqual(cache.diagnostics(), { entries: 1, references: 1 });
    assert.equal(second.release(), true);
    assert.equal(disposals, 1, 'last owner disposes shared asset exactly once');
    assert.equal(second.release(), false, 'lease release is idempotent');
    assert.deepEqual(cache.diagnostics(), { entries: 0, references: 0 });
  }
  // Zone-owned shared-asset lease is automatically released on unload.
  {
    const e = createEngine(); let disposed = 0;
    await e.load({ id: 'asset-lease', build(ctx) {
      const lease = ctx.acquireAsset('zone-texture', () => ({ texture: true }), () => { disposed++; });
      assert.equal(lease.value.texture, true);
    }});
    assert.deepEqual(e.diagnostics().sharedAssets, { entries: 1, references: 1 });
    await e.unload();
    assert.deepEqual(e.diagnostics().sharedAssets, { entries: 0, references: 0 });
    assert.equal(disposed, 1);
    await e.shutdown();
  }

  // Stale context + safe unsubscribe + interval teardown (9, 10, 11).
  let staleCtx, unsub, intervalRuns = 0;
  await e2.load({ id: 'stale', build(ctx) {
    staleCtx = ctx; unsub = ctx.on('ev', () => {});
    ctx.setInterval(() => { intervalRuns++; }, 5);
  }});
  await e2.unload();
  unsub(); // registry already cleared: must not throw
  assert.throws(() => staleCtx.registerCleanup(() => {}), /stale zone context/);
  assert.throws(() => staleCtx.on('ev', () => {}), /stale zone context/);
  assert.throws(() => staleCtx.setTimeout(() => {}, 1), /stale zone context/);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(intervalRuns, 0);
  // Update exception: controlled teardown, lastError recorded (12).
  let updateError = null;
  const e3 = createEngine({ onError: err => { updateError = err; } });
  await e3.load({ id: 'boom', build() {}, update() { throw new Error('update boom'); } });
  e3.update(0.016);
  await new Promise(r => setTimeout(r, 10));
  assert.equal(updateError.message, 'update boom');
  assert.equal(e3.state, 'idle');
  assert.equal(e3.lastError.message, 'update boom');
  // Resource disposed exactly once even when dispose throws (8, 34).
  let disposeCalls = 0;
  const e4 = createEngine();
  await e4.load({ id: 'res', build(ctx) {
    ctx.registerResource(() => { disposeCalls++; throw new Error('dispose boom'); }, 'test resource');
    ctx.registerResource(() => { disposeCalls++; }, 'second resource');
  }});
  await assert.rejects(e4.unload(), /cleanup errors/);
  assert.equal(disposeCalls, 2);
  assert.equal(e4.state, 'failed-cleanup');
  // Transition queue serializes rapid requests (6, 32).
  const q = createTransitionQueue(); const order = [];
  await Promise.all([1, 2, 3].map(n => q.enqueue(async () => {
    await new Promise(r => setTimeout(r, 10 - n)); order.push(n);
  })));
  assert.deepEqual(order, [1, 2, 3]);
  assert.equal(q.pending, 0);
  // Shutdown drops engine listeners (9).
  const e5 = createEngine(); e5.on('x', () => {});
  assert.equal(e5.listenerCount(), 1);
  await e5.shutdown();
  assert.equal(e5.listenerCount(), 0);
  assert.equal(e5.state, 'shutdown');
  await assert.rejects(e5.load({ id: 'x', build() {} }), /shut down/);


  // [ORIN] shutdown regression: deferred build must not outlive shutdown.
  {
    const e = createEngine(); const gate = deferred(); let cleaned = 0;
    const loadP = e.load({ id: 'deferred-build', async build(ctx) {
      ctx.registerCleanup(() => { cleaned++; });
      await gate.promise;
    }});
    loadP.catch(() => {});
    let shutdownDone = false;
    const shutP = e.shutdown().then(() => { shutdownDone = true; });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(shutdownDone, false, 'shutdown waits for deferred build');
    gate.resolve();
    await shutP;
    assert.equal(e.state, 'shutdown');
    assert.equal(cleaned, 1, 'deferred build cleanup ran before shutdown returned');
    assert.deepEqual(
      [e.diagnostics().listeners, e.diagnostics().timers, e.diagnostics().resources, e.diagnostics().cleanups],
      [0, 0, 0, 0]);
    await e.shutdown(); // idempotent
  }
  // [ORIN] shutdown regression: active zone deferred cleanup is awaited.
  {
    const e = createEngine(); const gate = deferred(); let cleaned = 0;
    await e.load({ id: 'active', build(ctx) {
      ctx.registerCleanup(async () => { await gate.promise; cleaned++; });
      ctx.registerResource(() => {}, 'r');
      ctx.setInterval(() => {}, 1000);
    }});
    let done = false; const shutP = e.shutdown().then(() => { done = true; });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(done, false, 'shutdown waits for active cleanup');
    gate.resolve(); await shutP;
    assert.equal(cleaned, 1);
    assert.equal(e.state, 'shutdown');
    assert.deepEqual(
      [e.diagnostics().listeners, e.diagnostics().timers, e.diagnostics().resources, e.diagnostics().cleanups],
      [0, 0, 0, 0]);
  }
  // [ORIN] shutdown regression: shutdown during deferred unload cleanup.
  {
    const e = createEngine(); const gate = deferred(); let cleaned = 0;
    await e.load({ id: 'unloading', build(ctx) {
      ctx.registerCleanup(async () => { await gate.promise; cleaned++; });
    }});
    const unloadP = e.unload(); unloadP.catch(() => {});
    let done = false; const shutP = e.shutdown().then(() => { done = true; });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(done, false, 'shutdown waits for deferred unload cleanup');
    gate.resolve(); await shutP; await unloadP.catch(() => {});
    assert.equal(cleaned, 1);
    assert.equal(e.state, 'shutdown', 'late unload cannot overwrite shutdown');
  }


  // [ORIN 7782516122] shutdown surfaces active-zone cleanup failures,
  // attempts every disposer, and stays terminally shut down.
  {
    const e = createEngine(); const attempted = [];
    await e.load({ id: 'shutdown-cleanup-fails', build(ctx) {
      ctx.registerCleanup(() => { attempted.push('first-registered'); });
      ctx.registerCleanup(() => { attempted.push('throws'); throw new Error('shutdown cleanup boom'); });
      ctx.registerResource(() => { attempted.push('resource'); throw 'resource boom'; }, 'r');
    }, cleanup() { attempted.push('zone'); } });
    await assert.rejects(e.shutdown(), error => {
      assert.ok(error instanceof AggregateError);
      assert.match(error.message, /cleanup errors during engine shutdown/);
      assert.equal(error.errors.length, 2);
      return true;
    });
    assert.deepEqual(attempted, ['throws', 'first-registered', 'resource', 'zone']);
    assert.equal(e.state, 'shutdown');
    await assert.rejects(e.shutdown(), /cleanup errors during engine shutdown/, 'idempotent shutdown keeps the failure');
  }
  // [ORIN 7782516122] shutdown during an in-flight unload surfaces that
  // unload's cleanup failure instead of swallowing it.
  {
    const e = createEngine(); const gate = deferred();
    await e.load({ id: 'unload-cleanup-fails', build(ctx) {
      ctx.registerCleanup(async () => { await gate.promise; throw new Error('unload cleanup boom'); });
    }});
    const unloadP = e.unload(); unloadP.catch(() => {});
    let done = false;
    const shutP = e.shutdown().then(() => { done = true; }, err => { done = true; throw err; });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(done, false, 'shutdown waits for in-flight unload');
    gate.resolve();
    await assert.rejects(shutP, error => {
      assert.ok(error instanceof AggregateError);
      assert.match(error.errors[0].message, /unload cleanup boom/);
      return true;
    });
    await assert.rejects(unloadP, /cleanup errors/);
    assert.equal(e.state, 'shutdown');
  }
  // [ORIN 7782516122] queue drain waits for active + queued tasks, and a
  // failed task does not block the barrier.
  {
    const q2 = createTransitionQueue(); const gate = deferred(); const order2 = [];
    const first = q2.enqueue(async () => { await gate.promise; order2.push('first'); });
    const second = q2.enqueue(async () => { order2.push('second'); throw new Error('task boom'); });
    second.catch(() => {});
    let drained = false; const drainP = q2.drain().then(() => { drained = true; });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(drained, false, 'drain waits while a transition is held');
    assert.equal(q2.pending, 2);
    gate.resolve();
    await drainP; await first;
    assert.equal(drained, true);
    assert.deepEqual(order2, ['first', 'second']);
    assert.equal(q2.pending, 0);
    await q2.drain(); // already idle: resolves immediately
  }

  console.log('ENGINE CORE TESTS PASS: locked constants, 10 lifecycle cycles, listener baseline, async LIFO cleanup, cancellation during deferred build, primitive errors, stale timer suppression, and failed-cleanup lockout, shutdown deferred-build/active/deferred-cleanup, shutdown cleanup-error surfacing (active + in-flight unload), queue drain.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
