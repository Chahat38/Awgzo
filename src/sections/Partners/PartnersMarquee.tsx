import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

const PARTNERS = [
  { name: 'Ignite National Technology Fund', src: '/logos/ignite.png' },
  { name: 'KPITB', src: '/logos/kpitb.jpg' },
  { name: 'Kohat University of Science & Technology', src: '/logos/kust.jpg' },
  { name: 'PITB', src: '/logos/pitb.png' },
];

function LogoRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="awgzo-marquee-row" aria-hidden={hidden || undefined}>
      {PARTNERS.map((p) => (
        <li key={p.name} className="awgzo-marquee-item">
          <img
            src={p.src}
            alt={hidden ? '' : p.name}
            title={p.name}
            decoding="async"
            draggable={false}
            onError={(e) => {
              e.currentTarget.parentElement?.classList.add('is-broken');
            }}
          />
        </li>
      ))}
    </ul>
  );
}

export function PartnersMarquee() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [copiesPerHalf, setCopiesPerHalf] = useState(2);

  // Keep enough identical rows on each half of the track so the loop never
  // runs out of cards on wide screens. Both halves stay equal, so the
  // translateX(-50%) animation remains seamless.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => {
      const row = viewport.querySelector<HTMLElement>('.awgzo-marquee-row');
      const rowWidth = row?.getBoundingClientRect().width ?? 700;
      const needed = Math.max(2, Math.ceil((viewport.clientWidth * 1.15) / Math.max(1, rowWidth)));
      setCopiesPerHalf((current) => Math.max(current, needed));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const trackStyle = {
    '--awgzo-marquee-duration': `${38 * copiesPerHalf}s`,
    '--awgzo-marquee-duration-mobile': `${30 * copiesPerHalf}s`,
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
          {Array.from({ length: copiesPerHalf * 2 }, (_, index) => (
            <LogoRow key={index} hidden={index >= copiesPerHalf} />
          ))}
        </div>
      </div>
    </section>
  );
}