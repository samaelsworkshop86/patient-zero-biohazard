// [JOHNNY FIVE] B13 guard v3 — exact declaration checks vs actual backup source.
// Automated: COSTS, BIO_MAX, INFECT_RANGE (both zones). Manual-only: see report.
const fs=require('fs'),path=require('path');
const root=process.argv[2]||path.join(__dirname,'..');
let fail=0;
for(const zone of['zone1-city','zone2-residential']){
 const p=path.join(root,'backups',zone,'index.html');
 let s; try{s=fs.readFileSync(p,'utf8')}catch(e){console.log('FAIL missing',p);fail++;continue}
 const checks=[
  ['COSTS exact',/var COSTS = \{ infector: 20, runner: 40, brutal: 60, mutator: 50 \};/],
  ['BIO_MAX=100',/var BIO_MAX = 100;/],
  ['INFECT_RANGE=72',/var INFECT_RANGE = 72;/]];
 for(const[name,re]of checks){const ok=re.test(s);console.log(`${ok?'PASS':'FAIL'} ${zone} ${name}`);if(!ok)fail++}
}
console.log('MANUAL-ONLY (report audit): population 150, threat 10/20/30/40, gun 3/4/5/6, police 0.50s, HUD layout.');
console.log(fail?`GUARD FAIL (${fail})`:'GUARD PASS');
process.exit(fail?1:0);
