import { useLayoutEffect, useRef } from 'react';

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

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const row = rowRef.current;
    if (!viewport || !row) return;

    const items = Array.from(row.children) as HTMLLIElement[];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let total = 0;
    let step = 0;
    let itemWidth = 0;
    let offset = 0;
    let last = 0;
    let raf = 0;
    let paused = false;

    const layout = () => {
      const first = items[0];
      if (!first) return;
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      itemWidth = first.getBoundingClientRect().width;
      // One ring of unique logos; on wide screens the spacing grows so the row
      // still fills the viewport. No second set of cards is ever rendered.
      total = Math.max(items.length * (itemWidth + gap), viewport.clientWidth);
      step = total / items.length;
      row.style.width = `${total}px`;
      row.style.height = `${first.getBoundingClientRect().height}px`;
      place();
    };

    const place = () => {
      items.forEach((item, i) => {
        let x = (i * step - offset) % total;
        if (x < 0) x += total;
        item.style.transform = `translate3d(${x - itemWidth}px, 0, 0)`;
      });
    };

    const tick = (now: number) => {
      if (last) {
        const delta = Math.min(now - last, 50);
        if (!paused && !reduced.matches) {
          offset = (offset + (delta / 1000) * 34) % total;
          place();
        }
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };

    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
      last = 0;
    };

    layout();
    raf = requestAnimationFrame(tick);
    const observer = new ResizeObserver(layout);
    observer.observe(viewport);
    observer.observe(row);
    viewport.addEventListener('pointerenter', pause);
    viewport.addEventListener('pointerleave', resume);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      viewport.removeEventListener('pointerenter', pause);
      viewport.removeEventListener('pointerleave', resume);
    };
  }, []);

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
        <div className="awgzo-marquee-track">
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
