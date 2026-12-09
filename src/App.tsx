import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { RealityProvider, useReality } from './context/RealityContext';
import { BrandedLoader } from './components/common/BrandedLoader';
import { RealityCursor } from './components/ui/RealityCursor';
import { Navbar } from './sections/Navbar/Navbar';
import { Chatbot } from './sections/Chatbot/Chatbot';
import { Seo } from './components/seo/Seo';
import { seoForPath } from './data/seo';

const PersistentCanvas = lazy(() => import('./components/canvas/PersistentCanvas'));
const WebXROverlay = lazy(() => import('./components/xr/WebXROverlay'));
const PanoModal = lazy(() => import('./components/xr/PanoViewer'));
const SirAssistant = lazy(() => import('./components/assistant/SirAssistant'));

const HomePage = lazy(() => import('./pages/HomePage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const PreviewPage = lazy(() => import('./pages/PreviewPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

/** Complete head tags for the static routes; dynamic pages set their own. */
function RouteSeo() {
  const { pathname } = useLocation();
  const entry = seoForPath(pathname);
  if (!entry) return null;
  return (
    <Seo
      title={entry.title}
      description={entry.description}
      path={entry.path}
    />
  );
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { sceneStateRef, vrOverlayOpen, panoOpen } = useReality();
  const [loaded, setLoaded] = useState(false);
  const [heavyReady, setHeavyReady] = useState(false);

  useEffect(() => {
    document.querySelectorAll('[data-static-seo]').forEach((element) => element.remove());
  }, []);

  // Three.js, the GLB assistant and the atmospheric canvas are not needed for
  // the first paint. Load them once the browser is idle after the loader.
  useEffect(() => {
    if (!loaded || heavyReady) return;
    let cancelled = false;
    let idleId = 0;
    let timer = 0;
    const run = () => {
      if (!cancelled) setHeavyReady(true);
    };
    // Wait for the browser to be idle after the hero paints before downloading
    // Three.js and the GLB model, so opening the site stays lightweight.
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      timer = window.setTimeout(run, 1200);
    }
    return () => {
      cancelled = true;
      if (idleId) window.cancelIdleCallback(idleId);
      window.clearTimeout(timer);
    };
  }, [loaded, heavyReady]);

  // In-page links like href="#contact": if that section is not on the current page, open its own page.
  useEffect(() => {
    const PAGE_FOR: Record<string, string> = {
      services: '/services',
      contact: '/contact',
      'reality-lab': '/products',
      products: '/products',
      about: '/about',
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute('href')?.slice(1);
      if (!link || !id || document.getElementById(id)) return;
      e.preventDefault();
      navigate(PAGE_FOR[id] ?? `/#${id}`);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    let cleanupScroll: (() => void) | null = null;

    const onPointer = (e: PointerEvent) => {
      sceneStateRef.current.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      sceneStateRef.current.pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // GSAP + Lenis are a distinct chunk: load them after the first paint so the
    // entry bundle stays light, then take over smooth scrolling.
    void import('./lib/scroll')
      .then(({ initSmoothScroll }) => {
        if (cancelled) return;
        cleanupScroll = initSmoothScroll(({ progress, velocity }) => {
          sceneStateRef.current.scrollProgress = progress;
          sceneStateRef.current.scrollVelocity = velocity;
        });
      })
      .catch(() => {
        /* native scrolling remains available */
      });

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', onPointer);
      cleanupScroll?.();
    };
  }, [sceneStateRef]);

  return (
    <div className="relative min-h-screen bg-[#10191f] text-white selection:bg-[#e86d22] selection:text-[#10191f]">
      {!loaded && <BrandedLoader onComplete={() => setLoaded(true)} />}

      <RealityCursor />

      {heavyReady && (
        <Suspense fallback={null}>
          <PersistentCanvas />
        </Suspense>
      )}

      <Navbar />
      <RouteSeo />

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono-tabular text-xs text-[#9fa3a5]">
            Loading AWGZO…
          </div>
        }
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage loaderDone={loaded} />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/work/:slug" element={<ProjectDetailPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <Chatbot />

      {heavyReady && (
        <Suspense fallback={null}>
          <SirAssistant ready={loaded} autoVoice={false} />
        </Suspense>
      )}

      <Suspense fallback={null}>
        {vrOverlayOpen && <WebXROverlay />}
        {panoOpen && <PanoModal />}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <RealityProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </RealityProvider>
    </HelmetProvider>
  );
}