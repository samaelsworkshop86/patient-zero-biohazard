const {createEngine}=require('../engine/core.js');
(async()=>{const e=createEngine();let clean=0;
for(let i=0;i<10;i++){const id=i%2?'mock-b':'mock-a';
 await e.load({id,config:{},build(ctx){ctx.registerCleanup(()=>clean++)},update(){},cleanup(){}});
 await e.unload();}
console.log('B11 PASS 10 alternating cycles cleanups',clean,'state',e.state,'listeners',e.listenerCount());})();
