(async()=>{
const assert=require('assert');const{createEngine,LOCKED}=require('../engine/core.js');
assert.ok(Object.isFrozen(LOCKED)&&Object.isFrozen(LOCKED.costs)&&Object.isFrozen(LOCKED.threat));
const mock=id=>({id,config:{},build(ctx){ctx.on('x',()=>{});ctx.registerCleanup(()=>{})},update(){},cleanup(){}});
const e=createEngine();const base=e.listenerCount();
for(let i=0;i<10;i++){await e.load(mock('m'+i));await assert.rejects(()=>e.load(mock('x')),/overlap/);e.update(0.016);assert.strictEqual(await e.unload(),true);assert.strictEqual(e.listenerCount(),base)}
await assert.rejects(()=>e.load({id:'bad',config:{population:99},build(){}}),/locked/);
let cleaned=false;await assert.rejects(()=>e.load({id:'fail',build(ctx){ctx.registerCleanup(()=>cleaned=true);throw new Error('boom')}}),/boom/);
assert.strictEqual(cleaned,true);assert.strictEqual(e.state,'idle');assert.strictEqual(e.listenerCount(),base);
let later=false;await e.load({id:'d',build(ctx){ctx.registerCleanup(()=>later=true);ctx.registerCleanup(()=>{throw new Error('disp')})}});
await assert.rejects(()=>e.unload(),/cleanup errors/);assert.strictEqual(later,true);
console.log('ENGINE CORE TESTS PASS (frozen locked, override rejected, 10 cycles, listener baseline, partial-failure rollback, disposer errors aggregated)');
(async()=>{const e2=createEngine();await e2.load({id:'a',async build(ctx){ctx.setTimeout(()=>{throw new Error('stale')},5)}});await e2.unload();await new Promise(r=>setTimeout(r,15));
assert.strictEqual(LOCKED.gunDamage.police,3);assert.strictEqual(LOCKED.policeFireIntervalSec,0.5);
console.log('ASYNC/TIMER/LOCKED EXTENDED TESTS PASS')})();

})().catch(e=>{console.error(e);process.exit(1)});
