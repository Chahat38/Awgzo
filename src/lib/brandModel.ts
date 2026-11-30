import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODEL_URL = '/assets/awgzo_logo.glb';

let modelPromise: Promise<THREE.Group> | null = null;

/**
 * Loads the AWGZO logo once and lets each WebGL scene clone it.
 * The HUD assistant and the footer both use the same small GLB file;
 * sharing the parsed scene avoids downloading and decoding it twice.
 */
export function loadBrandModel(): Promise<THREE.Group> {
  if (!modelPromise) {
    modelPromise = new Promise<THREE.Group>((resolve, reject) => {
      new GLTFLoader().load(MODEL_URL, (gltf) => resolve(gltf.scene), undefined, reject);
    }).catch((error: unknown) => {
      modelPromise = null;
      throw error;
    });
  }
  return modelPromise;
}

/** Returns an independent copy so each renderer can position/scale it freely. */
export async function createBrandModel(): Promise<THREE.Group> {
  const scene = await loadBrandModel();
  return scene.clone(true);
}
