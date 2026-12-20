import * as THREE from 'three';

export interface ProceduralTextureSet {
  camoJacketMap: THREE.CanvasTexture;
  camoPantsMap: THREE.CanvasTexture;
  camoCapMap: THREE.CanvasTexture;
  fabricBumpMap: THREE.CanvasTexture;
  groundDiscMap: THREE.CanvasTexture;
  groundRoughnessMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  muzzleStarMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic PRNG (Mulberry32) so camouflage patterns are crisp and repeatable. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw an organic multi-lobed woodland camouflage blotch wrapped seamlessly across edges. */
function drawWrappedBlotch(
  ctx: CanvasRenderingContext2D,
  size: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  color: string,
  rng: () => number
): void {
  const lobes = 7 + Math.floor(rng() * 5);
  const points: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2;
    const radiusScale = 0.62 + rng() * 0.62;
    const lx = Math.cos(angle) * rx * radiusScale;
    const ly = Math.sin(angle) * ry * radiusScale;
    const cosR = Math.cos(rotation);
    const sinR = Math.sin(rotation);
    points.push({
      x: lx * cosR - ly * sinR,
      y: lx * sinR + ly * cosR,
    });
  }

  ctx.fillStyle = color;
  for (let ox = -1; ox <= 1; ox++) {
    for (let oy = -1; oy <= 1; oy++) {
      const px = cx + ox * size;
      const py = cy + oy * size;
      if (px < -rx * 2.2 || px > size + rx * 2.2 || py < -ry * 2.2 || py > size + ry * 2.2) {
        continue;
      }
      ctx.beginPath();
      const last = points[points.length - 1];
      const first = points[0];
      ctx.moveTo(px + (last.x + first.x) * 0.5, py + (last.y + first.y) * 0.5);
      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const next = points[(i + 1) % points.length];
        ctx.quadraticCurveTo(
          px + curr.x,
          py + curr.y,
          px + (curr.x + next.x) * 0.5,
          py + (curr.y + next.y) * 0.5
        );
      }
      ctx.closePath();
      ctx.fill();
    }
  }
}

function createCamoCanvas(size: number, seed: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(seed);

  // Base olive drab cloth field
  ctx.fillStyle = '#5e6b43';
  ctx.fillRect(0, 0, size, size);

  // Layered woodland palette: tan/khaki, warm brown, dark forest green, lighter olive
  const layers: Array<{ color: string; count: number; minR: number; maxR: number; stretch: number }> = [
    { color: '#8f845e', count: 26, minR: 34, maxR: 72, stretch: 1.55 }, // tan
    { color: '#4f3d28', count: 28, minR: 28, maxR: 62, stretch: 1.65 }, // earth brown
    { color: '#2b3922', count: 24, minR: 26, maxR: 58, stretch: 1.5 }, // dark forest green
    { color: '#727c51', count: 16, minR: 20, maxR: 46, stretch: 1.4 }, // mid olive highlight
    { color: '#242c1c', count: 18, minR: 16, maxR: 38, stretch: 1.8 }, // deep shadow green/charcoal
    { color: '#a09369', count: 14, minR: 14, maxR: 32, stretch: 1.6 }, // light khaki accent
  ];

  for (const layer of layers) {
    for (let i = 0; i < layer.count; i++) {
      const cx = rng() * size;
      const cy = rng() * size;
      const rx = layer.minR + rng() * (layer.maxR - layer.minR);
      const ry = rx / (0.85 + rng() * layer.stretch);
      const rotation = rng() * Math.PI;
      drawWrappedBlotch(ctx, size, cx, cy, rx, ry, rotation, layer.color, rng);
    }
  }

  // Subtle woven cotton grain & ripstop crosshatch so cloth reads as real fabric
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.065)';
  ctx.lineWidth = 1;
  const ripStep = 16;
  for (let i = 0; i < size; i += ripStep) {
    ctx.beginPath();
    ctx.moveTo(i + 0.5, 0);
    ctx.lineTo(i + 0.5, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i + 0.5);
    ctx.lineTo(size, i + 0.5);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let y = 0; y < size; y += 4) {
    for (let x = (y / 4) % 2 === 0 ? 0 : 2; x < size; x += 4) {
      ctx.fillRect(x, y, 2, 1);
    }
  }

  return canvas;
}

function createFabricBumpCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(99173);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Twill micro-weave
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const n = ((x + y) % 4 === 0 ? 18 : -16) + Math.floor((rng() - 0.5) * 14);
      const v = Math.max(0, Math.min(255, 128 + n));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Ripstop grid ridges
  ctx.strokeStyle = 'rgba(205, 205, 205, 0.45)';
  ctx.lineWidth = 1.5;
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

  return canvas;
}

function createGroundDiscCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size * 0.5;
  const cy = size * 0.5;
  const r = size * 0.5;
  const rng = createRng(4411);

  const grad = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  grad.addColorStop(0, '#c6cdd5');
  grad.addColorStop(0.55, '#b6bec7');
  grad.addColorStop(0.9, '#a5aeb8');
  grad.addColorStop(1, '#98a2ad');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle surface speckles (matte architectural concrete)
  for (let i = 0; i < 4800; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const shade = rng() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(20,28,36,0.04)';
    ctx.fillStyle = shade;
    ctx.fillRect(px, py, 2, 2);
  }

  // Delicate concentric studio turntable rings
  ctx.strokeStyle = 'rgba(30, 42, 54, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(30, 42, 54, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle degree ticks around outer ring
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const isMajor = i % 9 === 0;
    const innerR = r * (isMajor ? 0.83 : 0.855);
    const outerR = r * 0.88;
    ctx.strokeStyle = isMajor ? 'rgba(30, 42, 54, 0.28)' : 'rgba(30, 42, 54, 0.13)';
    ctx.lineWidth = isMajor ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.stroke();
  }

  // Forward direction crosshair cue at +Z (canvas bottom center)
  ctx.strokeStyle = 'rgba(40, 52, 66, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.12, cy);
  ctx.lineTo(cx + r * 0.12, cy);
  ctx.moveTo(cx, cy - r * 0.12);
  ctx.lineTo(cx, cy + r * 0.12);
  ctx.stroke();

  return canvas;
}

function createGroundRoughnessCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = createRng(7723);

  ctx.fillStyle = '#cfcfcf';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 3 + rng() * 14;
    const v = 185 + Math.floor(rng() * 55);
    ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

function createContactShadowCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size * 0.5;
  const cy = size * 0.5;

  const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.48);
  grad.addColorStop(0, 'rgba(18, 22, 26, 0.58)');
  grad.addColorStop(0.42, 'rgba(18, 22, 26, 0.28)');
  grad.addColorStop(0.75, 'rgba(18, 22, 26, 0.07)');
  grad.addColorStop(1, 'rgba(18, 22, 26, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return canvas;
}

function createMuzzleStarCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size * 0.5;
  const cy = size * 0.5;

  ctx.clearRect(0, 0, size, size);

  // Soft outer orange halo
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.48);
  halo.addColorStop(0, 'rgba(255, 250, 210, 1)');
  halo.addColorStop(0.18, 'rgba(255, 210, 75, 0.95)');
  halo.addColorStop(0.42, 'rgba(255, 118, 16, 0.55)');
  halo.addColorStop(0.78, 'rgba(255, 72, 0, 0.14)');
  halo.addColorStop(1, 'rgba(255, 50, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Sharp starburst rays (4 major + 4 minor)
  const drawRay = (angle: number, length: number, width: number, alpha: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const rg = ctx.createLinearGradient(0, 0, length, 0);
    rg.addColorStop(0, `rgba(255, 255, 230, ${alpha})`);
    rg.addColorStop(0.35, `rgba(255, 198, 54, ${alpha * 0.9})`);
    rg.addColorStop(0.75, `rgba(255, 96, 12, ${alpha * 0.45})`);
    rg.addColorStop(1, 'rgba(255, 60, 0, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, -width * 0.55);
    ctx.quadraticCurveTo(length * 0.45, -width * 0.18, length, 0);
    ctx.quadraticCurveTo(length * 0.45, width * 0.18, 0, width * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  for (let i = 0; i < 4; i++) {
    drawRay((i * Math.PI) / 2, size * 0.48, size * 0.11, 0.98);
  }
  for (let i = 0; i < 4; i++) {
    drawRay((i * Math.PI) / 2 + Math.PI / 4, size * 0.34, size * 0.08, 0.85);
  }

  // Hot white center core
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.12);
  core.addColorStop(0, 'rgba(255, 255, 255, 1)');
  core.addColorStop(0.7, 'rgba(255, 240, 175, 0.8)');
  core.addColorStop(1, 'rgba(255, 190, 60, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const camoCanvas = createCamoCanvas(512, 1337);

  const camoJacketMap = new THREE.CanvasTexture(camoCanvas);
  camoJacketMap.colorSpace = THREE.SRGBColorSpace;
  camoJacketMap.wrapS = THREE.RepeatWrapping;
  camoJacketMap.wrapT = THREE.RepeatWrapping;
  camoJacketMap.repeat.set(1.25, 1.25);
  camoJacketMap.anisotropy = maxAnisotropy;

  const camoPantsMap = new THREE.CanvasTexture(camoCanvas);
  camoPantsMap.colorSpace = THREE.SRGBColorSpace;
  camoPantsMap.wrapS = THREE.RepeatWrapping;
  camoPantsMap.wrapT = THREE.RepeatWrapping;
  camoPantsMap.repeat.set(1.05, 1.45);
  camoPantsMap.offset.set(0.32, 0.18);
  camoPantsMap.anisotropy = maxAnisotropy;

  const camoCapMap = new THREE.CanvasTexture(camoCanvas);
  camoCapMap.colorSpace = THREE.SRGBColorSpace;
  camoCapMap.wrapS = THREE.RepeatWrapping;
  camoCapMap.wrapT = THREE.RepeatWrapping;
  camoCapMap.repeat.set(0.85, 0.55);
  camoCapMap.offset.set(0.57, 0.41);
  camoCapMap.anisotropy = maxAnisotropy;

  const fabricBumpMap = new THREE.CanvasTexture(createFabricBumpCanvas(256));
  fabricBumpMap.wrapS = THREE.RepeatWrapping;
  fabricBumpMap.wrapT = THREE.RepeatWrapping;
  fabricBumpMap.repeat.set(4, 4);
  fabricBumpMap.anisotropy = maxAnisotropy;

  const groundDiscMap = new THREE.CanvasTexture(createGroundDiscCanvas(1024));
  groundDiscMap.colorSpace = THREE.SRGBColorSpace;
  groundDiscMap.anisotropy = maxAnisotropy;

  const groundRoughnessMap = new THREE.CanvasTexture(createGroundRoughnessCanvas(512));
  groundRoughnessMap.wrapS = THREE.RepeatWrapping;
  groundRoughnessMap.wrapT = THREE.RepeatWrapping;
  groundRoughnessMap.anisotropy = maxAnisotropy;

  const contactShadowMap = new THREE.CanvasTexture(createContactShadowCanvas(256));
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  const muzzleStarMap = new THREE.CanvasTexture(createMuzzleStarCanvas(256));
  muzzleStarMap.colorSpace = THREE.SRGBColorSpace;

  return {
    camoJacketMap,
    camoPantsMap,
    camoCapMap,
    fabricBumpMap,
    groundDiscMap,
    groundRoughnessMap,
    contactShadowMap,
    muzzleStarMap,
    dispose: () => {
      camoJacketMap.dispose();
      camoPantsMap.dispose();
      camoCapMap.dispose();
      fabricBumpMap.dispose();
      groundDiscMap.dispose();
      groundRoughnessMap.dispose();
      contactShadowMap.dispose();
      muzzleStarMap.dispose();
    },
  };
}
