import * as THREE from 'three';

export interface ProceduralTextureSet {
  navyFabricMap: THREE.CanvasTexture;
  navyFabricBump: THREE.CanvasTexture;
  navyTrouserMap: THREE.CanvasTexture;
  vestNylonMap: THREE.CanvasTexture;
  vestNylonBump: THREE.CanvasTexture;
  vestFrontMpPatch: THREE.CanvasTexture;
  vestBackMpPatch: THREE.CanvasTexture;
  capMpPatch: THREE.CanvasTexture;
  sleeveMpPatch: THREE.CanvasTexture;
  capFabricMap: THREE.CanvasTexture;
  skinMap: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  rubberSoleBump: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  eyeIrisMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  return [canvas, ctx];
}

/** Deterministic pseudo-random generator so textures look consistent every load. */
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

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function drawTwillFabric(
  baseColor: string,
  darkTone: string,
  lightTone: string,
  seed: number,
  addCreaseShadows: boolean,
): { color: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const size = 256;
  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = mulberry32(seed);

  ctxC.fillStyle = baseColor;
  ctxC.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Diagonal uniform twill weave lines
  ctxC.lineWidth = 1;
  ctxB.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 4) {
    ctxC.strokeStyle = i % 8 === 0 ? lightTone : darkTone;
    ctxC.beginPath();
    ctxC.moveTo(i, 0);
    ctxC.lineTo(i + size, size);
    ctxC.stroke();

    ctxB.strokeStyle = i % 8 === 0 ? 'rgba(205,205,205,0.28)' : 'rgba(65,65,65,0.28)';
    ctxB.beginPath();
    ctxB.moveTo(i, 0);
    ctxB.lineTo(i + size, size);
    ctxB.stroke();
  }

  // Subtle cross-thread micro grain
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 3;
    const bright = rand() > 0.5;
    ctxC.fillStyle = bright ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctxC.fillRect(x, y, w, 1);
    ctxB.fillStyle = bright ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctxB.fillRect(x, y, w, 1);
  }

  if (addCreaseShadows) {
    const grad = ctxC.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0.0, 'rgba(0,0,0,0.08)');
    grad.addColorStop(0.24, 'rgba(255,255,255,0.03)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.06)');
    grad.addColorStop(0.76, 'rgba(255,255,255,0.03)');
    grad.addColorStop(1.0, 'rgba(0,0,0,0.08)');
    ctxC.fillStyle = grad;
    ctxC.fillRect(0, 0, size, size);

    // Horizontal subtle knee/fold shadow bands
    for (let y = 24; y < size; y += 52) {
      const fGrad = ctxC.createLinearGradient(0, y - 10, 0, y + 10);
      fGrad.addColorStop(0, 'rgba(0,0,0,0)');
      fGrad.addColorStop(0.5, 'rgba(0,0,0,0.09)');
      fGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctxC.fillStyle = fGrad;
      ctxC.fillRect(0, y - 10, size, 20);
    }
  }

  return { color: cColor, bump: cBump };
}

function drawBallisticNylon(): { color: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const size = 256;
  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const rand = mulberry32(4207);

  // Neutral matte tactical black (slight charcoal so form reads clearly against deep navy)
  ctxC.fillStyle = '#121315';
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#787878';
  ctxB.fillRect(0, 0, size, size);

  // Basket-weave Cordura pattern
  const step = 4;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const odd = ((x / step) + (y / step)) % 2 === 0;
      const jitter = (rand() - 0.5) * 8;
      if (odd) {
        ctxC.fillStyle = `rgba(255,255,255,${0.032 + Math.max(0, jitter * 0.002)})`;
        ctxB.fillStyle = 'rgba(215,215,215,0.45)';
      } else {
        ctxC.fillStyle = 'rgba(0,0,0,0.12)';
        ctxB.fillStyle = 'rgba(65,65,65,0.45)';
      }
      ctxC.fillRect(x, y, step - 0.5, step - 0.5);
      ctxB.fillRect(x, y, step - 0.5, step - 0.5);
    }
  }

  return { color: cColor, bump: cBump };
}

