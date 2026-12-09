import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Hero } from '../sections/Hero/Hero';
import { RealityLab } from '../sections/RealityLab/RealityLab';
import { PartnersMarquee } from '../sections/Partners/PartnersMarquee';
import { Team } from '../sections/Team/Team';
import { FAQ } from '../sections/FAQ/FAQ';
import { Contact } from '../sections/Contact/Contact';
import { FAQ_PAGE_SCHEMA } from '../data/faq';
import { ServicesSlot, TestimonialsSlot, FooterSlot } from '../components/slots/TeammateSlots';
import { ClientOnboarding } from '../sections/ClientOnboarding/ClientOnboarding';
import { PortfolioShowcase } from '../sections/Portfolio/PortfolioShowcase';
import { scrollToSectionWhenReady } from '../lib/scroll';

export default function HomePage({ loaderDone = true }: { loaderDone?: boolean }) {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(location.search);
    const legacyTarget = params.get('section');
    const hashTarget = location.hash.replace(/^#/, '');
    const target = hashTarget || legacyTarget;
    if (!target || !loaderDone) return;
    // Keep old `/?section=` links working, then rewrite the address bar to the
    // clean hash URL (`/#team`) without adding a history entry.
    if (legacyTarget && !hashTarget) {
      window.history.replaceState(window.history.state, '', `/#${legacyTarget}`);
    }
    return scrollToSectionWhenReady(target);
  }, [location.search, location.hash, loaderDone]);

  return (
    <>
      <Helmet>
        <title>AWGZO | AR VR XR Agency</title>
        <meta
          name="description"
          content="AWGZO is an AR VR XR agency. We build AR try-on, VR experiences, WebXR, TikTok effects, websites and software. Book a call."
        />
        <link rel="canonical" href="https://awgzo.com/" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://awgzo.com/" />
        <meta property="og:title" content="AWGZO | AR VR XR Agency" />
        <meta
          property="og:description"
          content="AWGZO is an AR VR XR agency. We build AR try-on, VR experiences, WebXR, TikTok effects, websites and software. Book a call."
        />
        <meta
          property="og:image"
          content="https://awgzo.com/wp-content/uploads/2025/04/Awgzo-logo-3-e1743884108133.webp"
        />
        <meta property="og:image:alt" content="AWGZO AR VR XR agency" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="AWGZO | AR VR XR Agency" />
        <meta
          name="twitter:description"
          content="AWGZO is an AR VR XR agency. We build AR try-on, VR experiences, WebXR, TikTok effects, websites and software. Book a call."
        />
        <meta
          name="twitter:image"
          content="https://awgzo.com/wp-content/uploads/2025/04/Awgzo-logo-3-e1743884108133.webp"
        />
        <meta name="twitter:image:alt" content="AWGZO AR VR XR agency" />
        <script type="application/ld+json">
          {JSON.stringify(FAQ_PAGE_SCHEMA)}
        </script>
      </Helmet>

      <main>
        <Hero loaderDone={loaderDone} />
        <ServicesSlot />
        <PortfolioShowcase id="portfolio-showcase" />
        <RealityLab />
        <PartnersMarquee />
        <Team />
        <TestimonialsSlot />
        <ClientOnboarding />
        <FAQ />
        <Contact />
      </main>
      <FooterSlot />
    </>
  );
}