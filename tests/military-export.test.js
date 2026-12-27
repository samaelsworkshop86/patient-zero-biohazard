// [JOHNNY FIVE] Zone 3 exact-export staging guard.
// Run: node tests/military-export.test.js
'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pkg = path.join(root, 'assets/zone3-export-2026-12-26');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const json = p => JSON.parse(fs.readFileSync(path.join(pkg, p), 'utf8'));

const manifest = json('manifest.json');
const spawns = json('spawns.json');
const layout = json('layout.json');
const colliders = json('colliders.json');
const vehicles = json('vehicle_placements.json');
assert.equal(manifest.packageId, 'patient_zero_zone_3');
assert.equal(manifest.checksum, 'z3-b6ff83b1');
assert.deepEqual(manifest.validation.populationBreakdown,
  { unarmed_personnel: 90, mp_officer: 25, regular_soldier: 25, sergeant: 10, total: 150 });
assert.equal(spawns.total, 150);
assert.equal(spawns.sergeantSquadNote.individualCount, 4);
assert.equal(spawns.sergeantSquadNote.mutationYieldsZombies, 4);
assert.equal(spawns.sergeantSquadNote.sergeantSevereConversionPct, 8.25);
assert.equal(layout.footprintMeters.width, 211.5);
assert.equal(layout.footprintMeters.depth, 151.65);
assert.equal(colliders.count, 42);
assert.equal(vehicles.vehicles.filter(v => v.type === 'static_helicopter').length, 1);
for (const file of manifest.files) {
  const full = path.join(pkg, file);
  assert.ok(fs.existsSync(full), 'missing export file ' + file);
  if (file.endsWith('.glb')) {
    const b = fs.readFileSync(full);
    assert.equal(b.subarray(0, 4).toString(), 'glTF', file + ' GLB magic');
  }
}

const shell = read('engine/shell.js');
assert.ok(shell.includes("'military-export':'zones/military-export.js'"));
assert.ok(shell.includes("'military-export':'MilitaryExportZone'"));
assert.ok(shell.indexOf('military-export|military') >= 0,
  'military-export must precede military in boot regex');
assert.ok(!shell.includes("v.push('military-export')"),
  'hidden staging route must stay out of campaign visibility');

const zone = read('zones/military-export.js');
for (const literal of [
  "id: 'military-export'", 'population: 150', 'biomassCap: 100',
  'infectRange: 72 * 0.045', 'mutationRange: 72 * 0.045',
  'infector: 20', 'runner: 40', 'mutator: 50', 'brute: 60',
  'severeConversion: 0.80', 'sergeantSevereConversion: 0.0825',
  'damage: { mp: 4, soldier: 6, sergeant: 7, jeep: 8 }',
  'burst: { soldier: 5, sergeant: 5, jeep: 6 }',
  'window.PZLegacy.makePlayer()', 'window.PZLegacy.makeZombie',
  'zone3_environment.glb', 'character_unarmed_personnel.glb',
  'character_mp_officer.glb', 'character_regular_soldier.glb',
  'character_sergeant.glb', 'vehicle_military_jeep.glb', 'vehicle_mp_suv.glb'
]) assert.ok(zone.includes(literal), 'missing literal ' + literal);

for (const literal of [
  'mergeCharacterRoot', 'mergeRigMeshes', 'mergeStaticRoot',
  'renderer.shadowMap.enabled = false', 'blobShadows',
  'detailedCap = cleanupHumans ? 10 : infectedCount >= 80 ? 5',
  'zombieCap = counts().infected >= 80 ? 1 : counts().infected > 40 ? 4 : 6',
  'clusterColliders', 'addTracer'
]) assert.ok(zone.includes(literal), 'missing visual parity literal ' + literal);
assert.ok(!zone.includes('groundDetailTexture is not defined'));
assert.ok(!zone.includes('#z3-fps') && !zone.includes('#z3-draws'),
  'debug HUD must stay removed');
