# [JOHNNY FIVE] Reproducible City extraction.
# Reads the preserved City backup index.html and regenerates zones/city.js:
# verbatim CSS + body markup + runtime script, wrapped in an engine adapter.
# The backup itself is never modified. Usage:
#   python3 tools/extract-city.py [path-to-backups/zone1-city/index.html]
import hashlib
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (
    pathlib.Path.home()
    / "workspace/goals/zombie-infection-game/hidden_files/backup-20261210/repo/backups/zone1-city/index.html"
)
html = src.read_text(encoding="utf-8")
sha = hashlib.sha256(src.read_bytes()).hexdigest()

css = re.search(r"<style>\n(.*?)\n</style>", html, re.S).group(1)
body = re.search(r"<body>\n(.*?)\n<script src=", html, re.S).group(1)

# D5 guide-copy correction: no beacon is rendered; the player is identified
# by the YOU label. Use the live mutation names BRUTE and RUNNER.
def _body_rep(old, new):
    global body
    assert body.count(old) == 1, "guide-copy anchor count: " + old
    body = body.replace(old, new, 1)

_body_rep("Runner — 40 · THE STRIDER · 30 health", "Runner — 40 · 30 health")
_body_rep("Brutal — 60 · 60 health", "Brute — 60 · 60 health")
_body_rep("Brutals made:", "Brutes made:")
_body_rep("a green beacon shows above your character", "the YOU label appears above your character")
runtime = html.split("<script>\n", 1)[1].rsplit("\n</script>", 1)[0]

# Shadow-DOM scoping: only the two global selectors are retargeted to :host.
# Every other City rule is verbatim and applies inside the shadow root only.
css = css.replace("  :root{", "  :host{", 1)
css = css.replace(
    "  html,body{margin:0;height:100%;overflow:hidden;",
    "  :host{display:block;position:fixed;inset:0;margin:0;height:100%;overflow:hidden;",
    1,
)
assert ":host{" in css and "html,body{" not in css

for marker in [
    "var COSTS = { infector: 20, runner: 40, brutal: 60, mutator: 50 };",
    "var BIO_MAX = 100;",
    "var INFECT_RANGE = 72;",
    "var POP_TOTAL = 150, POP_ON_FOOT = 135, POP_CIVILIANS = 122, POP_POLICE = 13, POP_DRIVERS = 15;",
    "var lvl = n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;",
    "h.shotCd = 0.50;",
    "spawnShot(h.x, h.y, h.dir, 3, 'human', false, 'police');",
    "var bDmg = h.kind === 'mil' ? 5 : 4;",
    "jeep:    { hp: 390, r: 30, speed: 106, range: 235, dmg: 6,",
    "initThree();",
    "newGame(true); // live attract/demo mode behind the start card",
    "requestAnimationFrame(frame);",
]:
    assert marker in runtime, marker

# [JOHNNY FIVE] Exact character transplant (Aaron, 2026-12-16): Aaron
# chose the exact Studio Zone 2 character over the recreation.
# tools/zone2-character-exact.js is verbatim from the Studio Zone 2
# export snapshot Dec 13, 2026 8:14:55 PM (Zone 2 v1.7, index.html
# sha256 6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a),
# lines 4862-5108. Function hashes asserted below so a hand-edit or a
# stale recreation fails regeneration. Dependencies
# buildArticulatedRig/V3/_bakePart/_mergeParts are byte-identical in
# City and Zone 2 (hash-verified 2026-12-16). Diffs vs City backup:
# classic comment+makePatientZeroMesh -> exact Zone 2 block, City
# beacon pillar/tip removed (exact Zone 2 buildPlayerVisual has only
# the YOU label and is byte-identical after removal), Zone 2 vein-pulse
# lines added to syncAllMeshes, and the player-mesh comment.
_character = (root / "tools" / "zone2-character-exact.js").read_text(encoding="utf-8").rstrip()
def _fn_hash(text, name):
    i = text.index("function " + name + "(")
    b = text.index("{", i); depth = 0
    for j in range(b, len(text)):
        if text[j] == "{": depth += 1
        elif text[j] == "}":
            depth -= 1
            if depth == 0:
                return hashlib.sha256(text[i:j + 1].encode()).hexdigest()
    raise AssertionError(name + " brace match failed")
assert _fn_hash(_character, "makeNeutralCharcoalSuitMat") == \
    "328762be73e83061983165d5a35699d469f554ccca5e0231a8d4be28dc8b6392"
assert _fn_hash(_character, "getPatientZeroAssets") == \
    "17b16f195546be6ef0f1fe9ccd94fff543cc153d4854710e1bd814e2d0c9c2cd"
assert _fn_hash(_character, "makePatientZeroMesh") == \
    "4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323"
assert "residential-zone2-look" not in _character, "recreation must be gone"
_cstart = runtime.index("/* ============================================================\n   PATIENT ZERO — Classic hooded")
_fstart = runtime.index("function makePatientZeroMesh(){", _cstart)
_brace = runtime.index("{", _fstart)
_depth = 0
_fend = None
for _i in range(_brace, len(runtime)):
    if runtime[_i] == "{":
        _depth += 1
    elif runtime[_i] == "}":
        _depth -= 1
        if _depth == 0:
            _fend = _i + 1
            break
assert _fend, "makePatientZeroMesh brace match failed"
_classic = runtime[_cstart:_fend]
assert "hoodieMat" in _classic and "sacMat" in _classic
runtime = runtime[:_cstart] + _character + runtime[_fend:]
assert "Classic hooded" not in runtime and "hoodieMat" not in runtime
assert "PATIENT ZERO — Approved Turnaround Model" in runtime
assert _fn_hash(runtime, "makePatientZeroMesh") == \
    "4adbba9dfee6a5b464dd4013d39063f7307764ecbbea16eb527670f430c5b323"
# Remove City-only beacon pillar/tip (exact Zone 2 buildPlayerVisual has
# only the YOU label); occlusion code guards S.player.beacon/beaconMat.
_bstart = runtime.index("  /* Beacon pillar:")
_bend = runtime.index("  var lbl = makeLabelSprite('YOU'", _bstart)
runtime = runtime[:_bstart] + runtime[_bend:]
assert "beaconTip" not in runtime.split("function newGame")[0].split("function buildPlayerVisual")[1]
assert _fn_hash(runtime, "buildPlayerVisual") == \
    "b1288ae2492ab4fc95c57dbce376fddef5d908f9205056e8a851efcc2b6b090a", \
    "buildPlayerVisual must match exact Zone 2"
runtime = runtime.replace(
    "// player mesh: Classic Patient Zero (hooded infected human)",
    "// player mesh: exact Zone 2 (Residential) Patient Zero character",
    1,
)
# Exact Zone 2 vein pulse (export syncAllMeshes lines): City classic
# pulsed sacs only; the exact character pulses vein emissive instead.
_pulse_anchor = "    var pud = p.mesh.userData;\n    if (pud.sacs)"
assert _pulse_anchor in runtime
runtime = runtime.replace(
    _pulse_anchor,
    "    var pud = p.mesh.userData;\n"
    "    var pVeinPulse = 0.5 + 0.5 * Math.sin(t * 3.4);\n"
    "    if (pud.veinMat) pud.veinMat.emissiveIntensity = 1.15 + pVeinPulse * 1.05;\n"
    "    if (pud.backNeckVeinMat) pud.backNeckVeinMat.emissiveIntensity = 1.85 + pVeinPulse * 1.30;\n"
    "    if (pud.sacs)",
    1,
)

# [JOHNNY FIVE] Zone 2 uniform features port (Aaron approved 2026-12-16
# 22:48 CST). Audit: docs/ZONE2_TO_CITY_FEATURE_AUDIT_2026-12-16.md items
# A1-A10. Source: Studio Zone 2 v1.7 export (see
# tools/zone2-uniform-features.js provenance). Functionality is uniform
# engine behavior; it lands in the City adapter first (shared-module
# extraction later), Residential inherits the same behavior on integration.
# NO mutation toast / transient popups (Aaron's no-popups rule).
def _rep(old, new, count=1):
    global runtime
    assert runtime.count(old) >= count, "port anchor missing: " + old[:90]
    runtime = runtime.replace(old, new, count)

