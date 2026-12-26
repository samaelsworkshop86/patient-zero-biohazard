// [JOHNNY FIVE] Patient Zero Zone 3 exact Studio export integration.
// Staging only, hidden direct route. Studio GLB/manifests are visuals/data;
// existing central shell + legacy player/zombie builders own gameplay.
(function () {
  'use strict';
  var BASE = 'assets/zone3-export-2026-12-26/';
  var LOCKED = { population: 150, biomassCap: 100, infectRange: 72 * 0.045,
    mutationRange: 72 * 0.045, costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    threat: [10, 20, 30, 40], severeConversion: 0.55, sergeantSevereConversion: 0.0825,
    damage: { mp: 3, soldier: 5, sergeant: 5, jeep: 6 },
    burst: { soldier: 5, sergeant: 5, jeep: 6 } };
  var LEG = { playerSpeed: 235 * 0.045, attackCd: 0.38, grenadeCost: 5,
    grenadeRadius: 96 * 0.045, grenadeThrow: 230 * 0.045,
    hp: { standard: 20, infector: 30, runner: 30, mutator: 50, brute: 60 },
    speed: { standard: 149 * 0.045, standardLunge: 240 * 0.045,
      infector: 85 * 0.045, runner: 164 * 0.045, runnerLeap: 395 * 0.045,
      mutator: 77 * 0.045, brute: 68 * 0.045, bruteMid: 88 * 0.045,
      bruteFar: 118 * 0.045 } };
  var ROLE_FILE = { unarmed: 'character_unarmed_personnel.glb', mp: 'character_mp_officer.glb',
    soldier: 'character_regular_soldier.glb', sergeant: 'character_sergeant.glb' };
  var EXPORT_ROLE = { unarmed_personnel: 'unarmed', mp_officer: 'mp',
    regular_soldier: 'soldier', sergeant: 'sergeant' };
  var S = null, rngState = 20261226;
  function rng() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
  function angleDiff(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }
  function turnToward(cur, target, step) {
    var d = angleDiff(target, cur);
    return Math.abs(d) <= step ? target : cur + Math.sign(d) * step;
  }
  function loadScript(src, check, label) {
    if (check()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script'); sc.src = src;
      sc.onload = function () { check() ? resolve() : reject(new Error(label + ' global missing')); };
      sc.onerror = function () { reject(new Error(label + ' failed to load: ' + src)); };
      document.head.appendChild(sc);
    });
  }
  function makeGroundDetailTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    var g = canvas.getContext('2d');
    g.fillStyle = '#a9c28a'; g.fillRect(0, 0, 256, 256);
    var seed = 31072026;
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (var i = 0; i < 3400; i++) {
      var x = rand() * 256, y = rand() * 256, v = Math.floor(70 + rand() * 70);
      g.fillStyle = 'rgba(' + Math.floor(v * 0.82) + ',' + v + ',' + Math.floor(v * 0.66) + ',' + (0.12 + rand() * 0.2) + ')';
      g.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
    }
    for (var j = 0; j < 180; j++) {
      var gx = rand() * 256, gy = rand() * 256;
      g.strokeStyle = 'rgba(52,91,43,' + (0.12 + rand() * 0.2) + ')';
      g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy);
      g.lineTo(gx + (rand() - 0.5) * 4, gy - 2 - rand() * 5); g.stroke();
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    return tex;
  }
  function harmonizeEnvironment(root) {
    var grassTexture = makeGroundDetailTexture();
    root.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      var mats = Array.isArray(o.material) ? o.material : [o.material];
      var meshName = String(o.name || '').toLowerCase();
      mats.forEach(function (m) {
        if (!m || !m.color) return;
        var r = m.color.r, g = m.color.g, b = m.color.b;
        var namedGround = /(grass|ground|terrain|lawn|turf|field|hedge|foliage|leaves)/.test(meshName);
        if ((g > r * 1.08 && g > b * 1.06 && g > 0.18) || namedGround) {
          m.map = grassTexture;
          m.color.setRGB(0.82, 0.9, 0.76);
          m.roughness = Math.max(m.roughness || 0, 0.86);
          m.needsUpdate = true;
        } else if (Math.abs(r - g) < 0.1 && Math.abs(g - b) < 0.1 &&
                   r > 0.18 && r < 0.72 && !m.map) {
          m.roughness = Math.max(m.roughness || 0, 0.78);
        }
      });
    });
    return grassTexture;
  }
  function fetchJson(name) {
    return fetch(BASE + name).then(function (r) {
      if (!r.ok) throw new Error('Zone3 export fetch failed ' + name + ' HTTP ' + r.status);
      return r.json();
    });
  }
  function routeArc(points) {
    var segs = [], total = 0;
    for (var i = 0; i < points.length; i++) {
      var a = points[i], b = points[(i + 1) % points.length];
      var len = Math.hypot(b.x - a.x, b.z - a.z);
      segs.push({ a: a, b: b, len: len, start: total }); total += len;
    }
    return { segs: segs, total: total };
  }
  function posAtArc(arc, d) {
    d = ((d % arc.total) + arc.total) % arc.total;
    for (var i = 0; i < arc.segs.length; i++) {
      var s = arc.segs[i];
      if (d <= s.start + s.len || i === arc.segs.length - 1) {
        var t = s.len ? (d - s.start) / s.len : 0;
        return { x: s.a.x + (s.b.x - s.a.x) * t, z: s.a.z + (s.b.z - s.a.z) * t,
          yaw: Math.atan2(s.b.x - s.a.x, s.b.z - s.a.z) };
      }
    }
  }
  function nearestArcDist(arc, x, z) {
    var best = 0, bd = 1e18;
    arc.segs.forEach(function (s) {
      var vx = s.b.x - s.a.x, vz = s.b.z - s.a.z, vv = vx * vx + vz * vz || 1;
      var t = clamp(((x - s.a.x) * vx + (z - s.a.z) * vz) / vv, 0, 1);
      var px = s.a.x + vx * t, pz = s.a.z + vz * t;
      var d = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (d < bd) { bd = d; best = s.start + s.len * t; }
    });
    return best;
  }
  function counts() {
    var c = { unarmed: 0, mp: 0, soldier: 0, sergeant: 0, humans: 0, infected: 0, dead: 0 };
    if (!S) return c;
    S.records.forEach(function (r) {
      if (r.state === 'human') { c[r.role]++; c.humans++; }
      else if (r.state === 'infected') c.infected++;
      else c.dead++;
    });
    return c;
  }
  function threatLevel() {
    var n = counts().infected;
    return n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;
  }
  function bioValue(role, elite) {
    if (role === 'unarmed') return elite ? 2 : 1;
    if (role === 'mp') return elite ? 4 : 3;
    return elite ? 6 : 5;
  }
  function blocked(x, z, r) {
    if (x < -105.75 + r || x > 105.75 - r || z < -75.825 + r || z > 75.825 - r) return true;
    for (var i = 0; i < S.colliders.length; i++) {
      var c = S.colliders[i];
      if (Math.abs(x - c.cx) < c.hx + r && Math.abs(z - c.cz) < c.hz + r) return true;
    }
    return false;
  }
  function moveEntity(e, dx, dz, speed, dt, radius) {
    var nx = e.x + dx * speed * dt, nz = e.z + dz * speed * dt, moved = false;
    if (!blocked(nx, e.z, radius)) { e.x = nx; moved = true; }
    if (!blocked(e.x, nz, radius)) { e.z = nz; moved = true; }
    return moved;
  }
  function losClear(x1, z1, x2, z2) {
    var steps = 16;
    for (var i = 2; i < steps - 1; i++) {
      var t = i / steps, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
      for (var j = 0; j < S.colliders.length; j++) {
        var c = S.colliders[j];
        if (c.height < 2.2) continue;
        if (Math.abs(x - c.cx) < c.hx && Math.abs(z - c.cz) < c.hz) return false;
      }
    }
    return true;
  }
  function makeHud(ctx) {
    var host = document.createElement('div');
    host.id = 'zone3-export-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#eef7f0;box-sizing:border-box';
    host.innerHTML =
      '<style>' +
      '#zone3-export-host *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}' +
      '#z3-hud{position:absolute;top:0;left:0;right:0;padding:10px 12px 10px 12px;display:flex;gap:12px;align-items:flex-start;pointer-events:none;z-index:5}' +
      '#z3-bars{display:flex;flex-direction:column;gap:6px;width:236px;min-width:200px;flex:0 0 auto}' +
      '.z3-bar-row{display:flex;align-items:center;gap:6px}.z3-bar-label{font-size:12px;font-weight:800;letter-spacing:.08em;width:78px;text-shadow:0 1px 3px #000;white-space:nowrap}' +
      '.z3-track{flex:1;height:16px;background:rgba(0,0,0,.6);border:1px solid rgba(140,255,170,.28);border-radius:4px;overflow:hidden}' +
      '.z3-fill{height:100%;width:100%;transition:width .2s}.z3-life-fill{background:linear-gradient(90deg,#c62f24,#ff6a55)}.z3-bio-fill{background:linear-gradient(90deg,#1f9d55,#7dff9e)}' +
      '.z3-num{font-size:13px;font-weight:700;min-width:58px;text-align:right;text-shadow:0 1px 3px #000;white-space:nowrap}' +
      '#z3-stats{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;justify-content:flex-end}' +
      '.z3-chip{background:rgba(10,16,12,.86);border:1px solid rgba(140,255,170,.28);border-radius:6px;padding:6px 10px;font-size:13px;font-weight:700;white-space:nowrap}' +
      '.z3-chip span{color:#57e389}.z3-threat span{color:#ffc857}' +
      '#z3-controls{position:absolute;inset:auto 0 0 0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px calc(14px + env(safe-area-inset-bottom));z-index:7;pointer-events:none}' +
      '#z3-stick{pointer-events:auto;position:relative;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.3);touch-action:none}' +
      '#z3-stick:before{content:"MOVE";position:absolute;top:8px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;letter-spacing:.15em;color:rgba(255,255,255,.6)}' +
      '#z3-knob{position:absolute;left:37px;top:37px;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5b6b5e,#2c3830);border:2px solid rgba(255,255,255,.5);box-shadow:0 4px 10px rgba(0,0,0,.5)}' +
      '#z3-actions{pointer-events:none;position:relative;width:232px;height:226px}' +
      '.z3-action{pointer-events:auto;position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.35);color:#fff;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.1;box-shadow:0 4px 12px rgba(0,0,0,.45);touch-action:manipulation}' +
      '.z3-action:active{transform:scale(.94)}.z3-cost{font-size:10.5px;font-weight:800}.z3-mut{width:56px;height:56px;font-size:9px}' +
      '#z3-attack{right:4px;bottom:4px;width:92px;height:92px;font-size:12px;letter-spacing:.04em;background:radial-gradient(circle at 35% 30%,#3fae62,#14532d);border-color:#8dffb0}' +
      '#z3-grenade{right:61px;bottom:168px;width:54px;height:54px;font-size:8px;background:radial-gradient(circle at 35% 30%,#62b83a,#245914);border-color:#a8ff6b}' +
      '#z3-grenade .z3-cost{font-size:8px;margin-top:2px;color:#d9ffb8}' +
      '#z3-brute{right:18px;bottom:124px;background:radial-gradient(circle at 35% 30%,#b0402f,#6e1d12)}' +
      '#z3-mutator{right:76px;bottom:109px;background:radial-gradient(circle at 35% 30%,#27a87a,#0e4f4c)}' +
      '#z3-runner{right:115px;bottom:63px;background:radial-gradient(circle at 35% 30%,#c98a2d,#7a4d12)}' +
      '#z3-infector{right:122px;bottom:4px;background:radial-gradient(circle at 35% 30%,#86a04a,#44591c)}' +
      '.z3-action.locked{filter:grayscale(.85) brightness(.65);border-color:rgba(255,255,255,.2)}.z3-mut.locked{filter:grayscale(1) brightness(.55);border-color:rgba(255,255,255,.2)}.z3-mut.ready{border-color:#57e389;box-shadow:0 0 0 2px rgba(87,227,137,.35),0 0 18px rgba(87,227,137,.55)}' +
      '#z3-rotate{display:none;position:absolute;inset:0;z-index:80;align-items:center;justify-content:center;background:rgba(4,8,5,.88);color:#eef7f0;text-align:center;padding:24px;font-weight:800;font-size:18px;pointer-events:none;z-index:4}' +
      '#z3-rotate span{display:block;color:#57e389;font-size:13px;font-weight:600;margin-top:8px}' +
      '@media (orientation:portrait){#z3-rotate{display:flex}#z3-hud{padding:6px 8px;gap:6px;flex-wrap:wrap}#z3-bars{width:100%;min-width:0;max-width:236px;gap:4px}#z3-stats{margin-left:0;width:100%;justify-content:flex-start;gap:4px}.z3-chip{padding:4px 6px;font-size:11px}#z3-controls{padding:0 8px 8px}#z3-stick{width:108px;height:108px}#z3-knob{width:48px;height:48px;left:30px;top:30px}#z3-actions{transform:scale(.78);transform-origin:bottom right;margin-left:-42px;margin-bottom:-4px}}' +
      '@media (max-width:900px) and (max-height:560px) and (orientation:landscape){#z3-hud{padding:6px 8px;gap:6px}#z3-bars{width:190px;min-width:160px}.z3-bar-label{width:62px;font-size:11px}.z3-num{min-width:48px;font-size:12px}#z3-stats{gap:5px}.z3-chip{padding:4px 7px;font-size:12px}#z3-controls{padding:0 10px 8px}#z3-stick{width:112px;height:112px}#z3-knob{width:50px;height:50px;left:31px;top:31px}#z3-actions{transform:scale(.86);transform-origin:bottom right}}' +
      '</style>' +
      '<div id="z3-hud"><div id="z3-bars">' +
      '<div class="z3-bar-row"><div class="z3-bar-label">♥ LIFE</div><div class="z3-track"><div class="z3-fill z3-life-fill" id="z3-life-fill"></div></div><div class="z3-num" id="z3-life">100%</div></div>' +
      '<div class="z3-bar-row"><div class="z3-bar-label">☣ BIOMASS</div><div class="z3-track"><div class="z3-fill z3-bio-fill" id="z3-bio-fill" style="width:0%"></div></div><div class="z3-num" id="z3-bio">0 / 100</div></div>' +
      '</div><div id="z3-stats"><div class="z3-chip z3-threat">Threat <span id="z3-threat">Calm</span></div>' +
      '<div class="z3-chip">Humans <span id="z3-hum">150</span></div><div class="z3-chip">Infected <span id="z3-inf">0</span></div></div></div>' +
      '<div id="z3-controls"><div id="z3-stick"><div id="z3-knob"></div></div><div id="z3-actions">' +
      '<button class="z3-action z3-mut locked" id="z3-brute">BRUTE<span class="z3-cost">60</span></button>' +
      '<button class="z3-action z3-mut locked" id="z3-mutator">MUTATOR<span class="z3-cost">50</span></button>' +
      '<button class="z3-action z3-mut locked" id="z3-runner">RUNNER<span class="z3-cost">40</span></button>' +
      '<button class="z3-action z3-mut locked" id="z3-infector">INFECTOR<span class="z3-cost">20</span></button>' +
      '<button class="z3-action" id="z3-grenade">GRENADE<span class="z3-cost">5</span></button>' +
      '<button class="z3-action" id="z3-attack">ATTACK<span style="font-size:11px;display:block;margin-top:3px">INFECT</span></button></div></div>' +
      '<div id="z3-rotate">↻ ROTATE YOUR DEVICE TO LANDSCAPE<span>Patient Zero is designed for landscape gameplay.</span></div>' +
      '<div id="z3-end" style="display:none;position:absolute;inset:0;z-index:90;background:rgba(0,0,0,.82);align-items:center;justify-content:center;padding:20px;pointer-events:auto;text-align:center">' +
      '<div style="max-width:320px;background:rgba(12,18,16,.98);border:1px solid #ff5a4e;border-radius:12px;padding:18px;color:#fff">' +
      '<div id="z3-end-title" style="font-size:25px;font-weight:900;color:#ff6b61">YOU WERE ELIMINATED</div>' +
      '<div id="z3-end-msg" style="font-size:13px;margin:8px 0 14px">The military neutralized Patient Zero.</div>' +
      '<button id="z3-end-menu" style="pointer-events:auto;padding:10px 14px;border-radius:8px;border:1px solid rgba(140,255,170,.28);background:rgba(10,16,12,.86);color:#eef7f0;font-weight:700">RETURN TO MENU</button></div></div>';
    ctx.mount.appendChild(host);
    return host;
  }
  function refreshHud() {
    if (!S || !S.hud) return;
    var c = counts();
    function set(id, v) { var e = S.hud.querySelector(id); if (e) e.textContent = v; }
    var life = clamp(S.player.hp, 0, 100), bio = clamp(S.player.biomass, 0, LOCKED.biomassCap);
    set('#z3-life', Math.round(life) + '%');
    set('#z3-bio', bio + ' / 100');
    var lf = S.hud.querySelector('#z3-life-fill'), bf = S.hud.querySelector('#z3-bio-fill');
    if (lf) lf.style.width = life + '%';
    if (bf) bf.style.width = bio + '%';
    set('#z3-inf', c.infected); set('#z3-hum', c.humans);
    var level = threatLevel();
    set('#z3-threat', ['Calm', 'Low', 'Moderate', 'High', 'Critical'][level]);
    var chips = S.hud.querySelector('.z3-threat');
    if (chips) chips.setAttribute('data-lvl', String(level));
    [['infector', 20], ['runner', 40], ['mutator', 50], ['brute', 60]].forEach(function (p) {
      var e = S.hud.querySelector('#z3-' + p[0]);
      if (!e) return;
      var ready = bio >= p[1];
      e.classList.toggle('locked', !ready);
      e.classList.toggle('ready', ready);
      e.setAttribute('aria-disabled', ready ? 'false' : 'true');
    });
    var grenade = S.hud.querySelector('#z3-grenade');
    if (grenade) {
      grenade.classList.toggle('locked', bio < LEG.grenadeCost || S.player.grenadeCd > 0);
      var cost = grenade.querySelector('.z3-cost');
      if (cost) cost.textContent = S.player.grenadeCd > 0 ? 'COOLDOWN' : '5';
    }
  }
  function endRun(won) {
    if (!S || S.over) return;
    S.over = true; S.frozen = true;
    if (!won) { S.player.hp = 0; S.player.dead = true; }
    var end = S.hud.querySelector('#z3-end');
    S.hud.querySelector('#z3-end-title').textContent = won ? 'ZONE 3 COMPLETE' : 'YOU WERE ELIMINATED';
    S.hud.querySelector('#z3-end-msg').textContent = won ?
      'No humans remain in the military base.' : 'The military neutralized Patient Zero.';
    end.style.display = 'flex'; refreshHud();
  }
  function removeDetailed(r) {
    if (!r.detailed) return;
    S.ctx.scene.remove(r.detailed.root);
    if (r.detailed.mixer) r.detailed.mixer.stopAllAction();
    r.detailed = null;
  }
  function removeLegacyZombie(r) {
    if (!r.legacyMesh) return;
    S.ctx.scene.remove(r.legacyMesh);
    if (r.legacyMesh.userData.mutatorCtrl) r.legacyMesh.userData.mutatorCtrl.dispose();
    r.legacyMesh = null;
  }
  function infect(r, elite) {
    if (r.state !== 'human') return false;
    r.state = 'infected'; r.mutation = 'standard'; r.poseMode = 'walk';
    r.hp = LEG.hp.standard; r.maxhp = LEG.hp.standard;
    r.atkCd = 0; r.lungeCd = 0; r.lungeT = 0; r.walk = rng() * 6;
    r.grenadeCd = 1.5 + rng() * 1.2; r.chaseT = 0; r.mutateCd = 0;
    removeDetailed(r);
    S.player.biomass = Math.min(LOCKED.biomassCap,
      S.player.biomass + bioValue(r.role, elite !== false));
    S.infections++;
    if (counts().humans <= 0) endRun(true);
    return true;
  }
  function attack() {
    if (!S || S.over || S.player.attackCd > 0) return { ok: false, reason: 'cooldown' };
    var best = null, bd = LOCKED.infectRange + 0.63;
    S.records.forEach(function (r) {
      if (r.state !== 'human') return;
      var d = dist(r, S.player);
      if (d < bd) { bd = d; best = r; }
    });
    if (!best) return { ok: false, reason: 'no human in infect range' };
    S.player.attackCd = LEG.attackCd;
    var squad = best.squadId ? S.records.filter(function (r) {
      return r.squadId === best.squadId && r.state === 'human';
    }) : [best];
    // Sergeant squad is one tactical unit but four individual people:
    // infecting any member converts each living member exactly once.
    squad.forEach(function (r) { infect(r, true); });
    refreshHud();
    return { ok: true, role: best.role, converted: squad.length, counts: counts(),
      biomass: S.player.biomass };
  }
  function gasTick(cloud, elite) {
    var n = 0;
    S.records.slice().forEach(function (r) {
      if (r.state === 'human' && dist(r, cloud) <= LEG.grenadeRadius) {
        if (r.squadId) {
          S.records.filter(function (x) { return x.squadId === r.squadId && x.state === 'human'; })
            .forEach(function (x) { if (infect(x, elite)) n++; });
        } else if (infect(r, elite)) n++;
      }
    });
    return n;
  }
  function throwGrenade(x, z, tx, tz, elite) {
    var cloud = { x: tx, z: tz, t: 0, dur: 4.5, tick: 0, elite: elite };
    var disc = new THREE.Mesh(new THREE.CircleGeometry(LEG.grenadeRadius, 28),
      new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.28,
        depthWrite: false, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; disc.position.set(tx, 0.12, tz);
    disc.renderOrder = 3; S.ctx.scene.add(disc); cloud.mesh = disc;
    S.gasClouds.push(cloud); gasTick(cloud, elite);
  }
  function setZombieClass(r, kind) {
    removeLegacyZombie(r);
    r.mutation = kind; r.hp = LEG.hp[kind]; r.maxhp = LEG.hp[kind];
    r.atkCd = 0; r.grenadeCd = 1.5 + rng() * 1.2; r.chaseT = 0;
    r.mutateCd = 0; r.mutateAnimT = 0; r.smashCd = 0.4;
  }
  function mutate(kind) {
    if (!S || S.over) return { ok: false };
    if (kind === 'grenade') {
      if (S.player.grenadeCd > 0) return { ok: false, reason: 'cooldown' };
      if (S.player.biomass < LEG.grenadeCost) return { ok: false, reason: 'biomass' };
      S.player.biomass -= LEG.grenadeCost; S.player.grenadeCd = 4;
      throwGrenade(S.player.x, S.player.z,
        S.player.x + Math.sin(S.player.yaw) * LEG.grenadeThrow,
        S.player.z + Math.cos(S.player.yaw) * LEG.grenadeThrow, true);
      refreshHud(); return { ok: true, kind: kind, biomass: S.player.biomass };
    }
    var cost = LOCKED.costs[kind];
    if (S.player.biomass < cost) return { ok: false, reason: 'biomass', cost: cost };
    var best = null, bd = LOCKED.mutationRange;
    S.records.forEach(function (r) {
      if (r.state !== 'infected' || r.mutation !== 'standard') return;
      var d = dist(r, S.player);
      if (d <= bd) { bd = d; best = r; }
    });
    if (!best) return { ok: false, reason: 'no standard zombie in ring' };
    S.player.biomass -= cost; setZombieClass(best, kind); S.mutations++;
    refreshHud(); return { ok: true, kind: kind, biomass: S.player.biomass };
  }
  function nearestHuman(x, z) {
    var best = null, bd = 1e9;
    S.records.forEach(function (r) {
      if (r.state !== 'human') return;
      var d = Math.hypot(r.x - x, r.z - z);
      if (d < bd) { bd = d; best = r; }
    });
    return { h: best, d: bd };
  }
  function moveZombie(r, tx, tz, speed, dt) {
    var dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz);
    if (d < 0.01) { r.moving = false; return; }
    var sx = 0, sz = 0;
    S.records.forEach(function (o) {
      if (o === r || o.state !== 'infected') return;
      var ox = r.x - o.x, oz = r.z - o.z, od = Math.hypot(ox, oz);
      if (od > 0.01 && od < 1.1) { sx += ox / od * (1.1 - od); sz += oz / od * (1.1 - od); }
    });
    var ux = dx / d + sx * 0.85, uz = dz / d + sz * 0.85, ul = Math.hypot(ux, uz) || 1;
    moveEntity(r, ux / ul, uz / ul, speed, dt, 0.35);
    r.yaw = turnToward(r.yaw, Math.atan2(dx, dz), dt * 5);
    r.moving = true; r.walk = (r.walk || 0) + dt * 9;
  }
  function chooseMutatorClass(r) {
    var bd = { soldier: 1e9, mp: 1e9, unarmed: 1e9 };
    S.records.forEach(function (h) {
      if (h.state !== 'human') return;
      var d = dist(h, r), k = h.role === 'soldier' || h.role === 'sergeant' ? 'soldier' :
        h.role === 'mp' ? 'mp' : 'unarmed';
      if (d < bd[k]) bd[k] = d;
    });
    if (bd.soldier <= 260 * 0.045) return 'brute';
    if (bd.mp <= 240 * 0.045 && bd.mp <= bd.soldier) return 'runner';
    if (bd.unarmed <= 320 * 0.045 && bd.unarmed < bd.mp && bd.unarmed < bd.soldier) return 'infector';
    if (bd.soldier <= bd.mp && bd.soldier <= bd.unarmed) return 'brute';
    if (bd.mp <= bd.unarmed) return 'runner';
    return 'infector';
  }
  function stepZombie(r, dt) {
    var cls = r.mutation || 'standard';
    r.atkCd = Math.max(0, (r.atkCd || 0) - dt);
    if (cls === 'mutator') {
      r.mutateCd = Math.max(0, (r.mutateCd || 0) - dt);
      if (r.mutateAnimT > 0) {
        var mt = r.mutateTarget;
        if (!mt || mt.state !== 'infected' || mt.mutation !== 'standard') {
          r.mutateAnimT = 0; r.mutateTarget = null;
        } else {
          r.yaw = turnToward(r.yaw, Math.atan2(mt.x - r.x, mt.z - r.z), dt * 5);
          if (dist(mt, r) > 62 * 0.045) moveZombie(r, mt.x, mt.z, LEG.speed.mutator, dt);
          r.mutateAnimT -= dt;
          if (r.mutateAnimT <= 0) {
            setZombieClass(mt, chooseMutatorClass(r));
            r.mutateCd = 4; r.mutateTarget = null;
          }
          return;
        }
      }
      var std = null, sd = 1e9;
      S.records.forEach(function (o) {
        if (o === r || o.state !== 'infected' || o.mutation !== 'standard') return;
        var d = dist(o, r); if (d < sd) { sd = d; std = o; }
      });
      if (std) {
        if (sd <= 54 * 0.045 && r.mutateCd <= 0) {
          r.mutateTarget = std; r.mutateAnimT = 1.15; r.moving = false;
        } else if (sd > 54 * 0.045) moveZombie(r, std.x, std.z, LEG.speed.mutator, dt);
        else r.moving = false;
      } else if (dist(S.player, r) > 140 * 0.045) {
        moveZombie(r, S.player.x, S.player.z, LEG.speed.mutator, dt);
      } else r.moving = false;
      return;
    }
    if (cls === 'infector') {
      r.grenadeCd = (r.grenadeCd || 0) - dt;
      if (r.grenadeCd <= 0) {
        var nh = nearestHuman(r.x, r.z);
        if (nh.h && nh.d <= 380 * 0.045 && nh.d > LEG.grenadeRadius) {
          r.grenadeCd = 3; throwGrenade(r.x, r.z, nh.h.x, nh.h.z, false);
        } else r.grenadeCd = 0.35;
      }
    }
    if (cls === 'brute') {
      r.smashCd = (r.smashCd || 0) - dt;
      var veh = null, vd = 1e9;
      S.vehicles.forEach(function (v) {
        if (v.wrecked) return;
        var d = dist(v, r); if (d < vd) { vd = d; veh = v; }
      });
      var nh2 = nearestHuman(r.x, r.z);
      if (veh && vd <= 175 * 0.045 && vd < nh2.d * 1.25) {
        if (vd > 2.6) moveZombie(r, veh.x, veh.z, LEG.speed.bruteMid, dt);
        else if (r.smashCd <= 0) {
          r.smashCd = 0.8; veh.hp -= 130;
          if (veh.hp <= 0) { veh.wrecked = true; veh.state = 'wrecked'; veh.speed = 0; }
        }
        return;
      }
    }
    var tgt = nearestHuman(r.x, r.z);
    if (!tgt.h) {
      if (dist(S.player, r) > 120 * 0.045)
        moveZombie(r, S.player.x, S.player.z, LEG.speed[cls] * 0.8, dt);
      else r.moving = false;
      return;
    }
    var h = tgt.h, d = tgt.d, sp = LEG.speed[cls];
    if (cls === 'standard') {
      sp = LEG.speed.standard;
      r.lungeCd = Math.max(0, (r.lungeCd || 0) - dt);
      r.lungeT = Math.max(0, (r.lungeT || 0) - dt);
      if (d < 54 * 0.045 && d > 1.1 && r.lungeCd <= 0 && r.lungeT <= 0) {
        r.lungeT = 0.28; r.lungeCd = 2.2;
      }
      if (r.lungeT > 0) sp = LEG.speed.standardLunge;
    }
    if (cls === 'runner') {
      if (r.chaseTarget === h) r.chaseT = Math.min(12, (r.chaseT || 0) + dt);
      else { r.chaseTarget = h; r.chaseT = 0; }
      sp = LEG.speed.runner * (1 + Math.min(0.55, r.chaseT * 0.07));
      r.leapT = Math.max(0, (r.leapT || 0) - dt);
      if (d < 130 * 0.045 && r.leapT <= 0 && d > 1.2) r.leapT = 0.5;
      if (r.leapT > 0) sp = LEG.speed.runnerLeap;
    }
    if (cls === 'brute')
      sp = d > 210 * 0.045 ? LEG.speed.bruteFar : d > 90 * 0.045 ? LEG.speed.bruteMid : LEG.speed.brute;
    if (d > 1.15) { moveZombie(r, h.x, h.z, sp, dt); d = dist(h, r); }
    if (d <= 1.5) {
      r.yaw = turnToward(r.yaw, Math.atan2(h.x - r.x, h.z - r.z), dt * 5);
      if (h.role === 'unarmed') infect(h, cls !== 'standard');
      else if (r.atkCd <= 0) {
        if (cls === 'brute') {
          r.atkCd = 0.8; h.hp -= 34;
          if (h.hp <= 0) { h.state = 'dead'; removeDetailed(h); }
        } else {
          r.atkCd = cls === 'runner' ? 0.65 : 0.75;
          h.infHits = (h.infHits || 0) + (cls === 'runner' ? 2 : 1);
          if (h.infHits >= 4) infect(h, cls !== 'standard');
        }
      }
    }
  }
  function applySevereConversion() {
    if (S.severeConverted || threatLevel() < 4) return;
    S.severeConverted = true;
    var eligible = S.records.filter(function (r) {
      return r.state === 'human' && r.role === 'unarmed';
    });
    var n = Math.floor(eligible.length * LOCKED.severeConversion);
    // Deterministic spread; converted personnel use the exact soldier GLB.
    eligible.sort(function (a, b) { return a.id - b.id; });
    for (var i = 0; i < n; i++) {
      var r = eligible[Math.floor(i * eligible.length / Math.max(1, n))];
      if (!r || r.role !== 'unarmed') continue;
      removeDetailed(r); r.role = 'soldier'; r.hp = 85; r.maxhp = 85;
      r.poseMode = 'walk'; S.severeConvertedCount++;
    }
  }
  function stepHuman(r, dt) {
    if (r.state !== 'human') return;
    if (r.squadId) return; // squad handled as one grouped tactical unit
    if (r.role === 'unarmed' && counts().infected > 0) {
      var threat = null, td = 210 * 0.045;
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var d = dist(z, r); if (d < td) { td = d; threat = z; }
      });
      var pd = dist(S.player, r);
      var flee = threat || (pd < 150 * 0.045 ? S.player : null);
      if (flee) {
        var fx = r.x - flee.x, fz = r.z - flee.z, fl = Math.hypot(fx, fz) || 1;
        moveEntity(r, fx / fl, fz / fl, 62 * 0.045 * 2.35, dt, 0.35);
        r.yaw = turnToward(r.yaw, Math.atan2(fx, fz), dt * 5);
        r.moving = true; r.poseMode = 'walk'; return;
      }
    }
    if (r.poseMode === 'aim' || !r.route) { r.moving = false; return; }
    // Idle personnel periodically walk to another nearby position and back.
    if (r.home) {
      r.idleT = (r.idleT || 0) - dt;
      if (r.idleT <= 0) {
        r.idleTarget = r.idleTarget ? null : {
          x: clamp(r.home.x + (rng() - 0.5) * 8, -102, 102),
          z: clamp(r.home.z + (rng() - 0.5) * 8, -72, 72)
        };
        r.idleT = 3 + rng() * 5;
      }
      var target = r.idleTarget || r.home;
      var dx = target.x - r.x, dz = target.z - r.z, d = Math.hypot(dx, dz);
      if (d > 0.35) {
        moveEntity(r, dx / d, dz / d, 1.15, dt, 0.35);
        r.yaw = turnToward(r.yaw, Math.atan2(dx, dz), dt * 4);
        r.moving = true; r.poseMode = 'walk';
      } else { r.moving = false; r.poseMode = 'idle'; }
      return;
    }
    r.arcDist += r.speed * dt;
    var p = posAtArc(r.route.arc, r.arcDist);
    if (!blocked(p.x, p.z, 0.35)) { r.x = p.x; r.z = p.z; }
    r.yaw = turnToward(r.yaw, p.yaw, dt * 3);
    r.moving = true;
    r.poseMode = r.role === 'soldier' || r.role === 'sergeant' ? 'march' : 'walk';
  }
  function stepSquad(dt) {
    var squad = S.records.filter(function (r) { return r.squadId; });
    var leader = squad.find(function (r) { return r.squadRole === 'leader'; });
    if (!leader || leader.state !== 'human') return;
    var combat = squad.some(function (r) { return r.poseMode === 'aim'; });
    S.squadT += dt;
    var cycle = S.squadT % 24;
    var mode = combat ? 'aim' : cycle < 6 ? 'idle' : cycle < 16 ? 'march' : cycle < 20 ? 'idle' : 'march';
    if (mode === 'march') {
      var arc = S.squadArc;
      S.squadDist += 1.35 * dt;
      var p = posAtArc(arc, S.squadDist);
      S.squadX = p.x; S.squadZ = p.z; S.squadYaw = p.yaw;
    }
    var offsets = combat ?
      [[0, -1.4], [-1.2, 0.7], [0, 0.9], [1.2, 0.7]] : // leader stationary behind front group
      [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]]; // grouped 2x2
    squad.forEach(function (r, i) {
      if (r.state !== 'human') return;
      var o = offsets[i] || [0, 0];
      var sin = Math.sin(S.squadYaw), cos = Math.cos(S.squadYaw);
      r.x = S.squadX + o[0] * cos + o[1] * sin;
      r.z = S.squadZ - o[0] * sin + o[1] * cos;
      if (!combat) r.yaw = turnToward(r.yaw, S.squadYaw, dt * 4);
      r.moving = mode === 'march' && !combat;
      if (!combat) r.poseMode = mode;
      else if (r.squadRole === 'leader') r.poseMode = 'aim';
      else r.poseMode = 'aim';
    });
  }
  function damageTarget(target, dmg) {
    if (target === S.player) {
      S.player.hp = Math.max(0, S.player.hp - dmg);
      if (S.player.hp <= 0) endRun(false);
    } else {
      target.hp -= dmg;
      if (target.hp <= 0 && target.state === 'infected') {
        target.state = 'dead'; removeLegacyZombie(target); S.zombieDeaths++;
      }
    }
  }
  function stepCombat(dt) {
    var threat = threatLevel();
    if (counts().infected === 0 || S.over) {
      S.records.forEach(function (r) {
        if (r.state === 'human' && r.poseMode === 'aim')
          r.poseMode = r.route ? (r.role === 'soldier' || r.role === 'sergeant' ? 'march' : 'walk') : 'idle';
        r.acquireT = 0;
      });
      return;
    }
    var candidates = [];
    S.records.forEach(function (r) {
      if (r.state !== 'human' || r.role === 'unarmed') return;
      var range = (r.role === 'mp' ? 180 : 195) * 0.045;
      var target = S.player, td = dist(S.player, r);
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var d = dist(z, r); if (d < td) { td = d; target = z; }
      });
      if (td > range) {
        if (r.poseMode === 'aim') r.poseMode = r.route ? 'march' : 'idle';
        r.acquireT = 0; return;
      }
      candidates.push({ r: r, target: target, d: td, range: range });
    });
    candidates.sort(function (a, b) { return a.d - b.d; });
    var cap = Math.min(8, 3 + threat);
    candidates.forEach(function (c, idx) {
      var r = c.r;
      r.poseMode = 'aim'; r.moving = false;
      r.yaw = turnToward(r.yaw, Math.atan2(c.target.x - r.x, c.target.z - r.z), dt * 4);
      if (idx >= cap) { r.fireT = Math.max(r.fireT || 0, 0.35); return; }
      r.acquireT = (r.acquireT || 0) + dt;
      if (r.acquireT < 0.9) return;
      r.fireT = (r.fireT || 0) - dt;
      if (r.fireT > 0) return;
      if (!losClear(r.x, r.z, c.target.x, c.target.z)) { r.fireT = 0.4; return; }
      S.shotsFired++;
      var hitChance = 0.62 - 0.38 * (c.d / c.range);
      if (c.target !== S.player) hitChance *= 0.8;
      if (rng() < hitChance) { S.shotsHit++; damageTarget(c.target, LOCKED.damage[r.role]); }
      if (r.role === 'mp') r.fireT = 0.5;
      else {
        if (!r.burstLeft) r.burstLeft = LOCKED.burst[r.role];
        r.burstLeft--;
        r.fireT = r.burstLeft > 0 ? 0.095 : 1.35;
      }
    });
    S.vehicles.forEach(function (v) {
      if (v.type !== 'jeep' || v.wrecked || threat < 2) return;
      var target = S.player, d = dist(S.player, v);
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var zd = dist(z, v); if (zd < d) { d = zd; target = z; }
      });
      if (d > 235 * 0.045) { v.acquireT = 0; v.acquireTarget = null; return; }
      if (v.acquireTarget !== target) { v.acquireTarget = target; v.acquireT = 0; }
      v.acquireT = (v.acquireT || 0) + dt;
      if (v.acquireT < 1.1) return;
      v.fireT = (v.fireT || 0) - dt;
      if (v.fireT > 0) return;
      if (!losClear(v.x, v.z, target.x, target.z)) { v.fireT = 0.5; return; }
      if (!v.burstLeft) v.burstLeft = LOCKED.burst.jeep;
      S.shotsFired++;
      var hitChance = 0.55 - 0.3 * (d / (235 * 0.045));
      if (target !== S.player) hitChance *= 0.8;
      if (rng() < hitChance) { S.shotsHit++; damageTarget(target, LOCKED.damage.jeep); }
      v.burstLeft--; v.fireT = v.burstLeft > 0 ? 0.065 : 1.35;
    });
  }
  function vehicleRoute(v) {
    var start = v.home;
    var pts = [
      { x: start.x, z: start.z },
      { x: clamp(start.x, -43, 43), z: 44 },
      { x: -41.4, z: 45.6 }, { x: -44.6, z: 42.4 },
      { x: -44.6, z: -42.4 }, { x: -41.4, z: -45.6 },
      { x: 41.4, z: -45.6 }, { x: 44.6, z: -42.4 },
      { x: 44.6, z: 42.4 }, { x: 41.4, z: 45.6 },
      { x: clamp(start.x, -43, 43), z: 44 },
      { x: start.x, z: start.z }
    ];
    return pts;
  }
  function stepVehicles(dt) {
    S.vehicles.forEach(function (v) {
      if (v.wrecked || !v.activePatrol) return;
      v.stateT -= dt;
      if (v.state === 'parked') {
        v.speed = 0;
        if (v.stateT <= 0) { v.state = 'drive'; v.wpIdx = 1; }
        return;
      }
      var wp = v.route[v.wpIdx];
      if (!wp) { v.state = 'parked'; v.stateT = 5; v.x = v.home.x; v.z = v.home.z; v.yaw = v.home.yaw; return; }
      var dx = wp.x - v.x, dz = wp.z - v.z, d = Math.hypot(dx, dz);
      if (d < 1.2) {
        v.wpIdx++;
        if (v.wpIdx >= v.route.length) {
          v.state = 'parked'; v.stateT = 5; v.x = v.home.x; v.z = v.home.z; v.yaw = v.home.yaw;
        }
        return;
      }
      var desiredYaw = Math.atan2(dx, dz);
      var aheadX = Math.sin(desiredYaw), aheadZ = Math.cos(desiredYaw);
      var blockedAhead = false;
      S.vehicles.forEach(function (o) {
        if (o === v || o.wrecked) return;
        var ox = o.x - v.x, oz = o.z - v.z;
        var forward = ox * aheadX + oz * aheadZ;
        var lateral = Math.abs(ox * aheadZ - oz * aheadX);
        if (forward > 0 && forward < 6 && lateral < 2.2) blockedAhead = true;
      });
      S.records.forEach(function (r) {
        if (r.state === 'dead') return;
        var ox = r.x - v.x, oz = r.z - v.z;
        var forward = ox * aheadX + oz * aheadZ;
        var lateral = Math.abs(ox * aheadZ - oz * aheadX);
        if (forward > 0 && forward < 4.5 && lateral < 1.6) blockedAhead = true;
      });
      // Stop/yield at road intersections.
      var intersections = [[-43, -44], [0, -44], [43, -44], [-43, -4], [0, -4], [43, -4],
        [-43, 44], [0, 44], [43, 44]];
      var nearIntersection = intersections.some(function (p) {
        return Math.hypot(v.x - p[0], v.z - p[1]) < 5.2;
      });
      if (nearIntersection && !v.clearedIntersection) {
        v.stopT = (v.stopT || 0) + dt;
        if (v.stopT < 0.65 || blockedAhead) { v.speed = 0; return; }
        v.clearedIntersection = true;
      }
      if (!nearIntersection) { v.clearedIntersection = false; v.stopT = 0; }
      if (blockedAhead) { v.speed = 0; return; }
      v.yaw = turnToward(v.yaw, desiredYaw, dt * 1.5);
      v.speed = Math.min(6.5, (v.speed || 0) + dt * 4);
      v.x += Math.sin(v.yaw) * v.speed * dt;
      v.z += Math.cos(v.yaw) * v.speed * dt;
    });
  }
  function ensureDetailed(r) {
    if (r.detailed || r.state !== 'human') return;
    var template = S.templates[r.role];
    var root = window.PZGLB.clone(template);
    root.position.set(r.x, 0, r.z); root.rotation.y = r.yaw;
    var meshes=[]; root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; meshes.push(o); } });
    S.ctx.scene.add(root);
    var mixer = new THREE.AnimationMixer(root);
    var actions = {};
    template.animations.forEach(function (clip) {
      actions[clip.name] = mixer.clipAction(clip);
    });
    r.detailed = { root: root, mixer: mixer, actions: actions, current: null, meshes: meshes };
  }
  function syncPersonnel(dt) {
    var humans = S.records.filter(function (r) { return r.state === 'human'; })
      .sort(function (a, b) { return dist(a, S.player) - dist(b, S.player); });
    var detailedCount = 0;
    humans.forEach(function (r) {
      var d = dist(r, S.player);
      var want = S.player.overview ? false : d <= 36 && detailedCount < 10;
      if (want) {
        ensureDetailed(r); detailedCount++;
        r.detailed.root.visible = true;
        r.detailed.root.position.set(r.x, 0, r.z);
        r.detailed.root.rotation.y = r.yaw;
        r.detailed.meshes.forEach(function (m) { m.castShadow = false; });
        var clip = r.poseMode === 'aim' ? 'shooting' : r.poseMode;
        if (!r.detailed.actions[clip]) clip = r.moving ? 'walk' : 'idle';
        if (r.detailed.current !== clip) {
          if (r.detailed.current && r.detailed.actions[r.detailed.current])
            r.detailed.actions[r.detailed.current].fadeOut(0.12);
          if (r.detailed.actions[clip]) r.detailed.actions[clip].reset().fadeIn(0.12).play();
          r.detailed.current = clip;
        }
        r.detailed.mixer.update(dt);
      } else if (r.detailed) {
        if (d > 50 || S.player.overview) removeDetailed(r);
        else r.detailed.root.visible = false;
      }
    });
    S.detailedCount = detailedCount;
    // Far/overview tier only: simple instanced markers, exact detailed
    // GLB models are used at gameplay distance above.
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
      pos = new THREE.Vector3(), scale = new THREE.Vector3(1, 1, 1), n = 0;
    var headM = new THREE.Matrix4(), headScale = new THREE.Vector3(0.82, 0.82, 0.82), headN = 0;
    S.records.forEach(function (r) {
      if (r.state === 'dead') return;
      var d = dist(r, S.player);
      if (!S.player.overview && d <= 36) return;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.yaw);
      pos.set(r.x, 0.78, r.z); m4.compose(pos, q, scale);
      S.farPeople.setMatrixAt(n++, m4);
      pos.set(r.x, 1.53, r.z); headM.compose(pos, q, headScale);
      S.farHeads.setMatrixAt(headN++, headM);
    });
    S.farPeople.count = n; S.farPeople.instanceMatrix.needsUpdate = true;
    S.farHeads.count = headN; S.farHeads.instanceMatrix.needsUpdate = true;
  }
  function syncZombies(dt) {
    var infected = S.records.filter(function (r) { return r.state === 'infected'; })
      .sort(function (a, b) { return dist(a, S.player) - dist(b, S.player); });
    var active = 0;
    infected.forEach(function (r) {
      var d = dist(r, S.player);
      var want = !S.player.overview && d <= 26 && active < 8;
      if (want && !r.legacyMesh) {
        r.legacyMesh = window.PZLegacy.makeZombie(r.mutation || 'standard');
        r.legacyMesh.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
        var hb = window.PZLegacy.makeHpBar(r.mutation === 'brute' ? 2.4 : 1.2);
        hb.position.y = r.mutation === 'brute' ? 3.2 : 2.2;
        r.legacyMesh.add(hb); r.hpBar = hb;
        S.ctx.scene.add(r.legacyMesh);
      }
      if (!want && r.legacyMesh && (d > 30 || S.player.overview)) removeLegacyZombie(r);
      if (r.legacyMesh) {
        active++;
        r.legacyMesh.position.set(r.x, 0, r.z);
        r.legacyMesh.rotation.y = r.yaw;
        if (r.legacyMesh.userData.mutatorCtrl) {
          r.legacyMesh.userData.mutatorCtrl.update(
            r.mutateAnimT > 0 ? 'MUTATION_TWO_HAND' : 'IDLE', S.simT, dt, r.walk || 0, !!r.moving);
        } else window.PZLegacy.animatePerson(r.legacyMesh, r.walk || 0, r.moving ? 1 : 0.12);
        if (r.hpBar) window.PZLegacy.setHpBar(r.hpBar,
          Math.max(0, r.hp / (r.maxhp || 20)), 0x57e389);
      }
    });
    S.legacyZombies = active;
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion()
      .setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    var pos = new THREE.Vector3(), scale = new THREE.Vector3(1, 1, 1), n = 0;
    infected.forEach(function (r) {
      pos.set(r.x, 0.06, r.z); m4.compose(pos, q, scale);
      S.infRing.setMatrixAt(n++, m4);
    });
    S.infRing.count = n; S.infRing.instanceMatrix.needsUpdate = true;
    var bodyN = 0, headN = 0, headMatrix = new THREE.Matrix4();
    var headScale = new THREE.Vector3(0.9, 0.9, 0.9);
    infected.forEach(function (r) {
      var d = dist(r, S.player);
      if (r.legacyMesh) return;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.yaw);
      pos.set(r.x, 0.78, r.z); m4.compose(pos, q, scale);
      S.farZombieBodies.setMatrixAt(bodyN++, m4);
      pos.set(r.x, 1.55, r.z); headMatrix.compose(pos, q, headScale);
      S.farZombieHeads.setMatrixAt(headN++, headMatrix);
    });
    S.farZombieBodies.count = bodyN; S.farZombieBodies.instanceMatrix.needsUpdate = true;
    S.farZombieHeads.count = headN; S.farZombieHeads.instanceMatrix.needsUpdate = true;
  }
  function stepWorld(dt, skipInput) {
    if (!S || S.over) return;
    S.frame++; S.simT += dt;
    var p = S.player;
    if (!skipInput) {
      var ix = 0, iz = 0;
      if (S.keys.w || S.keys.arrowup) iz -= 1;
      if (S.keys.s || S.keys.arrowdown) iz += 1;
      if (S.keys.a || S.keys.arrowleft) ix -= 1;
      if (S.keys.d || S.keys.arrowright) ix += 1;
      if (S.joy.active) { ix += S.joy.x; iz += S.joy.y; }
      var len = Math.hypot(ix, iz);
      if (len > 0.12) {
        var fwdX = Math.sin(p.camYaw), fwdZ = Math.cos(p.camYaw);
        var dx = -fwdZ * (ix / len) - fwdX * (iz / len);
        var dz = fwdX * (ix / len) - fwdZ * (iz / len);
        var dl = Math.hypot(dx, dz) || 1;
        moveEntity(p, dx / dl, dz / dl, LEG.playerSpeed * Math.min(1, len), dt, 0.45);
        p.yaw = Math.atan2(dx, dz); p.moving = true; p.walk += dt * 10; p.overview = false;
      } else p.moving = false;
      if (S.keys[' ']) attack();
    }
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.grenadeCd = Math.max(0, p.grenadeCd - dt);
    p.healT += dt;
    if (p.hp > 0 && p.healT >= 2) { p.healT = 0; p.hp = Math.min(100, p.hp + 2); }
    for (var gi = S.gasClouds.length - 1; gi >= 0; gi--) {
      var gc = S.gasClouds[gi]; gc.t += dt; gc.tick -= dt;
      if (gc.tick <= 0) { gc.tick = 0.5; gasTick(gc, gc.elite); }
      if (gc.mesh) gc.mesh.material.opacity = 0.28 * Math.max(0, 1 - gc.t / gc.dur);
      if (gc.t >= gc.dur) {
        S.ctx.scene.remove(gc.mesh); gc.mesh.geometry.dispose(); gc.mesh.material.dispose();
        S.gasClouds.splice(gi, 1);
      }
    }
    applySevereConversion();
    S.records.forEach(function (r) {
      if (r.state === 'human') stepHuman(r, dt);
      else if (r.state === 'infected') stepZombie(r, dt);
    });
    stepSquad(dt);
    stepCombat(dt);
    stepVehicles(dt);
    S.vehicles.forEach(function (v) {
      var vd = dist(v, S.player);
      v.root.visible = S.player.overview || vd <= 45;
      v.root.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
      v.root.position.set(v.x, 0, v.z); v.root.rotation.y = v.yaw;
    });
    S.playerRoot.position.set(p.x, 0, p.z);
    S.playerRoot.rotation.y = p.yaw;
    window.PZLegacy.animatePerson(S.playerRoot, p.walk || 0, p.moving ? 1 : 0.12);
    S.playerRing.position.set(p.x, 0.08, p.z);
    syncPersonnel(dt);
    syncZombies(dt);
    if (S.sun) {
      S.sun.position.set(p.x + 45, 70, p.z + 30);
      S.sun.target.position.set(p.x, 0, p.z);
    }
  }
  function updateCamera(ctx) {
    if (!S) return;
    var camera = ctx.camera, p = S.player;
    if (p.overview) {
      camera.position.set(0, 205, 150); camera.lookAt(0, 0, 0); return;
    }
    var portrait = window.innerHeight > window.innerWidth;
    var distC = (portrait ? 18.5 : 14.5) * p.camZoom;
    var h = (portrait ? 14 : 11.5) * p.camZoom;
    camera.position.set(p.x - Math.sin(p.camYaw) * distC, h,
      p.z - Math.cos(p.camYaw) * distC);
    camera.lookAt(p.x + Math.sin(p.camYaw) * 1.2, 1,
      p.z + Math.cos(p.camYaw) * 1.2);
  }
  function setView(view) {
    if (!S) return;
    var p = S.player; S.view = view; p.overview = false; p.camZoom = 1;
    if (view === 'spawn' || view === 'gate') { p.x = 0; p.z = 56; p.yaw = Math.PI; p.camYaw = Math.PI; }
    else if (view === 'parade') { p.x = -21; p.z = 31; p.yaw = Math.PI; p.camYaw = Math.PI; }
    else if (view === 'hq') { p.x = 0; p.z = -2; p.yaw = Math.PI; p.camYaw = Math.PI; }
    else if (view === 'motorpool') { p.x = 62; p.z = 38; p.yaw = Math.PI; p.camYaw = Math.PI; }
    else if (view === 'helipad') { p.x = 78; p.z = -43; p.yaw = Math.PI; p.camYaw = Math.PI; }
    else if (view === 'overview') p.overview = true;
    S.ctx.camera.far = p.overview ? 600 : 340;
    if (S.ctx.scene.fog) { S.ctx.scene.fog.near = p.overview ? 320 : 95; S.ctx.scene.fog.far = p.overview ? 700 : 260; }
    S.ctx.camera.updateProjectionMatrix();
    stepWorld(0.016, true); updateCamera(S.ctx); refreshHud();
  }
  function disposeObject(root) {
    var geos = new Set(), mats = new Set(), texs = new Set();
    root.traverse(function (o) {
      if (o.geometry) geos.add(o.geometry);
      var ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      ms.forEach(function (m) {
        mats.add(m);
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach(function (k) {
          if (m[k]) texs.add(m[k]);
        });
      });
    });
    geos.forEach(function (g) { g.dispose(); });
    texs.forEach(function (t) { t.dispose(); });
    mats.forEach(function (m) { m.dispose(); });
  }
  function disposeState() {
    if (!S || S.disposed) return;
    S.disposed = true;
    S.listeners.forEach(function (l) { l.target.removeEventListener(l.type, l.fn, l.opts); });
    if (S.hud && S.hud.parentNode) S.hud.parentNode.removeChild(S.hud);
    S.records.forEach(function (r) { removeDetailed(r); removeLegacyZombie(r); });
    S.gasClouds.forEach(function (gc) {
      S.ctx.scene.remove(gc.mesh); gc.mesh.geometry.dispose(); gc.mesh.material.dispose();
    });
    [S.environment, S.playerRoot, S.playerRing, S.infRing, S.farPeople, S.farHeads, S.farZombieBodies, S.farZombieHeads].forEach(function (o) {
      if (!o) return; S.ctx.scene.remove(o); disposeObject(o);
    });
    S.vehicles.forEach(function (v) { S.ctx.scene.remove(v.root); });
    Object.keys(S.templates).forEach(function (k) { disposeObject(S.templates[k].scene); });
    S.lights.forEach(function (l) { S.ctx.scene.remove(l); });
    if (S.sun) {
      S.ctx.scene.remove(S.sun.target);
      if (S.sun.shadow.map) { S.sun.shadow.map.dispose(); S.sun.shadow.map = null; }
    }
  }
  window.MilitaryExportZone = {
    id: 'military-export',
    config: { presentation: 'zone3-exact-export-staging', stagingOnly: true, hidden: true },
    drivesRender: false, hidesShellUi: true,
    build: function (ctx) {
      var THREE = ctx.THREE, scene = ctx.scene, renderer = ctx.renderer, camera = ctx.camera;
      return loadScript('engine/glb-loader.js?v=20261226z3e', function () { return !!window.PZGLB; }, 'GLB loader')
        .then(function () {
          return loadScript('engine/legacy-zombies.js?v=20261226z3e',
            function () { return !!window.PZLegacy; }, 'legacy zombies');
        })
        .then(function () {
          return Promise.all([
            fetchJson('manifest.json'), fetchJson('layout.json'), fetchJson('spawns.json'),
            fetchJson('patrol_routes.json'), fetchJson('colliders.json'),
            fetchJson('vehicle_placements.json'), fetchJson('performance.json'),
            fetchJson('asset_inventory.json'), fetchJson('animation_inventory.json')
          ]);
        })
        .then(function (data) {
          var manifest = data[0], layout = data[1], spawns = data[2], patrols = data[3],
            colliders = data[4], vehicleData = data[5];
          if (manifest.packageId !== 'patient_zero_zone_3' || spawns.total !== 150)
            throw new Error('Zone3 export manifest/population mismatch');
          var loads = [
            window.PZGLB.load(BASE + 'models/zone3_environment.glb'),
            window.PZGLB.load(BASE + 'models/vehicle_military_jeep.glb'),
            window.PZGLB.load(BASE + 'models/vehicle_mp_suv.glb')
          ];
          Object.keys(ROLE_FILE).forEach(function (role) {
            loads.push(window.PZGLB.load(BASE + 'models/' + ROLE_FILE[role]));
          });
          return Promise.all(loads).then(function (models) {
            renderer.setPixelRatio(1);
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.0;
            if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            scene.background = new THREE.Color(0x9ed7f7);
            scene.fog = new THREE.Fog(0x9ed7f7, 95, 260);
            camera.fov = 55; camera.near = 0.4; camera.far = 340; camera.updateProjectionMatrix();

            var hemi = new THREE.HemisphereLight(0xeef7ff, 0x8fa088, 1.9);
            var sun = new THREE.DirectionalLight(0xfff8e6, 2.4);
            sun.castShadow = true;
            sun.shadow.mapSize.set(512, 512);
            sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
            sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
            sun.shadow.camera.near = 1; sun.shadow.camera.far = 180;
            var fill = new THREE.DirectionalLight(0xf0f4e8, 1.15);
            fill.position.set(0, 18, 35);
            [hemi, sun, fill].forEach(function (l) { scene.add(l); });
            scene.add(sun.target);

            var environment = models[0].scene;
            environment.traverse(function (o) {
              if (o.isMesh) { o.receiveShadow = true;
                o.castShadow = false; }
            });
            scene.add(environment);
            // [ORIN] Retain the texture returned by the environment harmonizer in this build scope.
            var groundDetailTexture = harmonizeEnvironment(environment);

            var templates = {};
            Object.keys(ROLE_FILE).forEach(function (role, i) { templates[role] = models[3 + i]; });
            var routes = {};
            patrols.routes.forEach(function (route) {
              var points = route.waypoints.map(function (p) { return { x: p[0], z: p[2] }; });
              routes[route.id] = { id: route.id, role: EXPORT_ROLE[route.role],
                speed: route.speedMps, points: points, arc: routeArc(points) };
            });
            var records = spawns.spawns.map(function (spawn, i) {
              var role = EXPORT_ROLE[spawn.role];
              var route = spawn.patrolRouteId ? routes[spawn.patrolRouteId] : null;
              return { id: i, spawnId: spawn.id, role: role, districtId: spawn.districtId,
                x: spawn.position[0], z: spawn.position[2], yaw: spawn.rotationY || 0,
                home: route ? null : { x: spawn.position[0], z: spawn.position[2] },
                route: route, arcDist: route ? nearestArcDist(route.arc, spawn.position[0], spawn.position[2]) : 0,
                speed: route ? route.speed : 1.2, state: 'human',
                hp: role === 'unarmed' ? 20 : role === 'mp' ? 45 : 85,
                maxhp: role === 'unarmed' ? 20 : role === 'mp' ? 45 : 85,
                poseMode: spawn.defaultAnim || 'idle', moving: false,
                squadId: spawn.squadId || null, squadRole: spawn.squadRole || null,
                fireT: rng() * 0.5, burstLeft: 0, acquireT: 0, idleT: rng() * 5 };
            });
            var roleCounts = { unarmed: 0, mp: 0, soldier: 0, sergeant: 0 };
            records.forEach(function (r) { roleCounts[r.role]++; });
            if (records.length !== 150 || roleCounts.unarmed !== 90 || roleCounts.mp !== 25 ||
                roleCounts.soldier !== 25 || roleCounts.sergeant !== 10)
              throw new Error('Zone3 population mismatch ' + JSON.stringify(roleCounts));

            var vehicleTemplates = { jeep: models[1], mp_suv: models[2] };
            var activeIds = ['veh_mpsuv_gate', 'veh_jeep_hq_1', 'veh_mpsuv_med',
              'veh_jeep_fuel', 'veh_mp_jeep_row1_1', 'veh_mp_suv_pool_1'];
            var vehicles = vehicleData.vehicles.filter(function (v) {
              return v.type !== 'static_helicopter'; // exact heli already in environment GLB
            }).map(function (v) {
              var root = window.PZGLB.clone(vehicleTemplates[v.type]);
              root.position.set(v.position[0], 0, v.position[2]);
              root.rotation.y = v.rotationY || 0;
              root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
              scene.add(root);
              var vehicle = { id: v.id, type: v.type, districtId: v.districtId,
                x: v.position[0], z: v.position[2], yaw: v.rotationY || 0,
                home: { x: v.position[0], z: v.position[2], yaw: v.rotationY || 0 },
                root: root, hp: v.type === 'jeep' ? 390 : 320, wrecked: false,
                activePatrol: activeIds.indexOf(v.id) >= 0,
                state: 'parked', stateT: 2 + rng() * 6, wpIdx: 1, speed: 0,
                fireT: 0, burstLeft: 0, acquireT: 0 };
              vehicle.route = vehicleRoute(vehicle);
              return vehicle;
            });

            window.PZLegacy.init(renderer);
            var playerRoot = window.PZLegacy.makePlayer();
            playerRoot.traverse(function (o) {
              if (!o.isMesh) return;
              var materials = Array.isArray(o.material) ? o.material : [o.material];
              materials.forEach(function (m) {
                if (m && m.emissive && m.emissiveIntensity !== undefined) {
                  m.emissive.setHex(0x18251a);
                  m.emissiveIntensity = Math.max(m.emissiveIntensity || 0, 0.18);
                }
              });
            });
            var you = window.PZLegacy.makeLabel('YOU', '#7dff9e');
            you.position.y = 2.6; you.material.depthTest = false; you.renderOrder = 999;
            playerRoot.add(you);
            playerRoot.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
            scene.add(playerRoot);
            var playerRing = new THREE.Mesh(
              new THREE.RingGeometry(LOCKED.infectRange * 0.92, LOCKED.infectRange, 40),
              new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.55,
                side: THREE.DoubleSide, depthWrite: false }));
            playerRing.rotation.x = -Math.PI / 2; playerRing.renderOrder = 4;
            scene.add(playerRing);
            var infRing = new THREE.InstancedMesh(
              new THREE.RingGeometry(0.42, 0.58, 32),
              new THREE.MeshBasicMaterial({ color: 0x7cfc00, side: THREE.DoubleSide,
                transparent: true, opacity: 0.85 }), 160);
            infRing.count = 0; infRing.frustumCulled = false;
            infRing.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            scene.add(infRing);
            var farPeople = new THREE.InstancedMesh(
              new THREE.CapsuleGeometry(0.22, 0.82, 3, 7),
              new THREE.MeshStandardMaterial({ color: 0x6b705c, roughness: 0.9 }), 160);
            farPeople.count = 0; farPeople.frustumCulled = false;
            farPeople.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            scene.add(farPeople);
            var farHeads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 7, 5),
              new THREE.MeshStandardMaterial({ color: 0xb99a7b, roughness: 0.92 }), 160);
            farHeads.count = 0; farHeads.frustumCulled = false;
            farHeads.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(farHeads);
            var farZombieBodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.23, 0.82, 3, 7),
              new THREE.MeshStandardMaterial({ color: 0x53604c, roughness: 0.96 }), 160);
            farZombieBodies.count = 0; farZombieBodies.frustumCulled = false;
            farZombieBodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(farZombieBodies);
            var farZombieHeads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 7, 5),
              new THREE.MeshStandardMaterial({ color: 0x7d8870, roughness: 0.95 }), 160);
            farZombieHeads.count = 0; farZombieHeads.frustumCulled = false;
            farZombieHeads.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(farZombieHeads);

            var hud = makeHud(ctx);
            S = { ctx: ctx, manifest: manifest, layout: layout, districts: layout.districts,
              environment: environment, templates: templates, records: records,
              vehicles: vehicles, colliders: colliders.colliders.map(function (c) {
                return { id: c.id, kind: c.kind, cx: c.center[0], cz: c.center[2],
                  hx: c.size[0] / 2, hz: c.size[2] / 2, height: c.size[1] };
              }),
              playerRoot: playerRoot, playerRing: playerRing, infRing: infRing,
              farPeople: farPeople, farHeads: farHeads, farZombieBodies: farZombieBodies, farZombieHeads: farZombieHeads, hud: hud, groundDetailTexture: groundDetailTexture, lights: [hemi, sun, fill], sun: sun,
              listeners: [], gasClouds: [], frame: 0, simT: 0, fps: 0, fpsT: 0, fpsFrames: 0,
              frozen: false, over: false, disposed: false, view: 'spawn',
              shotsFired: 0, shotsHit: 0, zombieDeaths: 0, infections: 0, mutations: 0,
              severeConverted: false, severeConvertedCount: 0,
              squadT: 0, squadDist: 0, squadX: -21, squadZ: 17.5, squadYaw: 0,
              squadArc: routeArc([{ x: -21, z: 8 }, { x: -13, z: 8 },
                { x: -13, z: 31 }, { x: -29, z: 31 }, { x: -29, z: 8 }]),
              detailedCount: 0, legacyZombies: 0,
              player: { x: 0, z: 56, yaw: Math.PI, camYaw: Math.PI, camZoom: 1,
                overview: false, hp: 100, biomass: 0, healT: 0, attackCd: 0,
                grenadeCd: 0, walk: 0, moving: false, dead: false },
              keys: {}, joy: { x: 0, y: 0, active: false } };
            S.squadDist = nearestArcDist(S.squadArc, S.squadX, S.squadZ);

            function listen(target, type, fn, opts) {
              target.addEventListener(type, fn, opts);
              S.listeners.push({ target: target, type: type, fn: fn, opts: opts });
            }
            listen(window, 'keydown', function (e) { S.keys[e.key.toLowerCase()] = true; });
            listen(window, 'keyup', function (e) { S.keys[e.key.toLowerCase()] = false; });
            var dragging = false, lx = 0, ly = 0;
            listen(renderer.domElement, 'pointerdown', function (e) {
              dragging = true; lx = e.clientX; ly = e.clientY;
            });
            listen(window, 'pointermove', function (e) {
              if (!dragging || !S) return;
              S.player.camYaw -= (e.clientX - lx) * 0.005;
              S.player.camZoom = clamp(S.player.camZoom + (e.clientY - ly) * 0.003, 0.6, 1.7);
              lx = e.clientX; ly = e.clientY;
            });
            listen(window, 'pointerup', function () { dragging = false; });
            listen(window, 'wheel', function (e) {
              if (S) S.player.camZoom = clamp(S.player.camZoom + e.deltaY * 0.0012, 0.6, 1.7);
            }, { passive: true });
            var stick = hud.querySelector('#z3-stick'), knob = hud.querySelector('#z3-knob');
            function stickMove(e) {
              var r = stick.getBoundingClientRect();
              var dx = e.clientX - (r.left + r.width / 2);
              var dy = e.clientY - (r.top + r.height / 2);
              var len = Math.hypot(dx, dy), max = stick.clientWidth / 2 - 20;
              if (len > max) { dx = dx / len * max; dy = dy / len * max; }
              knob.style.left = ((stick.clientWidth - knob.clientWidth) / 2 + dx) + 'px';
              knob.style.top = ((stick.clientHeight - knob.clientHeight) / 2 + dy) + 'px';
              S.joy.x = dx / max; S.joy.y = dy / max; S.joy.active = true;
            }
            listen(stick, 'pointerdown', function (e) { stick.setPointerCapture(e.pointerId); stickMove(e); });
            listen(stick, 'pointermove', function (e) { if (S.joy.active) stickMove(e); });
            function stickEnd() {
              S.joy.x = 0; S.joy.y = 0; S.joy.active = false;
              knob.style.left = ((stick.clientWidth - knob.clientWidth) / 2) + 'px';
              knob.style.top = ((stick.clientHeight - knob.clientHeight) / 2) + 'px';
            }
            listen(stick, 'pointerup', stickEnd);
            listen(stick, 'pointercancel', stickEnd);
            function showMenu() {
              if (window.PatientZeroCampaign) window.PatientZeroCampaign.show();
            }
            listen(hud.querySelector('#z3-end-menu'), 'click', showMenu);
            listen(hud.querySelector('#z3-attack'), 'click', function () { attack(); });
            ['infector', 'runner', 'mutator', 'brute', 'grenade'].forEach(function (kind) {
              listen(hud.querySelector('#z3-' + kind), 'click', function () { mutate(kind); });
            });
            ctx.registerResource(function () { disposeState(); }, 'zone3 exact export');
            setView('spawn'); refreshHud();
          });
        });
    },
    update: function (dt, ctx) {
      if (!S || S.disposed) return;
      if (!S.frozen) stepWorld(Math.min(dt, 0.05), false);
      updateCamera(ctx);
      S.fpsFrames++; S.fpsT += dt;
      if (S.fpsT >= 0.5) {
        S.fps = Math.round(S.fpsFrames / S.fpsT);
        S.fpsFrames = 0; S.fpsT = 0; refreshHud();
      }
    },
    cleanup: function () { disposeState(); S = null; },
    diagnostics: function () {
      if (!S) return { zone: 'military-export', demo: true, active: false, totalHumans: 150 };
      var c = counts();
      return { zone: 'military-export', demo: true, active: true, over: S.over,
        dead: !!S.player.dead, totalHumans: c.humans, infected: c.infected,
        threat: threatLevel(), playerHp: S.player.hp, biomass: S.player.biomass,
        fps: S.fps, detailed: S.detailedCount, legacyZombies: S.legacyZombies };
    },
    testHooks: function () {
      return {
        state: function () {
          if (!S) return null;
          var c = counts();
          return { zone: 'military-export', counts: c, threat: threatLevel(),
            severeConverted: S.severeConverted, severeConvertedCount: S.severeConvertedCount,
            locked: LOCKED, colliders: S.colliders.length,
            player: { x: +S.player.x.toFixed(2), z: +S.player.z.toFixed(2),
              hp: S.player.hp, dead: !!S.player.dead, biomass: S.player.biomass },
            squad: S.records.filter(function (r) { return r.squadId; }).map(function (r) {
              return { role: r.role, squadRole: r.squadRole, state: r.state,
                x: +r.x.toFixed(2), z: +r.z.toFixed(2), poseMode: r.poseMode };
            }),
            vehicles: S.vehicles.map(function (v) {
              return { id: v.id, type: v.type, x: +v.x.toFixed(1), z: +v.z.toFixed(1),
                state: v.state, activePatrol: v.activePatrol, wrecked: v.wrecked };
            }),
            detailed: S.detailedCount, legacyZombies: S.legacyZombies,
            shotsFired: S.shotsFired, shotsHit: S.shotsHit,
            infections: S.infections, mutations: S.mutations,
            hudText: S.hud.textContent.replace(/\s+/g, ' ').trim() };
        },
        renderInfo: function () {
          if (!S) return null;
          var r = S.ctx.renderer;
          r.info.reset(); r.render(S.ctx.scene, S.ctx.camera);
          return { calls: r.info.render.calls, triangles: r.info.render.triangles,
            geometries: r.info.memory.geometries, textures: r.info.memory.textures,
            pixelRatio: r.getPixelRatio(), view: S.view, detailed: S.detailedCount };
        },
        setView: function (v) { setView(v); return v; },
        freeze: function (on) { if (S) S.frozen = on !== false; return S ? S.frozen : null; },
        teleportPlayer: function (x, z) {
          S.player.x = x; S.player.z = z; S.player.overview = false;
          stepWorld(0.016, true); updateCamera(S.ctx); refreshHud();
          return { x: x, z: z };
        },
        stepSim: function (seconds, dt) {
          dt = dt || 1 / 30;
          var before = S.records.map(function (r) { return { x: r.x, z: r.z }; });
          for (var i = 0; i < Math.round(seconds / dt); i++) stepWorld(dt, true);
          var moved = 0, maxDisp = 0;
          S.records.forEach(function (r, j) {
            var d = Math.hypot(r.x - before[j].x, r.z - before[j].z);
            if (d > 0.5) moved++; if (d > maxDisp) maxDisp = d;
          });
          updateCamera(S.ctx); refreshHud();
          return { seconds: seconds, movedRecords: moved,
            maxDisplacement: +maxDisp.toFixed(2), counts: counts() };
        },
        attack: attack,
        mutate: mutate,
        giveBiomass: function (n) {
          S.player.biomass = clamp(S.player.biomass + n, 0, LOCKED.biomassCap);
          refreshHud(); return S.player.biomass;
        },
        damagePlayer: function (amount) {
          S.player.hp = Math.max(0, S.player.hp - Math.max(0, Number(amount) || 0));
          if (S.player.hp <= 0) endRun(false);
          refreshHud();
          return { hp: S.player.hp, dead: !!S.player.dead, frozen: S.frozen };
        },
        setSeed: function (n) { rngState = n >>> 0; return rngState; },
        zombieList: function () {
          return S.records.filter(function (r) { return r.state === 'infected'; })
            .map(function (r) { return { cls: r.mutation, role: r.role,
              x: +r.x.toFixed(2), z: +r.z.toFixed(2), hp: r.hp, legacy: !!r.legacyMesh }; });
        },
        combatSim: function (seconds, dt) {
          dt = dt || 1 / 30;
          var hpMin = S.player.hp;
          for (var i = 0; i < Math.round(seconds / dt) && !S.over; i++) {
            var best = null, bd = 1e9;
            S.records.forEach(function (r) {
              if (r.state !== 'human') return;
              var d = dist(r, S.player); if (d < bd) { bd = d; best = r; }
            });
            if (best) {
              if (bd <= LOCKED.infectRange + 0.5) attack();
              else if (S.player.hp >= 35 || bd < 8) {
                moveEntity(S.player, (best.x - S.player.x) / bd,
                  (best.z - S.player.z) / bd, LEG.playerSpeed, dt, 0.45);
                S.player.yaw = Math.atan2(best.x - S.player.x, best.z - S.player.z);
                S.player.camYaw = S.player.yaw; S.player.moving = true;
                S.player.walk += dt * 10;
              }
            }
            stepWorld(dt, true);
            hpMin = Math.min(hpMin, S.player.hp);
          }
          updateCamera(S.ctx); refreshHud();
          return { seconds: seconds, counts: counts(), threat: threatLevel(),
            playerHp: Math.round(S.player.hp), hpMin: Math.round(hpMin),
            biomass: S.player.biomass, shotsFired: S.shotsFired, shotsHit: S.shotsHit,
            infections: S.infections, mutations: S.mutations };
        }
      };
    }
  };
})();
