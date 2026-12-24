(() => {
  var __create = Object.create;
  var __getProtoOf = Object.getPrototypeOf;
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toESMCache_node;
  var __toESMCache_esm;
  var __toESM = (mod, isNodeMode, target) => {
    var canCache = mod != null && typeof mod === "object";
    if (canCache) {
      var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
      var cached = cache.get(mod);
      if (cached)
        return cached;
    }
    target = mod != null ? __create(__getProtoOf(mod)) : {};
    const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
    if (mod && typeof mod === "object" || typeof mod === "function") {
      for (let key of __getOwnPropNames(mod))
        if (!__hasOwnProp.call(to, key))
          __defProp(to, key, {
            get: __accessProp.bind(mod, key),
            enumerable: true
          });
    }
    if (canCache)
      cache.set(mod, to);
    return to;
  };
  var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);

  // three-shim:three
  var require_three = __commonJS(function(exports, module) {
    module.exports = window.THREE;
  });

  // assets-src/src/scene/createMilitaryPoliceOfficer.ts
  var THREE3 = __toESM(require_three());

  // assets-src/src/scene/materials.ts
  var THREE = __toESM(require_three());
  function createOfficerMaterials(textures) {
    const navyShirt = new THREE.MeshStandardMaterial({
      map: textures.navyFabricMap,
      bumpMap: textures.navyFabricBump,
      bumpScale: 0.004,
      roughness: 0.86,
      metalness: 0
    });
    const navyTrousers = new THREE.MeshStandardMaterial({
      map: textures.navyTrouserMap,
      bumpMap: textures.navyFabricBump,
      bumpScale: 0.0045,
      roughness: 0.88,
      metalness: 0
    });
    const navySeamDark = new THREE.MeshStandardMaterial({
      color: 396572,
      roughness: 0.9,
      metalness: 0
    });
    const vestBody = new THREE.MeshStandardMaterial({
      map: textures.vestNylonMap,
      bumpMap: textures.vestNylonBump,
      bumpScale: 0.008,
      roughness: 0.78,
      metalness: 0.03
    });
    const vestWebbing = new THREE.MeshStandardMaterial({
      color: 789776,
      bumpMap: textures.vestNylonBump,
      bumpScale: 0.006,
      roughness: 0.68,
      metalness: 0.05
    });
    const vestPouch = new THREE.MeshStandardMaterial({
      color: 1052948,
      bumpMap: textures.vestNylonBump,
      bumpScale: 0.007,
      roughness: 0.74,
      metalness: 0.04
    });
    const vestFrontMpPatch = new THREE.MeshStandardMaterial({
      map: textures.vestFrontMpPatch,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const vestBackMpPatch = new THREE.MeshStandardMaterial({
      map: textures.vestBackMpPatch,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const capCrown = new THREE.MeshStandardMaterial({
      map: textures.capFabricMap,
      bumpMap: textures.navyFabricBump,
      bumpScale: 0.003,
      roughness: 0.8,
      metalness: 0.03
    });
    const capBrimUnder = new THREE.MeshStandardMaterial({
      color: 329225,
      roughness: 0.94,
      metalness: 0
    });
    const capMpPatch = new THREE.MeshStandardMaterial({
      map: textures.capMpPatch,
      roughness: 0.72,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const sleevePatch = new THREE.MeshStandardMaterial({
      map: textures.sleeveMpPatch,
      transparent: true,
      alphaTest: 0.25,
      roughness: 0.76,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const skin = new THREE.MeshStandardMaterial({
      map: textures.skinMap,
      roughness: 0.64,
      metalness: 0
    });
    const lip = new THREE.MeshStandardMaterial({
      color: 11630949,
      roughness: 0.56,
      metalness: 0
    });
    const hair = new THREE.MeshStandardMaterial({
      color: 2234901,
      roughness: 0.92,
      metalness: 0
    });
    const eyeBrow = new THREE.MeshStandardMaterial({
      color: 2300436,
      roughness: 0.88,
      metalness: 0
    });
    const eye = new THREE.MeshStandardMaterial({
      map: textures.eyeIrisMap,
      roughness: 0.16,
      metalness: 0
    });
    const eyelid = new THREE.MeshStandardMaterial({
      color: 10251604,
      roughness: 0.66,
      metalness: 0
    });
    const beltLeather = new THREE.MeshStandardMaterial({
      color: 1184534,
      bumpMap: textures.leatherBump,
      bumpScale: 0.005,
      roughness: 0.42,
      metalness: 0.08
    });
    const buckleSilver = new THREE.MeshStandardMaterial({
      color: 13686494,
      roughness: 0.24,
      metalness: 0.92
    });
    const polymerBlack = new THREE.MeshStandardMaterial({
      color: 1908774,
      roughness: 0.46,
      metalness: 0.12
    });
    const radioScreen = new THREE.MeshStandardMaterial({
      color: 2241322,
      roughness: 0.22,
      metalness: 0.35
    });
    const bootLeather = new THREE.MeshStandardMaterial({
      color: 1118741,
      bumpMap: textures.leatherBump,
      bumpScale: 0.004,
      roughness: 0.36,
      metalness: 0.08
    });
    const bootLace = new THREE.MeshStandardMaterial({
      color: 658189,
      roughness: 0.9,
      metalness: 0
    });
    const bootSole = new THREE.MeshStandardMaterial({
      color: 1316120,
      bumpMap: textures.rubberSoleBump,
      bumpScale: 0.009,
      roughness: 0.86,
      metalness: 0
    });
    const watchStrap = new THREE.MeshStandardMaterial({
      color: 1184792,
      roughness: 0.52,
      metalness: 0.15
    });
    const brassButton = new THREE.MeshStandardMaterial({
      color: 12755282,
      roughness: 0.3,
      metalness: 0.88
    });
    const all = [
      navyShirt,
      navyTrousers,
      navySeamDark,
      vestBody,
      vestWebbing,
      vestPouch,
      vestFrontMpPatch,
      vestBackMpPatch,
      capCrown,
      capBrimUnder,
      capMpPatch,
      sleevePatch,
      skin,
      lip,
      hair,
      eyeBrow,
      eye,
      eyelid,
      beltLeather,
      buckleSilver,
      polymerBlack,
      radioScreen,
      bootLeather,
      bootLace,
      bootSole,
      watchStrap,
      brassButton
    ];
    return {
      navyShirt,
      navyTrousers,
      navySeamDark,
      vestBody,
      vestWebbing,
      vestPouch,
      vestFrontMpPatch,
      vestBackMpPatch,
      capCrown,
      capBrimUnder,
      capMpPatch,
      sleevePatch,
      skin,
      lip,
      hair,
      eyeBrow,
      eye,
      eyelid,
      beltLeather,
      buckleSilver,
      polymerBlack,
      radioScreen,
      bootLeather,
      bootLace,
      bootSole,
      watchStrap,
      brassButton,
      dispose: () => {
        for (const mat of all) {
          mat.dispose();
        }
      }
    };
  }

  // assets-src/src/scene/textures.ts
  var THREE2 = __toESM(require_three());
  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not acquire 2D canvas context");
    }
    return [canvas, ctx];
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function finalizeTexture(canvas, isColor, anisotropy, repeatX = 1, repeatY = 1) {
    const tex = new THREE2.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE2.SRGBColorSpace : THREE2.NoColorSpace;
    tex.anisotropy = anisotropy;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE2.RepeatWrapping;
      tex.wrapT = THREE2.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    return tex;
  }
  function drawTwillFabric(baseColor, darkTone, lightTone, seed, addCreaseShadows) {
    const size = 256;
    const [cColor, ctxC] = makeCanvas(size, size);
    const [cBump, ctxB] = makeCanvas(size, size);
    const rand = mulberry32(seed);
    ctxC.fillStyle = baseColor;
    ctxC.fillRect(0, 0, size, size);
    ctxB.fillStyle = "#808080";
    ctxB.fillRect(0, 0, size, size);
    ctxC.lineWidth = 1;
    ctxB.lineWidth = 1;
    for (let i = -size;i < size * 2; i += 4) {
      ctxC.strokeStyle = i % 8 === 0 ? lightTone : darkTone;
      ctxC.beginPath();
      ctxC.moveTo(i, 0);
      ctxC.lineTo(i + size, size);
      ctxC.stroke();
      ctxB.strokeStyle = i % 8 === 0 ? "rgba(205,205,205,0.28)" : "rgba(65,65,65,0.28)";
      ctxB.beginPath();
      ctxB.moveTo(i, 0);
      ctxB.lineTo(i + size, size);
      ctxB.stroke();
    }
    for (let i = 0;i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 1 + rand() * 3;
      const bright = rand() > 0.5;
      ctxC.fillStyle = bright ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.04)";
      ctxC.fillRect(x, y, w, 1);
      ctxB.fillStyle = bright ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
      ctxB.fillRect(x, y, w, 1);
    }
    if (addCreaseShadows) {
      const grad = ctxC.createLinearGradient(0, 0, size, 0);
      grad.addColorStop(0, "rgba(0,0,0,0.08)");
      grad.addColorStop(0.24, "rgba(255,255,255,0.03)");
      grad.addColorStop(0.5, "rgba(0,0,0,0.06)");
      grad.addColorStop(0.76, "rgba(255,255,255,0.03)");
      grad.addColorStop(1, "rgba(0,0,0,0.08)");
      ctxC.fillStyle = grad;
      ctxC.fillRect(0, 0, size, size);
      for (let y = 24;y < size; y += 52) {
        const fGrad = ctxC.createLinearGradient(0, y - 10, 0, y + 10);
        fGrad.addColorStop(0, "rgba(0,0,0,0)");
        fGrad.addColorStop(0.5, "rgba(0,0,0,0.09)");
        fGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctxC.fillStyle = fGrad;
        ctxC.fillRect(0, y - 10, size, 20);
      }
    }
    return { color: cColor, bump: cBump };
  }
  function drawBallisticNylon() {
    const size = 256;
    const [cColor, ctxC] = makeCanvas(size, size);
    const [cBump, ctxB] = makeCanvas(size, size);
    const rand = mulberry32(4207);
    ctxC.fillStyle = "#121315";
    ctxC.fillRect(0, 0, size, size);
    ctxB.fillStyle = "#787878";
    ctxB.fillRect(0, 0, size, size);
    const step = 4;
    for (let y = 0;y < size; y += step) {
      for (let x = 0;x < size; x += step) {
        const odd = (x / step + y / step) % 2 === 0;
        const jitter = (rand() - 0.5) * 8;
        if (odd) {
          ctxC.fillStyle = `rgba(255,255,255,${0.032 + Math.max(0, jitter * 0.002)})`;
          ctxB.fillStyle = "rgba(215,215,215,0.45)";
        } else {
          ctxC.fillStyle = "rgba(0,0,0,0.12)";
          ctxB.fillStyle = "rgba(65,65,65,0.45)";
        }
        ctxC.fillRect(x, y, step - 0.5, step - 0.5);
        ctxB.fillRect(x, y, step - 0.5, step - 0.5);
      }
    }
    return { color: cColor, bump: cBump };
  }
  function drawMpPatch(width, height, bgHex, fontSize, letterSpacingRatio, borderWidth, borderColor, includeLoopTexture) {
    const [canvas, ctx] = makeCanvas(width, height);
    const rand = mulberry32(991);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);
    if (includeLoopTexture) {
      for (let i = 0;i < 3200; i++) {
        const x = rand() * width;
        const y = rand() * height;
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(x, y, 2, 2);
      }
    }
    if (borderWidth > 0) {
      const inset = Math.round(height * 0.055);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
      ctx.save();
      ctx.setLineDash([Math.max(4, borderWidth * 2.2), Math.max(3, borderWidth * 1.4)]);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = Math.max(1.5, borderWidth * 0.35);
      ctx.strokeRect(inset + borderWidth * 1.4, inset + borderWidth * 1.4, width - (inset + borderWidth * 1.4) * 2, height - (inset + borderWidth * 1.4) * 2);
      ctx.restore();
    }
    ctx.save();
    ctx.font = `800 ${fontSize}px "Arial Black", "Impact", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cx = width / 2;
    const cy = height / 2 + fontSize * 0.035;
    const offset = fontSize * letterSpacingRatio;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillText("M", cx - offset, cy + 4);
    ctx.fillText("P", cx + offset, cy + 4);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("M", cx - offset, cy);
    ctx.fillText("P", cx + offset, cy);
    ctx.restore();
    return canvas;
  }
  function drawSleevePatch() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(size * 0.16, size * 0.1);
    ctx.lineTo(size * 0.84, size * 0.1);
    ctx.lineTo(size * 0.84, size * 0.56);
    ctx.quadraticCurveTo(size * 0.84, size * 0.82, size * 0.5, size * 0.93);
    ctx.quadraticCurveTo(size * 0.16, size * 0.82, size * 0.16, size * 0.56);
    ctx.closePath();
    ctx.fillStyle = "#121822";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#c9a64c";
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 84px "Arial Black", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MP", size * 0.5, size * 0.5);
    return canvas;
  }
  function drawCapFabric() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    const rand = mulberry32(1802);
    ctx.fillStyle = "#091122";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(x, y, 2, 1);
    }
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 2;
    for (let x = 0;x < size; x += size / 4) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    return canvas;
  }
  function drawSkinMap() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    const rand = mulberry32(731);
    ctx.fillStyle = "#d4a382";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 45; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 18 + rand() * 38;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const warm = rand() > 0.45;
      g.addColorStop(0, warm ? "rgba(186,118,86,0.07)" : "rgba(235,198,168,0.06)");
      g.addColorStop(1, "rgba(212,163,130,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0;i < 1800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,240,225,0.03)" : "rgba(110,65,45,0.03)";
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    return canvas;
  }
  function drawLeatherBump() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    const rand = mulberry32(551);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0;i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 2.2;
      const v = 100 + Math.floor(rand() * 55);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }
  function drawRubberSoleBump() {
    const size = 256;
    const [canvas, ctx] = makeCanvas(size, size);
    ctx.fillStyle = "#555555";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#c8c8c8";
    for (let y = 8;y < size; y += 28) {
      ctx.fillRect(10, y, size - 20, 14);
    }
    return canvas;
  }
  function drawContactShadow() {
    const size = 512;
    const [canvas, ctx] = makeCanvas(size, size);
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);
    const wide = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.48);
    wide.addColorStop(0, "rgba(30, 36, 48, 0.30)");
    wide.addColorStop(0.42, "rgba(30, 36, 48, 0.14)");
    wide.addColorStop(0.75, "rgba(30, 36, 48, 0.04)");
    wide.addColorStop(1, "rgba(30, 36, 48, 0.0)");
    ctx.fillStyle = wide;
    ctx.fillRect(0, 0, size, size);
    for (const dx of [-58, 58]) {
      const boot = ctx.createRadialGradient(cx + dx, cy + 6, 4, cx + dx, cy + 6, 72);
      boot.addColorStop(0, "rgba(20, 24, 34, 0.34)");
      boot.addColorStop(0.55, "rgba(20, 24, 34, 0.10)");
      boot.addColorStop(1, "rgba(20, 24, 34, 0.0)");
      ctx.fillStyle = boot;
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + 6, 62, 86, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }
  function drawEyeIris() {
    const size = 128;
    const [canvas, ctx] = makeCanvas(size, size);
    const c = size / 2;
    ctx.fillStyle = "#e7e4df";
    ctx.fillRect(0, 0, size, size);
    const irisR = 29;
    const irisGrad = ctx.createRadialGradient(c, c, 8, c, c, irisR);
    irisGrad.addColorStop(0, "#16110d");
    irisGrad.addColorStop(0.45, "#3b2c20");
    irisGrad.addColorStop(0.82, "#5a432e");
    irisGrad.addColorStop(1, "#1e1814");
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(c, c, irisR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0d0d0f";
    ctx.beginPath();
    ctx.arc(c, c, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(c - 7, c - 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }
  function createProceduralTextures(maxAnisotropy) {
    const aniso = Math.max(1, maxAnisotropy);
    const shirt = drawTwillFabric("#0c1830", "rgba(2,5,12,0.28)", "rgba(38,66,118,0.09)", 101, false);
    const trousers = drawTwillFabric("#0a152b", "rgba(2,4,10,0.30)", "rgba(34,58,106,0.08)", 203, true);
    const nylon = drawBallisticNylon();
    const navyFabricMap = finalizeTexture(shirt.color, true, aniso, 2.5, 2.5);
    const navyFabricBump = finalizeTexture(shirt.bump, false, aniso, 2.5, 2.5);
    const navyTrouserMap = finalizeTexture(trousers.color, true, aniso, 1.5, 2);
    const vestNylonMap = finalizeTexture(nylon.color, true, aniso, 2, 2);
    const vestNylonBump = finalizeTexture(nylon.bump, false, aniso, 2, 2);
    const vestFrontMpPatch = finalizeTexture(drawMpPatch(1024, 512, "#0d0e11", 360, 0.215, 8, "rgba(255,255,255,0.10)", true), true, aniso);
    const vestBackMpPatch = finalizeTexture(drawMpPatch(1024, 512, "#0d0e11", 360, 0.215, 8, "rgba(255,255,255,0.10)", true), true, aniso);
    const capMpPatch = finalizeTexture(drawMpPatch(512, 256, "#091122", 180, 0.22, 0, "transparent", false), true, aniso);
    const sleeveMpPatch = finalizeTexture(drawSleevePatch(), true, aniso);
    const capFabricMap = finalizeTexture(drawCapFabric(), true, aniso, 2, 1);
    const skinMap = finalizeTexture(drawSkinMap(), true, aniso, 1, 1);
    const leatherBump = finalizeTexture(drawLeatherBump(), false, aniso, 2, 2);
    const rubberSoleBump = finalizeTexture(drawRubberSoleBump(), false, aniso, 1, 2);
    const contactShadowMap = finalizeTexture(drawContactShadow(), true, aniso);
    const eyeIrisMap = finalizeTexture(drawEyeIris(), true, aniso);
    const all = [
      navyFabricMap,
      navyFabricBump,
      navyTrouserMap,
      vestNylonMap,
      vestNylonBump,
      vestFrontMpPatch,
      vestBackMpPatch,
      capMpPatch,
      sleeveMpPatch,
      capFabricMap,
      skinMap,
      leatherBump,
      rubberSoleBump,
      contactShadowMap,
      eyeIrisMap
    ];
    return {
      navyFabricMap,
      navyFabricBump,
      navyTrouserMap,
      vestNylonMap,
      vestNylonBump,
      vestFrontMpPatch,
      vestBackMpPatch,
      capMpPatch,
      sleeveMpPatch,
      capFabricMap,
      skinMap,
      leatherBump,
      rubberSoleBump,
      contactShadowMap,
      eyeIrisMap,
      dispose: () => {
        for (const tex of all) {
          tex.dispose();
        }
      }
    };
  }

  // assets-src/src/scene/createMilitaryPoliceOfficer.ts
  var _vS = new THREE3.Vector3;
  var _vT = new THREE3.Vector3;
  var _vDir = new THREE3.Vector3;
  var _vU = new THREE3.Vector3;
  var _vPole = new THREE3.Vector3;
  var _vOut = new THREE3.Vector3;
  var _vUpper = new THREE3.Vector3;
  var _vElbow = new THREE3.Vector3;
  var _vFore = new THREE3.Vector3;
  var _vX = new THREE3.Vector3;
  var _vY = new THREE3.Vector3;
  var _vZ = new THREE3.Vector3;
  var _mBasis = new THREE3.Matrix4;
  var _qTarget = new THREE3.Quaternion;
  var _qBlend = new THREE3.Quaternion;
  var _eTmp = new THREE3.Euler(0, 0, 0, "XYZ");
  var ARM_L1 = 0.262;
  var ARM_L2 = 0.312;
  var LEG_L1 = 0.395;
  var LEG_L2 = 0.295;
  var FOOT_SOLE_OFFSET = 0.2;
  var FOOT_HEEL_Z = -0.07;
  var FOOT_TOE_Z = 0.166;
  function smoothstep01(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }
  function solveLegIK(hip, knee, ankle, hipWorldY, footZ, footClearY, footPitch, hipRollZ) {
    const heelY = -FOOT_SOLE_OFFSET * Math.cos(footPitch) - FOOT_HEEL_Z * Math.sin(footPitch);
    const toeY = -FOOT_SOLE_OFFSET * Math.cos(footPitch) - FOOT_TOE_Z * Math.sin(footPitch);
    const ankleTargetY = footClearY + Math.max(-heelY, -toeY);
    const dy = ankleTargetY - hipWorldY;
    const dz = footZ;
    const rawDist = Math.hypot(dz, dy);
    const minDist = Math.abs(LEG_L1 - LEG_L2) + 0.04;
    const maxDist = LEG_L1 + LEG_L2 - 0.008;
    const dist = THREE3.MathUtils.clamp(rawDist, minDist, maxDist);
    const cosKnee = THREE3.MathUtils.clamp((LEG_L1 * LEG_L1 + LEG_L2 * LEG_L2 - dist * dist) / (2 * LEG_L1 * LEG_L2), -1, 1);
    const kneeFlex = Math.PI - Math.acos(cosKnee);
    const baseAngle = Math.atan2(dz, -dy);
    const cosAlpha = THREE3.MathUtils.clamp((LEG_L1 * LEG_L1 + dist * dist - LEG_L2 * LEG_L2) / (2 * LEG_L1 * dist), -1, 1);
    const alpha = Math.acos(cosAlpha);
    const thighAngle = baseAngle + alpha;
    const hipX = -thighAngle;
    const kneeX = kneeFlex;
    const ankleX = footPitch - (hipX + kneeX);
    hip.rotation.set(hipX, 0, hipRollZ);
    knee.rotation.set(kneeX, 0, 0);
    ankle.rotation.set(ankleX, 0, -hipRollZ * 0.7);
  }
  function evalGaitFoot(phase01, strideHalf, liftHeight) {
    const p = (phase01 % 1 + 1) % 1;
    if (p < 0.5) {
      const u = p / 0.5;
      const z = THREE3.MathUtils.lerp(strideHalf, -strideHalf, u);
      let pitch = 0;
      if (u < 0.16) {
        pitch = THREE3.MathUtils.lerp(-0.18, 0, smoothstep01(u / 0.16));
      } else if (u > 0.72) {
        pitch = THREE3.MathUtils.lerp(0, 0.28, smoothstep01((u - 0.72) / 0.28));
      }
      return { z, clearY: 0, pitch };
    }
    const u = (p - 0.5) / 0.5;
    const zProg = 0.28 * u + 0.72 * smoothstep01(u);
    const z = THREE3.MathUtils.lerp(-strideHalf, strideHalf, zProg);
    const clearY = liftHeight * Math.pow(Math.sin(u * Math.PI), 0.8);
    let pitch = 0;
    if (u < 0.28) {
      pitch = THREE3.MathUtils.lerp(0.28, -0.04, smoothstep01(u / 0.28));
    } else if (u < 0.72) {
      pitch = THREE3.MathUtils.lerp(-0.04, -0.1, (u - 0.28) / 0.44);
    } else {
      pitch = THREE3.MathUtils.lerp(-0.1, -0.18, smoothstep01((u - 0.72) / 0.28));
    }
    return { z, clearY, pitch };
  }
  function solveArmIK(shoulder, elbow, targetInSpine, elbowPoleDir, outQuat) {
    _vS.copy(shoulder.position);
    _vT.copy(targetInSpine);
    _vDir.subVectors(_vT, _vS);
    const rawDist = _vDir.length();
    const minDist = Math.abs(ARM_L1 - ARM_L2) + 0.015;
    const maxDist = ARM_L1 + ARM_L2 - 0.006;
    const dist = THREE3.MathUtils.clamp(rawDist, minDist, maxDist);
    if (rawDist > 0.00001) {
      _vU.copy(_vDir).divideScalar(rawDist);
    } else {
      _vU.set(0, -1, 0);
    }
    _vPole.copy(elbowPoleDir);
    _vOut.copy(_vPole).addScaledVector(_vU, -_vPole.dot(_vU));
    if (_vOut.lengthSq() < 0.000001) {
      _vOut.set(0, -1, 0);
    }
    _vOut.normalize();
    const cosAlpha = THREE3.MathUtils.clamp((ARM_L1 * ARM_L1 + dist * dist - ARM_L2 * ARM_L2) / (2 * ARM_L1 * dist), -1, 1);
    const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
    const cosGamma = THREE3.MathUtils.clamp((ARM_L1 * ARM_L1 + ARM_L2 * ARM_L2 - dist * dist) / (2 * ARM_L1 * ARM_L2), -1, 1);
    const elbowBend = Math.PI - Math.acos(cosGamma);
    _vUpper.copy(_vU).multiplyScalar(cosAlpha).addScaledVector(_vOut, sinAlpha).normalize();
    _vElbow.copy(_vS).addScaledVector(_vUpper, ARM_L1);
    _vFore.copy(_vS).addScaledVector(_vU, dist).sub(_vElbow).normalize();
    _vY.copy(_vUpper).negate();
    _vZ.copy(_vFore).addScaledVector(_vUpper, -_vFore.dot(_vUpper));
    if (_vZ.lengthSq() < 0.000001) {
      _vZ.copy(_vOut).negate();
    }
    _vZ.normalize();
    _vX.crossVectors(_vY, _vZ).normalize();
    _vZ.crossVectors(_vX, _vY).normalize();
    _mBasis.makeBasis(_vX, _vY, _vZ);
    outQuat.setFromRotationMatrix(_mBasis);
    shoulder.quaternion.copy(outQuat);
    elbow.rotation.set(-elbowBend, 0, 0);
    return elbowBend;
  }
  function createRoundedPlateGeometry(width, height, depth, radius, bevelSize = 0.006, bevelThickness = 0.006) {
    const w = width / 2;
    const h = height / 2;
    const r = Math.min(radius, w * 0.45, h * 0.45);
    const shape = new THREE3.Shape;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);
    const geo = new THREE3.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, depth - bevelThickness * 2),
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize,
      bevelThickness
    });
    geo.center();
    return geo;
  }
  function createCarrierPlateGeometry(width, height, depth) {
    const hw = width / 2;
    const hh = height / 2;
    const cutX = hw * 0.62;
    const cutY = hh * 0.56;
    const r = 0.022;
    const shape = new THREE3.Shape;
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, cutY);
    shape.quadraticCurveTo(hw, cutY + 0.025, hw - 0.015, cutY + 0.042);
    shape.lineTo(cutX, hh - 0.008);
    shape.quadraticCurveTo(cutX - 0.015, hh, cutX - 0.032, hh);
    shape.lineTo(-cutX + 0.032, hh);
    shape.quadraticCurveTo(-cutX + 0.015, hh, -cutX, hh - 0.008);
    shape.lineTo(-hw + 0.015, cutY + 0.042);
    shape.quadraticCurveTo(-hw, cutY + 0.025, -hw, cutY);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const geo = new THREE3.ExtrudeGeometry(shape, {
      depth: depth - 0.018,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.012
    });
    geo.center();
    return geo;
  }
  function createSculptedHeadGeometry() {
    const geo = new THREE3.SphereGeometry(0.1, 36, 28);
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      x *= 0.84;
      y *= 1.17;
      z *= 0.99;
      const yn = y / 0.117;
      if (yn < 0.05) {
        const t = Math.min(1, (0.05 - yn) / 1.05);
        const jawTaper = 1 - t * 0.3;
        x *= jawTaper;
        if (z > 0) {
          z += (1 - Math.abs(x / 0.07)) * Math.sin(t * Math.PI) * 0.007;
        } else {
          z *= 1 - t * 0.28;
        }
      }
      if (yn > -0.35 && yn < 0.45 && Math.abs(x) > 0.05) {
        x *= 0.95;
      }
      if (z > 0.02) {
        const faceMask = Math.exp(-Math.pow(x / 0.068, 2));
        if (yn > 0.18 && yn < 0.46) {
          z += 0.0055 * faceMask * Math.sin((yn - 0.18) / 0.28 * Math.PI);
        } else if (yn > -0.02 && yn < 0.16) {
          const eyeX = Math.exp(-Math.pow((Math.abs(x) - 0.031) / 0.022, 2));
          z -= 0.006 * eyeX * Math.sin((yn + 0.02) / 0.18 * Math.PI);
        }
      }
      if (z < 0 && yn > -0.15 && yn < 0.72) {
        z -= 0.008 * Math.sin((yn + 0.15) / 0.87 * Math.PI);
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function createCapVisorGeometry() {
    const width = 0.194;
    const length = 0.128;
    const thickness = 0.0095;
    const geo = new THREE3.BoxGeometry(width, thickness, length, 24, 1, 10);
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      let z = pos.getZ(i);
      const zn = (z + length / 2) / length;
      const xn = x / (width / 2);
      const curveBack = Math.pow(Math.abs(xn), 2.45) * 0.03 * zn;
      z -= curveBack;
      const archY = -Math.pow(Math.abs(xn), 2.1) * 0.008 * (0.3 + 0.7 * zn);
      x *= 1 - zn * 0.07;
      const slopeY = -zn * 0.005;
      pos.setXYZ(i, x, y + archY + slopeY, z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function createTaperedFootShape(scaleX = 1, scaleZ = 1) {
    const sx = (v) => v * scaleX;
    const sz = (v) => v * scaleZ;
    const s = new THREE3.Shape;
    s.moveTo(0, sz(0.07));
    s.bezierCurveTo(sx(0.031), sz(0.07), sx(0.036), sz(0.044), sx(0.033), sz(0.012));
    s.bezierCurveTo(sx(0.03), sz(-0.022), sx(0.043), sz(-0.062), sx(0.041), sz(-0.098));
    s.bezierCurveTo(sx(0.038), sz(-0.132), sx(0.024), sz(-0.162), 0, sz(-0.166));
    s.bezierCurveTo(sx(-0.024), sz(-0.162), sx(-0.038), sz(-0.132), sx(-0.041), sz(-0.098));
    s.bezierCurveTo(sx(-0.043), sz(-0.062), sx(-0.03), sz(-0.022), sx(-0.033), sz(0.012));
    s.bezierCurveTo(sx(-0.036), sz(0.044), sx(-0.031), sz(0.07), 0, sz(0.07));
    return s;
  }
  function createCurvedPatchGeometry(width, height, curveRadius) {
    const geo = new THREE3.PlaneGeometry(width, height, 12, 4);
    const pos = geo.attributes.position;
    for (let i = 0;i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const theta = x / curveRadius;
      const nx = Math.sin(theta) * curveRadius;
      const nz = (Math.cos(theta) - 1) * curveRadius;
      const nyCurve = -Math.pow(y / (height * 0.5), 2) * 0.002;
      pos.setXYZ(i, nx, y, nz + nyCurve);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function setShadowFlags(obj) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }
  function buildHand(materials, sideSign) {
    const hand = new THREE3.Group;
    const palm = new THREE3.Mesh(createRoundedPlateGeometry(0.036, 0.082, 0.072, 0.012, 0.006, 0.006), materials.skin);
    palm.position.set(0, -0.044, 0.004);
    hand.add(palm);
    const knuckles = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.014, 0.046, 4, 8), materials.skin);
    knuckles.rotation.x = Math.PI / 2;
    knuckles.position.set(-sideSign * 0.003, -0.082, 0.004);
    hand.add(knuckles);
    const fingerLengths = [0.056, 0.062, 0.058, 0.045];
    const fingerZ = [0.026, 0.009, -0.008, -0.025];
    for (let f = 0;f < 4; f++) {
      const fGroup = new THREE3.Group;
      fGroup.position.set(-sideSign * 0.004, -0.083, fingerZ[f]);
      fGroup.rotation.z = sideSign * 0.19;
      const seg1 = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.0078, fingerLengths[f] * 0.55, 4, 8), materials.skin);
      seg1.position.y = -fingerLengths[f] * 0.34;
      fGroup.add(seg1);
      const seg2 = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.007, fingerLengths[f] * 0.42, 4, 8), materials.skin);
      seg2.position.set(sideSign * 0.004, -fingerLengths[f] * 0.72, 0);
      seg2.rotation.z = sideSign * 0.25;
      fGroup.add(seg2);
      hand.add(fGroup);
    }
    const thumb = new THREE3.Group;
    thumb.position.set(-sideSign * 0.008, -0.036, 0.036);
    thumb.rotation.x = 0.46;
    thumb.rotation.z = sideSign * 0.22;
    const thumbMesh = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.0092, 0.036, 4, 8), materials.skin);
    thumbMesh.position.y = -0.018;
    thumb.add(thumbMesh);
    hand.add(thumb);
    return hand;
  }
  function buildCombatBoot(materials) {
    const boot = new THREE3.Group;
    const soleShape = createTaperedFootShape(1.03, 1.02);
    const soleGeo = new THREE3.ExtrudeGeometry(soleShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.003,
      bevelThickness: 0.003
    });
    soleGeo.rotateX(-Math.PI / 2);
    const soleMesh = new THREE3.Mesh(soleGeo, materials.bootSole);
    soleMesh.position.y = -0.197;
    boot.add(soleMesh);
    const heelShape = new THREE3.Shape;
    heelShape.moveTo(0, 0.068);
    heelShape.bezierCurveTo(0.031, 0.068, 0.035, 0.044, 0.032, 0.014);
    heelShape.lineTo(-0.032, 0.014);
    heelShape.bezierCurveTo(-0.035, 0.044, -0.031, 0.068, 0, 0.068);
    const heelGeo = new THREE3.ExtrudeGeometry(heelShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002
    });
    heelGeo.rotateX(-Math.PI / 2);
    const heelMesh = new THREE3.Mesh(heelGeo, materials.bootSole);
    heelMesh.position.y = -0.198;
    boot.add(heelMesh);
    const vampShape = createTaperedFootShape(0.93, 0.96);
    const vampGeo = new THREE3.ExtrudeGeometry(vampShape, {
      depth: 0.034,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.006,
      bevelThickness: 0.012
    });
    vampGeo.rotateX(-Math.PI / 2);
    const vampMesh = new THREE3.Mesh(vampGeo, materials.bootLeather);
    vampMesh.position.y = -0.162;
    boot.add(vampMesh);
    const toeDome = new THREE3.Mesh(new THREE3.SphereGeometry(0.038, 22, 16), materials.bootLeather);
    toeDome.scale.set(0.9, 0.62, 1.56);
    toeDome.position.set(0, -0.144, 0.098);
    toeDome.rotation.x = 0.06;
    boot.add(toeDome);
    const toeTip = new THREE3.Mesh(new THREE3.SphereGeometry(0.029, 18, 12), materials.bootLeather);
    toeTip.scale.set(0.92, 0.64, 1.38);
    toeTip.position.set(0, -0.15, 0.13);
    boot.add(toeTip);
    const instepBridge = new THREE3.Mesh(new THREE3.CylinderGeometry(0.038, 0.044, 0.095, 20), materials.bootLeather);
    instepBridge.scale.set(0.84, 1, 1.05);
    instepBridge.position.set(0, -0.112, 0.032);
    instepBridge.rotation.x = 0.56;
    boot.add(instepBridge);
    const heelCounter = new THREE3.Mesh(new THREE3.CylinderGeometry(0.038, 0.041, 0.092, 18), materials.bootLeather);
    heelCounter.scale.set(0.88, 1, 1.06);
    heelCounter.position.set(0, -0.122, -0.026);
    boot.add(heelCounter);
    const shaft = new THREE3.Mesh(new THREE3.CylinderGeometry(0.048, 0.041, 0.162, 20), materials.bootLeather);
    shaft.scale.set(0.88, 1, 1.04);
    shaft.position.set(0, -0.056, -0.008);
    boot.add(shaft);
    const collar = new THREE3.Mesh(new THREE3.TorusGeometry(0.046, 0.009, 10, 22), materials.bootLeather);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(0.88, 1.06, 1);
    collar.position.set(0, 0.02, -0.008);
    boot.add(collar);
    const tongue = new THREE3.Mesh(createRoundedPlateGeometry(0.034, 0.138, 0.015, 0.007, 0.0025, 0.0025), materials.bootLace);
    tongue.position.set(0, -0.068, 0.038);
    tongue.rotation.x = -0.22;
    boot.add(tongue);
    for (let i = 0;i < 6; i++) {
      const t = i / 5;
      const ly = -0.116 + t * 0.11;
      const lz = 0.06 - t * 0.022;
      const laceA = new THREE3.Mesh(new THREE3.BoxGeometry(0.034, 0.004, 0.0045), materials.bootLace);
      laceA.position.set(0, ly, lz);
      laceA.rotation.z = 0.28;
      boot.add(laceA);
      const laceB = new THREE3.Mesh(new THREE3.BoxGeometry(0.034, 0.004, 0.0045), materials.bootLace);
      laceB.position.set(0, ly, lz);
      laceB.rotation.z = -0.28;
      boot.add(laceB);
      for (const s of [-1, 1]) {
        const eyelet = new THREE3.Mesh(new THREE3.CylinderGeometry(0.0028, 0.0028, 0.004, 8), materials.buckleSilver);
        eyelet.rotation.x = Math.PI / 2;
        eyelet.position.set(s * 0.018, ly, lz - 0.001);
        boot.add(eyelet);
      }
    }
    return boot;
  }
  function createMilitaryPoliceOfficer(maxAnisotropy) {
    const textures = createProceduralTextures(maxAnisotropy);
    const materials = createOfficerMaterials(textures);
    const root = new THREE3.Group;
    root.name = "MilitaryPoliceOfficer";
    const pelvis = new THREE3.Group;
    pelvis.position.set(0, 0.94, 0);
    root.add(pelvis);
    const hipShape = new THREE3.Mesh(createRoundedPlateGeometry(0.328, 0.15, 0.212, 0.065, 0.022, 0.022), materials.navyTrousers);
    hipShape.position.set(0, 0.008, 0);
    pelvis.add(hipShape);
    const flyFlap = new THREE3.Mesh(new THREE3.BoxGeometry(0.032, 0.11, 0.008), materials.navySeamDark);
    flyFlap.position.set(0, -0.008, 0.105);
    pelvis.add(flyFlap);
    const waistBand = new THREE3.Mesh(new THREE3.CylinderGeometry(0.156, 0.162, 0.052, 28), materials.navyTrousers);
    waistBand.scale.set(1.06, 1, 0.69);
    waistBand.position.set(0, 0.062, 0);
    pelvis.add(waistBand);
    const dutyBelt = new THREE3.Mesh(new THREE3.CylinderGeometry(0.164, 0.165, 0.056, 32), materials.beltLeather);
    dutyBelt.scale.set(1.07, 1, 0.72);
    dutyBelt.position.set(0, 0.062, 0.002);
    pelvis.add(dutyBelt);
    for (const angle of [-2.4, -0.82, 0.82, 2.4]) {
      const keeper = new THREE3.Mesh(new THREE3.BoxGeometry(0.015, 0.062, 0.014), materials.beltLeather);
      keeper.position.set(Math.sin(angle) * 0.175, 0.062, Math.cos(angle) * 0.12);
      keeper.rotation.y = angle;
      pelvis.add(keeper);
    }
    const buckleGroup = new THREE3.Group;
    buckleGroup.position.set(0, 0.062, 0.124);
    const bucklePlate = new THREE3.Mesh(createRoundedPlateGeometry(0.072, 0.052, 0.014, 0.006, 0.002, 0.002), materials.buckleSilver);
    buckleGroup.add(bucklePlate);
    const buckleInner = new THREE3.Mesh(new THREE3.BoxGeometry(0.052, 0.032, 0.016), materials.beltLeather);
    buckleGroup.add(buckleInner);
    const buckleBar = new THREE3.Mesh(new THREE3.CylinderGeometry(0.0032, 0.0032, 0.036, 10), materials.buckleSilver);
    buckleBar.position.set(0.002, 0, 0.008);
    buckleGroup.add(buckleBar);
    pelvis.add(buckleGroup);
    const holsterGroup = new THREE3.Group;
    holsterGroup.position.set(-0.194, 0.015, 0.006);
    holsterGroup.rotation.z = -0.08;
    holsterGroup.rotation.y = -0.14;
    const holsterHanger = new THREE3.Mesh(createRoundedPlateGeometry(0.022, 0.085, 0.064, 0.006, 0.002, 0.002), materials.polymerBlack);
    holsterHanger.position.set(0.018, 0.04, 0);
    holsterGroup.add(holsterHanger);
    const holsterBody = new THREE3.Mesh(createRoundedPlateGeometry(0.048, 0.165, 0.076, 0.012, 0.004, 0.004), materials.polymerBlack);
    holsterBody.position.set(-0.008, -0.045, 0.008);
    holsterBody.rotation.x = 0.08;
    holsterGroup.add(holsterBody);
    const holsterGuard = new THREE3.Mesh(createRoundedPlateGeometry(0.054, 0.024, 0.084, 0.005, 0.002, 0.002), materials.beltLeather);
    holsterGuard.position.set(-0.008, 0.03, 0.002);
    holsterGroup.add(holsterGuard);
    const holsteredPistol = new THREE3.Group;
    const grip = new THREE3.Mesh(createRoundedPlateGeometry(0.026, 0.068, 0.044, 0.006, 0.003, 0.003), materials.polymerBlack);
    grip.position.set(-0.012, 0.065, -0.018);
    grip.rotation.x = -0.28;
    holsteredPistol.add(grip);
    const gripSlide = new THREE3.Mesh(new THREE3.BoxGeometry(0.024, 0.026, 0.062), materials.polymerBlack);
    gripSlide.position.set(-0.012, 0.056, 0.022);
    holsteredPistol.add(gripSlide);
    holsterGroup.add(holsteredPistol);
    pelvis.add(holsterGroup);
    const radioGroup = new THREE3.Group;
    radioGroup.position.set(0.188, 0.072, 0.018);
    radioGroup.rotation.z = 0.07;
    radioGroup.rotation.y = 0.18;
    const radioCase = new THREE3.Mesh(createRoundedPlateGeometry(0.042, 0.122, 0.058, 0.008, 0.003, 0.003), materials.polymerBlack);
    radioGroup.add(radioCase);
    const radioScreen = new THREE3.Mesh(new THREE3.BoxGeometry(0.004, 0.034, 0.036), materials.radioScreen);
    radioScreen.position.set(0.021, 0.02, 0);
    radioGroup.add(radioScreen);
    const radioKnob = new THREE3.Mesh(new THREE3.CylinderGeometry(0.007, 0.008, 0.018, 12), materials.polymerBlack);
    radioKnob.position.set(0, 0.069, -0.014);
    radioGroup.add(radioKnob);
    const radioAntenna = new THREE3.Mesh(new THREE3.CylinderGeometry(0.0036, 0.0055, 0.145, 10), materials.polymerBlack);
    radioAntenna.position.set(0, 0.132, 0.014);
    radioGroup.add(radioAntenna);
    pelvis.add(radioGroup);
    const magPouch = new THREE3.Mesh(createRoundedPlateGeometry(0.068, 0.088, 0.038, 0.008, 0.003, 0.003), materials.beltLeather);
    magPouch.position.set(0.105, 0.056, 0.118);
    magPouch.rotation.y = 0.52;
    pelvis.add(magPouch);
    const magFlapSnap = new THREE3.Mesh(new THREE3.CylinderGeometry(0.0045, 0.0045, 0.006, 10), materials.buckleSilver);
    magFlapSnap.rotation.x = Math.PI / 2;
    magFlapSnap.position.set(0.114, 0.064, 0.136);
    magFlapSnap.rotation.z = 0.52;
    pelvis.add(magFlapSnap);
    const rightBeltPouch = new THREE3.Mesh(createRoundedPlateGeometry(0.056, 0.082, 0.036, 0.008, 0.003, 0.003), materials.beltLeather);
    rightBeltPouch.position.set(-0.108, 0.056, 0.114);
    rightBeltPouch.rotation.y = -0.52;
    pelvis.add(rightBeltPouch);
    for (const px of [-0.075, 0.075]) {
      const rearPouch = new THREE3.Mesh(createRoundedPlateGeometry(0.076, 0.078, 0.042, 0.01, 0.003, 0.003), materials.beltLeather);
      rearPouch.position.set(px, 0.058, -0.125);
      pelvis.add(rearPouch);
    }
    const spine = new THREE3.Group;
    spine.position.set(0, 0.09, 0);
    pelvis.add(spine);
    const chestBreath = new THREE3.Group;
    spine.add(chestBreath);
    const shirtLower = new THREE3.Mesh(new THREE3.CylinderGeometry(0.168, 0.152, 0.14, 28), materials.navyShirt);
    shirtLower.scale.set(1.06, 1, 0.72);
    shirtLower.position.set(0, 0.055, 0);
    chestBreath.add(shirtLower);
    const shirtUpper = new THREE3.Mesh(new THREE3.CylinderGeometry(0.195, 0.168, 0.3, 32), materials.navyShirt);
    shirtUpper.scale.set(1.09, 1, 0.73);
    shirtUpper.position.set(0, 0.255, 0);
    chestBreath.add(shirtUpper);
    const shoulderBridge = new THREE3.Mesh(new THREE3.CapsuleGeometry(0.088, 0.32, 8, 20), materials.navyShirt);
    shoulderBridge.rotation.z = Math.PI / 2;
    shoulderBridge.scale.set(1, 1, 1.04);
    shoulderBridge.position.set(0, 0.375, 0);
    chestBreath.add(shoulderBridge);
    const shirtCollar = new THREE3.Mesh(new THREE3.CylinderGeometry(0.078, 0.095, 0.068, 24), materials.navyShirt);
    shirtCollar.position.set(0, 0.432, -0.002);
    chestBreath.add(shirtCollar);
    const collarFoldLeft = new THREE3.Mesh(createRoundedPlateGeometry(0.058, 0.045, 0.014, 0.006, 0.002, 0.002), materials.navySeamDark);
    collarFoldLeft.position.set(0.048, 0.432, 0.068);
    collarFoldLeft.rotation.set(-0.35, 0.55, 0.28);
    chestBreath.add(collarFoldLeft);
    const collarFoldRight = new THREE3.Mesh(createRoundedPlateGeometry(0.058, 0.045, 0.014, 0.006, 0.002, 0.002), materials.navySeamDark);
    collarFoldRight.position.set(-0.048, 0.432, 0.068);
    collarFoldRight.rotation.set(-0.35, -0.55, -0.28);
    chestBreath.add(collarFoldRight);
    const frontPlate = new THREE3.Mesh(createCarrierPlateGeometry(0.325, 0.382, 0.074), materials.vestBody);
    frontPlate.position.set(0, 0.242, 0.112);
    chestBreath.add(frontPlate);
    const frontPlateCore = new THREE3.Mesh(createRoundedPlateGeometry(0.286, 0.275, 0.032, 0.022, 0.008, 0.008), materials.vestBody);
    frontPlateCore.position.set(0, 0.245, 0.14);
    chestBreath.add(frontPlateCore);
    const backPlate = new THREE3.Mesh(createCarrierPlateGeometry(0.325, 0.388, 0.07), materials.vestBody);
    backPlate.position.set(0, 0.244, -0.106);
    chestBreath.add(backPlate);
    const backPlateCore = new THREE3.Mesh(createRoundedPlateGeometry(0.282, 0.282, 0.028, 0.022, 0.008, 0.008), materials.vestBody);
    backPlateCore.position.set(0, 0.246, -0.132);
    chestBreath.add(backPlateCore);
    for (const s of [-1, 1]) {
      const cummerbund = new THREE3.Mesh(createRoundedPlateGeometry(0.052, 0.185, 0.232, 0.016, 0.006, 0.006), materials.vestWebbing);
      cummerbund.position.set(s * 0.172, 0.155, 0.004);
      chestBreath.add(cummerbund);
      for (let r = 0;r < 3; r++) {
        const molle = new THREE3.Mesh(new THREE3.BoxGeometry(0.01, 0.024, 0.222), materials.vestPouch);
        molle.position.set(s * 0.198, 0.105 + r * 0.048, 0.004);
        chestBreath.add(molle);
      }
      const shoulderStrap = new THREE3.Mesh(createRoundedPlateGeometry(0.08, 0.046, 0.272, 0.014, 0.006, 0.006), materials.vestWebbing);
      shoulderStrap.position.set(s * 0.122, 0.448, 0.004);
      chestBreath.add(shoulderStrap);
      const srBuckle = new THREE3.Mesh(new THREE3.BoxGeometry(0.046, 0.036, 0.022), materials.polymerBlack);
      srBuckle.position.set(s * 0.122, 0.408, 0.138);
      srBuckle.rotation.x = -0.18;
      chestBreath.add(srBuckle);
      const strapDown = new THREE3.Mesh(new THREE3.BoxGeometry(0.042, 0.072, 0.016), materials.vestWebbing);
      strapDown.position.set(s * 0.122, 0.392, 0.142);
      chestBreath.add(strapDown);
    }
    for (let r = 0;r < 2; r++) {
      const strip = new THREE3.Mesh(new THREE3.BoxGeometry(0.285, 0.02, 0.012), materials.vestWebbing);
      strip.position.set(0, 0.085 + r * 0.038, 0.152);
      chestBreath.add(strip);
    }
    for (const px of [-0.094, 0, 0.094]) {
      const pouch = new THREE3.Mesh(createRoundedPlateGeometry(0.078, 0.102, 0.042, 0.01, 0.004, 0.004), materials.vestPouch);
      pouch.position.set(px, 0.118, 0.168);
      chestBreath.add(pouch);
      const pouchFlap = new THREE3.Mesh(createRoundedPlateGeometry(0.076, 0.036, 0.046, 0.006, 0.003, 0.003), materials.vestWebbing);
      pouchFlap.position.set(px, 0.15, 0.169);
      chestBreath.add(pouchFlap);
      const pouchPull = new THREE3.Mesh(new THREE3.BoxGeometry(0.016, 0.028, 0.008), materials.vestWebbing);
      pouchPull.position.set(px, 0.13, 0.193);
      chestBreath.add(pouchPull);
    }
    const frontMpGeo = new THREE3.PlaneGeometry(0.242, 0.124);
    const frontMpMesh = new THREE3.Mesh(frontMpGeo, materials.vestFrontMpPatch);
    frontMpMesh.position.set(0, 0.278, 0.159);
    chestBreath.add(frontMpMesh);
    const frontMpRim = new THREE3.Mesh(createRoundedPlateGeometry(0.254, 0.136, 0.008, 0.006, 0.002, 0.002), materials.vestWebbing);
    frontMpRim.position.set(0, 0.278, 0.154);
    chestBreath.add(frontMpRim);
    const backMpGeo = new THREE3.PlaneGeometry(0.242, 0.124);
    const backMpMesh = new THREE3.Mesh(backMpGeo, materials.vestBackMpPatch);
    backMpMesh.position.set(0, 0.278, -0.149);
    backMpMesh.rotation.y = Math.PI;
    chestBreath.add(backMpMesh);
    const backMpRim = new THREE3.Mesh(createRoundedPlateGeometry(0.254, 0.136, 0.008, 0.006, 0.002, 0.002), materials.vestWebbing);
    backMpRim.position.set(0, 0.278, -0.144);
    chestBreath.add(backMpRim);
    const mic = new THREE3.Mesh(createRoundedPlateGeometry(0.036, 0.048, 0.024, 0.006, 0.002, 0.002), materials.polymerBlack);
    mic.position.set(0.138, 0.414, 0.148);
    mic.rotation.y = 0.2;
    chestBreath.add(mic);
    const cordCurve = new THREE3.CatmullRomCurve3([
      new THREE3.Vector3(0.15, 0.396, 0.142),
      new THREE3.Vector3(0.195, 0.295, 0.118),
      new THREE3.Vector3(0.208, 0.18, 0.072),
      new THREE3.Vector3(0.196, 0.065, 0.028)
    ]);
    const cordGeo = new THREE3.TubeGeometry(cordCurve, 20, 0.0045, 6, false);
    const cordMesh = new THREE3.Mesh(cordGeo, materials.polymerBlack);
    chestBreath.add(cordMesh);
    const headGroup = new THREE3.Group;
    headGroup.position.set(0, 0.44, 0.004);
    spine.add(headGroup);
    const neck = new THREE3.Mesh(new THREE3.CylinderGeometry(0.056, 0.066, 0.105, 22), materials.skin);
    neck.position.set(0, 0.036, 0);
    headGroup.add(neck);
    const headMesh = new THREE3.Mesh(createSculptedHeadGeometry(), materials.skin);
    headMesh.position.set(0, 0.168, 0.012);
    headGroup.add(headMesh);
    for (const s of [-1, 1]) {
      const ear = new THREE3.Mesh(new THREE3.SphereGeometry(0.024, 14, 12), materials.skin);
      ear.scale.set(0.45, 1.15, 0.72);
      ear.position.set(s * 0.083, 0.164, 0.002);
      ear.rotation.y = -s * 0.22;
      ear.rotation.z = s * 0.08;
      headGroup.add(ear);
    }
    const faceZ = 0.098;
    for (const s of [-1, 1]) {
      const eyeSphere = new THREE3.Mesh(new THREE3.SphereGeometry(0.0122, 18, 14), materials.eye);
      eyeSphere.position.set(s * 0.03, 0.176, faceZ - 0.006);
      eyeSphere.rotation.y = -Math.PI / 2;
      headGroup.add(eyeSphere);
      const upperLid = new THREE3.Mesh(new THREE3.TorusGeometry(0.0128, 0.0026, 8, 14, Math.PI), materials.eyelid);
      upperLid.position.set(s * 0.03, 0.177, faceZ - 0.003);
      upperLid.rotation.x = 0.12;
      headGroup.add(upperLid);
      const brow = new THREE3.Mesh(createRoundedPlateGeometry(0.034, 0.0068, 0.01, 0.003, 0.001, 0.001), materials.eyeBrow);
      brow.position.set(s * 0.031, 0.197, faceZ + 0.001);
      brow.rotation.z = -s * 0.09;
      brow.rotation.y = s * 0.16;
      headGroup.add(brow);
    }
    const noseBridge = new THREE3.Mesh(new THREE3.BoxGeometry(0.016, 0.036, 0.022), materials.skin);
    noseBridge.position.set(0, 0.163, faceZ + 0.008);
    noseBridge.rotation.x = -0.26;
    headGroup.add(noseBridge);
    const noseTip = new THREE3.Mesh(new THREE3.SphereGeometry(0.013, 14, 12), materials.skin);
    noseTip.scale.set(1.05, 0.84, 1.15);
    noseTip.position.set(0, 0.145, faceZ + 0.019);
    headGroup.add(noseTip);
    for (const s of [-1, 1]) {
      const nostril = new THREE3.Mesh(new THREE3.SphereGeometry(0.0075, 10, 8), materials.skin);
      nostril.scale.set(1, 0.72, 1);
      nostril.position.set(s * 0.01, 0.142, faceZ + 0.012);
      headGroup.add(nostril);
    }
    const upperLip = new THREE3.Mesh(createRoundedPlateGeometry(0.044, 0.008, 0.014, 0.004, 0.0015, 0.0015), materials.lip);
    upperLip.position.set(0, 0.116, faceZ + 0.006);
    upperLip.rotation.x = -0.15;
    headGroup.add(upperLip);
    const lowerLip = new THREE3.Mesh(createRoundedPlateGeometry(0.04, 0.009, 0.014, 0.004, 0.0015, 0.0015), materials.lip);
    lowerLip.position.set(0, 0.109, faceZ + 0.005);
    lowerLip.rotation.x = 0.12;
    headGroup.add(lowerLip);
    const hairBack = new THREE3.Mesh(new THREE3.SphereGeometry(0.091, 24, 16, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.22, Math.PI * 0.58), materials.hair);
    hairBack.scale.set(0.95, 1.08, 1.12);
    hairBack.position.set(0, 0.168, 0.004);
    hairBack.rotation.y = Math.PI;
    headGroup.add(hairBack);
    const hairNape = new THREE3.Mesh(new THREE3.CylinderGeometry(0.072, 0.064, 0.056, 20), materials.hair);
    hairNape.scale.set(1.02, 1, 0.85);
    hairNape.position.set(0, 0.122, -0.042);
    headGroup.add(hairNape);
    for (const s of [-1, 1]) {
      const sideburn = new THREE3.Mesh(new THREE3.BoxGeometry(0.012, 0.042, 0.022), materials.hair);
      sideburn.position.set(s * 0.076, 0.174, 0.024);
      headGroup.add(sideburn);
    }
    const capGroup = new THREE3.Group;
    capGroup.position.set(0, 0.208, 0.009);
    capGroup.rotation.x = 0;
    headGroup.add(capGroup);
    const crownGeo = new THREE3.SphereGeometry(0.1, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const crownPos = crownGeo.attributes.position;
    for (let i = 0;i < crownPos.count; i++) {
      let x = crownPos.getX(i);
      let y = crownPos.getY(i);
      let z = crownPos.getZ(i);
      x *= 0.96;
      z *= 1.12;
      y *= 1.14;
      if (z > 0.015) {
        const frontT = Math.min(1, z / 0.11);
        const yT = Math.min(1, y / 0.114);
        y += Math.sin(yT * Math.PI * 0.72) * 0.018 * frontT;
        z += Math.sin(yT * Math.PI) * 0.012 * Math.pow(frontT, 0.7);
        const flatMask = Math.exp(-Math.pow(x / 0.072, 2));
        z += 0.005 * flatMask * (1 - yT * 0.6);
      }
      crownPos.setXYZ(i, x, y, z);
    }
    crownGeo.computeVertexNormals();
    const crownMesh = new THREE3.Mesh(crownGeo, materials.capCrown);
    capGroup.add(crownMesh);
    const capBand = new THREE3.Mesh(new THREE3.CylinderGeometry(0.095, 0.096, 0.024, 28), materials.capCrown);
    capBand.scale.set(0.96, 1, 1.11);
    capBand.position.set(0, 0.006, 0.004);
    capGroup.add(capBand);
    const brimSeam = new THREE3.Mesh(new THREE3.TorusGeometry(0.096, 0.0028, 8, 32), materials.navySeamDark);
    brimSeam.rotation.x = Math.PI / 2;
    brimSeam.scale.set(0.97, 1.12, 1);
    brimSeam.position.set(0, -0.002, 0.006);
    capGroup.add(brimSeam);
    const capButton = new THREE3.Mesh(new THREE3.CylinderGeometry(0.0095, 0.0105, 0.008, 14), materials.capBrimUnder);
    capButton.position.set(0, 0.118, -0.006);
    capGroup.add(capButton);
    const visorGeo = createCapVisorGeometry();
    const visorTop = new THREE3.Mesh(visorGeo, materials.capCrown);
    visorTop.position.set(0, 0.003, 0.15);
    capGroup.add(visorTop);
    const visorUnder = new THREE3.Mesh(visorGeo, materials.capBrimUnder);
    visorUnder.scale.set(0.992, 0.42, 0.992);
    visorUnder.position.set(0, -0.0015, 0.149);
    capGroup.add(visorUnder);
    const capMpGeo = createCurvedPatchGeometry(0.072, 0.038, 0.135);
    const capMpMesh = new THREE3.Mesh(capMpGeo, materials.capMpPatch);
    capMpMesh.position.set(0, 0.056, 0.115);
    capMpMesh.rotation.x = -0.18;
    capGroup.add(capMpMesh);
    function buildArm(sideSign) {
      const shoulder = new THREE3.Group;
      shoulder.position.set(sideSign * 0.242, 0.375, 0);
      shoulder.rotation.z = sideSign * 0.155;
      spine.add(shoulder);
      const shoulderCap = new THREE3.Mesh(new THREE3.SphereGeometry(0.072, 20, 16), materials.navyShirt);
      shoulderCap.scale.set(0.98, 1.08, 1);
      shoulder.add(shoulderCap);
      const upperArm = new THREE3.Mesh(new THREE3.CylinderGeometry(0.062, 0.053, 0.255, 22), materials.navyShirt);
      upperArm.position.set(0, -0.132, 0);
      shoulder.add(upperArm);
      const patch = new THREE3.Mesh(new THREE3.PlaneGeometry(0.058, 0.062), materials.sleevePatch);
      patch.position.set(sideSign * 0.064, -0.068, 0);
      patch.rotation.y = sideSign * (Math.PI / 2);
      shoulder.add(patch);
      const creaseRing = new THREE3.Mesh(new THREE3.TorusGeometry(0.051, 0.004, 8, 18), materials.navySeamDark);
      creaseRing.rotation.x = Math.PI / 2;
      creaseRing.position.set(0, -0.248, 0);
      shoulder.add(creaseRing);
      const elbow = new THREE3.Group;
      elbow.position.set(0, -0.262, 0);
      elbow.rotation.x = -0.14;
      shoulder.add(elbow);
      const elbowJoint = new THREE3.Mesh(new THREE3.SphereGeometry(0.052, 16, 12), materials.navyShirt);
      elbow.add(elbowJoint);
      const forearm = new THREE3.Mesh(new THREE3.CylinderGeometry(0.051, 0.041, 0.235, 20), materials.navyShirt);
      forearm.position.set(0, -0.12, 0);
      elbow.add(forearm);
      const cuff = new THREE3.Mesh(new THREE3.CylinderGeometry(0.042, 0.041, 0.032, 20), materials.navySeamDark);
      cuff.position.set(0, -0.228, 0);
      elbow.add(cuff);
      const cuffBtn = new THREE3.Mesh(new THREE3.CylinderGeometry(0.004, 0.004, 0.004, 8), materials.brassButton);
      cuffBtn.rotation.z = Math.PI / 2;
      cuffBtn.position.set(sideSign * 0.042, -0.228, -0.01);
      elbow.add(cuffBtn);
      if (sideSign === 1) {
        const strap = new THREE3.Mesh(new THREE3.CylinderGeometry(0.037, 0.037, 0.018, 18), materials.watchStrap);
        strap.position.set(0, -0.252, 0);
        elbow.add(strap);
        const watchBody = new THREE3.Mesh(createRoundedPlateGeometry(0.012, 0.03, 0.028, 0.005, 0.001, 0.001), materials.polymerBlack);
        watchBody.position.set(0.038, -0.252, 0.006);
        elbow.add(watchBody);
      }
      const wrist = new THREE3.Mesh(new THREE3.CylinderGeometry(0.032, 0.03, 0.042, 16), materials.skin);
      wrist.position.set(0, -0.255, 0);
      elbow.add(wrist);
      const hand = buildHand(materials, sideSign);
      hand.position.set(0, -0.268, 0);
      elbow.add(hand);
      return { shoulder, elbow };
    }
    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);
    function buildLeg(sideSign) {
      const hip = new THREE3.Group;
      hip.position.set(sideSign * 0.104, -0.05, 0);
      pelvis.add(hip);
      const thigh = new THREE3.Mesh(new THREE3.CylinderGeometry(0.092, 0.072, 0.405, 24), materials.navyTrousers);
      thigh.scale.set(0.98, 1, 1.05);
      thigh.position.set(0, -0.198, 0);
      hip.add(thigh);
      const thighCrease = new THREE3.Mesh(new THREE3.BoxGeometry(0.008, 0.36, 0.008), materials.navySeamDark);
      thighCrease.position.set(0, -0.198, 0.088);
      hip.add(thighCrease);
      const cargoPocket = new THREE3.Mesh(createRoundedPlateGeometry(0.028, 0.145, 0.118, 0.01, 0.004, 0.004), materials.navyTrousers);
      cargoPocket.position.set(sideSign * 0.082, -0.185, 0);
      cargoPocket.rotation.z = sideSign * 0.04;
      hip.add(cargoPocket);
      const cargoFlap = new THREE3.Mesh(createRoundedPlateGeometry(0.032, 0.038, 0.122, 0.006, 0.003, 0.003), materials.navySeamDark);
      cargoFlap.position.set(sideSign * 0.086, -0.128, 0);
      hip.add(cargoFlap);
      const knee = new THREE3.Group;
      knee.position.set(0, -0.395, 0);
      hip.add(knee);
      const kneeCap = new THREE3.Mesh(new THREE3.SphereGeometry(0.071, 20, 14), materials.navyTrousers);
      kneeCap.scale.set(0.96, 0.92, 1.02);
      knee.add(kneeCap);
      const shin = new THREE3.Mesh(new THREE3.CylinderGeometry(0.071, 0.064, 0.305, 22), materials.navyTrousers);
      shin.scale.set(0.96, 1, 1.02);
      shin.position.set(0, -0.15, -0.002);
      knee.add(shin);
      const shinCrease = new THREE3.Mesh(new THREE3.BoxGeometry(0.007, 0.27, 0.007), materials.navySeamDark);
      shinCrease.position.set(0, -0.15, 0.068);
      knee.add(shinCrease);
      const blousedFold = new THREE3.Mesh(new THREE3.TorusGeometry(0.06, 0.015, 10, 22), materials.navyTrousers);
      blousedFold.rotation.x = Math.PI / 2;
      blousedFold.scale.set(0.96, 1.06, 1);
      blousedFold.position.set(0, -0.272, -0.006);
      knee.add(blousedFold);
      const ankle = new THREE3.Group;
      ankle.position.set(0, -0.295, 0);
      knee.add(ankle);
      const boot = buildCombatBoot(materials);
      boot.rotation.y = sideSign * 0.09;
      ankle.add(boot);
      return { hip, knee, ankle };
    }
    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);
    const drawnPistol = new THREE3.Group;
    drawnPistol.visible = false;
    spine.add(drawnPistol);
    const pistolSlideMat = new THREE3.MeshStandardMaterial({
      color: 1974824,
      roughness: 0.34,
      metalness: 0.62
    });
    const pistolGripMat = new THREE3.MeshStandardMaterial({
      color: 1184791,
      roughness: 0.72,
      metalness: 0.08
    });
    const pScale = 1.15;
    const pSlide = new THREE3.Mesh(createRoundedPlateGeometry(0.028 * pScale, 0.032 * pScale, 0.185 * pScale, 0.004, 0.002, 0.002), pistolSlideMat);
    pSlide.position.set(0, 0.032 * pScale, 0.068 * pScale);
    drawnPistol.add(pSlide);
    const pFrame = new THREE3.Mesh(createRoundedPlateGeometry(0.025 * pScale, 0.02 * pScale, 0.165 * pScale, 0.004, 0.0015, 0.0015), pistolGripMat);
    pFrame.position.set(0, 0.012 * pScale, 0.06 * pScale);
    drawnPistol.add(pFrame);
    const pBarrel = new THREE3.Mesh(new THREE3.CylinderGeometry(0.0072 * pScale, 0.0072 * pScale, 0.028 * pScale, 12), materials.buckleSilver);
    pBarrel.rotation.x = Math.PI / 2;
    pBarrel.position.set(0, 0.03 * pScale, 0.162 * pScale);
    drawnPistol.add(pBarrel);
    const pGrip = new THREE3.Mesh(createRoundedPlateGeometry(0.028 * pScale, 0.105 * pScale, 0.044 * pScale, 0.006, 0.0025, 0.0025), pistolGripMat);
    pGrip.position.set(0, -0.028 * pScale, -0.002 * pScale);
    pGrip.rotation.x = -0.24;
    drawnPistol.add(pGrip);
    const pTriggerGuard = new THREE3.Mesh(new THREE3.BoxGeometry(0.012 * pScale, 0.024 * pScale, 0.042 * pScale), pistolGripMat);
    pTriggerGuard.position.set(0, -0.008 * pScale, 0.046 * pScale);
    drawnPistol.add(pTriggerGuard);
    const pFrontSight = new THREE3.Mesh(new THREE3.BoxGeometry(0.005 * pScale, 0.008 * pScale, 0.008 * pScale), pistolSlideMat);
    pFrontSight.position.set(0, 0.05 * pScale, 0.15 * pScale);
    drawnPistol.add(pFrontSight);
    const muzzleFlash = new THREE3.Group;
    muzzleFlash.position.set(0, 0.032 * pScale, 0.185 * pScale);
    muzzleFlash.visible = false;
    drawnPistol.add(muzzleFlash);
    const flashOuterMat = new THREE3.MeshBasicMaterial({
      color: 16747546,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE3.AdditiveBlending,
      side: THREE3.DoubleSide
    });
    const flashCoreMat = new THREE3.MeshBasicMaterial({
      color: 16774584,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      blending: THREE3.AdditiveBlending,
      side: THREE3.DoubleSide
    });
    const flashCone = new THREE3.Mesh(new THREE3.ConeGeometry(0.048, 0.17, 10), flashOuterMat);
    flashCone.rotation.x = Math.PI / 2;
    flashCone.position.z = 0.082;
    muzzleFlash.add(flashCone);
    const flashCore = new THREE3.Mesh(new THREE3.SphereGeometry(0.036, 12, 10), flashCoreMat);
    flashCore.scale.set(1, 1, 1.6);
    flashCore.position.z = 0.025;
    muzzleFlash.add(flashCore);
    for (let i = 0;i < 4; i++) {
      const spike = new THREE3.Mesh(new THREE3.PlaneGeometry(0.032, 0.19), flashOuterMat);
      spike.rotation.z = i * Math.PI / 4;
      spike.position.z = 0.02;
      muzzleFlash.add(spike);
    }
    setShadowFlags(root);
    muzzleFlash.traverse((obj) => {
      obj.castShadow = false;
      obj.receiveShadow = false;
    });
    const rig = {
      pelvis,
      spine,
      chestBreath,
      headGroup,
      leftShoulder: leftArm.shoulder,
      leftElbow: leftArm.elbow,
      rightShoulder: rightArm.shoulder,
      rightElbow: rightArm.elbow,
      leftHip: leftLeg.hip,
      leftKnee: leftLeg.knee,
      leftAnkle: leftLeg.ankle,
      rightHip: rightLeg.hip,
      rightKnee: rightLeg.knee,
      rightAnkle: rightLeg.ankle,
      holsteredPistol,
      drawnPistol,
      muzzleFlash
    };
    const _rightHandTarget = new THREE3.Vector3;
    const _leftHandTarget = new THREE3.Vector3;
    const _rightPole = new THREE3.Vector3(-0.62, -1, -0.35);
    const _leftPole = new THREE3.Vector3(0.62, -1, -0.35);
    const _holsterPosInSpine = new THREE3.Vector3(-0.2, -0.02, 0.03);
    const _aimPosInSpine = new THREE3.Vector3(0, 0.376, 0.482);
    const _qWalkL = new THREE3.Quaternion;
    const _qWalkR = new THREE3.Quaternion;
    const _qAimL = new THREE3.Quaternion;
    const _qAimR = new THREE3.Quaternion;
    const _qWalkHead = new THREE3.Quaternion;
    const _qAimHead = new THREE3.Quaternion;
    const _qCur = new THREE3.Quaternion;
    const WALK_STRIDE_HALF = 0.255;
    const WALK_LIFT_HEIGHT = 0.142;
    const WALK_CYCLES_PER_SEC = 0.96;
    const AUTO_LOOP_DUR = 9;
    const AUTO_WALK_END = 4;
    const AUTO_AIM_START = 4.7;
    const AUTO_AIM_END = 7.7;
    const AIM_YAW = 0.5;
    const SHOT_PERIOD = 0.8;
    let autoTime = 0;
    let walkCycle = 0.24;
    let aimSeqTime = 0;
    let aimBlend = 0;
    let lastPhase = "WALK";
    const evaluateAimRecoil = (tShot, allowFlash) => {
      const phaseInShot = (tShot % SHOT_PERIOD + SHOT_PERIOD) % SHOT_PERIOD;
      let recoil = 0;
      let flash = 0;
      if (phaseInShot < 0.48) {
        recoil = phaseInShot < 0.055 ? smoothstep01(phaseInShot / 0.055) : Math.pow(1 - (phaseInShot - 0.055) / 0.425, 2.2);
      }
      if (allowFlash && phaseInShot < 0.11) {
        flash = 1 - phaseInShot / 0.11;
      }
      return { recoil, flash };
    };
    const applyWalkAndBlendPose = (walkP, blend, tAim, isFiringWindow) => {
      const s = smoothstep01(blend);
      const walkWeight = 1 - s;
      const fL = evalGaitFoot(walkP, WALK_STRIDE_HALF, WALK_LIFT_HEIGHT);
      const fR = evalGaitFoot(walkP + 0.5, WALK_STRIDE_HALF, WALK_LIFT_HEIGHT);
      const walkPelvisY = 0.892 - 0.02 * Math.cos(walkP * Math.PI * 4);
      const walkPelvisX = -Math.sin(walkP * Math.PI * 2) * 0.022;
      const walkHipYaw = Math.cos(walkP * Math.PI * 2) * 0.095;
      const walkHipRoll = Math.sin(walkP * Math.PI * 2) * 0.036;
      const aimPelvisY = 0.865;
      const aimPelvisX = -0.015;
      const leftStanceZ = 0.21;
      const rightStanceZ = -0.18;
      root.rotation.y = AIM_YAW * s;
      const pelvisY = THREE3.MathUtils.lerp(walkPelvisY, aimPelvisY, s);
      rig.pelvis.position.set(THREE3.MathUtils.lerp(walkPelvisX, aimPelvisX, s), pelvisY, 0);
      rig.pelvis.rotation.set(0, walkHipYaw * walkWeight, walkHipRoll * walkWeight);
      const hipWorldY = pelvisY - 0.05;
      const lFootZ = THREE3.MathUtils.lerp(fL.z, leftStanceZ, s);
      const rFootZ = THREE3.MathUtils.lerp(fR.z, rightStanceZ, s);
      const lClearY = THREE3.MathUtils.lerp(fL.clearY, 0, s);
      const rClearY = THREE3.MathUtils.lerp(fR.clearY, 0, s);
      const lPitch = THREE3.MathUtils.lerp(fL.pitch, 0, s);
      const rPitch = THREE3.MathUtils.lerp(fR.pitch, 0, s);
      solveLegIK(rig.leftHip, rig.leftKnee, rig.leftAnkle, hipWorldY, lFootZ, lClearY, lPitch, 0.05 * s);
      solveLegIK(rig.rightHip, rig.rightKnee, rig.rightAnkle, hipWorldY, rFootZ, rClearY, rPitch, -0.05 * s);
      const { recoil, flash } = isFiringWindow && s > 0.92 ? evaluateAimRecoil(tAim, true) : { recoil: 0, flash: 0 };
      const walkSpineX = 0.075 + Math.abs(Math.sin(walkP * Math.PI * 2)) * 0.02;
      const walkSpineY = -walkHipYaw * 0.92;
      const walkSpineZ = -walkHipRoll * 0.72;
      rig.spine.rotation.set(THREE3.MathUtils.lerp(walkSpineX, 0.055 - recoil * 0.075, s), THREE3.MathUtils.lerp(walkSpineY, 0.04, s), THREE3.MathUtils.lerp(walkSpineZ, 0, s));
      const breath = (Math.sin(walkP * Math.PI * 2) + 1) * 0.5;
      rig.chestBreath.scale.set(1 + breath * 0.006 * walkWeight, 1 + breath * 0.008, 1 + breath * 0.015);
      _qWalkHead.setFromEuler(_eTmp.set(-0.04, -walkSpineY * 0.45, 0));
      _qAimHead.setFromEuler(_eTmp.set(-0.04 + recoil * 0.045, -0.04, 0));
      rig.headGroup.quaternion.copy(_qWalkHead).slerp(_qAimHead, s);
      const armWave = Math.cos(walkP * Math.PI * 2);
      const armAmp = 0.58;
      _qWalkL.setFromEuler(_eTmp.set(armWave * armAmp, 0, 0.21));
      _qWalkR.setFromEuler(_eTmp.set(-armWave * armAmp, 0, -0.21));
      const walkElbowL = -(0.3 + Math.max(0, -armWave) * 0.56);
      const walkElbowR = -(0.3 + Math.max(0, armWave) * 0.56);
      if (s < 0.02) {
        rig.holsteredPistol.visible = true;
        rig.drawnPistol.visible = false;
        rig.muzzleFlash.visible = false;
        rig.leftShoulder.quaternion.copy(_qWalkL);
        rig.rightShoulder.quaternion.copy(_qWalkR);
        rig.leftElbow.rotation.set(walkElbowL, 0, 0);
        rig.rightElbow.rotation.set(walkElbowR, 0, 0);
        return "WALK";
      }
      if (s < 0.36) {
        const d = smoothstep01((s - 0.02) / 0.34);
        rig.holsteredPistol.visible = true;
        rig.drawnPistol.visible = false;
        rig.muzzleFlash.visible = false;
        _rightHandTarget.set(THREE3.MathUtils.lerp(-0.28, _holsterPosInSpine.x, d), THREE3.MathUtils.lerp(-0.14, _holsterPosInSpine.y, d), THREE3.MathUtils.lerp(0.02, _holsterPosInSpine.z, d));
        solveArmIK(rig.rightShoulder, rig.rightElbow, _rightHandTarget, _rightPole, _qAimR);
        const aimElbowR = rig.rightElbow.rotation.x;
        _leftHandTarget.set(THREE3.MathUtils.lerp(0.28, 0.16, d), THREE3.MathUtils.lerp(-0.12, 0.12, d), THREE3.MathUtils.lerp(0.02, 0.25, d));
        solveArmIK(rig.leftShoulder, rig.leftElbow, _leftHandTarget, _leftPole, _qAimL);
        const aimElbowL = rig.leftElbow.rotation.x;
        rig.rightShoulder.quaternion.copy(_qWalkR).slerp(_qAimR, d);
        rig.leftShoulder.quaternion.copy(_qWalkL).slerp(_qAimL, d);
        rig.rightElbow.rotation.set(THREE3.MathUtils.lerp(walkElbowR, aimElbowR, d), 0, 0);
        rig.leftElbow.rotation.set(THREE3.MathUtils.lerp(walkElbowL, aimElbowL, d), 0, 0);
        return "WALK";
      }
      const d = smoothstep01((s - 0.36) / 0.64);
      rig.holsteredPistol.visible = false;
      rig.drawnPistol.visible = true;
      const aimBreath = Math.sin(tAim * 2.1) * 0.004;
      const gx = _aimPosInSpine.x;
      const gy = _aimPosInSpine.y + recoil * 0.058 + aimBreath;
      const gz = _aimPosInSpine.z - recoil * 0.052;
      _rightHandTarget.set(THREE3.MathUtils.lerp(_holsterPosInSpine.x, gx, d), THREE3.MathUtils.lerp(_holsterPosInSpine.y, gy, d), THREE3.MathUtils.lerp(_holsterPosInSpine.z, gz, d));
      _leftHandTarget.set(THREE3.MathUtils.lerp(0.16, gx + 0.015, d), THREE3.MathUtils.lerp(0.12, gy - 0.008, d), THREE3.MathUtils.lerp(0.25, gz - 0.008, d));
      solveArmIK(rig.rightShoulder, rig.rightElbow, _rightHandTarget, _rightPole, _qCur);
      solveArmIK(rig.leftShoulder, rig.leftElbow, _leftHandTarget, _leftPole, _qCur);
      rig.drawnPistol.position.copy(_rightHandTarget);
      rig.drawnPistol.rotation.set(THREE3.MathUtils.lerp(0.42, -recoil * 0.36, d), 0, 0);
      if (flash > 0.02) {
        rig.muzzleFlash.visible = true;
        const fScale = 0.75 + flash * 0.85;
        rig.muzzleFlash.scale.set(fScale, fScale, fScale * 1.15);
        rig.muzzleFlash.rotation.z = tAim * 23;
        flashOuterMat.opacity = Math.min(1, flash * 1.2);
        flashCoreMat.opacity = Math.min(1, flash * 1.4);
      } else {
        rig.muzzleFlash.visible = false;
      }
      return s > 0.55 ? "AIM / SHOOT" : "WALK";
    };
    const advance = (dt, mode, paused) => {
      const safeDt = paused ? 0 : Math.min(Math.max(dt, 0), 0.1);
      let targetBlend = 0;
      let isFiringWindow = false;
      if (mode === "AUTO") {
        autoTime = (autoTime + safeDt) % AUTO_LOOP_DUR;
        if (autoTime < AUTO_WALK_END) {
          targetBlend = 0;
          isFiringWindow = false;
          if (!paused)
            walkCycle = (walkCycle + safeDt * WALK_CYCLES_PER_SEC) % 1;
        } else if (autoTime < AUTO_AIM_START) {
          targetBlend = (autoTime - AUTO_WALK_END) / (AUTO_AIM_START - AUTO_WALK_END);
          isFiringWindow = false;
          aimSeqTime = 0.62;
        } else if (autoTime < AUTO_AIM_END) {
          targetBlend = 1;
          isFiringWindow = true;
          if (!paused)
            aimSeqTime += safeDt;
        } else {
          targetBlend = 1 - (autoTime - AUTO_AIM_END) / (AUTO_LOOP_DUR - AUTO_AIM_END);
          isFiringWindow = false;
        }
        const autoSpeed = 3.2;
        aimBlend = THREE3.MathUtils.damp(aimBlend, targetBlend, autoSpeed * 2.2, safeDt);
      } else if (mode === "WALK") {
        targetBlend = 0;
        isFiringWindow = false;
        if (!paused) {
          walkCycle = (walkCycle + safeDt * WALK_CYCLES_PER_SEC) % 1;
          aimBlend = Math.max(0, aimBlend - safeDt * 1.65);
        }
      } else {
        targetBlend = 1;
        isFiringWindow = true;
        if (!paused) {
          aimBlend = Math.min(1, aimBlend + safeDt * 1.85);
          if (aimBlend > 0.92) {
            aimSeqTime += safeDt;
          }
        }
      }
      lastPhase = applyWalkAndBlendPose(walkCycle, aimBlend, aimSeqTime, isFiringWindow);
      return lastPhase;
    };
    advance(0, "AUTO", true);
    const dispose = () => {
      const geometries = new Set;
      root.traverse((obj) => {
        if (obj.isMesh) {
          const mesh = obj;
          if (mesh.geometry) {
            geometries.add(mesh.geometry);
          }
        }
      });
      for (const geo of geometries) {
        geo.dispose();
      }
      pistolSlideMat.dispose();
      pistolGripMat.dispose();
      flashOuterMat.dispose();
      flashCoreMat.dispose();
      materials.dispose();
      textures.dispose();
    };
    return { root, rig, textures, materials, advance, dispose };
  }

  // assets-src/entry.ts
  window.PZAssetBuilders = window.PZAssetBuilders || {};
  window.PZAssetBuilders["mp-officer"] = createMilitaryPoliceOfficer;
})();