# A1 CSS + markup: red damage-direction indicator + denied shake.
css += """
  #dmgDirWrap{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden;opacity:0;}
  #dmgDirArrow{position:absolute;left:50%;top:50%;width:150px;height:68px;margin-left:-75px;margin-top:-34px;
    border-radius:50%;background:radial-gradient(ellipse at 50% 15%, rgba(255,58,46,.88) 0%, rgba(255,48,36,.42) 48%, rgba(255,40,30,0) 74%);
    box-shadow:0 -10px 26px rgba(255,54,42,.55);transform-origin:50% 50%;}
  .mut.denied{animation:denyShake .32s ease;border-color:#ff5a4e !important;box-shadow:0 0 12px rgba(255,90,78,.65) !important;}
  @keyframes denyShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-3px)}}
"""
assert '<div id="demoFade" aria-hidden="true"></div>' in body
body = body.replace(
    '<div id="demoFade" aria-hidden="true"></div>',
    '<div id="demoFade" aria-hidden="true"></div>\n'
    '  <div id="dmgDirWrap" aria-hidden="true"><div id="dmgDirArrow"></div></div>',
    1,
)

# Feature functions (verbatim/adapted, provenance in the tool file),
# inserted after dist/dist2; declarations hoist, vars initialize in order.
_features = (root / "tools" / "zone2-uniform-features.js").read_text(encoding="utf-8").rstrip()
_rep(
    "function dist2(a, b){ var dx = a.x-b.x, dy = a.y-b.y; return dx*dx+dy*dy; }",
    "function dist2(a, b){ var dx = a.x-b.x, dy = a.y-b.y; return dx*dx+dy*dy; }\n\n" + _features,
)

# A5+A10: EDGE_BOUND, clamp + tangential sliding (verbatim Zone 2).
def _fn_span(text, name):
    i = text.index("function " + name + "(")
    b = text.index("{", i); depth = 0
    for j in range(b, len(text)):
        if text[j] == "{": depth += 1
        elif text[j] == "}":
            depth -= 1
            if depth == 0: return i, j + 1
    raise AssertionError(name)

_z2 = (pathlib.Path.home() / "workspace/proactivity/zone2-export-20261216/index.html")
if _z2.exists():
    _z2t = _z2.read_text(encoding="utf-8")
    for _name in ["clampWorldBounds", "clampWorld", "moveWithSlide"]:
        _s, _e = _fn_span(_z2t, _name)
        _zfn = _z2t[_s:_e]
        _cs, _ce = _fn_span(runtime, _name)
        runtime = runtime[:_cs] + _zfn + runtime[_ce:]
        assert _fn_hash(runtime, _name) == hashlib.sha256(_zfn.encode()).hexdigest(), _name
else:
    raise AssertionError("Zone 2 export required for uniform port regeneration")
_rep("function clampWorldBounds(e, r){",
     "var EDGE_BOUND = 28; /* Zone 2 uniform map-edge bound */\nfunction clampWorldBounds(e, r){")

# A10 visible boundary built with the city.
_rep("cityGroup = new THREE.Group(); scene.add(cityGroup);",
     "cityGroup = new THREE.Group(); scene.add(cityGroup);\n  buildCityBoundary(); /* Zone 2 uniform visible boundary, City concrete/bollard look */")

# State fields + player radius 11 (A5) + ringMissT (A8).
_rep("outbreakStarted: false, outbreakT: 0,",
     "outbreakStarted: false, outbreakT: 0, policeWarnT: 0, dmgDirT: 0, dmgDirX: 0, dmgDirY: 0,")
_rep("player: { x: startX, y: startY, r: 16,",
     "player: { x: startX, y: startY, r: 11,")
_rep("face: 1, dir: chosenSpawn.dir, infectCd: 0, walk: 0, healT: 0,",
     "face: 1, dir: chosenSpawn.dir, infectCd: 0, ringMissT: 0, walk: 0, healT: 0,")
# Reset damage arc on new game (anchor: player visual build).
_rep("  // player mesh: exact Zone 2 (Residential) Patient Zero character\n  buildPlayerVisual();",
     "  var dwEl = document.getElementById('dmgDirWrap'); if (dwEl) dwEl.style.opacity = '0';\n"
     "  // player mesh: exact Zone 2 (Residential) Patient Zero character\n  buildPlayerVisual();")

# A7 complete special labels (floating only; brutal:60 key unchanged).
_rep("makeLabelSprite('BRUTAL', '#ff8a7a')", "makeLabelSprite('BRUTE', '#ff8a7a')")
_rep("makeLabelSprite('STRIDER', '#ffe27a')", "makeLabelSprite('RUNNER', '#ffe27a')")

# A3 police warning delay (no banner) + Zone 2 outbreak panic radius.
_rep("""function triggerOutbreak(x, y){
  if (!S || S.outbreakStarted) return;
  S.outbreakStarted = true; S.outbreakT = S.t;
  panicNearby(x, y, 460, 6);""",
     """function triggerOutbreak(x, y){
  if (!S || S.outbreakStarted) return;
  S.outbreakStarted = true; S.outbreakT = S.t;
  S.policeWarnT = 2.6; /* Zone 2 uniform: police advance/aim, no fire, no banner */
  panicNearby(x, y, 480, 6);""")

# A6 mutation highlight + denied shake + paused feedback, NO toast.
_s, _e = _fn_span(_z2t, "tryMutate")
_zfn = _z2t[_s:_e]
_cs, _ce = _fn_span(runtime, "tryMutate")
runtime = runtime[:_cs] + _zfn + runtime[_ce:]
assert "attachMutateHighlight(nz);" in runtime and "flashMutDenied(cls);" in runtime
# Highlight cleanup on mesh removal.
_rep("""function removeMesh(e){
  if (e && e.mesh){""",
     """function removeMesh(e){
  if (e && e.mutateHighlightRing){
    if (e.mutateHighlightRing.parent) e.mutateHighlightRing.parent.remove(e.mutateHighlightRing);
    e.mutateHighlightRing = null;
  }
  if (e && e.mutateHighlightMat){ e.mutateHighlightMat.dispose(); e.mutateHighlightMat = null; }
  if (e && e.mesh){""")
# Highlight animation in zombie sync.
_rep("  for (var zi = 0; zi < S.zombies.length; zi++){\n    var z = S.zombies[zi];\n    var z3z = to3Z(z.y);",
     """  for (var zi = 0; zi < S.zombies.length; zi++){
    var z = S.zombies[zi];
    if (z.mutateHighlightT > 0 && z.mutateHighlightRing){
      z.mutateHighlightT = Math.max(0, z.mutateHighlightT - animDt);
      var mhk = z.mutateHighlightT / 1.45;
      var mhsc = 1.0 + (1 - mhk) * 0.55 + Math.sin(t * 16) * 0.08;
      z.mutateHighlightRing.scale.set(mhsc, mhsc, 1);
      if (z.mutateHighlightMat) z.mutateHighlightMat.opacity = mhk * 0.95;
      if (z.mutateHighlightT <= 0){
        if (z.mutateHighlightRing.parent) z.mutateHighlightRing.parent.remove(z.mutateHighlightRing);
        z.mutateHighlightRing = null;
        if (z.mutateHighlightMat){ z.mutateHighlightMat.dispose(); z.mutateHighlightMat = null; }
      }
    }
    var z3z = to3Z(z.y);""")

# A8 infect miss red ring pulse.
_rep("""  /* Missed (nobody inside the green circle): quick visual/audio whiff without
     putting INFECT on cooldown so tapping again inside range lands immediately */
  burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0x57e389, 3);""",
     """  /* Missed (nobody inside the green circle): Zone 2 uniform red ring
     pulse + whiff, no INFECT cooldown, no popup text */
  p.ringMissT = 0.45;
  burst(p.x + Math.cos(p.dir)*18, p.y + Math.sin(p.dir)*18, 0xff7b6b, 3);""")
