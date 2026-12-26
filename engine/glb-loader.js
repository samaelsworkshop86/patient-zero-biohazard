/*
 * PZGLB - minimal exact GLB/glTF 2.0 loader for Three.js r158 (global THREE).
 *
 *   PZGLB.load(url)            -> Promise<{ scene, animations }>
 *   PZGLB.clone(template)      -> scene Object3D (template = load() result or scene)
 *   PZGLB.dispose(scene)       -> dispose geometries/materials/textures/skeletons
 *
 * Supported: GLB binary chunk (and plain .gltf JSON), external/data-URI buffers,
 * bufferViews/accessors incl. interleaved strides, normalized integers and
 * sparse accessors, node TRS/matrix, mesh primitives (all modes) with
 * POSITION/NORMAL/TANGENT/TEXCOORD_n/COLOR_0/JOINTS_0/WEIGHTS_0/index and
 * morph targets, PBR metallic-roughness materials, PNG/JPEG/WebP blob or URI
 * textures with samplers, alpha modes, doubleSide, emissive, KHR_materials_unlit,
 * KHR_texture_transform, KHR_materials_emissive_strength, skins with
 * inverseBindMatrices, animations (translation/rotation/scale/weights;
 * LINEAR/STEP/CUBICSPLINE), EXT_mesh_gpu_instancing
 * (TRANSLATION/ROTATION/SCALE/_COLOR_0), KHR_mesh_quantization attributes.
 *
 * Not supported (throws if listed in extensionsRequired): Draco, meshopt,
 * KTX2/BasisU, specular-glossiness and other material extensions, cameras,
 * lights, JOINTS_1/WEIGHTS_1 (>4 influences), skinned+instanced meshes.
 * Clone shares geometry/material/textures with the template; bones and
 * skeletons are cloned. Reuse the template's animation clips with a mixer
 * rooted at each clone (cloning a clip loses CUBICSPLINE interpolation).
 */
