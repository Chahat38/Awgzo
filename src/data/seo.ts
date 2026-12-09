/**
 * Single source of truth for per-route SEO metadata.
 *
 * The build-time pre-renderer (`scripts/prerender.ts`) and the runtime
 * `<Seo />` component both read this file, so the static HTML head and the
 * React Helmet tags always agree.
 */

export const SITE_URL = 'https://awgzo.com';

/**
 * Open Graph / Twitter image. PNG so social crawlers always accept it.
 * TODO(brand): replace with a dedicated 1200×630 branded OG image.
 */
export const DEFAULT_OG_IMAGE = `${SITE_URL}/favicon-512.png`;
export const OG_IMAGE_ALT = 'AWGZO — AR VR XR agency';

export interface SeoEntry {
  title: string;
  description: string;
  path: string;
  h1: string;
  intro: string;
  points: string[];
}

export const STATIC_SEO: Record<string, SeoEntry> = {
  '/': {
    title: 'AWGZO | AR VR XR Agency',
    description:
      'AWGZO is an AR VR XR agency. We build AR try-on, VR experiences, WebXR, TikTok effects, websites and software. Book a call.',
    path: '/',
    h1: 'Your Tech & Marketing Wizards',
    intro:
      'AWGZO is an AR, VR and XR agency. We build AR try-on, VR experiences, WebXR, TikTok effects, websites, software and marketing campaigns.',
    points: [
      'AR development, AR try-on and AR business cards',
      'VR experiences and WebXR development',
      'TikTok effects, websites, software and digital marketing',
    ],
  },
  '/services': {
    title: 'AR VR XR Services | AWGZO',
    description:
      'AWGZO services: AR development, VR experiences, WebXR, TikTok effects, marketing, websites, software and consulting.',
    path: '/services',
    h1: 'AR, VR and XR Services',
    intro:
      'From AR try-on and WebXR product viewers to VR training experiences, websites, software and marketing, AWGZO scopes and builds the whole project.',
    points: [
      'AR development and WebAR product viewers',
      'VR experiences and WebXR development',
      'TikTok AR effects and Snap AR lenses',
      'Websites, e-commerce, software and marketing',
    ],
  },
  '/products': {
    title: 'Products | WebXR Reality Lab | AWGZO',
    description:
      'Try the AWGZO WebXR Reality Lab and explore our AR products: AR tourist guide, virtual try-on for face and hands, and an AR bowling game.',
    path: '/products',
    h1: 'WebXR Reality Lab and AR Products',
    intro:
      'Try our hosted AR and WebXR demos in the browser: an AR tourist guide, face and hand try-on, an AR bowling game and an AR chemist lab.',
    points: [
      'AR Tourist Guide',
      'Face Try-On and Hand Try-On',
      'AR Bowling Game',
      'AR Chemist Lab',
    ],
  },
  '/about': {
    title: 'About AWGZO | Mission, Vision & Team',
    description:
      'About AWGZO, an AR VR XR agency: our mission and vision, team mission, achievements and the team behind the work.',
    path: '/about',
    h1: 'About AWGZO',
    intro:
      'AWGZO is an AR, VR and XR studio. We combine 3D, immersive technology, web development and marketing to ship work that people can try, not just read about.',
    points: [
      'Mission, vision and how the studio works',
      'Awards, certifications and recognitions',
      'The team behind the AR, VR and web work',
    ],
  },
  '/contact': {
    title: 'Contact AWGZO | AR VR XR Agency',
    description:
      'Contact AWGZO. Tell us about your AR, VR, WebXR, web or marketing project, call us or book a free call.',
    path: '/contact',
    h1: 'Contact AWGZO',
    intro:
      'Tell us what you want to build. Send a short brief, call the studio or book a free call and we will reply with next steps.',
    points: [
      'AR, VR and WebXR project briefs',
      'Websites, e-commerce and software',
      'Marketing, TikTok effects and branding',
    ],
  },
};

/** Normalise `/services/` and `/services` to the same key. */
export function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  const clean = pathname.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean || '/';
}

export function seoForPath(pathname: string): SeoEntry | null {
  return STATIC_SEO[normalizePath(pathname)] ?? null;
}