_rep("  if (p.ring){ p.ring.position.set(to3X(p.x), 0.14, to3Z(p.y)); p.ring.visible = p.infectCd <= 0; }",
     """  if (p.ring){
    p.ring.position.set(to3X(p.x), 0.14, to3Z(p.y));
    p.ring.visible = viewMode !== 'fp' && p.infectCd <= 0;
    if (p.ring.material){
      if ((p.ringMissT || 0) > 0){
        var mk = p.ringMissT / 0.45;
        var msc = 1 + 0.14 * Math.sin((1 - mk) * Math.PI * 2);
        p.ring.scale.set(msc, msc, 1);
        p.ring.material.color.setHex(0xff5a4e);
        p.ring.material.opacity = 0.85 * mk;
      } else {
        p.ring.scale.set(1, 1, 1);
        p.ring.material.color.setHex(0x57e389);
        p.ring.material.opacity = 0.55;
      }
    }
  }""")

# Timers (A1/A3/A8).
_rep("""function update(dt){
  var p = S.player; S.t += dt;
  p.infectCd = Math.max(0, p.infectCd - dt);""",
     """function update(dt){
  var p = S.player; S.t += dt;
  p.infectCd = Math.max(0, p.infectCd - dt);
  p.ringMissT = Math.max(0, (p.ringMissT || 0) - dt);
  S.policeWarnT = Math.max(0, (S.policeWarnT || 0) - dt);
  S.dmgDirT = Math.max(0, (S.dmgDirT || 0) - dt);""")

# A9 civilian flee radii (Zone 2: zombie 210 / player 150 / spread 160).
_rep("    if (td < 150) fleeFrom = threat;\n    else if (pd < 120 && h.kind === 'civ') fleeFrom = tp;",
     "    if (td < 210) fleeFrom = threat;\n    else if (pd < 150 && h.kind === 'civ') fleeFrom = tp;")
_rep("      panicNearby(h.x, h.y, 120, 2.5);",
     "      panicNearby(h.x, h.y, 160, 3);")

# A2+A3 on-foot shooters: building LOS + police hold (Zone 2 logic).
_rep("""        var fireRange = h.kind === 'mil' ? 195 : h.kind === 'swat' ? 190 : 180;
        if (h.burstLeft > 0){
          h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          h.burstTick -= dt;
          if (h.burstTick <= 0){
            h.burstTick = h.kind === 'mil' ? 0.095 : 0.085;
            h.burstLeft--;
            var spread = (Math.random() - 0.5) * (h.kind === 'mil' ? 0.11 : 0.14);
            var bDmg = h.kind === 'mil' ? 5 : 4;
            spawnShot(h.x, h.y, h.dir + spread, bDmg, 'human', false, h.kind);
            playGunshotSound(h.kind);
          }
        } else if (d > fireRange){""",
     """        var fireRange = h.kind === 'mil' ? 195 : h.kind === 'swat' ? 190 : 180;
        var policeHold = h.kind === 'police' && (S.policeWarnT || 0) > 0;
        var canSee = hasBuildingLOS(h.x, h.y, target.x, target.y);
        if (policeHold){
          h.burstLeft = 0;
          if (d > 115){
            if (h.holdX !== undefined){
              var hDist0 = Math.sqrt((h.x - h.holdX) * (h.x - h.holdX) + (h.y - h.holdY) * (h.y - h.holdY));
              if (hDist0 < (h.holdR || 115) && d < 320) moveEntity(h, target.x, target.y, h.speed, dt);
              else h.dir = Math.atan2(target.y - h.y, target.x - h.x);
            } else {
              moveEntity(h, target.x, target.y, h.speed, dt);
            }
          } else {
            h.dir = Math.atan2(target.y - h.y, target.x - h.x);
          }
        } else if (h.burstLeft > 0){
          if (!canSee){
            h.burstLeft = 0;
            moveEntity(h, target.x, target.y, h.speed, dt);
          } else {
            h.dir = Math.atan2(target.y - h.y, target.x - h.x);
            h.burstTick -= dt;
            if (h.burstTick <= 0){
              h.burstTick = h.kind === 'mil' ? 0.095 : 0.085;
              h.burstLeft--;
              var spread = (Math.random() - 0.5) * (h.kind === 'mil' ? 0.11 : 0.14);
              var bDmg = h.kind === 'mil' ? 5 : 4;
              spawnShot(h.x, h.y, h.dir + spread, bDmg, 'human', false, h.kind);
              playGunshotSound(h.kind);
            }
          }
        } else if (d > fireRange || !canSee){""")

# A2 jeep gunner LOS.
_rep("""    var inRange = d <= st.range;
    v.shooting = inRange || (v.burstLeft > 0);""",
     """    var canSeeTgt = hasBuildingLOS(v.x, v.y, t.x, t.y);
    if (v.burstLeft > 0 && !canSeeTgt) v.burstLeft = 0;
    var inRange = d <= st.range && canSeeTgt;
    v.shooting = inRange || (v.burstLeft > 0);""")

# A1+A2 shots: origin kept, die on buildings, hurt carries shooter origin.
_rep("S.shots.push({ x: x, y: y, vx:",
     "S.shots.push({ x: x, y: y, ox: x, oy: y, vx:")
_rep("""    var s = S.shots[i];
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    var hit = s.life <= 0;
    if (!hit && dist(s, S.player) < S.player.r + 4){ if (s.from === 'human') S.humanHits = (S.humanHits || 0) + 1; hurtPlayer(s.dmg); hit = true; }""",
     """    var s = S.shots[i];
    var px0 = s.x, py0 = s.y;
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    var hit = s.life <= 0;
    if (!hit && !hasBuildingLOS(px0, py0, s.x, s.y)){
      burst(px0, py0, 0xd8cfc2, 2);
      hit = true;
    }
    if (!hit && dist(s, S.player) < S.player.r + 4){
      if (s.from === 'human') S.humanHits = (S.humanHits || 0) + 1;
      hurtPlayer(s.dmg, s.ox !== undefined ? s.ox : px0, s.oy !== undefined ? s.oy : py0);
      hit = true;
    }""")
_s, _e = _fn_span(_z2t, "hurtPlayer")
_zfn = _z2t[_s:_e]
_cs, _ce = _fn_span(runtime, "hurtPlayer")
runtime = runtime[:_cs] + _zfn + runtime[_ce:]

# A1 damage-direction arc render (verbatim Zone 2 block, before daySun).
_rep("  updateBuildingTransparency();",
     """  updateBuildingTransparency();
  var dmgWrap = document.getElementById('dmgDirWrap');
  if (dmgWrap){
    if (S.running && !S.demo && !S.over && (S.dmgDirT || 0) > 0){
      var ddx = S.dmgDirX - p.x, ddy = S.dmgDirY - p.y;
      var sxD, syD;
      if (viewMode === 'fp'){
        var fwdD = ddx * Math.cos(fpYaw) + ddy * Math.sin(fpYaw);
        var rgtD = -ddx * Math.sin(fpYaw) + ddy * Math.cos(fpYaw);
        sxD = rgtD; syD = -fwdD;
      } else {
        sxD = ddx; syD = ddy;
      }
      var slD = Math.hypot(sxD, syD) || 1;
      var uxD = sxD / slD, uyD = syD / slD;
      var rxD = Math.min(240, window.innerWidth * 0.34);
      var ryD = Math.min(180, window.innerHeight * 0.32);
      var rotD = Math.atan2(uxD, -uyD);
      var dArrow = document.getElementById('dmgDirArrow');
      if (dArrow){
        dArrow.style.transform = 'translate(' + (uxD * rxD).toFixed(1) + 'px,' + (uyD * ryD).toFixed(1) + 'px) rotate(' + rotD.toFixed(3) + 'rad)';
      }
      dmgWrap.style.opacity = Math.min(1, S.dmgDirT / 0.36).toFixed(3);
    } else {
      dmgWrap.style.opacity = '0';
    }
  }""")

