import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { createBrandModel } from '../../lib/brandModel';
import {
  canRenderScene,
  createSceneController,
  prefersReducedMotion,
  prefersSaveData,
} from '../../lib/sceneBudget';

/**
 * Footer atmosphere + 3D AWGZO logo.
 * Loaded only when the footer is close to the viewport so Three.js and the GLB
 * model never compete with the hero during the first paint.
 */
export default function FooterScene({
  sectionRef,
  logoSlotRef,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  logoSlotRef: RefObject<HTMLDivElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    // Data-saver visitors keep the lightweight CSS/logo fallback instead of a
    // WebGL context.
    if (prefersSaveData()) return;
    const reduced = prefersReducedMotion();

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: window.innerWidth >= 1024 });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 6;
    scene.add(camera);

    // The footer reuses the same canvas for the 3D AWGZO logo. It stays
    // front-facing and only leans a few degrees with the cursor.
    const logoScene = new THREE.Scene();
    const logoCamera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    logoCamera.position.z = 2.1;
    logoScene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(2, 3, 4);
    logoScene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xee8a52, 1.4);
    rimLight.position.set(-3, 1, -2);
    logoScene.add(rimLight);

    const logoBot = new THREE.Group();
    logoBot.rotation.order = 'YXZ';
    logoScene.add(logoBot);
    let logoReady = false;
    let logoViewport = { x: 0, y: 0, width: 0, height: 0 };

    const loadLogo = (attempt: number) => {
      createBrandModel()
        .then((model) => {
          if (disposed) return;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          model.position.sub(center);
          const holder = new THREE.Group();
          holder.add(model);
          holder.scale.setScalar(1 / Math.max(size.y, 0.0001));
          model.traverse((o) => {
            o.frustumCulled = false;
          });
          logoBot.add(holder);
          logoReady = true;
          const fallback = logoSlotRef.current?.querySelector('img, svg');
          if (fallback) (fallback as HTMLElement).style.opacity = '0';
          resize();
        })
        .catch(() => {
          if (!disposed && attempt < 3) window.setTimeout(() => loadLogo(attempt + 1), 1500 * attempt);
        });
    };
    loadLogo(1);

    const particleCount = 900;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = Math.random() * -45 + 10;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      color: 0xee8a52,
      transparent: true,
      opacity: 0.8,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const resize = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      renderer?.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();

      const slot = logoSlotRef.current;
      if (slot) {
        const footerRect = el.getBoundingClientRect();
        const slotRect = slot.getBoundingClientRect();
        logoViewport = {
          x: slotRect.left - footerRect.left,
          y: footerRect.bottom - slotRect.bottom,
          width: slotRect.width,
          height: slotRect.height,
        };
        logoCamera.aspect = slotRect.width / Math.max(1, slotRect.height);
        logoCamera.updateProjectionMatrix();
      }
    };
    resize();
    const logoResizeObserver = new ResizeObserver(resize);
    if (logoSlotRef.current) logoResizeObserver.observe(logoSlotRef.current);
    window.addEventListener('resize', resize);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let visible = true;
    const sceneCtl = createSceneController('footer');
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        sceneCtl.setVisible(visible);
      },
      { rootMargin: '120px' }
    );
    visibilityObserver.observe(el);

    let frame = 0;
    let lastFrame = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || !renderer || document.hidden || !canRenderScene('footer')) {
        lastFrame = now;
        return;
      }
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      if (!reduced) {
        const max = document.documentElement.scrollHeight - window.innerHeight || 1;
        const pageProgress = window.scrollY / max;
        camera.position.z += (6 - pageProgress * 38 - camera.position.z) * 0.08;
        camera.position.x += (pointerX * 1.2 - camera.position.x) * 0.05;
        camera.position.y += (-pointerY * 0.8 - camera.position.y) * 0.05;
        particles.rotation.z += 0.0003;
      }

      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, el.clientWidth, el.clientHeight);
      renderer.render(scene, camera);

      if (logoReady && logoViewport.width > 0 && logoViewport.height > 0) {
        if (!reduced) {
          logoBot.rotation.y = THREE.MathUtils.damp(logoBot.rotation.y, pointerX * 0.28, 5, dt);
          logoBot.rotation.x = THREE.MathUtils.damp(logoBot.rotation.x, -pointerY * 0.16, 5, dt);
        }
        renderer.setScissorTest(true);
        renderer.setViewport(logoViewport.x, logoViewport.y, logoViewport.width, logoViewport.height);
        renderer.setScissor(logoViewport.x, logoViewport.y, logoViewport.width, logoViewport.height);
        renderer.render(logoScene, logoCamera);
        renderer.setScissorTest(false);
      }
    };
    frame = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      sceneCtl.release();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      logoResizeObserver.disconnect();
      visibilityObserver.disconnect();
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer?.dispose();
    };
  }, [sectionRef, logoSlotRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
