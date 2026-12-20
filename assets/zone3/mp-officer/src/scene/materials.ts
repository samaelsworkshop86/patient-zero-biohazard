import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface OfficerMaterialSet {
  navyShirt: THREE.MeshStandardMaterial;
  navyTrousers: THREE.MeshStandardMaterial;
  navySeamDark: THREE.MeshStandardMaterial;
  vestBody: THREE.MeshStandardMaterial;
  vestWebbing: THREE.MeshStandardMaterial;
  vestPouch: THREE.MeshStandardMaterial;
  vestFrontMpPatch: THREE.MeshStandardMaterial;
  vestBackMpPatch: THREE.MeshStandardMaterial;
  capCrown: THREE.MeshStandardMaterial;
  capBrimUnder: THREE.MeshStandardMaterial;
  capMpPatch: THREE.MeshStandardMaterial;
  sleevePatch: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  lip: THREE.MeshStandardMaterial;
  hair: THREE.MeshStandardMaterial;
  eyeBrow: THREE.MeshStandardMaterial;
  eye: THREE.MeshStandardMaterial;
  eyelid: THREE.MeshStandardMaterial;
  beltLeather: THREE.MeshStandardMaterial;
  buckleSilver: THREE.MeshStandardMaterial;
  polymerBlack: THREE.MeshStandardMaterial;
  radioScreen: THREE.MeshStandardMaterial;
  bootLeather: THREE.MeshStandardMaterial;
  bootLace: THREE.MeshStandardMaterial;
  bootSole: THREE.MeshStandardMaterial;
  watchStrap: THREE.MeshStandardMaterial;
  brassButton: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createOfficerMaterials(textures: ProceduralTextureSet): OfficerMaterialSet {
  const navyShirt = new THREE.MeshStandardMaterial({
    map: textures.navyFabricMap,
    bumpMap: textures.navyFabricBump,
    bumpScale: 0.004,
    roughness: 0.86,
    metalness: 0.0,
  });

  const navyTrousers = new THREE.MeshStandardMaterial({
    map: textures.navyTrouserMap,
    bumpMap: textures.navyFabricBump,
    bumpScale: 0.0045,
    roughness: 0.88,
    metalness: 0.0,
  });

  const navySeamDark = new THREE.MeshStandardMaterial({
    color: 0x060d1c,
    roughness: 0.9,
    metalness: 0.0,
  });

  const vestBody = new THREE.MeshStandardMaterial({
    map: textures.vestNylonMap,
    bumpMap: textures.vestNylonBump,
    bumpScale: 0.008,
    roughness: 0.78,
    metalness: 0.03,
  });

  const vestWebbing = new THREE.MeshStandardMaterial({
    color: 0x0c0d10,
    bumpMap: textures.vestNylonBump,
    bumpScale: 0.006,
    roughness: 0.68,
    metalness: 0.05,
  });

  const vestPouch = new THREE.MeshStandardMaterial({
    color: 0x101114,
    bumpMap: textures.vestNylonBump,
    bumpScale: 0.007,
    roughness: 0.74,
    metalness: 0.04,
  });

  const vestFrontMpPatch = new THREE.MeshStandardMaterial({
    map: textures.vestFrontMpPatch,
    roughness: 0.72,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const vestBackMpPatch = new THREE.MeshStandardMaterial({
    map: textures.vestBackMpPatch,
    roughness: 0.72,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const capCrown = new THREE.MeshStandardMaterial({
    map: textures.capFabricMap,
    bumpMap: textures.navyFabricBump,
    bumpScale: 0.003,
    roughness: 0.80,
    metalness: 0.03,
  });

  const capBrimUnder = new THREE.MeshStandardMaterial({
    color: 0x050609,
    roughness: 0.94,
    metalness: 0.0,
  });

  const capMpPatch = new THREE.MeshStandardMaterial({
    map: textures.capMpPatch,
    roughness: 0.72,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const sleevePatch = new THREE.MeshStandardMaterial({
    map: textures.sleeveMpPatch,
    transparent: true,
    alphaTest: 0.25,
    roughness: 0.76,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const skin = new THREE.MeshStandardMaterial({
    map: textures.skinMap,
    roughness: 0.64,
    metalness: 0.0,
  });

  const lip = new THREE.MeshStandardMaterial({
    color: 0xb17965,
    roughness: 0.56,
    metalness: 0.0,
  });

  const hair = new THREE.MeshStandardMaterial({
    color: 0x221a15,
    roughness: 0.92,
    metalness: 0.0,
  });

  const eyeBrow = new THREE.MeshStandardMaterial({
    color: 0x231a14,
    roughness: 0.88,
    metalness: 0.0,
  });

  const eye = new THREE.MeshStandardMaterial({
    map: textures.eyeIrisMap,
    roughness: 0.16,
    metalness: 0.0,
  });

  const eyelid = new THREE.MeshStandardMaterial({
    color: 0x9c6d54,
    roughness: 0.66,
    metalness: 0.0,
  });

  const beltLeather = new THREE.MeshStandardMaterial({
    color: 0x121316,
    bumpMap: textures.leatherBump,
    bumpScale: 0.005,
    roughness: 0.42,
    metalness: 0.08,
  });

  const buckleSilver = new THREE.MeshStandardMaterial({
    color: 0xd0d6de,
    roughness: 0.24,
    metalness: 0.92,
  });

  const polymerBlack = new THREE.MeshStandardMaterial({
    color: 0x1d2026,
    roughness: 0.46,
    metalness: 0.12,
  });

  const radioScreen = new THREE.MeshStandardMaterial({
    color: 0x22332a,
    roughness: 0.22,
    metalness: 0.35,
  });

  const bootLeather = new THREE.MeshStandardMaterial({
    color: 0x111215,
    bumpMap: textures.leatherBump,
    bumpScale: 0.004,
    roughness: 0.36,
    metalness: 0.08,
  });

  const bootLace = new THREE.MeshStandardMaterial({
    color: 0x0a0b0d,
    roughness: 0.9,
    metalness: 0.0,
  });

  const bootSole = new THREE.MeshStandardMaterial({
    color: 0x141518,
    bumpMap: textures.rubberSoleBump,
    bumpScale: 0.009,
    roughness: 0.86,
    metalness: 0.0,
  });

  const watchStrap = new THREE.MeshStandardMaterial({
    color: 0x121418,
    roughness: 0.52,
    metalness: 0.15,
  });

  const brassButton = new THREE.MeshStandardMaterial({
    color: 0xc2a152,
    roughness: 0.3,
    metalness: 0.88,
  });

  const all: THREE.Material[] = [
    navyShirt,
    navyTrousers,
    navySeamDark,
    vestBody,
    vestWebbing,
    vestPouch,
    vestFrontMpPatch,
    vestBackMpPatch,
    capCrown,
    capBrimUnder,
    capMpPatch,
    sleevePatch,
    skin,
    lip,
    hair,
    eyeBrow,
    eye,
    eyelid,
    beltLeather,
    buckleSilver,
    polymerBlack,
    radioScreen,
    bootLeather,
    bootLace,
    bootSole,
    watchStrap,
    brassButton,
  ];

  return {
    navyShirt,
    navyTrousers,
    navySeamDark,
    vestBody,
    vestWebbing,
    vestPouch,
    vestFrontMpPatch,
    vestBackMpPatch,
    capCrown,
    capBrimUnder,
    capMpPatch,
    sleevePatch,
    skin,
    lip,
    hair,
    eyeBrow,
    eye,
    eyelid,
    beltLeather,
    buckleSilver,
    polymerBlack,
    radioScreen,
    bootLeather,
    bootLace,
    bootSole,
    watchStrap,
    brassButton,
    dispose: () => {
      for (const mat of all) {
        mat.dispose();
      }
    },
  };
}
