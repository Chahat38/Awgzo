import { useEffect } from 'react';
import { RealityLab } from '../sections/RealityLab/RealityLab';
import { ProductsShowcase } from '../sections/Products/ProductsShowcase';
import { FooterSlot } from '../components/slots/TeammateSlots';
import { useReality } from '../context/RealityContext';
import { ScrollTrigger } from '../lib/scroll';

export default function ProductsPage() {
  const { setActiveSection, sceneStateRef } = useReality();

  useEffect(() => {
    setActiveSection('reality-lab');
    sceneStateRef.current.section = 'reality-lab';
    window.scrollTo({ top: 0, behavior: 'auto' });
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => window.clearTimeout(timer);
  }, [setActiveSection, sceneStateRef]);

  return (
    <>

      <main className="pt-6">
        <RealityLab />
        <ProductsShowcase />
      </main>
      <FooterSlot />
    </>
  );
}