const assert=require('assert');const{createEngine,LOCKED}=require('../engine/core.js');
assert.strictEqual(LOCKED.population,150);assert.strictEqual(LOCKED.biomassCap,100);
assert.deepStrictEqual(LOCKED.costs,{infector:20,runner:40,mutator:50,brute:60});
const e=createEngine();let loaded=0;e.on('loaded',()=>loaded++);
for(let i=0;i<10;i++){const g=e.load({id:'mock'+i});assert.strictEqual(e.state,'active');assert.throws(()=>e.load({id:'x'}),/overlap/);assert.strictEqual(e.unload(),true);assert.strictEqual(e.isStale(g),true)}
assert.strictEqual(loaded,10);
assert.throws(()=>e.load({}),/zone id/);assert.strictEqual(e.state,'idle');
console.log('ENGINE CORE TESTS PASS (10 cycles, overlap rejected, stale generation, failure cleanup)');
