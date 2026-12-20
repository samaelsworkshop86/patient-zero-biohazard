import * as THREE from 'three';

/**
 * Generates a high-contrast automotive photography studio environment map via PMREMGenerator.
 * Bright white overhead LED light strips, angled side softbox ribbons, and a crisp horizon
 * light band against dark studio cyclorama walls ensure glossy black chrome surfaces show
 * unmistakable dark-to-silver specular chrome gradients even in a single static frame
 * on both hardware GPUs and software WebGL.
 */
export function createAutomotiveStudioEnv(
  renderer: THREE.WebGLRenderer,
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  // Dark studio ambient dome so metallic chrome retains deep rich black regions between highlights
  envScene.background = new THREE.Color(0x141820);

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number],
    colorHex: number,
    intensity: number,
  ) => {
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Large dark floor bounce slightly brighter at edges to separate lower bumper bevels
  addPanel(32, 32, [0, -5, 0], [0, 0, 0], 0x262c36, 1.0);

  // Overhead studio softbox bank & parallel bright LED highlight strips
  addPanel(14, 2.2, [0, 8.5, -2.5], [0, 0, -1], 0xffffff, 4.2);
  addPanel(14, 2.0, [0, 8.5, 2.5], [0, 0, 1], 0xf4f8ff, 3.6);
  addPanel(2.4, 16, [-5.5, 8.2, 0], [0, 0, 0], 0xffffff, 3.8);
  addPanel(2.4, 16, [5.5, 8.2, 0], [0, 0, 0], 0xffffff, 3.8);

  // Crisp bright horizon reflection ribbon wrapping rear (-Z), sides (±X), and front (+Z)
  // This draws unmistakable chrome light-bands across vertical rear hatch, D-pillars, and bumpers
  addPanel(26, 2.4, [0, 2.1, -12], [0, 1.0, 0], 0xf8fbff, 3.4);
  addPanel(26, 1.4, [0, 5.2, -11.5], [0, 1.2, 0], 0xe8f1ff, 3.0);
  addPanel(24, 1.0, [0, -0.4, -12], [0, 0.4, 0], 0x9aa6b8, 1.8);

  // Angled side vertical reflection strips creating sleek longitudinal highlights on rear quarters
  addPanel(22, 1.9, [12, 2.2, 0], [0, 1.0, 0], 0xffffff, 2.9);
  addPanel(22, 1.9, [-12, 2.2, 0], [0, 1.0, 0], 0xf2f7ff, 2.9);
  addPanel(18, 1.2, [10.5, 5.2, -3.5], [0, 1.0, -1], 0xffffff, 3.2);
  addPanel(18, 1.2, [-10.5, 5.2, -3.5], [0, 1.0, -1], 0xffffff, 3.2);

  // Rear three-quarter diagonal accent blades specifically sculpted for black chrome tailgate corners
  addPanel(3.2, 9.0, [7.8, 3.0, -8.8], [0, 1.0, -1.5], 0xffffff, 3.6);
  addPanel(3.2, 9.0, [-7.8, 3.0, -8.8], [0, 1.0, -1.5], 0xeef5ff, 3.4);

  // Front fill softboxes
  addPanel(20, 2.0, [0, 2.6, 12], [0, 1.0, 0], 0xf4f7fc, 2.4);
  addPanel(14, 1.6, [0, 5.6, 11], [0, 1.0, 0], 0xffffff, 2.6);

  // Subtle cool-neutral cyclorama lower-side bounce bands so dark chrome never collapses to dead black
  addPanel(20, 2.2, [0, 0.5, -13], [0, 0.8, 0], 0x627084, 1.4);
  addPanel(20, 2.2, [13, 0.5, 0], [0, 0.8, 0], 0x5c697d, 1.3);
  addPanel(20, 2.2, [-13, 0.5, 0], [0, 0.8, 0], 0x5c697d, 1.3);

  const envRT = pmrem.fromScene(envScene, 0.03);

  // Dispose temporary studio geometry/materials
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  pmrem.dispose();

  return envRT;
}
