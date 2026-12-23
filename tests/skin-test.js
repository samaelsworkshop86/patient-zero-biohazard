const fs=require('fs');const s=fs.readFileSync(__dirname+'/../zones/military.js','utf8');
const need=['NPC_SKINS','makeNpcFigure','makeUnarmedMesh','VEHICLE_SKINS','makeVehicleSkeleton','makeMpVehicleMesh','articulated-rig','vehicle-skeleton','06:45 morning','Grass + boxy tree fringe','More interior roads','6600','zone3Composition:{unarmed:90,mp:25,soldiers:25,sergeants:10,total:150}'];
for(const n of need) if(!s.includes(n)) throw new Error('missing '+n);
for(const bad of ['ARMORY','MESS HALL','HANGAR']) if(s.toUpperCase().includes("label('"+bad)) throw new Error('excluded '+bad);
console.log('SKIN TEST PASS: skeleton+skin registries, MP vehicle, morning, fringe, roads, population, exclusions');
