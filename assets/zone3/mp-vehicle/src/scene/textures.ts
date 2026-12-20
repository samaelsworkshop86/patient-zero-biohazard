import * as THREE from 'three';

export interface SuvTextureSet {
  mpDoorDecal: THREE.CanvasTexture;
  mpHoodDecal: THREE.CanvasTexture;
  tireTreadColor: THREE.CanvasTexture;
  tireTreadBump: THREE.CanvasTexture;
  tireTreadRoughness: THREE.CanvasTexture;
  grilleMeshColor: THREE.CanvasTexture;
  grilleMeshBump: THREE.CanvasTexture;
  plateTexture: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createBoldMpCanvas(
  width: number,
  height: number,
  fontPx: number,
  scaleX: number,
  letterGap: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  // Draw crisp, heavy geometric block "MP" lettering manually using clean vector paths
  // so rendering is 100% deterministic across every browser/OS regardless of installed fonts.
  ctx.save();
  ctx.fillStyle = '#0d1015';
  ctx.translate(width / 2, height / 2);
  ctx.scale(scaleX, 1);

  const h = fontPx; // cap height
  const halfH = h / 2;
  const stroke = h * 0.205; // bold military stencil/block weight

  // Letter "M" width & "P" width in local units
  const mW = h * 0.94;
  const pW = h * 0.72;
  const gap = h * letterGap;
  const totalW = mW + gap + pW;
  const startX = -totalW / 2;

  // --- "M" ---
  const mx0 = startX;
  const mx1 = startX + mW;
  const myTop = -halfH;
  const myBot = halfH;
  const midX = (mx0 + mx1) / 2;
  const vInnerBot = myBot - h * 0.08;
  const vInnerTop = myTop + h * 0.42;

  ctx.beginPath();
  // Outer silhouette clockwise
  ctx.moveTo(mx0, myBot);
  ctx.lineTo(mx0, myTop);
  ctx.lineTo(mx0 + stroke * 1.15, myTop);
  ctx.lineTo(midX, vInnerTop);
  ctx.lineTo(mx1 - stroke * 1.15, myTop);
  ctx.lineTo(mx1, myTop);
  ctx.lineTo(mx1, myBot);
  ctx.lineTo(mx1 - stroke * 0.92, myBot);
  ctx.lineTo(mx1 - stroke * 0.92, myTop + h * 0.34);
  ctx.lineTo(midX + stroke * 0.28, vInnerBot);
  ctx.lineTo(midX - stroke * 0.28, vInnerBot);
  ctx.lineTo(mx0 + stroke * 0.92, myTop + h * 0.34);
  ctx.lineTo(mx0 + stroke * 0.92, myBot);
  ctx.closePath();
  ctx.fill();

  // --- "P" ---
  const px0 = mx1 + gap;
  const bowlTop = myTop;
  const bowlBot = myTop + h * 0.56;
  const bowlH = bowlBot - bowlTop;
  const bowlR = bowlH / 2;
  const bowlCenterY = (bowlTop + bowlBot) / 2;
  const flatEnd = px0 + pW - bowlR;

  ctx.beginPath();
  // Outer contour of P
  ctx.moveTo(px0, myBot);
  ctx.lineTo(px0, bowlTop);
  ctx.lineTo(flatEnd, bowlTop);
  ctx.arc(flatEnd, bowlCenterY, bowlR, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineTo(px0 + stroke * 0.95, bowlBot);
  ctx.lineTo(px0 + stroke * 0.95, myBot);
  ctx.closePath();
  // Inner counter cutout (counter-clockwise for even-odd/nonzero rule)
  const innerTop = bowlTop + stroke * 0.78;
  const innerBot = bowlBot - stroke * 0.78;
  const innerR = Math.max(2, (innerBot - innerTop) / 2);
  const innerLeft = px0 + stroke * 0.95;
  ctx.moveTo(innerLeft, innerTop);
  ctx.lineTo(flatEnd - stroke * 0.1, innerTop);
  ctx.arc(
    flatEnd - stroke * 0.1,
    bowlCenterY,
    innerR,
    -Math.PI / 2,
    Math.PI / 2,
    false,
  );
  ctx.lineTo(innerLeft, innerBot);
  ctx.closePath();
  ctx.fill('evenodd');

  ctx.restore();
  return canvas;
}

function createTireTreadCanvases(): {
  color: HTMLCanvasElement;
  bump: HTMLCanvasElement;
  rough: HTMLCanvasElement;
} {
  // U runs across the LatheGeometry profile (sidewall -> shoulder -> tread -> shoulder -> sidewall)
  // V wraps around the wheel circumference
  const w = 512;
  const h = 1024;

  const colorC = document.createElement('canvas');
  colorC.width = w;
  colorC.height = h;
  const cc = colorC.getContext('2d')!;

  const bumpC = document.createElement('canvas');
  bumpC.width = w;
  bumpC.height = h;
  const bc = bumpC.getContext('2d')!;

  const roughC = document.createElement('canvas');
  roughC.width = w;
  roughC.height = h;
  const rc = roughC.getContext('2d')!;

  // Base dark tire rubber
  cc.fillStyle = '#181a1f';
  cc.fillRect(0, 0, w, h);
  bc.fillStyle = '#282828';
  bc.fillRect(0, 0, w, h);
  rc.fillStyle = '#e0e0e0';
  rc.fillRect(0, 0, w, h);

  // Subtle sidewall rings near outer edges (0.04..0.21 and 0.79..0.96)
  for (const band of [
    [0.05, 0.21],
    [0.79, 0.95],
  ]) {
    const x0 = band[0] * w;
    const x1 = band[1] * w;
    bc.fillStyle = '#5a5a5a';
    bc.fillRect(x0, 0, x1 - x0, h);
    // Raised sidewall shoulder ribs
    cc.fillStyle = '#1e2127';
    cc.fillRect(x0 + 8, 0, 5, h);
    cc.fillRect(x1 - 13, 0, 5, h);
    bc.fillStyle = '#a0a0a0';
    bc.fillRect(x0 + 8, 0, 5, h);
    bc.fillRect(x1 - 13, 0, 5, h);
  }

  // Tread crown zone: x from 0.22 to 0.78
  const treadLeft = Math.floor(w * 0.22);
  const treadRight = Math.floor(w * 0.78);
  const treadW = treadRight - treadLeft;

  // Raised rubber blocks base
  bc.fillStyle = '#d8d8d8';
  bc.fillRect(treadLeft, 0, treadW, h);
  rc.fillStyle = '#c8c8c8';
  rc.fillRect(treadLeft, 0, treadW, h);

  // 4 deep circumferential water grooves
  const grooveOffsets = [0.22, 0.42, 0.58, 0.78];
  for (const g of grooveOffsets) {
    const gx = treadLeft + g * treadW;
    cc.fillStyle = '#090a0c';
    cc.fillRect(gx - 7, 0, 14, h);
    bc.fillStyle = '#101010';
    bc.fillRect(gx - 8, 0, 16, h);
    rc.fillStyle = '#f2f2f2';
    rc.fillRect(gx - 8, 0, 16, h);
  }

  // Repeat angled tread lugs & sipes around circumference (36 pitches)
  const pitches = 36;
  const stepY = h / pitches;

  for (let i = 0; i < pitches; i++) {
    const y = i * stepY;
    const alt = i % 2 === 0 ? 0 : stepY * 0.45;

    // Outer shoulder blocks (left & right)
    const drawGrooveLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      lw: number,
    ) => {
      cc.strokeStyle = '#090a0c';
      cc.lineWidth = lw;
      cc.beginPath();
      cc.moveTo(x1, y1);
      cc.lineTo(x2, y2);
      cc.stroke();

      bc.strokeStyle = '#141414';
      bc.lineWidth = lw + 1;
      bc.beginPath();
      bc.moveTo(x1, y1);
      bc.lineTo(x2, y2);
      bc.stroke();

      rc.strokeStyle = '#f0f0f0';
      rc.lineWidth = lw + 1;
      rc.beginPath();
      rc.moveTo(x1, y1);
      rc.lineTo(x2, y2);
      rc.stroke();
    };

    // Left shoulder lug cuts
    drawGrooveLine(treadLeft - 6, y, treadLeft + treadW * 0.22, y + 6, 5.5);
    // Right shoulder lug cuts
    drawGrooveLine(
      treadRight + 6,
      y + alt * 0.5,
      treadRight - treadW * 0.22,
      y + alt * 0.5 + 6,
      5.5,
    );

    // Mid-left chevron cuts
    drawGrooveLine(
      treadLeft + treadW * 0.22,
      y + 6,
      treadLeft + treadW * 0.42,
      y + 12,
      4.5,
    );
    // Mid-right chevron cuts
    drawGrooveLine(
      treadRight - treadW * 0.22,
      y + 6,
      treadRight - treadW * 0.42,
      y + 12,
      4.5,
    );

    // Center rib micro-sipes
    drawGrooveLine(
      treadLeft + treadW * 0.43,
      y + stepY * 0.5,
      treadLeft + treadW * 0.57,
      y + stepY * 0.5 - 5,
      3.0,
    );
  }

  return { color: colorC, bump: bumpC, rough: roughC };
}

function createGrilleCanvases(): {
  color: HTMLCanvasElement;
  bump: HTMLCanvasElement;
} {
  const size = 256;
  const colorC = document.createElement('canvas');
  colorC.width = size;
  colorC.height = size;
  const cc = colorC.getContext('2d')!;

  const bumpC = document.createElement('canvas');
  bumpC.width = size;
  bumpC.height = size;
  const bc = bumpC.getContext('2d')!;

  cc.fillStyle = '#090b0f';
  cc.fillRect(0, 0, size, size);
  bc.fillStyle = '#0d0d0d';
  bc.fillRect(0, 0, size, size);

  const cellW = 32;
  const cellH = 22;
  const drawHex = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx * 0.52, cy - ry);
    ctx.lineTo(cx + rx * 0.52, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx + rx * 0.52, cy + ry);
    ctx.lineTo(cx - rx * 0.52, cy + ry);
    ctx.closePath();
    ctx.stroke();
  };

  cc.strokeStyle = '#242933';
  cc.lineWidth = 4.2;
  bc.strokeStyle = '#e0e0e0';
  bc.lineWidth = 4.5;

  for (let row = -1; row <= Math.ceil(size / cellH) + 1; row++) {
    for (let col = -1; col <= Math.ceil(size / cellW) + 1; col++) {
      const cx = col * cellW + (row % 2 === 0 ? 0 : cellW / 2);
      const cy = row * cellH;
      drawHex(cc, cx, cy, cellW * 0.46, cellH * 0.44);
      drawHex(bc, cx, cy, cellW * 0.46, cellH * 0.44);
    }
  }

  return { color: colorC, bump: bumpC };
}

function createLicensePlateCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f2f4f7';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle dark border
  ctx.strokeStyle = '#181c22';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);

  // Small top header band
  ctx.fillStyle = '#151920';
  ctx.fillRect(28, 28, 456, 38);
  ctx.fillStyle = '#f2f4f7';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MILITARY POLICE', 256, 48);

  // Plate letters
  ctx.fillStyle = '#11151b';
  ctx.font = 'bold 116px sans-serif';
  ctx.fillText('MP 412', 256, 152);

  return c;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Broad soft ambient underbody occlusion shadow
  const mainGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.49,
  );
  mainGrad.addColorStop(0.0, 'rgba(18, 23, 31, 0.42)');
  mainGrad.addColorStop(0.45, 'rgba(18, 23, 31, 0.28)');
  mainGrad.addColorStop(0.75, 'rgba(18, 23, 31, 0.10)');
  mainGrad.addColorStop(1.0, 'rgba(18, 23, 31, 0.0)');
  ctx.save();
  ctx.translate(size * 0.5, size * 0.5);
  ctx.scale(0.62, 1.0);
  ctx.translate(-size * 0.5, -size * 0.5);
  ctx.fillStyle = mainGrad;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  // Four darker grounded tire contact patches
  const tires: [number, number][] = [
    [0.34, 0.275],
    [0.66, 0.275],
    [0.34, 0.725],
    [0.66, 0.725],
  ];
  for (const [tx, ty] of tires) {
    const cx = tx * size;
    const cy = ty * size;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
    g.addColorStop(0.0, 'rgba(10, 14, 20, 0.62)');
    g.addColorStop(0.55, 'rgba(10, 14, 20, 0.28)');
    g.addColorStop(1.0, 'rgba(10, 14, 20, 0.0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.65, 1.08);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return canvas;
}

export function createSuvTextures(maxAnisotropy: number): SuvTextureSet {
  const doorCanvas = createBoldMpCanvas(1024, 512, 340, 1.0, 0.14);
  const hoodCanvas = createBoldMpCanvas(1024, 512, 360, 1.06, 0.16);
  const tireCanvases = createTireTreadCanvases();
  const grilleCanvases = createGrilleCanvases();
  const plateCanvas = createLicensePlateCanvas();
  const shadowCanvas = createContactShadowCanvas();

  const mpDoorDecal = finalizeColorTexture(doorCanvas, maxAnisotropy);
  const mpHoodDecal = finalizeColorTexture(hoodCanvas, maxAnisotropy);

  const tireTreadColor = finalizeColorTexture(tireCanvases.color, maxAnisotropy);
  const tireTreadBump = finalizeDataTexture(tireCanvases.bump, maxAnisotropy);
  const tireTreadRoughness = finalizeDataTexture(
    tireCanvases.rough,
    maxAnisotropy,
  );
  for (const t of [tireTreadColor, tireTreadBump, tireTreadRoughness]) {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }

  const grilleMeshColor = finalizeColorTexture(
    grilleCanvases.color,
    maxAnisotropy,
  );
  const grilleMeshBump = finalizeDataTexture(grilleCanvases.bump, maxAnisotropy);
  for (const t of [grilleMeshColor, grilleMeshBump]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.2, 1.4);
  }

  const plateTexture = finalizeColorTexture(plateCanvas, maxAnisotropy);
  const contactShadow = finalizeColorTexture(shadowCanvas, maxAnisotropy);

  const all = [
    mpDoorDecal,
    mpHoodDecal,
    tireTreadColor,
    tireTreadBump,
    tireTreadRoughness,
    grilleMeshColor,
    grilleMeshBump,
    plateTexture,
    contactShadow,
  ];

  return {
    mpDoorDecal,
    mpHoodDecal,
    tireTreadColor,
    tireTreadBump,
    tireTreadRoughness,
    grilleMeshColor,
    grilleMeshBump,
    plateTexture,
    contactShadow,
    dispose: () => {
      for (const tex of all) tex.dispose();
    },
  };
}
