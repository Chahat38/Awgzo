import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { Observer } from 'gsap/Observer';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import Lenis from 'lenis';
import { setActiveLenis } from './scrollCore';

let pluginsRegistered = false;

export function registerMotionPlugins() {
  if (pluginsRegistered) return;
  gsap.registerPlugin(
    ScrollTrigger,
    SplitText,
    Flip,
    Observer,
    DrawSVGPlugin,
    CustomEase,
    ScrollToPlugin
  );
  CustomEase.create('awgzoOut', '0.16, 1, 0.3, 1');
  CustomEase.create('awgzoSnap', '0.68, -0.55, 0.265, 1.55');
  // Mobile browsers fire resize when the URL bar hides/shows; refreshing pinned
  // sections on that event makes them jump or collapse. Ignore those resizes.
  ScrollTrigger.config({ ignoreMobileResize: true });
  pluginsRegistered = true;
}

/** Re-measure pinned ScrollTriggers after lazy content or navigation. */
export function refreshMotion() {
  registerMotionPlugins();
  ScrollTrigger.refresh();
}

export function initSmoothScroll(
  onUpdate?: (metrics: { progress: number; velocity: number; scrollY: number }) => void
): () => void {
  registerMotionPlugins();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lenis = new Lenis({
    duration: prefersReducedMotion ? 0 : 1.15,
    smoothWheel: !prefersReducedMotion,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });

  setActiveLenis(lenis);

  const onLenisScroll = (e: any) => {
    ScrollTrigger.update();
    if (onUpdate) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      onUpdate({
        progress,
        velocity: e?.velocity ?? 0,
        scrollY: window.scrollY,
      });
    }
  };

  lenis.on('scroll', onLenisScroll);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const onLoadRefresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoadRefresh);
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  return () => {
    window.removeEventListener('load', onLoadRefresh);
    gsap.ticker.remove(tick);
    lenis.off('scroll', onLenisScroll);
    lenis.destroy();
    setActiveLenis(null);
  };
}

export {
  scrollToSection,
  scrollToSectionWhenReady,
  scrollPageBy,
} from './scrollCore';
export { gsap, ScrollTrigger, SplitText, Flip, Observer };
