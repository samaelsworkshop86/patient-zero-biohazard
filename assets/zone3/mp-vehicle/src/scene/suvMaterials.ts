import * as THREE from 'three';
import type { SuvTextureSet } from './textures';

export interface SuvMaterialLibrary {
  bodyWhite: THREE.MeshPhysicalMaterial;
  blackChrome: THREE.MeshPhysicalMaterial;
  trimBlack: THREE.MeshStandardMaterial;
  glossBlack: THREE.MeshPhysicalMaterial;
  underbodyDark: THREE.MeshStandardMaterial;
  interiorDark: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  mirrorGlass: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  rimAlloy: THREE.MeshStandardMaterial;
  rimDarkBarrel: THREE.MeshStandardMaterial;
  brakeDisc: THREE.MeshStandardMaterial;
  brakeCaliper: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  grilleMesh: THREE.MeshStandardMaterial;
  headlightHousing: THREE.MeshStandardMaterial;
  headlightClearLens: THREE.MeshPhysicalMaterial;
  headlightDrl: THREE.MeshStandardMaterial;
  amberMarker: THREE.MeshStandardMaterial;
  taillightLens: THREE.MeshPhysicalMaterial;
  taillightLed: THREE.MeshStandardMaterial;
  reverseLight: THREE.MeshStandardMaterial;
  lightbarBase: THREE.MeshStandardMaterial;
  lightbarBlueLens: THREE.MeshPhysicalMaterial;
  lightbarRedLens: THREE.MeshPhysicalMaterial;
  lightbarBlueLed: THREE.MeshStandardMaterial;
  lightbarRedLed: THREE.MeshStandardMaterial;
  lightbarClearLed: THREE.MeshStandardMaterial;
  mpDoorDecal: THREE.MeshBasicMaterial;
  mpHoodDecal: THREE.MeshBasicMaterial;
  panelSeam: THREE.MeshStandardMaterial;
  plateFace: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createSuvMaterials(textures: SuvTextureSet): SuvMaterialLibrary {
  const bodyWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf4f6f9,
    metalness: 0.08,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.055,
    envMapIntensity: 0.85,
  });

  // Glossy dark gunmetal-obsidian black chrome for rear hatch, rear quarters, D-pillars & rear bumper
  const blackChrome = new THREE.MeshPhysicalMaterial({
    color: 0x343c4a,
    metalness: 0.94,
    roughness: 0.13,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.45,
  });

  const trimBlack = new THREE.MeshStandardMaterial({
    color: 0x1c2026,
    metalness: 0.06,
    roughness: 0.72,
    envMapIntensity: 0.65,
  });

  const glossBlack = new THREE.MeshPhysicalMaterial({
    color: 0x12161c,
    metalness: 0.16,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.15,
  });

  const underbodyDark = new THREE.MeshStandardMaterial({
    color: 0x111419,
    metalness: 0.12,
    roughness: 0.9,
    envMapIntensity: 0.35,
  });

  const interiorDark = new THREE.MeshStandardMaterial({
    color: 0x1a1e25,
    metalness: 0.0,
    roughness: 0.88,
    envMapIntensity: 0.25,
  });

  const windowGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0b121a,
    metalness: 0.12,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 0.88,
  });

  const mirrorGlass = new THREE.MeshPhysicalMaterial({
    color: 0xd0d8e2,
    metalness: 0.98,
    roughness: 0.05,
    clearcoat: 1.0,
    envMapIntensity: 1.2,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xe2e7ee,
    metalness: 0.96,
    roughness: 0.12,
    envMapIntensity: 1.15,
  });

  const rimAlloy = new THREE.MeshStandardMaterial({
    color: 0xcbd2db,
    metalness: 0.88,
    roughness: 0.22,
    envMapIntensity: 1.05,
  });

  const rimDarkBarrel = new THREE.MeshStandardMaterial({
    color: 0x2c323b,
    metalness: 0.78,
    roughness: 0.4,
    envMapIntensity: 0.85,
  });

  const brakeDisc = new THREE.MeshStandardMaterial({
    color: 0x7b818a,
    metalness: 0.84,
    roughness: 0.42,
    envMapIntensity: 0.8,
  });

  const brakeCaliper = new THREE.MeshStandardMaterial({
    color: 0x252a32,
    metalness: 0.42,
    roughness: 0.52,
    envMapIntensity: 0.6,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.tireTreadColor,
    bumpMap: textures.tireTreadBump,
    bumpScale: 0.018,
    roughnessMap: textures.tireTreadRoughness,
    roughness: 0.94,
    metalness: 0.02,
    envMapIntensity: 0.45,
  });

  const grilleMesh = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.grilleMeshColor,
    bumpMap: textures.grilleMeshBump,
    bumpScale: 0.012,
    roughness: 0.58,
    metalness: 0.22,
    envMapIntensity: 0.65,
  });

  const headlightHousing = new THREE.MeshStandardMaterial({
    color: 0x161a20,
    metalness: 0.55,
    roughness: 0.34,
    envMapIntensity: 0.85,
  });

  const headlightClearLens = new THREE.MeshPhysicalMaterial({
    color: 0xf4f8ff,
    metalness: 0.0,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    envMapIntensity: 1.5,
  });

  const headlightDrl = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    emissive: 0xe6f0ff,
    emissiveIntensity: 0.9,
    roughness: 0.16,
    metalness: 0.05,
  });

  const amberMarker = new THREE.MeshStandardMaterial({
    color: 0xf59216,
    emissive: 0xd96e08,
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.05,
  });

  const taillightLens = new THREE.MeshPhysicalMaterial({
    color: 0xc21622,
    metalness: 0.04,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 1.35,
  });

  const taillightLed = new THREE.MeshStandardMaterial({
    color: 0xff2b36,
    emissive: 0xe61622,
    emissiveIntensity: 1.25,
    roughness: 0.15,
  });

  const reverseLight = new THREE.MeshStandardMaterial({
    color: 0xebeff4,
    emissive: 0xdbe3ee,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.2,
  });

  const lightbarBase = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    metalness: 0.42,
    roughness: 0.46,
    envMapIntensity: 0.75,
  });

  const lightbarBlueLens = new THREE.MeshPhysicalMaterial({
    color: 0x0f56e8,
    emissive: 0x0a39ad,
    emissiveIntensity: 0.34,
    metalness: 0.04,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    envMapIntensity: 1.35,
  });

  const lightbarRedLens = new THREE.MeshPhysicalMaterial({
    color: 0xd91a24,
    emissive: 0xa10d15,
    emissiveIntensity: 0.34,
    metalness: 0.04,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    envMapIntensity: 1.35,
  });

  const lightbarBlueLed = new THREE.MeshStandardMaterial({
    color: 0x5ca4ff,
    emissive: 0x1e74ff,
    emissiveIntensity: 1.35,
    roughness: 0.15,
  });

  const lightbarRedLed = new THREE.MeshStandardMaterial({
    color: 0xff5a5a,
    emissive: 0xf51c1c,
    emissiveIntensity: 1.35,
    roughness: 0.15,
  });

  const lightbarClearLed = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    emissive: 0xdfeaff,
    emissiveIntensity: 0.7,
    roughness: 0.12,
  });

  const mpDoorDecal = new THREE.MeshBasicMaterial({
    color: 0x000000,
    map: textures.mpDoorDecal,
    transparent: true,
    alphaTest: 0.05,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  const mpHoodDecal = new THREE.MeshBasicMaterial({
    color: 0x000000,
    map: textures.mpHoodDecal,
    transparent: true,
    alphaTest: 0.05,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  const panelSeam = new THREE.MeshStandardMaterial({
    color: 0x7b838e,
    roughness: 0.75,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const plateFace = new THREE.MeshStandardMaterial({
    map: textures.plateTexture,
    roughness: 0.38,
    metalness: 0.12,
    envMapIntensity: 0.65,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.92,
  });

  const all: THREE.Material[] = [
    bodyWhite,
    blackChrome,
    trimBlack,
    glossBlack,
    underbodyDark,
    interiorDark,
    windowGlass,
    mirrorGlass,
    chrome,
    rimAlloy,
    rimDarkBarrel,
    brakeDisc,
    brakeCaliper,
    tireRubber,
    grilleMesh,
    headlightHousing,
    headlightClearLens,
    headlightDrl,
    amberMarker,
    taillightLens,
    taillightLed,
    reverseLight,
    lightbarBase,
    lightbarBlueLens,
    lightbarRedLens,
    lightbarBlueLed,
    lightbarRedLed,
    lightbarClearLed,
    mpDoorDecal,
    mpHoodDecal,
    panelSeam,
    plateFace,
    contactShadow,
  ];

  return {
    bodyWhite,
    blackChrome,
    trimBlack,
    glossBlack,
    underbodyDark,
    interiorDark,
    windowGlass,
    mirrorGlass,
    chrome,
    rimAlloy,
    rimDarkBarrel,
    brakeDisc,
    brakeCaliper,
    tireRubber,
    grilleMesh,
    headlightHousing,
    headlightClearLens,
    headlightDrl,
    amberMarker,
    taillightLens,
    taillightLed,
    reverseLight,
    lightbarBase,
    lightbarBlueLens,
    lightbarRedLens,
    lightbarBlueLed,
    lightbarRedLed,
    lightbarClearLed,
    mpDoorDecal,
    mpHoodDecal,
    panelSeam,
    plateFace,
    contactShadow,
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}
