import { useEffect } from 'react';
import { Achievements, MissionVision, TeamMission } from '../sections/About/AboutSections';
import { Team } from '../sections/Team/Team';
import { ClientOnboarding } from '../sections/ClientOnboarding/ClientOnboarding';
import { FooterSlot } from '../components/slots/TeammateSlots';
import { useReality } from '../context/RealityContext';
import { ScrollTrigger } from '../lib/scroll';

export default function AboutPage() {
  const { setActiveSection, sceneStateRef } = useReality();

  useEffect(() => {
    setActiveSection('detail');
    sceneStateRef.current.section = 'detail';
    window.scrollTo({ top: 0, behavior: 'auto' });
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => window.clearTimeout(timer);
  }, [setActiveSection, sceneStateRef]);

  return (
    <>

      <main>
        <MissionVision />
        <TeamMission />
        <Achievements />
        <Team />
        <ClientOnboarding />
      </main>
      <FooterSlot />
    </>
  );
}
