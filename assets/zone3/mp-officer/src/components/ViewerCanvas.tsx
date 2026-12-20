import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createMilitaryPoliceOfficer,
  type OfficerMode,
  type OfficerPhase,
} from '../scene/createMilitaryPoliceOfficer';

const BG_COLOR = 0xe4e7ec;

// Pre-allocated math helpers (zero per-frame GC allocations)
const _panMin = new THREE.Vector3(-0.65, 0.35, -0.65);
const _panMax = new THREE.Vector3(0.65, 1.55, 0.65);
const _targetDelta = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

function computeInitialDistance(width: number, height: number, fovDeg: number): number {
  const aspect = Math.max(0.45, width / Math.max(1, height));
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const targetHeight = 2.16; // officer height (~1.84m) + clean head/boot breathing room
  const distV = targetHeight / (2 * Math.tan(vFov / 2));
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  const targetWidth = 1.05;
  const distH = targetWidth / (2 * Math.tan(hFov / 2));
  return Math.max(distV, distH);
}

interface ViewerCanvasProps {
  mode: OfficerMode;
  paused: boolean;
  onPhaseChange?: (phase: OfficerPhase) => void;
}

export function ViewerCanvas({ mode, paused, onPhaseChange }: ViewerCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const onPhaseChangeRef = useRef(onPhaseChange);
  onPhaseChangeRef.current = onPhaseChange;
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);

    // Scene & plain solid light-gray studio backdrop
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG_COLOR);
    scene.fog = new THREE.Fog(BG_COLOR, 14, 30);

    // Procedural studio environment reflections (keeps buckle, eyelets, leather & eyes crisp)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Portrait-friendly studio camera directly in front of the officer (+Z)
    const fov = 34;
    const camera = new THREE.PerspectiveCamera(fov, width / Math.max(1, height), 0.1, 60);
    const initialTarget = new THREE.Vector3(0, 0.92, 0);
    const initialDist = computeInitialDistance(width, height, fov);
    camera.position.set(0, 1.00, initialDist);
    camera.lookAt(initialTarget);

    // OrbitControls with damping, zoom & pan limits
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initialTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 1.25;
    controls.maxDistance = 6.5;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI * 0.505;
    controls.update();

    const clampPan = () => {
      _targetDelta.copy(controls.target);
      controls.target.clamp(_panMin, _panMax);
      _targetDelta.sub(controls.target);
      if (_targetDelta.lengthSq() > 0) {
        camera.position.sub(_targetDelta);
      }
    };

    // Soft balanced 3-point studio lighting (warm key, cool hemisphere/fill, gentle rim)
    const hemiLight = new THREE.HemisphereLight(0xf4f7ff, 0xc9cfd8, 0.95);
    hemiLight.position.set(0, 8, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.05);
    keyLight.position.set(2.4, 4.4, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -0.8;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.95);
    fillLight.position.set(-3.0, 2.2, 2.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xeaf0fb, 1.05);
    rimLight.position.set(-1.4, 3.2, -3.5);
    scene.add(rimLight);

    // Subtle front fill strictly so the matte black vest & MP lettering stay crisp
    const frontSoftLight = new THREE.DirectionalLight(0xffffff, 0.45);
    frontSoftLight.position.set(0, 1.4, 4.0);
    scene.add(frontSoftLight);

    // Build ONLY ONE model: the procedural Military Police officer
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const officer = createMilitaryPoliceOfficer(maxAnisotropy);
    scene.add(officer.root);

    // Subtle ground shadow only (real shadow receiver + soft radial contact shadow)
    const shadowPlaneGeo = new THREE.PlaneGeometry(8, 8);
    const shadowPlaneMat = new THREE.ShadowMaterial({
      color: 0x1e2532,
      opacity: 0.14,
      transparent: true,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const contactGeo = new THREE.PlaneGeometry(1.15, 0.95);
    const contactMat = new THREE.MeshBasicMaterial({
      map: officer.textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.002;
    scene.add(contactShadow);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Handle context loss gracefully
    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelLoop();
    };
    const onContextRestored = () => {
      scheduleTick();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    // Responsive resize
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);

    // Animation loop paced properly for both GPU and software WebGL
    let frameId = 0;
    let disposed = false;
    let prevTime = performance.now();

    function cancelLoop() {
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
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
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    let lastPhase: OfficerPhase | null = null;
    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = (now - prevTime) * 0.001;
      prevTime = now;
      const phase = officer.advance(dt, modeRef.current, pausedRef.current);
      if (phase !== lastPhase) {
        lastPhase = phase;
        onPhaseChangeRef.current?.(phase);
      }
      clampPan();
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function scheduleTick() {
      cancelLoop();
      prevTime = performance.now();
      // Draw first frame immediately on next tick
      frameId = requestAnimationFrame(tick);
    }

    // Immediate first frame render so viewer opens populated with zero delay
    lastPhase = officer.advance(0, modeRef.current, true);
    onPhaseChangeRef.current?.(lastPhase);
    renderer.render(scene, camera);
    scheduleTick();

    return () => {
      disposed = true;
      cancelLoop();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      officer.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#e4e7ec] p-6 text-center text-sm text-slate-700">
        {webglError}
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
