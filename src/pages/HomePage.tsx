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