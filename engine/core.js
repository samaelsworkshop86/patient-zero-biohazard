// [JOHNNY FIVE] Patient Zero engine core — plain JS, no build, no dependencies.
// Addresses [ORIN] consolidated audit items 1-13 (lifecycle/correctness).
'use strict';
function deepFreeze(v){if(v&&typeof v==='object'){Object.values(v).forEach(deepFreeze);Object.freeze(v);}return v;}
function asError(v,label){if(v instanceof Error)return v;const e=new Error((label||'Non-Error value thrown')+': '+String(v));e.thrownValue=v;return e;}
function aggregate(m,errs,props){const e=new AggregateError(errs,m);if(props)Object.assign(e,props);return e;}
const LOCKED=deepFreeze({population:150,biomassCap:100,costs:{infector:20,runner:40,mutator:50,brute:60},threat:[10,20,30,40],infectRange:72,gunDamage:{police:3,swat:4,military:5,jeep:6},policeFireIntervalSec:0.50});
const FORBIDDEN=new Set(['population','biomassCap','biomass','bioMax','BIO_MAX','costs','COSTS','threat','threatStages','infectRange','INFECT_RANGE','gunDamage','policeFireIntervalSec','policeInterval','infector','runner','mutator','brute','brutal','locked','__proto__','constructor','prototype']);
function validateConfig(config,path,stack){
  if(config===undefined)return {};
  const at=path||'';
  if(!config||typeof config!=='object'||Array.isArray(config)||
     (Object.getPrototypeOf(config)!==Object.prototype&&Object.getPrototypeOf(config)!==null)){
    throw new TypeError('zone config must be a plain object'+(at?' at '+at:''));
  }
  const active=stack||new WeakSet();
  if(active.has(config))throw new TypeError('cyclic zone config rejected'+(at?' at '+at:''));
  active.add(config);
  for(const k of Object.keys(config)){
    if(FORBIDDEN.has(k))throw new Error('locked value override rejected: '+(at?at+'.':'')+k);
    const v=config[k], child=(at?at+'.':'')+k;
    if(Array.isArray(v)){
      if(active.has(v))throw new TypeError('cyclic zone config rejected at '+child);
      active.add(v);
      for(let i=0;i<v.length;i++){
        const item=v[i], itemPath=child+'['+i+']';
        if(Array.isArray(item)){
          validateConfig({__arrayProbe:item},itemPath,active);
        }else if(item&&typeof item==='object'){
          validateConfig(item,itemPath,active);
        }
      }
      active.delete(v);
    }else if(v&&typeof v==='object'){
      validateConfig(v,child,active);
    }
  }
  active.delete(config);
  return config;
}
function validateDefinition(d){
  if(!d||typeof d!=='object')throw new TypeError('zone definition object required');
  if(typeof d.id!=='string'||!d.id.trim())throw new TypeError('zone id must be a non-empty string');
  if(typeof d.build!=='function')throw new TypeError('zone '+d.id+': build(ctx) function required');
  if(d.update!==undefined&&typeof d.update!=='function')throw new TypeError('zone '+d.id+': update must be a function');
  if(d.cleanup!==undefined&&typeof d.cleanup!=='function')throw new TypeError('zone '+d.id+': cleanup must be a function');
  validateConfig(d.config);
}
function createAssetCache(){
  const entries=new Map();
  function acquire(key,factory,dispose){
    if(typeof key!=='string'||!key.trim())throw new TypeError('asset cache key must be a non-empty string');
    if(typeof factory!=='function')throw new TypeError('asset cache factory must be a function');
    let entry=entries.get(key);
    if(!entry){
      const value=factory();
      entry={value,refs:0,dispose:typeof dispose==='function'?()=>dispose(value):null,disposed:false};
      entries.set(key,entry);
    }
    entry.refs++;
    let released=false;
    return {
      key,
      value:entry.value,
      release(){
        if(released)return false;
        released=true;
        if(entry.disposed)return false;
        entry.refs=Math.max(0,entry.refs-1);
        if(entry.refs===0){
          if(entries.get(key)===entry)entries.delete(key);
          entry.disposed=true;
          if(entry.dispose)entry.dispose();
        }
        return true;
      }
    };
  }
  function diagnostics(){
    let references=0;
    entries.forEach(entry=>{references+=entry.refs;});
    return {entries:entries.size,references};
  }
  function clear(){
    const errors=[];
    for(const [key,entry] of entries){
      entries.delete(key);
      if(entry.disposed)continue;
      entry.disposed=true;
      if(entry.dispose){try{entry.dispose();}catch(v){errors.push(asError(v,'Shared asset dispose failed: '+key));}}
    }
    return errors;
  }
  return {acquire,diagnostics,clear};
}
// Item 6: serialize shell transitions; failure never blocks later requests.
function createTransitionQueue(){
  let chain=Promise.resolve(),pending=0;const drainWaiters=[];
  function settleOne(){pending--;if(pending===0){const w=drainWaiters.splice(0);w.forEach(r=>r());}}
  return{get pending(){return pending;},
    enqueue(task){pending++;const run=chain.then(task,task);chain=run.then(settleOne,settleOne);return run;},
    // [ORIN 7782516122] awaitable barrier: resolves only when every queued
    // and active transition has settled (success or failure).
    drain(){if(pending===0)return Promise.resolve();return new Promise(r=>drainWaiters.push(r));}};
}
function createEngine(options){
  const opts=options||{};
  const assetCache=createAssetCache();
  let state='idle',generation=0,activeZone=null,pendingZone=null,lastError=null,inflight=null,inflightKind=null,shutdownPromise=null;
  const engineListeners=new Map(),zoneListeners=new Map();
  let cleanups=[],resources=[];
  const timers=new Set(),intervals=new Set();
  const add=(map,event,fn)=>{
    if(typeof fn!=='function')throw new TypeError('listener must be a function');
    if(!map.has(event))map.set(event,new Set());
    map.get(event).add(fn);
    return ()=>{const s=map.get(event);if(s)s.delete(fn);}; // safe after clear (9)
  };
  const count=map=>{let n=0;map.forEach(s=>{n+=s.size;});return n;};
  function emit(event,payload){
    [engineListeners,zoneListeners].forEach(map=>{const s=map.get(event);
      if(s)[...s].forEach(fn=>{try{fn(payload);}catch(_){}});});
  }
  async function runCleanups(){
    const errors=[];
    const list=cleanups;cleanups=[]; // idempotent (8)
    while(list.length){try{await list.pop()();}catch(v){errors.push(asError(v,'Cleanup failed'));}}
    const res=resources;resources=[];
    while(res.length){const r=res.pop();if(r.disposed)continue;r.disposed=true;
      try{await r.dispose();}catch(v){errors.push(asError(v,'Resource dispose failed: '+r.label));}}
    return errors;
  }
  function track(p,kind){inflight=p;inflightKind=kind;const clear=()=>{if(inflight===p){inflight=null;inflightKind=null;}};p.then(clear,clear);return p;}
  function clearRegistries(){timers.forEach(clearTimeout);timers.clear();intervals.forEach(clearInterval);intervals.clear();zoneListeners.clear();}
  function makeContext(definition,gen,controller){
    let valid=true;
    const guard=what=>{
      if(!valid)throw new Error('stale zone context: cannot '+what+' after teardown');
      if(controller.signal.aborted)throw new Error('zone load cancelled: cannot '+what);
    };
    const ctx={
      locked:LOCKED,
      config:deepFreeze(JSON.parse(JSON.stringify(definition.config||{}))),
      acquireAsset(key,factory,dispose){
        guard('acquire shared asset');
        const lease=assetCache.acquire(key,factory,dispose);
        cleanups.push(()=>lease.release());
        return lease;
      },
      generation:gen,signal:controller.signal,
      get valid(){return valid&&!controller.signal.aborted;},
      on(event,fn){guard('subscribe');return add(zoneListeners,event,fn);},
      emit,
      registerCleanup(fn){guard('register cleanup');
        if(typeof fn!=='function')throw new TypeError('cleanup must be a function');
        cleanups.push(fn);},
      // Zone-owned only (13,15,16): engine renderer/camera/cache never registered here.
      registerResource(dispose,label){guard('register resource');
        if(typeof dispose!=='function')throw new TypeError('resource dispose must be a function');
        const r={dispose,disposed:false,label:label||'resource'};resources.push(r);return r;},
      setTimeout(fn,ms){guard('set timer');
        const t=setTimeout(()=>{timers.delete(t);
          if(ctx.valid&&gen===generation&&state==='active'){try{fn();}catch(v){api._failUpdate(v);}}},ms);
        timers.add(t);return t;},
      setInterval(fn,ms){guard('set interval');
        const t=setInterval(()=>{if(ctx.valid&&gen===generation&&state==='active'){try{fn();}catch(v){api._failUpdate(v);}}},ms);
        intervals.add(t);return t;},
      clearTimeout(t){timers.delete(t);clearTimeout(t);},
      clearInterval(t){intervals.delete(t);clearInterval(t);},
      _invalidate(){valid=false;},_ac:controller
    };
    return ctx;
  }
  async function teardown(rec){
    rec.ctx._ac.abort();rec.ctx._invalidate();clearRegistries();
    const errors=await runCleanups();
    try{if(rec.def.cleanup)await rec.def.cleanup(rec.ctx);}catch(v){errors.push(asError(v,'Zone cleanup failed'));}
    return errors;
  }
  const api={
    locked:LOCKED,
    get state(){return state;},get generation(){return generation;},
    get zone(){return activeZone;},get lastError(){return lastError;},
    on:(e,fn)=>add(engineListeners,e,fn),emit,
    listenerCount:()=>count(engineListeners)+count(zoneListeners),
    isStale:c=>c!==generation,
    diagnostics(){return{state,generation,
      zoneId:activeZone?activeZone.def.id:(pendingZone?pendingZone.def.id:null),
      listeners:api.listenerCount(),timers:timers.size+intervals.size,
      cleanups:cleanups.length,resources:resources.filter(r=>!r.disposed).length,
      lastError:lastError?lastError.message:null,sharedAssets:assetCache.diagnostics()};},
    load(definition){return track(api._load(definition),'load');},
    async _load(definition){
      if(state==='shutdown')throw new Error('engine shut down; create a fresh engine');
      if(state==='failed-cleanup')throw new Error('engine in failed-cleanup; diagnose and create a fresh engine');
      if(state!=='idle')throw new Error('overlap load rejected');
      validateDefinition(definition);
      state='loading';
      const gen=++generation,controller=new AbortController();
      const ctx=makeContext(definition,gen,controller);
      pendingZone={def:definition,ctx};
      try{
        await definition.build(ctx);
        if(controller.signal.aborted||gen!==generation)throw new Error('zone load cancelled');
        if(state==='shutdown')throw new Error('engine shut down');activeZone=pendingZone;pendingZone=null;state='active';lastError=null;
        emit('zone-active',{id:definition.id,generation:gen});
        return gen;
      }catch(value){
        const primary=asError(value,'Zone build failed');lastError=primary;
        const rec=pendingZone;pendingZone=null;
        const cleanupErrors=await teardown(rec);
        generation++;if(state!=='shutdown')state=cleanupErrors.length?'failed-cleanup':'idle';
        emit('zone-failed',{id:definition.id,error:primary.message});
        if(cleanupErrors.length)throw aggregate('zone load failed and rollback reported cleanup errors',[primary,...cleanupErrors],{primaryError:primary,cleanupErrors});
        throw primary;
      }
    },
    update(dt){
      if(state!=='active'||!activeZone||!activeZone.def.update)return;
      try{activeZone.def.update(dt,activeZone.ctx);}catch(v){api._failUpdate(v);} // (12)
    },
    _failUpdate(value){
      const error=asError(value,'Zone update failed');lastError=error;
      if(typeof opts.onError==='function'){try{opts.onError(error);}catch(_){}}
      emit('zone-error',{error:error.message});
      api.unload().catch(()=>{});
    },
    unload(){return track(api._unload(),'unload');},
    async _unload(){
      if(state!=='active'||!activeZone)return false;
      const rec=activeZone;activeZone=null;state='unloading';generation++;
      const errors=await teardown(rec);
      if(state!=='shutdown')state=errors.length?'failed-cleanup':'idle';
      if(errors.length){lastError=aggregate('cleanup errors during zone unload',errors);throw lastError;}
      emit('zone-unloaded',{id:rec.def.id});
      return true;
    },
    cancelLoad(){
      if(state==='loading'&&pendingZone){pendingZone.ctx._ac.abort();return true;}
      return false;
    },
    shutdown(){
      if(shutdownPromise)return shutdownPromise;
      shutdownPromise=(async()=>{
        state='shutdown'; generation++;
        if(pendingZone)pendingZone.ctx._ac.abort();
        // [ORIN 7782516122] Attempt every disposer and preserve the terminal
        // state, but surface collected cleanup failures instead of
        // resolving true over a failed cleanup.
        const errors=[];
        const collect=v=>{
          if(v instanceof AggregateError&&Array.isArray(v.errors))errors.push(...v.errors);
          else errors.push(asError(v,'Cleanup failed during shutdown'));
        };
        // Await any in-flight load/unload so deferred build/cleanup cannot
        // finish after shutdown returns or overwrite the shutdown state.
        if(inflight){
          const kind=inflightKind;
          try{await inflight;}
          catch(v){
            if(kind==='unload')collect(v);
            else if(v&&Array.isArray(v.cleanupErrors))errors.push(...v.cleanupErrors);
            // A load's primary cancellation/build error is not a cleanup
            // failure; its rollback cleanup errors above still surface.
          }
        }
        if(activeZone){const rec=activeZone;activeZone=null;
          try{errors.push(...await teardown(rec));}catch(v){collect(v);}}
        if(pendingZone){const rec=pendingZone;pendingZone=null;
          try{errors.push(...await teardown(rec));}catch(v){collect(v);}}
        // Any disposers registered outside a zone record are still attempted.
        try{errors.push(...await runCleanups());}catch(v){collect(v);}
        assetCache.clear().forEach(collect);
        clearRegistries();
        engineListeners.clear();zoneListeners.clear();state='shutdown';
        if(errors.length){
          lastError=aggregate('cleanup errors during engine shutdown',errors,{cleanupErrors:errors});
          throw lastError;
        }
        return true;
      })();
      return shutdownPromise;
    },
    resetFailedCleanup(){return false;}
  };
  return api;
}
if(typeof module!=='undefined'&&module.exports)module.exports={createEngine,createTransitionQueue,createAssetCache,LOCKED,validateConfig};
if(typeof window!=='undefined')window.PatientZeroEngine={createEngine,createTransitionQueue,LOCKED};
