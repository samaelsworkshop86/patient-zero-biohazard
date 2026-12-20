import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildPersonnelCharacter,
  type AnimationPhase,
  type ControlMode,
  type StatusLabel,
} from './character';
import { createProceduralTextures } from './textures';

export interface SceneController {
  setMode: (mode: ControlMode) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

export interface CreateSceneOptions {
  container: HTMLElement;
  onStatusChange: (status: StatusLabel) => void;
  onError?: (message: string) => void;
}

/** Detects software WebGL rasterizers (SwiftShader, llvmpipe, etc.) from GPU renderer string. */
function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Creates a subtle vertical studio gradient backdrop sphere so the studio never looks flat or void-like. */
function createStudioBackdropDome(): { mesh: THREE.Mesh; dispose: () => void } {
  const geo = new THREE.SphereGeometry(28, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#c8d2da') },
      midColor: { value: new THREE.Color('#e1e6ea') },
      bottomColor: { value: new THREE.Color('#cfd5d9') },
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
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h >= 0.0
          ? mix(midColor, topColor, pow(clamp(h, 0.0, 1.0), 0.7))
          : mix(midColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.55));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'StudioBackdropDome';
  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Computes initial 3/4 camera offset so the 1.8m character sits cleanly above the
 * bottom manual control bar with generous headroom below the top status pill
 * on both desktop landscape and mobile portrait viewports.
 */
function getInitialCameraOffset(aspect: number): THREE.Vector3 {
  const scale = aspect < 0.9 ? 1.0 + (0.9 - aspect) * 1.15 : 1.0;
  // Slightly wider 3/4 angle so lifted swing foot & daylight gap read clearly right away
  return new THREE.Vector3(2.05 * scale, 0.52, 2.95 * scale);
}

export function createViewerScene({
  container,
  onStatusChange,
  onError,
}: CreateSceneOptions): SceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  let renderer: THREE.WebGLRenderer;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch {
    onError?.('WebGL is unavailable on this device or browser.');
    return { setMode: () => {}, setPaused: () => {}, dispose: () => {} };
  }

  const width = Math.max(1, container.clientWidth || window.innerWidth);
  const height = Math.max(1, container.clientHeight || window.innerHeight);

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  canvas.setAttribute('aria-label', '3D model viewer of unarmed base personnel character');
  container.appendChild(canvas);

  // Scene & horizon-matched fog
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dfe4e8');
  scene.fog = new THREE.Fog('#dfe4e8', 8.0, 24);

  // Procedural studio environment reflections (RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Studio cyclorama gradient dome
  const backdropDome = createStudioBackdropDome();
  scene.add(backdropDome.mesh);

  // Lower target.y shifts the entire character & ground disc UP so the bottom button bar NEVER covers the feet
  const aspect = width / height;
  const camera = new THREE.PerspectiveCamera(37, aspect, 0.1, 60);
  const initialTarget = new THREE.Vector3(0, 0.74, 0);
  camera.position.copy(initialTarget).add(getInitialCameraOffset(aspect));

  // OrbitControls with full touch orbit, pinch zoom, and pan (works even when PAUSED)
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(initialTarget);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.minDistance = 1.35;
  controls.maxDistance = 9.0;
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = Math.PI * 0.495; // stay above ground disc surface
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN,
  };
  controls.update();

