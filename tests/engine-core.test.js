'use strict';

const assert = require('node:assert/strict');
const { createEngine, LOCKED } = require('../engine/core.js');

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
  await assert.rejects(engine.load(mock('must-not-reload')), /overlap load rejected/);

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

  console.log('ENGINE CORE TESTS PASS: locked constants, 10 lifecycle cycles, listener baseline, async LIFO cleanup, cancellation during deferred build, primitive errors, stale timer suppression, and failed-cleanup lockout.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
