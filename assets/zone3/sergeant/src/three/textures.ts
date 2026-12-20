import * as THREE from 'three';

export interface SergeantTextures {
  camoColor: THREE.CanvasTexture;
  camoBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  muzzleFlash: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic PRNG so the woodland camo pattern is identical every load. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawCamoBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation: number,
  color: string,
  rand: () => number,
  size: number,
) {
  const lobes = 7;
  const pts: Array<{ px: number; py: number }> = [];
  for (let i = 0; i < lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2;
    const radMod = 0.68 + rand() * 0.62;
    const lx = Math.cos(angle) * rx * radMod;
    const ly = Math.sin(angle) * ry * radMod;
    pts.push({
      px: lx * Math.cos(rotation) - ly * Math.sin(rotation),
      py: lx * Math.sin(rotation) + ly * Math.cos(rotation),
    });
  }

  // Tile across edges so the canvas wraps seamlessly in U and V.
  for (const ox of [-size, 0, size]) {
    for (const oy of [-size, 0, size]) {
      const cx = x + ox;
      const cy = y + oy;
      if (cx < -rx * 2.2 || cx > size + rx * 2.2 || cy < -ry * 2.2 || cy > size + ry * 2.2) {
        continue;
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      const firstMidX = (pts[pts.length - 1].px + pts[0].px) * 0.5 + cx;
      const firstMidY = (pts[pts.length - 1].py + pts[0].py) * 0.5 + cy;
      ctx.moveTo(firstMidX, firstMidY);
      for (let i = 0; i < pts.length; i++) {
        const curr = pts[i];
        const next = pts[(i + 1) % pts.length];
        const midX = (curr.px + next.px) * 0.5 + cx;
        const midY = (curr.py + next.py) * 0.5 + cy;
        ctx.quadraticCurveTo(curr.px + cx, curr.py + cy, midX, midY);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
}

function createCamoColorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(42071);

  // Base woodland olive-green field
  ctx.fillStyle = '#4e5d38';
  ctx.fillRect(0, 0, size, size);

  // Large olive & khaki-green washes
  for (let i = 0; i < 28; i++) {
    drawCamoBlob(
      ctx,
      rand() * size,
      rand() * size,
      44 + rand() * 52,
      26 + rand() * 34,
      rand() * Math.PI,
      i % 2 === 0 ? '#657145' : '#3d4c2a',
      rand,
      size,
    );
  }

  // Earth brown woodland blotches
  for (let i = 0; i < 32; i++) {
    drawCamoBlob(
      ctx,
      rand() * size,
      rand() * size,
      36 + rand() * 44,
      20 + rand() * 28,
      rand() * Math.PI,
      i % 3 === 0 ? '#6b4f35' : '#563e29',
      rand,
      size,
    );
  }

  // Crisp charcoal-black organic camo streaks
  for (let i = 0; i < 26; i++) {
    drawCamoBlob(
      ctx,
      rand() * size,
      rand() * size,
      26 + rand() * 38,
      14 + rand() * 22,
      rand() * Math.PI,
      '#1e221b',
      rand,
      size,
    );
  }

  // Subtle muted tan highlights for readability on light studio backdrop
  for (let i = 0; i < 16; i++) {
    drawCamoBlob(
      ctx,
      rand() * size,
      rand() * size,
      20 + rand() * 26,
      12 + rand() * 18,
      rand() * Math.PI,
      '#807a56',
      rand,
      size,
    );
  }

  // Subtle ripstop cotton weave grid
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 1;
  for (let p = 0; p < size; p += 16) {
    ctx.beginPath();
    ctx.moveTo(p + 0.5, 0);
    ctx.lineTo(p + 0.5, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p + 0.5);
    ctx.lineTo(size, p + 0.5);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.15, 1.15);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createCamoBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(99173);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle fabric grain variation
  const img = ctx.getImageData(0, 0, size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const twill = ((x + y) % 4 === 0 ? 10 : -6) + (rand() - 0.5) * 18;
      const ripstop = x % 16 === 0 || y % 16 === 0 ? 14 : 0;
      const v = Math.max(0, Math.min(255, 128 + twill + ripstop));
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  // Leave data map in linear space (NoColorSpace).
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 2.5);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5,
  );
  grad.addColorStop(0.0, 'rgba(20, 24, 28, 0.52)');
  grad.addColorStop(0.32, 'rgba(20, 24, 28, 0.28)');
  grad.addColorStop(0.65, 'rgba(20, 24, 28, 0.08)');
  grad.addColorStop(1.0, 'rgba(20, 24, 28, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createMuzzleFlashTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size * 0.5;
  const cy = size * 0.5;

  // Soft outer orange halo
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
  halo.addColorStop(0.0, 'rgba(255, 250, 210, 1.0)');
  halo.addColorStop(0.22, 'rgba(255, 200, 75, 0.92)');
  halo.addColorStop(0.55, 'rgba(255, 110, 20, 0.45)');
  halo.addColorStop(1.0, 'rgba(255, 70, 0, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Star spikes
  ctx.save();
  ctx.translate(cx, cy);
  const spikes = 6;
  for (let i = 0; i < spikes; i++) {
    ctx.rotate((Math.PI * 2) / spikes);
    const spikeGrad = ctx.createLinearGradient(0, 0, size * 0.46, 0);
    spikeGrad.addColorStop(0.0, 'rgba(255, 255, 235, 0.95)');
    spikeGrad.addColorStop(0.45, 'rgba(255, 185, 55, 0.65)');
    spikeGrad.addColorStop(1.0, 'rgba(255, 100, 10, 0.0)');
    ctx.fillStyle = spikeGrad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(size * 0.46, 0);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createSergeantTextures(maxAnisotropy: number): SergeantTextures {
  const safeAniso = Math.max(1, maxAnisotropy);
  const camoColor = createCamoColorTexture(safeAniso);
  const camoBump = createCamoBumpTexture(safeAniso);
  const contactShadow = createContactShadowTexture();
  const muzzleFlash = createMuzzleFlashTexture();

  return {
    camoColor,
    camoBump,
    contactShadow,
    muzzleFlash,
    dispose: () => {
      camoColor.dispose();
      camoBump.dispose();
      contactShadow.dispose();
      muzzleFlash.dispose();
    },
  };
}