  // Balanced 3-point soft studio lighting rig
  const hemiLight = new THREE.HemisphereLight('#f2f6fb', '#a3a89d', 1.1);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff4e2', 2.25);
  keyLight.position.set(3.4, 5.2, 3.8);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -2.1;
  keyLight.shadow.camera.right = 2.1;
  keyLight.shadow.camera.top = 2.4;
  keyLight.shadow.camera.bottom = -1.6;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.025;
  keyLight.shadow.radius = 3.5;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#d8e6f5', 0.85);
  fillLight.position.set(-3.5, 2.8, 2.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#f4f7fc', 0.95);
  rimLight.position.set(-2.4, 3.6, -4.0);
  scene.add(rimLight);

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures = createProceduralTextures(maxAnisotropy);

  // --- GROUND DISC PLINTH (top flush at y = 0.0) ---
  const discGroup = new THREE.Group();
  discGroup.name = 'GroundDiscPlinth';

  const discGeo = new THREE.CylinderGeometry(1.45, 1.5, 0.068, 72);
  const discTopMat = new THREE.MeshStandardMaterial({
    map: textures.groundDiscMap,
    bumpMap: textures.groundBumpMap,
    bumpScale: 0.0025,
    roughness: 0.9,
    metalness: 0.04,
  });
  const discSideMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ab,
    roughness: 0.65,
    metalness: 0.12,
  });

  const discMesh = new THREE.Mesh(discGeo, [discSideMat, discTopMat, discSideMat]);
  discMesh.position.y = -0.034;
  discMesh.receiveShadow = true;
  discMesh.castShadow = false;
  discGroup.add(discMesh);

  const trimRingGeo = new THREE.TorusGeometry(1.45, 0.007, 10, 72);
  const trimRingMat = new THREE.MeshStandardMaterial({
    color: 0x7b868e,
    roughness: 0.4,
    metalness: 0.62,
  });
  const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
  trimRing.rotation.x = Math.PI * 0.5;
  trimRing.position.y = -0.004;
  trimRing.receiveShadow = true;
  discGroup.add(trimRing);

  const studioFloorGeo = new THREE.CircleGeometry(18, 64);
  studioFloorGeo.rotateX(-Math.PI * 0.5);
  const studioFloorMat = new THREE.MeshStandardMaterial({
    color: 0xd6dce0,
    roughness: 0.96,
    metalness: 0.0,
  });
  const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
  studioFloor.position.y = -0.072;
  studioFloor.receiveShadow = false;
  discGroup.add(studioFloor);

  scene.add(discGroup);

  // --- UNARMED BASE PERSONNEL CHARACTER ---
  const character = buildPersonnelCharacter(textures);
  character.group.position.set(0, 0, 0);
  scene.add(character.group);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let contextLost = false;
  const handleContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
  };
  const handleContextRestored = () => {
    contextLost = false;
  };
  canvas.addEventListener('webglcontextlost', handleContextLost, false);
  canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

  const handleResize = () => {
    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  window.addEventListener('resize', handleResize);
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(container);

  // --- MUTABLE CONTROL STATE (never recreates WebGL canvas) ---
  let currentMode: ControlMode = 'auto';
  let isPaused = false;
  let lastPhase: AnimationPhase = 'WALKING';
  let lastEmittedStatus: StatusLabel | null = null;

  const emitStatus = (status: StatusLabel) => {
    if (status !== lastEmittedStatus) {
      lastEmittedStatus = status;
      onStatusChange(status);
    }
  };

  let disposed = false;
  let frameId = 0;
  let lastTimeMs = performance.now();

  const updateFrame = () => {
    const nowMs = performance.now();
    const dtSeconds = Math.min(Math.max((nowMs - lastTimeMs) * 0.001, 0), 0.1);
    lastTimeMs = nowMs;

    if (!isPaused) {
      lastPhase = character.updateAnimation(dtSeconds, currentMode);
      emitStatus(lastPhase);
    } else {
      emitStatus('PAUSED');
    }

    // OrbitControls ALWAYS run even when animation is paused
    controls.update();
    if (!contextLost) {
      renderer.render(scene, camera);
    }
  };

  function afterDraw(cb: () => void): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick(): void {
    if (disposed) return;
    updateFrame();
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  // Emit initial status & start continuous loop
  emitStatus('WALKING');
  tick();

  return {
    setMode: (mode: ControlMode) => {
      currentMode = mode;
      // Switching to a mode unpauses automatically so user immediately sees their choice
      if (isPaused) {
        isPaused = false;
        lastTimeMs = performance.now();
      }
      const nextPhase = character.updateAnimation(0, currentMode);
      lastPhase = nextPhase;
      emitStatus(nextPhase);
    },
    setPaused: (paused: boolean) => {
      isPaused = paused;
      lastTimeMs = performance.now();
      emitStatus(isPaused ? 'PAUSED' : lastPhase);
    },
    dispose: () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      character.dispose();
      backdropDome.dispose();
      discGeo.dispose();
      discTopMat.dispose();
      discSideMat.dispose();
      trimRingGeo.dispose();
      trimRingMat.dispose();
      studioFloorGeo.dispose();
      studioFloorMat.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    },
  };
}
