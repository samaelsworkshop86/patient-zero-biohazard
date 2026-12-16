// [JOHNNY FIVE] P2-B corrected engine core — plain JS, no build/deps.
'use strict';
function deepFreeze(o){Object.values(o).forEach(v=>{if(v&&typeof v==='object')deepFreeze(v)});return Object.freeze(o)}
const LOCKED=deepFreeze({population:150,biomassCap:100,costs:{infector:20,runner:40,mutator:50,brute:60},threat:[10,20,30,40],infectRange:72,gunDamage:{police:3,swat:4,military:5,jeep:6},policeFireIntervalSec:0.50});
function createEngine(){
 let state='idle',generation=0,zone=null;
 const engineListeners=new Map(),zoneListeners=new Map(),cleanups=[],timers=new Set();
 const add=(map,ev,fn)=>{if(!map.has(ev))map.set(ev,new Set());map.get(ev).add(fn);return()=>map.get(ev).delete(fn)};
 const count=map=>{let n=0;map.forEach(s=>n+=s.size);return n};
 async function runCleanups(){const errs=[];while(cleanups.length){try{await cleanups.pop()()}catch(e){errs.push(e)}}return errs}
 const api={
  locked:LOCKED,get state(){return state},get generation(){return generation},get zone(){return zone},
  on:(ev,fn)=>add(engineListeners,ev,fn),
  listenerCount:()=>count(engineListeners)+count(zoneListeners),
  isStale:g=>g!==generation,
  async load(z){
   if(state!=='idle')throw new Error('overlap load rejected');
   if(!z||!z.id||typeof z.build!=='function')throw new Error('zone contract {id,config,build,update,cleanup} required');
   if(z.config)for(const k of Object.keys(LOCKED))if(k in z.config)throw new Error('locked value override rejected: '+k);
   state='loading';const gen=++generation;zone={def:z,ctx:null};
   const ac=new AbortController();const ctx={locked:LOCKED,config:z.config||{},generation:gen,signal:ac.signal,_ac:ac,
    on:(ev,fn)=>add(zoneListeners,ev,fn),
    registerCleanup:fn=>cleanups.push(fn),
    setTimeout:(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(gen===generation&&state==='active')fn()},ms);timers.add(t);return t}};
   zone.ctx=ctx;try{await z.build(ctx);if(ctx.signal.aborted)throw new Error('build aborted');zone={def:z,ctx};state='active';return gen}
   catch(e){ac.abort();timers.forEach(clearTimeout);timers.clear();zoneListeners.clear();const errs=await runCleanups();try{if(z.cleanup)await z.cleanup(ctx)}catch(ce){errs.push(ce)}zone=null;state=errs.length?'failed-cleanup':'idle';generation++;if(errs.length&&e&&typeof e==='object')e.cleanupErrors=errs;throw e}
  },
  update(dt){if(state==='active'&&zone.def.update)zone.def.update(dt,zone.ctx)},
  async unload(){
   if(state!=='active')return false;
   const z=zone;state='unloading';generation++;if(z.ctx._ac)z.ctx._ac.abort();
   timers.forEach(clearTimeout);timers.clear();zoneListeners.clear();
   const errs=await runCleanups();
   try{if(z.def.cleanup)await z.def.cleanup(z.ctx)}catch(e){errs.push(e)}
   zone=null;state=errs.length?'failed-cleanup':'idle';
   if(errs.length)throw new Error('cleanup errors: '+errs.map(e=>e.message).join('; '));
   return true;
  },
  cancelLoad(){if(state==='loading'&&zone&&zone.ctx&&zone.ctx._ac){zone.ctx._ac.abort();return true}return false},
  resetFailedCleanup(){return false} /* unsafe reset removed: recreate engine after failed-cleanup */
 };
 return api;
}
if(typeof module!=='undefined')module.exports={createEngine,LOCKED};
