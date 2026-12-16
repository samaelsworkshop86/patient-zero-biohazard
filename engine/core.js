// [ORIN] P2-B lifecycle corrections — plain JS, no build/dependencies.
'use strict';

function deepFreeze(value) {
  Object.values(value).forEach(item => {
    if (item && typeof item === 'object') deepFreeze(item);
  });
  return Object.freeze(value);
}

function asError(value, label = 'Non-Error value thrown') {
  if (value instanceof Error) return value;
  const error = new Error(`${label}: ${String(value)}`);
  error.thrownValue = value;
  return error;
}

function aggregate(message, errors, properties = {}) {
  const error = new AggregateError(errors, message);
  Object.assign(error, properties);
  return error;
}

const LOCKED = deepFreeze({
  population: 150,
  biomassCap: 100,
  costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
  threat: [10, 20, 30, 40],
  infectRange: 72,
  gunDamage: { police: 3, swat: 4, military: 5, jeep: 6 },
  policeFireIntervalSec: 0.50
});

function createEngine() {
  let state = 'idle';
  let generation = 0;
  let zone = null;
  const engineListeners = new Map();
  const zoneListeners = new Map();
  const cleanups = [];
  const timers = new Set();

  const add = (map, event, fn) => {
    if (!map.has(event)) map.set(event, new Set());
    map.get(event).add(fn);
    return () => map.get(event).delete(fn);
  };
  const count = map => {
    let total = 0;
    map.forEach(set => { total += set.size; });
    return total;
  };

  async function runCleanups() {
    const errors = [];
    while (cleanups.length) {
      try {
        await cleanups.pop()();
      } catch (value) {
        errors.push(asError(value, 'Cleanup failed'));
      }
    }
    return errors;
  }

  function clearZoneResources() {
    timers.forEach(clearTimeout);
    timers.clear();
    zoneListeners.clear();
  }

  const api = {
    locked: LOCKED,
    get state() { return state; },
    get generation() { return generation; },
    get zone() { return zone; },
    on: (event, fn) => add(engineListeners, event, fn),
    listenerCount: () => count(engineListeners) + count(zoneListeners),
    isStale: candidate => candidate !== generation,

    async load(definition) {
      if (state !== 'idle') throw new Error('overlap load rejected');
      if (!definition || !definition.id || typeof definition.build !== 'function') {
        throw new Error('zone contract {id,config,build,update,cleanup} required');
      }
      if (definition.config) {
        for (const key of Object.keys(LOCKED)) {
          if (key in definition.config) throw new Error('locked value override rejected: ' + key);
        }
      }

      state = 'loading';
      const currentGeneration = ++generation;
      const controller = new AbortController();
      const context = {
        locked: LOCKED,
        config: definition.config || {},
        generation: currentGeneration,
        signal: controller.signal,
        _ac: controller,
        on: (event, fn) => add(zoneListeners, event, fn),
        registerCleanup: fn => {
          if (typeof fn !== 'function') throw new TypeError('cleanup must be a function');
          cleanups.push(fn);
        },
        setTimeout: (fn, ms) => {
          const timer = setTimeout(() => {
            timers.delete(timer);
            if (currentGeneration === generation && state === 'active') fn();
          }, ms);
          timers.add(timer);
          return timer;
        }
      };
      zone = { def: definition, ctx: context };

      try {
        await definition.build(context);
        if (context.signal.aborted || currentGeneration !== generation) {
          throw new Error('zone load cancelled');
        }
        state = 'active';
        return currentGeneration;
      } catch (value) {
        const primaryError = asError(value, 'Zone build failed');
        controller.abort();
        clearZoneResources();
        const cleanupErrors = await runCleanups();
        try {
          if (definition.cleanup) await definition.cleanup(context);
        } catch (cleanupValue) {
          cleanupErrors.push(asError(cleanupValue, 'Zone cleanup failed'));
        }
        zone = null;
        generation++;
        state = cleanupErrors.length ? 'failed-cleanup' : 'idle';
        if (cleanupErrors.length) {
          throw aggregate('zone load failed and rollback reported cleanup errors',
            [primaryError, ...cleanupErrors], { primaryError, cleanupErrors });
        }
        throw primaryError;
      }
    },

    update(deltaSeconds) {
      if (state === 'active' && zone.def.update) zone.def.update(deltaSeconds, zone.ctx);
    },

    async unload() {
      if (state !== 'active') return false;
      const current = zone;
      state = 'unloading';
      generation++;
      current.ctx._ac.abort();
      clearZoneResources();
      const errors = await runCleanups();
      try {
        if (current.def.cleanup) await current.def.cleanup(current.ctx);
      } catch (value) {
        errors.push(asError(value, 'Zone cleanup failed'));
      }
      zone = null;
      state = errors.length ? 'failed-cleanup' : 'idle';
      if (errors.length) throw aggregate('cleanup errors during zone unload', errors);
      return true;
    },

    cancelLoad() {
      if (state === 'loading' && zone && zone.ctx) {
        // Idempotent: repeated cancellation requests remain acknowledged while loading.
        zone.ctx._ac.abort();
        return true;
      }
      return false;
    },

    // Failed cleanup is intentionally terminal; create a fresh engine after diagnosis.
    resetFailedCleanup() { return false; }
  };

  return api;
}

if (typeof module !== 'undefined') module.exports = { createEngine, LOCKED };
if (typeof window !== 'undefined') window.PatientZeroEngine = { createEngine, LOCKED };
