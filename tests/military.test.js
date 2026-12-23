// [JOHNNY FIVE] Zone 3 Military integration tests
'use strict'; const assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','zones','military.js'),'utf8');
const shell=fs.readFileSync(path.join(__dirname,'..','engine','shell.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
for(const m of ['POP_CIVILIANS = 90','zone3Composition:{unarmed:90,mp:25,soldiers:25,sergeants:10,total:150}','var WORLD = { w: 5400, h: 3800 }','MP GATE','PARADE GROUND','MOTOR POOL','HELIPAD','HQ — FINAL HOLDOUT','FUEL DEPOT','MEDICAL','ENTER ZONE 3','var bDmg = h.kind === \'mil\' ? 5 : 4;','dmg: 6','Math.round(convPool.length * 0.55)','var INFECT_RANGE = 72;','scale: customScale || 1.00,']) assert.ok(src.includes(m),'missing '+m);
assert.ok(!/armory|mess hall|hangar/i.test(src.split('GUIDE')[1]?.slice(0,2000)||''),'excluded in guide intro');
for(const m of ['camp-military','camp.residential','MilitaryZone','zone=military']) assert.ok(shell.includes(m)||idx.includes(m),'missing wire '+m);
assert.ok(require('fs').readFileSync(__dirname + '/../engine/shell.js','utf8').includes("military:'zones/military.js'"));
console.log('MILITARY TEST PASS');
