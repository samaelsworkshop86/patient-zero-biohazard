// [JOHNNY FIVE] P2-B engine core — plain JS, no build, no dependencies.
// Shared core for all zones; zone config supplies per-zone values.
'use strict';
const LOCKED={population:150,biomassCap:100,costs:{infector:20,runner:40,mutator:50,brute:60},threat:[10,20,30,40],infectRange:72};
function createEngine(config){
 const cfg=Object.assign({},LOCKED,config||{});
 let state='idle',generation=0,zone=null;
 const listeners=new Map();
 return{
  config:cfg,
  get state(){return state},get generation(){return generation},get zone(){return zone},
  on(ev,fn){if(!listeners.has(ev))listeners.set(ev,new Set());listeners.get(ev).add(fn);return()=>listeners.get(ev).delete(fn)},
  emit(ev,data){(listeners.get(ev)||[]).forEach(fn=>fn(data))},
  listenerCount(){let n=0;listeners.forEach(s=>n+=s.size);return n},
  load(z){if(state==='loading'||state==='active')throw new Error('overlap load rejected');
   state='loading';const gen=++generation;
   try{if(!z||!z.id)throw new Error('zone id required');zone=z;if(z.init)z.init(this);state='active';this.emit('loaded',{zone:z.id,generation:gen});return gen}
   catch(e){state='idle';zone=null;throw e}},
  unload(){if(state!=='active')return false;const z=zone;zone=null;state='idle';generation++;if(z&&z.dispose)z.dispose(this);this.emit('unloaded',{zone:z&&z.id});return true},
  isStale(gen){return gen!==generation}
 };
}
if(typeof module!=='undefined')module.exports={createEngine,LOCKED};
