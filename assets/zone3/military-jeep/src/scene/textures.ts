import * as THREE from 'three';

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
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextureSet {
  oliveMap: THREE.CanvasTexture;
  oliveRoughness: THREE.CanvasTexture;
  oliveBump: THREE.CanvasTexture;
  hoodStarMap: THREE.CanvasTexture;
  camoMap: THREE.CanvasTexture;
  camoBump: THREE.CanvasTexture;
  tireBump: THREE.CanvasTexture;
  dashMap: THREE.CanvasTexture;
  dirtMap: THREE.CanvasTexture;
  dirtBump: THREE.CanvasTexture;
  dirtRoughness: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  softDustMap: THREE.CanvasTexture;
  dispose: () => void;
}

function createOliveDrabSet(maxAnisotropy: number) {
  const size = 512;
  const rng = mulberry32(101);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Dull matte army brownish-green olive drab base (#3d3e21)
  cctx.fillStyle = '#3d3e21';
  cctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#dcdcdc'; // Very matte ~0.86 roughness
  rctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle weathered brownish-olive mottling
  for (let i = 0; i < 180; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 18 + rng() * 68;
    const shade = rng();
    const grad = cctx.createRadialGradient(x, y, 0, x, y, rad);
    if (shade < 0.45) {
      grad.addColorStop(0, 'rgba(42, 43, 22, 0.28)');
      grad.addColorStop(1, 'rgba(42, 43, 22, 0)');
    } else if (shade < 0.8) {
      grad.addColorStop(0, 'rgba(72, 71, 38, 0.22)');
      grad.addColorStop(1, 'rgba(72, 71, 38, 0)');
    } else {
      // Subtle earthy brown dust tint
      grad.addColorStop(0, 'rgba(96, 84, 52, 0.16)');
      grad.addColorStop(1, 'rgba(96, 84, 52, 0)');
    }
    cctx.fillStyle = grad;
    cctx.beginPath();
    cctx.arc(x, y, rad, 0, Math.PI * 2);
    cctx.fill();

    const rGrad = rctx.createRadialGradient(x, y, 0, x, y, rad);
    rGrad.addColorStop(0, shade > 0.65 ? 'rgba(240,240,240,0.22)' : 'rgba(205,205,205,0.2)');
    rGrad.addColorStop(1, 'rgba(220,220,220,0)');
    rctx.fillStyle = rGrad;
    rctx.beginPath();
    rctx.arc(x, y, rad, 0, Math.PI * 2);
    rctx.fill();
  }

  // Fine painted steel micro-speckle
  for (let i = 0; i < 4500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = rng();
    cctx.fillStyle = v > 0.5 ? 'rgba(255,250,230,0.028)' : 'rgba(18,22,8,0.04)';
    cctx.fillRect(x, y, 2, 2);

    bctx.fillStyle = v > 0.5 ? 'rgba(150,150,150,0.16)' : 'rgba(105,105,105,0.16)';
    bctx.fillRect(x, y, 2, 2);
  }

  // Subtle rivets & seam lines
  cctx.strokeStyle = 'rgba(32, 38, 14, 0.25)';
  cctx.lineWidth = 2;
  cctx.strokeRect(10, 10, size - 20, size - 20);
  bctx.strokeStyle = 'rgba(70, 70, 70, 0.4)';
  bctx.lineWidth = 2;
  bctx.strokeRect(10, 10, size - 20, size - 20);

  return {
    oliveMap: finalizeTexture(colorCanvas, true, maxAnisotropy, 1, 1),
    oliveRoughness: finalizeTexture(roughCanvas, false, maxAnisotropy, 1, 1),
    oliveBump: finalizeTexture(bumpCanvas, false, maxAnisotropy, 1, 1),
  };
}

function createHoodStarTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.455;
  const ringWidth = size * 0.056;

  // Bright crisp white outer circle ring
  ctx.strokeStyle = '#fafaf5';
  ctx.lineWidth = ringWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - ringWidth / 2, 0, Math.PI * 2);
  ctx.stroke();

  // Sharp five-pointed US military star centered inside the ring
  const starOuter = outerR - ringWidth - size * 0.028;
  const starInner = starOuter * 0.382;
  ctx.fillStyle = '#fafaf5';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? starOuter : starInner;
    // Top point points straight toward the front of the jeep (+Z => canvas top or bottom matched by mesh UV)
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Very subtle stencil hairline distress so it feels authentic up close while staying bright white
  const rng = mulberry32(42);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 140; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 1 + rng() * 3;
    const h = 1 + rng() * 2;
    ctx.fillStyle = `rgba(0,0,0,${0.06 + rng() * 0.12})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalCompositeOperation = 'source-over';

  return finalizeTexture(canvas, true, maxAnisotropy);
}

function createCamoSet(maxAnisotropy: number) {
  const size = 512;
  const rng = mulberry32(303);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d')!;

  // Base woodland tan-khaki cloth
  ctx.fillStyle = '#8b7d53';
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const palette = ['#485828', '#5c462b', '#2f381b', '#6d783d', '#a69468'];

  // Organic mottled camo blobs wrapped across edges for seamless tiling
  const drawBlob = (cx: number, cy: number, rx: number, ry: number, rot: number, color: string) => {
    for (let ox = -size; ox <= size; ox += size) {
      for (let oy = -size; oy <= size; oy += size) {
        ctx.save();
        ctx.translate(cx + ox, cy + oy);
        ctx.rotate(rot);
        ctx.fillStyle = color;
        ctx.beginPath();
        const pts = 7;
        for (let p = 0; p <= pts; p++) {
          const a = (p / pts) * Math.PI * 2;
          const jitter = 0.72 + 0.36 * Math.sin(a * 3 + rot * 2.1);
          const px = Math.cos(a) * rx * jitter;
          const py = Math.sin(a) * ry * jitter;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  };

  for (let i = 0; i < 68; i++) {
    const color = palette[Math.floor(rng() * palette.length)];
    drawBlob(
      rng() * size,
      rng() * size,
      26 + rng() * 58,
      18 + rng() * 44,
      rng() * Math.PI * 2,
      color,
    );
  }

  // Subtle fabric weave crosshatch
  ctx.fillStyle = 'rgba(0,0,0,0.035)';
  bctx.fillStyle = 'rgba(105,105,105,0.28)';
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
    bctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillRect(x, 0, 1, size);
    bctx.fillRect(x, 0, 1, size);
  }

  return {
    camoMap: finalizeTexture(canvas, true, maxAnisotropy, 1.5, 1.5),
    camoBump: finalizeTexture(bump, false, maxAnisotropy, 1.5, 1.5),
  };
}

function createTireBump(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, w, h);

  // Heavy military chevron / bar tread lugs
  const rows = 20;
  const step = h / rows;
  for (let i = 0; i < rows; i++) {
    const y = i * step;
    ctx.fillStyle = '#e5e5e5';
    // Left angled lug
    ctx.beginPath();
    ctx.moveTo(14, y + 4);
    ctx.lineTo(w * 0.46, y + step * 0.34);
    ctx.lineTo(w * 0.46, y + step * 0.72);
    ctx.lineTo(14, y + step * 0.56);
    ctx.closePath();
    ctx.fill();

    // Right staggered angled lug
    ctx.beginPath();
    ctx.moveTo(w - 14, y + step * 0.45);
    ctx.lineTo(w * 0.54, y + step * 0.12);
    ctx.lineTo(w * 0.54, y + step * 0.5);
    ctx.lineTo(w - 14, y + step * 0.86);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(canvas, false, maxAnisotropy, 1, 1);
}

function createDashboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#36371c';
  ctx.fillRect(0, 0, w, h);

  // 4 analog military gauges on left/center
  const gauges = [
    { x: 90, r: 28, label: 'MPH', needle: -0.4 },
    { x: 162, r: 19, label: 'OIL', needle: 0.3 },
    { x: 214, r: 19, label: 'TMP', needle: -0.1 },
    { x: 266, r: 19, label: 'FUL', needle: 0.6 },
  ];

  for (const g of gauges) {
    ctx.fillStyle = '#1d201a';
    ctx.beginPath();
    ctx.arc(g.x, 66, g.r + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dad4be';
    ctx.beginPath();
    ctx.arc(g.x, 66, g.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#242620';
    ctx.lineWidth = 2;
    for (let t = -2.2; t <= 2.2; t += 0.55) {
      const x1 = g.x + Math.sin(t) * (g.r - 3);
      const y1 = 66 - Math.cos(t) * (g.r - 3);
      const x2 = g.x + Math.sin(t) * (g.r - 8);
      const y2 = 66 - Math.cos(t) * (g.r - 8);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.strokeStyle = '#b93822';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(g.x, 66);
    ctx.lineTo(g.x + Math.sin(g.needle) * (g.r - 6), 66 - Math.cos(g.needle) * (g.r - 6));
    ctx.stroke();
  }

  // Brass data plate on passenger side
  ctx.fillStyle = '#a08c55';
  ctx.fillRect(350, 38, 92, 52);
  ctx.strokeStyle = '#40341a';
  ctx.lineWidth = 2;
  ctx.strokeRect(350, 38, 92, 52);
  ctx.fillStyle = '#2d2614';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(360, 48 + i * 9, 55 + (i % 2) * 14, 3);
  }

  return finalizeTexture(canvas, true, maxAnisotropy);
}

function createDirtGroundSet(maxAnisotropy: number) {
  const size = 1024;
  const rng = mulberry32(707);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  // Sunlit sandy dirt base
  ctx.fillStyle = '#c2a275';
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#e5e5e5'; // Matte dry dirt ~0.9
  rctx.fillRect(0, 0, size, size);

  // Seamless soft sand patches
  const drawPatch = (x: number, y: number, r: number, color: string, bColor: string) => {
    for (let ox = -size; ox <= size; ox += size) {
      for (let oy = -size; oy <= size; oy += size) {
        const px = x + ox;
        const py = y + oy;
        if (px + r < 0 || px - r > size || py + r < 0 || py - r > size) continue;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        const bg = bctx.createRadialGradient(px, py, 0, px, py, r);
        bg.addColorStop(0, bColor);
        bg.addColorStop(1, 'rgba(128,128,128,0)');
        bctx.fillStyle = bg;
        bctx.beginPath();
        bctx.arc(px, py, r, 0, Math.PI * 2);
        bctx.fill();
      }
    }
  };

  for (let i = 0; i < 160; i++) {
    const pick = rng();
    const color =
      pick < 0.45
        ? 'rgba(164, 132, 92, 0.24)'
        : pick < 0.8
          ? 'rgba(212, 184, 138, 0.22)'
          : 'rgba(136, 108, 72, 0.20)';
    const bColor = pick < 0.5 ? 'rgba(92,92,92,0.2)' : 'rgba(168,168,168,0.2)';
    drawPatch(rng() * size, rng() * size, 30 + rng() * 110, color, bColor);
  }

  // Subtle horizontal/vertical wind & pebble speckles
  for (let i = 0; i < 12000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const s = 1 + rng() * 2.8;
    const v = rng();
    if (v < 0.4) {
      ctx.fillStyle = 'rgba(120, 96, 65, 0.26)';
      bctx.fillStyle = 'rgba(70,70,70,0.45)';
    } else if (v < 0.82) {
      ctx.fillStyle = 'rgba(225, 200, 158, 0.24)';
      bctx.fillStyle = 'rgba(195,195,195,0.45)';
    } else {
      ctx.fillStyle = 'rgba(95, 78, 56, 0.34)';
      bctx.fillStyle = 'rgba(220,220,220,0.6)';
    }
    ctx.fillRect(x, y, s, s * (0.7 + rng() * 0.5));
    bctx.fillRect(x, y, s, s);
  }

  // Subtle dry grass/scrub flecks
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctx.fillStyle = 'rgba(138, 128, 78, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y, 5 + rng() * 12, 3 + rng() * 5, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    dirtMap: finalizeTexture(colorCanvas, true, maxAnisotropy, 16, 16),
    dirtBump: finalizeTexture(bumpCanvas, false, maxAnisotropy, 16, 16),
    dirtRoughness: finalizeTexture(roughCanvas, false, maxAnisotropy, 16, 16),
  };
}

function createContactShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(28, 22, 14, 0.58)');
  grad.addColorStop(0.55, 'rgba(28, 22, 14, 0.28)');
  grad.addColorStop(1, 'rgba(28, 22, 14, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, true, maxAnisotropy);
}

function createSoftDustTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(218, 194, 152, 0.85)');
  grad.addColorStop(0.45, 'rgba(198, 170, 126, 0.42)');
  grad.addColorStop(1, 'rgba(190, 162, 118, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, true, maxAnisotropy);
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const { oliveMap, oliveRoughness, oliveBump } = createOliveDrabSet(maxAnisotropy);
  const hoodStarMap = createHoodStarTexture(maxAnisotropy);
  const { camoMap, camoBump } = createCamoSet(maxAnisotropy);
  const tireBump = createTireBump(maxAnisotropy);
  const dashMap = createDashboardTexture(maxAnisotropy);
  const { dirtMap, dirtBump, dirtRoughness } = createDirtGroundSet(maxAnisotropy);
  const contactShadowMap = createContactShadowTexture(maxAnisotropy);
  const softDustMap = createSoftDustTexture(maxAnisotropy);

  const all: THREE.Texture[] = [
    oliveMap,
    oliveRoughness,
    oliveBump,
    hoodStarMap,
    camoMap,
    camoBump,
    tireBump,
    dashMap,
    dirtMap,
    dirtBump,
    dirtRoughness,
    contactShadowMap,
    softDustMap,
  ];

  return {
    oliveMap,
    oliveRoughness,
    oliveBump,
    hoodStarMap,
    camoMap,
    camoBump,
    tireBump,
    dashMap,
    dirtMap,
    dirtBump,
    dirtRoughness,
    contactShadowMap,
    softDustMap,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}

export function createSkyDome(): { mesh: THREE.Mesh; dispose: () => void } {
  const geo = new THREE.SphereGeometry(180, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#69a0d6') },
      uMidColor: { value: new THREE.Color('#b6d2e6') },
      uHorizonColor: { value: new THREE.Color('#e3e6dd') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.62, 0.56).normalize() },
      uSunColor: { value: new THREE.Color('#fff1d4') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.24, 0.88, h));
        float sunDot = max(dot(dir, uSunDir), 0.0);
        col += uSunColor * pow(sunDot, 18.0) * 0.18;
        col += uSunColor * pow(sunDot, 220.0) * 0.42;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