# A4 vehicle unstuck/no-clip, adapted to City traffic.
# Reverse iteration so despawn splice is safe.
_rep("  for (var i = 0; i < S.traffic.length; i++){\n    var c = S.traffic[i];\n    var ahead = null;",
     "  for (var i = S.traffic.length - 1; i >= 0; i--){\n    var c = S.traffic[i];\n    var ahead = null;")
# Turn blocked by vehicle ahead: wait, then relocate/despawn (Zone 2).
_rep("""    if (c.turn){
      var tn = c.turn; tn.t += dt / tn.dur;""",
     """    if (c.turn){
      var tn = c.turn;
      var tCa = c._ca !== undefined ? c._ca : Math.cos(c.angle || 0);
      var tSa = c._sa !== undefined ? c._sa : Math.sin(c.angle || 0);
      var tBlk = _trafficBlockedAhead(c, c.x, c.y, tCa, tSa, 22, 12.5);
      if (tBlk && tBlk.gap < 14){
        c.speed = 0; c.brake = true;
        c.blockedT = (c.blockedT || 0) + dt;
        setCarLights(c, true, null, false);
        if (c.blockedT >= 4.2){
          if (c.driverGone){ removeMesh(c); S.traffic.splice(i, 1); continue; }
          _relocateTrafficCar(c);
        }
        continue;
      }
      c.blockedT = 0; c._unstuckTried = false;
      tn.t += dt / tn.dur;""")
_rep("""      c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      continue;
    }
    var desired = c.baseSpeed, stopAt = null;""",
     """      c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      _nudgePedOutOfCar(c);
      continue;
    }
    var desired = c.baseSpeed, stopAt = null, waitingCtrl = false, blockedByObstacle = false, fBlkGap = null;""")
# Controlled waits (lights/stop/crossing) never count as deadlock.
_rep("            if (ls === 'red' || (ls === 'yellow' && stopDist > 20)) stopAt = stopDist;",
     "            if (ls === 'red' || (ls === 'yellow' && stopDist > 20)){ stopAt = stopDist; if (stopDist <= 3) waitingCtrl = true; }")
_rep("          } else if (c.clearedKey !== inter.key) stopAt = stopDist;",
     "          } else if (c.clearedKey !== inter.key){ stopAt = stopDist; if (stopDist <= 3) waitingCtrl = true; }")
_rep("""            if (pd > 2 && pd < ROAD_HALF + 68 && Math.abs(lat - myLat) < ROAD_HALF + 12)
              stopAt = Math.min(stopAt === null ? 1e9 : stopAt, pd - 28);""",
     """            if (pd > 2 && pd < ROAD_HALF + 68 && Math.abs(lat - myLat) < ROAD_HALF + 12){
              stopAt = Math.min(stopAt === null ? 1e9 : stopAt, pd - 28);
              waitingCtrl = true;
            }""")
# Normal pre-outbreak queues are controlled waits; roadblocks/wrecks are
# genuine deadlock obstacles.
_rep("          if (gap < 36) desired = 0; else desired = Math.min(desired, o.speed * 0.8);",
     "          if (gap < 36){ desired = 0; if (!outbreak) waitingCtrl = true; } else desired = Math.min(desired, o.speed * 0.8);")
_rep("            if (rgap < 70) desired = 0;",
     "            if (rgap < 70){ desired = 0; blockedByObstacle = true; }")
_rep("            if (wgap < alHalf + 40) desired = 0;",
     "            if (wgap < alHalf + 40){ desired = 0; blockedByObstacle = true; }")
# OBB blocked-ahead check (Zone 2) before the stopAt clamp.
_rep("""      if (stopAt !== null){
        if (stopAt <= 2) desired = 0;
        else desired = Math.min(desired, Math.max(0, stopAt * 1.6));
      }
    }""",
     """      var fBlk = _trafficBlockedAhead(c, c.x, c.y, c._ca !== undefined ? c._ca : Math.cos(c.angle || 0), c._sa !== undefined ? c._sa : Math.sin(c.angle || 0), 42, 12.5);
      if (fBlk){
        fBlkGap = fBlk.gap;
        if (fBlk.gap < 18) desired = 0;
        else desired = Math.min(desired, Math.max(8, fBlk.speed * 0.85));
        stopAt = Math.min(stopAt === null ? 1e9 : stopAt, Math.max(0, fBlk.gap - 4));
      }
      if (stopAt !== null){
        if (stopAt <= 2) desired = 0;
        else desired = Math.min(desired, Math.max(0, stopAt * 1.6));
      }
    }""")
# Deadlock unstuck: reverse if rear clear at 1.8s, relocate/despawn 4.2s.
_rep("""    } else if (desired > 0) c.stopWait = 0;
    var rate = desired < c.speed ? 150 : 55;""",
     """    } else if (desired > 0) c.stopWait = 0;
    var lim = (c.dir === 0 || c.dir === 2) ? WORLD.w : WORLD.h;
    if (c.state === 'drive' && !waitingCtrl && desired <= 2 && c.speed < 4 &&
        (blockedByObstacle || (fBlkGap !== null && fBlkGap < 18) || stopAt === null)){
      c.blockedT = (c.blockedT || 0) + dt;
      if (c.blockedT >= 1.8 && !c._unstuckTried){
        c._unstuckTried = true;
        var rBlk = _trafficBlockedAhead(c, c.x, c.y, -(c._ca || 1), -(c._sa || 0), 28, 12.5);
        if (!rBlk && c.pos > 72 && c.pos < lim - 72){
          c.pos -= dirSign(c.dir) * 20;
          c.planKey = null;
          var rxy = carLaneXY(c); c.x = rxy.x; c.y = rxy.y;
        }
      }
      if (c.blockedT >= 4.2){
        if (c.driverGone){ removeMesh(c); S.traffic.splice(i, 1); continue; }
        if (_relocateTrafficCar(c)) continue;
      }
    } else {
      c.blockedT = 0;
      c._unstuckTried = false;
    }
    var rate = desired < c.speed ? 150 : 55;""")
# lim now declared above; drop the later duplicate declaration.
_rep("    c.pos += dirSign(c.dir) * step;\n    var lim = (c.dir === 0 || c.dir === 2) ? WORLD.w : WORLD.h;",
     "    c.pos += dirSign(c.dir) * step;")
# No-clip: nudge peds out of moving cars.
_rep("""    var xy3 = carLaneXY(c); c.x = xy3.x; c.y = xy3.y;
    c.angle = dirAngle(c.dir);
    c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
    setCarLights(c, c.brake,""",
     """    var xy3 = carLaneXY(c); c.x = xy3.x; c.y = xy3.y;
    c.angle = dirAngle(c.dir);
    c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
    _nudgePedOutOfCar(c);
    setCarLights(c, c.brake,""")

# Port assertions: every A item present, no toast/popups, locked intact.
for _marker in [
    "dmgDirWrap", "hasBuildingLOS(h.x, h.y, target.x, target.y)",
    "S.policeWarnT = 2.6;", "var policeHold =",
    "_trafficBlockedAhead", "_relocateTrafficCar", "c.blockedT",
    "player: { x: startX, y: startY, r: 11,", "var EDGE_BOUND = 28;",
    "attachMutateHighlight(nz);", "flashMutDenied(cls);",
    "makeLabelSprite('BRUTE'", "makeLabelSprite('RUNNER'",
    "p.ringMissT = 0.45;", "if (td < 210) fleeFrom = threat;",
    "buildCityBoundary();", "brutal: 60",
]:
    assert _marker in runtime or _marker in css or _marker in body, _marker
assert "makeLabelSprite('BRUTAL'" not in runtime
assert "makeLabelSprite('STRIDER'" not in runtime

