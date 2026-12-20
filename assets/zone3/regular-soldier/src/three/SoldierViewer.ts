import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  SoldierAnimationController,
  type PhaseStatus,
  type ViewerMode,
} from './animationController';
import { createMP6Rifle } from './createMP6Rifle';
import { createSoldier } from './createSoldier';
import { createProceduralTextures } from './textures';

export interface SoldierViewerCallbacks {
  onPhaseChange?: (status: PhaseStatus) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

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
    return false;
  }
}

export class SoldierViewer {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly isSoftwareGl: boolean;
  private readonly controller: SoldierAnimationController;
  private readonly disposables: Array<() => void> = [];

  private frameId = 0;
  private isDisposed = false;
  private lastTime = 0;
  private resizeObserver: ResizeObserver;
  private readonly handleResizeBound: () => void;
  private readonly handleContextLostBound: (e: Event) => void;
  private readonly handleContextRestoredBound: () => void;

  constructor(container: HTMLElement, callbacks: SoldierViewerCallbacks = {}) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    // --- Renderer ---
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // --- Scene & Atmosphere ---
    const backdropColor = 0xc6ced7;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(backdropColor);
    this.scene.fog = new THREE.Fog(backdropColor, 9, 24);

    // Procedural Studio Environment Map (PMREM + RoomEnvironment) on every device
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
    this.disposables.push(() => envTarget.dispose());

    // --- Camera (3/4 angle showing soldier, face, lifted step, & rifle on back, lifted above bottom bar) ---
    const aspect = width / height;
    this.camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 60);
    const baseTarget = new THREE.Vector3(0, 0.72, 0.04);
    const portraitScale = aspect < 0.85 ? THREE.MathUtils.clamp(0.98 / aspect, 1.0, 1.72) : 1.0;
    this.camera.position.set(
      2.88 * portraitScale,
      1.48 + (portraitScale - 1) * 0.25,
      -1.36 * portraitScale
    );

    // --- OrbitControls (touch orbit, pinch zoom, pan) ---
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(baseTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;
    this.controls.minDistance = 1.25;
    this.controls.maxDistance = 7.8;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minPolarAngle = 0.12;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.update();

    // --- Studio 3-Point Lighting Rig ---
    const hemiLight = new THREE.HemisphereLight(0xd4e4f7, 0x6c655c, 0.92);
    hemiLight.position.set(0, 8, 0);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.2);
    keyLight.position.set(3.2, 5.4, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 15;
    const frustum = 2.6;
    keyLight.shadow.camera.left = -frustum;
    keyLight.shadow.camera.right = frustum;
    keyLight.shadow.camera.top = frustum;
    keyLight.shadow.camera.bottom = -frustum;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3;
    this.scene.add(keyLight);

    // Cool rear rim light to separate the black MP6 barrel and shoulders cleanly
    const rimLight = new THREE.DirectionalLight(0xdbe8ff, 1.05);
    rimLight.position.set(-2.6, 3.4, -3.2);
    this.scene.add(rimLight);

    // Gentle back-left fill so the diagonal rifle on the soldier's back has crisp detail
    const fillLight = new THREE.DirectionalLight(0xeef2f7, 0.68);
    fillLight.position.set(3.2, 2.1, -2.6);
    this.scene.add(fillLight);

    // --- Procedural Textures ---
    const maxAnisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);
    const textures = createProceduralTextures(maxAnisotropy);
    this.disposables.push(() => textures.dispose());

    // --- Ground Disc / Studio Turntable Plinth (top surface flush at y = 0) ---
    const discGroup = new THREE.Group();
    discGroup.name = 'GroundDisc';
    this.scene.add(discGroup);

    const discTopGeo = new THREE.CylinderGeometry(1.72, 1.72, 0.06, 64);
    const discTopMat = new THREE.MeshStandardMaterial({
      map: textures.groundDiscMap,
      roughnessMap: textures.groundRoughnessMap,
      roughness: 0.92,
      metalness: 0.04,
    });
    const discSideMat = new THREE.MeshStandardMaterial({
      color: 0x7b8590,
      roughness: 0.72,
      metalness: 0.2,
    });
    const discMesh = new THREE.Mesh(discTopGeo, [discSideMat, discTopMat, discSideMat]);
    discMesh.position.y = -0.03;
    discMesh.receiveShadow = true;
    discGroup.add(discMesh);

    const rimCollarGeo = new THREE.TorusGeometry(1.72, 0.012, 10, 80);
    rimCollarGeo.rotateX(Math.PI / 2);
    const rimCollarMat = new THREE.MeshStandardMaterial({
      color: 0x5c6672,
      roughness: 0.42,
      metalness: 0.55,
    });
    const rimCollar = new THREE.Mesh(rimCollarGeo, rimCollarMat);
    rimCollar.position.y = -0.002;
    discGroup.add(rimCollar);

    // Soft radial contact shadow directly beneath the soldier's boots
    const contactShadowGeo = new THREE.PlaneGeometry(1.45, 1.45);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.position.y = 0.002;
    discGroup.add(contactShadow);

    this.disposables.push(() => {
      discTopGeo.dispose();
      discTopMat.dispose();
      discSideMat.dispose();
      rimCollarGeo.dispose();
      rimCollarMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
    });

    // --- Hero Soldier & Black MP6 Assault Rifle ---
    const soldier = createSoldier(textures);
    this.scene.add(soldier.root);
    this.disposables.push(() => soldier.dispose());

    const rifle = createMP6Rifle(textures.muzzleStarMap);
    this.scene.add(rifle.root);
    this.disposables.push(() => rifle.dispose());

    // --- Animation Controller ---
    this.controller = new SoldierAnimationController(soldier, rifle, callbacks.onPhaseChange);
    this.controller.reset();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // --- Event Listeners ---
    this.handleResizeBound = this.handleResize.bind(this);
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
      callbacks.onContextLost?.();
    };
    this.handleContextRestoredBound = () => {
      callbacks.onContextRestored?.();
    };

    window.addEventListener('resize', this.handleResizeBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.handleContextRestoredBound
    );

    this.resizeObserver = new ResizeObserver(this.handleResizeBound);
    this.resizeObserver.observe(container);

    // Start continuous render loop
    this.lastTime = performance.now();
    this.tick();
  }

  private handleResize(): void {
    if (this.isDisposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDisposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.isDisposed) return;

    const now = performance.now();
    const delta = Math.max(0, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.controller.update(delta);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public setMode(mode: ViewerMode): void {
    this.controller.setMode(mode);
  }

  public setPaused(paused: boolean): void {
    this.controller.setPaused(paused);
  }

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    this.resizeObserver.disconnect();
    window.removeEventListener('resize', this.handleResizeBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.handleContextRestoredBound
    );

    this.controls.dispose();
    this.disposables.forEach((fn) => fn());
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
