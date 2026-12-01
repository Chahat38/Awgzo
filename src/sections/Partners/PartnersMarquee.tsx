import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

const PARTNERS = [
  { name: 'Ignite National Technology Fund', src: '/logos/ignite.png' },
  { name: 'KPITB', src: '/logos/kpitb.jpg' },
  { name: 'Kohat University of Science & Technology', src: '/logos/kust.jpg' },
  { name: 'PITB', src: '/logos/pitb.png' },
  { name: 'Mello', src: '/logos/mello.jpeg' },
  { name: 'KIC', src: '/logos/kic.png' },
  { name: 'YDC', src: '/logos/ydc.png' },
  { name: 'Q-Tech', src: '/logos/q-tech.png' },
];

export function PartnersMarquee() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLUListElement | null>(null);
  const [shift, setShift] = useState(0);

  // One unique row only. It drifts gently within its own width, so no logo is
  // ever duplicated to fill a wide screen.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const row = rowRef.current;
    if (!viewport || !row) return;

    const measure = () => {
      const overflow = row.scrollWidth - viewport.clientWidth + 24;
      setShift(Math.max(0, overflow / 2));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const trackStyle = {
    '--awgzo-marquee-shift': `${Math.round(shift)}px`,
  } as CSSProperties;

  return (
    <section
      id="partners"
      aria-label="Our partners and supporters"
      className="relative z-10 overflow-hidden border-t border-white/[0.08] py-6 lg:py-8"
    >
      <p className="mb-4 text-center font-mono-tabular text-[0.75rem] uppercase tracking-[0.25em] text-[#ee8a52]">
        Trusted by &amp; worked with
      </p>
      <div className="awgzo-marquee" ref={viewportRef}>
        <div className="awgzo-marquee-track" style={trackStyle}>
          <ul className="awgzo-marquee-row" ref={rowRef}>
            {PARTNERS.map((partner) => (
              <li key={partner.name} className="awgzo-marquee-item">
                <img
                  src={partner.src}
                  alt={partner.name}
                  title={partner.name}
                  decoding="async"
                  draggable={false}
                  onError={(event) => {
                    event.currentTarget.parentElement?.classList.add('is-broken');
                  }}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
