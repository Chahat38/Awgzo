import { useEffect } from 'react';
import { ServicesSlot, FooterSlot } from '../components/slots/TeammateSlots';
import { ClientOnboarding } from '../sections/ClientOnboarding/ClientOnboarding';
import { PortfolioShowcase } from '../sections/Portfolio/PortfolioShowcase';
import { useReality } from '../context/RealityContext';
import { ScrollTrigger } from '../lib/scroll';

export default function ServicesPage() {
  const { setActiveSection, sceneStateRef } = useReality();

  useEffect(() => {
    setActiveSection('services');
    sceneStateRef.current.section = 'services';
    window.scrollTo({ top: 0, behavior: 'auto' });
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => window.clearTimeout(timer);
  }, [setActiveSection, sceneStateRef]);

  return (
    <>

      <main>
        <ServicesSlot />
        <PortfolioShowcase />
        <ClientOnboarding />
      </main>
      <FooterSlot />
    </>
  );
}
