import * as THREE from 'three';

export interface ProceduralTextureSet {
  camoMap: THREE.CanvasTexture;
  camoHatMap: THREE.CanvasTexture;
  fabricBumpMap: THREE.CanvasTexture;
  shirtMap: THREE.CanvasTexture;
  shirtBumpMap: THREE.CanvasTexture;
  leatherBumpMap: THREE.CanvasTexture;
  groundDiscMap: THREE.CanvasTexture;
  groundBumpMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic PRNG (Mulberry32) so camo pattern is crisp and consistent. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draws a smooth organic camouflage blotch path centered at (cx, cy). */
function drawOrganicBlotch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  rng: () => number,
  color: string,
): void {
  const points = 9 + Math.floor(rng() * 5);
  const verts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const wobble = 0.62 + rng() * 0.68;
    const px = Math.cos(angle) * rx * wobble;
    const py = Math.sin(angle) * ry * wobble;
    verts.push({ x: px, y: py });
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();

  const last = verts[verts.length - 1];
  const first = verts[0];
  ctx.moveTo((last.x + first.x) * 0.5, (last.y + first.y) * 0.5);

  for (let i = 0; i < verts.length; i++) {
    const curr = verts[i];
    const next = verts[(i + 1) % verts.length];
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Draws a wrapped seamless blotch across tile boundaries. */
function drawTiledBlotch(
  ctx: CanvasRenderingContext2D,
  size: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  rng: () => number,
  color: string,
): void {
  // Capture shape seed locally by generating identical relative vertices via sub-rng
  const shapeSeed = Math.floor(rng() * 0xffffffff);
  for (let ox = -1; ox <= 1; ox++) {
    for (let oy = -1; oy <= 1; oy++) {
      const tx = cx + ox * size;
      const ty = cy + oy * size;
      if (tx + rx * 1.4 < 0 || tx - rx * 1.4 > size || ty + ry * 1.4 < 0 || ty - ry * 1.4 > size) {
        continue;
      }
      drawOrganicBlotch(ctx, tx, ty, rx, ry, rotation, createRng(shapeSeed), color);
    }
  }
}

/** Generates a seamless woodland camouflage canvas texture (olive, tan, brown, dark green). */
function generateCamoCanvas(size: number, seed: number, repeatX: number, repeatY: number, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(seed);

  // Base olive drab tone
  ctx.fillStyle = '#5c6640';
  ctx.fillRect(0, 0, size, size);

  // Layered blotches: tan, earth brown, dark forest green, secondary olive accents
  const layers: Array<{ color: string; count: number; minR: number; maxR: number; aspectMin: number; aspectMax: number }> = [
    { color: '#b59f74', count: 28, minR: size * 0.06, maxR: size * 0.14, aspectMin: 0.48, aspectMax: 0.85 }, // tan
    { color: '#6b4d34', count: 30, minR: size * 0.055, maxR: size * 0.13, aspectMin: 0.42, aspectMax: 0.8 },  // brown
    { color: '#4d5833', count: 20, minR: size * 0.05, maxR: size * 0.11, aspectMin: 0.5, aspectMax: 0.85 },   // olive variation
    { color: '#2f3a23', count: 26, minR: size * 0.04, maxR: size * 0.1, aspectMin: 0.38, aspectMax: 0.72 },   // dark green
    { color: '#c1ac82', count: 14, minR: size * 0.025, maxR: size * 0.06, aspectMin: 0.5, aspectMax: 0.85 },  // light tan flecks
    { color: '#583d28', count: 14, minR: size * 0.025, maxR: size * 0.06, aspectMin: 0.45, aspectMax: 0.8 },  // deep brown flecks
  ];

  for (const layer of layers) {
    for (let i = 0; i < layer.count; i++) {
      const cx = rng() * size;
      const cy = rng() * size;
      const rx = layer.minR + rng() * (layer.maxR - layer.minR);
      const ry = rx * (layer.aspectMin + rng() * (layer.aspectMax - layer.aspectMin));
      const rot = rng() * Math.PI * 2;
      drawTiledBlotch(ctx, size, cx, cy, rx, ry, rot, rng, layer.color);
    }
  }

  // Subtle ripstop cotton crosshatch weave overlay
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.055)';
  ctx.lineWidth = 1;
  const gridStep = 16;
  for (let i = 0; i < size; i += gridStep) {
    ctx.beginPath();
    ctx.moveTo(i + 0.5, 0);
    ctx.lineTo(i + 0.5, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i + 0.5);
    ctx.lineTo(size, i + 0.5);
    ctx.stroke();
  }

  // Fine subtle twill micro-grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const grain = (rng() - 0.5) * 10;
    d[i] = Math.min(255, Math.max(0, d[i] + grain));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + grain));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + grain));
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/** Generates a subtle ripstop twill fabric bump map (linear space). */
function generateRipstopBumpMap(size: number, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(9182);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Diagonal twill lines
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }

  // Ripstop reinforcement grid
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * 16;
    const v = Math.min(255, Math.max(0, d[i] + n));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/** Generates a plain tan/khaki cotton jersey shirt texture (NO camouflage). */