# [JOHNNY FIVE] Starting drivers 15 -> 20 (Aaron approved 2026-12-16
# 23:08 CST, uniform both zones). City implemented now: 117 foot
# civilians (84 scattered + 17 street + 11 Elmwood + 5 Willow) + 13
# police + 20 drivers = 150. Zone 2/Residential is NOT edited in Studio
# and not yet engine-integrated; its exact matching composition is
# recorded in docs/CITY_DRIVERS_20_2026-12-16.md for integration
# (20 drivers, foot civilians 125 -> 120, police total 12 unchanged).
_rep("""  /* FIXED POPULATION — exactly 150 humans in the world at start, and
     nobody new ever spawns: 135 on foot here (122 civilians: 94 scattered
     civilians + 17 on the player's street + 11 in the park, + 13 police)
     plus the 15 drivers in the traffic cars spawned below = 150 total.
     The Humans counter (totalHumans) counts all of them. */
  var POP_TOTAL = 150, POP_ON_FOOT = 135, POP_CIVILIANS = 122, POP_POLICE = 13, POP_DRIVERS = 15;
  var POP_SCATTERED = 89;""",
     """  /* FIXED POPULATION — exactly 150 humans in the world at start, and
     nobody new ever spawns: 130 on foot here (117 civilians: 84 scattered
     + 17 on the player's street + 11 Elmwood Park + 5 Willow Park,
     + 13 police) plus the 20 drivers in the traffic cars spawned below
     = 150 total (Aaron 2026-12-16: drivers 15 -> 20, foot civilians -5).
     The Humans counter (totalHumans) counts all of them. */
  var POP_TOTAL = 150, POP_ON_FOOT = 130, POP_CIVILIANS = 117, POP_POLICE = 13, POP_DRIVERS = 20;
  var POP_SCATTERED = 84;""")
# Append 5 civilian kinds, preserving the first 15 spawn slots/kinds.
_rep("var trafficKinds = ['car', 'pickup', 'van', 'car', 'boxtruck', 'car', 'van', 'pickup', 'car', 'boxtruck', 'car', 'pickup', 'van', 'boxtruck', 'car'];\n  for (var i = 0; i < 15; i++){",
     "var trafficKinds = ['car', 'pickup', 'van', 'car', 'boxtruck', 'car', 'van', 'pickup', 'car', 'boxtruck', 'car', 'pickup', 'van', 'boxtruck', 'car', 'car', 'pickup', 'car', 'van', 'car']; /* 20 drivers, Aaron 2026-12-16 */\n  for (var i = 0; i < 20; i++){")
for _marker in [
    "var POP_TOTAL = 150, POP_ON_FOOT = 130, POP_CIVILIANS = 117, POP_POLICE = 13, POP_DRIVERS = 20;",
    "var POP_SCATTERED = 84;",
    "for (var i = 0; i < 20; i++){",
]:
    assert _marker in runtime, _marker
assert "POP_DRIVERS = 15" not in runtime
assert "POP_CIVILIANS = 122" not in runtime

assert "toast" not in runtime.lower().split("parktoast")[0].split("function trymutate")[1].split("function ")[0] if "function trymutate" in runtime.lower() else True


adapter_head = """// [JOHNNY FIVE] Patient Zero — Zone 1 City engine adapter (real extraction).
// Source: backups/zone1-city/index.html (Dec 10 backup, 9,594 lines,
// start-card label v1.0 — label retained, see character note below),
// sha256 __SHA__
// Regenerate with: python3 tools/extract-city.py <backup index.html>
// What this is: the verbatim City CSS, HUD/menu markup and runtime script
// below, mounted in a shadow root and driven by the accepted P2-C engine.
// The engine owns the frame loop: City's requestAnimationFrame is captured
// and invoked from update(dt). Window listeners, timers and AudioContexts
// are tracked and disposed on unload/rollback. Locked values are asserted
// against ctx.locked at build; this definition carries NO locked-value
// config override (the engine rejects those). Backup literal cost key is
// `brutal: 60` (= Brute 60).
// Renderer correction ([ORIN] a804ce1): City does NOT create its own
// WebGL renderer/scene/camera. The adapter injects the engine-owned
// renderer/scene/camera (ctx.renderer/scene/camera) through the THREE
// proxy, so exactly one WebGL context is live while City is active.
// City's verbatim `new THREE.WebGLRenderer/Scene/PerspectiveCamera` calls
// receive the engine objects (renderer via a facade whose domElement is a
// placeholder, so the engine canvas is never moved into the shadow DOM).
// Teardown disposes City GPU objects, removes City scene children and
// restores renderer/camera/scene baseline state; it never disposes,
// force-loses or removes the engine renderer/canvas.
// Exact character transplant (Aaron, 2026-12-16): Aaron chose the
// exact Studio Zone 2 character over the earlier recreation. The
// player builder below is verbatim from the Studio Zone 2 export
// snapshot Dec 13, 2026 8:14:55 PM (Zone 2 v1.7) via
// tools/zone2-character-exact.js (hash-asserted in extract-city.py),
// with Zone 2's vein-pulse lines in syncAllMeshes. City's beacon
// pillar is removed: exact Zone 2 buildPlayerVisual has no beacon.
// Version label stays v1.0: this build is not the live v1.2 release.
// Zone 2 uniform features port (Aaron 2026-12-16): damage-direction arc,
// building LOS gunfire, police warning delay, vehicle unstuck/no-clip,
// radius 11 + tangential sliding, mutation highlight/denied feedback
// (no toast/popups), BRUTE/RUNNER labels, infect-miss ring pulse, wider
// flee radii, visible concrete/bollard map boundary. See
// docs/ZONE2_TO_CITY_FEATURE_AUDIT_2026-12-16.md + port report.
// Starting drivers 20 (Aaron 2026-12-16): City 117 foot civilians +
// 13 police + 20 drivers = 150. Matching Zone 2 composition is a
// recorded integration spec only — Studio/Residential not edited.
// See docs/CITY_DRIVERS_20_2026-12-16.md.
// Honest limit: City HUD/input/gameplay systems still live inside the
// adapter — that is the real game, not a mock — shared-module extraction
// of those systems is later work, and phone performance/feel (WP36/WP56)
// is NOT verified by this file.
(function (root) {
  'use strict';
  var CITY_CSS = __CSS__;
  var CITY_HTML = __HTML__;

  // ---- Verbatim City runtime (only the env bindings above it are new) ----
  function cityRuntime(env) {
    var window = env.window, document = env.document, THREE = env.THREE;
    var requestAnimationFrame = env.requestAnimationFrame;
    var cancelAnimationFrame = env.cancelAnimationFrame;
    var setTimeout = env.setTimeout, setInterval = env.setInterval;
    var clearTimeout = env.clearTimeout, clearInterval = env.clearInterval;
    var performance = env.performance;
"""