for (const literal of [
  'pp.armL.rotation.x = -1.62', 'pp.armR.rotation.x = -1.62',
  'fixed orientation south of', 'No canvas drag orbit / wheel zoom',
  'fire on pointerdown, not click-up', 'LOCKED.infectRange + 11 * 0.045',
  "sfx('infectWhiff')", "sfx('gunshot'", "sfx('mutate'",
  'engine/legacy-audio.js', 'drawMinimap', 'z3-guide-btn',
  'z3-view-btn', 'z3-sound-btn', 'z3-pause-btn',
  'updateBuildingFade', 'playerGhost', 'depthTest = false',
  'vehicleCrew', 'infectVehicleCrew', 'deployVehicleCrew',
  'assignedCrew !== 26', 'SERGEANT', 'sergeantLabel',
  'deployedChase', 'isReservedSergeant',
  'deploySergeants', 'sergeantsDeployed', 'severeConvertedIds',
  'width:56px;height:56px', 'width:92px;height:92px', 'flex-basis:118px', 'hedgeColliders'
]) assert.ok(zone.includes(literal), 'missing fix literal ' + literal);
assert.ok(!zone.includes('camYaw') && !zone.includes('camZoom'),
  'orbit/zoom camera state must stay removed');
for (const literal of [
  "THREAT_LABELS = ['Calm', 'Moderate', 'High', 'Moderately High', 'Severe']",
  'Calm (0–9 infected) → Moderate (10) → High (20) → Moderately High (30) → Severe (40)',
  '.z3-threat[data-lvl=\"1\"] span{color:#9fc2ff}',
  '.z3-threat[data-lvl=\"4\"] span{color:#ff5a4e}',
  'RingGeometry(LOCKED.infectRange * 0.92, LOCKED.infectRange, 40)',
  'opacity: 0.55', 'depthTest: true', 'playerRing.renderOrder = 4',
  'restyleExportedTrees', 'SphereGeometry(1.0, 20, 14)',
  'crown.scale(1, 1.15, 1)', 'color: 0x3f6b2e', 'color: 0x59422f',
  'mesh.isInstancedMesh', 'patchBuildingFadeMaterial',
  'segmentHitsBuildingBox', 'c.target = Math.min(c.target, 0.16)',
  'nd < 45 * 0.045', 'nd < 115 * 0.045',
  'S.playerGhost.visible = false; // building itself fades'
]) assert.ok(zone.includes(literal), 'missing screenshot parity literal ' + literal);
assert.ok(!zone.includes('playerRingOutline'), 'dark ring outline must stay removed');
assert.ok(!zone.includes("'Low'") && !zone.includes('Critical threat'),
  'wrong threat labels must stay removed');
for (const literal of [
  "S.player.grenadeCd.toFixed(1) + 's'", "String(LEG.grenadeCost) : 'READY'",
  '#z3-grenade.on-cd,#z3-grenade.no-bio', '.z3-mut.locked .z3-cost{color:#ffb3ab}',
  'animation:z3Pulse 1.1s infinite', 'SphereGeometry(0.42, 10, 8)',
  'RingGeometry(LEG.grenadeRadius * 0.88, LEG.grenadeRadius, 32)',
  't: 0, dur: 0.85', '0.7 + Math.sin(gk * Math.PI) * 4.2',
  'burstParticles(tx, tz, 0xa8ff6b, 16)', 'burstParticles(tx, tz, 0x8ee63f, 10)',
  'color: 0x7dff66', 'Math.min(6, Math.max(2, 28 - activePuffs))',
  'dur: 4.5', 'gck < 0.72', 'gasTick(gc, gc.elite)',
  '4s cooldown', 'lingering toxic gas cloud'
]) assert.ok(zone.includes(literal), 'missing grenade parity literal ' + literal);
assert.ok(!zone.includes("'COOLDOWN'"), 'grenade COOLDOWN label must stay removed');
assert.ok(zone.includes('>BIOGRENADE<span class="z3-cost">5</span>'),
  'grenade bubble must read BIOGRENADE with 5 underneath');
