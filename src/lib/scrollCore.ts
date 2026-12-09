/**
 * Scroll helpers with **no GSAP import**.
 *
 * They live in their own module so that Navbar, the assistant and other
 * always-on components can jump to sections without pulling the GSAP/Lenis
 * bundle into the entry chunk. `lib/scroll.ts` (the GSAP wrapper) registers the
 * live Lenis instance here.
 */

export interface LenisHandle {
  scroll: number;
  scrollTo(target: unknown, options?: { offset?: number; duration?: number; immediate?: boolean }): void;
}

let activeLenis: LenisHandle | null = null;

export function setActiveLenis(lenis: LenisHandle | null) {
  activeLenis = lenis;
}

export function getActiveLenis(): LenisHandle | null {
  return activeLenis;
}

export function scrollToSection(sectionId: string, immediate = false) {
  const cleanId = sectionId.replace(/^#/, '');
  const el = document.getElementById(cleanId);
  if (!el) return;

  if (activeLenis) {
    activeLenis.scrollTo(el, {
      offset: 0,
      duration: immediate ? 0 : 1.1,
      immediate,
    });
  } else {
    el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  }
}

/**
 * Cross-page section links: lazy sections, images and pinned ScrollTriggers can
 * move the target after the first jump. Keep re-aligning briefly so the link
 * always lands on the requested section instead of an old scroll position.
 */
export function scrollToSectionWhenReady(sectionId: string, durationMs = 2200) {
  const cleanId = sectionId.replace(/^#/, '');
  let raf = 0;
  let stopped = false;
  const start = performance.now();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('keydown', stop);
  };

  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  window.addEventListener('keydown', stop);

  // ScrollTrigger is only needed to re-measure pinned sections. Load the GSAP
  // wrapper lazily so the initial entry chunk stays free of GSAP.
  void import('./scroll')
    .then(({ refreshMotion }) => refreshMotion())
    .catch(() => {
      /* scroll still works without GSAP */
    });

  const align = () => {
    if (stopped) return;
    const el = document.getElementById(cleanId);
    if (el && Math.abs(el.getBoundingClientRect().top) > 2) {
      scrollToSection(cleanId, true);
    }
    if (performance.now() - start < durationMs) {
      raf = requestAnimationFrame(align);
    } else {
      stop();
    }
  };

  raf = requestAnimationFrame(align);
  return stop;
}

export function scrollPageBy(deltaY: number) {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    const nextY = Math.max(0, activeLenis.scroll + deltaY);
    activeLenis.scrollTo(nextY, { immediate: true });
  } else {
    window.scrollBy({ top: deltaY, behavior: 'auto' });
  }
}

export { activeLenis };
