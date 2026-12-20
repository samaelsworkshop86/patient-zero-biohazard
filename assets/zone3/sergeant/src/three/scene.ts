import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSquad, type AnimationPhase } from './sergeant';
import { createSergeantTextures } from './textures';

export interface SergeantViewerCallbacks {
  onPhaseChange: (phase: AnimationPhase) => void;
  onFirstInteract?: () => void;
  onContextLost?: (lost: boolean) => void;
}

export interface SergeantViewerHandle {
  dispose: () => void;
  resetView: () => void;
  selectPhase: (phaseIndex: number) => void;
  setAutoLoop: (autoLoop: boolean) => void;
  setPaused: (paused: boolean) => void;
}

/** Detect software WebGL rasterizers (SwiftShader, llvmpipe, WARP) for rendering cost only. */
function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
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

/**
 * Computes a close elevated front-facing camera distance that fills portrait
 * phone screens (~55-65% height) while keeping all 4 characters fully visible
 * across every phase including the closest ATTACK advance.
 */
function computeSquadFramingDistance(
  aspect: number,
  fovDeg: number,
  width: number,
  height: number,
  frontZ: number,
): number {
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const tanHalfV = Math.tan(vFov * 0.5);
  const tanHalfH = tanHalfV * aspect;

  // Tight horizontal margins on portrait while reserving room above bottom control bar
  const widthFill = aspect < 0.78 ? 0.93 : 0.72;
  const heightFill = aspect < 0.78 ? 0.58 : 0.56;

  const distForWidth = (width * 0.5) / (tanHalfH * widthFill) + frontZ * 0.52;
  const distForHeight = (height * 0.5) / (tanHalfV * heightFill) + frontZ * 0.35;

  return Math.max(distForWidth, distForHeight, 4.1);
}