assert.ok(!zone.includes('>GRENADE<span') && !zone.includes('5 BIO'),
  'old GRENADE / 5 BIO bubble wording must stay removed');
const audit = read('docs/ZONE3_PARITY_AUDIT_2026-12-26.md');
for (const literal of ['HUD','Minimap','Grenade burst/gas','Building occlusion',
  'Studio geometry separate','Screenshot pairs','WP36'])
  assert.ok(audit.includes(literal), 'missing parity audit section ' + literal);
const audio = read('engine/legacy-audio.js');
assert.ok(audio.includes('a3f918a697e78173ef565ec3c51649775f25e100b9f5ffd39bb522430f666f06'));
for (const literal of [
  'function playGunshotSound(role)', 'function playInfectSound()',
  'function playMutateSound(cls, isAI)', 'function startAmbientBed()',
  'window.PZLegacyAudio'
]) assert.ok(audio.includes(literal), 'missing audio literal ' + literal);

const loader = read('engine/glb-loader.js');
assert.ok(loader.includes('global.PZGLB'), 'GLB loader global');
assert.ok(loader.includes('EXT_mesh_gpu_instancing'), 'instancing support');

console.log('military-export staging guard PASS');
console.log('package files', manifest.files.length,
  'sha256-manifest', crypto.createHash('sha256')
    .update(fs.readFileSync(path.join(pkg, 'manifest.json'))).digest('hex'));

for (const literal of [
  'width:232px;height:226px', '#z3-attack{right:4px;bottom:4px',
  '#z3-grenade{right:61px;bottom:168px', '#z3-runner{right:115px;bottom:63px',
  'south_gate_closed', 'districtFenceColliders', 'buildNavGrid',
  'findNavPath', 'moveToward', 'segmentClear', 'SouthGateClosedBars',
  'cumulative 25% at Moderate, 45% at High, 65% at Moderately High, and 80% at Severe',
  'MP 4, soldier 6, Sergeant 7, jeep gunner 8 per hit',
  'applyThreatConversion', 'conversionCounts', 'huntRange',
  'var deployRange = v.activePatrol ? 14 : 14',
  'var cumulative = [0, 0.25, 0.45, 0.65, LOCKED.severeConversion][level]',
  'var cap = Math.min(8, 4 + threat)', 'Math.round(LOCKED.damage[r.role] * 1.15)',
  'Against zombies only, focused fire deals 1.15× damage'
]) assert.ok(zone.includes(literal), 'missing next-fix literal ' + literal);

for (const literal of [
  'trunk.clearGroups()', 'CylinderGeometry(0.15, 0.20, 1.45, 10)',
  'relocatedFromParkingLot', 'FENCE_PLAN', 'FENCE_GATES',
  'rebuildFenceGeometry', 'Zone3_PerimeterFenceOnly',
  'NO internal fencing inside the base whatsoever',
  'There is no fencing inside the base',
  'ONE-WAY loop in right-hand lanes', 'blockedByVehicle',
  'col_hq_forecourt_details',
  'o.userData.z3Fade', 'm.depthWrite = !fadeActive',
  'o.renderOrder = S.playerOccluded ? 12 : 6'
]) assert.ok(zone.includes(literal), 'missing HQ/tree/fence literal ' + literal);
assert.ok(!zone.includes("'motorpool_south','east_motor_pool'") &&
  !zone.includes('PT yard entrance') && !zone.includes('environment.add(makeGatePaths())'),
  'all internal district fencing, gate posts and aprons must stay removed');

assert.ok(!zone.includes('ROTATE TO LANDSCAPE') && !zone.includes('z3-rotate'), 'rotate indication must stay removed');
assert.ok(zone.includes('depthWrite: true, side: THREE.DoubleSide') && zone.includes('suvGlass.renderOrder = 7'), 'SUV crew/glass depth order');

