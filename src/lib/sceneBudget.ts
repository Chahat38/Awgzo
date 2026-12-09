/**
 * One-active-scene budget for WebGL.
 *
 * Several sections of the site (ambient background, services particle morph,
 * footer logo, 360° viewer) each own a canvas. Rendering all of them at once
 * burns GPU time and can exhaust browser WebGL contexts. Each scene registers
 * when it is on screen and asks {@link canRenderScene} before drawing, so only
 * the highest-priority visible scene renders. The ambient background is the
 * fallback and is paused whenever a section scene is active.
 */
export type SceneId = 'xr' | 'pano' | 'services' | 'footer' | 'persistent';

const PRIORITY: SceneId[] = ['xr', 'pano', 'services', 'footer', 'persistent'];
const owners = new Map<SceneId, Set<symbol>>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function visibleCount(id: SceneId): number {
  return owners.get(id)?.size ?? 0;
}

export interface SceneController {
  setVisible(isVisible: boolean): void;
  release(): void;
}

/**
 * Register one scene instance. Multiple instances of the same scene (for
 * example the inline 360° viewer and its modal) are reference-counted so one
 * closing does not stop the other.
 */
export function createSceneController(id: SceneId): SceneController {
  const token = Symbol(id);
  let active = false;

  return {
    setVisible(isVisible: boolean) {
      if (isVisible === active) return;
      active = isVisible;
      let set = owners.get(id);
      if (!set) {
        set = new Set();
        owners.set(id, set);
      }
      if (isVisible) set.add(token);
      else set.delete(token);
      if (set.size === 0) owners.delete(id);
      emit();
    },
    release() {
      this.setVisible(false);
    },
  };
}

export function getActiveScene(): SceneId | null {
  for (const id of PRIORITY) {
    if (visibleCount(id) > 0) return id;
  }
  return null;
}

/** True when this scene is allowed to draw right now. */
export function canRenderScene(id: SceneId): boolean {
  const active = getActiveScene();
  if (active === null) return id === 'persistent';
  return active === id;
}

export function subscribeSceneBudget(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Respect the browser/OS data-saver setting before downloading heavy 3D. */
export function prefersSaveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(connection?.saveData);
}

/** Skip non-essential WebGL on low-end/reduced-data devices. */
export function shouldUseHeavy3D(): boolean {
  return !prefersSaveData();
}