export function mountSergeantViewer(
  container: HTMLElement,
  callbacks: SergeantViewerCallbacks,
): SergeantViewerHandle {
  const isSoftwareGl = detectSoftwareWebGL();
  const bgColor = 0xeaebee;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgColor);
  scene.fog = new THREE.Fog(bgColor, 14, 34);

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);
  const aspect = width / height;

  const getFovForAspect = (a: number) => (a < 0.78 ? 46 : 38);
  const camera = new THREE.PerspectiveCamera(getFovForAspect(aspect), aspect, 0.1, 60);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  // Studio environment reflections (PMREM RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  // Balanced 3-point studio lighting + cool/warm Hemisphere fill
  const hemiLight = new THREE.HemisphereLight(0xeaf1fa, 0xd8d5ce, 0.94);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.95);
  keyLight.position.set(4.5, 7.2, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  const d = 3.2;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  // Cool rim/backlight separates dark berets, helmets, boots, and MP6s cleanly from light backdrop
  const rimLight = new THREE.DirectionalLight(0xc8dcf5, 0.95);
  rimLight.position.set(-4.2, 4.8, -5.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xdce4ee, 0.55);
  fillLight.position.set(-5.0, 2.8, 3.6);
  scene.add(fillLight);

  // Procedural textures + Sergeant + 3 helmeted squad soldiers
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createSergeantTextures(maxAniso);
  const squad = buildSquad(textures);
  scene.add(squad.group);

  // Soft ground shadow receiver plane
  const shadowFloorGeo = new THREE.PlaneGeometry(22, 22);
  shadowFloorGeo.rotateX(-Math.PI / 2);
  const shadowFloorMat = new THREE.ShadowMaterial({
    color: 0x1d232b,
    opacity: 0.22,
  });
  const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
  shadowFloor.position.y = 0;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Individual soft radial contact shadow disc beneath each of the 4 soldiers
  const contactGeo = new THREE.PlaneGeometry(1.36, 1.15);
  contactGeo.rotateX(-Math.PI / 2);
  const contactMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const contactShadows = squad.shadowAnchors.map((_, idx) => {
    const disc = new THREE.Mesh(contactGeo, contactMat);
    disc.position.y = 0.004;
    if (idx === 0) {
      disc.scale.set(1.08, 1.08, 1);
    } else {
      disc.scale.set(0.95, 0.95, 1);
    }
    scene.add(disc);
    return disc;
  });

  // OrbitControls: damping, pinch/scroll zoom, touch orbit
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.minDistance = 2.0;
  controls.maxDistance = 14.0;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI * 0.495;

  let userHasAdjustedZoom = false;
  let lastNotifiedInteract = false;

  const setDefaultCamera = (curAspect: number) => {
    const nextFov = getFovForAspect(curAspect);
    camera.fov = nextFov;
    camera.updateProjectionMatrix();

    const dist = computeSquadFramingDistance(
      curAspect,
      nextFov,
      squad.boundingWidth,
      squad.boundingHeight,
      squad.frontZ,
    );
    // Gentle elevation separates rear soldier over shoulders while shifting group above bottom bar
    const elevation = curAspect < 0.78 ? 1.45 : 0.72;
    const targetYShift = curAspect < 0.78 ? -0.22 : -0.26;
    camera.position.set(
      squad.centerX,
      squad.centerY + elevation + targetYShift * 0.55,
      dist,
    );
    controls.target.set(squad.centerX, squad.centerY + 0.04 + targetYShift, 0.05);
    controls.update();
  };

  setDefaultCamera(aspect);

  const onControlsStart = () => {
    userHasAdjustedZoom = true;
    if (!lastNotifiedInteract) {
      lastNotifiedInteract = true;
      callbacks.onFirstInteract?.();
    }
  };
  controls.addEventListener('start', onControlsStart);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const handleResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const newAspect = w / h;

    camera.aspect = newAspect;
    camera.fov = getFovForAspect(newAspect);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);

    if (!userHasAdjustedZoom) {
      setDefaultCamera(newAspect);
    } else {
      const minFitDist =
        computeSquadFramingDistance(
          newAspect,
          camera.fov,
          squad.boundingWidth,
          squad.boundingHeight,
          squad.frontZ,
        ) * 0.85;
      const offset = camera.position.clone().sub(controls.target);
      if (offset.length() < minFitDist * 0.6) {
        offset.setLength(minFitDist);
        camera.position.copy(controls.target).add(offset);
      }
      controls.update();
    }
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  window.addEventListener('resize', handleResize);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost?.(true);
  };
  const onContextRestored = () => {
    callbacks.onContextLost?.(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  let frameId = 0;
  let disposed = false;
  let lastPhase: AnimationPhase | null = null;
  let prevTime = performance.now();

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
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
  };

  const tick = () => {
    if (disposed) return;

    const now = performance.now();
    const deltaSeconds = Math.min((now - prevTime) * 0.001, 0.05);
    prevTime = now;

    const phase = squad.update(deltaSeconds);

    if (phase !== lastPhase) {
      lastPhase = phase;
      callbacks.onPhaseChange(phase);
    }

    const stanceExpand = phase === 'AIM / SHOOT' || phase === 'ATTACK' ? 1.14 : 1.0;
    for (let i = 0; i < contactShadows.length; i++) {
      const disc = contactShadows[i];
      const anchor = squad.shadowAnchors[i];
      disc.position.x = anchor.x;
      disc.position.z = anchor.z;
      const baseScale = i === 0 ? 1.08 : 0.95;
      disc.scale.set(baseScale * stanceExpand, baseScale * stanceExpand, 1);
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  tick();

  return {
    resetView: () => {
      userHasAdjustedZoom = false;
      setDefaultCamera(camera.aspect);
    },
    selectPhase: (phaseIndex: number) => {
      squad.setPhase(phaseIndex, false);
      const nextPhase = squad.update(0);
      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        callbacks.onPhaseChange(nextPhase);
      }
    },
    setAutoLoop: (autoLoop: boolean) => {
      squad.setAutoLoop(autoLoop);
    },
    setPaused: (paused: boolean) => {
      prevTime = performance.now();
      squad.setPaused(paused);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      squad.dispose();
      textures.dispose();
      shadowFloorGeo.dispose();
      shadowFloorMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      envTarget.texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