for (const literal of [
  'INTERNAL_FENCE_LINES', 'isInternalFenceTriangle',
  'internalFrameTrianglesRemoved', 'internalFrameTrianglesRemaining',
  'internalPanelTrianglesRemoved: 156',
  'exported internal fence POSTS and top RAILS',
  'TerrainAndRoads_Batch_10',
  // Endgame FPS (100-150 infected)
  'countsCache', 'invalidateCounts', 'segmentHitsBox', 'colliderGrid',
  'forEachSpatialNeighbor', 'S.targetClaims', 'S.footHumans', 'S.infectedList',
  'huntRefreshT', 'combatRefreshT', 'threatRefreshT', 'crewRecords',
  'partMesh', 'InstancedMesh', 'seedEndgame',
  'infectedCount >= 80 ? 5', 'counts().infected >= 80 ? 2',
  'Endgame stagger', 'Minimap: every refresh normally'
]) assert.ok(zone.includes(literal), 'missing fence-remnant/endgame literal ' + literal);

for (const literal of [
  'VEHICLE_STATS', 'mp_suv: { hp: 300, barW: 1.9, barY: 2.1 }',
  'jeep: { hp: 390, barW: 2.0, barY: 2.3 }',
  'window.PZLegacy.makeHpBar(VEHICLE_STATS[v.type].barW)',
  'window.PZLegacy.setHpBar(v.hpBar, v.hp / v.maxhp, 0x9fc2ff)',
  'damageVehicle(v, 130, 10, 2.6)', 'function wreckVehicle(v)',
  'function damageVehicle(v, amount, burstCount, stunSeconds)',
  'makeVehicleWreckFx', 'updateVehicleWrecks',
  'MP SUV 300 HP, jeep 390 HP', 'three slams destroy either vehicle',
  'vehicleBruteProof'
]) assert.ok(zone.includes(literal), 'missing vehicle health literal ' + literal);
assert.ok(!zone.includes("hp: v.type === 'jeep' ? 390 : 320"),
  'old MP SUV 320 HP must stay removed');

for (const literal of [
  'function spawnProjectile', 'function updateProjectiles',
  'function updateDamageDirection', 'function endgameCleanup',
  'function syncLastHumanMarkers', 'S.endgameActive = c.humans > 0 && c.humans <= 15',
  "deploySergeants('endgame-cleanup')", 'deployVehicleCrew(v)',
  'SphereGeometry(0.15, 8, 6)', 'BoxGeometry(0.42, 0.08, 0.08)',
  'BoxGeometry(0.50, 0.08, 0.08)', '0xffe27a', '0xffb347', '0xff9f38',
  'min-width:44px;min-height:44px', '#z3-dmg-dir', '#z3-dmg-arrow',
  'crew.position.set(0, 0.16, 0)', 'suvGlass.material.opacity = 0.04',
  'renderOrder 12 draws exact colors after faded HQ',
  'hedgeTopMesh', 'seedCleanupEndgame', 'projectileProof'
]) assert.ok(zone.includes(literal), 'missing priority literal ' + literal);
assert.ok(!zone.includes('min-height:32px') && !zone.includes('min-height:34px'),
  'top HUD buttons must stay 44px touch targets');

for (const literal of [
  'main character was washed out in Zone 3',
  'exact legacy player materials with no',
  'emissive lift and no roughness cap',
  'playerMaterials: (S.playerMats || [])'
]) assert.ok(zone.includes(literal), 'missing player-dark literal ' + literal);
assert.ok(!zone.includes('0x33473a'),
  'Zone 3 player green-gray emissive lift must stay removed');
assert.ok(!zone.includes('c.roughness = Math.min(c.roughness, 0.72)'),
  'Zone 3 player roughness cap must stay removed');

for (const literal of [
  'entire Zone 3 environment darker, everything washed out',
  'ENVIRONMENT_GRADE = { exposure: 1.18, hemi: 1.45, sun: 3.05',
  'fill: 0.72, sky: 0x86c6ee, fogNear: 105, fogFar: 240',
  'materialLightness: 0.86, materialSaturation: 1.18',
  'environmentGrade: ENVIRONMENT_GRADE'
]) assert.ok(zone.includes(literal), 'missing environment-dark literal ' + literal);
