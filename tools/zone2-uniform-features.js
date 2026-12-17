/* [JOHNNY FIVE] Zone 2 uniform features port (Aaron approved 2026-12-16).
   Provenance: Studio Zone 2 export snapshot Dec 13, 2026 8:14:55 PM
   (Zone 2 v1.7, index.html sha256
   6d23860417d13696caff54f090ec94e16ee3d477e8e6d7c9a2a846042fc06d3a).
   Verbatim from that export unless marked ADAPTED for City:
   _segHitsBox2D, hasBuildingLOS, flashMutDenied, attachMutateHighlight,
   _trafficBlockedAhead. ADAPTED: _isCityRoadPosClosed (City's only closed
   segment is x=1500 through Willow Park, y 600-1020), _relocateTrafficCar
   and _nudgePedOutOfCar (same logic, City closed-segment/ped model),
   buildCityBoundary (Zone 2 visible-boundary principle; City look is
   concrete barriers + yellow bollards, NOT residential hedge/fence).
   Applied reproducibly by tools/extract-city.py. No toast/popups. */

/* verbatim Zone 2 v1.7: _segHitsBox2D sha256 fcb1524ec518ca0242f23b4e41ddb6094e604cde9f67aee85f816d5551b515e2 */
function _segHitsBox2D(x1, y1, x2, y2, minX, maxX, minY, maxY){
  var dx = x2 - x1, dy = y2 - y1, tmin = 0, tmax = 1, t1, t2, tmp;
  if (Math.abs(dx) < 1e-6){ if (x1 < minX || x1 > maxX) return false; }
  else {
    t1 = (minX - x1) / dx; t2 = (maxX - x1) / dx;
    if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dy) < 1e-6){ if (y1 < minY || y1 > maxY) return false; }
  else {
    t1 = (minY - y1) / dy; t2 = (maxY - y1) / dy;
    if (t1 > t2){ tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return tmin <= tmax && tmax >= 0 && tmin <= 1;
}

/* verbatim Zone 2 v1.7: hasBuildingLOS sha256 8b3bb4a0ddf93dc13f7b3d4d24d670ab650971ffac94af862a8c7cd34580e336 */
function hasBuildingLOS(x1, y1, x2, y2){
  if (!buildings || !buildings.length) return true;
  if (_bGrid && _bGridCols > 0 && _bGridRows > 0){
    var minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
    var minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
    var gx0 = Math.max(0, Math.min(_bGridCols - 1, (minX / _bGridCell) | 0));
    var gx1 = Math.max(0, Math.min(_bGridCols - 1, (maxX / _bGridCell) | 0));
    var gy0 = Math.max(0, Math.min(_bGridRows - 1, (minY / _bGridCell) | 0));
    var gy1 = Math.max(0, Math.min(_bGridRows - 1, (maxY / _bGridCell) | 0));
    var stamp = ++_bQueryStamp;
    for (var gy = gy0; gy <= gy1; gy++){
      for (var gx = gx0; gx <= gx1; gx++){
        var cell = _bGrid[gy * _bGridCols + gx];
        if (!cell) continue;
        for (var i = 0; i < cell.length; i++){
          var b = cell[i];
          if (b._losStamp === stamp) continue;
          b._losStamp = stamp;
          if (_segHitsBox2D(x1, y1, x2, y2, b.x, b.x + b.w, b.y, b.y + b.h)) return false;
        }
      }
    }
    return true;
  }
  for (var j = 0; j < buildings.length; j++){
    var bj = buildings[j];
    if (_segHitsBox2D(x1, y1, x2, y2, bj.x, bj.x + bj.w, bj.y, bj.y + bj.h)) return false;
  }
  return true;
}

/* verbatim Zone 2 v1.7: flashMutDenied sha256 435438339b5c13f3cf181cfebe7847ed169ce8a979453b451385595b158f3f82 */
function flashMutDenied(cls){
  var map = { infector: 'btnInfector', runner: 'btnRunner', mutator: 'btnMutator', brutal: 'btnBrutal' };
  var el = document.getElementById(map[cls]);
  if (!el) return;
  el.classList.remove('denied');
  void el.offsetWidth;
  el.classList.add('denied');
  clearTimeout(el._denyTimer);
  el._denyTimer = setTimeout(function(){ el.classList.remove('denied'); }, 360);
}

/* verbatim Zone 2 v1.7: attachMutateHighlight sha256 c62ecb0f77e9a7306336aea43ec3589a62deeaffb414a1f97b5e5882cb8af232 */
function attachMutateHighlight(z){
  if (!z || !z.mesh) return;
  if (!_mutRingGeo) _mutRingGeo = new THREE.RingGeometry(0.62, 0.96, 28);
  var mat = new THREE.MeshBasicMaterial({ color: 0xe0aaff, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  var ring = new THREE.Mesh(_mutRingGeo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.16;
  ring.renderOrder = 6;
  z.mesh.add(ring);
  z.mutateHighlightRing = ring;
  z.mutateHighlightMat = mat;
  z.mutateHighlightT = 1.45;
}

/* verbatim Zone 2 v1.7: _trafficBlockedAhead sha256 5187c2a8ef5fac6befaaaa0892a92c81dcca8034da5002c7e346bcd4ea6706a4 */
function _trafficBlockedAhead(c, cx, cy, ca, sa, lookFwd, latHalf){
  var best = null, minGap = 1e9;
  var chl = c.hl || 25.5, chw = (latHalf !== undefined ? latHalf : (c.hw || 12.5));
  function checkBox(ox, oy, ohl, ohw, oca, osa, spd){
    var dx = ox - cx, dy = oy - cy;
    var fwd = dx * ca + dy * sa;
    if (fwd <= 0 || fwd > chl + ohl + ohl + lookFwd) return;
    var lat = Math.abs(-dx * sa + dy * ca);
    var projFwd = Math.abs(ca * oca + sa * osa) * ohl + Math.abs(-ca * osa + sa * oca) * ohw;
    var projLat = Math.abs(-sa * oca + ca * osa) * ohl + Math.abs(sa * osa + ca * oca) * ohw;
    if (lat < chw + projLat + 3){
      var gap = fwd - chl - projFwd;
      if (gap > -18 && gap < lookFwd && gap < minGap){
        minGap = gap;
        best = { gap: gap, speed: spd || 0 };
      }
    }
  }
  if (S && S.traffic){
    for (var oi = 0; oi < S.traffic.length; oi++){
      var o = S.traffic[oi];
      if (o === c) continue;
      var oca = o._ca !== undefined ? o._ca : Math.cos(o.angle || 0);
      var osa = o._sa !== undefined ? o._sa : Math.sin(o.angle || 0);
      checkBox(o.x, o.y, o.hl || 25.5, o.hw || 12.5, oca, osa, o.speed || 0);
    }
  }
  if (S && S.vehicles){
    for (var vi = 0; vi < S.vehicles.length; vi++){
      var v = S.vehicles[vi];
      var vfa = v.moveDir !== undefined ? v.moveDir : (v.dir !== undefined ? v.dir : (v.angle || 0));
      var vca = v._ca !== undefined ? v._ca : Math.cos(vfa);
      var vsa = v._sa !== undefined ? v._sa : Math.sin(vfa);
      checkBox(v.x, v.y, v.hl || 28, v.hw || 14, vca, vsa, v.speed || 0);
    }
  }
  if (S && S.roadblocks){
    for (var rbi = 0; rbi < S.roadblocks.length; rbi++){
      var rb = S.roadblocks[rbi];
      checkBox(rb.x, rb.y, rb.hw || 46, rb.hh || 24, 1, 0, 0);
    }
  }
  if (S && S.wrecks){
    for (var wki = 0; wki < S.wrecks.length; wki++){
      var wk = S.wrecks[wki];
      var wca = wk.ca !== undefined ? wk.ca : Math.cos(wk.angle || 0);
      var wsa = wk.sa !== undefined ? wk.sa : Math.sin(wk.angle || 0);
      checkBox(wk.x, wk.y, wk.hl || 28, wk.hw || 14, wca, wsa, 0);
    }
  }
  return best;
}

/* ADAPTED for City: only closed segment is x=1500, y 600-1020 (Willow Park). */
function _isCityRoadPosClosed(dir, roadIdx, pos){
  return (dir === 1 || dir === 3) && ROAD_XS[roadIdx] === 1500 && pos > 600 && pos < 1020;
}
var _mutRingGeo = null;
var _cityBoundaryBuilt = false;

/* ADAPTED from Zone 2 _relocateTrafficCar (closed-segment check). */
function _relocateTrafficCar(c){
  for (var attempt = 0; attempt < 24; attempt++){
    var ndir = Math.floor(Math.random() * 4);
    var nrIdx = Math.floor(Math.random() * ((ndir === 0 || ndir === 2) ? ROAD_YS.length : ROAD_XS.length));
    var lim = (ndir === 0 || ndir === 2) ? WORLD.w : WORLD.h;
    var npos = 220 + Math.random() * (lim - 440);
    if (_isCityRoadPosClosed(ndir, nrIdx, npos)) continue;
    _turnTmpCar.dir = ndir; _turnTmpCar.roadIdx = nrIdx; _turnTmpCar.pos = npos; _turnTmpCar.pull = 0;
    var pt = carLaneXY(_turnTmpCar);
    var clear = !collide(pt.x, pt.y, (c.r || 26) + 12, true);
    if (clear && S.player && !S.demo && Math.hypot(pt.x - S.player.x, pt.y - S.player.y) < 140) clear = false;
    if (clear && S.traffic){
      for (var ti = 0; ti < S.traffic.length; ti++){
        var oc = S.traffic[ti];
        if (oc !== c && Math.hypot(pt.x - oc.x, pt.y - oc.y) < 92){ clear = false; break; }
      }
    }
    if (clear && S.vehicles){
      for (var vi = 0; vi < S.vehicles.length; vi++){
        var ov = S.vehicles[vi];
        if (Math.hypot(pt.x - ov.x, pt.y - ov.y) < 92){ clear = false; break; }
      }
    }
    if (clear){
      c.dir = ndir; c.roadIdx = nrIdx; c.pos = npos; c.pull = 0;
      c.turn = null; c.planKey = null; c.planDir = null; c.passedKey = null; c.clearedKey = null;
      c.blockedT = 0; c._unstuckTried = false; c.speed = 32;
      var nxy = carLaneXY(c); c.x = nxy.x; c.y = nxy.y;
      c.angle = dirAngle(c.dir); c._ca = Math.cos(c.angle); c._sa = Math.sin(c.angle);
      return true;
    }
  }
  c.blockedT = 0;
  return false;
}

/* ADAPTED from Zone 2 _nudgePedOutOfCar (City ped model). */
function _nudgePedOutOfCar(c){
  if (!S || !S.humans) return;
  var ca = c._ca !== undefined ? c._ca : Math.cos(c.angle || 0);
  var sa = c._sa !== undefined ? c._sa : Math.sin(c.angle || 0);
  var chl = c.hl || 25.5, chw = c.hw || 12.5;
  var rMax = chl + 26;
  for (var hi = 0; hi < S.humans.length; hi++){
    var h = S.humans[hi];
    if (Math.abs(h.x - c.x) > rMax || Math.abs(h.y - c.y) > rMax) continue;
    if (_collideOBB(h.x, h.y, h.r + 3, c.x, c.y, chl, chw, ca, sa)){
      h.x = _colOut.x; h.y = _colOut.y;
      clampWorld(h, h.r);
      /* ADAPTED: City calm peds snap from pAxis/pPos; outbreak peds keep nudged x/y. */
    }
  }
}


/* ADAPTED visible map-edge boundary for City: low concrete barriers with
   yellow bollards across road mouths at B=24, just outside walkable
   EDGE_BOUND=28. Merged into two draw calls. No residential hedge/fence. */
function buildCityBoundary(){
  var B = 24;
  var BARRIER_PAD = 40; /* Studio round-trip port Dec 17: endpoints stop ~40 short of facades */
  var concreteGeos = [], bollardGeos = [];
  function addBarrierSegment(x0, y0, x1, y1){
    var len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 12) return;
    var horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    var mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    var g = new THREE.BoxGeometry((horiz ? len : 14) * SCALE, 0.85, (horiz ? 14 : len) * SCALE);
    g.translate(to3X(mx), 0.425, to3Z(my));
    concreteGeos.push(g);
    var stripe = new THREE.BoxGeometry((horiz ? len : 15) * SCALE, 0.16, (horiz ? 15 : len) * SCALE);
    stripe.translate(to3X(mx), 0.78, to3Z(my));
    bollardGeos.push(stripe);
  }
  function addRoadBollards(cx, cy, horiz){
    for (var off = -50; off <= 50; off += 25){
      var bx = horiz ? cx + off : cx;
      var by = horiz ? cy : cy + off;
      if (inBuildingFootprint(bx, by, BARRIER_PAD)) continue;
      var bg = new THREE.CylinderGeometry(0.14, 0.16, 0.92, 6);
      bg.translate(to3X(bx), 0.46, to3Z(by));
      bollardGeos.push(bg);
    }
  }
  /* [JOHNNY FIVE] Aaron Dec 17: edge barrier must not run through
     buildings flush with the world edge — subtract building footprints
     (and road mouths) from barrier segments; boundary collision
     (EDGE_BOUND clamp) is unchanged, buildings themselves block there. */
  function inBuildingFootprint(x, y, pad){
    for (var i = 0; i < buildings.length; i++){
      var b = buildings[i];
      if (x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad) return true;
    }
    return false;
  }
  function barrierSegments(gaps, lo, hi){
    gaps.sort(function(a, b){ return a[0] - b[0]; });
    var segs = [], cur = lo;
    gaps.forEach(function(g){
      if (g[0] > cur) segs.push([cur, Math.min(g[0], hi)]);
      cur = Math.max(cur, g[1]);
    });
    if (cur < hi) segs.push([cur, hi]);
    return segs;
  }
  [B, WORLD.h - B].forEach(function(ey){
    var gaps = ROAD_XS.map(function(rx){ return [rx - ROAD_HALF - 4, rx + ROAD_HALF + 4]; });
    buildings.forEach(function(b){
      if (b.y - BARRIER_PAD <= ey && ey <= b.y + b.h + BARRIER_PAD) gaps.push([b.x - BARRIER_PAD, b.x + b.w + BARRIER_PAD]);
    });
    barrierSegments(gaps, B, WORLD.w - B).forEach(function(s){ addBarrierSegment(s[0], ey, s[1], ey); });
    ROAD_XS.forEach(function(rx){ if (!inBuildingFootprint(rx, ey, BARRIER_PAD)) addRoadBollards(rx, ey, true); });
  });
  [B, WORLD.w - B].forEach(function(ex){
    var gaps = ROAD_YS.map(function(ry){ return [ry - ROAD_HALF - 4, ry + ROAD_HALF + 4]; });
    buildings.forEach(function(b){
      if (b.x - BARRIER_PAD <= ex && ex <= b.x + b.w + BARRIER_PAD) gaps.push([b.y - BARRIER_PAD, b.y + b.h + BARRIER_PAD]);
    });
    barrierSegments(gaps, B, WORLD.h - B).forEach(function(s){ addBarrierSegment(ex, s[0], ex, s[1]); });
    ROAD_YS.forEach(function(ry){ if (!inBuildingFootprint(ex, ry, BARRIER_PAD)) addRoadBollards(ex, ry, false); });
  });
  var concrete = new THREE.Mesh(
    THREE.BufferGeometryUtils.mergeGeometries(concreteGeos),
    new THREE.MeshLambertMaterial({ color: 0x9aa0a3 }));
  concrete.castShadow = true; concrete.receiveShadow = true;
  concrete.name = 'city-boundary-concrete';
  cityGroup.add(concrete);
  var bollards = new THREE.Mesh(
    THREE.BufferGeometryUtils.mergeGeometries(bollardGeos),
    new THREE.MeshStandardMaterial({ color: 0xe8a825, roughness: 0.45, metalness: 0.35 }));
  bollards.castShadow = true;
  bollards.name = 'city-boundary-bollards';
  cityGroup.add(bollards);
  _cityBoundaryBuilt = true;
}
