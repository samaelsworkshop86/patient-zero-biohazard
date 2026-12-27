// [JOHNNY FIVE] Patient Zero Zone 3 exact Studio export integration.
// Staging only, hidden direct route. Studio GLB/manifests are visuals/data;
// existing central shell + legacy player/zombie builders own gameplay.
(function () {
  'use strict';
  var BASE = 'assets/zone3-export-2026-12-26/';
  var LOCKED = { population: 150, biomassCap: 100, infectRange: 72 * 0.045,
    mutationRange: 72 * 0.045, costs: { infector: 20, runner: 40, mutator: 50, brute: 60 },
    threat: [10, 20, 30, 40], severeConversion: 0.80, sergeantSevereConversion: 0.0825,
    damage: { mp: 4, soldier: 6, sergeant: 7, jeep: 8 },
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
  function audioState() {
    if (window.PZLegacyAudio) window.PZLegacyAudio.setState({
      demo: false, running: !!S && !S.paused && !S.guideOpen, over: !!S && S.over });
  }
  function sfx(name) {
    if (!window.PZLegacyAudio || !window.PZLegacyAudio[name]) return;
    audioState();
    try { window.PZLegacyAudio[name].apply(null, Array.prototype.slice.call(arguments, 1)); }
    catch (e) { /* Audio must never break gameplay. */ }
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
  var ENVIRONMENT_GRADE = { exposure: 1.18, hemi: 1.45, sun: 3.05,
    fill: 0.72, sky: 0x86c6ee, fogNear: 105, fogFar: 240,
    materialLightness: 0.86, materialSaturation: 1.18 };
  function harmonizeEnvironment(root) {
    // Aaron: entire Zone 3 environment darker, everything washed out.
    // Preserve exact exported geometry/design and relative palette; apply
    // one restrained environment-only grade before mergeStaticRoot bakes
    // material color into vertex colors. Textured/vertex-colored materials
    // start white, so their multiplier darkens texture/vertex palette too.
    // Emissive lamps and transparent fence/glass keep authored behavior.
    var graded = new Set();
    root.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      var mats = Array.isArray(o.material) ? o.material : [o.material];
      var meshName = String(o.name || '').toLowerCase();
      mats.forEach(function (m) {
        if (!m || !m.color) return;
        if (!graded.has(m)) {
          graded.add(m);
          var emissive = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01;
          if (!emissive && !m.transparent) {
            var hsl = {}; m.color.getHSL(hsl);
            m.color.setHSL(hsl.h,
              clamp(hsl.s * ENVIRONMENT_GRADE.materialSaturation, 0, 1),
              clamp(hsl.l * ENVIRONMENT_GRADE.materialLightness, 0, 1));
          }
        }
        if (/treecrowns|hedge|foliage|leaves/.test(meshName)) {
          m.roughness = Math.max(m.roughness || 0, 0.9);
          m.flatShading = false;
        }
        m.needsUpdate = true;
      });
    });
    return null;
  }
  function mergedGeometry(geometries) {
    var attrs = ['position', 'normal', 'uv', 'color'];
    if (geometries.some(function (g) { return g.attributes.skinIndex; })) attrs.push('skinIndex', 'skinWeight');
    var total = 0;
    var expanded = geometries.map(function (g) {
      var ng = g.index ? g.toNonIndexed() : g.clone();
      total += ng.attributes.position.count;
      return ng;
    });
    var out = new THREE.BufferGeometry();
    attrs.forEach(function (name) {
      var itemSize = name === 'uv' ? 2 : name.indexOf('skin') === 0 ? 4 : 3;
      var arr = new Float32Array(total * itemSize), offset = 0;
      expanded.forEach(function (g) {
        var a = g.attributes[name];
        for (var i = 0; i < g.attributes.position.count; i++) {
          for (var k = 0; k < itemSize; k++) {
            var v = 0;
            if (a) v = k === 0 ? a.getX(i) : k === 1 ? a.getY(i) : k === 2 ? a.getZ(i) : a.getW(i);
            else if (name === 'color') v = 1;
            else if (name === 'normal' && k === 1) v = 1;
            arr[offset++] = v;
          }
        }
      });
      out.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
    });
    expanded.forEach(function (g) { g.dispose(); });
    out.computeBoundingSphere();
    return out;
  }
  function bakeMaterialColor(geometry, material) {
    var g = geometry.clone();
    var count = g.attributes.position.count;
    var existing = g.attributes.color;
    var colors = new Float32Array(count * 3);
    var c = material && material.color ? material.color : { r: 1, g: 1, b: 1 };
    for (var i = 0; i < count; i++) {
      colors[i * 3] = c.r * (existing ? existing.getX(i) : 1);
      colors[i * 3 + 1] = c.g * (existing ? existing.getY(i) : 1);
      colors[i * 3 + 2] = c.b * (existing ? existing.getZ(i) : 1);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }
  var textureSampleCache = {};
  function bakeSampledMaterialColor(geometry, material) {
    if (!material || !material.map || !material.map.image) return bakeMaterialColor(geometry, material);
    var image = material.map.image;
    var cache = textureSampleCache[material.map.uuid];
    if (!cache) {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = Math.min(256, image.width || 256);
        canvas.height = Math.min(256, image.height || 256);
        var g2 = canvas.getContext('2d', { willReadFrequently: true });
        g2.drawImage(image, 0, 0, canvas.width, canvas.height);
        cache = { width: canvas.width, height: canvas.height,
          data: g2.getImageData(0, 0, canvas.width, canvas.height).data };
      } catch (e) { cache = null; }
      textureSampleCache[material.map.uuid] = cache;
    }
    if (!cache || !geometry.attributes.uv) return bakeMaterialColor(geometry, material);
    var g = geometry.clone();
    var count = g.attributes.position.count, existing = g.attributes.color;
    var colors = new Float32Array(count * 3);
    var c = material.color || { r: 1, g: 1, b: 1 };
    var transform = material.map.matrix;
    for (var i = 0; i < count; i++) {
      var u = g.attributes.uv.getX(i), v = g.attributes.uv.getY(i);
      if (transform) {
        var tu = transform.elements[0] * u + transform.elements[3] * v + transform.elements[6];
        var tv = transform.elements[1] * u + transform.elements[4] * v + transform.elements[7];
        u = tu; v = tv;
      }
      u = ((u % 1) + 1) % 1; v = ((v % 1) + 1) % 1;
      var x = Math.min(cache.width - 1, Math.floor(u * cache.width));
      var y = Math.min(cache.height - 1, Math.floor((1 - v) * cache.height));
      var idx = (y * cache.width + x) * 4;
      for (var k = 0; k < 3; k++) {
        var srgb = cache.data[idx + k] / 255;
        var linear = Math.pow(srgb, 2.2);
        var base = k === 0 ? c.r : k === 1 ? c.g : c.b;
        var old = existing ? (k === 0 ? existing.getX(i) : k === 1 ? existing.getY(i) : existing.getZ(i)) : 1;
        colors[i * 3 + k] = linear * base * old;
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }
  function mergeStaticRoot(root, label, cellSize, sampleTextures, fadeColliders) {
    // Exact geometry/textures, fewer draw calls: bake each material color
    // into vertex colors and merge by texture/transparency/side/emissive.
    root.updateMatrixWorld(true);
    var inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    var meshes = [];
    root.traverse(function (o) { if (o.isMesh) meshes.push(o); });
    var entries = [];
    meshes.forEach(function (mesh) {
      if (mesh.isInstancedMesh) {
        var im = new THREE.Matrix4(), ic = new THREE.Color();
        for (var ii = 0; ii < mesh.count; ii++) {
          mesh.getMatrixAt(ii, im);
          var tint = null;
          if (mesh.instanceColor) { mesh.getColorAt(ii, ic); tint = ic.clone(); }
          entries.push({ mesh: mesh, matrix: im.clone(), tint: tint });
        }
      } else entries.push({ mesh: mesh, matrix: null, tint: null });
    });
    var groups = {};
    entries.forEach(function (entry) {
      var mesh = entry.mesh;
      var mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      // Exported static meshes have one primitive/material each. If a future
      // asset has material groups, leave it untouched rather than corrupt it.
      if (mats.length !== 1 || mesh.geometry.groups.length > 1) return;
      var m = mats[0];
      var emissive = m.emissive ? m.emissive.getHexString() + ':' + (m.emissiveIntensity || 0) : 'none';
      var key = [m.map && !sampleTextures ? m.map.uuid : 'nomap', m.transparent ? 'alpha' : 'opaque',
        m.side, emissive, m.type].join('|');
      if (!groups[key]) groups[key] = { material: m, geometries: [] };
      var g = sampleTextures ? bakeSampledMaterialColor(mesh.geometry, m) : bakeMaterialColor(mesh.geometry, m);
      if (entry.tint && g.attributes.color) {
        for (var ci = 0; ci < g.attributes.color.count; ci++) {
          g.attributes.color.setXYZ(ci,
            g.attributes.color.getX(ci) * entry.tint.r,
            g.attributes.color.getY(ci) * entry.tint.g,
            g.attributes.color.getZ(ci) * entry.tint.b);
        }
      }
      var local = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
      if (entry.matrix) local.multiply(entry.matrix);
      g.applyMatrix4(local);
      if (!cellSize) {
        if (!fadeColliders || !fadeColliders.length) { groups[key].geometries.push(g); return; }
        // Split triangles belonging to a building/HQ detail box into a
        // separate fade mesh. This catches exported HQ antenna/steps/
        // flagpoles/hedges that live in TerrainAndRoads, not Buildings.
        var ng2 = g.index ? g.toNonIndexed() : g;
        var buckets = { normal: [], fade: [] };
        for (var ti2 = 0; ti2 < ng2.attributes.position.count; ti2 += 3) {
          var cx2 = 0, cy2 = 0, cz2 = 0;
          for (var vj2 = 0; vj2 < 3; vj2++) {
            cx2 += ng2.attributes.position.getX(ti2 + vj2) / 3;
            cy2 += ng2.attributes.position.getY(ti2 + vj2) / 3;
            cz2 += ng2.attributes.position.getZ(ti2 + vj2) / 3;
          }
          var inFade = cy2 > 0.12 && fadeColliders.some(function (c) {
            return Math.abs(cx2 - c.cx) <= c.hx + 0.35 &&
              Math.abs(cz2 - c.cz) <= c.hz + 0.35 && cy2 < c.height + 0.35;
          });
          buckets[inFade ? 'fade' : 'normal'].push(ti2);
        }
        ['normal', 'fade'].forEach(function (bucket) {
          var indices = buckets[bucket]; if (!indices.length) return;
          var part = new THREE.BufferGeometry();
          ['position', 'normal', 'uv', 'color'].forEach(function (name) {
            var a = ng2.attributes[name], itemSize = name === 'uv' ? 2 : 3;
            var arr = new Float32Array(indices.length * 3 * itemSize), off = 0;
            indices.forEach(function (vi) {
              for (var vj = 0; vj < 3; vj++) for (var k = 0; k < itemSize; k++) {
                arr[off++] = !a ? (name === 'color' ? 1 : 0) :
                  k === 0 ? a.getX(vi + vj) : k === 1 ? a.getY(vi + vj) : a.getZ(vi + vj);
              }
            });
            part.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
          });
          var partKey = bucket === 'fade' ? key + '|z3fade' : key;
          if (!groups[partKey]) groups[partKey] = { material: m, geometries: [], z3Fade: bucket === 'fade' };
          groups[partKey].geometries.push(part);
        });
        if (ng2 !== g) ng2.dispose(); g.dispose(); return;
      }
      var ng = g.index ? g.toNonIndexed() : g;
      var cells = {};
      for (var ti = 0; ti < ng.attributes.position.count; ti += 3) {
        var cx = (ng.attributes.position.getX(ti) + ng.attributes.position.getX(ti + 1) + ng.attributes.position.getX(ti + 2)) / 3;
        var cz = (ng.attributes.position.getZ(ti) + ng.attributes.position.getZ(ti + 1) + ng.attributes.position.getZ(ti + 2)) / 3;
        var cell = Math.floor(cx / cellSize) + ':' + Math.floor(cz / cellSize);
        if (!cells[cell]) cells[cell] = [];
        cells[cell].push(ti);
      }
      Object.keys(cells).forEach(function (cell) {
        var indices = cells[cell];
        var part = new THREE.BufferGeometry();
        ['position', 'normal', 'uv', 'color'].forEach(function (name) {
          var a = ng.attributes[name], itemSize = name === 'uv' ? 2 : 3;
          var arr = new Float32Array(indices.length * 3 * itemSize), off = 0;
          indices.forEach(function (vi) {
            for (var vj = 0; vj < 3; vj++) {
              for (var k = 0; k < itemSize; k++) {
                arr[off++] = !a ? (name === 'color' ? 1 : 0) :
                  k === 0 ? a.getX(vi + vj) : k === 1 ? a.getY(vi + vj) : a.getZ(vi + vj);
              }
            }
          });
          part.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
        });
        var cellKey = key + '|cell:' + cell;
        if (!groups[cellKey]) groups[cellKey] = { material: m, geometries: [] };
        groups[cellKey].geometries.push(part);
      });
      if (ng !== g) ng.dispose(); g.dispose();
    });
    var merged = new THREE.Group();
    merged.name = label || root.name;
    Object.keys(groups).forEach(function (key) {
      var group = groups[key];
      var material = group.material.clone();
      material.color.setRGB(1, 1, 1);
      if (sampleTextures) material.map = null;
      material.vertexColors = true;
      material.roughness = Math.max(material.roughness || 0, 0.72);
      material.metalness = Math.min(material.metalness || 0, 0.18);
      var mesh = new THREE.Mesh(mergedGeometry(group.geometries), material);
      mesh.receiveShadow = false; mesh.castShadow = false;
      mesh.userData.z3Fade = !!group.z3Fade;
      mesh.frustumCulled = !!cellSize;
      merged.add(mesh);
      group.geometries.forEach(function (g) { g.dispose(); });
    });
    return merged;
  }
  function clusterColliders(root, nodeName, radius, height, kind) {
    var node = null;
    root.traverse(function (o) { if (o.name === nodeName) node = o; });
    if (!node || !node.geometry || !node.geometry.attributes.position) return [];
    node.updateMatrixWorld(true);
    var cells = {};
    var v = new THREE.Vector3();
    function addPoint(x, z) {
      var key = Math.round(x / 2) + ':' + Math.round(z / 2);
      if (!cells[key]) cells[key] = { x: 0, z: 0, n: 0 };
      cells[key].x += x; cells[key].z += z; cells[key].n++;
    }
    if (node.isInstancedMesh) {
      var im = new THREE.Matrix4();
      for (var ii = 0; ii < node.count; ii++) {
        node.getMatrixAt(ii, im);
        v.setFromMatrixPosition(im).applyMatrix4(node.matrixWorld);
        addPoint(v.x, v.z);
      }
    } else {
      var pos = node.geometry.attributes.position;
      for (var i = 0; i < pos.count; i += 3) {
        v.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld);
        addPoint(v.x, v.z);
      }
    }
    return Object.keys(cells).map(function (key, i) {
      var c = cells[key];
      return { id: 'derived_' + kind + '_' + i, kind: kind,
        cx: c.x / c.n, cz: c.z / c.n, hx: radius, hz: radius, height: height };
    });
  }

  function hedgeColliders(root) {
    // Export has no hedge colliders/nodes: hedges/shrubs are green
    // vertex-colored boxes merged into BuildingsAndFences batches.
    // Derive exact component AABBs so every role paths around them.
    var out = [], seen = {};
    root.updateMatrixWorld(true);
    root.traverse(function (o) {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position ||
          !o.geometry.attributes.color) return;
      var pos = o.geometry.attributes.position, col = o.geometry.attributes.color;
      var tris = [];
      for (var t = 0; t + 2 < pos.count; t += 3) {
        var r = col.getX(t), g = col.getY(t), b = col.getZ(t);
        if (g > 0.04 && g > r * 1.35 && g > b * 1.8) tris.push(t);
      }
      if (!tris.length) return;
      var parent = {}, v = new THREE.Vector3(), verts = {};
      tris.forEach(function (t) { parent[t] = t; });
      function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
      tris.forEach(function (t) {
        for (var k = 0; k < 3; k++) {
          v.fromBufferAttribute(pos, t + k).applyMatrix4(o.matrixWorld);
          var key = v.x.toFixed(3) + ':' + v.y.toFixed(3) + ':' + v.z.toFixed(3);
          if (verts[key] !== undefined) {
            var a = find(t), bb = find(verts[key]);
            if (a !== bb) parent[bb] = a;
          } else verts[key] = t;
        }
      });
      var comps = {};
      tris.forEach(function (t) { var rootId = find(t); (comps[rootId] = comps[rootId] || []).push(t); });
      Object.keys(comps).forEach(function (id) {
        var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        comps[id].forEach(function (t) {
          for (var k = 0; k < 3; k++) {
            v.fromBufferAttribute(pos, t + k).applyMatrix4(o.matrixWorld);
            mn[0] = Math.min(mn[0], v.x); mn[1] = Math.min(mn[1], v.y); mn[2] = Math.min(mn[2], v.z);
            mx[0] = Math.max(mx[0], v.x); mx[1] = Math.max(mx[1], v.y); mx[2] = Math.max(mx[2], v.z);
          }
        });
        var w = mx[0] - mn[0], h = mx[1] - mn[1], d = mx[2] - mn[2];
        if (mn[1] > 0.12 || h < 0.45 || h > 1.65 || w < 0.75 || d < 0.45) return;
        var cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;
        var key = [cx, cz, w, d].map(function (x) { return x.toFixed(2); }).join(':');
        if (seen[key]) return; seen[key] = true;
        out.push({ id: 'derived_hedge_' + out.length, kind: 'hedge',
          cx: cx, cz: cz, hx: w / 2, hz: d / 2, height: mx[1] });
      });
    });
    return out;
  }
  function findNamedNode(root, name) {
    var found = null;
    root.traverse(function (o) { if (!found && o.name === name) found = o; });
    return found;
  }
  function restyleExportedTrees(root) {
    // Aaron corrections: round Zone 2 crowns, clearly visible brown wooden
    // trunks, and no trees in the cement parking lot behind HQ. The four
    // exported z=-35 parking-lot trees move to grass beside the south gate;
    // count stays 24 and colliders/nav are derived after relocation.
    var count = 0, crownMesh = null, trunkMesh = null;
    root.traverse(function (o) {
      if (!o.isMesh) return;
      if (/Props_TreeCrowns/.test(o.name || '')) {
        crownMesh = o; count = o.isInstancedMesh ? o.count : 1;
        if (o.geometry) o.geometry.dispose();
        var crown = new THREE.SphereGeometry(1.0, 20, 14);
        crown.scale(1, 1.15, 1); crown.translate(0, 2.25, 0);
        o.geometry = crown;
        o.material = new THREE.MeshLambertMaterial({ color: 0x3f6b2e });
      } else if (/Props_TreeTrunks/.test(o.name || '')) {
        trunkMesh = o;
        if (o.geometry) o.geometry.dispose();
        var trunk = new THREE.CylinderGeometry(0.15, 0.20, 1.45, 10);
        trunk.clearGroups(); // mergeStaticRoot skips multi-group geometry; this dropped every trunk
        trunk.translate(0, 0.725, 0);
        o.geometry = trunk;
        o.material = new THREE.MeshLambertMaterial({ color: 0x59422f });
      }
    });
    var destinations = [[-24, 57], [24, 57], [-22, 64], [22, 64]], moved = 0;
    var placements = [];
    if (crownMesh && crownMesh.isInstancedMesh) {
      var matrix = new THREE.Matrix4(), pos = new THREE.Vector3(),
        quat = new THREE.Quaternion(), scale = new THREE.Vector3();
      for (var i = 0; i < crownMesh.count; i++) {
        crownMesh.getMatrixAt(i, matrix); matrix.decompose(pos, quat, scale);
        if (pos.z < -32 && Math.abs(pos.x) <= 40 && moved < destinations.length) {
          pos.x = destinations[moved][0]; pos.z = destinations[moved][1]; moved++;
          matrix.compose(pos, quat, scale);
          crownMesh.setMatrixAt(i, matrix);
          if (trunkMesh && trunkMesh.isInstancedMesh) trunkMesh.setMatrixAt(i, matrix);
        }
        placements.push({ x: +pos.x.toFixed(2), z: +pos.z.toFixed(2) });
      }
      crownMesh.instanceMatrix.needsUpdate = true;
      if (trunkMesh && trunkMesh.isInstancedMesh) trunkMesh.instanceMatrix.needsUpdate = true;
    }
    return { count: count, placements: placements, relocatedFromParkingLot: moved };
  }
  function makeBuildingFadeUniforms() {
    var boxes = [], meta = [];
    for (var i = 0; i < 12; i++) {
      boxes.push(new THREE.Vector4(0, 0, -1, -1));
      meta.push(new THREE.Vector2(1, 0));
    }
    return { boxes: { value: boxes }, meta: { value: meta } };
  }
  function patchBuildingFadeMaterial(material, uniforms) {
    material.transparent = true;
    material.onBeforeCompile = function (shader) {
      shader.uniforms.uZ3FadeBox = uniforms.boxes;
      shader.uniforms.uZ3FadeMeta = uniforms.meta;
      shader.vertexShader = 'varying vec3 vZ3World;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        'vZ3World = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
      shader.fragmentShader = 'varying vec3 vZ3World;\nuniform vec4 uZ3FadeBox[12];\nuniform vec2 uZ3FadeMeta[12];\n' +
        shader.fragmentShader.replace('#include <color_fragment>', [
          '#include <color_fragment>',
          'float z3Fade = 1.0;',
          'for (int z3i = 0; z3i < 12; z3i++) {',
          '  vec4 z3b = uZ3FadeBox[z3i]; vec2 z3m = uZ3FadeMeta[z3i];',
          '  if (z3m.y > 0.0 && vZ3World.y > 0.12 && vZ3World.y < z3m.y &&',
          '      abs(vZ3World.x - z3b.x) <= z3b.z && abs(vZ3World.z - z3b.y) <= z3b.w)',
          '    z3Fade = min(z3Fade, z3m.x);',
          '}',
          'diffuseColor.a *= z3Fade;'
        ].join('\n'));
    };
    material.customProgramCacheKey = function () { return 'z3-building-fade-v3-transparent'; };
    return material;
  }
  function makeHumanoidGeometry(bodyColor, legColor, headColor, armsForward, armed) {
    function part(geo, color, x, y, z, rx, rz) {
      var mat = new THREE.MeshStandardMaterial({ color: color });
      var g = bakeMaterialColor(geo, mat);
      var m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, 0, rz || 0));
      m.setPosition(x, y, z); g.applyMatrix4(m); mat.dispose();
      return g;
    }
    var parts = [
      part(new THREE.BoxGeometry(0.42, 0.72, 0.24), bodyColor, 0, 1.02, 0),
      part(new THREE.BoxGeometry(0.28, 0.32, 0.28), headColor, 0, 1.58, 0),
      armsForward ?
        part(new THREE.BoxGeometry(0.11, 0.11, 0.62), bodyColor, -0.29, 1.28, 0.31) :
        part(new THREE.BoxGeometry(0.11, 0.58, 0.11), bodyColor, -0.29, 1.02, 0, 0, 0.18),
      armsForward ?
        part(new THREE.BoxGeometry(0.11, 0.11, 0.62), bodyColor, 0.29, 1.28, 0.31) :
        part(new THREE.BoxGeometry(0.11, 0.58, 0.11), bodyColor, 0.29, 1.02, 0, 0, -0.18),
      part(new THREE.BoxGeometry(0.13, 0.72, 0.13), legColor, -0.11, 0.42, 0.03, 0.12),
      part(new THREE.BoxGeometry(0.13, 0.72, 0.13), legColor, 0.11, 0.42, -0.03, -0.12),
      part(new THREE.BoxGeometry(0.34, 0.09, 0.34), legColor, 0, 1.78, 0),
      part(new THREE.BoxGeometry(0.36, 0.42, 0.05), armed ? legColor : bodyColor, 0, 1.08, 0.145),
      armed ? part(new THREE.BoxGeometry(0.07, 0.07, 0.58), 0x222222, 0.18, 1.18, 0.34) :
        part(new THREE.BoxGeometry(0.10, 0.10, 0.10), headColor, 0.29, 0.72, 0.02),
      part(new THREE.BoxGeometry(0.16, 0.09, 0.28), 0x2b241c, -0.11, 0.045, 0.06),
      part(new THREE.BoxGeometry(0.16, 0.09, 0.28), 0x2b241c, 0.11, 0.045, -0.02)
    ];
    var out = mergedGeometry(parts);
    parts.forEach(function (g) { g.dispose(); });
    return out;
  }
  function mergeCharacterRoot(root) {
    root.updateMatrixWorld(true);
    var skinned = [], rigid = [], skeleton = null;
    root.traverse(function (o) {
      if (o.isSkinnedMesh) { skinned.push(o); skeleton = o.skeleton; }
      else if (o.isMesh && o.visible) rigid.push(o);
    });
    if (!skeleton || skinned.length + rigid.length <= 2) return root;
    var groups = {};
    function addGeometry(geometry, material, preserveMap) {
      var key = [material.map && preserveMap ? material.map.uuid : 'nomap', material.transparent ? 'alpha' : 'opaque',
        material.side, material.type].join('|');
      if (!groups[key]) groups[key] = { material: material, geometries: [] };
      groups[key].geometries.push(geometry);
    }
    skinned.forEach(function (mesh) {
      var mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      // GLB loader creates one mesh per primitive; material groups are not
      // expected. Bail out by returning original root if that changes.
      if (mats.length !== 1) return;
      addGeometry(bakeSampledMaterialColor(mesh.geometry, mats[0]), mats[0], false);
    });
    var inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    rigid.forEach(function (mesh) {
      var ancestor = mesh.parent, jointIndex = -1;
      while (ancestor && ancestor !== root) {
        jointIndex = skeleton.bones.indexOf(ancestor);
        if (jointIndex >= 0) break;
        ancestor = ancestor.parent;
      }
      if (jointIndex < 0) return;
      var mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (mats.length !== 1) return;
      var preserveMap = /Badge/.test(mesh.name || '');
      var g = preserveMap ? bakeMaterialColor(mesh.geometry, mats[0]) : bakeSampledMaterialColor(mesh.geometry, mats[0]);
      var local = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
      g.applyMatrix4(local);
      var count = g.attributes.position.count;
      var skinIndex = new Float32Array(count * 4), skinWeight = new Float32Array(count * 4);
      for (var i = 0; i < count; i++) { skinIndex[i * 4] = jointIndex; skinWeight[i * 4] = 1; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
      addGeometry(g, mats[0], preserveMap);
    });
    skinned.concat(rigid).forEach(function (mesh) {
      if (mesh.parent) mesh.parent.remove(mesh);
    });
    Object.keys(groups).forEach(function (key) {
      var group = groups[key];
      var material = group.material.clone();
      material.color.setRGB(1, 1, 1); if (key.indexOf('nomap|') === 0) material.map = null; material.vertexColors = true;
      var mesh = new THREE.SkinnedMesh(mergedGeometry(group.geometries), material);
      mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false;
      root.add(mesh); mesh.bind(skeleton);
      group.geometries.forEach(function (g) { g.dispose(); });
    });
    return root;
  }
  function splitMpSuvCrew(root) {
    // Studio exported MP SUV occupants baked into MP_SUV_Body (no crew node):
    // heads/caps/torsos/vests/badges/arms/hands are separate connected
    // components inside the cabin. Separate those exact triangles into a
    // crew mesh so they are visible before deploy and hidden after exit or
    // infection, instead of leaving ghost occupants in an empty SUV.
    var bodyNode = findNamedNode(root, 'MP_SUV_Body');
    var body = null;
    if (bodyNode) bodyNode.traverse(function (o) { if (!body && o.isMesh) body = o; });
    if (!body || !body.geometry || !body.geometry.attributes.position ||
        !body.geometry.attributes.color) return null;
    var geo = body.geometry.index ? body.geometry.toNonIndexed() : body.geometry;
    var pos = geo.attributes.position, col = geo.attributes.color;
    var bodyTris = [], crewTris = [];
    function near(v, target) { return Math.abs(v - target) < 0.035; }
    for (var t = 0; t < pos.count; t += 3) {
      var cx = 0, cy = 0, cz = 0, cr = 0, cg = 0, cb = 0;
      for (var k = 0; k < 3; k++) {
        cx += pos.getX(t + k) / 3; cy += pos.getY(t + k) / 3; cz += pos.getZ(t + k) / 3;
        cr += col.getX(t + k) / 3; cg += col.getY(t + k) / 3; cb += col.getZ(t + k) / 3;
      }
      // GLB loader linearizes vertex colors, so classify by hue family,
      // not the authored sRGB literals. Spatial cabin bounds exclude seats
      // (z<0.02), dashboard (z>0.66) and steering wheel (black, z>0.42).
      var skin = cr > 0.35 && cr > cg * 1.35 && cg > cb * 1.25;
      var navy = cb > cr * 1.8 && cb > cg * 1.25 && cb > 0.008;
      var black = cr < 0.035 && cg < 0.035 && cb < 0.045;
      var badgeWhite = cr > 0.65 && cg > 0.65 && cb > 0.65;
      var occupant = Math.abs(cx) < 0.65 && cy > 0.90 && cz > 0.02 && cz < 0.60 &&
        (skin || navy || ((black || badgeWhite) && cz < 0.42));
      var windowTint = black || navy ||
        (Math.max(cr, cg, cb) < 0.38 && cb >= cr * 0.9 && cg >= cr * 0.75);
      var bakedWindow = !occupant && cy > 1.04 && cy < 1.66 &&
        cz > -0.55 && cz < 0.68 && windowTint &&
        (Math.abs(cx) > 0.52 || cz > 0.46 || cz < -0.28);
      if (occupant) crewTris.push(t);
      else if (!bakedWindow) bodyTris.push(t);
    }
    if (!crewTris.length || !bodyTris.length) return null;
    function subset(tris) {
      var out = new THREE.BufferGeometry();
      ['position', 'normal', 'uv', 'color'].forEach(function (name) {
        var a = geo.attributes[name]; if (!a) return;
        var arr = new Float32Array(tris.length * 3 * a.itemSize), off = 0;
        tris.forEach(function (start) {
          for (var v = 0; v < 3; v++) for (var c = 0; c < a.itemSize; c++)
            arr[off++] = c === 0 ? a.getX(start + v) : c === 1 ? a.getY(start + v) :
              c === 2 ? a.getZ(start + v) : a.getW(start + v);
        });
        out.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize));
      });
      out.computeBoundingSphere();
      return out;
    }
    var crewGeo = subset(crewTris);
    body.geometry = subset(bodyTris);
    if (geo !== body.geometry && geo !== crewGeo) geo.dispose();
    // Exact occupant geometry/colors; unlit material so the real crew is
    // actually readable through the tinted glass (standard material rendered
    // as black silhouettes inside the cabin).
    var crewMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 2.1, 2.1), vertexColors: true, transparent: false, opacity: 1, depthTest: true, depthWrite: true, side: THREE.DoubleSide });
    var crew = new THREE.Mesh(crewGeo, crewMat);
    crew.name = 'MP_SUV_Crew_Separated'; crew.renderOrder = 2; crew.position.set(0, 0.16, 0); crew.scale.set(1.35, 1, 1); crew.frustumCulled = false;
    crew.userData.triangles = crewTris.length;
    return crew;
  }
  function mergeRigMeshes(root) {
    // Convert the exact legacy articulated builder to merged SkinnedMeshes.
    // Existing animated groups become bones, so animatePerson/MutatorCtrl
    // keep driving the same hierarchy; only draw-call count changes.
    root.updateMatrixWorld(true);
    var bones = [], meshes = [];
    root.traverse(function (o) {
      if (o !== root && o.isGroup) bones.push(o);
      if (o.isMesh && o.visible && o.material && !Array.isArray(o.material)) meshes.push(o);
    });
    if (!bones.length || meshes.length < 4) return root;
    var animatedMats = [root.userData.veinMat, root.userData.backNeckVeinMat,
      root.userData.sacMat, root.userData.crackMat].filter(Boolean);
    var inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    var groups = {};
    meshes.forEach(function (mesh) {
      var ancestor = mesh.parent, boneIndex = -1;
      while (ancestor && ancestor !== root) {
        boneIndex = bones.indexOf(ancestor);
        if (boneIndex >= 0) break;
        ancestor = ancestor.parent;
      }
      if (boneIndex < 0) return;
      var m = mesh.material;
      var animated = animatedMats.indexOf(m) >= 0;
      var key = animated ? 'animated:' + m.uuid :
        [m.map ? m.map.uuid : 'nomap', m.transparent ? 'alpha' : 'opaque',
          m.emissive ? m.emissive.getHexString() : 'none'].join('|');
      if (!groups[key]) groups[key] = { material: m, animated: animated, geometries: [] };
      var g = animated ? mesh.geometry.clone() : bakeSampledMaterialColor(mesh.geometry, m);
      if (animated && !g.attributes.color) {
        var cc = new Float32Array(g.attributes.position.count * 3).fill(1);
        g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
      }
      var local = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
      g.applyMatrix4(local);
      var count = g.attributes.position.count;
      var skinIndex = new Float32Array(count * 4), skinWeight = new Float32Array(count * 4);
      for (var i = 0; i < count; i++) { skinIndex[i * 4] = boneIndex; skinWeight[i * 4] = 1; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
      groups[key].geometries.push(g);
    });
    meshes.forEach(function (mesh) { if (mesh.parent) mesh.parent.remove(mesh); });
    var skeleton = new THREE.Skeleton(bones);
    Object.keys(groups).forEach(function (key) {
      var group = groups[key];
      var material = group.material.clone();
      if (!group.animated) {
        material.color.setRGB(1, 1, 1);
        if (key.indexOf('nomap|') === 0) material.map = null;
      }
      material.vertexColors = true;
      var mesh = new THREE.SkinnedMesh(mergedGeometry(group.geometries), material);
      mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false;
      root.add(mesh); mesh.bind(skeleton);
      group.geometries.forEach(function (g) { g.dispose(); });
      if (group.animated) {
        ['veinMat', 'backNeckVeinMat', 'sacMat', 'crackMat'].forEach(function (name) {
          if (root.userData[name] === group.material) root.userData[name] = material;
        });
      }
    });
    return root;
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
    // Endgame FPS: counts() was a full 150-record scan called per zombie,
    // human, combat and HUD update. Cache until a state/role change.
    if (S && S.countsCache) return S.countsCache;
    var c = { unarmed: 0, mp: 0, soldier: 0, sergeant: 0, humans: 0, infected: 0, dead: 0 };
    if (!S) return c;
    S.records.forEach(function (r) {
      if (r.state === 'human') { c[r.role]++; c.humans++; }
      else if (r.state === 'infected') c.infected++;
      else c.dead++;
    });
    S.countsCache = c;
    return c;
  }
  function invalidateCounts() { if (S) S.countsCache = null; }
  var THREAT_LABELS = ['Calm', 'Moderate', 'High', 'Moderately High', 'Severe'];
  function threatLevel() {
    var n = counts().infected;
    return n >= 40 ? 4 : n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0;
  }
  function threatLabel() { return THREAT_LABELS[threatLevel()]; }
  function bioValue(role, elite) {
    if (role === 'unarmed') return elite ? 2 : 1;
    if (role === 'mp') return elite ? 4 : 3;
    return elite ? 6 : 5;
  }
  function nearbyColliders(x, z) {
    if (!S.colliderGrid) return S.colliders;
    var key = Math.floor((x + 110) / 10) + ':' + Math.floor((z + 80) / 10);
    return S.colliderGrid[key] || [];
  }
  function blocked(x, z, r) {
    if (x < -105.75 + r || x > 105.75 - r || z < -75.825 + r || z > 75.825 - r) return true;
    var near = nearbyColliders(x, z);
    for (var i = 0; i < near.length; i++) {
      var c = near[i];
      if (Math.abs(x - c.cx) < c.hx + r && Math.abs(z - c.cz) < c.hz + r) return true;
    }
    if (S.vehicles) {
      for (var j = 0; j < S.vehicles.length; j++) {
        var v = S.vehicles[j];
        var dx = x - v.x, dz = z - v.z;
        var sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
        var localX = dx * cos - dz * sin, localZ = dx * sin + dz * cos;
        if (Math.abs(localX) < 0.95 + r && Math.abs(localZ) < 1.65 + r) return true;
      }
    }
    if (Math.hypot(x - 78, z + 60) < 4.2 + r) return true; // static helicopter
    return false;
  }
  function addTracer(x1, z1, x2, z2) {
    // Retained name for old hooks/tests; combat now spawns real projectiles.
    if (!S.tracers) return;
    var i = S.tracerCursor++ % 48;
    var a = S.tracerPositions;
    a[i * 6] = x1; a[i * 6 + 1] = 1.35; a[i * 6 + 2] = z1;
    a[i * 6 + 3] = x2; a[i * 6 + 4] = 1.1; a[i * 6 + 5] = z2;
    S.tracerLife[i] = 0.09;
    S.tracers.geometry.attributes.position.needsUpdate = true;
  }
  // Exact Zones 1/2 spawnShot/updateProjectiles, converted once from
  // design units to metres: MP sphere 430u/s, soldier box 500u/s,
  // jeep MG box 530u/s; life .85/1.05s; hit radius target 11u + 4u.
  function spawnProjectile(x, z, tx, tz, dmg, kind, hitChance) {
    if (!S.projectiles) S.projectiles = [];
    var dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz) || 1;
    var dir = Math.atan2(dz, dx);
    // Preserve prior Zone 3 accuracy as angular spread: a missed round
    // visibly passes beside the target instead of hitscan vanishing.
    if (rng() >= hitChance) dir += (rng() < 0.5 ? -1 : 1) *
      Math.atan2(1.15 + rng() * 0.9, Math.max(2, d));
    var speedUnits = kind === 'mg' ? 530 : kind === 'mil' ? 500 : 430;
    var speed = speedUnits * 0.045;
    var shot = { x: x, z: z, ox: x, oz: z, vx: Math.cos(dir) * speed,
      vz: Math.sin(dir) * speed, dmg: dmg, kind: kind, dir: dir,
      life: kind === 'mg' ? 1.05 : kind === 'mil' ? 0.85 : 0.85,
      y: kind === 'mg' ? 1.45 : 1.15 };
    if (S.projectiles.length >= 96) S.projectiles.shift();
    S.projectiles.push(shot);
    if (kind !== 'police')
      burstParticles(x + Math.cos(dir) * 16 * 0.045,
        z + Math.sin(dir) * 16 * 0.045,
        kind === 'mg' ? 0xff9f38 : 0xffb347, kind === 'mg' ? 3 : 2);
    S.projectileStats = S.projectileStats || { spawned: 0, impacts: 0, wallHits: 0 };
    S.projectileStats.spawned++;
    return shot;
  }
  function updateProjectiles(dt) {
    if (!S.projectiles) S.projectiles = [];
    for (var i = S.projectiles.length - 1; i >= 0; i--) {
      var s = S.projectiles[i], px = s.x, pz = s.z;
      s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
      var hit = s.life <= 0;
      if (!hit && !losClear(px, pz, s.x, s.z)) {
        burstParticles(px, pz, 0xd8cfc2, 2); hit = true;
        if (S.projectileStats) S.projectileStats.wallHits++;
      }
      if (!hit && Math.hypot(s.x - S.player.x, s.z - S.player.z) < 15 * 0.045) {
        S.shotsHit++; damageTarget(S.player, s.dmg, s.ox, s.oz); hit = true;
      }
      if (!hit) {
        var infected = S.infectedList || S.records;
        for (var j = 0; j < infected.length; j++) {
          var z = infected[j];
          if (z.state !== 'infected') continue;
          if (Math.hypot(s.x - z.x, s.z - z.z) < 15 * 0.045) {
            S.shotsHit++; damageTarget(z, s.dmg, s.ox, s.oz); hit = true; break;
          }
        }
      }
      if (hit) {
        if (S.projectileStats) S.projectileStats.impacts++;
        S.projectiles.splice(i, 1);
      }
    }
    syncProjectileMeshes();
  }
  function syncProjectileMeshes() {
    if (!S.projectileMeshes) return;
    var counts = { police: 0, mil: 0, mg: 0 };
    if (!S._shotM4) {
      S._shotM4 = new THREE.Matrix4(); S._shotQ = new THREE.Quaternion();
      S._shotP = new THREE.Vector3(); S._shotS = new THREE.Vector3(1, 1, 1);
      S._shotAxis = new THREE.Vector3(0, 1, 0);
    }
    (S.projectiles || []).forEach(function (s) {
      var mesh = S.projectileMeshes[s.kind] || S.projectileMeshes.police;
      var idx = counts[s.kind] || 0;
      if (idx >= 96) return;
      S._shotQ.setFromAxisAngle(S._shotAxis, -s.dir);
      S._shotP.set(s.x, s.y, s.z);
      S._shotM4.compose(S._shotP, S._shotQ, S._shotS);
      mesh.setMatrixAt(idx, S._shotM4);
      counts[s.kind] = idx + 1;
    });
    Object.keys(S.projectileMeshes).forEach(function (kind) {
      S.projectileMeshes[kind].count = counts[kind] || 0;
      S.projectileMeshes[kind].visible = S.projectileMeshes[kind].count > 0;
      S.projectileMeshes[kind].instanceMatrix.needsUpdate = true;
    });
  }
  function updateDamageDirection() {
    if (!S || !S.hud) return;
    var wrap = hudEl('#z3-dmg-dir'), arrow = hudEl('#z3-dmg-arrow');
    if (!wrap || !arrow) return;
    if (S.over || S.paused || S.guideOpen || !(S.dmgDirT > 0)) {
      wrap.style.opacity = '0'; S.dmgDirOpacity = 0; return;
    }
    // Exact Zones 1/2 render math. Third person: screen x=east, y=south.
    // First person: rotate into player forward/right space.
    var ddx = S.dmgDirX - S.player.x, ddz = S.dmgDirZ - S.player.z;
    var sx, sy;
    if (S.viewMode === 'fp') {
      var fwd = ddx * Math.sin(S.player.yaw) + ddz * Math.cos(S.player.yaw);
      var rgt = -ddx * Math.cos(S.player.yaw) + ddz * Math.sin(S.player.yaw);
      sx = rgt; sy = -fwd;
    } else { sx = ddx; sy = ddz; }
    var len = Math.hypot(sx, sy) || 1, ux = sx / len, uy = sy / len;
    var rx = Math.min(240, window.innerWidth * 0.34);
    var ry = Math.min(180, window.innerHeight * 0.32);
    var rot = Math.atan2(ux, -uy);
    arrow.style.transform = 'translate(' + (ux * rx).toFixed(1) + 'px,' +
      (uy * ry).toFixed(1) + 'px) rotate(' + rot.toFixed(3) + 'rad)';
    S.dmgDirOpacity = Math.min(1, S.dmgDirT / 0.36);
    S.dmgDirScreen = { x: +(ux * rx).toFixed(1), y: +(uy * ry).toFixed(1),
      rotation: +rot.toFixed(3) };
    wrap.style.opacity = S.dmgDirOpacity.toFixed(3);
  }
  function endgameCleanup() {
    var c = counts();
    S.endgameActive = c.humans > 0 && c.humans <= 15;
    if (!S.endgameActive) {
      S.endgameDeployedVehicles = S.endgameDeployedVehicles || 0;
      return;
    }
    if (!S.endgameStartedAt) S.endgameStartedAt = S.simT;
    // Reserved Sergeants can never be the invisible last humans.
    if (S.records.some(function (r) {
      return r.state === 'human' && isReservedSergeant(r);
    })) deploySergeants('endgame-cleanup');
    // Every occupied vehicle puts its crew on foot, staggered so the
    // player/zombies meet reachable people instead of a driving soft-lock.
    var occupied = S.vehicles.filter(function (v) {
      return !v.wrecked && vehicleCrew(v).length > 0;
    });
    occupied.forEach(function (v, i) {
      if (v.endgameDeployAt === undefined)
        v.endgameDeployAt = S.simT + 0.25 + i * 0.35;
      v.activePatrol = false; v.speed = 0;
      if (S.simT >= v.endgameDeployAt) {
        if (deployVehicleCrew(v) > 0)
          S.endgameDeployedVehicles = (S.endgameDeployedVehicles || 0) + 1;
      } else {
        v.deploying = true;
        v.deployT = Math.max(0.05, v.endgameDeployAt - S.simT);
      }
    });
    // Armed last humans hunt instead of hiding; unarmed flee logic and
    // zombie distributed targeting already make them reachable.
    S.records.forEach(function (r) {
      if (r.state === 'human' && !r.inVehicle && r.role !== 'unarmed')
        r.deployedChase = true;
    });
  }
  function syncLastHumanMarkers() {
    if (!S.lastHumanMarkers) return;
    var n = 0;
    if (S.endgameActive && !S.player.overview) {
      if (!S._markerM4) {
        S._markerM4 = new THREE.Matrix4(); S._markerQ = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
        S._markerP = new THREE.Vector3(); S._markerS = new THREE.Vector3(1, 1, 1);
      }
      var pulse = 1 + Math.sin(S.simT * 5) * 0.12;
      S._markerS.set(pulse, pulse, pulse);
      S.records.forEach(function (r) {
        if (r.state !== 'human' || n >= 15) return;
        var v = r.inVehicle ? vehicleById(r.vehicleId) : null;
        S._markerP.set(v ? v.x : r.x, 2.35, v ? v.z : r.z);
        S._markerM4.compose(S._markerP, S._markerQ, S._markerS);
        S.lastHumanMarkers.setMatrixAt(n++, S._markerM4);
      });
    }
    S.lastHumanMarkers.count = n;
    S.lastHumanMarkers.visible = n > 0;
    S.lastHumanMarkers.instanceMatrix.needsUpdate = true;
    S.lastHumanMarkerCount = n;
  }
  function moveEntity(e, dx, dz, speed, dt, radius) {
    var nx = e.x + dx * speed * dt, nz = e.z + dz * speed * dt, moved = false;
    if (!blocked(nx, e.z, radius)) { e.x = nx; moved = true; }
    if (!blocked(e.x, nz, radius)) { e.z = nz; moved = true; }
    return moved;
  }
  function segmentHitsBox(x1, z1, x2, z2, c, pad) {
    var dx = x2 - x1, dz = z2 - z1, t0 = 0, t1 = 1;
    function slab(start, delta, lo, hi) {
      if (Math.abs(delta) < 1e-9) return start >= lo && start <= hi;
      var ta = (lo - start) / delta, tb = (hi - start) / delta;
      if (ta > tb) { var tmp = ta; ta = tb; tb = tmp; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      return t0 <= t1;
    }
    return slab(x1, dx, c.cx - c.hx - pad, c.cx + c.hx + pad) &&
      slab(z1, dz, c.cz - c.hz - pad, c.cz + c.hz + pad) && t1 > 0.02 && t0 < 0.98;
  }
  function losClear(x1, z1, x2, z2) {
    // Analytic segment-AABB (was 13 samples x every collider per shot).
    for (var j = 0; j < S.colliders.length; j++) {
      var c = S.colliders[j];
      if (c.height < 2.2) continue;
      if (segmentHitsBox(x1, z1, x2, z2, c, 0)) return false;
    }
    return true;
  }
  function staticBlocked(x, z, r) {
    if (x < -105.75 + r || x > 105.75 - r || z < -75.825 + r || z > 75.825 - r) return true;
    var near = nearbyColliders(x, z);
    for (var i = 0; i < near.length; i++) {
      var c = near[i];
      if (Math.abs(x - c.cx) < c.hx + r && Math.abs(z - c.cz) < c.hz + r) return true;
    }
    if (Math.hypot(x - 78, z + 60) < 4.2 + r) return true;
    return false;
  }
  function segmentClear(x1, z1, x2, z2, r) {
    // Analytic segment-AABB. The sampled version cost distance/0.45 steps
    // x every collider for every moving zombie/human — the main endgame
    // CPU hotspot at 100-150 infected.
    if (staticBlocked(x2, z2, r)) return false;
    for (var i = 0; i < S.colliders.length; i++)
      if (segmentHitsBox(x1, z1, x2, z2, S.colliders[i], r)) return false;
    if (segmentHitsBox(x1, z1, x2, z2,
      { cx: 78, cz: -60, hx: 4.2, hz: 4.2 }, r)) return false;
    return true;
  }
  function buildNavGrid() {
    var cell = 2, ox = -105, oz = -75, nx = 106, nz = 76;
    var grid = new Uint8Array(nx * nz);
    for (var j = 0; j < nz; j++) for (var i = 0; i < nx; i++) {
      grid[j * nx + i] = staticBlocked(ox + i * cell, oz + j * cell, 0.48) ? 1 : 0;
    }
    return { cell: cell, ox: ox, oz: oz, nx: nx, nz: nz, grid: grid,
      stamp: new Int32Array(nx * nz), came: new Int32Array(nx * nz),
      g: new Float32Array(nx * nz), run: 0 };
  }
  function navCell(nav, x, z) {
    var i = clamp(Math.round((x - nav.ox) / nav.cell), 0, nav.nx - 1);
    var j = clamp(Math.round((z - nav.oz) / nav.cell), 0, nav.nz - 1);
    if (!nav.grid[j * nav.nx + i]) return { i: i, j: j };
    for (var rad = 1; rad <= 5; rad++) {
      for (var dj = -rad; dj <= rad; dj++) for (var di = -rad; di <= rad; di++) {
        var ii = i + di, jj = j + dj;
        if (ii < 0 || jj < 0 || ii >= nav.nx || jj >= nav.nz) continue;
        if (!nav.grid[jj * nav.nx + ii]) return { i: ii, j: jj };
      }
    }
    return { i: i, j: j };
  }
  function findNavPath(x1, z1, x2, z2) {
    var nav = S.navGrid; if (!nav) return null;
    var start = navCell(nav, x1, z1), goal = navCell(nav, x2, z2);
    var cacheKey = start.i + ',' + start.j + '>' + goal.i + ',' + goal.j;
    if (!S.navCache) S.navCache = {};
    if (S.navCache[cacheKey]) return S.navCache[cacheKey].map(function (pt) { return { x: pt.x, z: pt.z }; });
    var startIdx = start.j * nav.nx + start.i, goalIdx = goal.j * nav.nx + goal.i;
    nav.run++;
    var open = [startIdx], inOpen = {};
    nav.stamp[startIdx] = nav.run; nav.g[startIdx] = 0; nav.came[startIdx] = -1;
    inOpen[startIdx] = true;
    function h(idx) {
      var i = idx % nav.nx, j = Math.floor(idx / nav.nx);
      return Math.hypot(i - goal.i, j - goal.j);
    }
    var expansions = 0;
    while (open.length && expansions++ < 7000) {
      var bestPos = 0, bestF = 1e18;
      for (var oi = 0; oi < open.length; oi++) {
        var f = nav.g[open[oi]] + h(open[oi]);
        if (f < bestF) { bestF = f; bestPos = oi; }
      }
      var cur = open.splice(bestPos, 1)[0]; delete inOpen[cur];
      if (cur === goalIdx) {
        var cells = [], at = cur;
        while (at >= 0) { cells.push(at); at = nav.came[at]; }
        cells.reverse();
        var pts = cells.map(function (idx) {
          return { x: nav.ox + (idx % nav.nx) * nav.cell,
            z: nav.oz + Math.floor(idx / nav.nx) * nav.cell };
        });
        pts.push({ x: x2, z: z2 });
        // Smooth grid path wherever a straight leg is genuinely clear.
        var smooth = [], from = { x: x1, z: z1 }, idx2 = 0;
        while (idx2 < pts.length) {
          var far = idx2;
          while (far + 1 < pts.length &&
              segmentClear(from.x, from.z, pts[far + 1].x, pts[far + 1].z, 0.42)) far++;
          smooth.push(pts[far]); from = pts[far]; idx2 = far + 1;
        }
        if (Object.keys(S.navCache).length > 240) S.navCache = {};
        S.navCache[cacheKey] = smooth;
        return smooth.map(function (pt) { return { x: pt.x, z: pt.z }; });
      }
      var ci = cur % nav.nx, cj = Math.floor(cur / nav.nx);
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        var ni = ci + di, nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= nav.nx || nj >= nav.nz) continue;
        var nidx = nj * nav.nx + ni;
        if (nav.grid[nidx]) continue;
        if (di && dj && (nav.grid[cj * nav.nx + ni] || nav.grid[nj * nav.nx + ci])) continue;
        var ng = nav.g[cur] + (di && dj ? 1.414 : 1);
        if (nav.stamp[nidx] === nav.run && ng >= nav.g[nidx]) continue;
        nav.stamp[nidx] = nav.run; nav.g[nidx] = ng; nav.came[nidx] = cur;
        if (!inOpen[nidx]) { open.push(nidx); inOpen[nidx] = true; }
      }
    }
    return null;
  }
  function moveToward(e, tx, tz, speed, dt, radius) {
    radius = radius || 0.35;
    var dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return true;
    var wx = tx, wz = tz;
    if (!segmentClear(e.x, e.z, tx, tz, radius + 0.07)) {
      var targetMoved = !e.navTarget ||
        Math.hypot(tx - e.navTarget.x, tz - e.navTarget.z) > 4;
      e.navAge = (e.navAge || 0) + dt;
      if ((!e.navPath || !e.navPath.length || targetMoved || e.navAge > 1.8 + ((e.id || 0) % 7) * 0.35) &&
          S.navBudget > 0) {
        S.navBudget--;
        e.navPath = findNavPath(e.x, e.z, tx, tz);
        e.navTarget = { x: tx, z: tz }; e.navAge = 0;
      }
      if (e.navPath && e.navPath.length) {
        while (e.navPath.length > 1 &&
            Math.hypot(e.navPath[0].x - e.x, e.navPath[0].z - e.z) < 0.75)
          e.navPath.shift();
        wx = e.navPath[0].x; wz = e.navPath[0].z;
      }
    } else e.navPath = null;
    var wdx = wx - e.x, wdz = wz - e.z, wd = Math.hypot(wdx, wdz) || 1;
    var beforeX = e.x, beforeZ = e.z;
    var moved = moveEntity(e, wdx / wd, wdz / wd, speed, dt, radius);
    // Stuck recovery: clear stale route and sidestep around the blocker.
    e.stuckT = (e.stuckT || 0) + dt;
    if (e.stuckT > 0.7) {
      if (Math.hypot(e.x - (e.stuckX || e.x), e.z - (e.stuckZ || e.z)) < 0.08 &&
          d > 1.2) {
        e.navPath = null; e.navAge = 99;
        var side = ((e.id || 0) % 2) ? 1 : -1;
        moveEntity(e, -wdz / wd * side, wdx / wd * side, speed, dt * 3, radius);
      }
      e.stuckT = 0; e.stuckX = e.x; e.stuckZ = e.z;
    }
    return moved || e.x !== beforeX || e.z !== beforeZ;
  }
  function fenceSegments(id, b, gaps) {
    // gaps: {side:'n|s|e|w', at:center, width}
    var out = [], t = 0.3, h = 2.6;
    function addHorizontal(z, x1, x2, side) {
      var cuts = [[x1, x2]];
      gaps.filter(function (g) { return g.side === side; }).forEach(function (g) {
        var next = [];
        cuts.forEach(function (c) {
          if (g.at - g.width / 2 > c[0]) next.push([c[0], Math.min(c[1], g.at - g.width / 2)]);
          if (g.at + g.width / 2 < c[1]) next.push([Math.max(c[0], g.at + g.width / 2), c[1]]);
        });
        cuts = next;
      });
      cuts.forEach(function (c, i) {
        if (c[1] - c[0] < 0.5) return;
        out.push({ id: id + '_' + side + '_' + i, kind: 'fence',
          cx: (c[0] + c[1]) / 2, cz: z, hx: (c[1] - c[0]) / 2, hz: t / 2, height: h });
      });
    }
    function addVertical(x, z1, z2, side) {
      var cuts = [[z1, z2]];
      gaps.filter(function (g) { return g.side === side; }).forEach(function (g) {
        var next = [];
        cuts.forEach(function (c) {
          if (g.at - g.width / 2 > c[0]) next.push([c[0], Math.min(c[1], g.at - g.width / 2)]);
          if (g.at + g.width / 2 < c[1]) next.push([Math.max(c[0], g.at + g.width / 2), c[1]]);
        });
        cuts = next;
      });
      cuts.forEach(function (c, i) {
        if (c[1] - c[0] < 0.5) return;
        out.push({ id: id + '_' + side + '_' + i, kind: 'fence',
          cx: x, cz: (c[0] + c[1]) / 2, hx: t / 2, hz: (c[1] - c[0]) / 2, height: h });
      });
    }
    addHorizontal(b.minZ, b.minX, b.maxX, 'n');
    addHorizontal(b.maxZ, b.minX, b.maxX, 's');
    addVertical(b.minX, b.minZ, b.maxZ, 'w');
    addVertical(b.maxX, b.minZ, b.maxZ, 'e');
    return out;
  }
  // Aaron 2026-12-26: NO internal fencing inside the base whatsoever.
  // District fence geometry, colliders, gate posts and aprons are removed;
  // only the perimeter fence and closed south gate remain. This plan now
  // holds just the two short south-gate side returns at the perimeter.
  var FENCE_PLAN = [
    ['gate_side_west','south_gate',-11.4,70,-11.4,73,3,[]],
    ['gate_side_east','south_gate',11.4,70,11.4,73,3,[]]
  ];
  var FENCE_GATES = [];
  FENCE_PLAN.forEach(function (seg) {
    var horiz = seg[3] === seg[5];
    (seg[7] || []).forEach(function (g) {
      FENCE_GATES.push({ id: seg[0] + '_gate', districtId: seg[1], label: g[2],
        x: horiz ? g[0] : seg[2], z: horiz ? seg[3] : g[0], width: g[1],
        axis: horiz ? 'x' : 'z' });
    });
  });
  function fenceCuts(seg) {
    var horiz = seg[3] === seg[5];
    var a = horiz ? Math.min(seg[2], seg[4]) : Math.min(seg[3], seg[5]);
    var b = horiz ? Math.max(seg[2], seg[4]) : Math.max(seg[3], seg[5]);
    var cuts = [[a, b]];
    (seg[7] || []).forEach(function (g) {
      var next = [];
      cuts.forEach(function (c) {
        if (g[0] - g[1] / 2 > c[0]) next.push([c[0], Math.min(c[1], g[0] - g[1] / 2)]);
        if (g[0] + g[1] / 2 < c[1]) next.push([Math.max(c[0], g[0] + g[1] / 2), c[1]]);
      });
      cuts = next;
    });
    return cuts.filter(function (c) { return c[1] - c[0] > 0.4; });
  }
  function districtFenceColliders(layout) {
    var out = [{ id: 'south_gate_closed', kind: 'gate', cx: 0, cz: 73,
      hx: 7.4, hz: 0.45, height: 2.8 }];
    FENCE_PLAN.forEach(function (seg) {
      var horiz = seg[3] === seg[5];
      fenceCuts(seg).forEach(function (c, i) {
        out.push({ id: 'fence_' + seg[0] + '_' + i, kind: 'fence',
          districtId: seg[1],
          cx: horiz ? (c[0] + c[1]) / 2 : seg[2],
          cz: horiz ? seg[3] : (c[0] + c[1]) / 2,
          hx: horiz ? (c[1] - c[0]) / 2 : 0.15,
          hz: horiz ? 0.15 : (c[1] - c[0]) / 2, height: seg[6] });
      });
    });
    return out;
  }
  function rebuildFenceGeometry(root) {
    // Replace exported Batch_12 transparent panels with perimeter fence +
    // south-gate returns only. Aaron screenshots 2026-12-26 showed gate
    // parts still remained: exported internal fence POSTS and top RAILS
    // live in TerrainAndRoads_Batch_10, not Batch_12. Strip every internal
    // post/rail/panel triangle on the exact former district fence lines
    // from every non-instanced exported batch. Perimeter/south gate stay.
    var INTERNAL_FENCE_LINES = [
      // [axis, fixed, from, to] — PT / firing range / supply north row
      ['z', -49.5, -99.5, -52], ['x', -52, -71, -49.5],
      ['z', -49.5, -49, 4], ['x', -49, -71, -49.5], ['x', 4, -71, -49.5],
      ['z', -49.5, 7, 54], ['x', 7, -71, -49.5], ['x', 54, -71, -49.5],
      // communications / radar
      ['z', -9.5, 48.5, 86.5], ['z', -38.5, 48.5, 86.5],
      ['x', 48.5, -38.5, -9.5],
      // motor pool / fuel south row
      ['z', 49.5, 31, 96], ['x', 96, 49.5, 70.5]
    ];
    function isInternalFenceTriangle(mn, mx) {
      var dx = mx[0] - mn[0], dy = mx[1] - mn[1], dz = mx[2] - mn[2];
      if (mx[1] > 2.2 || mn[1] < -0.05) return false;
      var post = dx <= 0.25 && dz <= 0.25 && dy >= 1.2;
      var rail = dy <= 0.25 && mn[1] >= 1.7 &&
        ((dx >= 2 && dz <= 0.25) || (dz >= 2 && dx <= 0.25));
      var panel = dy >= 1.8 &&
        ((dx >= 2 && dz <= 0.25) || (dz >= 2 && dx <= 0.25));
      if (!post && !rail && !panel) return false;
      return INTERNAL_FENCE_LINES.some(function (line) {
        if (line[0] === 'z')
          return Math.abs((mn[2] + mx[2]) / 2 - line[1]) <= 0.16 &&
            mx[0] >= line[2] - 0.16 && mn[0] <= line[3] + 0.16;
        return Math.abs((mn[0] + mx[0]) / 2 - line[1]) <= 0.16 &&
          mx[2] >= line[2] - 0.16 && mn[2] <= line[3] + 0.16;
      });
    }
    var internalFrameTrianglesRemoved = 0;
    root.updateMatrixWorld(true);
    var stripMeshes = [];
    root.traverse(function (o) {
      if (o.isMesh && !o.isInstancedMesh && o.geometry &&
          o.geometry.attributes.position &&
          !/BuildingsAndFences_Batch_12/.test(o.name || '')) stripMeshes.push(o);
    });
    stripMeshes.forEach(function (mesh) {
      var geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      var pos = geo.attributes.position, keep = [], removed = 0, v = new THREE.Vector3();
      for (var ti = 0; ti + 2 < pos.count; ti += 3) {
        var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        for (var vj = 0; vj < 3; vj++) {
          v.fromBufferAttribute(pos, ti + vj).applyMatrix4(mesh.matrixWorld);
          mn[0] = Math.min(mn[0], v.x); mn[1] = Math.min(mn[1], v.y); mn[2] = Math.min(mn[2], v.z);
          mx[0] = Math.max(mx[0], v.x); mx[1] = Math.max(mx[1], v.y); mx[2] = Math.max(mx[2], v.z);
        }
        if (isInternalFenceTriangle(mn, mx)) removed++;
        else keep.push(ti);
      }
      if (!removed) { if (geo !== mesh.geometry) geo.dispose(); return; }
      internalFrameTrianglesRemoved += removed;
      var filtered = new THREE.BufferGeometry();
      Object.keys(geo.attributes).forEach(function (name) {
        var a = geo.attributes[name], itemSize = a.itemSize;
        var arr = new Float32Array(keep.length * 3 * itemSize), off = 0;
        keep.forEach(function (vi) {
          for (var vj2 = 0; vj2 < 3; vj2++)
            for (var k = 0; k < itemSize; k++)
              arr[off++] = a.array[(vi + vj2) * itemSize + k];
        });
        filtered.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
      });
      filtered.computeBoundingSphere();
      mesh.geometry = filtered;
      if (geo !== mesh.geometry) geo.dispose();
    });
    // Audit recount after stripping: must be zero internal remnants.
    var internalFrameTrianglesRemaining = 0;
    stripMeshes.forEach(function (mesh) {
      var pos2 = mesh.geometry.attributes.position, v2 = new THREE.Vector3();
      var index2 = mesh.geometry.index;
      var triCount2 = index2 ? index2.count / 3 : pos2.count / 3;
      for (var ti3 = 0; ti3 < triCount2; ti3++) {
        var mn3 = [1e9, 1e9, 1e9], mx3 = [-1e9, -1e9, -1e9];
        for (var vj3 = 0; vj3 < 3; vj3++) {
          var vi3 = index2 ? index2.getX(ti3 * 3 + vj3) : ti3 * 3 + vj3;
          v2.fromBufferAttribute(pos2, vi3).applyMatrix4(mesh.matrixWorld);
          mn3[0] = Math.min(mn3[0], v2.x); mn3[1] = Math.min(mn3[1], v2.y); mn3[2] = Math.min(mn3[2], v2.z);
          mx3[0] = Math.max(mx3[0], v2.x); mx3[1] = Math.max(mx3[1], v2.y); mx3[2] = Math.max(mx3[2], v2.z);
        }
        if (isInternalFenceTriangle(mn3, mx3)) internalFrameTrianglesRemaining++;
      }
    });
    var batch = null;
    root.traverse(function (o) { if (!batch && o.isMesh && /BuildingsAndFences_Batch_12/.test(o.name || '')) batch = o; });
    if (!batch || !batch.isMesh) return { gates: FENCE_GATES.length, posts: 0,
      internalFrameTrianglesRemoved: internalFrameTrianglesRemoved,
      internalFrameTrianglesRemaining: internalFrameTrianglesRemaining };
    var parts = [], posts = 0;
    function box(w, h, d, x, z) {
      // Single double-sided chain-link plane per segment (not a 12-tri
      // box): same visible fence, ~600 fewer triangles for WP36 FPS.
      var horiz = w >= d;
      var g = new THREE.PlaneGeometry(horiz ? w : d, h);
      if (!horiz) g.rotateY(Math.PI / 2);
      g.translate(x, h / 2, z); parts.push(g);
    }
    // Exact perimeter (south side already has the closed gate opening).
    box(206, 3, 0.08, 0, -73); box(0.08, 3, 146, -103, 0);
    box(0.08, 3, 146, 103, 0); box(91.6, 3, 0.08, -57.2, 73);
    box(91.6, 3, 0.08, 57.2, 73);
    FENCE_PLAN.forEach(function (seg) {
      var horiz = seg[3] === seg[5];
      fenceCuts(seg).forEach(function (c) {
        if (horiz) box(c[1] - c[0], seg[6], 0.08, (c[0] + c[1]) / 2, seg[3]);
        else box(0.08, seg[6], c[1] - c[0], seg[2], (c[0] + c[1]) / 2);
      });
      (seg[7] || []).forEach(function (g) {
        [-1, 1].forEach(function (side) {
          var at = g[0] + side * g[1] / 2;
          if (horiz) box(0.22, seg[6] + 0.35, 0.22, at, seg[3]);
          else box(0.22, seg[6] + 0.35, 0.22, seg[2], at);
          posts++;
        });
      });
    });
    var old = batch.geometry;
    batch.geometry = mergedGeometry(parts);
    parts.forEach(function (g) { g.dispose(); });
    if (old && old.dispose) old.dispose();
    batch.name = 'Zone3_PerimeterFenceOnly';
    return { gates: FENCE_GATES.length, posts: posts, segments: parts.length,
      triangles: parts.length * 2,
      internalFrameTrianglesRemoved: internalFrameTrianglesRemoved,
      internalFrameTrianglesRemaining: internalFrameTrianglesRemaining,
      internalPanelTrianglesRemoved: 156 };
  }
  function makeGatePaths() {
    // Light concrete aprons through each gate, aligned to roads/paths, so
    // entrances read clearly and nobody has to guess where to enter.
    var parts = [];
    FENCE_GATES.forEach(function (g) {
      var w = g.axis === 'x' ? g.width : 7, d = g.axis === 'x' ? 7 : g.width;
      var geo = new THREE.PlaneGeometry(w, d);
      geo.rotateX(-Math.PI / 2); geo.translate(g.x, 0.06, g.z);
      parts.push(bakeMaterialColor(geo, { color: { r: 0.72, g: 0.74, b: 0.70 } }));
      [-1, 1].forEach(function (side) {
        var post = new THREE.BoxGeometry(0.24, 2.45, 0.24);
        var at = side * g.width / 2;
        post.translate(g.axis === 'x' ? g.x + at : g.x, 1.225,
          g.axis === 'x' ? g.z : g.z + at);
        parts.push(bakeMaterialColor(post, { color: { r: 0.16, g: 0.20, b: 0.18 } }));
      });
    });
    var mesh = new THREE.Mesh(mergedGeometry(parts),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    mesh.name = 'Zone3GatePaths'; mesh.receiveShadow = false;
    parts.forEach(function (g) { g.dispose(); });
    return mesh;
  }
  function makeHud(ctx) {
    var host = document.createElement('div');
    host.id = 'zone3-export-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#eef7f0;box-sizing:border-box';
    host.innerHTML =
      '<style>' +
      '#zone3-export-host *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}' +
      '#z3-hud{position:absolute;top:0;left:0;right:0;padding:10px 136px 10px 12px;display:flex;gap:12px;align-items:flex-start;pointer-events:none;z-index:5}' +
      '#z3-bars{display:flex;flex-direction:column;gap:6px;width:220px;min-width:0;flex:0 1 220px}' +
      '.z3-bar-row{display:flex;align-items:center;gap:6px}.z3-bar-label{font-size:12px;font-weight:800;letter-spacing:.08em;width:78px;flex:0 0 78px;text-shadow:0 1px 3px #000;white-space:nowrap}' +
      '.z3-track{flex:1 1 auto;min-width:0;height:16px;background:rgba(0,0,0,.6);border:1px solid rgba(140,255,170,.28);border-radius:4px;overflow:hidden}' +
      '.z3-fill{height:100%;width:100%;transition:width .2s}.z3-life-fill{background:linear-gradient(90deg,#c62f24,#ff6a55)}.z3-bio-fill{background:linear-gradient(90deg,#1f9d55,#7dff9e)}' +
      '.z3-num{font-size:13px;font-weight:700;min-width:58px;text-align:right;text-shadow:0 1px 3px #000;white-space:nowrap}' +
      '#z3-stats{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto;justify-content:flex-end;max-width:390px}#z3-hud-btns{display:flex;gap:6px;flex:1 1 100%;justify-content:flex-end}' +
      '.z3-hbtn{flex:0 0 auto;pointer-events:auto;min-width:44px;min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid rgba(140,255,170,.28);background:rgba(10,16,12,.86);color:#eef7f0;font-size:13px;font-weight:700;cursor:pointer;touch-action:manipulation}.z3-hbtn:active{transform:scale(.96)}' +
      '#z3-minimap{position:absolute;top:10px;right:12px;z-index:6;pointer-events:none;background:rgba(36,54,42,.42);border:1px solid rgba(125,255,158,.42);border-radius:8px;padding:5px;box-shadow:0 4px 16px rgba(0,0,0,.35)}#z3-minimap canvas{display:block;width:112px;height:80px;border-radius:4px}#z3-minimap div{display:flex;justify-content:space-between;gap:3px;font-size:8px;color:#eef7f0;margin-top:3px;font-weight:800;text-shadow:0 1px 2px #000;white-space:nowrap}' +
      '#z3-dmg-dir{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden;opacity:0}' +
      '#z3-dmg-arrow{position:absolute;left:50%;top:50%;width:150px;height:68px;margin-left:-75px;margin-top:-34px;border-radius:50%;background:radial-gradient(ellipse at 50% 15%,rgba(255,58,46,.88) 0%,rgba(255,48,36,.42) 48%,rgba(255,40,30,0) 74%);box-shadow:0 -10px 26px rgba(255,54,42,.55);transform-origin:50% 50%}' +
      '#z3-guide{display:none;position:absolute;inset:0;z-index:80;align-items:center;justify-content:center;background:rgba(4,8,5,.72);padding:16px;pointer-events:auto;overflow:auto}.z3-guide-card{background:#101a12;border:1px solid rgba(140,255,170,.28);border-radius:14px;max-width:620px;width:100%;max-height:calc(100dvh - 24px);overflow-y:auto;padding:14px 18px;box-shadow:0 18px 50px rgba(0,0,0,.65);margin:auto}.z3-guide-card h1{margin:0 0 8px;font-size:22px}.z3-guide-card p{font-size:14px;line-height:1.42;margin:8px 0;color:#d7e6da}.z3-guide-card button{position:sticky;bottom:0;width:100%;min-height:46px;border:0;border-radius:10px;background:linear-gradient(180deg,#2fbf71,#1c7a44);color:#fff;font-size:17px;font-weight:800;cursor:pointer}' +
      '#z3-paused{display:none;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:70;background:rgba(10,16,12,.9);border:1px solid rgba(140,255,170,.4);border-radius:12px;padding:14px 22px;font-size:22px;font-weight:900;pointer-events:none}' +
      '.z3-chip{flex:0 0 auto;background:rgba(10,16,12,.86);border:1px solid rgba(140,255,170,.28);border-radius:6px;padding:6px 10px;font-size:13px;font-weight:700;white-space:nowrap}' +
      '.z3-chip span{color:#57e389}.z3-threat span{color:#ffc857}.z3-threat[data-lvl="0"] span{color:#57e389}.z3-threat[data-lvl="1"] span{color:#9fc2ff}.z3-threat[data-lvl="2"] span{color:#ffc857}.z3-threat[data-lvl="3"] span{color:#ff9f43}.z3-threat[data-lvl="4"] span{color:#ff5a4e}' +
      '#z3-controls{position:absolute;inset:auto 0 0 0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px calc(14px + env(safe-area-inset-bottom));z-index:7;pointer-events:none}' +
      '#z3-stick{pointer-events:auto;position:relative;flex:0 0 132px;width:132px;height:132px;aspect-ratio:1/1;border-radius:50%;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.3);touch-action:none}' +
      '#z3-stick:before{content:"MOVE";position:absolute;top:8px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;letter-spacing:.15em;color:rgba(255,255,255,.6)}' +
      '#z3-knob{position:absolute;left:37px;top:37px;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5b6b5e,#2c3830);border:2px solid rgba(255,255,255,.5);box-shadow:0 4px 10px rgba(0,0,0,.5)}' +
      '#z3-actions{pointer-events:none;position:relative;width:232px;height:226px;flex:0 0 232px}' +
      '.z3-action{pointer-events:auto;position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.35);color:#fff;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.1;box-shadow:0 4px 12px rgba(0,0,0,.45);touch-action:manipulation}' +
      '.z3-action:active{transform:scale(.94)}.z3-action.denied{animation:z3Deny .32s ease;border-color:#ff5a4e!important;box-shadow:0 0 12px rgba(255,90,78,.65)!important}@keyframes z3Deny{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-3px)}}.z3-cost{font-size:10.5px;font-weight:900;text-shadow:0 1px 3px #000}.z3-mut{width:56px;height:56px;font-size:9px;letter-spacing:0;padding:2px;text-shadow:0 1px 3px #000}' +
      '#z3-attack{right:4px;bottom:4px;width:92px;height:92px;font-size:15px;text-shadow:0 1px 3px #000;letter-spacing:.04em;background:radial-gradient(circle at 35% 30%,#3fae62,#14532d);border-color:#8dffb0}' +
      '#z3-grenade{right:61px;bottom:168px;width:54px;height:54px;padding:1px 0;font-size:7.5px;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-shadow:0 1px 3px #000;background:radial-gradient(circle at 35% 30%,#62b83a,#245914);border-color:#a8ff6b}' +
      '#z3-grenade .z3-cost{font-size:9px;margin-top:2px;color:#d9ffb8}' +
      '#z3-brute{right:18px;bottom:124px;background:radial-gradient(circle at 35% 30%,#b0402f,#6e1d12)}' +
      '#z3-mutator{right:76px;bottom:109px;background:radial-gradient(circle at 35% 30%,#27a87a,#0e4f4c)}' +
      '#z3-runner{right:115px;bottom:63px;background:radial-gradient(circle at 35% 30%,#c98a2d,#7a4d12)}' +
      '#z3-infector{right:122px;bottom:4px;background:radial-gradient(circle at 35% 30%,#86a04a,#44591c)}' +
      '.z3-action.locked{filter:grayscale(.85) brightness(.65);border-color:rgba(255,255,255,.2)}#z3-grenade.on-cd,#z3-grenade.no-bio{filter:grayscale(.85) brightness(.65);border-color:rgba(255,255,255,.25)}.z3-mut.locked{filter:grayscale(1) brightness(.55);border-color:rgba(255,255,255,.2)}.z3-mut.locked .z3-cost{color:#ffb3ab}.z3-mut.ready{border-color:#57e389;box-shadow:0 0 0 2px rgba(87,227,137,.35),0 0 18px rgba(87,227,137,.55);animation:z3Pulse 1.1s infinite}@keyframes z3Pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}@media (prefers-reduced-motion:reduce){.z3-mut.ready{animation:none}}' +
      '@media (orientation:portrait){#z3-hud{padding:8px 136px 8px 8px;gap:5px;flex-wrap:wrap}#z3-bars{flex:1 1 100%;width:100%;min-width:0;max-width:236px;gap:4px}.z3-bar-label{width:72px;flex-basis:72px;font-size:11px}.z3-num{min-width:50px;font-size:11px}#z3-stats{margin-left:0;width:100%;max-width:none;justify-content:flex-start;gap:4px}#z3-hud-btns{gap:4px;justify-content:flex-start}.z3-chip{padding:4px 6px;font-size:11px}.z3-hbtn{min-width:44px;min-height:44px;padding:8px 10px;font-size:12px}#z3-minimap{top:8px;right:8px;padding:4px}#z3-minimap canvas{width:112px;height:80px}#z3-minimap div{display:flex;font-size:8px}#z3-controls{padding:0 14px calc(14px + env(safe-area-inset-bottom))}#z3-stick{flex-basis:118px;width:118px;height:118px}#z3-knob{width:58px;height:58px;left:30px;top:30px}#z3-actions{position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));transform:scale(.84);transform-origin:bottom right;margin:0}}' +
      '@media (max-width:900px) and (max-height:560px) and (orientation:landscape){#z3-hud{padding:6px 142px 6px 8px;gap:6px}#z3-bars{width:190px;min-width:0;flex-basis:190px}.z3-bar-label{width:70px;flex-basis:70px;font-size:11px}.z3-num{min-width:48px;font-size:12px}#z3-stats{gap:4px;max-width:300px}.z3-chip{padding:4px 6px;font-size:11px}.z3-hbtn{min-width:44px;min-height:44px;padding:8px 10px;font-size:12px}#z3-stats{max-width:300px;gap:4px}#z3-minimap{top:6px;right:8px;padding:4px;transform:scale(.82);transform-origin:top right}#z3-minimap canvas{width:112px;height:80px}#z3-minimap div{display:flex;font-size:8px}#z3-controls{padding:0 14px calc(14px + env(safe-area-inset-bottom))}#z3-stick{flex-basis:132px;width:132px;height:132px}#z3-knob{width:58px;height:58px;left:37px;top:37px}#z3-actions{transform:none;margin:0}}' +
      '</style>' +
      '<div id="z3-dmg-dir" aria-hidden="true"><div id="z3-dmg-arrow"></div></div>' +
      '<div id="z3-hud"><div id="z3-bars">' +
      '<div class="z3-bar-row"><div class="z3-bar-label">♥ LIFE</div><div class="z3-track"><div class="z3-fill z3-life-fill" id="z3-life-fill"></div></div><div class="z3-num" id="z3-life">100%</div></div>' +
      '<div class="z3-bar-row"><div class="z3-bar-label">☣ BIOMASS</div><div class="z3-track"><div class="z3-fill z3-bio-fill" id="z3-bio-fill" style="width:0%"></div></div><div class="z3-num" id="z3-bio">0 / 100</div></div>' +
      '</div><div id="z3-stats"><div class="z3-chip z3-threat">Threat <span id="z3-threat">Calm</span></div>' +
      '<div class="z3-chip">Humans <span id="z3-hum">150</span></div><div class="z3-chip">Infected <span id="z3-inf">0</span></div><div id="z3-hud-btns">' +
      '<button class="z3-hbtn" id="z3-guide-btn" aria-label="Open guide">📖 Guide</button>' +
      '<button class="z3-hbtn" id="z3-view-btn" aria-label="Toggle camera view">🎥 1st Person</button>' +
      '<button class="z3-hbtn" id="z3-sound-btn" aria-label="Toggle sound">🔊</button>' +
      '<button class="z3-hbtn" id="z3-pause-btn">⏸ Pause</button></div></div></div>' +
      '<div id="z3-minimap"><canvas id="z3-minimap-canvas" width="140" height="100"></canvas><div><span style="color:#ffd166">● Unarm</span> <span style="color:#60a5fa">● MP</span> <span style="color:#86efac">● Mil</span> <span style="color:#ffd166">● Sgt</span> <span style="color:#39ff14">● Zom</span></div></div>' +
      '<div id="z3-controls"><div id="z3-stick"><div id="z3-knob"></div></div><div id="z3-actions">' +
      '<button class="z3-action z3-mut locked" id="z3-brute">BRUTE<span class="z3-cost">60</span></button>' +
      '<button class="z3-action z3-mut locked" id="z3-mutator">MUTATOR<span class="z3-cost">50</span></button>' +
      '<button class="z3-action z3-mut locked" id="z3-runner">RUNNER<span class="z3-cost">40</span></button>' +
      '<button class="z3-action z3-mut locked" id="z3-infector">INFECTOR<span class="z3-cost">20</span></button>' +
      '<button class="z3-action" id="z3-grenade" aria-label="Biogrenade, cost 5 Biomass">BIOGRENADE<span class="z3-cost">5</span></button>' +
      '<button class="z3-action" id="z3-attack" aria-label="Infect">INFECT</button></div></div>' +
      '<div id="z3-paused">⏸ PAUSED</div>' +
      '<div id="z3-guide" role="dialog" aria-modal="true" aria-labelledby="z3-guide-title"><div class="z3-guide-card">' +
      '<h1 id="z3-guide-title">📖 GUIDE — MILITARY BASE</h1>' +
      '<p><b>Move</b> with the left joystick or WASD / arrow keys. The third-person camera stays in the original fixed position behind Patient Zero; use <b>1st Person</b> only if you choose it.</p>' +
      '<p><b>INFECT</b> when a person is inside the green ring. Infections earn Biomass. Spend Biomass on Infector, Runner, Mutator, or Brute. <b>BIOGRENADE</b> costs <b>5 Biomass</b> with a <b>4s cooldown</b>: it arcs ahead, bursts, and leaves a lingering toxic gas cloud that infects humans and vehicle crews inside it. The bubble reads <b>BIOGRENADE</b> with <b>5</b> underneath when you cannot afford it, <b>READY</b> underneath when affordable, or the cooldown seconds remaining underneath.</p>' +
      '<p>Armed personnel hunt Patient Zero and zombies after an outbreak; jeep and MP SUV crews get out and chase when close. Zone 3 damage is harder: <b>MP 4, soldier 6, Sergeant 7, jeep gunner 8 per hit</b>; soldier/Sergeant bursts stay 5 rounds and jeep bursts stay 6. Against zombies only, focused fire deals 1.15× damage (MP 5, soldier 7, Sergeant 8, jeep 9); damage to Patient Zero is unchanged. INFECT beside a jeep or MP SUV turns its whole crew. Vehicles show a Zones 1/2 health bar once damaged — MP SUV 300 HP, jeep 390 HP. A Brute slam deals 130 vehicle damage, so three slams destroy either vehicle; the crew climbs out turned and the wreck burns. Sergeants do not appear until Severe threat. Then the designated Sergeant squad deploys on the central parade ground west of HQ, marked SERGEANT / gold on the minimap, with the other nine Sergeants at their posts. Threat follows Zones 1/2 exactly: <b>Calm (0–9 infected) → Moderate (10) → High (20) → Moderately High (30) → Severe (40)</b>. Unarmed personnel convert to soldiers in stages — cumulative 25% at Moderate, 45% at High, 65% at Moderately High, and 80% at Severe, based on the unarmed count when conversion begins. There is no fencing inside the base — every district is open. Only the perimeter fence and closed south gate are solid. Buildings fade automatically when they would hide Patient Zero, like Zones 1/2. A red damage arc points toward whoever shot Patient Zero. When 15 or fewer humans remain, vehicle crews deploy and the last humans are marked so the zone can always be finished.</p>' +
      '<p>Eliminate or infect all 150 humans. If LIFE reaches 0%, Patient Zero is eliminated.</p>' +
      '<button id="z3-guide-close">✓ GOT IT — CLOSE GUIDE</button></div></div>' +
      '<div id="z3-end" style="display:none;position:absolute;inset:0;z-index:90;background:rgba(0,0,0,.82);align-items:center;justify-content:center;padding:20px;pointer-events:auto;text-align:center">' +
      '<div style="max-width:320px;background:rgba(12,18,16,.98);border:1px solid #ff5a4e;border-radius:12px;padding:18px;color:#fff">' +
      '<div id="z3-end-title" style="font-size:25px;font-weight:900;color:#ff6b61">YOU WERE ELIMINATED</div>' +
      '<div id="z3-end-msg" style="font-size:13px;margin:8px 0 14px">The military neutralized Patient Zero.</div>' +
      '<button id="z3-end-menu" style="pointer-events:auto;padding:10px 14px;border-radius:8px;border:1px solid rgba(140,255,170,.28);background:rgba(10,16,12,.86);color:#eef7f0;font-weight:700">RETURN TO MENU</button></div></div>';
    ctx.mount.appendChild(host);
    return host;
  }
  function hudEl(sel) {
    if (!S.hudEls) S.hudEls = {};
    if (!S.hudEls[sel]) S.hudEls[sel] = S.hud.querySelector(sel);
    return S.hudEls[sel];
  }
  function drawMinimap() {
    if (!S || !S.hud) return;
    var canvas = hudEl('#z3-minimap-canvas');
    if (!canvas || !canvas.getContext) return;
    var g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(24,38,28,.88)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(220,235,220,.35)'; g.lineWidth = 3;
    [-43, 0, 43].forEach(function (x) {
      var px = (x + 105.75) / 211.5 * w;
      g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke();
    });
    [-44, -4, 44].forEach(function (z) {
      var py = (z + 75.825) / 151.65 * h;
      g.beginPath(); g.moveTo(0, py); g.lineTo(w, py); g.stroke();
    });
    S.vehicles.forEach(function (v) {
      g.fillStyle = v.type === 'mp_suv' ? '#dbeafe' : '#a3b18a';
      g.fillRect((v.x + 105.75) / 211.5 * w - 2, (v.z + 75.825) / 151.65 * h - 2, 4, 4);
    });
    S.records.forEach(function (r) {
      if (r.state === 'dead') return;
      if ((r.inVehicle || isReservedSergeant(r)) &&
          !(S.endgameActive && r.state === 'human')) return;
      var isSquadLeader = r.squadRole === 'leader' && r.state === 'human';
      g.fillStyle = isSquadLeader ? '#ffd166' : r.state === 'infected' ? '#39ff14' :
        r.role === 'unarmed' ? '#ffd166' : r.role === 'mp' ? '#60a5fa' : '#86efac';
      g.beginPath();
      g.arc((r.x + 105.75) / 211.5 * w, (r.z + 75.825) / 151.65 * h,
        isSquadLeader ? 3.4 : r.state === 'infected' ? 2.1 : 1.7, 0, Math.PI * 2);
      g.fill();
      if (isSquadLeader) { g.strokeStyle = '#fff7cc'; g.lineWidth = 1.4; g.stroke(); }
      if (S.endgameActive && r.state === 'human') {
        g.strokeStyle = '#ffd166'; g.lineWidth = 1.6;
        g.beginPath();
        g.arc((r.x + 105.75) / 211.5 * w, (r.z + 75.825) / 151.65 * h,
          3.2, 0, Math.PI * 2);
        g.stroke();
      }
    });
    g.fillStyle = '#ffffff'; g.strokeStyle = '#57e389'; g.lineWidth = 2;
    g.beginPath();
    g.arc((S.player.x + 105.75) / 211.5 * w,
      (S.player.z + 75.825) / 151.65 * h, 4, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
  function flashDenied(kind) {
    if (!S || !S.hud) return;
    var e = S.hud.querySelector('#z3-' + kind);
    if (!e) return;
    e.classList.remove('denied'); void e.offsetWidth; e.classList.add('denied');
    setTimeout(function () { e.classList.remove('denied'); }, 340);
  }
  function checkThreatAudio() {
    if (!S) return;
    var level = threatLevel();
    if (level > (S.lastThreat || 0)) {
      if (level === 4) sfx('severe'); else sfx('threatRise', level);
    }
    S.lastThreat = level;
  }
  function refreshHud() {
    if (!S || !S.hud) return;
    var c = counts();
    function set(id, v) { var e = hudEl(id); if (e && e.textContent !== String(v)) e.textContent = v; }
    var life = clamp(S.player.hp, 0, 100), bio = clamp(S.player.biomass, 0, LOCKED.biomassCap);
    set('#z3-life', Math.ceil(life) + '%');
    set('#z3-bio', bio + ' / 100');
    var lf = hudEl('#z3-life-fill'), bf = hudEl('#z3-bio-fill');
    if (lf) lf.style.width = life + '%';
    if (bf) bf.style.width = bio + '%';
    set('#z3-inf', c.infected); set('#z3-hum', c.humans);
    var level = threatLevel();
    set('#z3-threat', THREAT_LABELS[level]);
    var chips = hudEl('.z3-threat');
    if (chips) chips.setAttribute('data-lvl', String(level));
    [['infector', 20], ['runner', 40], ['mutator', 50], ['brute', 60]].forEach(function (p) {
      var e = hudEl('#z3-' + p[0]);
      if (!e) return;
      var ready = bio >= p[1];
      e.classList.toggle('locked', !ready);
      e.classList.toggle('ready', ready);
      e.setAttribute('aria-disabled', ready ? 'false' : 'true');
    });
    var grenade = hudEl('#z3-grenade');
    if (grenade) {
      var gOnCd = S.player.grenadeCd > 0;
      var gNoBio = !gOnCd && bio < LEG.grenadeCost;
      grenade.classList.remove('locked');
      grenade.classList.toggle('on-cd', gOnCd);
      grenade.classList.toggle('no-bio', gNoBio);
      grenade.setAttribute('aria-disabled', gOnCd || gNoBio ? 'true' : 'false');
      var cost = grenade.querySelector('.z3-cost');
      if (cost) cost.textContent = gOnCd ? S.player.grenadeCd.toFixed(1) + 's' :
        (gNoBio ? String(LEG.grenadeCost) : 'READY');
    }
    var viewBtn = hudEl('#z3-view-btn');
    if (viewBtn) viewBtn.textContent = S.viewMode === 'fp' ? '🎥 3rd Person' : '🎥 1st Person';
    var soundBtn = hudEl('#z3-sound-btn');
    if (soundBtn) soundBtn.textContent =
      window.PZLegacyAudio && !window.PZLegacyAudio.isOn() ? '🔇' : '🔊';
    var pauseBtn = hudEl('#z3-pause-btn');
    if (pauseBtn) pauseBtn.textContent = S.paused ? '▶ Resume' : '⏸ Pause';
    var paused = hudEl('#z3-paused');
    if (paused) paused.style.display = S.paused && !S.guideOpen ? 'block' : 'none';
    // Minimap: every refresh normally, every other (1s) in endgame.
    S.minimapTick = (S.minimapTick || 0) + 1;
    if (counts().infected < 80 || S.minimapTick % 2 === 0) drawMinimap();
  }
  function endRun(won) {
    if (!S || S.over) return;
    S.over = true; S.frozen = true;
    if (!won) { S.player.hp = 0; S.player.dead = true; }
    var end = S.hud.querySelector('#z3-end');
    S.hud.querySelector('#z3-end-title').textContent = won ? 'ZONE 3 COMPLETE' : 'YOU WERE ELIMINATED';
    S.hud.querySelector('#z3-end-msg').textContent = won ?
      'No humans remain in the military base.' : 'The military neutralized Patient Zero.';
    end.style.display = 'flex';
    sfx(won ? 'win' : 'lose');
    if (window.PZLegacyAudio) { audioState(); window.PZLegacyAudio.syncAmbient(); }
    refreshHud();
  }
  function removeDetailed(r) {
    if (!r.detailed) return;
    S.ctx.scene.remove(r.detailed.root);
    if (r.detailed.mixer) r.detailed.mixer.stopAllAction();
    r.detailed.root.traverse(function (o) {
      if (!o.isMesh) return;
      if (o.geometry) o.geometry.dispose();
      var mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(function (m) { if (m) m.dispose(); });
    });
    r.detailed = null;
  }
  // [JOHNNY FIVE] Mutator hitch fix (Aaron Dec 26): tapping Mutator froze
  // ~0.25-0.5s because the Mutator model was built + rig-merged + shader-
  // compiled on that frame (setZombieClass removed the standard mesh, next
  // syncZombies built makeZombie('mutator') from scratch). Fix: pre-build
  // one pooled merged mesh per zombie class at zone load, warm-render them
  // underground for 2 frames so shaders compile before gameplay, and reuse
  // pooled meshes on mutate/remove instead of build/dispose churn.
  function buildLegacyZombieMesh(cls) {
    var mesh = mergeRigMeshes(window.PZLegacy.makeZombie(cls));
    mesh.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    var hb = window.PZLegacy.makeHpBar(cls === 'brute' ? 2.4 : 1.2);
    hb.position.y = cls === 'brute' ? 3.2 : 2.2; hb.visible = false;
    mesh.add(hb); mesh.userData.hpBar = hb; mesh.userData.poolClass = cls;
    return mesh;
  }
  function acquireLegacyZombie(cls) {
    var pool = S.zombiePool && S.zombiePool[cls];
    if (pool && pool.length) {
      var mesh = pool.pop();
      mesh.visible = true;
      if (!mesh.parent) S.ctx.scene.add(mesh);
      S.poolStats.reused++;
      return mesh;
    }
    S.poolStats.built++;
    var built = buildLegacyZombieMesh(cls);
    S.ctx.scene.add(built);
    return built;
  }
  function prewarmZombiePool() {
    S.zombiePool = {}; S.poolStats = { built: 0, reused: 0, prewarmed: 0 };
    ['standard', 'infector', 'runner', 'mutator', 'brute'].forEach(function (cls) {
      var mesh = buildLegacyZombieMesh(cls);
      mesh.position.set(0, -60, 0); mesh.visible = true; // compile shaders underground
      S.ctx.scene.add(mesh);
      (S.zombiePool[cls] = S.zombiePool[cls] || []).push(mesh);
      S.poolStats.prewarmed++;
    });
    S.poolWarmFrames = 2;
  }
  function removeLegacyZombie(r) {
    if (!r.legacyMesh) return;
    var mesh = r.legacyMesh, cls = mesh.userData.poolClass;
    r.legacyMesh = null; r.hpBar = null;
    if (cls && S.zombiePool && !S.disposed) {
      mesh.visible = false; mesh.position.set(0, -60, 0);
      if (mesh.userData.hpBar) mesh.userData.hpBar.visible = false;
      (S.zombiePool[cls] = S.zombiePool[cls] || []).push(mesh);
      return;
    }
    S.ctx.scene.remove(mesh);
    if (mesh.userData.mutatorCtrl) mesh.userData.mutatorCtrl.dispose();
    mesh.traverse(function (o) {
      if (!o.isMesh) return;
      if (o.geometry) o.geometry.dispose();
      var mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(function (m) { if (m) m.dispose(); });
    });
  }

  function vehicleById(id) {
    return S.vehicles.find(function (v) { return v.id === id; }) || null;
  }
  function vehicleCrew(v) {
    // Cached crew records (was a 150-record filter per vehicle per frame).
    if (!v.crewRecords) v.crewRecords = S.records.filter(function (r) {
      return r.vehicleId === v.id;
    });
    return v.crewRecords.filter(function (r) {
      return r.vehicleId === v.id && r.inVehicle && r.state === 'human';
    });
  }
  function seatPosition(v, crewRole) {
    var local = v.type === 'jeep' ?
      (crewRole === 'gunner' ? { x: 0, z: -0.72 } : { x: -0.38, z: 0.28 }) :
      (crewRole === 'passenger' ? { x: 0.42, z: 0.35 } : { x: -0.42, z: 0.35 });
    var sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
    return { x: v.x + local.x * cos + local.z * sin,
      z: v.z - local.x * sin + local.z * cos };
  }
  function syncVehicleCrew(v) {
    vehicleCrew(v).forEach(function (r) {
      var seat = seatPosition(v, r.crewRole);
      r.x = seat.x; r.z = seat.z; r.yaw = v.yaw;
      r.moving = false; r.poseMode = 'idle';
    });
  }
  function doorPosition(v, side, along) {
    var sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
    var localX = side * 1.48, localZ = along || 0.25;
    var x = v.x + localX * cos + localZ * sin;
    var z = v.z - localX * sin + localZ * cos;
    // Zones 1/2 crewDoors/freeNear equivalent: first unblocked door-side
    // point, searching outward/along the vehicle rather than spawning in it.
    var tries = [[0, 0], [0, 0.8], [0, -0.8], [side * 0.7, 0], [0, 1.6], [0, -1.6]];
    for (var i = 0; i < tries.length; i++) {
      var tx = x + (tries[i][0] * cos + tries[i][1] * sin);
      var tz = z + (-tries[i][0] * sin + tries[i][1] * cos);
      if (!blocked(tx, tz, 0.35)) return { x: tx, z: tz };
    }
    return { x: clamp(x, -102, 102), z: clamp(z, -72, 72) };
  }
  // Zones 1/2 VEH_STATS parity: squad/MP SUV 300 HP, jeep 390 HP.
  // Brute slam deals 130, so two slams leave either alive and the third
  // destroys it. Health bar is the exact legacy sprite bar (dark track
  // 0.22 high, blue 0x9fc2ff fill 0.14 high), hidden until damaged.
  var VEHICLE_STATS = {
    mp_suv: { hp: 300, barW: 1.9, barY: 2.1 },
    jeep: { hp: 390, barW: 2.0, barY: 2.3 }
  };
  function vehicleStats(v) { return VEHICLE_STATS[v.type] || VEHICLE_STATS.mp_suv; }
  function syncVehicleHpBar(v) {
    if (!v.hpBar) return;
    if (v.wrecked) { v.hpBar.visible = false; return; }
    // Counter vehicle yaw so legacy left-aligned fill offset stays
    // screen-left at every heading instead of sliding behind the track.
    v.hpBar.rotation.y = -v.yaw;
    window.PZLegacy.setHpBar(v.hpBar, v.hp / v.maxhp, 0x9fc2ff);
    var fg = v.hpBar.userData.fg;
    if (fg && !fg.userData.z3VehicleBarMat) {
      fg.material = fg.material.clone();
      fg.material.depthTest = false;
      fg.userData.z3VehicleBarMat = true;
    }
  }
  function makeVehicleWreckFx(v) {
    // Zones 1/2 makeWreckMesh presentation on the exact exported vehicle:
    // scorch disc, ember, 3 flickering flames, 8 rising smoke puffs.
    // Flames/smoke are InstancedMeshes (4 draw calls total, not 13) to
    // protect the 40-70 call budget when several wrecks are on screen.
    var grp = new THREE.Group(); grp.name = v.id + '_wreck_fx';
    var scorch = new THREE.Mesh(new THREE.CircleGeometry(1, 24),
      new THREE.MeshBasicMaterial({ color: 0x0c0b0a, transparent: true,
        opacity: 0.76, depthWrite: false }));
    scorch.rotation.x = -Math.PI / 2; scorch.scale.set(1.75, 1.35, 1);
    scorch.position.y = 0.05; scorch.renderOrder = 2; grp.add(scorch);
    var emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a12 });
    var ember = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), emberMat);
    ember.scale.set(0.8, 0.32, 0.55); ember.position.set(0.32, 0.72, 0);
    grp.add(ember);
    var flameMesh = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.24, 0.65, 6),
      new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true,
        opacity: 0.9, depthWrite: false }), 3);
    flameMesh.frustumCulled = false; grp.add(flameMesh);
    var smokeMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.36, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x2a2724, transparent: true,
        opacity: 0.5, depthWrite: false }), 8);
    smokeMesh.frustumCulled = false; grp.add(smokeMesh);
    grp.userData.emberMat = emberMat;
    grp.userData.flameMesh = flameMesh; grp.userData.smokeMesh = smokeMesh;
    grp.userData.smokePhase = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
    return grp;
  }
  function updateVehicleWrecks(dt) {
    if (!S._wreckM4) {
      S._wreckM4 = new THREE.Matrix4(); S._wreckP = new THREE.Vector3();
      S._wreckQ = new THREE.Quaternion(); S._wreckS = new THREE.Vector3();
    }
    S.vehicles.forEach(function (v, vi) {
      if (!v.wrecked || !v.wreckFx) return;
      v.wreckT = (v.wreckT || 0) + dt;
      if (!v.root.visible) return;
      var ud = v.wreckFx.userData, t = v.wreckT;
      if (ud.emberMat) {
        var eb = 0.65 + 0.35 * Math.sin(t * 7.5 + vi);
        ud.emberMat.color.setRGB(eb, 0.35 * eb, 0.06 * eb);
      }
      if (ud.flameMesh) {
        for (var fi = 0; fi < 3; fi++) {
          var flick = 0.65 + 0.45 * Math.sin(t * 13 + fi * 2.1);
          S._wreckP.set(0.18 + (fi - 1) * 0.24,
            0.92 + (flick - 0.65) * 0.16, fi % 2 ? 0.12 : -0.10);
          S._wreckS.set(1.5 + 0.35 * Math.cos(t * 11 + fi * 2.1), flick * 1.6, 1.5);
          S._wreckM4.compose(S._wreckP, S._wreckQ, S._wreckS);
          ud.flameMesh.setMatrixAt(fi, S._wreckM4);
        }
        ud.flameMesh.instanceMatrix.needsUpdate = true;
      }
      if (ud.smokeMesh) {
        for (var si = 0; si < 8; si++) {
          ud.smokePhase[si] = (ud.smokePhase[si] +
            dt * (0.26 + (si % 3) * 0.04)) % 1;
          var ph = ud.smokePhase[si], sc = 0.65 + ph * 1.9;
          S._wreckP.set(((si % 3) - 1) * 0.16 + ph * 0.95 +
              Math.sin(t * 1.8 + vi) * 0.14,
            0.95 + ph * 4.5,
            (((si + 1) % 3) - 1) * 0.14 + ph * 0.45 +
              Math.cos(t * 1.5 + vi) * 0.12);
          S._wreckS.set(sc, sc * 0.85, sc);
          S._wreckM4.compose(S._wreckP, S._wreckQ, S._wreckS);
          ud.smokeMesh.setMatrixAt(si, S._wreckM4);
        }
        ud.smokeMesh.instanceMatrix.needsUpdate = true;
      }
    });
  }
  function wreckVehicle(v) {
    // Zones 1/2 wreckVehicleByBrute, idempotent: explosion, crew climbs
    // out turned (existing population records, never duplicates), +10
    // Biomass, charred burning wreck stays as a solid husk.
    if (!v || v.wrecked) return false;
    v.wrecked = true; v.hp = 0; v.speed = 0; v.activePatrol = false;
    v.deploying = false; v.deployT = 0; v.burstLeft = 0; v.wreckT = rng() * 10;
    syncVehicleHpBar(v);
    if (v.crewMesh) v.crewMesh.visible = false;
    if (v.glassMesh) v.glassMesh.visible = false;
    v.root.traverse(function (o) {
      if (!o.isMesh || o === v.crewMesh || o === v.glassMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
        if (!m || !m.color) return;
        m.color.setRGB(0.03, 0.03, 0.035);
        if (m.roughness !== undefined) m.roughness = 0.94;
        if (m.metalness !== undefined) m.metalness = 0.18;
        if (m.emissive) { m.emissive.setHex(0x2a0d04); m.emissiveIntensity = 0.35; }
      });
    });
    if (!v.wreckFx) { v.wreckFx = makeVehicleWreckFx(v); v.root.add(v.wreckFx); }
    v.wreckFx.visible = true;
    v.root.scale.y = 0.82; v.root.rotation.x = -0.04; v.root.rotation.z = 0.045;
    burstParticles(v.x, v.z, 0xff8c42, 14);
    burstParticles(v.x, v.z, 0xffd166, 8);
    sfx('explosion', true);
    S.player.biomass = Math.min(LOCKED.biomassCap, S.player.biomass + 10);
    exitVehicleCrew(v, true, true);
    v.wrecked = true; v.state = 'wrecked'; v.activePatrol = false; v.speed = 0;
    syncVehicleHpBar(v); refreshHud();
    return true;
  }
  function damageVehicle(v, amount, burstCount, stunSeconds) {
    if (!v || v.wrecked || !(amount > 0)) return false;
    v.hp = Math.max(0, v.hp - amount);
    // Zones 1/2 traffic stun on slam (2.6s): vehicle/crew cannot drive,
    // deploy, or fire while rocked, so a Brute can land the third slam
    // instead of Zone 3's harder jeep gunner killing it first.
    if (stunSeconds) { v.stunT = Math.max(v.stunT || 0, stunSeconds); v.speed = 0; v.burstLeft = 0; }
    burstParticles(v.x, v.z, 0xffc857, burstCount || 10);
    syncVehicleHpBar(v);
    if (v.hp <= 0) wreckVehicle(v);
    return true;
  }
  function disableVehicle(v, state) {
    v.state = state || 'disabled'; v.speed = 0; v.activePatrol = false;
    v.deploying = false; v.deployT = 0; v.burstLeft = 0; v.acquireT = 0;
    if (v.crewMesh) v.crewMesh.visible = false;
  }
  function exitVehicleCrew(v, infected, elite) {
    var crew = vehicleCrew(v);
    if (!crew.length) return 0;
    disableVehicle(v, infected ? 'crew-infected' : 'crew-deployed');
    crew.forEach(function (r, i) {
      var door = doorPosition(v, i % 2 ? 1 : -1, r.crewRole === 'gunner' ? -0.72 : 0.3);
      r.inVehicle = false; r.lastVehicleId = v.id; r.vehicleId = null;
      r.x = door.x; r.z = door.z;
      r.yaw = Math.atan2(S.player.x - r.x, S.player.z - r.z);
      r.route = null; r.home = null; r.moving = false;
      r.poseMode = infected ? 'walk' : 'aim';
      r.deployedChase = !infected;
      r.acquireT = 0; r.burstLeft = 0; r.fireT = 0.2 + i * 0.15;
      removeDetailed(r);
      if (infected) infect(r, elite);
    });
    if (!infected) { burstParticles(v.x, v.z, v.type === 'jeep' ? 0xffd9a0 : 0x9fc2ff, 8); sfx('deploy', v.type === 'jeep' ? 'mil' : 'police'); }
    refreshHud();
    return crew.length;
  }
  function infectVehicleCrew(v, elite) {
    if (!v || v.wrecked || !vehicleCrew(v).length) return 0;
    burstParticles(v.x, v.z, 0xffc857, 8);
    sfx('infect');
    return exitVehicleCrew(v, true, elite !== false);
  }
  function deployVehicleCrew(v) {
    if (!v || v.wrecked || !vehicleCrew(v).length) return 0;
    return exitVehicleCrew(v, false, false);
  }
  function infect(r, elite) {
    if (r.state !== 'human') return false;
    if (r.inVehicle) return infectVehicleCrew(vehicleById(r.vehicleId), elite) > 0;
    r.state = 'infected'; r.mutation = 'standard'; invalidateCounts(); r.poseMode = 'walk';
    r.hp = LEG.hp.standard; r.maxhp = LEG.hp.standard;
    r.atkCd = 0; r.lungeCd = 0; r.lungeT = 0; r.throwAnimT = 0; r.lungeAnimT = 0; r.walk = rng() * 6; r.chasing = true;
    r.grenadeCd = 1.5 + rng() * 1.2; r.chaseT = 0; r.mutateCd = 0;
    r.shudderT = 0.55;
    spawnInfectBurst(r.x, r.z);
    removeDetailed(r);
    S.player.biomass = Math.min(LOCKED.biomassCap,
      S.player.biomass + bioValue(r.role, elite !== false));
    S.infections++;
    if (!S.outbreakStarted) { S.outbreakStarted = true; sfx('outbreak'); }
    checkThreatAudio();
    if (counts().humans <= 0) endRun(true);
    return true;
  }
  function attack() {
    if (!S || S.over || S.paused || S.guideOpen)
      return { ok: false, reason: S && S.over ? 'over' : 'paused' };
    if (S.player.attackCd > 0) return { ok: false, reason: 'cooldown' };
    // Zones 1/2: INFECT_RANGE 72 + human radius 11 = 83 units = 3.735 m.
    var best = null, bd = LOCKED.infectRange + 11 * 0.045, bestEdge = 1e9;
    S.records.forEach(function (r) {
      if (r.state !== 'human' || r.inVehicle || isReservedSergeant(r)) return;
      var d = dist(r, S.player);
      if (d <= bd && d - 11 * 0.045 < bestEdge) {
        bd = d; bestEdge = d - 11 * 0.045; best = r;
      }
    });
    // Zones 1/2 doInfect vehicle reach: max(92, 72 + vehicle radius) units.
    var bestVehicle = null, vehicleEdge = 1e9;
    S.vehicles.forEach(function (v) {
      if (v.wrecked || !vehicleCrew(v).length) return;
      var radius = 28 * 0.045;
      var reach = Math.max(92, 72 + 28) * 0.045;
      var d = dist(v, S.player);
      if (d <= reach && d - radius < vehicleEdge) {
        vehicleEdge = d - radius; bestVehicle = v;
      }
    });
    if (bestVehicle && vehicleEdge < bestEdge) {
      S.player.attackCd = LEG.attackCd;
      burstParticles(S.player.x + Math.sin(S.player.yaw) * 18 * 0.045,
        S.player.z + Math.cos(S.player.yaw) * 18 * 0.045, 0x57e389, 5);
      var convertedCrew = infectVehicleCrew(bestVehicle, true);
      refreshHud();
      return { ok: convertedCrew > 0, vehicle: bestVehicle.id,
        vehicleType: bestVehicle.type, converted: convertedCrew,
        counts: counts(), biomass: S.player.biomass };
    }
    if (!best) {
      S.player.ringMissT = 0.45;
      burstParticles(S.player.x + Math.sin(S.player.yaw) * 18 * 0.045,
        S.player.z + Math.cos(S.player.yaw) * 18 * 0.045, 0xff7b6b, 3);
      sfx('infectWhiff');
      return { ok: false, reason: 'no human in infect range' };
    }
    S.player.attackCd = LEG.attackCd;
    burstParticles(S.player.x + Math.sin(S.player.yaw) * 18 * 0.045,
      S.player.z + Math.cos(S.player.yaw) * 18 * 0.045, 0x57e389, 5);
    sfx('infect');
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
    S.vehicles.slice().forEach(function (v) {
      if (!v.wrecked && vehicleCrew(v).length &&
          dist(v, cloud) <= LEG.grenadeRadius + 28 * 0.045)
        n += infectVehicleCrew(v, elite);
    });
    S.records.slice().forEach(function (r) {
      if (r.state === 'human' && !r.inVehicle && !isReservedSergeant(r) && dist(r, cloud) <= LEG.grenadeRadius) {
        if (r.squadId) {
          S.records.filter(function (x) { return x.squadId === r.squadId && x.state === 'human'; })
            .forEach(function (x) { if (infect(x, elite)) n++; });
        } else if (infect(r, elite)) n++;
      }
    });
    return n;
  }
  function burstParticles(x, z, color, n) {
    // Exact Zones 1/2 ball spec, one InstancedMesh (was up to 36 meshes /
    // draw calls — a direct endgame FPS spike). Far endgame bursts are
    // trimmed; near-player effects keep full counts.
    if (!S.parts) S.parts = [];
    var farEndgame = counts().infected >= 80 &&
      Math.hypot(x - S.player.x, z - S.player.z) > 28;
    var want = farEndgame ? Math.min(n, 4) : n;
    for (var i = 0; i < want; i++) {
      var a = rng() * Math.PI * 2, sp = (40 + rng() * 130) * 0.045;
      if (S.parts.length >= 36) S.parts.shift();
      S.parts.push({ x: x, y: 1 + rng() * 0.6, z: z,
        vx: Math.cos(a) * sp, vz: Math.sin(a) * sp,
        vy: 2.2 + rng() * 2.5, life: 0.5 + rng() * 0.4, color: color });
    }
  }
  function spawnInfectBurst(x, z) {
    // Exact Zones 1/2 spawnInfectBurst: 14 green + 10 lime balls plus
    // expanding ring/fill/puff, 0.72s. Fires for EVERY infection event:
    // player, zombie touch, grenade gas, Infector, vehicle crew.
    burstParticles(x, z, 0x57e389, 14);
    burstParticles(x, z, 0xa8ff6b, 10);
    if (!S.infectBursts) S.infectBursts = [];
    var burstCap = counts().infected >= 80 && Math.hypot(x - S.player.x, z - S.player.z) > 28 ? 1 : counts().infected >= 80 ? 2 : 6;
    while (S.infectBursts.length >= burstCap) {
      var old = S.infectBursts.shift();
      [old.ring, old.fill, old.puff].forEach(function (m) {
        if (m) { S.ctx.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
      });
    }
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.92, 20),
      new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.95,
        side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.16, z);
    ring.scale.set(0.45, 0.45, 1); ring.renderOrder = 4; S.ctx.scene.add(ring);
    var fill = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16),
      new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: 0.52,
        side: THREE.DoubleSide, depthWrite: false }));
    fill.rotation.x = -Math.PI / 2; fill.position.set(x, 0.14, z);
    fill.scale.set(0.45, 0.45, 1); fill.renderOrder = 4; S.ctx.scene.add(fill);
    var puff = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x7dff9e, transparent: true, opacity: 0.72,
        depthWrite: false }));
    puff.position.set(x, 0.95, z); puff.scale.set(0.55, 0.55, 0.55);
    puff.renderOrder = 5; S.ctx.scene.add(puff);
    S.infectBursts.push({ x: x, z: z, t: 0, dur: 0.72, ring: ring, fill: fill, puff: puff });
  }
  function updateInfectBursts(dt) {
    if (!S.infectBursts) return;
    for (var i = S.infectBursts.length - 1; i >= 0; i--) {
      var ib = S.infectBursts[i]; ib.t += dt;
      var k = Math.min(1, ib.t / ib.dur), sc = 0.45 + 2.45 * k;
      ib.ring.scale.set(sc, sc, 1); ib.ring.material.opacity = 0.95 * (1 - k);
      var fsc = 0.45 + 1.65 * k;
      ib.fill.scale.set(fsc, fsc, 1);
      ib.fill.material.opacity = 0.52 * Math.max(0, 1 - k * 1.15);
      var psc = 0.55 + 1.45 * k;
      ib.puff.scale.set(psc, psc, psc); ib.puff.position.y = 0.95 + k * 1.35;
      ib.puff.material.opacity = 0.72 * Math.max(0, 1 - k * 1.1);
      if (k >= 1) {
        [ib.ring, ib.fill, ib.puff].forEach(function (m) {
          S.ctx.scene.remove(m); m.geometry.dispose(); m.material.dispose();
        });
        S.infectBursts.splice(i, 1);
      }
    }
  }
  function landGrenade(tx, tz, elite) {
    // Exact Zones 1/2 detonation + spawnGasCloud presentation. The old
    // Zone 3 version was only a flat green disc ("green spot"), which Aaron
    // rejected against his Zone 1 screenshots.
    burstParticles(tx, tz, 0xa8ff6b, 16);
    burstParticles(tx, tz, 0x8ee63f, 10);
    sfx('explosion', false);
    var detRing = new THREE.Mesh(
      new THREE.RingGeometry(LEG.grenadeRadius * 0.90, LEG.grenadeRadius, 36),
      new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: 0.9,
        side: THREE.DoubleSide, depthWrite: false }));
    detRing.rotation.x = -Math.PI / 2; detRing.position.set(tx, 0.13, tz);
    detRing.renderOrder = 3; S.ctx.scene.add(detRing);
    var detFill = new THREE.Mesh(
      new THREE.CircleGeometry(LEG.grenadeRadius * 0.90, 32),
      new THREE.MeshBasicMaterial({ color: 0x8ee63f, transparent: true, opacity: 0.24,
        side: THREE.DoubleSide, depthWrite: false }));
    detFill.rotation.x = -Math.PI / 2; detFill.position.set(tx, 0.11, tz);
    detFill.renderOrder = 3; S.ctx.scene.add(detFill);
    S.smashes.push({ x: tx, z: tz, t: 0, dur: 0.55, mesh: detRing, fill: detFill,
      grenadeDetonation: true });
    gasTick({ x: tx, z: tz }, elite);
    var grp = new THREE.Group(); grp.position.set(tx, 0, tz); S.ctx.scene.add(grp);
    var mats = [];
    var discMat = new THREE.MeshBasicMaterial({ color: 0x7dff66, transparent: true,
      opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }); mats.push(discMat);
    var disc = new THREE.Mesh(new THREE.CircleGeometry(LEG.grenadeRadius, 28), discMat);
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.09; disc.renderOrder = 3; grp.add(disc);
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xa8ff6b, transparent: true,
      opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }); mats.push(ringMat);
    var ring = new THREE.Mesh(
      new THREE.RingGeometry(LEG.grenadeRadius * 0.90, LEG.grenadeRadius, 32), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.11; ring.renderOrder = 3; grp.add(ring);
    var activePuffs = 0;
    S.gasClouds.forEach(function (c) { activePuffs += c.puffs.length; });
    var puffCount = Math.min(6, Math.max(2, 28 - activePuffs));
    var puffRadius = LEG.grenadeRadius * 0.56, puffs = [];
    for (var i = 0; i < puffCount; i++) {
      var ang = (i / puffCount) * Math.PI * 2 + rng() * 0.35;
      var rad = i === 0 ? 0.15 : puffRadius * (0.45 + (i % 2) * 0.45);
      var pmat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8ee63f : 0x57e389,
        transparent: true, opacity: 0.46, depthWrite: false }); mats.push(pmat);
      var pm = new THREE.Mesh(new THREE.SphereGeometry(1, 7, 5), pmat);
      var bx = Math.cos(ang) * rad, bz = Math.sin(ang) * rad;
      var baseScale = 1.15 + (i % 3) * 0.28;
      pm.position.set(bx, 0.72 + (i % 2) * 0.25, bz);
      pm.scale.set(baseScale, baseScale * 0.72, baseScale);
      pm.renderOrder = 4; grp.add(pm);
      puffs.push({ mesh: pm, mat: pmat, bx: bx, bz: bz, by: pm.position.y,
        ang: ang, baseScale: baseScale, phase: i * 1.15 });
    }
    S.gasClouds.push({ x: tx, z: tz, t: 0, dur: 4.5, elite: elite, mesh: grp,
      discMat: discMat, ringMat: ringMat, puffs: puffs, mats: mats });
  }
  function throwGrenade(x, z, tx, tz, elite) {
    // Zones 1/2 clamp target 40 units (1.8m) inside world bounds.
    tx = clamp(tx, -105.75 + 40 * 0.045, 105.75 - 40 * 0.045);
    tz = clamp(tz, -75.825 + 40 * 0.045, 75.825 - 40 * 0.045);
    var mesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xa8ff6b }));
    mesh.position.set(x, 1.4, z); S.ctx.scene.add(mesh);
    var ring = new THREE.Mesh(
      new THREE.RingGeometry(LEG.grenadeRadius * 0.88, LEG.grenadeRadius, 32),
      new THREE.MeshBasicMaterial({ color: 0xa8ff6b, transparent: true, opacity: 0.65,
        side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(tx, 0.12, tz);
    ring.renderOrder = 3; S.ctx.scene.add(ring);
    S.grenades.push({ x: x, z: z, tx: tx, tz: tz, elite: elite,
      t: 0, dur: 0.85, mesh: mesh, ring: ring });
    sfx('grenadeLaunch');
  }
  function setZombieClass(r, kind) {
    removeLegacyZombie(r);
    r.mutation = kind; r.hp = LEG.hp[kind]; r.maxhp = LEG.hp[kind];
    r.atkCd = 0; r.grenadeCd = 1.5 + rng() * 1.2; r.chaseT = 0;
    r.mutateCd = 0; r.mutateAnimT = 0; r.smashCd = 0.4; r.smashAnimT = 0; r.smashPending = false; r.throwAnimT = 0; r.lungeAnimT = 0;
  }
  function mutate(kind) {
    if (!S || S.over || S.paused || S.guideOpen) return { ok: false, reason: 'paused' };
    if (kind === 'grenade') {
      if (S.player.grenadeCd > 0 || S.player.biomass < LEG.grenadeCost) {
        sfx('deny');
        return { ok: false, reason: S.player.grenadeCd > 0 ? 'cooldown' : 'biomass' };
      }
      S.player.biomass -= LEG.grenadeCost; S.player.grenadeCd = 4;
      S.player.throwAnimT = 0.55;
      throwGrenade(S.player.x, S.player.z,
        S.player.x + Math.sin(S.player.yaw) * LEG.grenadeThrow,
        S.player.z + Math.cos(S.player.yaw) * LEG.grenadeThrow, true);
      refreshHud(); return { ok: true, kind: kind, biomass: S.player.biomass };
    }
    var cost = LOCKED.costs[kind];
    if (S.player.biomass < cost) {
      sfx('mutateDenied'); flashDenied(kind);
      return { ok: false, reason: 'biomass', cost: cost };
    }
    var best = null, bd = LOCKED.mutationRange;
    S.records.forEach(function (r) {
      if (r.state !== 'infected' || r.mutation !== 'standard') return;
      var d = dist(r, S.player);
      if (d <= bd) { bd = d; best = r; }
    });
    if (!best) {
      sfx('mutateDenied'); flashDenied(kind);
      return { ok: false, reason: 'no standard zombie in ring' };
    }
    S.player.biomass -= cost; burstParticles(best.x, best.z, 0xc77dff, 22); setZombieClass(best, kind); S.mutations++;
    sfx('mutate', kind === 'brute' ? 'brutal' : kind, false);
    refreshHud(); return { ok: true, kind: kind, biomass: S.player.biomass };
  }
  function rebuildSpatialHash() {
    S.spatialHash = {};
    S.footHumans = []; S.infectedList = []; S.targetClaims = {};
    S.records.forEach(function (r) {
      if (r.state === 'infected') {
        S.infectedList.push(r);
        if (r.zombieTarget)
          S.targetClaims[r.zombieTarget.id] = (S.targetClaims[r.zombieTarget.id] || 0) + 1;
      } else if (r.state === 'human' && !r.inVehicle && !isReservedSergeant(r))
        S.footHumans.push(r);
      if (r.state === 'dead' || r.inVehicle || isReservedSergeant(r)) return;
      var key = Math.floor(r.x / 2) + ':' + Math.floor(r.z / 2);
      (S.spatialHash[key] || (S.spatialHash[key] = [])).push(r);
    });
  }
  function forEachSpatialNeighbor(r, radius, fn) {
    var cx = Math.floor(r.x / 2), cz = Math.floor(r.z / 2);
    var span = Math.ceil(radius / 2), checked = 0;
    for (var j = cz - span; j <= cz + span; j++)
      for (var i = cx - span; i <= cx + span; i++) {
        var bucket = S.spatialHash && S.spatialHash[i + ':' + j];
        if (!bucket) continue;
        for (var k = 0; k < bucket.length; k++) {
          var o = bucket[k];
          if (o === r) continue;
          if (++checked > 32) return;
          fn(o);
        }
      }
  }
  function spatialNeighbors(r, radius) {
    var out = [], cx = Math.floor(r.x / 2), cz = Math.floor(r.z / 2);
    var span = Math.ceil(radius / 2);
    for (var j = cz - span; j <= cz + span; j++) for (var i = cx - span; i <= cx + span; i++) {
      var bucket = S.spatialHash && S.spatialHash[i + ':' + j];
      if (bucket) bucket.forEach(function (o) { if (o !== r) out.push(o); });
    }
    return out;
  }
  function distributedHumanTarget(r) {
    r.targetRefreshT = (r.targetRefreshT || 0) - 1 / 30;
    if (r.zombieTarget && r.zombieTarget.state === 'human' &&
        !r.zombieTarget.inVehicle && r.targetRefreshT > 0)
      return { h: r.zombieTarget, d: dist(r.zombieTarget, r) };
    var claims = S.targetClaims || {};
    var best = null, bestScore = 1e9, bestD = 1e9;
    (S.footHumans || S.records).forEach(function (h) {
      if (h.state !== 'human' || h.inVehicle || isReservedSergeant(h)) return;
      var d = dist(h, r);
      var score = d + (claims[h.id] || 0) * 3.2 + ((r.id * 17 + h.id * 31) % 5) * 0.18;
      if (score < bestScore) { bestScore = score; best = h; bestD = d; }
    });
    if (r.zombieTarget && r.zombieTarget !== best && claims[r.zombieTarget.id])
      claims[r.zombieTarget.id]--;
    if (best && r.zombieTarget !== best)
      claims[best.id] = (claims[best.id] || 0) + 1;
    r.zombieTarget = best;
    r.targetRefreshT = 0.35 + ((r.id || 0) % 6) * 0.09;
    return { h: best, d: bestD };
  }
  function nearestHuman(x, z) {
    var best = null, bd = 1e9;
    (S.footHumans || S.records).forEach(function (r) {
      if (r.state !== 'human' || r.inVehicle || isReservedSergeant(r)) return;
      var d = Math.hypot(r.x - x, r.z - z);
      if (d < bd) { bd = d; best = r; }
    });
    return { h: best, d: bd };
  }
  function moveZombie(r, tx, tz, speed, dt) {
    var dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz);
    if (d < 0.01) { r.moving = false; return; }
    var sx = 0, sz = 0;
    forEachSpatialNeighbor(r, 1.5, function (o) {
      if (o.state !== 'infected') return;
      var ox = r.x - o.x, oz = r.z - o.z, od = Math.hypot(ox, oz);
      if (od > 0.01 && od < 1.55) {
        var push = (1.55 - od) * 1.9;
        sx += ox / od * push - oz / od * push * 0.35;
        sz += oz / od * push + ox / od * push * 0.35;
      }
    });
    moveToward(r, tx + sx * 1.8, tz + sz * 1.8, speed, dt, 0.35);
    r.yaw = turnToward(r.yaw, Math.atan2(dx, dz), dt * 5);
    r.moving = true; r.walk = (r.walk || 0) + dt * 9;
  }
  function chooseMutatorClass(r) {
    var bd = { soldier: 1e9, mp: 1e9, unarmed: 1e9 };
    S.records.forEach(function (h) {
      if (h.state !== 'human' || h.inVehicle || isReservedSergeant(h)) return;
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
  function killHuman(r) {
    if (r.state !== 'human') return;
    r.state = 'dead'; r.hp = Math.min(r.hp, 0); invalidateCounts(); removeDetailed(r);
    burstParticles(r.x, r.z, 0xff5a4e, 14);
    sfx('humanKilled');
    if (counts().humans <= 0) endRun(true);
  }
  function doBruteSmash(r) {
    r.smashCd = 1.6 + rng() * 0.35;
    sfx('bruteImpact');
    var radius = 118 * 0.045;
    var ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.88, radius, 36),
      new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: 0.9,
        side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(r.x, 0.14, r.z);
    ring.renderOrder = 3; S.ctx.scene.add(ring);
    S.smashes.push({ t: 0, dur: 0.6, mesh: ring });
    burstParticles(r.x, r.z, 0xff5a3c, 16);
    burstParticles(r.x, r.z, 0x8a7a5f, 10);
    burstParticles(r.x, r.z, 0xd9cdb4, 6);
    S.vehicles.forEach(function (v) {
      if (v.wrecked || dist(v, r) > radius + 1.2) return;
      // Zones 1/2: Brute slam deals 130 vehicle damage; third slam wrecks.
      damageVehicle(v, 130, 10, 2.6);
    });
    S.records.slice().forEach(function (h) {
      if (h.state !== 'human' || h.inVehicle || isReservedSergeant(h) || dist(h, r) > radius + 11 * 0.045) return;
      var dx = h.x - r.x, dz = h.z - r.z, d = Math.hypot(dx, dz) || 1;
      var nx = h.x + dx / d * 30 * 0.045, nz = h.z + dz / d * 30 * 0.045;
      if (!blocked(nx, nz, 0.35)) { h.x = nx; h.z = nz; }
      if (h.role === 'unarmed') {
        h.hp -= 34; burstParticles(h.x, h.z, 0xe8dcc8, 5); h.turnT = 0.35;
      } else {
        h.hp -= 45; burstParticles(h.x, h.z, 0xff5a4e, 8);
        if (h.hp <= 0) killHuman(h);
      }
    });
  }
  function stepZombie(r, dt) {
    var cls = r.mutation || 'standard';
    r.atkCd = Math.max(0, (r.atkCd || 0) - dt);
    r.throwAnimT = Math.max(0, (r.throwAnimT || 0) - dt);
    r.lungeAnimT = Math.max(0, (r.lungeAnimT || 0) - dt);
    if (r.turnT > 0) {
      r.turnT -= dt;
      if (r.turnT <= 0 && r.state === 'human') { infect(r, true); return; }
    }
    r.chasing = counts().humans > 0;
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
            var evolved = chooseMutatorClass(r);
            burstParticles(mt.x, mt.z, 0x39ff9e, 18);
            burstParticles(mt.x, mt.z, 0x00d9ff, 12);
            setZombieClass(mt, evolved);
            sfx('mutate', evolved === 'brute' ? 'brutal' : evolved, true);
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
          r.grenadeCd = 3; r.throwAnimT = 0.55;
          throwGrenade(r.x, r.z, nh.h.x, nh.h.z, false);
        } else r.grenadeCd = 0.35;
      }
    }
    if (cls === 'brute') {
      r.smashCd = (r.smashCd || 0) - dt;
      if (r.smashAnimT > 0) {
        r.smashAnimT -= dt; r.moving = false;
        if (r.smashPending && r.smashAnimT <= 0.43) {
          r.smashPending = false; doBruteSmash(r);
        }
        return;
      }
      var veh = null, vd = 1e9;
      S.vehicles.forEach(function (v) {
        if (v.wrecked) return;
        var d = dist(v, r); if (d < vd) { vd = d; veh = v; }
      });
      var nh2 = nearestHuman(r.x, r.z);
      var smashRadius = 118 * 0.045;
      if (r.smashCd <= 0 &&
          ((veh && vd <= smashRadius + 1.2) || nh2.d <= smashRadius + 11 * 0.045)) {
        r.smashAnimT = 1.15; r.smashPending = true; r.moving = false;
        sfx('bruteWindup');
        return;
      }
      if (veh && vd <= 175 * 0.045 && vd < nh2.d * 1.25) {
        if (vd > smashRadius) moveZombie(r, veh.x, veh.z, LEG.speed.bruteMid, dt);
        else r.moving = false;
        return;
      }
    }
    // Occupied vehicles are valid zombie targets. Infector contact turns
    // the whole crew (Zones 1/2); other classes batter the vehicle.
    var occupiedVehicle = null, ovd = 1e9;
    S.vehicles.forEach(function (v) {
      if (v.wrecked || !vehicleCrew(v).length) return;
      var d = dist(v, r);
      if (d < ovd) { ovd = d; occupiedVehicle = v; }
    });
    var footTarget = distributedHumanTarget(r);
    if (occupiedVehicle && cls !== 'mutator' &&
        (S.endgameActive || !footTarget.h || ovd < footTarget.d)) {
      if (ovd > 2.05) {
        moveZombie(r, occupiedVehicle.x, occupiedVehicle.z, LEG.speed[cls], dt);
      } else if (cls === 'infector') {
        r.lungeAnimT = 0.35; infectVehicleCrew(occupiedVehicle, false);
      } else if (cls !== 'brute' && r.atkCd <= 0) {
        // Zones 1/2 batter damage = zombie class damage, 0.8s cooldown:
        // Standard 9, Runner 11 (Infector turns crew, Brute smashes).
        r.atkCd = 0.8;
        damageVehicle(occupiedVehicle,
          cls === 'runner' ? 11 : cls === 'standard' ? 9 : 0, 6);
      }
      return;
    }
    var tgt = footTarget;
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
      if (h.role === 'unarmed') {
        if (cls === 'infector') r.lungeAnimT = 0.35;
        infect(h, cls !== 'standard');
      } else if (r.atkCd <= 0) {
        if (cls === 'brute') {
          r.atkCd = 0.8; h.hp -= 34; burstParticles(h.x, h.z, 0xff5a4e, 6);
          if (h.hp <= 0) killHuman(h);
        } else {
          burstParticles(h.x, h.z, 0x7dff9e, 5);
          if (cls === 'infector') r.lungeAnimT = 0.35;
          r.atkCd = cls === 'runner' ? 0.65 : 0.75;
          h.infHits = (h.infHits || 0) + (cls === 'runner' ? 2 : 1);
          if (h.infHits >= 4) infect(h, cls !== 'standard');
        }
      }
    }
  }
  function isReservedSergeant(r) {
    return !S.sergeantsDeployed && (r.role === 'sergeant' || !!r.squadId);
  }
  function deploySergeants(reason) {
    if (S.sergeantsDeployed) return 0;
    S.sergeantsDeployed = true;
    S.sergeantDeployReason = reason || 'severe';
    var deployed = 0;
    S.records.forEach(function (r) {
      if (r.state !== 'human' || !(r.role === 'sergeant' || r.squadId)) return;
      deployed++;
      r.reservedUntilSevere = false;
      r.poseMode = r.squadId ? 'idle' : (r.route ? 'march' : 'idle');
      r.moving = false; r.acquireT = 0; r.burstLeft = 0;
      removeDetailed(r);
    });
    S.squadT = 0; S.squadX = -21; S.squadZ = 17.5; S.squadYaw = 0;
    S.squadDist = nearestArcDist(S.squadArc, S.squadX, S.squadZ);
    sfx('deploy', 'mil');
    refreshHud();
    return deployed;
  }
  function applyThreatConversion() {
    var level = threatLevel();
    var deployableHumans = S.records.some(function (r) {
      return r.state === 'human' && !isReservedSergeant(r);
    });
    if (level >= 4 || !deployableHumans)
      deploySergeants(level >= 4 ? 'severe' : 'no-deployable-humans');
    if (level < 1) return;
    if (!S.conversionBaseline) {
      S.conversionBaseline = S.records.filter(function (r) {
        return r.state === 'human' && r.role === 'unarmed' && !r.inVehicle && !r.squadId;
      }).length;
      S.severeEligibleUnarmed = S.conversionBaseline;
    }
    // Aaron staged response, cumulative by Severe: Moderate 25%, High 45%,
    // Moderately High 65%, Severe 80% of baseline unarmed. Population and
    // identities are preserved; converted records hunt immediately.
    var cumulative = [0, 0.25, 0.45, 0.65, LOCKED.severeConversion][level];
    var targetTotal = Math.floor(S.conversionBaseline * cumulative);
    S.severeConversionTarget = Math.floor(S.conversionBaseline * LOCKED.severeConversion);
    if (S.severeConvertedCount >= targetTotal) {
      if (level >= 4 && !S.severeConverted) { S.severeConverted = true; sfx('severe'); }
      return;
    }
    var eligible = S.records.filter(function (r) {
      return r.state === 'human' && r.role === 'unarmed' && !r.inVehicle && !r.squadId;
    }).sort(function (a, b) {
      return Math.min(dist(a, S.player), 999) - Math.min(dist(b, S.player), 999) || a.id - b.id;
    });
    var want = Math.min(targetTotal - S.severeConvertedCount, eligible.length);
    // Deterministic spread through eligible list, nearest-biased by sort.
    for (var i = 0; i < want; i++) {
      var r = eligible[Math.floor(i * eligible.length / Math.max(1, want))];
      if (!r || r.role !== 'unarmed') continue;
      removeDetailed(r); r.role = 'soldier'; invalidateCounts(); r.severeConverted = true;
      r.conversionStage = level; r.deployedChase = true;
      r.hp = 85; r.maxhp = 85; r.speed = Math.max(r.speed || 0, 104 * 0.045);
      r.poseMode = 'march'; r.acquireT = 0; r.burstLeft = 0; r.fireT = 0.2;
      r.navPath = null;
      S.severeConvertedCount++; S.conversionCounts[level]++;
      S.severeConvertedIds.push(r.id);
    }
    S.conversionStage = Math.max(S.conversionStage, level);
    if (level >= 4 && !S.severeConverted) { S.severeConverted = true; sfx('severe'); }
    else if (want > 0) sfx('deploy', 'mil');
    refreshHud();
  }
  function applySevereConversion() { applyThreatConversion(); }
  function nearestInfectedDist(r) {
    var bd = 1e9;
    (S.infectedList || S.records).forEach(function (z) {
      if (z.state === 'infected') bd = Math.min(bd, dist(z, r));
    });
    return bd;
  }
  function stepHuman(r, dt) {
    if (r.state !== 'human' || r.inVehicle || isReservedSergeant(r)) return;
    // Pedestrian yield: step out of a driving vehicle's path so patrols
    // never sit blocked forever by one standing person (Aaron 2026-12-26
    // intersection/aisle stuck vehicles).
    for (var vi = 0; vi < S.vehicles.length; vi++) {
      var vv = S.vehicles[vi];
      if (vv.state !== 'drive' || vv.wrecked) continue;
      var vx = Math.sin(vv.yaw), vz = Math.cos(vv.yaw);
      var ox = r.x - vv.x, oz = r.z - vv.z;
      var fwd = ox * vx + oz * vz, lat = ox * vz - oz * vx;
      if (fwd > -1 && fwd < 7 && Math.abs(lat) < 2.4) {
        var side = lat >= 0 ? 1 : -1;
        moveToward(r, clamp(r.x + vz * side * 3, -102, 102),
          clamp(r.z - vx * side * 3, -72, 72), 2.4, dt, 0.35);
        r.moving = true; r.poseMode = 'walk';
        return;
      }
    }
    if (r.squadId) return; // squad handled as one grouped tactical unit
    var huntRange = [26, 38, 55, 75, 999][threatLevel()];
    if (counts().infected > 0 && r.role !== 'unarmed' &&
        (r.deployedChase || r.severeConverted || threatLevel() >= 1 ||
         Math.min(dist(r, S.player), nearestInfectedDist(r)) <= huntRange)) {
      var target = S.player, td = dist(S.player, r);
      r.huntRefreshT = (r.huntRefreshT || 0) - dt;
      if (r.huntTarget && r.huntTarget.state === 'infected' && r.huntRefreshT > 0) {
        var htd = dist(r.huntTarget, r);
        if (htd < td) { td = htd; target = r.huntTarget; }
      } else {
        r.huntTarget = null;
        (S.infectedList || S.records).forEach(function (z) {
          if (z.state !== 'infected') return;
          var zd = dist(z, r);
          if (zd < td) { td = zd; target = z; r.huntTarget = z; }
        });
        r.huntRefreshT = 0.3 + ((r.id || 0) % 5) * 0.07;
      }
      if (!r.deployedChase && !r.severeConverted && td > huntRange && threatLevel() < 4) {
        // Too far to respond yet; patrol/idle below.
      } else {
      var combatRange = (r.role === 'mp' ? 180 : 195) * 0.045;
      r.yaw = turnToward(r.yaw, Math.atan2(target.x - r.x, target.z - r.z), dt * 5);
      if (td > combatRange * 0.82 || !losClear(r.x, r.z, target.x, target.z)) {
        moveToward(r, target.x, target.z,
          r.role === 'mp' ? 96 * 0.045 : 104 * 0.045, dt, 0.35);
        r.moving = true; r.poseMode = r.role === 'mp' ? 'walk' : 'march';
      } else { r.moving = false; r.poseMode = 'aim'; }
      return;
      }
    }
    if (r.role === 'unarmed' && counts().infected > 0) {
      var threat = null, td = 210 * 0.045;
      r.fleeRefreshT = (r.fleeRefreshT || 0) - dt;
      if (r.fleeTarget && r.fleeTarget.state === 'infected' && r.fleeRefreshT > 0) {
        var fd = dist(r.fleeTarget, r);
        if (fd < td) { td = fd; threat = r.fleeTarget; }
      } else {
        r.fleeTarget = null;
        (S.infectedList || S.records).forEach(function (z) {
          if (z.state !== 'infected') return;
          var d = dist(z, r); if (d < td) { td = d; threat = z; r.fleeTarget = z; }
        });
        r.fleeRefreshT = 0.3 + ((r.id || 0) % 5) * 0.07;
      }
      var pd = dist(S.player, r);
      var flee = threat || (pd < 150 * 0.045 ? S.player : null);
      if (flee) {
        var fx = r.x - flee.x, fz = r.z - flee.z, fl = Math.hypot(fx, fz) || 1;
        moveToward(r, clamp(r.x + fx / fl * 9, -102, 102),
          clamp(r.z + fz / fl * 9, -72, 72), 62 * 0.045 * 2.35, dt, 0.35);
        r.yaw = turnToward(r.yaw, Math.atan2(fx, fz), dt * 5);
        r.moving = true; r.poseMode = 'walk'; return;
      }
    }
    if (r.poseMode === 'aim' || !r.route) { r.moving = false; return; }
    // Idle personnel periodically walk to another nearby position and back.
    if (r.home) {
      r.idleT = (r.idleT || 0) - dt;
      if (r.idleT <= 0) {
        r.idleTarget = null;
        for (var idleTry = 0; idleTry < 8 && !r.idleTarget; idleTry++) {
          var idleCandidate = {
            x: clamp(r.home.x + (rng() - 0.5) * 8, -102, 102),
            z: clamp(r.home.z + (rng() - 0.5) * 8, -72, 72)
          };
          if (!staticBlocked(idleCandidate.x, idleCandidate.z, 0.4))
            r.idleTarget = idleCandidate;
        }
        r.idleT = 3 + rng() * 5;
      }
      var target = r.idleTarget || r.home;
      var dx = target.x - r.x, dz = target.z - r.z, d = Math.hypot(dx, dz);
      if (d > 0.35) {
        moveToward(r, target.x, target.z, 1.15, dt, 0.35);
        r.yaw = turnToward(r.yaw, Math.atan2(dx, dz), dt * 4);
        r.moving = true; r.poseMode = 'walk';
      } else { r.moving = false; r.poseMode = 'idle'; }
      return;
    }
    var p = posAtArc(r.route.arc, r.arcDist + 3);
    if (Math.hypot(p.x - r.x, p.z - r.z) < 1.0) {
      r.arcDist += 3;
      p = posAtArc(r.route.arc, r.arcDist + 3);
    }
    moveToward(r, p.x, p.z, Math.max(r.speed, 1.15), dt, 0.35);
    r.yaw = turnToward(r.yaw, Math.atan2(p.x - r.x, p.z - r.z), dt * 3);
    r.moving = true;
    r.poseMode = r.role === 'soldier' || r.role === 'sergeant' ? 'march' : 'walk';
  }
  function stepSquad(dt) {
    if (!S.sergeantsDeployed) return;
    var squad = S.records.filter(function (r) { return r.squadId; });
    var leader = squad.find(function (r) { return r.squadRole === 'leader'; });
    if (!leader || leader.state !== 'human') return;
    var combat = squad.some(function (r) { return r.poseMode === 'aim'; });
    S.squadT += dt;
    var cycle = S.squadT % 24;
    var mode = combat ? 'aim' : cycle < 6 ? 'idle' : cycle < 16 ? 'march' : cycle < 20 ? 'idle' : 'march';
    if (mode === 'march' || combat) {
      var squadTarget = null, squadTd = 1e9;
      S.records.forEach(function (z) {
        if (z.state !== 'infected') return;
        var zd = Math.hypot(z.x - S.squadX, z.z - S.squadZ);
        if (zd < squadTd) { squadTd = zd; squadTarget = z; }
      });
      var pd = Math.hypot(S.player.x - S.squadX, S.player.z - S.squadZ);
      if (pd < squadTd) { squadTd = pd; squadTarget = S.player; }
      if (!S.squadNav) S.squadNav = { id: 999 };
      var center = S.squadNav; center.x = S.squadX; center.z = S.squadZ;
      if (squadTarget && squadTd > 7) {
        moveToward(center, squadTarget.x, squadTarget.z, 1.55, dt, 1.25);
        S.squadX = center.x; S.squadZ = center.z;
        S.squadYaw = turnToward(S.squadYaw,
          Math.atan2(squadTarget.x - S.squadX, squadTarget.z - S.squadZ), dt * 3);
        mode = 'march';
      } else if (mode === 'march') {
        var arc = S.squadArc;
        S.squadDist += 1.35 * dt;
        var p = posAtArc(arc, S.squadDist);
        moveToward(center, p.x, p.z, 1.35, dt, 1.25);
        S.squadX = center.x; S.squadZ = center.z; S.squadYaw = p.yaw;
      }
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
  function damageTarget(target, dmg, fromX, fromZ) {
    if (target === S.player) {
      burstParticles(S.player.x, S.player.z, 0xff5a4e, 4);
      if (fromX !== undefined && fromZ !== undefined) {
        S.dmgDirX = fromX; S.dmgDirZ = fromZ; S.dmgDirT = 0.72;
      }
      S.player.hp = Math.max(0, S.player.hp - dmg);
      if (S.player.hp <= 0) endRun(false);
    } else {
      target.hp -= dmg;
      if (target.hp <= 0 && target.state === 'infected') {
        burstParticles(target.x, target.z, 0x3f7a3a, 10);
        target.state = 'dead'; removeLegacyZombie(target); invalidateCounts(); S.zombieDeaths++;
        sfx('humanKilled');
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
      if (r.state !== 'human' || r.role === 'unarmed' || r.inVehicle || isReservedSergeant(r)) return;
      var range = (r.role === 'mp' ? 190 : 210) * 0.045;
      var target = null, td = 1e9;
      r.combatRefreshT = (r.combatRefreshT || 0) - dt;
      if (r.combatTarget && r.combatTarget.state === 'infected' &&
          r.combatRefreshT > 0) {
        target = r.combatTarget; td = dist(target, r);
      } else {
        (S.infectedList || S.records).forEach(function (z) {
          if (z.state !== 'infected') return;
          var d = dist(z, r) + Math.max(0, z.hp || 0) * 0.035;
          if (d < td) { td = dist(z, r); target = z; }
        });
        r.combatTarget = target;
        r.combatRefreshT = 0.22 + ((r.id || 0) % 4) * 0.06;
      }
      var pd = dist(S.player, r);
      if (!target || (pd <= 4.2 && pd < td * 0.6)) { target = S.player; td = pd; }
      if (td > range) {
        if (r.poseMode === 'aim') r.poseMode = r.route ? 'march' : 'idle';
        r.acquireT = 0; r.burstLeft = 0; r.fireT = 0; return;
      }
      candidates.push({ r: r, target: target, d: td, range: range });
    });
    candidates.sort(function (a, b) {
      return ((b.r.deployedChase ? 1 : 0) - (a.r.deployedChase ? 1 : 0)) || a.d - b.d;
    });
    var cap = Math.min(8, 4 + threat);
    candidates.forEach(function (c, idx) {
      var r = c.r;
      if (idx >= cap) {
        if (r.poseMode === 'aim') r.poseMode = r.route ? 'march' : 'idle';
        r.acquireT = 0; r.burstLeft = 0;
        return;
      }
      r.poseMode = 'aim'; r.moving = false;
      r.yaw = turnToward(r.yaw, Math.atan2(c.target.x - r.x, c.target.z - r.z), dt * 4);
      r.acquireT = (r.acquireT || 0) + dt;
      if (r.acquireT < 0.75) return;
      r.fireT = (r.fireT || 0) - dt;
      if (r.fireT > 0) return;
      if (!losClear(r.x, r.z, c.target.x, c.target.z)) {
        r.fireT = 0.25; r.burstLeft = 0; return;
      }
      S.shotsFired++;
      sfx('gunshot', r.role === 'mp' ? 'police' : 'mil');
      var hitChance = c.target === S.player ?
        0.50 - 0.28 * (c.d / c.range) : 0.64 - 0.30 * (c.d / c.range);
      spawnProjectile(r.x, r.z, c.target.x, c.target.z,
        c.target === S.player ? LOCKED.damage[r.role] :
          Math.round(LOCKED.damage[r.role] * 1.15),
        r.role === 'mp' ? 'police' : 'mil', hitChance);
      if (r.role === 'mp') r.fireT = 0.38;
      else {
        if (!r.burstLeft) r.burstLeft = LOCKED.burst[r.role];
        r.burstLeft--;
        r.fireT = r.burstLeft > 0 ? 0.085 : 1.25;
      }
    });
    S.vehicles.forEach(function (v) {
      if (v.stunT > 0) { v.stunT = Math.max(0, v.stunT - dt); return; }
      if (v.type !== 'jeep' || v.wrecked || !vehicleCrew(v).length) return;
      var target = null, d = 1e9;
      v.combatRefreshT = (v.combatRefreshT || 0) - dt;
      if (v.combatTarget && v.combatTarget.state === 'infected' &&
          v.combatRefreshT > 0) {
        target = v.combatTarget; d = dist(target, v);
      } else {
        (S.infectedList || S.records).forEach(function (z) {
          if (z.state !== 'infected') return;
          var zd = dist(z, v) + Math.max(0, z.hp || 0) * 0.035;
          if (zd < d) { d = dist(z, v); target = z; }
        });
        v.combatTarget = target; v.combatRefreshT = 0.25;
      }
      var pd = dist(S.player, v);
      if (!target || (pd <= 4.2 && pd < d * 0.6)) { target = S.player; d = pd; }
      if (d > 235 * 0.045) {
        v.acquireT = 0; v.acquireTarget = null; v.burstLeft = 0; return;
      }
      if (v.acquireTarget !== target) { v.acquireTarget = target; v.acquireT = 0; }
      v.acquireT = (v.acquireT || 0) + dt;
      if (v.acquireT < 0.75) return;
      v.fireT = (v.fireT || 0) - dt;
      if (v.fireT > 0) return;
      if (!losClear(v.x, v.z, target.x, target.z)) {
        v.fireT = 0.3; v.burstLeft = 0; return;
      }
      if (!v.burstLeft) v.burstLeft = LOCKED.burst.jeep;
      S.shotsFired++;
      sfx('gunshot', 'mg');
      var hitChance = target === S.player ?
        0.46 - 0.26 * (d / (235 * 0.045)) : 0.62 - 0.28 * (d / (235 * 0.045));
      spawnProjectile(v.x, v.z, target.x, target.z,
        target === S.player ? LOCKED.damage.jeep :
          Math.round(LOCKED.damage.jeep * 1.15), 'mg', hitChance);
      v.burstLeft--; v.fireT = v.burstLeft > 0 ? 0.05 : 1.0;
    });
  }
  function vehiclesStagger(id) {
    var order = ['veh_mpsuv_gate', 'veh_jeep_hq_1', 'veh_mpsuv_med',
      'veh_jeep_fuel', 'veh_mp_jeep_row1_1', 'veh_mp_suv_pool_1'];
    var i = order.indexOf(id);
    return i < 0 ? 30 : i * 7;
  }
  function vehicleRoute(v) {
    // Aaron 2026-12-26: two MP SUVs stuck nose-to-nose at an intersection.
    // Root cause: entry/return segments shared the road-centre lane in
    // opposite directions, and blocked vehicles crept into each other.
    // Fix: ONE-WAY loop in right-hand lanes (northbound x=-44.6, eastbound
    // z=-42.4, southbound x=44.6, westbound z=42.4; return lanes x=-41.4 /
    // z=45.6). Every district entry joins in the loop direction and every
    // exit leaves in the loop direction, so no two patrol vehicles ever
    // travel toward each other in the same lane.
    var h = v.home;
    var loop = [{ x: -44.6, z: 42.4 }, { x: -44.6, z: -42.4 },
      { x: 44.6, z: -42.4 }, { x: 44.6, z: 42.4 }];
    function P(x, z) { return { x: x, z: z }; }
    if (v.districtId === 'east_motor_pool') {
      // Exit via the clear aisle between parked rows (z=15.75 for the row
      // jeeps; the pool SUV row is already clear), west to the southbound
      // lane, full loop, east back home. Driving straight west from a row
      // space is blocked by the parked neighbour.
      var aisleZ = h.z < 16 ? 15.75 : h.z;
      return [P(h.x, h.z), P(h.x, aisleZ), P(44.6, aisleZ), loop[3], loop[0],
        loop[1], loop[2], P(44.6, aisleZ), P(h.x, aisleZ), P(h.x, h.z)];
    }
    if (v.districtId === 'fuel_depot') {
      // North to westbound lane; return eastbound z=45.6, then south home.
      return [P(h.x, h.z), P(h.x, 42.4), loop[0], loop[1], loop[2],
        P(44.6, 45.6), P(h.x, 45.6), P(h.x, h.z)];
    }
    if (v.districtId === 'medical_facility') {
      // East to northbound lane; return southbound x=-41.4, then west home.
      return [P(h.x, h.z), P(-44.6, h.z), loop[1], loop[2], loop[3],
        P(-41.4, 42.4), P(-41.4, h.z), P(h.x, h.z)];
    }
    if (v.districtId === 'headquarters') {
      // HQ itself blocks the north exit: go south to the z=-4 road,
      // eastbound lane z=-2.4 to the loop; return westbound z=-5.6.
      return [P(h.x, h.z), P(h.x, -2.4), P(44.6, -2.4), loop[3], loop[0],
        loop[1], loop[2], P(44.6, -5.6), P(h.x, -5.6), P(h.x, h.z)];
    }
    // South gate / default: north to westbound lane, loop, south home.
    return [P(h.x, h.z), P(h.x, 42.4), loop[0], loop[1], loop[2], loop[3],
      P(h.x, 42.4), P(h.x, h.z)];
  }
  function stepVehicles(dt) {
    S.vehicles.forEach(function (v) {
      syncVehicleCrew(v);
      if (v.wrecked || v.state === 'disabled' || v.state === 'crew-deployed' ||
          v.state === 'crew-infected') { v.speed = 0; return; }
      if (v.stunT > 0) { v.speed = 0; return; }
      // Zones 1/2 squad-car behavior adapted to MP SUV: after outbreak,
      // pull up/stop and put both live MP occupants out to chase/fight.
      // 155 units = 6.975 m original deploy distance; parked Zone 3 SUVs
      // use 12 m so a nearby outbreak does not leave occupants sitting.
      if (vehicleCrew(v).length && counts().infected > 0) {
        var target = S.player, td = dist(S.player, v);
        v.threatRefreshT = (v.threatRefreshT || 0) - dt;
        if (v.threatTarget && v.threatTarget.state === 'infected' &&
            v.threatRefreshT > 0) {
          var vtd = dist(v.threatTarget, v);
          if (vtd < td) { td = vtd; target = v.threatTarget; }
        } else {
          v.threatTarget = null;
          (S.infectedList || S.records).forEach(function (z) {
            if (z.state !== 'infected') return;
            var zd = dist(z, v);
            if (zd < td) { td = zd; target = z; v.threatTarget = z; }
          });
          v.threatRefreshT = 0.3;
        }
        var deployRange = v.activePatrol ? 14 : 14;
        if (v.deploying) {
          v.speed = 0; v.deployT -= dt;
          if (v.deployT <= 0) deployVehicleCrew(v);
          return;
        }
        if (td <= deployRange) {
          v.deploying = true; v.deployT = 1.4; v.speed = 0;
          v.yaw = turnToward(v.yaw, Math.atan2(target.x - v.x, target.z - v.z), dt * 2);
          return;
        }
        if (v.activePatrol && td <= 32 && losClear(v.x, v.z, target.x, target.z)) {
          var desired = Math.atan2(target.x - v.x, target.z - v.z);
          v.yaw = turnToward(v.yaw, desired, dt * 1.5);
          var nx2 = v.x + Math.sin(v.yaw) * 6.5 * dt;
          var nz2 = v.z + Math.cos(v.yaw) * 6.5 * dt;
          var hit2 = S.colliders.some(function (c) {
            return c.height > 1.2 && Math.abs(nx2 - c.cx) < c.hx + 0.8 &&
              Math.abs(nz2 - c.cz) < c.hz + 1.2;
          });
          if (!hit2) { v.x = nx2; v.z = nz2; v.speed = 6.5; syncVehicleCrew(v); }
          else v.speed = 0;
          return;
        }
      }
      if (!v.activePatrol) return;
      v.stateT -= dt;
      if (v.state === 'parked') {
        v.speed = 0;
        if (v.stateT <= 0) {
          v.state = 'drive'; v.wpIdx = 1; v.blockedT = 0; v.honkCd = 0;
          sfx('deploy', v.type === 'jeep' ? 'mil' : 'police');
        }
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
      var blockedAhead = false, blockedByVehicle = false, blockerId = null;
      S.vehicles.forEach(function (o) {
        if (o === v || o.wrecked) return;
        var ox = o.x - v.x, oz = o.z - v.z;
        var forward = ox * aheadX + oz * aheadZ;
        var lateral = Math.abs(ox * aheadZ - oz * aheadX);
        if (forward > 0 && forward < 6.5 && lateral < 2.2) {
          blockedAhead = true; blockedByVehicle = true; blockerId = o.id;
        }
      });
      forEachSpatialNeighbor(v, 6.5, function (r) {
        if (r.state === 'dead' || r.inVehicle || isReservedSergeant(r)) return;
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
      v.honkCd = Math.max(0, (v.honkCd || 0) - dt);
      if (blockedAhead) {
        v.blockedT = (v.blockedT || 0) + dt;
        if (v.blockedT > 1 && v.honkCd <= 0 && dist(v, S.player) < 380 * 0.045) {
          sfx('honk'); v.honkCd = 2.5 + rng() * 4;
        }
        // Never drive through a person/vehicle. After a long yield, creep
        // only when the blocker is no longer centered in the lane.
        var centered = false, closePerson = false;
        forEachSpatialNeighbor(v, 6.5, function (r) {
          if (r.state === 'dead' || r.inVehicle || isReservedSergeant(r)) return;
          var ox = r.x - v.x, oz = r.z - v.z;
          var forward = ox * aheadX + oz * aheadZ;
          var lateral = Math.abs(ox * aheadZ - oz * aheadX);
          if (forward > 0 && forward < 4.5 && lateral < 0.8) centered = true;
          if (forward > 0 && forward < 1.8 && lateral < 1.1) closePerson = true;
          if (forward > 0 && forward < 4.5 && lateral < 1.6)
            v.blockerInfo = 'person:' + r.id + ':' + r.role + '@' +
              r.x.toFixed(1) + ',' + r.z.toFixed(1);
        });
        if (blockedByVehicle) v.blockerInfo = 'vehicle:' + blockerId;
        if (blockedByVehicle) {
          // Deadlock breaker (residual head-on from pursuit/off-route):
          // after 6s the lower-priority vehicle pulls right and waits.
          if (v.blockedT > 6 && blockerId && v.id < blockerId) {
            var rx = v.x + Math.cos(v.yaw) * 2.2, rz = v.z - Math.sin(v.yaw) * 2.2;
            var rHit = S.colliders.some(function (c) {
              return c.height > 1.2 && Math.abs(rx - c.cx) < c.hx + 0.8 &&
                Math.abs(rz - c.cz) < c.hz + 1.2;
            });
            if (!rHit) { v.x = rx; v.z = rz; }
            v.blockedT = 0;
          }
          v.speed = 0; return;
        }
        // Person still in the lane after a 4s yield (pedestrian yield
        // normally clears them): creep around at walking pace, steering
        // right, never closer than the close-person stop above.
        if (v.blockedT < 4 || closePerson) { v.speed = 0; return; }
        if (centered) desiredYaw += 0.55;
      } else v.blockedT = 0;
      var yawDiff = Math.abs(angleDiff(desiredYaw, v.yaw));
      v.yaw = turnToward(v.yaw, desiredYaw, dt * 1.5);
      var align = clamp(Math.cos(yawDiff), 0, 1);
      var targetSpeed = 6.5 * align * (blockedAhead ? 0.18 : 1);
      v.speed = Math.min(targetSpeed, (v.speed || 0) + dt * 4);
      if (yawDiff > 1.15) v.speed = 0;
      var nx = v.x + Math.sin(v.yaw) * v.speed * dt;
      var nz = v.z + Math.cos(v.yaw) * v.speed * dt;
      var hitCollider = S.colliders.some(function (c) {
        return c.height > 1.2 && Math.abs(nx - c.cx) < c.hx + 0.8 &&
          Math.abs(nz - c.cz) < c.hz + 1.2;
      });
      if (!hitCollider) { v.x = nx; v.z = nz; }
      else v.speed = 0;
    });
  }
  function ensureDetailed(r) {
    if (r.detailed || r.state !== 'human') return;
    var template = S.templates[r.role];
    var root = mergeCharacterRoot(window.PZGLB.clone(template));
    root.position.set(r.x, 0, r.z); root.rotation.y = r.yaw;
    var meshes=[]; root.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; if (/MuzzleFlash|WeaponBack/.test(o.name || '')) o.visible = false; meshes.push(o); } });
    S.ctx.scene.add(root);
    var mixer = new THREE.AnimationMixer(root);
    var actions = {};
    template.animations.forEach(function (clip) {
      actions[clip.name] = mixer.clipAction(clip);
    });
    r.detailed = { root: root, mixer: mixer, actions: actions, current: null, meshes: meshes };
  }
  function syncPersonnel(dt) {
    var humans = S.records.filter(function (r) {
      if (r.state !== 'human' || r.inVehicle || isReservedSergeant(r)) return false;
      r._pd = dist(r, S.player); return true;
    }).sort(function (a, b) {
      return ((b.squadId ? 2 : b.severeConverted ? 1 : 0) -
        (a.squadId ? 2 : a.severeConverted ? 1 : 0)) || a._pd - b._pd;
    });
    var infectedCount = counts().infected;
    var cleanupHumans = counts().humans <= 15;
    var detailedCap = cleanupHumans ? 10 : infectedCount >= 80 ? 5 :
      infectedCount > 40 ? 8 : infectedCount > 0 ? 10 : 15;
    var detailedRange = cleanupHumans ? 52 : infectedCount >= 80 ? 42 :
      infectedCount > 0 ? 46 : 52;
    var detailedCount = 0;
    humans.forEach(function (r) {
      var d = r._pd;
      var want = S.player.overview ? false :
        (r.squadId ? d <= 64 : d <= detailedRange) && detailedCount < detailedCap;
      if (want) {
        ensureDetailed(r); detailedCount++;
        r.detailed.root.visible = true;
        r.detailed.root.position.set(r.x, 0, r.z);
        r.detailed.root.rotation.y = r.yaw;
        var clip = r.poseMode === 'aim' ? 'shooting' : r.poseMode;
        if (!r.detailed.actions[clip]) clip = r.moving ? 'walk' : 'idle';
        if (r.detailed.current !== clip) {
          if (r.detailed.current && r.detailed.actions[r.detailed.current])
            r.detailed.actions[r.detailed.current].fadeOut(0.12);
          if (r.detailed.actions[clip]) r.detailed.actions[clip].reset().fadeIn(0.12).play();
          r.detailed.current = clip;
        }
        if (d < 18 || ((S.frame + r.id) % 2 === 0)) r.detailed.mixer.update(d < 18 ? dt : dt * 2);
      } else if (r.detailed) {
        if (d > detailedRange + 14 || S.player.overview) removeDetailed(r);
        else r.detailed.root.visible = false;
      }
    });
    S.detailedCount = detailedCount;
    S.detailedCap = detailedCap; S.detailedRange = detailedRange;
    // Beyond detailed range: role-readable instanced humanoids (not capsules),
    // one draw call per role. Overview uses the same tier for all 150.
    if (!S._m4) { S._m4 = new THREE.Matrix4(); S._q = new THREE.Quaternion();
      S._pos = new THREE.Vector3(); S._scale = new THREE.Vector3(1, 1, 1);
      S._yAxis = new THREE.Vector3(0, 1, 0); }
    var m4 = S._m4, q = S._q, pos = S._pos, scale = S._scale;
    var farCounts = { unarmed: 0, mp: 0, soldier: 0, sergeant: 0 };
    S.records.forEach(function (r) {
      if (r.state !== 'human' || r.inVehicle || isReservedSergeant(r)) return;
      if (r.detailed && r.detailed.root.visible) return;
      if (!S.player.overview && dist(r, S.player) > 48) return;
      q.setFromAxisAngle(S._yAxis, r.yaw);
      pos.set(r.x, 0, r.z); m4.compose(pos, q, scale);
      S.farByRole[r.role].setMatrixAt(farCounts[r.role]++, m4);
    });
    Object.keys(S.farByRole).forEach(function (role) {
      S.farByRole[role].count = farCounts[role];
      S.farByRole[role].visible = farCounts[role] > 0;
      S.farByRole[role].instanceMatrix.needsUpdate = true;
    });
    S.farHumanCount = farCounts.unarmed + farCounts.mp + farCounts.soldier + farCounts.sergeant;
  }
  function poseZombie(r) {
    var mesh = r.legacyMesh;
    if (!mesh || mesh.userData.mutatorCtrl) return;
    var cls = r.mutation || 'standard';
    var ud = mesh.userData, pp = ud.parts, sub = ud.sub;
    if (!pp || !pp.armL) return;
    var ph = r.walk || 0, sw = Math.sin(ph);
    if (cls === 'standard') {
      if (r.chasing && counts().humans > 0) {
        // Exact Zones 1/2 classic zombie chase: both arms straight forward.
        pp.armL.rotation.x = -1.62 + sw * 0.10;
        pp.armR.rotation.x = -1.62 + Math.sin(ph + 0.9) * 0.10;
        pp.armL.rotation.z = -0.05;
        pp.armR.rotation.z = 0.05;
        pp.legL.rotation.x = -sw * 0.34;
        pp.legR.rotation.x = sw * 0.28;
        if (sub) {
          if (sub.elbowL) sub.elbowL.rotation.x = -0.10;
          if (sub.elbowR) sub.elbowR.rotation.x = -0.10;
          if (sub.kneeL) sub.kneeL.rotation.x = 0.10 + Math.max(0, -sw) * 0.16;
          if (sub.kneeR) sub.kneeR.rotation.x = 0.10 + Math.max(0, sw) * 0.16;
        }
        if (ud.upper) {
          ud.upper.rotation.x = 0.24 + Math.abs(sw) * 0.06;
          ud.upper.rotation.z = sw * 0.07;
        }
      } else {
        pp.armL.rotation.x = -0.16 + sw * 0.16;
        pp.armR.rotation.x = -0.16 - sw * 0.16;
        pp.armL.rotation.z = 0;
        pp.armR.rotation.z = 0;
        if (sub) {
          if (sub.elbowL) sub.elbowL.rotation.x = -0.36;
          if (sub.elbowR) sub.elbowR.rotation.x = -0.36;
        }
        if (ud.upper) { ud.upper.rotation.x = 0.12; ud.upper.rotation.z = 0; }
      }
    }
    if (cls === 'infector') {
      if (ud.sacs) for (var si = 0; si < ud.sacs.length; si++) {
        var bs = ud.sacs[si].userData.baseScale;
        var sc = 1 + Math.sin(S.simT * 3.2 + si * 1.7) * 0.10;
        if (bs) ud.sacs[si].scale.set(bs.x * sc, bs.y * sc, bs.z * sc);
      }
      if (r.throwAnimT > 0) {
        var tp = 1 - r.throwAnimT / 0.55, armRot;
        if (tp < 0.4) armRot = 0.85 * (tp / 0.4);
        else if (tp < 0.65) {
          var tq = (tp - 0.4) / 0.25;
          armRot = 0.85 - 2.95 * (1 - Math.pow(1 - tq, 3));
        } else armRot = -2.1 * (1 - (tp - 0.65) / 0.35);
        pp.armR.rotation.x = armRot;
      }
      if (ud.upper) {
        var lp = r.lungeAnimT > 0 ?
          Math.sin((1 - r.lungeAnimT / 0.35) * Math.PI) : 0;
        ud.upper.rotation.x = 0.24 * lp;
        if (lp > 0) {
          pp.armR.rotation.x = -1.9 * lp;
          pp.armL.rotation.x = -1.1 * lp;
        }
      }
    }
    if (cls === 'runner') {
      var s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
      var chaseK = Math.min(1, (r.chaseT || 0) / 8);
      var pulseRate = 3 + chaseK * 5;
      if (ud.sacMat) ud.sacMat.emissiveIntensity =
        1.1 + chaseK * 1.6 + Math.sin(S.simT * pulseRate) * 0.25;
      if (ud.sacs) for (var ri = 0; ri < ud.sacs.length; ri++) {
        var rb = ud.sacs[ri].userData.baseScale;
        var rp = 1 + chaseK * 0.18 +
          Math.sin(S.simT * pulseRate + ri * 1.7) * (0.08 + chaseK * 0.10);
        if (rb) ud.sacs[ri].scale.set(rb.x * rp, rb.y * rp, rb.z * rp);
      }
      if (sub) {
        if (r.leapT > 0) {
          if (sub.kneeL) sub.kneeL.rotation.x = 1.25;
          if (sub.kneeR) sub.kneeR.rotation.x = 1.1;
          if (sub.ankleL) sub.ankleL.rotation.x = -0.5;
          if (sub.ankleR) sub.ankleR.rotation.x = -0.5;
          if (sub.elbowL) sub.elbowL.rotation.x = -0.5;
          if (sub.elbowR) sub.elbowR.rotation.x = -0.5;
        } else {
          if (sub.kneeL) sub.kneeL.rotation.x = Math.max(0, -s1) * 1.15 + 0.15;
          if (sub.kneeR) sub.kneeR.rotation.x = Math.max(0, -s2) * 1.15 + 0.15;
          if (sub.ankleL) sub.ankleL.rotation.x = Math.max(0, s1) * 0.5;
          if (sub.ankleR) sub.ankleR.rotation.x = Math.max(0, s2) * 0.5;
          if (sub.elbowL) sub.elbowL.rotation.x = -0.9 - Math.max(0, s2) * 0.4;
          if (sub.elbowR) sub.elbowR.rotation.x = -0.9 - Math.max(0, s1) * 0.4;
        }
        if (ud.upper) ud.upper.rotation.x =
          (ud.baseTorsoX || 0.08) + 0.14 + chaseK * 0.08 + (r.leapT > 0 ? -0.1 : 0);
      }
      mesh.position.y = r.leapT > 0 ? 0.9 : 0;
    }
    if (cls === 'brute') {
      var pulse = 0.5 + 0.5 * Math.sin(S.simT * 2.6 + r.x * 0.05);
      var elapsed = r.smashAnimT > 0 ? 1.15 - r.smashAnimT : -1;
      if (ud.veinMat) ud.veinMat.emissiveIntensity =
        (elapsed >= 0 && elapsed < 0.72) ? 2.3 : 0.9 + pulse * 0.6;
      if (ud.veinGroup) {
        var vs = 1 + pulse * 0.10;
        ud.veinGroup.scale.set(vs, 1, vs);
      }
      if (ud.crackMat) ud.crackMat.opacity = (elapsed >= 0.72) ? 0.85 :
        0.32 + Math.abs(Math.sin(ph)) * 0.15;
      if (ud.upper) {
        if (elapsed >= 0) {
          var armRot2, pitch, drop, splay;
          if (elapsed < 0.45) {
            var k1 = elapsed / 0.45, es = k1 * k1 * (3 - 2 * k1);
            armRot2 = -2.6 * es; pitch = -0.12 * es; drop = 0.10 * es; splay = 0.35 * es;
          } else if (elapsed < 0.60) {
            armRot2 = -2.6 + Math.sin(S.simT * 40) * 0.03;
            pitch = -0.12; drop = 0.10; splay = 0.35;
          } else if (elapsed < 0.72) {
            var k2 = (elapsed - 0.60) / 0.12, e2 = k2 * k2;
            armRot2 = -2.6 + 2.05 * e2; pitch = -0.12 + 0.50 * e2;
            drop = 0.10 + 0.24 * e2; splay = 0.35 * (1 - e2);
          } else {
            var ha = elapsed < 0.90 ? 1 : Math.max(0, 1 - (elapsed - 0.90) / 0.25);
            armRot2 = -0.55 * ha; pitch = 0.38 * ha; drop = 0.34 * ha; splay = 0;
          }
          pp.armL.rotation.x = armRot2; pp.armR.rotation.x = armRot2;
          pp.armL.rotation.z = -splay; pp.armR.rotation.z = splay;
          ud.upper.rotation.x = pitch;
          if (ud.hipY !== undefined) ud.upper.position.y = ud.hipY - drop;
        } else {
          ud.upper.rotation.x = 0;
          if (ud.hipY !== undefined) ud.upper.position.y = ud.hipY;
          pp.armL.rotation.z = 0; pp.armR.rotation.z = 0;
        }
      }
    }
  }
  function syncZombies(dt) {
    if (S.poolWarmFrames > 0 && --S.poolWarmFrames === 0 && S.zombiePool)
      Object.keys(S.zombiePool).forEach(function (cls) {
        S.zombiePool[cls].forEach(function (m) { m.visible = false; });
      });
    var infected = S.records.filter(function (r) {
      if (r.state !== 'infected') return false;
      r._pd = dist(r, S.player); return true;
    }).sort(function (a, b) { return a._pd - b._pd; });
    var active = 0;
    infected.forEach(function (r) {
      var d = r._pd;
      var zombieCap = counts().infected >= 80 ? 1 : counts().infected > 40 ? 4 : 6;
      var want = !S.player.overview && d <= 42 && active < zombieCap;
      if (want && !r.legacyMesh) {
        r.legacyMesh = acquireLegacyZombie(r.mutation || 'standard');
        r.hpBar = r.legacyMesh.userData.hpBar;
      }
      if (!want && r.legacyMesh && (d > 54 || S.player.overview)) removeLegacyZombie(r);
      if (r.legacyMesh) {
        r.legacyMesh.visible = want;
        if (!want) return;
        active++;
        r.legacyMesh.position.set(r.x, 0, r.z);
        r.legacyMesh.rotation.y = r.yaw;
        if (r.legacyMesh.userData.mutatorCtrl) {
          r.legacyMesh.userData.mutatorCtrl.update(
            r.mutateAnimT > 0 ? 'MUTATION_TWO_HAND' : 'IDLE', S.simT, dt, r.walk || 0, !!r.moving);
        } else if (d < 20 || ((S.frame + (r.id || 0)) % 2 === 0)) {
          window.PZLegacy.animatePerson(r.legacyMesh, r.walk || 0, r.moving ? 1 : 0.12);
          poseZombie(r);
        }
        if (r.hpBar) {
          r.hpBar.visible = r.hp < (r.maxhp || 20) && d < 22;
          if (r.hpBar.visible) window.PZLegacy.setHpBar(r.hpBar,
            Math.max(0, r.hp / (r.maxhp || 20)), 0x57e389);
        }
      }
    });
    S.legacyZombies = active;
    if (!S._m4) { S._m4 = new THREE.Matrix4(); S._q = new THREE.Quaternion();
      S._pos = new THREE.Vector3(); S._scale = new THREE.Vector3(1, 1, 1);
      S._yAxis = new THREE.Vector3(0, 1, 0); }
    var m4 = S._m4, q = S._q, pos = S._pos;
    // Zones 1/2 have no permanent infected-person ground rings.
    S.infRing.count = 0; S.infRing.visible = false;
    var bodyN = 0;
    infected.forEach(function (r) {
      if (r.legacyMesh && r.legacyMesh.visible) return;
      if (!S.player.overview && r._pd > 48) return;
      q.setFromAxisAngle(S._yAxis, r.yaw);
      pos.set(r.x, 0, r.z);
      var sc = r.mutation === 'brute' ? 1.35 : 1;
      S._scale.set(sc, sc, sc);
      m4.compose(pos, q, S._scale);
      S.farZombies.setMatrixAt(bodyN++, m4);
    });
    S.farZombies.count = bodyN; S.farZombies.instanceMatrix.needsUpdate = true;
    S.farZombieCount = bodyN;
  }
  function segmentHitsBuildingBox(x1, y1, z1, x2, y2, z2, c) {
    var dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    var t0 = 0, t1 = 1;
    function slab(start, delta, lo, hi) {
      if (Math.abs(delta) < 1e-9) return start >= lo && start <= hi;
      var ta = (lo - start) / delta, tb = (hi - start) / delta;
      if (ta > tb) { var tmp = ta; ta = tb; tb = tmp; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      return t0 <= t1;
    }
    return slab(x1, dx, c.cx - c.hx - 0.15, c.cx + c.hx + 0.15) &&
      slab(y1, dy, 0, c.height) &&
      slab(z1, dz, c.cz - c.hz - 0.15, c.cz + c.hz + 0.15) && t1 > 0 && t0 < 0.97;
  }
  function updateBuildingFade(dt) {
    if (!S || !S.buildingFadeColliders) return false;
    var p = S.player, cam = S.ctx.camera.position;
    var occluded = false;
    S.buildingFadeColliders.forEach(function (c) {
      c.target = 1;
      if (p.overview) return;
      var ndx = Math.max(Math.abs(p.x - c.cx) - c.hx, 0);
      var ndz = Math.max(Math.abs(p.z - c.cz) - c.hz, 0);
      var nd = Math.hypot(ndx, ndz);
      // Exact Zones 1/2 proximity fade: 45 units -> .20, 115 units -> .42.
      if (nd < 45 * 0.045) c.target = Math.min(c.target, 0.20); // transparent, never invisible
      else if (nd < 115 * 0.045) c.target = Math.min(c.target, 0.36);
      if (S.viewMode === 'fp') {
        var fx = p.x + Math.sin(p.yaw) * 260 * 0.045;
        var fz = p.z + Math.cos(p.yaw) * 260 * 0.045;
        if (segmentHitsBuildingBox(p.x, 1.7, p.z, fx, 1.7, fz, c)) {
          c.target = Math.min(c.target, 0.16); occluded = true;
        }
      } else {
        // Exact Zones 1/2 third-person occlusion strengths/heights.
        if (segmentHitsBuildingBox(cam.x, cam.y, cam.z, p.x, 0.4, p.z, c) ||
            segmentHitsBuildingBox(cam.x, cam.y, cam.z, p.x, 1.1, p.z, c) ||
            segmentHitsBuildingBox(cam.x, cam.y, cam.z, p.x, 2.1, p.z, c) ||
            segmentHitsBuildingBox(cam.x, cam.y, cam.z, p.x, 4.0, p.z, c)) {
          c.target = Math.min(c.target, 0.16); occluded = true;
        }
      }
    });
    // HQ is one building to Aaron: main + both annexes + forecourt details
    // fade together, never main-only with opaque annex roofs.
    var hqTarget = 1;
    S.buildingFadeColliders.forEach(function (c) {
      if (c.group === 'hq') hqTarget = Math.min(hqTarget, c.target);
    });
    S.buildingFadeColliders.forEach(function (c) {
      if (c.group === 'hq') c.target = hqTarget;
    });
    var alpha = dt ? 1 - Math.pow(0.45, Math.min(dt, 0.05) * 60) : 1;
    S.buildingFadeColliders.forEach(function (c) {
      c.opacity += (c.target - c.opacity) * alpha;
      if (Math.abs(c.target - c.opacity) < 0.01) c.opacity = c.target;
    });
    var active = S.buildingFadeColliders.filter(function (c) {
      return c.opacity < 0.999;
    }).sort(function (a, b) { return a.opacity - b.opacity; }).slice(0, 12);
    if (S.buildingFadeUniforms) {
      for (var i = 0; i < 12; i++) {
        var c2 = active[i];
        if (c2) {
          S.buildingFadeUniforms.boxes.value[i].set(c2.cx, c2.cz, c2.hx + 0.35, c2.hz + 0.35);
          S.buildingFadeUniforms.meta.value[i].set(c2.opacity, c2.height + 2.85); // roof antenna/details above collider
        } else {
          S.buildingFadeUniforms.boxes.value[i].set(0, 0, -1, -1);
          S.buildingFadeUniforms.meta.value[i].set(1, 0);
        }
      }
    }
    var fadeActive = active.length > 0;
    if (S.buildingFadeActive !== fadeActive) {
      S.buildingFadeActive = fadeActive;
      [S.buildingEnvironment, S.terrainEnvironment, S.propsEnvironment].forEach(function (root) {
        if (!root) return;
        root.traverse(function (o) {
          if (!o.isMesh || !(root === S.buildingEnvironment || o.userData.z3Fade)) return;
          o.renderOrder = fadeActive ? 5 : 0;
          var mats = Array.isArray(o.material) ? o.material : [o.material];
          // Exact Zones 1/2 faded-building depth behavior.
          mats.forEach(function (m) { if (m) m.depthWrite = !fadeActive; });
        });
      });
    }
    S.fadedBuildings = active.map(function (c) {
      return { id: c.id, opacity: +c.opacity.toFixed(3), target: c.target };
    });
    return occluded;
  }
  function stepWorld(dt, skipInput) {
    if (!S || S.over) return;
    S.frame++; S.simT += dt; S.navBudget = counts().infected >= 80 ? 2 : 4; rebuildSpatialHash();
    if (S.tracerLife) {
      var tracerDirty = false;
      for (var ti = 0; ti < S.tracerLife.length; ti++) {
        if (S.tracerLife[ti] <= 0) continue;
        S.tracerLife[ti] -= dt;
        if (S.tracerLife[ti] <= 0) {
          S.tracerPositions.fill(0, ti * 6, ti * 6 + 6); tracerDirty = true;
        }
      }
      if (tracerDirty) S.tracers.geometry.attributes.position.needsUpdate = true;
    }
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
        // Original Zones 1/2 fixed-camera movement: screen up is always
        // north, screen right is always east. No orbit-camera-relative drift.
        var dx = ix / len, dz = iz / len;
        moveEntity(p, dx, dz, LEG.playerSpeed * Math.min(1, len), dt, 0.45);
        p.yaw = Math.atan2(dx, dz); p.moving = true; p.walk += dt * 10; p.overview = false;
      } else p.moving = false;
    }
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.grenadeCd = Math.max(0, p.grenadeCd - dt);
    p.healT += dt;
    if (p.hp > 0 && p.healT >= 2) { p.healT = 0; p.hp = Math.min(100, p.hp + 2); }
    p.ringMissT = Math.max(0, (p.ringMissT || 0) - dt);
    S.dmgDirT = Math.max(0, (S.dmgDirT || 0) - dt);
    updateDamageDirection();
    p.throwAnimT = Math.max(0, (p.throwAnimT || 0) - dt);
    for (var gri = S.grenades.length - 1; gri >= 0; gri--) {
      var gr = S.grenades[gri]; gr.t += dt;
      var gk = Math.min(1, gr.t / gr.dur);
      gr.mesh.position.set(gr.x + (gr.tx - gr.x) * gk,
        0.7 + Math.sin(gk * Math.PI) * 4.2, gr.z + (gr.tz - gr.z) * gk);
      if (gr.t >= gr.dur) {
        S.ctx.scene.remove(gr.mesh);
        gr.mesh.geometry.dispose(); gr.mesh.material.dispose();
        if (gr.ring) { S.ctx.scene.remove(gr.ring);
          gr.ring.geometry.dispose(); gr.ring.material.dispose(); }
        S.grenades.splice(gri, 1);
        landGrenade(gr.tx, gr.tz, gr.elite);
      }
    }
    for (var smi = S.smashes.length - 1; smi >= 0; smi--) {
      var sm = S.smashes[smi]; sm.t += dt;
      var sk = Math.min(1, sm.t / sm.dur);
      if (sm.grenadeDetonation) {
        // Zones 1/2 smash-ring update shared by grenade detonation.
        var gsc = 0.18 + 0.82 * sk;
        sm.mesh.scale.set(gsc, gsc, 1);
        sm.mesh.material.opacity = 0.9 * (1 - sk);
        if (sm.fill) { sm.fill.scale.set(gsc, gsc, 1);
          sm.fill.material.opacity = 0.22 * (1 - sk); }
      } else {
        var ssc = 0.18 + 0.82 * sk;
        sm.mesh.scale.set(ssc, ssc, 1);
        sm.mesh.material.opacity = 0.9 * (1 - sk);
      }
      if (sk >= 1) {
        S.ctx.scene.remove(sm.mesh);
        sm.mesh.geometry.dispose(); sm.mesh.material.dispose();
        if (sm.fill) { S.ctx.scene.remove(sm.fill);
          sm.fill.geometry.dispose(); sm.fill.material.dispose(); }
        S.smashes.splice(smi, 1);
      }
    }
    for (var gi = S.gasClouds.length - 1; gi >= 0; gi--) {
      var gc = S.gasClouds[gi]; gc.t += dt;
      var gck = Math.min(1, gc.t / gc.dur);
      gasTick(gc, gc.elite); // Zones 1/2 infect every update, not 0.5s ticks.
      var fade = gck < 0.72 ? 1 : Math.max(0, 1 - (gck - 0.72) / 0.28);
      if (gc.discMat) gc.discMat.opacity = 0.28 * fade;
      if (gc.ringMat) gc.ringMat.opacity = (0.65 + 0.15 * Math.sin(gc.t * 4.5)) * fade;
      gc.puffs.forEach(function (pf) {
        var swirl = pf.ang + gc.t * 0.45;
        var sc = pf.baseScale * (0.95 + 0.18 * Math.sin(gc.t * 2.2 + pf.phase) + gck * 0.25);
        pf.mesh.position.set(pf.bx + Math.cos(swirl) * 0.35,
          pf.by + Math.sin(gc.t * 2.0 + pf.phase) * 0.14 + gck * 0.25,
          pf.bz + Math.sin(swirl) * 0.35);
        pf.mesh.scale.set(sc, sc * 0.72, sc);
        pf.mat.opacity = 0.44 * fade;
      });
      if (gck >= 1) {
        S.ctx.scene.remove(gc.mesh); disposeObject(gc.mesh);
        S.gasClouds.splice(gi, 1);
      }
    }
    for (var pti = (S.parts || []).length - 1; pti >= 0; pti--) {
      var pt = S.parts[pti];
      pt.x += pt.vx * dt; pt.z += pt.vz * dt; pt.vy -= 6 * dt;
      pt.y = Math.max(0.15, pt.y + pt.vy * dt);
      pt.life -= dt;
      if (pt.life <= 0) S.parts.splice(pti, 1);
    }
    if (S.partMesh) {
      if (!S._pm4) { S._pm4 = new THREE.Matrix4(); S._pc = new THREE.Color(); }
      S.parts.forEach(function (pt, i) {
        S._pm4.makeTranslation(pt.x, pt.y, pt.z);
        S.partMesh.setMatrixAt(i, S._pm4);
        S.partMesh.setColorAt(i, S._pc.setHex(pt.color));
      });
      S.partMesh.count = S.parts.length; S.partMesh.visible = S.parts.length > 0;
      S.partMesh.instanceMatrix.needsUpdate = true;
      if (S.partMesh.instanceColor) S.partMesh.instanceColor.needsUpdate = true;
    }
    updateInfectBursts(dt);
    applySevereConversion();
    endgameCleanup();
    // Endgame stagger: far AI steps every 2nd frame with doubled dt
    // (same speed/gameplay); near player/target AI stays every frame.
    var endgame = counts().infected >= 80;
    S.records.forEach(function (r) {
      if (r.state !== 'human' && r.state !== 'infected') return;
      if (endgame && dist(r, S.player) > 34 &&
          ((S.frame + (r.id || 0)) % 2 !== 0)) return;
      var adt = endgame && dist(r, S.player) > 34 ? dt * 2 : dt;
      if (r.state === 'human') stepHuman(r, adt);
      else stepZombie(r, adt);
    });
    S.records.forEach(function (r) {
      if (r.state !== 'infected') return;
      if (endgame && dist(r, S.player) > 34 &&
          ((S.frame + (r.id || 0)) % 2 !== 0)) return;
      forEachSpatialNeighbor(r, 1.2, function (o) {
        if (o.state !== 'infected' || o.id <= r.id) return;
        var dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz);
        if (d >= 1.05) return;
        if (d < 0.01) { dx = ((r.id % 5) - 2) || 1; dz = ((o.id % 5) - 2) || -1; d = Math.hypot(dx, dz); }
        var push = (1.05 - Math.min(d, 1.05)) * 0.5 + 0.015;
        var ux = dx / d, uz = dz / d;
        if (!blocked(r.x - ux * push, r.z - uz * push, 0.35)) { r.x -= ux * push; r.z -= uz * push; }
        if (!blocked(o.x + ux * push, o.z + uz * push, 0.35)) { o.x += ux * push; o.z += uz * push; }
      });
    });
    stepSquad(dt);
    stepCombat(dt);
    updateProjectiles(dt);
    stepVehicles(dt);
    S.vehicles.forEach(function (v) {
      var vd = dist(v, S.player);
      v.root.visible = S.player.overview || vd <= (S.endgameActive ? 42 : 25);
      if (v.crewMesh) v.crewMesh.visible = !v.wrecked && vehicleCrew(v).length > 0;
      if (v.glassMesh) v.glassMesh.visible = !v.wrecked;
      v.root.position.set(v.x, 0, v.z); v.root.rotation.y = v.yaw;
      syncVehicleHpBar(v);
    });
    updateVehicleWrecks(dt);
    if (S.blobShadows) {
      var bm = new THREE.Matrix4(), bq = new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
      var bp = new THREE.Vector3(), bs = new THREE.Vector3(1, 1, 1), bn = 0;
      bp.set(S.player.x, 0.045, S.player.z); bm.compose(bp, bq, bs);
      S.blobShadows.setMatrixAt(bn++, bm);
      S.records.forEach(function (r) {
        if (r.state === 'dead' || r.inVehicle || isReservedSergeant(r)) return;
        if (!S.player.overview && dist(r, S.player) > 38) return;
        var sc = r.mutation === 'brute' ? 1.5 : 1;
        bp.set(r.x, 0.045, r.z); bs.set(sc, sc, sc); bm.compose(bp, bq, bs);
        S.blobShadows.setMatrixAt(bn++, bm);
      });
      S.blobShadows.count = bn; S.blobShadows.visible = bn > 0; S.blobShadows.instanceMatrix.needsUpdate = true;
      var vm = new THREE.Matrix4(), vq = new THREE.Quaternion(), vn = 0;
      S.vehicles.forEach(function (v) {
        if (!v.root.visible) return;
        vq.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -v.yaw));
        bp.set(v.x, 0.04, v.z); bs.set(1, 1, 1); vm.compose(bp, vq, bs);
        S.vehicleShadows.setMatrixAt(vn++, vm);
      });
      S.vehicleShadows.count = vn; S.vehicleShadows.visible = vn > 0; S.vehicleShadows.instanceMatrix.needsUpdate = true;
    }
    S.playerRoot.position.set(p.x, 0, p.z);
    S.playerRoot.rotation.y = p.yaw;
    window.PZLegacy.animatePerson(S.playerRoot, p.walk || 0, p.moving ? 1 : 0.12);
    if (p.throwAnimT > 0 && S.playerRoot.userData.parts) {
      var ptp = 1 - p.throwAnimT / 0.55, parmRot;
      if (ptp < 0.4) parmRot = 0.85 * (ptp / 0.4);
      else if (ptp < 0.65) {
        var ptq = (ptp - 0.4) / 0.25;
        parmRot = 0.85 - 2.95 * (1 - Math.pow(1 - ptq, 3));
      } else parmRot = -2.1 * (1 - (ptp - 0.65) / 0.35);
      S.playerRoot.userData.parts.armR.rotation.x = parmRot;
    }
    S.playerRoot.visible = S.viewMode !== 'fp';
    S.playerOccluded = updateBuildingFade(dt);
    if (S.playerMats && S._playerOccludedApplied !== !!S.playerOccluded) {
      S._playerOccludedApplied = !!S.playerOccluded;
      S.playerMats.forEach(function (m) {
        m.transparent = !!S.playerOccluded; m.opacity = 1; // transparent pass + renderOrder 12 draws exact colors after faded HQ, no gray wash
        m.depthTest = !S.playerOccluded; m.depthWrite = true; m.needsUpdate = true;
      });
      if (S.playerRoot) S.playerRoot.traverse(function (o) {
        if (o.isMesh) o.renderOrder = S.playerOccluded ? 12 : 6;
      });
    }
    if (S.playerGhost) {
      S.playerGhost.visible = false; // building itself fades, Zones 1/2 style
      S.playerGhost.position.set(p.x, 0, p.z);
      S.playerGhost.rotation.y = p.yaw;
      if (p.throwAnimT > 0 && S.playerGhost.userData.parts)
        S.playerGhost.userData.parts.armR.rotation.x =
          S.playerRoot.userData.parts.armR.rotation.x;
    }
    if (S.sergeantLabel) {
      var leader = S.records.find(function (r) { return r.squadRole === 'leader'; });
      S.sergeantLabel.visible = S.sergeantsDeployed && !!leader && leader.state === 'human' && !p.overview;
      if (leader) S.sergeantLabel.position.set(leader.x, 2.75, leader.z);
    }
    // Exact Zones 1/2 infection ring: y .14, opacity .55, depth-tested,
    // hidden during cooldown; miss is a red pulse, no dark outline.
    S.playerRing.position.set(p.x, 0.14, p.z);
    S.playerRing.visible = S.viewMode !== 'fp' && p.attackCd <= 0;
    if (p.ringMissT > 0) {
      var mk = p.ringMissT / 0.45;
      var msc = 1 + 0.14 * Math.sin((1 - mk) * Math.PI * 2);
      S.playerRing.scale.set(msc, msc, 1);
      S.playerRing.material.color.setHex(0xff5a4e);
      S.playerRing.material.opacity = 0.85 * mk;
    } else {
      S.playerRing.scale.set(1, 1, 1);
      S.playerRing.material.color.setHex(0x57e389);
      S.playerRing.material.opacity = 0.55;
    }
    syncPersonnel(dt);
    syncZombies(dt);
    syncLastHumanMarkers();
    if (S.sun) {
      S.sun.position.set(p.x + 45, 70, p.z + 30);
      S.sun.target.position.set(p.x, 0, p.z);
    }
  }
  function updateCamera(ctx, dt) {
    if (!S) return;
    var camera = ctx.camera, p = S.player;
    if (p.overview) {
      camera.fov = 55; camera.updateProjectionMatrix();
      camera.position.set(0, 205, 150); camera.lookAt(0, 0, 0); return;
    }
    if (S.viewMode === 'fp') {
      camera.fov = 70; camera.updateProjectionMatrix();
      S.camX = p.x; S.camZ = p.z;
      // p.yaw is atan2(dx,dz); convert to Zones 1/2 dir convention.
      var dir = Math.atan2(Math.cos(p.yaw), Math.sin(p.yaw));
      var eyeY = 1.78 + Math.abs(Math.sin(p.walk || 0)) * 0.04;
      camera.position.set(p.x, eyeY, p.z);
      camera.lookAt(p.x + Math.cos(dir) * 10, eyeY - 0.35,
        p.z + Math.sin(dir) * 10);
    } else {
      camera.fov = 55; camera.updateProjectionMatrix();
      // Exact Zones 1/2 third-person behavior: fixed orientation south of
      // the player, smoothed follow (0.12/frame at 60 Hz), no drag orbit,
      // no zoom drift. Portrait/landscape distances are the originals.
      if (S.camX === undefined) { S.camX = p.x; S.camZ = p.z; }
      var alpha = dt ? 1 - Math.pow(0.88, Math.min(dt, 0.05) * 60) : 1;
      S.camX += (p.x - S.camX) * alpha;
      S.camZ += (p.z - S.camZ) * alpha;
      var portrait = window.innerHeight > window.innerWidth;
      var distC = portrait ? 18.5 : 14.5;
      var h = portrait ? 14 : 11.5;
      camera.position.set(S.camX, h, S.camZ + distC);
      camera.lookAt(S.camX, 1.0, S.camZ - 1.2);
    }
    if (S.fill) {
      S.fill.position.set(camera.position.x, camera.position.y + 8, camera.position.z);
      S.fill.target.position.set(p.x, 1, p.z);
    }
  }
  function setViewMode(mode) {
    if (!S) return;
    S.viewMode = mode === 'fp' ? 'fp' : 'third';
    S.camX = S.player.x; S.camZ = S.player.z;
    updateCamera(S.ctx, 0);
    refreshHud();
  }
  function setView(view) {
    if (!S) return;
    var p = S.player; S.view = view; p.overview = false;
    if (view === 'spawn' || view === 'gate') { p.x = 0; p.z = 56; p.yaw = Math.PI; }
    else if (view === 'parade') { p.x = -21; p.z = 31; p.yaw = Math.PI; }
    else if (view === 'hq') { p.x = 0; p.z = -2; p.yaw = Math.PI; }
    else if (view === 'motorpool') { p.x = 62; p.z = 38; p.yaw = Math.PI; }
    else if (view === 'helipad') { p.x = 78; p.z = -43; p.yaw = Math.PI; }
    else if (view === 'overview') p.overview = true;
    S.camX = p.x; S.camZ = p.z;
    S.ctx.camera.far = p.overview ? 600 : 340;
    if (S.ctx.scene.fog) { S.ctx.scene.fog.near = p.overview ? 320 : ENVIRONMENT_GRADE.fogNear; S.ctx.scene.fog.far = p.overview ? 700 : ENVIRONMENT_GRADE.fogFar; }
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
    if (window.PZLegacyAudio) window.PZLegacyAudio.stop();
    S.listeners.forEach(function (l) { l.target.removeEventListener(l.type, l.fn, l.opts); });
    if (S.hud && S.hud.parentNode) S.hud.parentNode.removeChild(S.hud);
    S.records.forEach(function (r) { removeDetailed(r); removeLegacyZombie(r); });
    if (S.zombiePool) Object.keys(S.zombiePool).forEach(function (cls) {
      S.zombiePool[cls].forEach(function (m) {
        S.ctx.scene.remove(m);
        if (m.userData.mutatorCtrl) m.userData.mutatorCtrl.dispose();
        disposeObject(m);
      });
    });
    S.gasClouds.forEach(function (gc) {
      S.ctx.scene.remove(gc.mesh); disposeObject(gc.mesh);
    });
    (S.grenades || []).forEach(function (gr) {
      S.ctx.scene.remove(gr.mesh); gr.mesh.geometry.dispose(); gr.mesh.material.dispose();
      if (gr.ring) { S.ctx.scene.remove(gr.ring);
        gr.ring.geometry.dispose(); gr.ring.material.dispose(); }
    });
    (S.smashes || []).forEach(function (sm) {
      S.ctx.scene.remove(sm.mesh); sm.mesh.geometry.dispose(); sm.mesh.material.dispose();
      if (sm.fill) { S.ctx.scene.remove(sm.fill);
        sm.fill.geometry.dispose(); sm.fill.material.dispose(); }
    });
    S.parts = [];
    [S.environment, S.playerRoot, S.playerGhost, S.sergeantLabel, S.playerRing, S.infRing, S.partMesh, S.farZombies, S.blobShadows, S.vehicleShadows, S.tracers, S.lastHumanMarkers, S.hedgeTopMesh].concat(Object.values(S.farByRole || {})).concat(Object.values(S.projectileMeshes || {})).forEach(function (o) {
      if (!o) return; S.ctx.scene.remove(o); disposeObject(o);
    });
    S.vehicles.forEach(function (v) { S.ctx.scene.remove(v.root); });
    Object.keys(S.templates).forEach(function (k) { disposeObject(S.templates[k].scene); });
    S.lights.forEach(function (l) { S.ctx.scene.remove(l); if (l.target) S.ctx.scene.remove(l.target); });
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
      return loadScript('engine/glb-loader.js?v=20261226z3fix', function () { return !!window.PZGLB; }, 'GLB loader')
        .then(function () {
          return loadScript('engine/legacy-zombies.js?v=20261226z3fix',
            function () { return !!window.PZLegacy; }, 'legacy zombies')
            .then(function () {
              return loadScript('engine/legacy-audio.js?v=20261226z3fix',
                function () { return !!window.PZLegacyAudio; }, 'legacy audio');
            });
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
            renderer.toneMappingExposure = ENVIRONMENT_GRADE.exposure; // darker than City 1.35 / Residential 1.24: pale export washed out
            if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.shadowMap.enabled = false; // blob shadows: no duplicate shadow-pass draw calls
            scene.background = new THREE.Color(ENVIRONMENT_GRADE.sky);
            scene.fog = new THREE.Fog(ENVIRONMENT_GRADE.sky, ENVIRONMENT_GRADE.fogNear, ENVIRONMENT_GRADE.fogFar); // deeper/less pale haze
            camera.fov = 55; camera.near = 0.4; camera.far = 340; camera.updateProjectionMatrix();

            var hemi = new THREE.HemisphereLight(0xeef7ff, 0x71806c, ENVIRONMENT_GRADE.hemi);
            var sun = new THREE.DirectionalLight(0xfff8e6, ENVIRONMENT_GRADE.sun);
            sun.castShadow = false;
            sun.shadow.mapSize.set(512, 512);
            sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
            sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
            sun.shadow.camera.near = 1; sun.shadow.camera.far = 180;
            var fill = new THREE.DirectionalLight(0xbad8ff, ENVIRONMENT_GRADE.fill); // reduced pale fill; follows camera
            fill.position.set(0, 18, 35);
            [hemi, sun, fill].forEach(function (l) { scene.add(l); });
            scene.add(sun.target); scene.add(fill.target);

            var exportedEnvironment = models[0].scene;
            harmonizeEnvironment(exportedEnvironment);
            var treeInfo = restyleExportedTrees(exportedEnvironment);
            var fenceInfo = rebuildFenceGeometry(exportedEnvironment);
            var treeCount = treeInfo.count;
            var derivedColliders = []
              .concat(clusterColliders(exportedEnvironment, 'Props_TreeTrunks', 0.42, 3.2, 'tree'))
              .concat(clusterColliders(exportedEnvironment, 'Props_StreetlightPoles', 0.28, 4.5, 'streetlight'))
              .concat(clusterColliders(exportedEnvironment, 'Props_FuelAndSupplyBarrels', 0.55, 1.1, 'barrel'))
              .concat(hedgeColliders(exportedEnvironment));
            // Split exact exported geometry so only building/fence batches
            // carry the Zones 1/2 fade shader; terrain/props stay opaque.
            var terrainNode = findNamedNode(exportedEnvironment, 'Zone3_TerrainAndRoads');
            var buildingNode = findNamedNode(exportedEnvironment, 'Zone3_BuildingsAndFences');
            if (terrainNode && terrainNode.parent) terrainNode.parent.remove(terrainNode);
            if (buildingNode && buildingNode.parent) buildingNode.parent.remove(buildingNode);
            var buildingFadeUniforms = makeBuildingFadeUniforms();
            var fadeColliders = colliders.colliders.filter(function (c) {
              return c.kind === 'building';
            }).map(function (c) {
              return { id: c.id, cx: c.center[0], cz: c.center[2],
                hx: c.size[0] / 2, hz: c.size[2] / 2, height: c.size[1],
                group: c.id.indexOf('col_hq_') === 0 ? 'hq' : null,
                opacity: 1, target: 1 };
            }).concat([{ id: 'col_hq_forecourt_details', cx: 0, cz: -11.25,
              hx: 18, hz: 2.75, height: 11.5, group: 'hq', opacity: 1, target: 1 }]);
            var buildingEnvironment = buildingNode ?
              mergeStaticRoot(buildingNode, 'Zone3BuildingsMerged') : new THREE.Group();
            buildingEnvironment.traverse(function (o) {
              if (!o.isMesh || !o.material) return;
              var mats = Array.isArray(o.material) ? o.material : [o.material];
              mats.forEach(function (m) { patchBuildingFadeMaterial(m, buildingFadeUniforms); });
            });
            var propsEnvironment = mergeStaticRoot(exportedEnvironment, 'Zone3PropsMerged', null, false, fadeColliders);
            var environment = new THREE.Group();
            environment.name = 'Zone3EnvironmentMerged';
            var terrainEnvironment = terrainNode ?
              mergeStaticRoot(terrainNode, 'Zone3TerrainMerged', null, false, fadeColliders) : null;
            [terrainEnvironment, propsEnvironment].forEach(function (root) {
              if (!root) return;
              root.traverse(function (o) {
                if (!o.isMesh || !o.userData.z3Fade || !o.material) return;
                var mats = Array.isArray(o.material) ? o.material : [o.material];
                mats.forEach(function (m) { patchBuildingFadeMaterial(m, buildingFadeUniforms); });
              });
            });
            if (terrainEnvironment) environment.add(terrainEnvironment);
            environment.add(propsEnvironment);
            environment.add(buildingEnvironment);
            var gateParts = [];
            var gateMat = new THREE.MeshStandardMaterial({ color: 0x2f3b34, roughness: 0.65, metalness: 0.35 });
            function gateBar(w, h, d, x, y, z) {
              var g = bakeMaterialColor(new THREE.BoxGeometry(w, h, d), gateMat);
              g.translate(x, y, z); gateParts.push(g);
            }
            for (var gx = -7; gx <= 7.01; gx += 1) gateBar(0.12, 2.7, 0.12, gx, 1.35, 73);
            gateBar(14.6, 0.18, 0.16, 0, 2.62, 73);
            gateBar(14.6, 0.18, 0.16, 0, 1.35, 73);
            gateBar(14.6, 0.18, 0.16, 0, 0.18, 73);
            var gateMesh = new THREE.Mesh(mergedGeometry(gateParts),
              new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.35 }));
            gateMesh.name = 'SouthGateClosedBars';
            environment.add(gateMesh);
            gateParts.forEach(function (g) { g.dispose(); }); gateMat.dispose();
            scene.add(environment);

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
                reservedUntilSevere: role === 'sergeant' || !!spawn.squadId,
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
              var cloned = window.PZGLB.clone(vehicleTemplates[v.type]);
              var crewNode = null;
              cloned.traverse(function (o) { if (o.name === 'Jeep_Crew') crewNode = o; });
              if (crewNode && crewNode.parent) crewNode.parent.remove(crewNode);
              var suvCrewMesh = v.type === 'mp_suv' ? splitMpSuvCrew(cloned) : null;
              var suvGlass = null;
              if (v.type === 'mp_suv') {
                var glassNode = findNamedNode(cloned, 'MP_SUV_Glass');
                if (glassNode) glassNode.traverse(function (o) { if (!suvGlass && o.isMesh) suvGlass = o; });
                if (suvGlass && suvGlass.parent) suvGlass.parent.remove(suvGlass);
              }
              var root = mergeStaticRoot(cloned, v.id, 0, true);
              var crewMesh = crewNode ? mergeStaticRoot(crewNode, v.id + '_crew', 0, true) : suvCrewMesh;
              if (crewMesh) root.add(crewMesh);
              if (suvGlass) {
                // Glass separate with depthWrite off so separated crew renders
                // through it instead of being depth-rejected behind tint.
                suvGlass.material = suvGlass.material.clone();
                suvGlass.material.transparent = true;
                suvGlass.material.color.setRGB(0.65, 0.82, 0.95); suvGlass.material.opacity = 0.04;
                suvGlass.material.depthTest = true; suvGlass.material.depthWrite = false;
                suvGlass.material.side = THREE.FrontSide;
                suvGlass.material.polygonOffset = false;
                suvGlass.renderOrder = 7; suvGlass.frustumCulled = false;
                root.add(suvGlass);
              }
              root.position.set(v.position[0], 0, v.position[2]);
              root.rotation.y = v.rotationY || 0;
              scene.add(root);
              var vehicle = { id: v.id, type: v.type, districtId: v.districtId,
                x: v.position[0], z: v.position[2], yaw: v.rotationY || 0,
                home: { x: v.position[0], z: v.position[2], yaw: v.rotationY || 0 },
                root: root, crewMesh: crewMesh, glassMesh: suvGlass,
                hp: VEHICLE_STATS[v.type].hp, maxhp: VEHICLE_STATS[v.type].hp,
                wrecked: false, wreckFx: null, wreckT: 0,
                deploying: false, deployT: 0,
                activePatrol: activeIds.indexOf(v.id) >= 0,
                state: 'parked', stateT: 2 + vehiclesStagger(v.id) + rng() * 3, wpIdx: 1, speed: 0,
                fireT: 0, burstLeft: 0, acquireT: 0 };
              var hpBar = window.PZLegacy.makeHpBar(VEHICLE_STATS[v.type].barW);
              hpBar.position.y = VEHICLE_STATS[v.type].barY;
              // Track/fill sprites share a plane; force fill above track
              // or the black track can depth-cover the blue fill.
              hpBar.children.forEach(function (sp, i) {
                sp.renderOrder = 20 + i;
                if (sp.material) sp.material = sp.material.clone();
                if (sp.material) sp.material.depthTest = false;
              });
              root.add(hpBar); vehicle.hpBar = hpBar;
              vehicle.route = vehicleRoute(vehicle);
              return vehicle;
            });

            // Vehicle crew are existing population records, never extras:
            // 9 jeeps x driver+gunner soldiers + 4 MP SUVs x 2 MP = 26 of
            // the locked 150. Nearest eligible non-squad record by district
            // preference is assigned; role totals and Sergeant squad remain.
            vehicles.forEach(function (v) {
              var wantedRole = v.type === 'jeep' ? 'soldier' : 'mp';
              var crewRoles = v.type === 'jeep' ? ['driver', 'gunner'] : ['driver', 'passenger'];
              crewRoles.forEach(function (crewRole) {
                var candidates = records.filter(function (r) {
                  return r.role === wantedRole && !r.squadId && !r.vehicleId;
                }).sort(function (a, b) {
                  var ad = a.districtId === v.districtId ? 0 : 1;
                  var bd = b.districtId === v.districtId ? 0 : 1;
                  return ad - bd || Math.hypot(a.x - v.x, a.z - v.z) -
                    Math.hypot(b.x - v.x, b.z - v.z);
                });
                var crew = candidates[0];
                if (!crew) throw new Error('Zone3 vehicle crew population missing for ' + v.id);
                crew.vehicleId = v.id; crew.crewRole = crewRole; crew.inVehicle = true;
                crew.route = null; crew.home = null; crew.deployedChase = false;
              });
            });
            var assignedCrew = records.filter(function (r) { return r.inVehicle; }).length;
            if (assignedCrew !== 26)
              throw new Error('Zone3 vehicle crew count mismatch ' + assignedCrew);

            window.PZLegacy.init(renderer);
            var playerRoot = mergeRigMeshes(window.PZLegacy.makePlayer());
            playerRoot.traverse(function (o) {
              if (!o.isMesh || !o.material) return;
              o.castShadow = false; o.receiveShadow = false; o.renderOrder = 6; o.frustumCulled = false;
              var cloneMat = function (m) {
                if (!m || !m.clone) return m;
                var c = m.clone();
                // Aaron 2026-12-26: main character was washed out in Zone 3.
                // Zones 1/2 use the exact legacy player materials with no
                // emissive lift and no roughness cap. Preserve those exact
                // dark suit/skin/vein values here; vertex colors already
                // carry the authored part colors after mergeRigMeshes.
                // Do NOT add emissive or lower roughness: the old lift
                // turned the charcoal suit green-gray and washed it out.
                c.transparent = false; c.opacity = 1; c.depthTest = true; c.depthWrite = true;
                return c;
              };
              o.material = Array.isArray(o.material) ? o.material.map(cloneMat) : cloneMat(o.material);
            });
            var playerMats = [];
            playerRoot.traverse(function (o) {
              if (!o.isMesh || !o.material) return;
              (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (playerMats.indexOf(m) < 0) playerMats.push(m); });
            });
            var you = window.PZLegacy.makeLabel('YOU', '#7dff9e');
            you.position.y = 2.6; you.material.depthTest = false; you.renderOrder = 999;
            playerRoot.add(you);
            scene.add(playerRoot);
            // Exact player builder again as an occlusion-only ghost. It is
            // invisible normally; behind a building it renders through with
            // depthTest off so Aaron can always see the main character.
            var playerGhost = mergeRigMeshes(window.PZLegacy.makePlayer());
            playerGhost.traverse(function (o) {
              if (!o.isMesh || !o.material) return;
              var ghostMat = function (m) {
                var c = m.clone();
                c.transparent = true; c.opacity = 0.58;
                c.depthTest = false; c.depthWrite = false;
                if (c.emissive) { c.emissive.setHex(0x1f7a3d); c.emissiveIntensity = 0.85; }
                return c;
              };
              o.material = Array.isArray(o.material) ? o.material.map(ghostMat) : ghostMat(o.material);
              o.renderOrder = 995; o.castShadow = false; o.receiveShadow = false;
            });
            playerGhost.visible = false; playerGhost.renderOrder = 995;
            scene.add(playerGhost);
            var sergeantLabel = window.PZLegacy.makeLabel('SERGEANT', '#ffd166');
            sergeantLabel.material.depthTest = false;
            sergeantLabel.material.depthWrite = false;
            sergeantLabel.renderOrder = 998;
            sergeantLabel.scale.multiplyScalar(1.65);
            scene.add(sergeantLabel);
            var playerRing = new THREE.Mesh(
              new THREE.RingGeometry(LOCKED.infectRange * 0.92, LOCKED.infectRange, 40),
              new THREE.MeshBasicMaterial({ color: 0x57e389, transparent: true, opacity: 0.55,
                side: THREE.DoubleSide, depthWrite: false, depthTest: true }));
            playerRing.rotation.x = -Math.PI / 2; playerRing.renderOrder = 4;
            scene.add(playerRing);
            var infRing = new THREE.InstancedMesh(
              new THREE.RingGeometry(0.42, 0.58, 32),
              new THREE.MeshBasicMaterial({ color: 0x57e389, side: THREE.DoubleSide,
                transparent: true, opacity: 0.55, depthWrite: false, depthTest: true }), 160);
            infRing.count = 0; infRing.visible = false; infRing.frustumCulled = false; infRing.renderOrder = 4;
            infRing.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            scene.add(infRing);
            var farMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
            var farByRole = {
              unarmed: new THREE.InstancedMesh(makeHumanoidGeometry(0xb8a888, 0x5c6248, 0xc9a37e), farMaterial, 96),
              mp: new THREE.InstancedMesh(makeHumanoidGeometry(0x1d2c4a, 0x141c2c, 0xc9a37e, false, true), farMaterial, 32),
              soldier: new THREE.InstancedMesh(makeHumanoidGeometry(0x5c6248, 0x4c543c, 0xc9a37e, false, true), farMaterial, 32),
              sergeant: new THREE.InstancedMesh(makeHumanoidGeometry(0x4c543c, 0x3e4634, 0xc9a37e, false, true), farMaterial, 16)
            };
            Object.keys(farByRole).forEach(function (role) {
              farByRole[role].count = 0; farByRole[role].frustumCulled = false;
              farByRole[role].instanceMatrix.setUsage(THREE.DynamicDrawUsage);
              scene.add(farByRole[role]);
            });
            var farZombies = new THREE.InstancedMesh(
              makeHumanoidGeometry(0x53604c, 0x3d4638, 0x7d8870, true), farMaterial, 160);
            farZombies.count = 0; farZombies.frustumCulled = false;
            farZombies.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(farZombies);
            var blobShadows = new THREE.InstancedMesh(
              new THREE.CircleGeometry(0.52, 18),
              new THREE.MeshBasicMaterial({ color: 0x10200f, transparent: true, opacity: 0.3, depthWrite: false }), 160);
            blobShadows.count = 0; blobShadows.frustumCulled = false; blobShadows.renderOrder = 1;
            blobShadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(blobShadows);
            var vehicleShadows = new THREE.InstancedMesh(
              new THREE.PlaneGeometry(2.1, 3.6),
              new THREE.MeshBasicMaterial({ color: 0x10200f, transparent: true, opacity: 0.26, depthWrite: false }), 16);
            vehicleShadows.count = 0; vehicleShadows.frustumCulled = false; vehicleShadows.renderOrder = 1;
            vehicleShadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(vehicleShadows);
            var partMesh = new THREE.InstancedMesh(
              new THREE.SphereGeometry(0.11, 5, 4),
              new THREE.MeshBasicMaterial({ color: 0xffffff }), 36);
            partMesh.count = 0; partMesh.frustumCulled = false;
            partMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            scene.add(partMesh);
            var tracerPositions = new Float32Array(48 * 6);
            var tracerGeo = new THREE.BufferGeometry();
            tracerGeo.setAttribute('position', new THREE.BufferAttribute(tracerPositions, 3));
            var tracers = new THREE.LineSegments(tracerGeo,
              new THREE.LineBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.85 }));
            tracers.frustumCulled = false; scene.add(tracers);

            var projectileMeshes = {
              police: new THREE.InstancedMesh(
                new THREE.SphereGeometry(0.15, 8, 6),
                new THREE.MeshBasicMaterial({ color: 0xffe27a }), 96),
              mil: new THREE.InstancedMesh(
                new THREE.BoxGeometry(0.42, 0.08, 0.08),
                new THREE.MeshBasicMaterial({ color: 0xffb347 }), 96),
              mg: new THREE.InstancedMesh(
                new THREE.BoxGeometry(0.50, 0.08, 0.08),
                new THREE.MeshBasicMaterial({ color: 0xff9f38 }), 96)
            };
            Object.keys(projectileMeshes).forEach(function (kind) {
              projectileMeshes[kind].count = 0;
              projectileMeshes[kind].frustumCulled = false;
              projectileMeshes[kind].renderOrder = 8;
              projectileMeshes[kind].instanceMatrix.setUsage(THREE.DynamicDrawUsage);
              scene.add(projectileMeshes[kind]);
            });
            var lastHumanMarkers = new THREE.InstancedMesh(
              new THREE.RingGeometry(0.58, 0.82, 28),
              new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true,
                opacity: 0.92, side: THREE.DoubleSide, depthWrite: false,
                depthTest: false }), 15);
            lastHumanMarkers.count = 0; lastHumanMarkers.visible = false;
            lastHumanMarkers.frustumCulled = false; lastHumanMarkers.renderOrder = 990;
            lastHumanMarkers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            scene.add(lastHumanMarkers);
            // Hedge polish: one instanced lighter top trim over every exact
            // derived hedge collider, so hedges read as trimmed planting
            // instead of flat green boxes. One draw call total.
            var hedgeTops = derivedColliders.filter(function (c) {
              return c.kind === 'hedge';
            });
            var hedgeTopMesh = new THREE.InstancedMesh(
              new THREE.BoxGeometry(1, 1, 1),
              new THREE.MeshLambertMaterial({ color: 0x3f6b2e }),
              Math.max(1, hedgeTops.length));
            hedgeTops.forEach(function (c, i) {
              var hm = new THREE.Matrix4().compose(
                new THREE.Vector3(c.cx, c.height + 0.035, c.cz),
                new THREE.Quaternion(),
                new THREE.Vector3(Math.max(0.2, c.hx * 2 - 0.16), 0.06,
                  Math.max(0.2, c.hz * 2 - 0.08)));
              hedgeTopMesh.setMatrixAt(i, hm);
            });
            hedgeTopMesh.count = hedgeTops.length;
            hedgeTopMesh.frustumCulled = false;
            scene.add(hedgeTopMesh);
            var hud = makeHud(ctx);
            S = { ctx: ctx, manifest: manifest, layout: layout, districts: layout.districts,
              environment: environment, buildingEnvironment: buildingEnvironment,
              propsEnvironment: propsEnvironment, terrainEnvironment: terrainEnvironment, gateMesh: gateMesh,
              buildingFadeUniforms: buildingFadeUniforms, buildingFadeActive: false,
              fadedBuildings: [], treeCount: treeCount, fenceInfo: fenceInfo,
              buildingFadeColliders: fadeColliders, treePlacements: treeInfo.placements,
              relocatedParkingLotTrees: treeInfo.relocatedFromParkingLot,
              templates: templates, records: records,
              vehicles: vehicles, colliders: colliders.colliders
                .filter(function (c) { return c.id !== 'col_fuel_canopy'; })
                .map(function (c) {
                  return { id: c.id, kind: c.kind, cx: c.center[0], cz: c.center[2],
                    hx: c.size[0] / 2, hz: c.size[2] / 2, height: c.size[1] };
                })
                .concat([
                  { id: 'fuel_canopy_post_sw', kind: 'prop', cx: 43.6, cz: 54.1, hx: 0.35, hz: 0.35, height: 5.4 },
                  { id: 'fuel_canopy_post_se', kind: 'prop', cx: 60.4, cz: 54.1, hx: 0.35, hz: 0.35, height: 5.4 },
                  { id: 'fuel_canopy_post_nw', kind: 'prop', cx: 43.6, cz: 64.9, hx: 0.35, hz: 0.35, height: 5.4 },
                  { id: 'fuel_canopy_post_ne', kind: 'prop', cx: 60.4, cz: 64.9, hx: 0.35, hz: 0.35, height: 5.4 }
                ])
                .concat(derivedColliders)
                .concat(districtFenceColliders(layout)),
              playerRoot: playerRoot, playerMats: playerMats, playerGhost: playerGhost, playerOccluded: false,
              sergeantLabel: sergeantLabel, playerRing: playerRing,
              infRing: infRing, partMesh: partMesh, projectileMeshes: projectileMeshes,
              projectiles: [], projectileStats: { spawned: 0, impacts: 0, wallHits: 0 },
              lastHumanMarkers: lastHumanMarkers, hedgeTopMesh: hedgeTopMesh,
              hedgeTopCount: hedgeTops.length, endgameActive: false,
              endgameStartedAt: 0, endgameDeployedVehicles: 0, lastHumanMarkerCount: 0,
              dmgDirT: 0, dmgDirX: 0, dmgDirZ: 0, dmgDirOpacity: 0, dmgDirScreen: null,
              farByRole: farByRole, farZombies: farZombies, blobShadows: blobShadows, vehicleShadows: vehicleShadows, tracers: tracers, tracerPositions: tracerPositions, tracerLife: new Float32Array(48), tracerCursor: 0, hud: hud, lights: [hemi, sun, fill], sun: sun, fill: fill,
              listeners: [], gasClouds: [], grenades: [], smashes: [], parts: [], infectBursts: [], frame: 0, simT: 0, fps: 0, fpsT: 0, fpsFrames: 0,
              paused: false, guideOpen: false, viewMode: 'third', camX: 0, camZ: 56,
              outbreakStarted: false, lastThreat: 0,
              frozen: false, over: false, disposed: false, view: 'spawn',
              shotsFired: 0, shotsHit: 0, zombieDeaths: 0, infections: 0, mutations: 0,
              severeConverted: false, severeConvertedCount: 0, severeEligibleUnarmed: 0,
              conversionBaseline: 0, conversionStage: 0, conversionCounts: [0, 0, 0, 0, 0],
              navGrid: null, navBudget: 12,
              severeConversionTarget: 0, severeConvertedIds: [],
              sergeantsDeployed: false, sergeantDeployReason: null,
              squadT: 0, squadDist: 0, squadX: -21, squadZ: 17.5, squadYaw: 0,
              squadArc: routeArc([{ x: -21, z: 8 }, { x: -13, z: 8 },
                { x: -13, z: 31 }, { x: -29, z: 31 }, { x: -29, z: 8 }]),
              detailedCount: 0, detailedCap: 24, detailedRange: 48, farHumanCount: 0, farZombieCount: 0, legacyZombies: 0,
              player: { x: 0, z: 56, yaw: Math.PI,
                overview: false, hp: 100, biomass: 0, healT: 0, attackCd: 0,
                grenadeCd: 0, walk: 0, moving: false, dead: false,
                ringMissT: 0, throwAnimT: 0 },
              keys: {}, joy: { x: 0, y: 0, active: false, id: null } };
            S.squadDist = nearestArcDist(S.squadArc, S.squadX, S.squadZ);
            S.colliderGrid = {};
            S.colliders.forEach(function (c) {
              var i0 = Math.floor((c.cx - c.hx - 1 + 110) / 10),
                i1 = Math.floor((c.cx + c.hx + 1 + 110) / 10);
              var j0 = Math.floor((c.cz - c.hz - 1 + 80) / 10),
                j1 = Math.floor((c.cz + c.hz + 1 + 80) / 10);
              for (var gj = j0; gj <= j1; gj++) for (var gi = i0; gi <= i1; gi++) {
                var gk = gi + ':' + gj;
                (S.colliderGrid[gk] || (S.colliderGrid[gk] = [])).push(c);
              }
            });
            S.navGrid = buildNavGrid();
            if (window.PZLegacyAudio) {
              var engineAudio = null;
              try { engineAudio = ctx.audio && ctx.audio.context(); } catch (e) {}
              window.PZLegacyAudio.init(engineAudio);
              audioState();
            }

            function listen(target, type, fn, opts) {
              target.addEventListener(type, fn, opts);
              S.listeners.push({ target: target, type: type, fn: fn, opts: opts });
            }
            function unlockAudio() {
              if (window.PZLegacyAudio) {
                audioState();
                try { window.PZLegacyAudio.unlock(); } catch (e) {}
              }
            }
            listen(window, 'pointerdown', unlockAudio);
            listen(window, 'keydown', unlockAudio);
            listen(window, 'keydown', function (e) {
              var key = e.key.toLowerCase();
              S.keys[key] = true;
              if (e.key === ' ') {
                e.preventDefault();
                if (!e.repeat) attack();
              }
              if (key === 'g' && !e.repeat) mutate('grenade');
              if ((key === 'v' || key === 'c') && !e.repeat) {
                setViewMode(S.viewMode === 'fp' ? 'third' : 'fp');
                sfx('uiClick');
              }
              if (key === '1' && !e.repeat) mutate('infector');
              if (key === '2' && !e.repeat) mutate('runner');
              if (key === '3' && !e.repeat) mutate('brute');
              if (key === '4' && !e.repeat) mutate('mutator');
              if ((key === 'p' || key === 'escape') && !e.repeat) togglePause();
            });
            listen(window, 'keyup', function (e) {
              S.keys[e.key.toLowerCase()] = false;
            });
            listen(window, 'blur', function () {
              S.keys = {}; S.joy.x = 0; S.joy.y = 0; S.joy.active = false; S.joy.id = null;
            });
            // No canvas drag orbit / wheel zoom: Zones 1/2 third-person
            // camera orientation is fixed. Dragging the scene must not move it.
            var stick = hud.querySelector('#z3-stick'), knob = hud.querySelector('#z3-knob');
            function stickMove(e) {
              var r = stick.getBoundingClientRect();
              var dx = e.clientX - (r.left + r.width / 2);
              var dy = e.clientY - (r.top + r.height / 2);
              var len = Math.hypot(dx, dy), max = r.width / 2 - 8;
              if (len > max) { dx = dx / len * max; dy = dy / len * max; }
              knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
              S.joy.x = dx / max; S.joy.y = dy / max; S.joy.active = true;
            }
            function stickEnd(e) {
              if (e && S.joy.id !== null && e.pointerId !== S.joy.id) return;
              S.joy.x = 0; S.joy.y = 0; S.joy.active = false; S.joy.id = null;
              knob.style.transform = 'translate(0,0)';
            }
            listen(stick, 'pointerdown', function (e) {
              e.preventDefault();
              S.joy.id = e.pointerId;
              try { stick.setPointerCapture(e.pointerId); } catch (err) {}
              stickMove(e);
            });
            listen(stick, 'pointermove', function (e) {
              if (S.joy.active && e.pointerId === S.joy.id) stickMove(e);
            });
            listen(stick, 'pointerup', stickEnd);
            listen(stick, 'pointercancel', stickEnd);
            function bindBtn(el, fn) {
              if (!el) return;
              var lastPtr = 0;
              // Exact Zones 1/2 input: fire on pointerdown, not click-up.
              // This is the infection reliability fix for touch/multitouch.
              listen(el, 'pointerdown', function (e) {
                e.preventDefault(); lastPtr = Date.now(); unlockAudio(); fn();
              });
              listen(el, 'pointerup', function () { lastPtr = Date.now(); });
              listen(el, 'click', function (e) {
                if (Date.now() - lastPtr < 450) return;
                e.preventDefault(); unlockAudio(); fn();
              });
            }
            function showMenu() {
              if (window.PatientZeroCampaign) window.PatientZeroCampaign.show();
            }
            function togglePause() {
              if (!S || S.over) return;
              S.paused = !S.paused;
              audioState();
              if (window.PZLegacyAudio) window.PZLegacyAudio.syncAmbient();
              refreshHud();
            }
            bindBtn(hud.querySelector('#z3-end-menu'), showMenu);
            bindBtn(hud.querySelector('#z3-attack'), function () { attack(); });
            ['infector', 'runner', 'mutator', 'brute', 'grenade'].forEach(function (kind) {
              bindBtn(hud.querySelector('#z3-' + kind), function () { mutate(kind); });
            });
            bindBtn(hud.querySelector('#z3-view-btn'), function () {
              setViewMode(S.viewMode === 'fp' ? 'third' : 'fp');
              sfx('uiClick');
            });
            bindBtn(hud.querySelector('#z3-sound-btn'), function () {
              if (window.PZLegacyAudio) {
                window.PZLegacyAudio.toggle();
                audioState();
                window.PZLegacyAudio.syncAmbient();
              }
              refreshHud();
            });
            bindBtn(hud.querySelector('#z3-pause-btn'), function () {
              togglePause(); sfx('uiClick');
            });
            bindBtn(hud.querySelector('#z3-guide-btn'), function () {
              S.guideOpen = true;
              hud.querySelector('#z3-guide').style.display = 'flex';
              audioState();
              if (window.PZLegacyAudio) window.PZLegacyAudio.syncAmbient();
              sfx('uiClick'); refreshHud();
            });
            bindBtn(hud.querySelector('#z3-guide-close'), function () {
              S.guideOpen = false;
              hud.querySelector('#z3-guide').style.display = 'none';
              unlockAudio(); sfx('uiClick'); refreshHud();
            });
            ctx.registerResource(function () { disposeState(); }, 'zone3 exact export');
            prewarmZombiePool();
            setView('spawn'); refreshHud();
          });
        });
    },
    update: function (dt, ctx) {
      if (!S || S.disposed) return;
      if (!S.frozen && !S.paused && !S.guideOpen)
        stepWorld(Math.min(dt, 0.05), false);
      updateCamera(ctx, dt);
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
      return { zone: 'military-export', demo: false, active: true, over: S.over,
        dead: !!S.player.dead, totalHumans: c.humans, infected: c.infected,
        threat: threatLevel(), playerHp: S.player.hp, biomass: S.player.biomass,
        fps: S.fps, detailed: S.detailedCount, detailedCap: S.detailedCap,
          farHumans: S.farHumanCount, farZombies: S.farZombieCount,
          legacyZombies: S.legacyZombies, viewMode: S.viewMode,
          paused: S.paused, guideOpen: S.guideOpen,
          camera: { x: +S.ctx.camera.position.x.toFixed(2),
            y: +S.ctx.camera.position.y.toFixed(2),
            z: +S.ctx.camera.position.z.toFixed(2), fov: S.ctx.camera.fov },
          audio: window.PZLegacyAudio ? {
            on: window.PZLegacyAudio.isOn(),
            state: window.PZLegacyAudio.contextState(),
            stats: window.PZLegacyAudio.stats() } : null };
    },
    testHooks: function () {
      return {
        state: function () {
          if (!S) return null;
          var c = counts();
          return { zone: 'military-export', counts: c, threat: threatLevel(),
            severeConverted: S.severeConverted, severeConvertedCount: S.severeConvertedCount,
            severeEligibleUnarmed: S.severeEligibleUnarmed,
            severeConversionTarget: S.severeConversionTarget,
            severeConvertedIds: S.severeConvertedIds.slice(),
            conversionBaseline: S.conversionBaseline, conversionStage: S.conversionStage,
            conversionCounts: S.conversionCounts.slice(),
            gateClosed: S.colliders.some(function (c) { return c.id === 'south_gate_closed'; }),
            fenceColliders: S.colliders.filter(function (c) { return c.kind === 'fence' || c.kind === 'gate'; }).length,
            fenceColliderList: S.colliders.filter(function (c) { return c.kind === 'fence' || c.kind === 'gate'; }),
            fenceGates: FENCE_GATES, fenceInfo: S.fenceInfo || null,
            districts: S.districts,
            treePlacements: S.treePlacements || [],
            relocatedParkingLotTrees: S.relocatedParkingLotTrees || 0,
            hedgeColliders: S.colliders.filter(function (c) { return c.kind === 'hedge'; }),
            navGridCells: S.navGrid ? S.navGrid.nx * S.navGrid.nz : 0,
            sergeantsDeployed: !!S.sergeantsDeployed,
            sergeantDeployReason: S.sergeantDeployReason,
            reservedSergeants: S.records.filter(function (r) {
              return r.state === 'human' && isReservedSergeant(r);
            }).length,
            locked: LOCKED, colliders: S.colliders.length,
            player: { x: +S.player.x.toFixed(2), z: +S.player.z.toFixed(2),
              yaw: +S.player.yaw.toFixed(3),
              hp: S.player.hp, dead: !!S.player.dead, biomass: S.player.biomass,
              attackCd: +S.player.attackCd.toFixed(3),
              grenadeCd: +S.player.grenadeCd.toFixed(3) },
            viewMode: S.viewMode, paused: S.paused, guideOpen: S.guideOpen,
            camera: { x: +S.ctx.camera.position.x.toFixed(2),
              y: +S.ctx.camera.position.y.toFixed(2),
              z: +S.ctx.camera.position.z.toFixed(2), fov: S.ctx.camera.fov,
              camX: +S.camX.toFixed(2), camZ: +S.camZ.toFixed(2) },
            audio: window.PZLegacyAudio ? {
              on: window.PZLegacyAudio.isOn(),
              state: window.PZLegacyAudio.contextState(),
              stats: window.PZLegacyAudio.stats() } : null,
            squad: S.records.filter(function (r) { return r.squadId; }).map(function (r) {
              return { role: r.role, squadRole: r.squadRole, state: r.state,
                x: +r.x.toFixed(2), z: +r.z.toFixed(2), poseMode: r.poseMode,
                detailed: !!(r.detailed && r.detailed.root.visible) };
            }),
            sergeant: (function () {
              var leader = S.records.find(function (r) { return r.squadRole === 'leader'; });
              return leader ? { x: +leader.x.toFixed(2), z: +leader.z.toFixed(2),
                districtId: leader.districtId, state: leader.state,
                labelVisible: !!(S.sergeantLabel && S.sergeantLabel.visible),
                deployed: !!S.sergeantsDeployed, reserved: isReservedSergeant(leader),
                distanceFromPlayer: +dist(leader, S.player).toFixed(2) } : null;
            })(),
            playerOccluded: !!S.playerOccluded,
            zombiePool: S.poolStats ? { built: S.poolStats.built, reused: S.poolStats.reused, prewarmed: S.poolStats.prewarmed, pooled: S.zombiePool ? Object.keys(S.zombiePool).reduce(function (a, k) { return a + S.zombiePool[k].length; }, 0) : 0 } : null,
            environmentGrade: ENVIRONMENT_GRADE,
            playerMaterials: (S.playerMats || []).map(function (m) {
              return { type: m.type,
                color: m.color ? m.color.getHexString() : null,
                emissive: m.emissive ? m.emissive.getHexString() : null,
                emissiveIntensity: m.emissiveIntensity,
                roughness: m.roughness, metalness: m.metalness,
                vertexColors: !!m.vertexColors,
                transparent: !!m.transparent, opacity: m.opacity };
            }),
            buildingFadeDebug: S.buildingFadeUniforms ? {
              boxes: S.buildingFadeUniforms.boxes.value.map(function (v) { return [v.x, v.y, v.z, v.w]; }),
              meta: S.buildingFadeUniforms.meta.value.map(function (v) { return [v.x, v.y]; }),
              active: !!S.buildingFadeActive,
              materials: (function () { var out = []; [S.buildingEnvironment, S.terrainEnvironment, S.propsEnvironment].forEach(function (root) { if (!root) return; root.traverse(function (o) { if (o.isMesh && (root === S.buildingEnvironment || o.userData.z3Fade)) out.push({ root: root.name, z3Fade: !!o.userData.z3Fade, transparent: o.material.transparent, depthWrite: o.material.depthWrite, renderOrder: o.renderOrder, hasPatch: !!o.material.onBeforeCompile, triangles: Math.round((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3) }); }); }); return out; })()
            } : null,
            threatLabel: threatLabel(), fadedBuildings: S.fadedBuildings || [],
            treeCount: S.treeCount || 0,
            playerGhostVisible: !!(S.playerGhost && S.playerGhost.visible),
            grenades: S.grenades.map(function (g) { return { t: +g.t.toFixed(3), dur: g.dur,
              x: +g.mesh.position.x.toFixed(2), y: +g.mesh.position.y.toFixed(2),
              z: +g.mesh.position.z.toFixed(2), tx: +g.tx.toFixed(2), tz: +g.tz.toFixed(2),
              targetRing: !!g.ring }; }),
            gasClouds: S.gasClouds.map(function (g) { return { t: +g.t.toFixed(3), dur: g.dur,
              x: +g.x.toFixed(2), z: +g.z.toFixed(2), puffs: g.puffs.length,
              discOpacity: +g.discMat.opacity.toFixed(3),
              ringOpacity: +g.ringMat.opacity.toFixed(3) }; }),
            parts: (S.parts || []).length,
            partColors: (S.parts || []).reduce(function (acc, q) {
              var hex = ('000000' + q.color.toString(16)).slice(-6);
              acc[hex] = (acc[hex] || 0) + 1; return acc;
            }, {}),
            infectBursts: (S.infectBursts || []).length,
            playerRing: { visible: !!S.playerRing.visible,
              y: +S.playerRing.position.y.toFixed(3),
              depthTest: S.playerRing.material.depthTest,
              renderOrder: S.playerRing.renderOrder,
              color: S.playerRing.material.color.getHexString(),
              innerRadius: +(LOCKED.infectRange * 0.92).toFixed(4),
              outerRadius: +LOCKED.infectRange.toFixed(4),
              opacity: +S.playerRing.material.opacity.toFixed(2) },
            vehicles: S.vehicles.map(function (v) {
              return { id: v.id, type: v.type, x: +v.x.toFixed(1), z: +v.z.toFixed(1),
                yaw: +v.yaw.toFixed(3), state: v.state, activePatrol: v.activePatrol, wpIdx: v.wpIdx, blockedT: +(v.blockedT||0).toFixed(1), blockerInfo: v.blockerInfo || null, speed: +(v.speed||0).toFixed(2), route: v.route,
                wrecked: v.wrecked, deploying: !!v.deploying,
                hp: v.hp, maxhp: v.maxhp,
                hpBar: v.hpBar ? { visible: v.hpBar.visible,
                  y: v.hpBar.position.y, w: v.hpBar.userData.w,
                  fgScaleX: +v.hpBar.userData.fg.scale.x.toFixed(3),
                  color: v.hpBar.userData.col.toString(16) } : null,
                wreckFx: !!v.wreckFx, wreckFxVisible: !!(v.wreckFx && v.wreckFx.visible),
                rootScaleY: v.root.scale.y, rootTiltZ: +v.root.rotation.z.toFixed(3),
                crewMeshVisible: v.crewMesh ? v.crewMesh.visible : null,
                glass: v.glassMesh ? { visible: v.glassMesh.visible,
                  opacity: v.glassMesh.material.opacity,
                  transparent: v.glassMesh.material.transparent,
                  depthWrite: v.glassMesh.material.depthWrite,
                  renderOrder: v.glassMesh.renderOrder } : null,
                crewTriangles: v.crewMesh && v.crewMesh.userData ? v.crewMesh.userData.triangles || null : null,
                crew: S.records.filter(function (r) {
                  return r.vehicleId === v.id || r.lastVehicleId === v.id;
                }).map(function (r) {
                  return { id: r.id, role: r.role, crewRole: r.crewRole,
                    state: r.state, inVehicle: !!r.inVehicle,
                    deployedChase: !!r.deployedChase,
                    x: +r.x.toFixed(2), z: +r.z.toFixed(2), poseMode: r.poseMode };
                }) };
            }),
            records: S.records.map(function (r) {
              return { id: r.id, role: r.role, state: r.state,
                x: +r.x.toFixed(2), z: +r.z.toFixed(2),
                inVehicle: !!r.inVehicle, reserved: isReservedSergeant(r),
                severeConverted: !!r.severeConverted, conversionStage: r.conversionStage || 0,
                deployedChase: !!r.deployedChase, poseMode: r.poseMode,
                detailed: !!(r.detailed && r.detailed.root.visible) };
            }),
            vehicleCrewInVehicles: S.records.filter(function (r) { return r.inVehicle; }).length,
            detailed: S.detailedCount, detailedCap: S.detailedCap, detailedRange: S.detailedRange, farHumans: S.farHumanCount, farZombies: S.farZombieCount, legacyZombies: S.legacyZombies,
            shotsFired: S.shotsFired, shotsHit: S.shotsHit, zombieDeaths: S.zombieDeaths,
            projectiles: (S.projectiles || []).map(function (q) {
              return { kind: q.kind, x: +q.x.toFixed(2), z: +q.z.toFixed(2),
                dmg: q.dmg, life: +q.life.toFixed(3) };
            }),
            projectileStats: S.projectileStats || null,
            projectileMeshCounts: S.projectileMeshes ? {
              police: S.projectileMeshes.police.count,
              mil: S.projectileMeshes.mil.count,
              mg: S.projectileMeshes.mg.count } : null,
            damageDirection: { t: +(S.dmgDirT || 0).toFixed(3),
              fromX: S.dmgDirX, fromZ: S.dmgDirZ,
              opacity: +(S.dmgDirOpacity || 0).toFixed(3),
              screen: S.dmgDirScreen || null,
              domOpacity: hudEl('#z3-dmg-dir') ? hudEl('#z3-dmg-dir').style.opacity : null,
              transform: hudEl('#z3-dmg-arrow') ? hudEl('#z3-dmg-arrow').style.transform : null },
            endgame: { active: !!S.endgameActive,
              startedAt: S.endgameStartedAt || 0,
              deployedVehicles: S.endgameDeployedVehicles || 0,
              markerCount: S.lastHumanMarkerCount || 0,
              occupiedVehicles: S.vehicles.filter(function (v) {
                return !v.wrecked && vehicleCrew(v).length > 0;
              }).length,
              footHumans: S.records.filter(function (r) {
                return r.state === 'human' && !r.inVehicle && !isReservedSergeant(r);
              }).length,
              vehicleHumans: S.records.filter(function (r) {
                return r.state === 'human' && r.inVehicle;
              }).length,
              reservedHumans: S.records.filter(function (r) {
                return r.state === 'human' && isReservedSergeant(r);
              }).length },
            hedgeTopCount: S.hedgeTopCount || 0,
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
        renderBreakdown: function () {
          var out = {};
          function count(label, root) {
            var n = 0, tris = 0;
            if (!root) { out[label] = { meshes: 0, triangles: 0 }; return; }
            root.traverse(function (o) {
              if (!o.isMesh && !o.isLineSegments && !o.isSprite) return;
              var visible = true, a = o;
              while (a) { if (!a.visible) { visible = false; break; } a = a.parent; }
              if (!visible) return;
              n += o.isInstancedMesh ? 1 : 1;
              var g = o.geometry;
              if (g) {
                var t = (g.index ? g.index.count : g.attributes.position.count) / 3;
                tris += o.isInstancedMesh ? t * o.count : t;
              }
            });
            out[label] = { meshes: n, triangles: Math.round(tris) };
          }
          count('environment', S.environment); count('player', S.playerRoot);
          var humans = new THREE.Group(), zombies = new THREE.Group(), vehicles = new THREE.Group();
          S.records.forEach(function (r) {
            if (r.detailed) humans.add(r.detailed.root.clone(false));
          });
          // Count detailed/zombie/vehicle roots directly without reparenting live objects.
          function countRoots(label, roots) {
            var n = 0, tris = 0;
            roots.forEach(function (root) {
              if (!root) return;
              root.traverse(function (o) {
                if (!o.isMesh && !o.isSprite) return;
                var visible = true, a = o;
                while (a && a !== root.parent) { if (!a.visible) { visible = false; break; } a = a.parent; }
                if (!visible) return;
                n++;
                var g = o.geometry;
                if (g) tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
              });
            });
            out[label] = { meshes: n, triangles: Math.round(tris) };
          }
          countRoots('detailedHumans', S.records.map(function (r) { return r.detailed && r.detailed.root; }));
          countRoots('legacyZombies', S.records.map(function (r) { return r.legacyMesh; }));
          countRoots('vehicles', S.vehicles.filter(function (v) { return v.root.visible; }).map(function (v) { return v.root; }));
          count('farHumans', new THREE.Group());
          out.farHumans = { meshes: Object.values(S.farByRole).filter(function (m) { return m.count > 0; }).length,
            instances: S.farHumanCount };
          out.farZombies = { meshes: S.farZombies.count ? 1 : 0, instances: S.farZombieCount };
          out.instancedFx = { meshes: 4 };
          return out;
        },
        setView: function (v) { setView(v); return v; },
        navProof: function (x1, z1, x2, z2) {
          var path = findNavPath(x1, z1, x2, z2);
          return { path: path, points: path ? path.length : 0,
            directClear: segmentClear(x1, z1, x2, z2, 0.42),
            startBlocked: staticBlocked(x1, z1, 0.42),
            endBlocked: staticBlocked(x2, z2, 0.42) };
        },
        freeze: function (on) { if (S) S.frozen = on !== false; return S ? S.frozen : null; },
        teleportPlayer: function (x, z) {
          S.player.x = x; S.player.z = z; S.player.overview = false;
          S.camX = x; S.camZ = z;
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
        setViewMode: function (mode) { setViewMode(mode); return S.viewMode; },
        hurtPlayerFrom: function (x, z, dmg) {
          damageTarget(S.player, dmg || 4, x, z);
          updateDamageDirection(); refreshHud();
          return { hp: S.player.hp, damageDirection: {
            t: S.dmgDirT, opacity: S.dmgDirOpacity, screen: S.dmgDirScreen } };
        },
        projectileProof: function (kind, wall) {
          kind = kind || 'mil';
          S.player.x = 0; S.player.z = wall ? -24 : 31; S.player.hp = 100;
          S.player.overview = false; S.camX = S.player.x; S.camZ = S.player.z;
          S.projectiles = []; syncProjectileMeshes();
          var sx = 0, sz = wall ? -2 : 23;
          var shot = spawnProjectile(sx, sz, S.player.x, S.player.z,
            kind === 'mg' ? 8 : kind === 'mil' ? 6 : 4, kind, 1);
          updateCamera(S.ctx); refreshHud();
          return { kind: kind, wall: !!wall, hp: S.player.hp,
            shot: { x: shot.x, z: shot.z, vx: shot.vx, vz: shot.vz,
              life: shot.life, y: shot.y },
            stats: S.projectileStats };
        },
        seedCleanupEndgame: function () {
          // Realistic cleanup fixture: 138 infected, 12 humans total:
          // MP SUV crew 2 + jeep crew 2 + Sergeant squad 4 + 4 foot.
          // Sergeants start reserved; director must deploy everyone.
          var suv = S.vehicles.find(function (v) { return v.id === 'veh_mp_suv_pool_1'; });
          var jeep = S.vehicles.find(function (v) { return v.id === 'veh_jeep_hq_1'; });
          var keep = {};
          [suv, jeep].forEach(function (v) {
            if (!vehicleCrew(v).length) {
              var wanted = v.type === 'jeep' ? 'soldier' : 'mp';
              var roles = v.type === 'jeep' ? ['driver', 'gunner'] :
                ['driver', 'passenger'];
              roles.forEach(function (crewRole) {
                var crew = S.records.find(function (r) {
                  return r.role === wanted && !r.squadId && !keep[r.id] &&
                    !(r.inVehicle && r.vehicleId && r.vehicleId !== v.id);
                });
                if (crew) {
                  crew.vehicleId = v.id; crew.crewRole = crewRole;
                  crew.inVehicle = true; crew.state = 'human'; crew.route = null; crew.home = null;
                  keep[crew.id] = true;
                  v.crewRecords = null;
                }
              });
            }
            vehicleCrew(v).forEach(function (r) { keep[r.id] = true; });
          });
          S.records.filter(function (r) { return r.squadId; })
            .forEach(function (r) { keep[r.id] = true; });
          var foot = S.records.filter(function (r) {
            return !keep[r.id] && !r.inVehicle && r.role !== 'sergeant';
          }).slice(0, 4);
          foot.forEach(function (r) { keep[r.id] = true; });
          S.sergeantsDeployed = false; S.sergeantDeployReason = null;
          S.endgameActive = false; S.endgameStartedAt = 0;
          S.endgameDeployedVehicles = 0;
          S.vehicles.forEach(function (v) {
            v.endgameDeployAt = undefined; v.deploying = false; v.deployT = 0;
            v.wrecked = false; v.hp = v.maxhp; v.speed = 0;
            v.activePatrol = v === suv || v === jeep;
            v.state = 'parked';
            if (v.crewMesh) v.crewMesh.visible = vehicleCrew(v).length > 0;
            if (v.glassMesh) v.glassMesh.visible = true;
            if (v.wreckFx) v.wreckFx.visible = false;
            v.root.scale.y = 1; v.root.rotation.x = 0; v.root.rotation.z = 0;
            syncVehicleHpBar(v);
          });
          suv.x = 54; suv.z = 31; suv.yaw = Math.PI;
          jeep.x = -54; jeep.z = 31; jeep.yaw = Math.PI;
          syncVehicleCrew(suv); syncVehicleCrew(jeep);
          var zi = 0;
          S.records.forEach(function (r) {
            removeDetailed(r); removeLegacyZombie(r);
            r.navPath = null; r.zombieTarget = null; r.huntTarget = null;
            r.combatTarget = null; r.acquireT = 0; r.burstLeft = 0;
            if (keep[r.id]) {
              r.state = 'human'; r.mutation = null;
              r.hp = r.maxhp = r.role === 'unarmed' ? 20 : r.role === 'mp' ? 45 : 85;
              r.deployedChase = false; r.severeConverted = false;
              if (r.squadId) {
                r.x = -21; r.z = 17.5; r.poseMode = 'idle';
              } else if (!r.inVehicle) {
                var fi = foot.indexOf(r);
                r.x = -12 + fi * 8; r.z = 38; r.poseMode = 'walk';
                r.route = null; r.home = { x: r.x, z: r.z };
              }
            } else {
              r.inVehicle = false; r.vehicleId = null; r.lastVehicleId = null;
              r.state = 'infected'; r.mutation = zi % 29 === 0 ? 'brute' :
                zi % 17 === 0 ? 'runner' : zi % 23 === 0 ? 'infector' : 'standard';
              r.hp = r.maxhp = r.mutation === 'brute' ? 60 :
                r.mutation === 'standard' ? 20 : 30;
              var ang = zi / 138 * Math.PI * 2, rad = 7 + (zi % 6) * 4.5;
              r.x = clamp(Math.cos(ang) * rad, -96, 96);
              r.z = clamp(24 + Math.sin(ang) * rad * 0.72, -66, 66);
              r.poseMode = 'walk'; r.chasing = true; zi++;
            }
          });
          S.player.x = 0; S.player.z = 48; S.player.hp = 100;
          S.player.biomass = 100; S.player.overview = false;
          S.over = false; S.frozen = false; S.outbreakStarted = true;
          S.camX = 0; S.camZ = 48; invalidateCounts();
          stepWorld(0.016, true); updateCamera(S.ctx); refreshHud();
          return { counts: counts(), keepIds: Object.keys(keep).map(Number),
            suv: suv.id, jeep: jeep.id };
        },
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
        seedEndgame: function (infectedWanted) {
          // Deterministic endgame FPS fixture: exactly N alive infected,
          // remaining records human, clustered around parade/HQ gameplay.
          var wanted = Math.max(0, Math.min(149, Math.round(infectedWanted || 120)));
          deploySergeants('endgame-fixture');
          S.records.forEach(function (r, i) {
            r.inVehicle = false; r.vehicleId = null; r.lastVehicleId = null;
            r.deployedChase = r.role !== 'unarmed'; r.severeConverted = false;
            var ring = Math.floor(i / 24), slot = i % 24;
            var ang = slot / 24 * Math.PI * 2 + ring * 0.37;
            var rad = 4 + ring * 3.2;
            r.x = clamp(Math.cos(ang) * rad, -100, 100);
            r.z = clamp(18 + Math.sin(ang) * rad, -70, 70);
            r.yaw = ang + Math.PI; r.navPath = null; r.zombieTarget = null;
            if (i < wanted) {
              r.state = 'infected';
              r.mutation = i % 31 === 0 ? 'brute' : i % 17 === 0 ? 'runner' :
                i % 23 === 0 ? 'infector' : i % 41 === 0 ? 'mutator' : 'standard';
              r.hp = r.maxhp = r.mutation === 'brute' ? 60 : r.mutation === 'standard' ? 20 : 30;
              r.poseMode = 'walk'; r.chasing = true;
            } else {
              var hi = i - wanted;
              r.x = -90 + (hi % 10) * 20;
              r.z = hi % 2 ? 64 : -64;
              r.state = 'human'; r.mutation = null;
              r.hp = r.maxhp = r.role === 'unarmed' ? 20 : r.role === 'mp' ? 45 : 85;
              r.poseMode = r.role === 'unarmed' ? 'walk' : 'aim';
            }
            removeDetailed(r); removeLegacyZombie(r);
          });
          S.vehicles.forEach(function (v) {
            v.wrecked = false; v.state = 'parked'; v.activePatrol = false;
            v.deploying = false; v.speed = 0; v.hp = v.maxhp;
            if (v.crewMesh) v.crewMesh.visible = false;
            if (v.wreckFx) v.wreckFx.visible = false;
            if (v.glassMesh) v.glassMesh.visible = true;
            v.root.traverse(function (o) {
              if (!o.isMesh || o === v.crewMesh || o === v.glassMesh || o.isSprite) return;
              (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
                if (m && m.color) m.color.setRGB(1, 1, 1);
                if (m && m.emissive) m.emissiveIntensity = 0;
              });
            });
            v.root.scale.y = 1; v.root.rotation.x = 0; v.root.rotation.z = 0;
            syncVehicleHpBar(v);
          });
          S.player.x = 0; S.player.z = 18; S.player.hp = 100;
          S.player.biomass = 100; S.player.overview = false; S.over = false;
          S.frozen = false; S.outbreakStarted = true;
          S.camX = 0; S.camZ = 18;
          if (S.countsCache) S.countsCache = null;
          stepWorld(0.016, true); updateCamera(S.ctx); refreshHud();
          return { wanted: wanted, counts: counts() };
        },
        vehicleBruteProof: function (type, maxSlams) {
          // Deterministic fixture: park one crewed vehicle of the type by
          // the player, mutate nearest standard zombie to Brute beside it,
          // then run real smash cycles. Returns per-slam HP/bar/crew state.
          var preferred = type === 'jeep' ? 'veh_jeep_hq_1' : 'veh_mp_suv_pool_1';
          var v = S.vehicles.find(function (o) {
            return o.id === preferred && vehicleCrew(o).length > 0;
          }) || S.vehicles.find(function (o) {
            return o.type === type && vehicleCrew(o).length > 0;
          });
          if (!v) return { ok: false, reason: 'no crewed ' + type };
          S.player.x = v.x; S.player.z = v.z + 8.5;
          S.camX = S.player.x; S.camZ = S.player.z; S.player.overview = false;
          S.player.biomass = 100; S.outbreakStarted = true;
          var brute = S.records.find(function (r) { return r.state === 'infected'; });
          if (!brute) {
            brute = S.records.find(function (r) {
              return r.state === 'human' && !r.inVehicle && !isReservedSergeant(r);
            });
            brute.x = v.x + 2.2; brute.z = v.z;
            infect(brute, true);
          }
          brute.x = v.x + 2.2; brute.z = v.z; brute.inVehicle = false;
          setZombieClass(brute, 'brute');
          brute.smashCd = 0; brute.smashAnimT = 0; brute.smashPending = false;
          v.state = 'parked'; v.activePatrol = false; v.speed = 0;
          v.deploying = false; v.deployT = 0;
          var crewIds = vehicleCrew(v).map(function (r) { return r.id; });
          var before = { counts: counts(), biomass: S.player.biomass,
            crewIds: crewIds, hp: v.hp, maxhp: v.maxhp };
          var slams = [];
          for (var i = 0; i < Math.min(3, maxSlams || 3); i++) {
            brute.x = v.x + 2.2; brute.z = v.z;
            brute.smashCd = 0; brute.smashAnimT = 0; brute.smashPending = false;
            // Real windup+impact path (1.15s anim, impact at 0.43 left).
            // Hold crew deployment in fixture to isolate wreck crew outcome;
            // normal play may deploy crew first, who then remain human records.
            for (var f = 0; f < 50; f++) {
              if (v.deploying) v.deployT = 999;
              stepWorld(1 / 30, true);
            }
            slams.push({ slam: i + 1, hp: v.hp, maxhp: v.maxhp,
              wrecked: v.wrecked, state: v.state, stunT: +(v.stunT || 0).toFixed(2),
              barVisible: !!(v.hpBar && v.hpBar.visible),
              barFrac: v.hpBar ? +(v.hpBar.userData.fg.scale.x / v.hpBar.userData.w).toFixed(3) : null,
              crewInVehicle: vehicleCrew(v).length,
              crewStates: crewIds.map(function (id) {
                var r = S.records.find(function (o) { return o.id === id; });
                return r ? r.state : 'missing';
              }),
              counts: counts(), biomass: S.player.biomass });
            if (v.wrecked) break;
          }
          updateCamera(S.ctx); refreshHud();
          return { ok: true, vehicleId: v.id, type: v.type, x: v.x, z: v.z,
            before: before, slams: slams, counts: counts(),
            totalRecords: S.records.length,
            wreckFx: !!v.wreckFx, crewMeshVisible: v.crewMesh ? v.crewMesh.visible : null,
                glass: v.glassMesh ? { visible: v.glassMesh.visible,
                  opacity: v.glassMesh.material.opacity,
                  transparent: v.glassMesh.material.transparent,
                  depthWrite: v.glassMesh.material.depthWrite,
                  renderOrder: v.glassMesh.renderOrder } : null,
            glassVisible: v.glassMesh ? v.glassMesh.visible : null };
        },
        zombieList: function () {
          return S.records.filter(function (r) { return r.state === 'infected'; })
            .map(function (r) {
              var parts = r.legacyMesh && r.legacyMesh.userData.parts;
              return { cls: r.mutation, role: r.role,
                x: +r.x.toFixed(2), z: +r.z.toFixed(2), hp: r.hp,
                legacy: !!r.legacyMesh, chasing: !!r.chasing,
                armL: parts ? +parts.armL.rotation.x.toFixed(3) : null,
                armR: parts ? +parts.armR.rotation.x.toFixed(3) : null };
            });
        },
        combatSim: function (seconds, dt) {
          dt = dt || 1 / 30;
          var hpMin = S.player.hp;
          for (var i = 0; i < Math.round(seconds / dt) && !S.over; i++) {
            var best = null, bd = 1e9;
            S.records.forEach(function (r) {
              if (r.state !== 'human' || r.inVehicle || isReservedSergeant(r)) return;
              var d = dist(r, S.player); if (d < bd) { bd = d; best = r; }
            });
            if (best) {
              if (bd <= LOCKED.infectRange + 0.5) attack();
              else if (S.player.hp >= 35 || bd < 8) {
                moveToward(S.player, best.x, best.z, LEG.playerSpeed, dt, 0.45);
                S.player.yaw = Math.atan2(best.x - S.player.x, best.z - S.player.z);
                S.camX = S.player.x; S.camZ = S.player.z; S.player.moving = true;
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
