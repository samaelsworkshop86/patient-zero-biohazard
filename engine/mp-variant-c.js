// [JOHNNY FIVE] MP officer Variant C instanced-merged renderer — STAGING ONLY.
// Exact method from pz-geometry-reduction/template.html (geometry proof
// 2026-12-23): vertex-clustering simplification, cell 0.022 m, meshes over
// 60 triangles only, then same-parent/same-material merge, then
// instanced-merged rendering across all officers. C = 10,626 tris/officer,
// 74 instanced draw calls in the proof harness. Original builder output
// (assets/generated/mp-officer.js, hash 0acfe242...) is preserved untouched;
// variants are runtime derivatives. No fallback mesh: missing builder throws.
(function () {
  'use strict';
  var CELL_C = 0.022;

  function meshList(root) { var a = []; root.traverse(function (o) { if (o.isMesh) a.push(o); }); return a; }
  function triCount(g) { return g.index ? g.index.count / 3 : g.attributes.position.count / 3; }

  function simplifyGeometry(THREE, geo, cell) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    var pos = g.attributes.position, uv = g.attributes.uv;
    var sums = new Map(), key2idx = new Map(), verts = [], uvs = [], idx = [];
    function key(i) { return Math.round(pos.getX(i) / cell) + ',' + Math.round(pos.getY(i) / cell) + ',' + Math.round(pos.getZ(i) / cell); }
    for (var i = 0; i < pos.count; i++) {
      var k = key(i), sm = sums.get(k) || { sx: 0, sy: 0, sz: 0, n: 0 };
      sm.sx += pos.getX(i); sm.sy += pos.getY(i); sm.sz += pos.getZ(i); sm.n++; sums.set(k, sm);
    }
    function vid(i) {
      var k = key(i);
      if (key2idx.has(k)) return key2idx.get(k);
      var id = verts.length / 3; key2idx.set(k, id);
      verts.push(0, 0, 0); uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      return id;
    }
    for (var j = 0; j < pos.count; j += 3) {
      var a = vid(j), b = vid(j + 1), c = vid(j + 2);
      if (a !== b && b !== c && a !== c) idx.push(a, b, c);
    }
    key2idx.forEach(function (id, k) {
      var sm = sums.get(k);
      verts[id * 3] = sm.sx / sm.n; verts[id * 3 + 1] = sm.sy / sm.n; verts[id * 3 + 2] = sm.sz / sm.n;
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    out.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    out.setIndex(idx); out.computeVertexNormals();
    return out;
  }
  function simplifyOfficer(THREE, handle, cell) {
    var before = 0, after = 0, orphans = [];
    meshList(handle.root).forEach(function (m) {
      var t = triCount(m.geometry); before += t;
      if (t > 60) { var ng = simplifyGeometry(THREE, m.geometry, cell); orphans.push(m.geometry); m.geometry = ng; after += triCount(ng); }
      else after += t;
    });
    orphans.forEach(function (g) { g.dispose(); });
    return { before: Math.round(before), after: Math.round(after) };
  }

  function mergeGeometries(THREE, list) {
    var attrs = ['position', 'normal', 'uv'];
    var parts = list.map(function (m) {
      m.updateMatrix();
      var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrix);
      return g;
    });
    var total = 0; parts.forEach(function (g) { total += g.attributes.position.count; });
    var out = new THREE.BufferGeometry();
    attrs.forEach(function (name) {
      var itemSize = parts[0].attributes[name] ? parts[0].attributes[name].itemSize : 0;
      if (!itemSize) return;
      var arr = new Float32Array(total * itemSize), off = 0;
      parts.forEach(function (g) {
        var a = g.attributes[name];
        if (a) arr.set(a.array, off);
        off += g.attributes.position.count * itemSize;
      });
      out.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
    });
    parts.forEach(function (g) { g.dispose(); });
    return out;
  }
  function mergeOfficer(THREE, handle) {
    var parents = []; handle.root.traverse(function (o) { parents.push(o); });
    var orphanGeos = new Set();
    parents.forEach(function (parent) {
      var kids = parent.children.filter(function (c) {
        return c.isMesh && !Array.isArray(c.material) && !c.material.transparent &&
          c.material.type === 'MeshStandardMaterial';
      });
      if (kids.length < 2) return;
      var byMat = new Map();
      kids.forEach(function (m) {
        var key = m.material.uuid + '|' + m.castShadow + '|' + m.receiveShadow + '|' + m.visible;
        if (!byMat.has(key)) byMat.set(key, []); byMat.get(key).push(m);
      });
      byMat.forEach(function (group) {
        if (group.length < 2) return;
        var merged = new THREE.Mesh(mergeGeometries(THREE, group), group[0].material);
        merged.name = 'Merged_' + (group[0].name || 'part') + '_x' + group.length;
        merged.castShadow = group[0].castShadow;
        merged.receiveShadow = group[0].receiveShadow;
        merged.visible = group[0].visible;
        group.forEach(function (m) { orphanGeos.add(m.geometry); parent.remove(m); });
        parent.add(merged);
      });
    });
    orphanGeos.forEach(function (g) { g.dispose(); });
  }

  var TEX_KEYS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'bumpMap'];
  function disposeHandleResources(handle, keepGeos, keepMats) {
    var geos = new Set(), mats = new Set(), texs = new Set();
    meshList(handle.root).forEach(function (m) {
      if (!keepGeos || !keepGeos.has(m.geometry)) geos.add(m.geometry);
      (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (mat) {
        if (keepMats && keepMats.has(mat)) return;
        mats.add(mat);
        TEX_KEYS.forEach(function (k) { if (mat[k]) texs.add(mat[k]); });
      });
    });
    geos.forEach(function (g) { g.dispose(); });
    mats.forEach(function (m) { m.dispose(); });
    texs.forEach(function (t) { t.dispose(); });
  }

  // create(THREE, builder, count, maxAnisotropy)
  // Returns entity rigs (wrapper Group owns world transform; builder root is
  // internal visual rig) + one InstancedMesh per merged part type.
  function create(THREE, builder, count, maxAnisotropy) {
    if (typeof builder !== 'function') {
      throw new Error('PZMpVariantC: MP officer builder missing — no fallback mesh (staging fail-loud)');
    }
    if (!count || count < 1) throw new Error('PZMpVariantC: count must be >= 1');
    var handles = [], wrappers = [], simplifyStats = [];
    for (var i = 0; i < count; i++) {
      var h = builder(maxAnisotropy || 4);
      if (!h || !h.root || typeof h.advance !== 'function') {
        throw new Error('PZMpVariantC: builder returned invalid handle at index ' + i);
      }
      var w = new THREE.Group();
      w.name = 'MpOfficerCEntity' + i;
      w.add(h.root);
      h.root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      handles.push(h); wrappers.push(w);
    }
    handles.forEach(function (h) { simplifyStats.push(simplifyOfficer(THREE, h, CELL_C)); });
    handles.forEach(function (h) { mergeOfficer(THREE, h); });

    var firstMeshes = meshList(handles[0].root);
    var group = new THREE.Group();
    group.name = 'MpOfficersVariantCInstanced';
    var instancedMeshes = firstMeshes.map(function (m) {
      var im = new THREE.InstancedMesh(m.geometry, m.material, count);
      im.name = 'InstancedC_' + (m.name || 'part');
      im.castShadow = m.castShadow; im.receiveShadow = m.receiveShadow;
      im.frustumCulled = false;
      group.add(im); return im;
    });
    var allMeshes = handles.map(function (h) { return meshList(h.root); });
    allMeshes.forEach(function (list, idx) {
      if (list.length !== firstMeshes.length) {
        throw new Error('PZMpVariantC: merged mesh count mismatch officer ' + idx +
          ' (' + list.length + ' vs ' + firstMeshes.length + ') — instancing aborted, no fallback');
      }
    });
    var chains = allMeshes.map(function (list) {
      return list.map(function (m) {
        var chain = [], o = m;
        while (o) { chain.push(o); o = o.parent; }
        return chain;
      });
    });
    var zero = new THREE.Matrix4().makeScale(0, 0, 0);
    var disposed = false;

    function updateInstances() {
      wrappers.forEach(function (w) { w.updateMatrixWorld(true); });
      instancedMeshes.forEach(function (im, idx) {
        var anyVisible = false;
        for (var i2 = 0; i2 < count; i2++) {
          var visible = chains[i2][idx].every(function (o) { return o.visible; });
          if (visible) anyVisible = true;
          im.setMatrixAt(i2, visible ? allMeshes[i2][idx].matrixWorld : zero);
        }
        // Hidden part types (drawn pistol / muzzle flash in walk mode) are
        // not submitted at all when no officer shows them.
        im.visible = anyVisible;
        im.instanceMatrix.needsUpdate = true;
      });
    }
    updateInstances();

    // Officers 2..n only supply rig transforms; dispose duplicate resources.
    var keepGeos = new Set(), keepMats = new Set();
    firstMeshes.forEach(function (m) { keepGeos.add(m.geometry); keepMats.add(m.material); });
    for (var k = 1; k < count; k++) disposeHandleResources(handles[k], keepGeos, keepMats);

    var trisPerOfficer = 0;
    firstMeshes.forEach(function (m) { trisPerOfficer += triCount(m.geometry); });

    return {
      group: group,
      wrappers: wrappers,
      handles: handles,
      instancedMeshes: instancedMeshes,
      count: count,
      cell: CELL_C,
      trisPerOfficerMerged: Math.round(trisPerOfficer),
      simplifyStats: simplifyStats,
      updateInstances: updateInstances,
      setShadows: function (on) {
        instancedMeshes.forEach(function (im) { im.castShadow = !!on; });
      },
      setVisible: function (on) { group.visible = !!on; },
      dispose: function () {
        if (disposed) return; disposed = true;
        instancedMeshes.forEach(function (im) { if (im.dispose) im.dispose(); });
        try { handles[0].dispose(); } catch (e) { /* geometry already shared-disposed */ }
      }
    };
  }

  window.PZMpVariantC = { CELL_C: CELL_C, create: create };
})();
