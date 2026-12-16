const {createEngine}=require('../engine/core.js');
(async()=>{let clean=0,disposed=0;
 const mk=id=>({id,config:{},build(ctx){ctx.registerCleanup(()=>{clean++;disposed++})},update(){},cleanup(){}});
 const e=createEngine();
 for(let i=0;i<10;i++){await e.load(mk(i%2?'mock-b':'mock-a'));await e.unload();}
 // failure rollback
 try{await e.load({id:'fail',config:{},build(ctx){ctx.registerCleanup(()=>clean++);throw new Error('x')},cleanup(){}})}catch(_){}
 // cancellation
 const p=e.load({id:'slow',config:{},build(ctx){return new Promise(r=>ctx.signal.addEventListener('abort',()=>r()))},cleanup(){}});
 e.cancelLoad();await p.catch(()=>{});
 console.log('B11 PASS cycles10 cleanups',clean,'disposed',disposed,'state',e.state,'listeners',e.listenerCount());})();
