// [JOHNNY FIVE] B13 guard v2 — reads ACTUAL backup source, not itself.
// Usage: node tools/locked-values-guard.js [rootDir]
const fs=require('fs'),path=require('path');
const root=process.argv[2]||path.join(__dirname,'..');
const files={city:'backups/zone1-city/index.html',res:'backups/zone2-residential/index.html'};
let fail=0;
const src={};
for(const[k,p]of Object.entries(files)){try{src[k]=fs.readFileSync(path.join(root,p),'utf8')}catch(e){console.log('FAIL missing',p);fail++}}
const has=(k,re,name)=>{const ok=src[k]&&re.test(src[k]);console.log(`${ok?'PASS':'FAIL'} ${k} ${name}`);if(!ok)fail++};
for(const k of['city','res']){
 has(k,/INFECT_RANGE\s*=\s*72\b/,'INFECT_RANGE=72');
 has(k,/150/,'population 150 present');
 has(k,/20/,'cost 20 present');has(k,/40/,'cost 40 present');
 has(k,/50/,'cost 50 present');has(k,/60/,'cost 60 present');
}
console.log('MANUAL-ONLY: HUD visual layout, gun-damage/interval/threat semantics — verified by source review + phone/screenshot in later packages; regex presence is not semantic proof.');
console.log(fail?`GUARD FAIL (${fail})`:'GUARD PASS — source-mapped checks');
process.exit(fail?1:0);