function generateShirtTextures(size: number, maxAnisotropy: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;
  const rng = createRng(4410);

  // Plain tan/khaki cotton base
  ctx.fillStyle = '#c5ad86';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const knit = Math.sin(x * 1.15) * 2.2 + Math.sin(y * 1.6) * 1.6;
      const noise = (rng() - 0.5) * 5.0;
      const delta = knit + noise;
      d[idx] = Math.min(255, Math.max(0, d[idx] + delta));
      d[idx + 1] = Math.min(255, Math.max(0, d[idx + 1] + delta));
      d[idx + 2] = Math.min(255, Math.max(0, d[idx + 2] + delta * 0.9));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  // Fine jersey knit bump
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bData = bCtx.createImageData(size, size);
  const bd = bData.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const v = Math.min(255, Math.max(0, 128 + Math.sin(x * 1.55) * 26 + Math.cos(y * 1.55) * 22 + (rng() - 0.5) * 14));
      bd[idx] = v;
      bd[idx + 1] = v;
      bd[idx + 2] = v;
      bd[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bData, 0, 0);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 4);
  bump.anisotropy = maxAnisotropy;
  bump.needsUpdate = true;

  return { map, bump };
}

/** Generates a subtle pebbled grain leather bump texture for the brown boots. */
function generateLeatherBumpMap(size: number, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(7721);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1.2 + rng() * 2.8;
    const shade = 95 + Math.floor(rng() * 75);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Generates a crisp, neutral studio concrete/turntable disc surface with subtle calibration rings. */
function generateGroundDiscTextures(size: number, maxAnisotropy: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(3059);
  const c = size * 0.5;

  // Soft warm-cool studio stone radial gradient
  const grad = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.5);
  grad.addColorStop(0, '#cfd5d9');
  grad.addColorStop(0.68, '#c2c9ce');
  grad.addColorStop(0.94, '#b3bbc2');
  grad.addColorStop(1, '#9fa8b0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric architectural rings to give clear spatial cue during walking/orbiting
  const ringRadii = [0.22, 0.36, 0.455, 0.482];
  ctx.strokeStyle = 'rgba(52, 62, 70, 0.14)';
  ctx.lineWidth = 2;
  for (const rFrac of ringRadii) {
    ctx.beginPath();
    ctx.arc(c, c, size * rFrac, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Faint radial tick marks near the outer rim
  ctx.strokeStyle = 'rgba(52, 62, 70, 0.12)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const inner = i % 3 === 0 ? size * 0.44 : size * 0.462;
    const outer = size * 0.48;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
    ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
    ctx.stroke();
  }

  // Subtle fine stone speckle
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const grain = (rng() - 0.5) * 6;
    d[i] = Math.min(255, Math.max(0, d[i] + grain));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + grain));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + grain));
  }
  ctx.putImageData(imgData, 0, 0);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  // Gentle micro-bump for concrete matte feel
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bData = bCtx.createImageData(256, 256);
  for (let i = 0; i < bData.data.length; i += 4) {
    const v = 120 + Math.floor(rng() * 18);
    bData.data[i] = v;
    bData.data[i + 1] = v;
    bData.data[i + 2] = v;
    bData.data[i + 3] = 255;
  }
  bCtx.putImageData(bData, 0, 0);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 4);
  bump.anisotropy = maxAnisotropy;
  bump.needsUpdate = true;

  return { map, bump };
}

/** Generates a soft radial alpha shadow gradient for grounding beneath the boots. */
function generateContactShadowTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size * 0.5;

  const grad = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.5);
  grad.addColorStop(0, 'rgba(28, 34, 38, 0.52)');
  grad.addColorStop(0.45, 'rgba(28, 34, 38, 0.24)');
  grad.addColorStop(0.75, 'rgba(28, 34, 38, 0.06)');
  grad.addColorStop(1, 'rgba(28, 34, 38, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const camoMap = generateCamoCanvas(512, 202612, 1.35, 1.5, maxAnisotropy);
  const camoHatMap = generateCamoCanvas(512, 202699, 1.4, 0.75, maxAnisotropy);
  const fabricBumpMap = generateRipstopBumpMap(256, maxAnisotropy);
  const shirt = generateShirtTextures(256, maxAnisotropy);
  const leatherBumpMap = generateLeatherBumpMap(256, maxAnisotropy);
  const ground = generateGroundDiscTextures(1024, maxAnisotropy);
  const contactShadowMap = generateContactShadowTexture(256);

  return {
    camoMap,
    camoHatMap,
    fabricBumpMap,
    shirtMap: shirt.map,
    shirtBumpMap: shirt.bump,
    leatherBumpMap,
    groundDiscMap: ground.map,
    groundBumpMap: ground.bump,
    contactShadowMap,
    dispose: () => {
      camoMap.dispose();
      camoHatMap.dispose();
      fabricBumpMap.dispose();
      shirt.map.dispose();
      shirt.bump.dispose();
      leatherBumpMap.dispose();
      ground.map.dispose();
      ground.bump.dispose();
      contactShadowMap.dispose();
    },
  };
}