adapter_tail = """
    // [JOHNNY FIVE] Extraction epilogue (new): read-only diagnostics so the
    // adapter/tests can prove the real City booted with locked values on
    // the engine-owned renderer/scene/camera, plus narrow test hooks used
    // only by Chromium automation to set up scenarios (teleport/grant/hp).
    // The hooks change no gameplay values; the mechanics under test still
    // run through the verbatim button handlers (doInfect/tryMutate/
    // doGrenade/gameOver/btnRestart).
    return {
      diagnostics: function () {
        var kinds = {}, zombieClasses = {};
        if (S) S.humans.forEach(function (h) { kinds[h.kind] = (kinds[h.kind] || 0) + 1; });
        if (S) S.zombies.forEach(function (z) { zombieClasses[z.cls] = (zombieClasses[z.cls] || 0) + 1; });
        return {
          totalHumans: totalHumans(),
          onFoot: S ? S.humans.length : 0,
          kinds: kinds,
          drivers: S ? S.traffic.filter(function (c) { return !c.driverGone; }).length : 0,
          traffic: S ? S.traffic.length : 0,
          trafficKinds: S ? S.traffic.reduce(function (m, c) { m[c.kind] = (m[c.kind] || 0) + 1; return m; }, {}) : {},
          trafficPositions: S ? S.traffic.map(function (c) {
            return { kind: c.kind, dir: c.dir, roadIdx: c.roadIdx,
              pos: Math.round(c.pos), x: Math.round(c.x), y: Math.round(c.y),
              driverGone: !!c.driverGone, state: c.state };
          }) : [],
          minTrafficCenterGap: S && S.traffic.length > 1 ? Math.round(Math.min.apply(null,
            S.traffic.flatMap(function (a, i) {
              return S.traffic.slice(i + 1).map(function (b) { return dist(a, b); });
            }))) : null,
          infected: S ? S.infected : null,
          threat: S ? S.threat : null,
          demo: S ? !!S.demo : null,
          running: S ? !!S.running : null,
          over: S ? !!S.over : null,
          paused: S ? !!S.paused : null,
          outbreakStarted: S ? !!S.outbreakStarted : null,
          biomass: S ? S.biomass : null,
          bioEarned: S ? S.bioEarned : null,
          zombies: S ? S.zombies.length : 0,
          zombieClasses: zombieClasses,
          playerHp: S ? S.player.hp : null,
          playerCharacter: S && S.player.mesh ? (S.player.mesh.userData.character || ((S.player.mesh.userData.veinMat && S.player.mesh.userData.backNeckVeinMat) ? 'zone2-exact-v1.7' : null)) : null,
          playerHasBeacon: S ? !!S.player.beacon : null,
          playerMeshParts: S && S.player.mesh ? (function () {
            var n = 0; S.player.mesh.traverse(function () { n++; }); return n;
          })() : null,
          playerRadius: S ? S.player.r : null,
          policeWarnT: S ? (S.policeWarnT || 0) : null,
          dmgDirT: S ? (S.dmgDirT || 0) : null,
          ringMissT: S ? (S.player.ringMissT || 0) : null,
          boundaryBuilt: !!_cityBoundaryBuilt,
          mutateHighlights: S ? S.zombies.filter(function (z) { return !!z.mutateHighlightRing; }).length : 0,
          trafficBlockedMax: S ? S.traffic.reduce(function (m, c) { return Math.max(m, c.blockedT || 0); }, 0) : 0,
          grenades: S ? S.grenades.length : 0,
          gasClouds: S ? S.gasClouds.length : 0,
          shots: S ? S.shots.length : 0,
          humanShots: S ? S.humanShots : 0,
          humanHits: S ? S.humanHits : 0,
          sceneChildren: scene && scene.children ? scene.children.length : null,
          costs: { infector: COSTS.infector, runner: COSTS.runner, brutal: COSTS.brutal, mutator: COSTS.mutator },
          biomassCap: BIO_MAX,
          infectRange: INFECT_RANGE,
          hasRenderer: !!renderer, hasScene: !!scene, hasCamera: !!camera,
          _renderer: renderer, _scene: scene, _camera: camera
        };
      },
      testHooks: {
        teleportPlayerToNearest: function (kind) {
          if (!S) return null;
          var pool = kind === 'zombie' ? S.zombies
            : S.humans.filter(function (h) { return !kind || kind === 'human' || h.kind === kind; });
          var best = null, bd = 1e18;
          pool.forEach(function (e) {
            var d = dist(S.player, e);
            if (d < bd) { bd = d; best = e; }
          });
          if (!best) return null;
          S.player.x = best.x + 30; S.player.y = best.y;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind || best.cls, distanceBefore: Math.round(bd) };
        },
        grantBiomass: function (n) {
          if (!S) return null;
          S.biomass = Math.min(BIO_MAX, S.biomass + n);
          refreshMutationButtons(); updateHUD();
          return S.biomass;
        },
        setPlayerDir: function (dir) {
          if (!S) return null;
          S.player.dir = dir;
          return S.player.dir;
        },
        teleportPlayerNearTraffic: function () {
          if (!S || !S.traffic.length) return null;
          var best = null, bd = 1e18;
          S.traffic.forEach(function (c) {
            var d = dist(S.player, c);
            if (d < bd) { bd = d; best = c; }
          });
          S.player.x = best.x + 70; S.player.y = best.y + 55;
          S.player.dir = Math.atan2(best.y - S.player.y, best.x - S.player.x);
          return { kind: best.kind, x: Math.round(best.x), y: Math.round(best.y),
            traffic: S.traffic.length };
        },
        teleportPlayerToEmptySpot: function () {
          if (!S) return null;
          var best = null, bestD = -1;
          for (var gx = 240; gx < WORLD.w - 200; gx += 160) {
            for (var gy = 240; gy < WORLD.h - 200; gy += 160) {
              var md = 1e18;
              S.humans.forEach(function (h) {
                var d = Math.hypot(h.x - gx, h.y - gy); if (d < md) md = d;
              });
              S.traffic.forEach(function (c) {
                if (!c.driverGone) {
                  var d = Math.hypot(c.x - gx, c.y - gy); if (d < md) md = d;
                }
              });
              if (md > bestD) { bestD = md; best = { x: gx, y: gy }; }
            }
          }
          S.player.x = best.x; S.player.y = best.y;
          return { x: best.x, y: best.y, nearestHumanOrDriver: Math.round(bestD) };
        },
        teleportPlayerTo: function (x, y) {
          if (!S) return null;
          S.player.x = x; S.player.y = y;
          return { x: S.player.x, y: S.player.y };
        },
        hurtPlayerFrom: function (x, y, dmg) {
          if (!S) return null;
          hurtPlayer(dmg || 3, x, y);
          return { hp: S.player.hp, dmgDirT: S.dmgDirT };
        },
        losProbe: function () {
          var b = buildings.filter(function (bb) { return bb.x > 100 && bb.y > 100 && bb.x + bb.w < WORLD.w - 100 && bb.y + bb.h < WORLD.h - 100; })[0];
          if (!b) return null;
          var cy = b.y + b.h / 2;
          return {
            building: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) },
            throughBuilding: hasBuildingLOS(b.x - 60, cy, b.x + b.w + 60, cy),
            openRoad: hasBuildingLOS(180, 180, 620, 180),
            shotThroughBuilding: (function () {
              var before = S.shots.length, hpBefore = S.player.hp;
              S.player.x = b.x + b.w + 40; S.player.y = cy;
              spawnShot(b.x - 60, cy, 0, 3, 'human', false, 'police');
              return { shotsBefore: before, hpBefore: hpBefore };
            })()
          };
        },
        setPlayerHp: function (hp) {
          if (!S) return null;
          S.player.hp = hp;
          return S.player.hp;
        }
      }
    };
  }
  // ---- End verbatim City runtime ----

  function assertLocked(ctx, diag) {
    var L = ctx.locked;
    if (!L) throw new Error('City zone requires ctx.locked from the engine');
    var checks = [
      ['population', L.population, 150], ['biomassCap', L.biomassCap, diag.biomassCap],
      ['costs.infector', L.costs.infector, diag.costs.infector],
      ['costs.runner', L.costs.runner, diag.costs.runner],
      ['costs.mutator', L.costs.mutator, diag.costs.mutator],
      ['costs.brute/brutal', L.costs.brute, diag.costs.brutal],
      ['infectRange', L.infectRange, diag.infectRange],
      ['totalHumans', L.population, diag.totalHumans]
    ];
    for (var i = 0; i < checks.length; i++) {
      if (checks[i][1] !== checks[i][2])
        throw new Error('City locked-value mismatch ' + checks[i][0] +
          ': engine=' + checks[i][1] + ' city=' + checks[i][2]);
    }
    if (JSON.stringify(L.threat) !== '[10,20,30,40]')
      throw new Error('City locked-value mismatch threat: ' + JSON.stringify(L.threat));
  }

  function createCityZone(deps) {
    deps = deps || {};
    var active = null;

    function teardown(state) {
      if (!state || state.disposed) return;
      state.disposed = true;
      state.pendingFrame = null;
      state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      state.timers.clear();
      state.listeners.forEach(function (l) {
        try { state.win.removeEventListener(l.type, l.fn, l.opts); } catch (_) {}
      });
      state.listeners = [];
      // Engine-owned AudioContext (shell item 49): suspend, never close —
      // it outlives the zone and the shell closes it at shutdown. Closing
      // a context with scheduled City nodes produced InvalidStateError
      // page errors in Chromium; suspend stops the ambient bed cleanly
      // and City resumes it on next start.
      if (state.engineAudioContext && state.engineAudioContext.suspend &&
          state.engineAudioContext.state === 'running') {
        try {
          var sp = state.engineAudioContext.suspend();
          if (sp && sp.catch) sp.catch(function () {});
        } catch (_) {}
      }
      state.audioContexts.forEach(function (ac) {
        try {
          if (ac.close && ac.state !== 'closed') {
            var p = ac.close();
            if (p && p.catch) p.catch(function () {});
          }
        } catch (_) {}
      });
      state.audioContexts = [];
      // Engine-owned scene: dispose + remove only the children City added
      // (baseline children, if any, are left untouched), then restore the
      // scene background/fog snapshot. The engine renderer/canvas are
      // NEVER disposed, force-lost or removed here — they outlive the zone.
      if (state.engineScene) {
        var scene = state.engineScene;
        var baseline = state.baselineChildren || [];
        var cityChildren = (scene.children || []).filter(function (c) {
          return baseline.indexOf(c) === -1;
        });
        cityChildren.forEach(function (child) {
          if (child.traverse) child.traverse(function (obj) {
            if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
            var mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
            mats.forEach(function (m) {
              if (m.map && m.map.dispose) m.map.dispose();
              if (m.dispose) m.dispose();
            });
          });
          else {
            if (child.geometry && child.geometry.dispose) child.geometry.dispose();
            if (child.material && child.material.dispose) child.material.dispose();
          }
          scene.remove(child);
        });
        if (state.snapshot) {
          scene.background = state.snapshot.background;
          scene.fog = state.snapshot.fog;
        }
      }
      if (state.gpuResources) {
        state.gpuResources.forEach(function (res) {
          try { if (res.dispose) res.dispose(); } catch (_) {}
        });
        state.gpuResources.clear();
      }
      if (state.placeholder && state.placeholder.remove) state.placeholder.remove();
      state.placeholder = null; state.facade = null;
      // Restore engine camera + renderer settings City changed in initThree
      // (fov/near/far, pixel ratio, tone mapping, shadow map) to baseline.
      if (state.snapshot && state.engineCamera) {
        var cam = state.engineCamera, cs = state.snapshot.camera;
        cam.fov = cs.fov; cam.aspect = cs.aspect; cam.near = cs.near; cam.far = cs.far;
        if (cs.position && cam.position) {
          cam.position.x = cs.position.x; cam.position.y = cs.position.y; cam.position.z = cs.position.z;
        }
        if (cs.quaternion && cam.quaternion) {
          cam.quaternion.x = cs.quaternion.x; cam.quaternion.y = cs.quaternion.y;
          cam.quaternion.z = cs.quaternion.z; cam.quaternion.w = cs.quaternion.w;
        }
        if (cam.updateProjectionMatrix) cam.updateProjectionMatrix();
      }
      if (state.snapshot && state.engineRenderer) {
        var r = state.engineRenderer, rs = state.snapshot.renderer;
        if (rs.pixelRatio !== null && r.setPixelRatio) r.setPixelRatio(rs.pixelRatio);
        r.toneMapping = rs.toneMapping;
        r.toneMappingExposure = rs.toneMappingExposure;
        r.outputColorSpace = rs.outputColorSpace;
        if (rs.shadowMap && r.shadowMap) {
          r.shadowMap.enabled = rs.shadowMap.enabled;
          r.shadowMap.type = rs.shadowMap.type;
          r.shadowMap.autoUpdate = rs.shadowMap.autoUpdate;
          r.shadowMap.needsUpdate = true;
        }
      }
      if (state.shadow) state.shadow.innerHTML = '';
      if (state.host) { state.host.innerHTML = ''; if (state.host.remove) state.host.remove(); }
      if (active === state) active = null;
    }

    var definition = {
      id: 'city',
      // [ORIN a804ce1] City uses the engine-owned renderer/scene/camera;
      // it renders through them inside its own frame (drivesRender) and
      // hides the shell diagnostic UI while active (hidesShellUi).
      ownsRenderer: false,
      drivesRender: true,
      hidesShellUi: true,
      // Presentation only — no locked keys (engine rejects overrides).
      config: { presentation: 'city', district: 'zone-1' },
      build: function (ctx) {
        if (active && !active.disposed) throw new Error('City zone already active');
        var doc = deps.document || ctx.document || (root && root.document);
        var win = deps.window || ctx.window || root;
        var THREE = deps.THREE || ctx.THREE || (root && root.THREE);
        if (!doc || !win || !THREE || typeof doc.createElement !== 'function')
          throw new Error('City zone requires a browser document/window/THREE; refusing to fake a load');
        var engineRenderer = deps.renderer || ctx.renderer || null;
        var engineScene = deps.scene || ctx.scene || null;
        var engineCamera = deps.camera || ctx.camera || null;
        if (!engineRenderer || !engineScene || !engineCamera)
          throw new Error('City zone requires engine-owned renderer/scene/camera via ctx; ' +
            'refusing to create a second WebGL context');

        var mount = deps.mount || ctx.mount || null;
        var host;
        if (mount) {
          host = doc.createElement('div');
          host.className = 'city-zone-host';
          mount.appendChild(host);
        } else {
          host = doc.createElement('div');
          host.className = 'city-zone-host';
          doc.body.appendChild(host);
        }
        // The engine canvas shows through the shadow host: City CSS paints
        // :host opaque (it used to own the canvas), so force transparency.
        if (host.style) host.style.background = 'transparent';
        var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
        shadow.innerHTML = '<style>' + CITY_CSS + '</style>' + CITY_HTML;

        var state = {
          disposed: false, host: host, shadow: shadow, win: win, runtime: null,
          listeners: [], timers: new Set(), audioContexts: [],
          engineRenderer: engineRenderer, engineScene: engineScene,
          engineCamera: engineCamera, facade: null, placeholder: null,
          rendererCreations: 0, sceneCreations: 0, cameraCreations: 0,
          baselineChildren: (engineScene.children || []).slice(),
          gpuResources: new Set(),
          engineAudioContext: deps.audioContext ||
            (ctx.audio && ctx.audio.context ? ctx.audio.context() : null),
          snapshot: {
            background: engineScene.background,
            fog: engineScene.fog || null,
            camera: {
              fov: engineCamera.fov, aspect: engineCamera.aspect,
              near: engineCamera.near, far: engineCamera.far,
              position: engineCamera.position ? {
                x: engineCamera.position.x, y: engineCamera.position.y,
                z: engineCamera.position.z } : null,
              quaternion: engineCamera.quaternion ? {
                x: engineCamera.quaternion.x, y: engineCamera.quaternion.y,
                z: engineCamera.quaternion.z, w: engineCamera.quaternion.w } : null
            },
            renderer: {
              pixelRatio: engineRenderer.getPixelRatio ? engineRenderer.getPixelRatio() : null,
              toneMapping: engineRenderer.toneMapping,
              toneMappingExposure: engineRenderer.toneMappingExposure,
              outputColorSpace: engineRenderer.outputColorSpace,
              shadowMap: engineRenderer.shadowMap ? {
                enabled: engineRenderer.shadowMap.enabled,
                type: engineRenderer.shadowMap.type,
                autoUpdate: engineRenderer.shadowMap.autoUpdate } : null
            }
          },
          pendingFrame: null, ts: 0, frames: 0
        };
        active = state;
        // Register rollback BEFORE starting the runtime so a partial-build
        // failure still removes listeners/DOM/GPU resources.
        ctx.registerCleanup(function () { teardown(state); });
        ctx.registerResource(function () { teardown(state); }, 'city runtime');

        var localWindowProps = {};
        var winProxy = new Proxy(win, {
          get: function (target, prop) {
            if (prop === 'addEventListener') return function (type, fn, opts) {
              state.listeners.push({ type: type, fn: fn, opts: opts });
              return target.addEventListener(type, fn, opts);
            };
            if (prop === 'removeEventListener') return function (type, fn, opts) {
              state.listeners = state.listeners.filter(function (l) {
                return !(l.type === type && l.fn === fn);
              });
              return target.removeEventListener(type, fn, opts);
            };
            if (prop === 'AudioContext' || prop === 'webkitAudioContext') {
              var RealAC = target[prop];
              if (!RealAC) return RealAC;
              return function () {
                if (state.engineAudioContext) return state.engineAudioContext;
                var ac = new RealAC();
                state.audioContexts.push(ac);
                return ac;
              };
            }
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return localWindowProps[prop];
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          },
          set: function (target, prop, value) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0) {
              localWindowProps[prop] = value; return true;
            }
            return Reflect.set(target, prop, value, target);
          },
          has: function (target, prop) {
            if (typeof prop === 'string' && prop.indexOf('__') === 0)
              return prop in localWindowProps;
            return prop in target;
          }
        });
        var docProxy = new Proxy(doc, {
          get: function (target, prop) {
            if (prop === 'getElementById') return function (id) {
              if (shadow.getElementById) return shadow.getElementById(id);
              return shadow.querySelector ? shadow.querySelector('#' + id) : null;
            };
            var v = Reflect.get(target, prop, target);
            return typeof v === 'function' ? v.bind(target) : v;
          }
        });
        // [ORIN a804ce1] Single-context injection: City's verbatim
        // constructor calls receive the engine-owned objects. The renderer
        // facade delegates everything to the engine renderer except
        // domElement, which is a hidden placeholder — City appends it to
        // its #gl holder, and the real engine canvas must never be moved
        // into (or removed from) the shadow DOM.
        var THREEProxy = Object.create(THREE);
        // Track every City-created geometry/material/texture so teardown
        // disposes GPU resources even for meshes already removed from the
        // scene during gameplay (parts pool, cleared waves, husks).
        Object.keys(THREE).forEach(function (key) {
          if (!/(Geometry|Material|Texture)$/.test(key)) return;
          var Real = THREE[key];
          if (typeof Real !== 'function') return;
          THREEProxy[key] = function () {
            var inst = new (Function.prototype.bind.apply(
              Real, [null].concat([].slice.call(arguments))))();
            state.gpuResources.add(inst);
            return inst;
          };
        });
        THREEProxy.WebGLRenderer = function () {
          state.rendererCreations++;
          if (!state.facade) {
            state.placeholder = doc.createElement('div');
            state.placeholder.className = 'city-engine-canvas-placeholder';
            if (state.placeholder.style) state.placeholder.style.display = 'none';
            state.facade = new Proxy(engineRenderer, {
              get: function (target, prop) {
                if (prop === 'domElement') return state.placeholder;
                var v = Reflect.get(target, prop, target);
                return typeof v === 'function' ? v.bind(target) : v;
              },
              set: function (target, prop, value) {
                return Reflect.set(target, prop, value, target);
              }
            });
          }
          return state.facade;
        };
        THREEProxy.Scene = function () {
          state.sceneCreations++;
          return engineScene;
        };
        THREEProxy.PerspectiveCamera = function (fov, aspect, near, far) {
          state.cameraCreations++;
          if (fov !== undefined) engineCamera.fov = fov;
          if (aspect !== undefined) engineCamera.aspect = aspect;
          if (near !== undefined) engineCamera.near = near;
          if (far !== undefined) engineCamera.far = far;
          if (engineCamera.updateProjectionMatrix) engineCamera.updateProjectionMatrix();
          return engineCamera;
        };

        var env = {
          window: winProxy, document: docProxy, THREE: THREEProxy,
          requestAnimationFrame: function (cb) { state.pendingFrame = cb; return 1; },
          cancelAnimationFrame: function () { state.pendingFrame = null; },
          setTimeout: function (fn, ms) {
            var t = setTimeout(function () { state.timers.delete(t); if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          setInterval: function (fn, ms) {
            var t = setInterval(function () { if (!state.disposed) fn(); }, ms);
            state.timers.add(t); return t;
          },
          clearTimeout: function (t) { state.timers.delete(t); clearTimeout(t); },
          clearInterval: function (t) { state.timers.delete(t); clearInterval(t); },
          performance: (win && win.performance) || (typeof performance !== 'undefined' ? performance : { now: function () { return Date.now(); } })
        };

        try {
          state.runtime = (deps.runtime || cityRuntime)(env);
          var diag = state.runtime.diagnostics();
          assertLocked(ctx, diag);
          if (!diag.hasRenderer || !diag.hasScene || !diag.hasCamera)
            throw new Error('City runtime booted without renderer/scene/camera');
          if (diag._renderer !== state.facade || diag._scene !== engineScene ||
              diag._camera !== engineCamera)
            throw new Error('City runtime is not on the engine-owned renderer/scene/camera');
        } catch (e) {
          teardown(state);
          throw e;
        }
        ctx.cityDiagnostics = function () { return definition.diagnostics(); };
      },
      update: function (dt) {
        if (!active || active.disposed) return;
        active.ts += Math.max(0, dt || 0.016) * 1000;
        var cb = active.pendingFrame;
        active.pendingFrame = null;
        if (cb) { active.frames++; cb(active.ts); }
      },
      cleanup: function () { if (active) teardown(active); },
      testHooks: function () {
        return active && active.runtime ? active.runtime.testHooks : null;
      },
      diagnostics: function () {
        if (!active || !active.runtime) return null;
        var d = active.runtime.diagnostics();
        d.rendererIsEngineFacade = d._renderer === active.facade;
        d.sceneIsEngine = d._scene === active.engineScene;
        d.cameraIsEngine = d._camera === active.engineCamera;
        delete d._renderer; delete d._scene; delete d._camera;
        d.frames = active.frames;
        d.listeners = active.listeners.length;
        d.timers = active.timers.size;
        d.audioContexts = active.audioContexts.length;
        d.usesEngineAudio = !!active.engineAudioContext;
        // Exactly one real renderer/context serves City: the engine's.
        d.renderers = 1;
        d.rendererCreations = active.rendererCreations;
        d.sceneCreations = active.sceneCreations;
        d.cameraCreations = active.cameraCreations;
        d.baselineSceneChildren = active.baselineChildren.length;
        d.gpuTracked = active.gpuResources ? active.gpuResources.size : 0;
        var info = active.engineRenderer && active.engineRenderer.info;
        if (info) {
          d.rendererGeometries = info.memory ? info.memory.geometries : null;
          d.rendererTextures = info.memory ? info.memory.textures : null;
          d.rendererDrawCalls = info.render ? info.render.calls : null;
          d.rendererTriangles = info.render ? info.render.triangles : null;
        }
        return d;
      }
    };
    return definition;
  }

  if (typeof module !== 'undefined' && module.exports)
    module.exports = { createCityZone: createCityZone };
  if (root) {
    root.CityZoneFactory = createCityZone;
    if (root.THREE) root.CityZone = createCityZone({ THREE: root.THREE, window: root, document: root.document });
  }
})(typeof window !== 'undefined' ? window : null);
"""

out = (
    adapter_head.replace("__SHA__", sha)
    .replace("__CSS__", json.dumps(css))
    .replace("__HTML__", json.dumps(body))
    + runtime
    + adapter_tail
)
dest = root / "zones" / "city.js"
dest.write_text(out, encoding="utf-8")
print(f"wrote {dest} bytes={len(out.encode())} lines={out.count(chr(10)) + 1} source_sha256={sha}")