function drawMpPatch(
  width: number,
  height: number,
  bgHex: string,
  fontSize: number,
  letterSpacingRatio: number,
  borderWidth: number,
  borderColor: string,
  includeLoopTexture: boolean,
): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(width, height);
  const rand = mulberry32(991);

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);

  if (includeLoopTexture) {
    // Subtle tactical matte loop/Cordura texture behind lettering
    for (let i = 0; i < 3200; i++) {
      const x = rand() * width;
      const y = rand() * height;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Subtle stitched outer border inset
  if (borderWidth > 0) {
    const inset = Math.round(height * 0.055);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

    ctx.save();
    ctx.setLineDash([Math.max(4, borderWidth * 2.2), Math.max(3, borderWidth * 1.4)]);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = Math.max(1.5, borderWidth * 0.35);
    ctx.strokeRect(inset + borderWidth * 1.4, inset + borderWidth * 1.4, width - (inset + borderWidth * 1.4) * 2, height - (inset + borderWidth * 1.4) * 2);
    ctx.restore();
  }

  // Bold high-contrast crisp white capital "MP" — centered, not mirrored
  ctx.save();
  ctx.font = `800 ${fontSize}px "Arial Black", "Impact", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Draw M and P explicitly with slight horizontal tracking for crisp legibility
  const cx = width / 2;
  const cy = height / 2 + fontSize * 0.035;
  const offset = fontSize * letterSpacingRatio;

  // Very subtle dark bevel behind white ink for crisp contrast under lighting
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText('M', cx - offset, cy + 4);
  ctx.fillText('P', cx + offset, cy + 4);

  ctx.fillStyle = '#f8fafc';
  ctx.fillText('M', cx - offset, cy);
  ctx.fillText('P', cx + offset, cy);
  ctx.restore();

  return canvas;
}

function drawSleevePatch(): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  // Shield shape
  ctx.beginPath();
  ctx.moveTo(size * 0.16, size * 0.1);
  ctx.lineTo(size * 0.84, size * 0.1);
  ctx.lineTo(size * 0.84, size * 0.56);
  ctx.quadraticCurveTo(size * 0.84, size * 0.82, size * 0.5, size * 0.93);
  ctx.quadraticCurveTo(size * 0.16, size * 0.82, size * 0.16, size * 0.56);
  ctx.closePath();

  ctx.fillStyle = '#121822';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#c9a64c';
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 84px "Arial Black", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MP', size * 0.5, size * 0.5);

  return canvas;
}

function drawCapFabric(): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const rand = mulberry32(1802);

  ctx.fillStyle = '#091122';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 2, 1);
  }

  // Subtle vertical panel seam lines
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < size; x += size / 4) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  return canvas;
}

function drawSkinMap(): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const rand = mulberry32(731);

  ctx.fillStyle = '#d4a382';
  ctx.fillRect(0, 0, size, size);

  // Gentle organic warmth variation across skin surface
  for (let i = 0; i < 45; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 38;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = rand() > 0.45;
    g.addColorStop(0, warm ? 'rgba(186,118,86,0.07)' : 'rgba(235,198,168,0.06)');
    g.addColorStop(1, 'rgba(212,163,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Micro skin grain
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,225,0.03)' : 'rgba(110,65,45,0.03)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  return canvas;
}

function drawLeatherBump(): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const rand = mulberry32(551);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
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

function drawRubberSoleBump(): HTMLCanvasElement {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, size, size);

  // Horizontal lug tread bars
  ctx.fillStyle = '#c8c8c8';
  for (let y = 8; y < size; y += 28) {
    ctx.fillRect(10, y, size - 20, 14);
  }
  return canvas;
}

function drawContactShadow(): HTMLCanvasElement {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft wide ambient ground occlusion under stance
  const wide = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.48);
  wide.addColorStop(0.0, 'rgba(30, 36, 48, 0.30)');
  wide.addColorStop(0.42, 'rgba(30, 36, 48, 0.14)');
  wide.addColorStop(0.75, 'rgba(30, 36, 48, 0.04)');
  wide.addColorStop(1.0, 'rgba(30, 36, 48, 0.0)');
  ctx.fillStyle = wide;
  ctx.fillRect(0, 0, size, size);

  // Subtle darker lobes beneath left and right boots
  for (const dx of [-58, 58]) {
    const boot = ctx.createRadialGradient(cx + dx, cy + 6, 4, cx + dx, cy + 6, 72);
    boot.addColorStop(0.0, 'rgba(20, 24, 34, 0.34)');
    boot.addColorStop(0.55, 'rgba(20, 24, 34, 0.10)');
    boot.addColorStop(1.0, 'rgba(20, 24, 34, 0.0)');
    ctx.fillStyle = boot;
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + 6, 62, 86, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

function drawEyeIris(): HTMLCanvasElement {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;

  // Sclera slightly off-white so eyes look natural, not glowing
  ctx.fillStyle = '#e7e4df';
  ctx.fillRect(0, 0, size, size);

  // Subtle limbal ring + dark hazel-brown iris
  const irisR = 29;
  const irisGrad = ctx.createRadialGradient(c, c, 8, c, c, irisR);
  irisGrad.addColorStop(0.0, '#16110d');
  irisGrad.addColorStop(0.45, '#3b2c20');
  irisGrad.addColorStop(0.82, '#5a432e');
  irisGrad.addColorStop(1.0, '#1e1814');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(c, c, irisR, 0, Math.PI * 2);
  ctx.fill();

  // Pupil
  ctx.fillStyle = '#0d0d0f';
  ctx.beginPath();
  ctx.arc(c, c, 13, 0, Math.PI * 2);
  ctx.fill();

  // Subtle studio catchlight
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(c - 7, c - 8, 4.5, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, maxAnisotropy);

  const shirt = drawTwillFabric('#0c1830', 'rgba(2,5,12,0.28)', 'rgba(38,66,118,0.09)', 101, false);
  const trousers = drawTwillFabric('#0a152b', 'rgba(2,4,10,0.30)', 'rgba(34,58,106,0.08)', 203, true);
  const nylon = drawBallisticNylon();

  const navyFabricMap = finalizeTexture(shirt.color, true, aniso, 2.5, 2.5);
  const navyFabricBump = finalizeTexture(shirt.bump, false, aniso, 2.5, 2.5);
  const navyTrouserMap = finalizeTexture(trousers.color, true, aniso, 1.5, 2.0);
  const vestNylonMap = finalizeTexture(nylon.color, true, aniso, 2.0, 2.0);
  const vestNylonBump = finalizeTexture(nylon.bump, false, aniso, 2.0, 2.0);

  const vestFrontMpPatch = finalizeTexture(
    drawMpPatch(1024, 512, '#0d0e11', 360, 0.215, 8, 'rgba(255,255,255,0.10)', true),
    true,
    aniso,
  );
  const vestBackMpPatch = finalizeTexture(
    drawMpPatch(1024, 512, '#0d0e11', 360, 0.215, 8, 'rgba(255,255,255,0.10)', true),
    true,
    aniso,
  );
  const capMpPatch = finalizeTexture(
    drawMpPatch(512, 256, '#091122', 180, 0.22, 0, 'transparent', false),
    true,
    aniso,
  );
  const sleeveMpPatch = finalizeTexture(drawSleevePatch(), true, aniso);
  const capFabricMap = finalizeTexture(drawCapFabric(), true, aniso, 2.0, 1.0);
  const skinMap = finalizeTexture(drawSkinMap(), true, aniso, 1.0, 1.0);
  const leatherBump = finalizeTexture(drawLeatherBump(), false, aniso, 2.0, 2.0);
  const rubberSoleBump = finalizeTexture(drawRubberSoleBump(), false, aniso, 1.0, 2.0);
  const contactShadowMap = finalizeTexture(drawContactShadow(), true, aniso);
  const eyeIrisMap = finalizeTexture(drawEyeIris(), true, aniso);

  const all: THREE.Texture[] = [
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
    },
  };
}
