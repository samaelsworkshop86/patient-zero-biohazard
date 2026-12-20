import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { createAutomotiveStudioEnv } from './studioEnv';
import { createSuvTextures } from './textures';
import { createSuvMaterials } from './suvMaterials';
import { buildMilitaryPoliceSUV } from './buildMilitaryPoliceSUV';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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

export function MilitaryPoliceViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMessage('WebGL is unavailable in this browser.');
      return;
    }

    const bgHex = 0xe4e8ed;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.style.pointerEvents = 'auto';
    canvas.style.userSelect = 'none';

    renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    renderer.setClearColor(bgHex, 1);
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 15, 34);

    // High-contrast automotive studio environment map so black chrome rear shows crisp
    // dark-to-silver specular reflection bands on both GPU and software WebGL
    const envTarget = createAutomotiveStudioEnv(renderer);
    scene.environment = envTarget.texture;

    // Camera framed at a heroic front three-quarter angle showing:
    //  - Front grille & clear headlights
    //  - Bold black "MP" on the hood AND right front door
    //  - Blue-and-red emergency roof light bar
    //  - Detailed wheels & black SUV trim
    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(1, container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 80);

    const controls = new OrbitControls(camera, canvas);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.rotateSpeed = 1.0;
    controls.zoomSpeed = 1.0;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.cursorStyle = 'grab';
    controls.minDistance = 3.2;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI / 2 - 0.025;

    // Balanced warm/cool studio 3-point lighting rig (1 shadow-casting key light)
    const hemiLight = new THREE.HemisphereLight(0xdfe8f5, 0x89929e, 0.92);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.05);
    keyLight.position.set(5.5, 8.5, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 22;
    const d = 4.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    // Subtle cool rim/backlight separating white roof & catching gleaming highlights on the black chrome rear
    const rimLight = new THREE.DirectionalLight(0xdce8f8, 1.35);
    rimLight.position.set(-5.4, 5.0, -6.2);
    scene.add(rimLight);

    // Soft side fill so the left door MP decal and wheels stay crisp when orbiting
    const fillLight = new THREE.DirectionalLight(0xeef3fa, 0.62);
    fillLight.position.set(-6.2, 2.8, 3.0);
    scene.add(fillLight);

    // Studio softbox area lights for elongated automotive clearcoat & black-chrome reflections (GPU only)
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight(0xffffff, 1.85, 4.4, 6.8);
      topSoftbox.position.set(0, 5.8, 0.0);
      topSoftbox.lookAt(0, 1.0, 0.0);
      scene.add(topSoftbox);

      const sideSoftbox = new THREE.RectAreaLight(0xf2f6ff, 1.15, 6.0, 1.8);
      sideSoftbox.position.set(5.4, 2.3, 0.4);
      sideSoftbox.lookAt(0, 1.1, 0.1);
      scene.add(sideSoftbox);

      const rearSoftbox = new THREE.RectAreaLight(0xf5f8ff, 2.2, 5.2, 2.6);
      rearSoftbox.position.set(1.2, 2.8, -5.8);
      rearSoftbox.lookAt(0, 1.1, -1.6);
      scene.add(rearSoftbox);
    }

    // Build procedural textures, PBR materials, and the lone Military Police SUV
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textures = createSuvTextures(maxAnisotropy);
    const materials = createSuvMaterials(textures);
    const suv = buildMilitaryPoliceSUV(materials);
    scene.add(suv);

    // Compute exact bounding box & front three-quarter framing basis so the entire
    // SUV fits with comfortable margin at any aspect ratio (portrait, square, landscape).
    suv.updateMatrixWorld(true);
    const suvBox = new THREE.Box3().setFromObject(suv);
    const suvCenter = new THREE.Vector3();
    suvBox.getCenter(suvCenter);
    // Keep visual anchor balanced slightly below pure top-lightbar midpoint
    const targetPoint = new THREE.Vector3(
      suvCenter.x,
      suvCenter.y - 0.04,
      suvCenter.z + 0.04,
    );

    const viewDir = new THREE.Vector3(4.55, 1.16, 5.13).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const viewRight = new THREE.Vector3()
      .crossVectors(worldUp, viewDir)
      .normalize();
    const viewUp = new THREE.Vector3()
      .crossVectors(viewDir, viewRight)
      .normalize();

    const boxCorners: THREE.Vector3[] = [];
    for (const x of [suvBox.min.x, suvBox.max.x]) {
      for (const y of [suvBox.min.y, suvBox.max.y]) {
        for (const z of [suvBox.min.z, suvBox.max.z]) {
          boxCorners.push(new THREE.Vector3(x, y, z).sub(targetPoint));
        }
      }
    }

    const fitCameraToViewport = (aspect: number) => {
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const tanHalfV = Math.tan(fovRad / 2);
      const tanHalfH = tanHalfV * Math.max(0.25, aspect);
      // Generous margin so mirrors, bumpers, tires, and light bar never touch edges
      const padX = aspect < 1 ? 1.24 : 1.32;
      const padY = aspect < 1 ? 1.45 : 1.36;

      let requiredDist = 0;
      for (const rel of boxCorners) {
        const px = Math.abs(rel.dot(viewRight));
        const py = Math.abs(rel.dot(viewUp));
        const pz = rel.dot(viewDir);
        const distH = pz + (px * padX) / tanHalfH;
        const distV = pz + (py * padY) / tanHalfV;
        requiredDist = Math.max(requiredDist, distH, distV);
      }

      controls.target.copy(targetPoint);
      camera.position
        .copy(targetPoint)
        .addScaledVector(viewDir, requiredDist);
      camera.far = Math.max(80, requiredDist * 4.5);
      camera.updateProjectionMatrix();
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.near = Math.max(18, requiredDist * 1.8);
        scene.fog.far = Math.max(40, requiredDist * 3.4);
      }
      controls.maxDistance = Math.max(14, requiredDist * 1.85);
      controls.update();
    };

    fitCameraToViewport(camera.aspect);

    // Simple ground shadow only (soft contact shadow plane + real ShadowMaterial receiver)
    const contactPlaneGeo = new THREE.PlaneGeometry(4.15, 6.1);
    contactPlaneGeo.rotateX(-Math.PI / 2);
    const contactPlane = new THREE.Mesh(contactPlaneGeo, materials.contactShadow);
    contactPlane.position.set(0, 0.002, 0.02);
    contactPlane.renderOrder = -1;
    scene.add(contactPlane);

    const shadowCatcherGeo = new THREE.PlaneGeometry(36, 36);
    shadowCatcherGeo.rotateX(-Math.PI / 2);
    const shadowCatcherMat = new THREE.ShadowMaterial({
      color: 0x161d28,
      opacity: 0.20,
    });
    const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, shadowCatcherMat);
    shadowCatcher.receiveShadow = true;
    shadowCatcher.position.y = 0;
    scene.add(shadowCatcher);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // On-demand coalesced rendering loop with software-WebGL fence sync pacing
    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let hasUserInteracted = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const startedAt = performance.now();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && performance.now() - startedAt < 120) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const moving = controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || (!isSoftwareGl && moving)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const onControlsStart = () => {
      hasUserInteracted = true;
      canvas.style.cursor = 'grabbing';
    };
    const onControlsEnd = () => {
      canvas.style.cursor = 'grab';
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);
    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
      );
      if (!hasUserInteracted) {
        fitCameraToViewport(camera.aspect);
      }
      requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
    const onContextRestored = () => {
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('end', onControlsEnd);
      controls.removeEventListener('change', requestRender);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();

      // Dispose all geometries and any cloned per-mesh materials
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const baseMats = new Set<THREE.Material>();
      Object.values(materials).forEach((val) => {
        if (val instanceof THREE.Material) baseMats.add(val);
      });
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry && !disposedGeos.has(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          const matList = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          for (const m of matList) {
            if (m && !baseMats.has(m)) m.dispose();
          }
        }
      });

      materials.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackMessage) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#e4e8ed] px-6 text-center text-sm text-[#323a46]">
        {fallbackMessage}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="pointer-events-auto h-full w-full touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