(function (global) {
  'use strict';

  var SUPPORTED_REQUIRED = {
    'KHR_materials_unlit': true,
    'KHR_texture_transform': true,
    'KHR_materials_emissive_strength': true,
    'EXT_mesh_gpu_instancing': true,
    'KHR_mesh_quantization': true,
    'EXT_texture_webp': true
  };

  var COMPONENT = {
    5120: Int8Array, 5121: Uint8Array, 5122: Int16Array,
    5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array
  };
  var TYPE_COUNT = {
    SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16
  };
  var objectUrls = new WeakMap(); // scene root -> [blob URLs to revoke]

  function three() {
    if (!global.THREE) throw new Error('PZGLB: global THREE (r158) is not loaded');
    return global.THREE;
  }
  function fail(msg) { throw new Error('PZGLB: ' + msg); }
  function warn(msg) { if (global.console) console.warn('PZGLB: ' + msg); }

  /* ---------------- container parsing ---------------- */

  function decodeDataUri(uri) {
    var comma = uri.indexOf(',');
    if (comma < 0) fail('malformed data URI');
    var meta = uri.slice(0, comma), data = uri.slice(comma + 1);
    if (/;base64$/i.test(meta) || /;base64;/i.test(meta)) {
      var bin = atob(data.replace(/\s/g, ''));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    return new TextEncoder().encode(decodeURIComponent(data));
  }

  function parseContainer(buffer) {
    var view = new DataView(buffer);
    if (buffer.byteLength >= 12 && view.getUint32(0, true) === 0x46546c67) { // 'glTF'
      var version = view.getUint32(4, true);
      if (version !== 2) fail('unsupported GLB version ' + version);
      var length = Math.min(view.getUint32(8, true), buffer.byteLength);
      var json = null, bin = null, offset = 12;
      while (offset + 8 <= length) {
        var chunkLength = view.getUint32(offset, true);
        var chunkType = view.getUint32(offset + 4, true);
        var start = offset + 8;
        if (start + chunkLength > buffer.byteLength) fail('truncated GLB chunk');
        if (chunkType === 0x4e4f534a) { // JSON
          json = JSON.parse(new TextDecoder().decode(
            new Uint8Array(buffer, start, chunkLength)));
        } else if (chunkType === 0x004e4942) { // BIN\0
          bin = new Uint8Array(buffer, start, chunkLength);
        } // unknown chunks are ignored per spec
        offset = start + chunkLength;
      }
      if (!json) fail('GLB has no JSON chunk');
      return { json: json, bin: bin };
    }
    // Plain .gltf JSON text.
    var text = new TextDecoder().decode(new Uint8Array(buffer));
    return { json: JSON.parse(text), bin: null };
  }

  /* ---------------- build context ---------------- */

  function Context(json, bin, baseUrl) {
    this.THREE = three();
    this.json = json;
    this.bin = bin;
    this.baseUrl = baseUrl;
    this.buffers = [];        // Promise<Uint8Array> per buffer index
    this.accessorCache = new Map();
    this.imageCache = new Map();
    this.textureCache = new Map();
    this.materialCache = new Map();
    this.urls = [];
    this.usedNames = new Set();
    this.normalizedGeometries = new WeakSet();
  }

  Context.prototype.resolveUri = function (uri) {
    if (/^data:/i.test(uri)) return uri;
    if (!this.baseUrl) fail('external resource "' + uri + '" but load() got no URL base');
    return new URL(uri, this.baseUrl).href;
  };

  Context.prototype.loadBuffer = function (index) {
    if (this.buffers[index]) return this.buffers[index];
    var def = (this.json.buffers || [])[index];
    if (!def) fail('missing buffer ' + index);
    var self = this;
    var promise;
    if (!def.uri) {
      if (index !== 0 || !this.bin) fail('buffer ' + index + ' has no uri and no GLB binary chunk');
      promise = Promise.resolve(this.bin);
    } else if (/^data:/i.test(def.uri)) {
      promise = Promise.resolve(decodeDataUri(def.uri));
    } else {
      promise = fetch(this.resolveUri(def.uri)).then(function (res) {
        if (!res.ok) fail('fetching buffer "' + def.uri + '" failed: HTTP ' + res.status);
        return res.arrayBuffer();
      }).then(function (ab) { return new Uint8Array(ab); });
    }
    this.buffers[index] = promise.then(function (bytes) {
      if (def.byteLength !== undefined && bytes.byteLength < def.byteLength) {
        fail('buffer ' + index + ' shorter than declared byteLength');
      }
      return bytes;
    });
    return this.buffers[index];
  };

  // Raw typed array for a bufferView slice, deinterleaved when strided.
  Context.prototype.readView = function (bufferBytes, viewDef, extraOffset,
                                         componentType, itemSize, count) {
    var ArrayType = COMPONENT[componentType];
    if (!ArrayType) fail('unsupported componentType ' + componentType);
    var elementBytes = ArrayType.BYTES_PER_ELEMENT * itemSize;
    var start = (viewDef.byteOffset || 0) + (extraOffset || 0);
    var stride = viewDef.byteStride;
    var total = count * itemSize;
    if (!stride || stride === elementBytes) {
      var byteOffset = bufferBytes.byteOffset + start;
      if (byteOffset % ArrayType.BYTES_PER_ELEMENT === 0 &&
          start + count * elementBytes <= bufferBytes.byteLength) {
        return new ArrayType(bufferBytes.buffer, byteOffset, total);
      }
      var copy = new Uint8Array(count * elementBytes);
      copy.set(bufferBytes.subarray(start, start + count * elementBytes));
      return new ArrayType(copy.buffer, 0, total);
    }
    var out = new ArrayType(total);
    var src = new Uint8Array(bufferBytes.buffer, bufferBytes.byteOffset);
    var dst = new Uint8Array(out.buffer);
    for (var i = 0; i < count; i++) {
      var s = start + i * stride;
      dst.set(src.subarray(s, s + elementBytes), i * elementBytes);
    }
    return out;
  };

  // -> { array, itemSize, count, normalized, componentType }
  Context.prototype.readAccessor = function (index) {
    if (this.accessorCache.has(index)) return this.accessorCache.get(index);
    var def = (this.json.accessors || [])[index];
    if (!def) fail('missing accessor ' + index);
    var itemSize = TYPE_COUNT[def.type];
    if (!itemSize) fail('unsupported accessor type ' + def.type);
    var self = this;
    var promise = (async function () {
      var array;
      if (def.bufferView === undefined) {
        array = new COMPONENT[def.componentType](def.count * itemSize);
      } else {
        var viewDef = self.json.bufferViews[def.bufferView];
        if (!viewDef) fail('missing bufferView ' + def.bufferView);
        var bytes = await self.loadBuffer(viewDef.buffer || 0);
        array = self.readView(bytes, viewDef, def.byteOffset || 0,
                              def.componentType, itemSize, def.count);
      }
      if (def.sparse) {
        array = array.slice(); // never mutate the shared binary chunk
        var sparse = def.sparse;
        var idxView = self.json.bufferViews[sparse.indices.bufferView];
        var valView = self.json.bufferViews[sparse.values.bufferView];
        var idxBytes = await self.loadBuffer(idxView.buffer || 0);
        var valBytes = await self.loadBuffer(valView.buffer || 0);
        var indices = self.readView(idxBytes, idxView, sparse.indices.byteOffset || 0,
                                    sparse.indices.componentType, 1, sparse.count);
        var values = self.readView(valBytes, valView, sparse.values.byteOffset || 0,
                                   def.componentType, itemSize, sparse.count);
        for (var i = 0; i < sparse.count; i++) {
          var at = indices[i] * itemSize;
          for (var k = 0; k < itemSize; k++) array[at + k] = values[i * itemSize + k];
        }
      }
      return {
        array: array, itemSize: itemSize, count: def.count,
        normalized: !!def.normalized, componentType: def.componentType
      };
    })();
    this.accessorCache.set(index, promise);
    return promise;
  };

  // Float32 view of an accessor, applying glTF normalized-integer decoding.
  Context.prototype.readFloatAccessor = async function (index) {
    var acc = await this.readAccessor(index);
    if (acc.array instanceof Float32Array) return acc;
    var src = acc.array, out = new Float32Array(src.length);
    var max = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[acc.componentType];
    for (var i = 0; i < src.length; i++) {
      out[i] = (acc.normalized && max)
        ? Math.max(src[i] / max, -1)
        : src[i];
    }
    return { array: out, itemSize: acc.itemSize, count: acc.count,
             normalized: false, componentType: 5126 };
  };

  Context.prototype.uniqueName = function (raw, fallback) {
    var THREE = this.THREE;
    var name = raw || fallback;
    if (THREE.PropertyBinding && THREE.PropertyBinding.sanitizeNodeName) {
      name = THREE.PropertyBinding.sanitizeNodeName(name);
    } else {
      name = String(name).replace(/[\[\].:]/g, '_');
    }
    if (!name) name = fallback;
    var unique = name, n = 2;
    while (this.usedNames.has(unique)) unique = name + '_' + (n++);
    this.usedNames.add(unique);
    return unique;
  };

  /* ---------------- images / textures / materials ---------------- */

  Context.prototype.loadImage = function (index) {
    if (this.imageCache.has(index)) return this.imageCache.get(index);
    var def = (this.json.images || [])[index];
    if (!def) fail('missing image ' + index);
    var self = this;
    var promise = (async function () {
      var src;
      if (def.bufferView !== undefined) {
        var viewDef = self.json.bufferViews[def.bufferView];
        var bytes = await self.loadBuffer(viewDef.buffer || 0);
        var start = viewDef.byteOffset || 0;
        var blob = new Blob(
          [bytes.subarray(start, start + viewDef.byteLength)],
          { type: def.mimeType || 'image/png' });
        src = URL.createObjectURL(blob);
        self.urls.push(src);
      } else if (def.uri) {
        src = self.resolveUri(def.uri);
      } else {
        fail('image ' + index + ' has neither bufferView nor uri');
      }
      var img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise(function (resolve, reject) {
        img.onload = resolve;
        img.onerror = function () { reject(new Error('PZGLB: failed to decode image ' + index)); };
        img.src = src;
      });
      return img;
    })();
    this.imageCache.set(index, promise);
    return promise;
  };

  Context.prototype.loadTexture = async function (info, colorSpace) {
    var THREE = this.THREE;
    var texDef = (this.json.textures || [])[info.index];
    if (!texDef) fail('missing texture ' + info.index);
    var transform = info.extensions && info.extensions.KHR_texture_transform;
    var texCoord = transform && transform.texCoord !== undefined
      ? transform.texCoord : (info.texCoord || 0);
    var key = [info.index, colorSpace, texCoord,
               transform ? JSON.stringify(transform) : ''].join('|');
    if (this.textureCache.has(key)) return this.textureCache.get(key);

    var source = texDef.source;
    var ext = texDef.extensions || {};
    if (ext.EXT_texture_webp && ext.EXT_texture_webp.source !== undefined) {
      source = ext.EXT_texture_webp.source;
    }
    if (source === undefined) {
      fail('texture ' + info.index + ' has no supported image source (KTX2/BasisU unsupported)');
    }
    var image = await this.loadImage(source);
    var texture = new THREE.Texture(image);
    texture.flipY = false; // glTF UV origin is top-left
    texture.colorSpace = colorSpace;
    texture.channel = texCoord;

    var sampler = texDef.sampler !== undefined
      ? (this.json.samplers || [])[texDef.sampler] : null;
    var wrap = { 33071: THREE.ClampToEdgeWrapping,
                 33648: THREE.MirroredRepeatWrapping,
                 10497: THREE.RepeatWrapping };
    var filter = { 9728: THREE.NearestFilter, 9729: THREE.LinearFilter,
                   9984: THREE.NearestMipmapNearestFilter,
                   9985: THREE.LinearMipmapNearestFilter,
                   9986: THREE.NearestMipmapLinearFilter,
                   9987: THREE.LinearMipmapLinearFilter };
    texture.wrapS = wrap[sampler && sampler.wrapS] || THREE.RepeatWrapping;
    texture.wrapT = wrap[sampler && sampler.wrapT] || THREE.RepeatWrapping;
    if (sampler && sampler.magFilter) texture.magFilter = filter[sampler.magFilter];
    if (sampler && sampler.minFilter) {
      texture.minFilter = filter[sampler.minFilter];
      texture.generateMipmaps = sampler.minFilter >= 9984;
    }
    if (transform) {
      if (transform.offset) texture.offset.fromArray(transform.offset);
      if (transform.scale) texture.repeat.fromArray(transform.scale);
      if (transform.rotation) texture.rotation = transform.rotation;
      texture.center.set(0, 0);
    }
    texture.needsUpdate = true;
    this.textureCache.set(key, texture);
    return texture;
  };

  // variant: { vertexColors, vertexAlpha, points, lines }
  Context.prototype.loadMaterial = async function (index, variant) {
    var THREE = this.THREE;
    var key = index + '|' + (variant.vertexColors ? 'c' : '') +
              (variant.vertexAlpha ? 'a' : '') +
              (variant.points ? 'p' : variant.lines ? 'l' : '');
    if (this.materialCache.has(key)) return this.materialCache.get(key);

    var def = index >= 0 ? (this.json.materials || [])[index] : null;
    if (index >= 0 && !def) fail('missing material ' + index);
    def = def || {};
    var ext = def.extensions || {};
    var unlit = !!ext.KHR_materials_unlit;
    var pbr = def.pbrMetallicRoughness || {};

    var params = {};
    var baseColor = pbr.baseColorFactor || [1, 1, 1, 1];
    params.color = new THREE.Color().setRGB(
      baseColor[0], baseColor[1], baseColor[2], THREE.LinearSRGBColorSpace);
    params.opacity = baseColor[3];
    if (pbr.baseColorTexture) {
      params.map = await this.loadTexture(pbr.baseColorTexture, THREE.SRGBColorSpace);
    }
    params.side = def.doubleSide ? THREE.DoubleSide : THREE.FrontSide;
    params.vertexColors = !!variant.vertexColors;

    var alphaMode = def.alphaMode || 'OPAQUE';
    if (alphaMode === 'BLEND') {
      params.transparent = true;
      params.depthWrite = false;
    } else if (alphaMode === 'MASK') {
      params.alphaTest = def.alphaCutoff !== undefined ? def.alphaCutoff : 0.5;
    }
    if (variant.vertexAlpha && alphaMode !== 'MASK') params.transparent = true;

    var material;
    if (variant.points || variant.lines) {
      material = variant.points
        ? new THREE.PointsMaterial(params)
        : new THREE.LineBasicMaterial(params);
    } else if (unlit) {
      material = new THREE.MeshBasicMaterial(params);
    } else {
      params.metalness = pbr.metallicFactor !== undefined ? pbr.metallicFactor : 1;
      params.roughness = pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 1;
      if (pbr.metallicRoughnessTexture) {
        // glTF packs roughness in G, metalness in B - exactly three's channels.
        var mr = await this.loadTexture(pbr.metallicRoughnessTexture, THREE.NoColorSpace);
        params.roughnessMap = mr;
        params.metalnessMap = mr;
      }
      if (def.normalTexture) {
        params.normalMap = await this.loadTexture(def.normalTexture, THREE.NoColorSpace);
        var ns = def.normalTexture.scale !== undefined ? def.normalTexture.scale : 1;
        params.normalScale = new THREE.Vector2(ns, ns);
      }
      if (def.occlusionTexture) {
        params.aoMap = await this.loadTexture(def.occlusionTexture, THREE.NoColorSpace);
        params.aoMapIntensity = def.occlusionTexture.strength !== undefined
          ? def.occlusionTexture.strength : 1;
      }
      var emissive = def.emissiveFactor || [0, 0, 0];
      params.emissive = new THREE.Color().setRGB(
        emissive[0], emissive[1], emissive[2], THREE.LinearSRGBColorSpace);
      if (def.emissiveTexture) {
        params.emissiveMap = await this.loadTexture(def.emissiveTexture, THREE.SRGBColorSpace);
      }
      var strength = ext.KHR_materials_emissive_strength;
      params.emissiveIntensity = strength && strength.emissiveStrength !== undefined
        ? strength.emissiveStrength : 1;
      material = new THREE.MeshStandardMaterial(params);
    }
    material.name = def.name || '';
    material.userData.gltfMaterialIndex = index;
    this.materialCache.set(key, material);
    return material;
  };

  /* ---------------- geometry ---------------- */

  var ATTRIBUTE_NAMES = {
    POSITION: 'position', NORMAL: 'normal', TANGENT: 'tangent',
    COLOR_0: 'color', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight'
  };

  Context.prototype.buildGeometry = async function (primitive) {
    var THREE = this.THREE;
    var geometry = new THREE.BufferGeometry();
    var vertexCount = 0;
    var attrs = primitive.attributes || {};
    for (var semantic in attrs) {
      var name = ATTRIBUTE_NAMES[semantic];
      var texcoord = /^TEXCOORD_(\d+)$/.exec(semantic);
      if (texcoord) name = texcoord[1] === '0' ? 'uv' : 'uv' + texcoord[1];
      if (!name) {
        if (/^(JOINTS|WEIGHTS)_/.test(semantic)) {
          warn(semantic + ' ignored: three supports 4 skin influences');
        }
        continue;
      }
      var acc = (semantic === 'JOINTS_0')
        ? await this.readAccessor(attrs[semantic])
        : await this.readFloatAccessor(attrs[semantic]);
      geometry.setAttribute(name,
        new THREE.BufferAttribute(acc.array, acc.itemSize));
      if (semantic === 'POSITION') vertexCount = acc.count;
    }
    if (!geometry.getAttribute('position')) fail('primitive has no POSITION');

    if (primitive.targets && primitive.targets.length) {
      geometry.morphTargetsRelative = true; // glTF targets are displacements
      var morphNames = { POSITION: 'position', NORMAL: 'normal', TANGENT: 'tangent' };
      for (var t = 0; t < primitive.targets.length; t++) {
        for (var mSemantic in primitive.targets[t]) {
          var mName = morphNames[mSemantic];
          if (!mName) continue;
          var mAcc = await this.readFloatAccessor(primitive.targets[t][mSemantic]);
          if (!geometry.morphAttributes[mName]) geometry.morphAttributes[mName] = [];
          geometry.morphAttributes[mName][t] =
            new THREE.BufferAttribute(mAcc.array, mAcc.itemSize);
        }
      }
    }

    var mode = primitive.mode !== undefined ? primitive.mode : 4;
    var indexArray = null;
    if (primitive.indices !== undefined) {
      var idx = await this.readAccessor(primitive.indices);
      indexArray = idx.array;
    }
    var count = indexArray ? indexArray.length : vertexCount;
    var at = function (i) { return indexArray ? indexArray[i] : i; };
    var expanded = null;
    var i;
    if (mode === 5 || mode === 6) { // TRIANGLE_STRIP / TRIANGLE_FAN -> triangles
      expanded = [];
      for (i = 0; i + 2 < count; i++) {
        if (mode === 6) expanded.push(at(0), at(i + 1), at(i + 2));
        else if (i % 2 === 0) expanded.push(at(i), at(i + 1), at(i + 2));
        else expanded.push(at(i + 1), at(i), at(i + 2));
      }
    } else if (mode === 2 || mode === 3) { // LINE_LOOP / LINE_STRIP -> lines
      expanded = [];
      for (i = 0; i + 1 < count; i++) expanded.push(at(i), at(i + 1));
      if (mode === 2 && count > 1) expanded.push(at(count - 1), at(0));
    }
    if (expanded) {
      geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(expanded), 1));
    } else if (indexArray) {
      geometry.setIndex(new THREE.BufferAttribute(indexArray, 1));
    }
    if (mode >= 4 && !geometry.getAttribute('normal')) {
      geometry.computeVertexNormals(); // glTF: renderer computes missing normals
    }
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();
    return { geometry: geometry, mode: mode, vertexCount: vertexCount };
  };

  // A textured material needs its UV channel present or three's shader breaks.
  Context.prototype.ensureUvs = function (geometry, material, vertexCount) {
    var THREE = this.THREE;
    var slots = ['map', 'roughnessMap', 'metalnessMap', 'normalMap', 'aoMap', 'emissiveMap'];
    for (var i = 0; i < slots.length; i++) {
      var tex = material[slots[i]];
      if (!tex) continue;
      var name = tex.channel === 0 ? 'uv' : 'uv' + tex.channel;
      if (!geometry.getAttribute(name)) {
        geometry.setAttribute(name, new THREE.BufferAttribute(
          new Float32Array(vertexCount * 2), 2));
      }
    }
  };

  /* ---------------- skins / instancing ---------------- */

  Context.prototype.buildSkeleton = async function (skinIndex, nodeObjects) {
    var THREE = this.THREE;
    var def = (this.json.skins || [])[skinIndex];
    if (!def) fail('missing skin ' + skinIndex);
    var bones = def.joints.map(function (j) {
      if (!nodeObjects[j]) fail('skin joint node ' + j + ' missing');
      return nodeObjects[j];
    });
    var inverses = null;
    if (def.inverseBindMatrices !== undefined) {
      var acc = await this.readFloatAccessor(def.inverseBindMatrices);
      inverses = bones.map(function (_, i) {
        return new THREE.Matrix4().fromArray(acc.array, i * 16);
      });
    }
    return new THREE.Skeleton(bones, inverses || undefined);
  };

  Context.prototype.readInstancing = async function (extDef) {
    var attrs = extDef.attributes || {};
    var read = async (semantic) => attrs[semantic] !== undefined
      ? await this.readFloatAccessor(attrs[semantic]) : null;
    var translation = await read('TRANSLATION');
    var rotation = await read('ROTATION');
    var scale = await read('SCALE');
    var color = await read('_COLOR_0');
    if (!color) color = await read('COLOR_0');
    var count = (translation || rotation || scale || color || {}).count;
    if (!count) fail('EXT_mesh_gpu_instancing with no attributes');
    return { translation: translation, rotation: rotation,
             scale: scale, color: color, count: count };
  };

  /* ---------------- animation ---------------- */

  // CUBICSPLINE: sampleValues hold [inTangent, value, outTangent] per key.
  function makeCubicInterpolant(THREE, times, triplets, stride, isQuaternion) {
    class CubicInterpolant extends THREE.Interpolant {
      constructor() {
        super(times, triplets, stride * 3, new Float32Array(stride));
        this.stride = stride;
      }
      evaluate(t) {
      var result = this.resultBuffer, values = this.sampleValues;
      var stride = this.stride, last = times.length - 1;
      var key = 0;
      if (t <= times[0]) key = 0;
      else if (t >= times[last]) key = last;
      else {
        var lo = 0, hi = last;
        while (hi - lo > 1) {
          var mid = (lo + hi) >> 1;
          if (times[mid] <= t) lo = mid; else hi = mid;
        }
        var dt = times[hi] - times[lo];
        var s = dt > 0 ? (t - times[lo]) / dt : 0;
        var s2 = s * s, s3 = s2 * s;
        var h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s;
        var h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
        var a = lo * stride * 3, b = hi * stride * 3;
        for (var k = 0; k < stride; k++) {
          result[k] =
            h00 * values[a + stride + k] +       // value of key lo
            h10 * dt * values[a + stride * 2 + k] + // out-tangent of key lo
            h01 * values[b + stride + k] +       // value of key hi
            h11 * dt * values[b + k];            // in-tangent of key hi
        }
        if (isQuaternion) {
          var len = Math.hypot(result[0], result[1], result[2], result[3]) || 1;
          for (var q = 0; q < 4; q++) result[q] /= len;
        }
        return result;
      }
        var base = key * stride * 3 + stride;
        for (var j = 0; j < stride; j++) result[j] = values[base + j];
        return result;
      }
    }
    return function () { return new CubicInterpolant(); };
  }

  Context.prototype.buildAnimations = async function (nodeObjects, meshObjects) {
    var THREE = this.THREE;
    var clips = [];
    var defs = this.json.animations || [];
    for (var a = 0; a < defs.length; a++) {
      var def = defs[a];
      var tracks = [];
      var channels = def.channels || [];
      for (var c = 0; c < channels.length; c++) {
        var channel = channels[c];
        var sampler = (def.samplers || [])[channel.sampler];
        if (!sampler || !channel.target || channel.target.node === undefined) continue;
        var node = nodeObjects[channel.target.node];
        if (!node) continue;
        var path = channel.target.path;
        var input = await this.readFloatAccessor(sampler.input);
        var output = await this.readFloatAccessor(sampler.output);
        var interpolation = sampler.interpolation || 'LINEAR';
        var times = input.array;
        var stride = path === 'rotation' ? 4
          : path === 'weights' ? output.itemSize
          : 3;
        // weights output is SCALAR-packed: itemSize 1, stride = morph count.
        if (path === 'weights') {
          var keys = interpolation === 'CUBICSPLINE' ? times.length * 3 : times.length;
          stride = output.array.length / keys;
        }
        var values = output.array, cubicFactory = null;
        if (interpolation === 'CUBICSPLINE') {
          values = new Float32Array(times.length * stride);
          for (var i = 0; i < times.length; i++) {
            for (var k = 0; k < stride; k++) {
              values[i * stride + k] = output.array[(i * 3 + 1) * stride + k];
            }
          }
          cubicFactory = makeCubicInterpolant(
            THREE, times, output.array, stride, path === 'rotation');
        }
        var threeInterpolation = interpolation === 'STEP'
          ? THREE.InterpolateDiscrete : THREE.InterpolateLinear;

        var targets = [];
        if (path === 'translation') targets.push([node.name + '.position', THREE.VectorKeyframeTrack]);
        else if (path === 'rotation') targets.push([node.name + '.quaternion', THREE.QuaternionKeyframeTrack]);
        else if (path === 'scale') targets.push([node.name + '.scale', THREE.VectorKeyframeTrack]);
        else if (path === 'weights') {
          var meshes = meshObjects[channel.target.node] || [];
          for (var m = 0; m < meshes.length; m++) {
            targets.push([meshes[m].name + '.morphTargetInfluences', THREE.NumberKeyframeTrack]);
          }
        } else {
          warn('animation path "' + path + '" ignored');
          continue;
        }
        for (var t = 0; t < targets.length; t++) {
          var track = new targets[t][1](targets[t][0], times, values, threeInterpolation);
          if (cubicFactory) track.createInterpolant = cubicFactory;
          tracks.push(track);
        }
      }
      var clip = new THREE.AnimationClip(def.name || ('animation_' + a), -1, tracks);
      clips.push(clip);
    }
    return clips;
  };

  /* ---------------- scene assembly ---------------- */

  Context.prototype.build = async function () {
    var THREE = this.THREE;
    var json = this.json;
    if (!json.asset || String(json.asset.version).indexOf('2') !== 0) {
      fail('not a glTF 2.0 asset');
    }
    (json.extensionsRequired || []).forEach(function (name) {
      if (!SUPPORTED_REQUIRED[name]) {
        fail('required extension "' + name + '" is not supported by PZGLB');
      }
    });
    if (json.cameras && json.cameras.length) warn('cameras ignored');
    if (json.extensions && json.extensions.KHR_lights_punctual) warn('lights ignored');

    var nodeDefs = json.nodes || [];
    var jointSet = new Set();
    (json.skins || []).forEach(function (skin) {
      (skin.joints || []).forEach(function (j) { jointSet.add(j); });
    });

    // Create every node first so children/joints can reference them.
    var nodeObjects = nodeDefs.map((def, i) => {
      var obj = jointSet.has(i) ? new THREE.Bone() : new THREE.Group();
      obj.name = this.uniqueName(def.name, 'node_' + i);
      obj.userData.gltfNodeIndex = i;
      if (def.name) obj.userData.gltfName = def.name;
      if (def.matrix) {
        new THREE.Matrix4().fromArray(def.matrix)
          .decompose(obj.position, obj.quaternion, obj.scale);
      } else {
        if (def.translation) obj.position.fromArray(def.translation);
        if (def.rotation) obj.quaternion.fromArray(def.rotation);
        if (def.scale) obj.scale.fromArray(def.scale);
      }
      return obj;
    });
    nodeDefs.forEach(function (def, i) {
      (def.children || []).forEach(function (child) {
        if (nodeObjects[child] && nodeObjects[child] !== nodeObjects[i]) {
          nodeObjects[i].add(nodeObjects[child]);
        }
      });
    });

    // Meshes (one Object3D per primitive, child of its node).
    var meshObjects = {}; // node index -> [primitive objects]
    for (var n = 0; n < nodeDefs.length; n++) {
      var nodeDef = nodeDefs[n];
      if (nodeDef.mesh === undefined) continue;
      var meshDef = (json.meshes || [])[nodeDef.mesh];
      if (!meshDef) fail('missing mesh ' + nodeDef.mesh);
      var instancing = nodeDef.extensions &&
        nodeDef.extensions.EXT_mesh_gpu_instancing
        ? await this.readInstancing(nodeDef.extensions.EXT_mesh_gpu_instancing)
        : null;
      var skeleton = nodeDef.skin !== undefined
        ? await this.buildSkeleton(nodeDef.skin, nodeObjects) : null;
      if (instancing && skeleton) {
        fail('skinned + GPU-instanced mesh (node ' + n + ') is not supported');
      }
      meshObjects[n] = [];
      var primitives = meshDef.primitives || [];
      for (var p = 0; p < primitives.length; p++) {
        var primitive = primitives[p];
        var built = await this.buildGeometry(primitive);
        var geometry = built.geometry;
        var colorAttr = geometry.getAttribute('color');
        var material = await this.loadMaterial(
          primitive.material !== undefined ? primitive.material : -1, {
            vertexColors: !!colorAttr,
            vertexAlpha: !!colorAttr && colorAttr.itemSize === 4,
            points: built.mode === 0,
            lines: built.mode >= 1 && built.mode <= 3
          });
        this.ensureUvs(geometry, material, built.vertexCount);

        var weights = nodeDef.weights || meshDef.weights;
        var makeObject = () => {
          var obj;
          if (skeleton) obj = new THREE.SkinnedMesh(geometry, material);
          else if (built.mode === 0) obj = new THREE.Points(geometry, material);
          else if (built.mode >= 1 && built.mode <= 3) obj = new THREE.LineSegments(geometry, material);
          else obj = new THREE.Mesh(geometry, material);
          obj.name = this.uniqueName(
            (meshDef.name || nodeObjects[n].name) + '_mesh' + p,
            'mesh_' + n + '_' + p);
          obj.userData.gltfMeshIndex = nodeDef.mesh;
          obj.userData.gltfPrimitiveIndex = p;
          if (weights && obj.morphTargetInfluences) {
            for (var w = 0; w < Math.min(weights.length, obj.morphTargetInfluences.length); w++) {
              obj.morphTargetInfluences[w] = weights[w];
            }
          }
          return obj;
        };

        if (instancing && built.mode >= 4) {
          var instanced = new THREE.InstancedMesh(geometry, material, instancing.count);
          instanced.name = this.uniqueName(
            (meshDef.name || nodeObjects[n].name) + '_mesh' + p, 'mesh_' + n + '_' + p);
          instanced.userData.gltfMeshIndex = nodeDef.mesh;
          instanced.userData.gltfPrimitiveIndex = p;
          var matrix = new THREE.Matrix4(), pos = new THREE.Vector3(),
              quat = new THREE.Quaternion(), scl = new THREE.Vector3(),
              col = new THREE.Color();
          for (var inst = 0; inst < instancing.count; inst++) {
            pos.set(0, 0, 0); quat.identity(); scl.set(1, 1, 1);
            if (instancing.translation) pos.fromArray(instancing.translation.array, inst * 3);
            if (instancing.rotation) quat.fromArray(instancing.rotation.array, inst * 4);
            if (instancing.scale) scl.fromArray(instancing.scale.array, inst * 3);
            matrix.compose(pos, quat, scl);
            instanced.setMatrixAt(inst, matrix);
            if (instancing.color) {
              var cs = instancing.color.itemSize;
              col.setRGB(instancing.color.array[inst * cs],
                         instancing.color.array[inst * cs + 1],
                         instancing.color.array[inst * cs + 2],
                         THREE.LinearSRGBColorSpace);
              instanced.setColorAt(inst, col); // alpha of _COLOR_0 VEC4 is dropped
            }
          }
          instanced.instanceMatrix.needsUpdate = true;
          if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
          if (instanced.computeBoundingSphere) instanced.computeBoundingSphere();
          if (instanced.computeBoundingBox) instanced.computeBoundingBox();
          if (weights && instanced.morphTargetInfluences) {
            for (var iw = 0; iw < Math.min(weights.length, instanced.morphTargetInfluences.length); iw++) {
              instanced.morphTargetInfluences[iw] = weights[iw];
            }
          }
          nodeObjects[n].add(instanced);
          meshObjects[n].push(instanced);
        } else if (instancing) {
          // Points/lines cannot use InstancedMesh: one clone per instance.
          for (var ci = 0; ci < instancing.count; ci++) {
            var copy = makeObject();
            if (instancing.translation) copy.position.fromArray(instancing.translation.array, ci * 3);
            if (instancing.rotation) copy.quaternion.fromArray(instancing.rotation.array, ci * 4);
            if (instancing.scale) copy.scale.fromArray(instancing.scale.array, ci * 3);
            if (instancing.color) {
              copy.material = material.clone();
              var ccs = instancing.color.itemSize;
              copy.material.color.multiply(new THREE.Color().setRGB(
                instancing.color.array[ci * ccs],
                instancing.color.array[ci * ccs + 1],
                instancing.color.array[ci * ccs + 2],
                THREE.LinearSRGBColorSpace));
            }
            nodeObjects[n].add(copy);
            meshObjects[n].push(copy);
          }
        } else {
          var object = makeObject();
          if (skeleton) {
            if (!geometry.getAttribute('skinIndex') || !geometry.getAttribute('skinWeight')) {
              fail('skinned primitive (node ' + n + ') lacks JOINTS_0/WEIGHTS_0');
            }
            // Identity bind matrix: glTF skinning is boneWorld * inverseBind *
            // position, with the mesh node's own transform ignored. three's
            // attached bind mode cancels the mesh world matrix each frame.
            object.bind(skeleton, new THREE.Matrix4());
            object.frustumCulled = false; // animated bounds exceed rest bounds
            if (!this.normalizedGeometries.has(geometry)) {
              object.normalizeSkinWeights();
              this.normalizedGeometries.add(geometry);
            }
          }
          if (geometry.morphAttributes.position) object.frustumCulled = false;
          nodeObjects[n].add(object);
          meshObjects[n].push(object);
        }
      }
    }

    var sceneDef = (json.scenes || [])[json.scene || 0] || { nodes: [] };
    var scene = new THREE.Group();
    scene.name = sceneDef.name || 'Scene';
    (sceneDef.nodes || []).forEach(function (i) {
      if (nodeObjects[i]) scene.add(nodeObjects[i]);
    });
    // Joints outside the scene graph would never update their matrixWorld.
    var reachable = new Set();
    scene.traverse(function (o) { reachable.add(o); });
    jointSet.forEach(function (j) {
      var root = nodeObjects[j];
      if (!root || reachable.has(root)) return;
      while (root.parent) root = root.parent;
      if (!reachable.has(root)) {
        warn('skin joint root outside scene graph; attached to scene root');
        scene.add(root);
        root.traverse(function (o) { reachable.add(o); });
      }
    });
    scene.updateMatrixWorld(true);

    var animations = await this.buildAnimations(nodeObjects, meshObjects);
    if (this.urls.length) objectUrls.set(scene, this.urls);
    return { scene: scene, animations: animations };
  };

  /* ---------------- public API ---------------- */

  async function load(input) {
    three();
    var buffer, baseUrl = null;
    if (typeof input === 'string') {
      baseUrl = global.location
        ? new URL(input, global.location.href).href : input;
      var res = await fetch(input);
      if (!res.ok) fail('fetching "' + input + '" failed: HTTP ' + res.status);
      buffer = await res.arrayBuffer();
    } else if (input instanceof ArrayBuffer) {
      buffer = input;
    } else if (ArrayBuffer.isView(input)) {
      buffer = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
    } else if (typeof Blob !== 'undefined' && input instanceof Blob) {
      buffer = await input.arrayBuffer();
    } else {
      fail('load() expects a URL string (or ArrayBuffer/Uint8Array/Blob)');
    }
    var parsed = parseContainer(buffer);
    return new Context(parsed.json, parsed.bin, baseUrl).build();
  }

  function clone(template) {
    three();
    var source = template && template.scene && template.scene.isObject3D
      ? template.scene : template;
    if (!source || !source.isObject3D) {
      fail('clone() expects a load() result or a scene Object3D');
    }
    var cloned = source.clone(true); // shares geometry/material/textures
    var originals = [], copies = [];
    source.traverse(function (o) { originals.push(o); });
    cloned.traverse(function (o) { copies.push(o); });
    var map = new Map();
    for (var i = 0; i < originals.length; i++) map.set(originals[i], copies[i]);

    var THREE = global.THREE;
    for (var j = 0; j < originals.length; j++) {
      var orig = originals[j], copy = copies[j];
      if (orig.isSkinnedMesh && orig.skeleton) {
        var bones = orig.skeleton.bones.map(function (b) { return map.get(b); });
        if (bones.every(Boolean)) {
          var skeleton = new THREE.Skeleton(
            bones,
            orig.skeleton.boneInverses.map(function (m) { return m.clone(); }));
          copy.bind(skeleton, orig.bindMatrix.clone());
          copy.bindMode = orig.bindMode;
        } else {
          warn('clone: skeleton bones outside cloned root; skeleton stays shared');
        }
      }
      if (orig.isInstancedMesh) {
        copy.count = orig.count;
        copy.instanceMatrix.array.set(orig.instanceMatrix.array);
        copy.instanceMatrix.needsUpdate = true;
        if (orig.instanceColor) {
          copy.instanceColor = new THREE.InstancedBufferAttribute(
            new Float32Array(orig.instanceColor.array), 3);
          copy.instanceColor.needsUpdate = true;
        }
        if (orig.boundingSphere) copy.boundingSphere = orig.boundingSphere.clone();
        if (orig.boundingBox) copy.boundingBox = orig.boundingBox.clone();
      }
      if (orig.morphTargetInfluences && copy.morphTargetInfluences) {
        for (var w = 0; w < orig.morphTargetInfluences.length; w++) {
          copy.morphTargetInfluences[w] = orig.morphTargetInfluences[w];
        }
      }
    }
    return cloned;
  }

  // Disposes resources reachable from root. Geometry/material/textures are
  // shared with clones of the same template: call only when every clone and
  // the template itself are done.
  function dispose(rootInput) {
    var root = rootInput && rootInput.scene && rootInput.scene.isObject3D
      ? rootInput.scene : rootInput;
    if (!root || !root.isObject3D) fail('dispose() expects a load() result or scene');
    var geometries = new Set(), materials = new Set(),
        textures = new Set(), skeletons = new Set();
    root.traverse(function (obj) {
      if (obj.geometry) geometries.add(obj.geometry);
      var mats = Array.isArray(obj.material) ? obj.material
        : obj.material ? [obj.material] : [];
      mats.forEach(function (mat) {
        materials.add(mat);
        Object.keys(mat).forEach(function (key) {
          if (mat[key] && mat[key].isTexture) textures.add(mat[key]);
        });
      });
      if (obj.isSkinnedMesh && obj.skeleton) skeletons.add(obj.skeleton);
    });
    geometries.forEach(function (g) { g.dispose(); });
    textures.forEach(function (t) { t.dispose(); });
    materials.forEach(function (m) { m.dispose(); });
    skeletons.forEach(function (s) { if (s.dispose) s.dispose(); });
    var urls = objectUrls.get(root);
    if (urls) {
      urls.forEach(function (u) { URL.revokeObjectURL(u); });
      objectUrls.delete(root);
    }
  }

  global.PZGLB = { load: load, clone: clone, dispose: dispose };
})(typeof window !== 'undefined' ? window : globalThis);
