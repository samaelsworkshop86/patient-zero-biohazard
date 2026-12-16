const assert=require('assert');const{createEngine,LOCKED}=require('../engine/core.js');
assert.ok(Object.isFrozen(LOCKED)&&Object.isFrozen(LOCKED.costs)&&Object.isFrozen(LOCKED.threat));
const mock=id=>({id,config:{},build(ctx){ctx.on('x',()=>{});ctx.registerCleanup(()=>{})},update(){},cleanup(){}});
const e=createEngine();const base=e.listenerCount();
for(let i=0;i<10;i++){e.load(mock('m'+i));assert.throws(()=>e.load(mock('x')),/overlap/);e.update(0.016);assert.strictEqual(e.unload(),true);assert.strictEqual(e.listenerCount(),base)}
assert.throws(()=>e.load({id:'bad',config:{population:99},build(){}}),/locked/);
let cleaned=false;assert.throws(()=>e.load({id:'fail',build(ctx){ctx.registerCleanup(()=>cleaned=true);throw new Error('boom')}}),/boom/);
assert.strictEqual(cleaned,true);assert.strictEqual(e.state,'idle');assert.strictEqual(e.listenerCount(),base);
let later=false;e.load({id:'d',build(ctx){ctx.registerCleanup(()=>later=true);ctx.registerCleanup(()=>{throw new Error('disp')})}});
assert.throws(()=>e.unload(),/cleanup errors/);assert.strictEqual(later,true);
console.log('ENGINE CORE TESTS PASS (frozen locked, override rejected, 10 cycles, listener baseline, partial-failure rollback, disposer errors aggregated)');
