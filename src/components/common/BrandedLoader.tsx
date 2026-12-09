import { useEffect, useState } from 'react';

interface BrandedLoaderProps {
  onComplete: () => void;
}

const LOADER_CSS = `
@keyframes awgzo-loader-draw { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes awgzo-loader-word { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes awgzo-loader-out { to { opacity: 0; } }
.awgzo-loader-circle { stroke-dasharray: 100; stroke-dashoffset: 100; animation: awgzo-loader-draw .32s ease-in-out forwards; }
.awgzo-loader-word { opacity: 0; animation: awgzo-loader-word .2s cubic-bezier(.16,1,.3,1) .12s forwards; }
.awgzo-loader-root { animation: awgzo-loader-out .18s ease-out .5s forwards; }
@media (prefers-reduced-motion: reduce) {
  .awgzo-loader-circle, .awgzo-loader-word, .awgzo-loader-root { animation: none; opacity: 1; stroke-dashoffset: 0; }
}
`;

/**
 * Sub-0.6s skippable intro drawing the orange Living Lens circle
 * before handing focus smoothly to the Hero iris reveal.
 *
 * Uses CSS keyframes (no GSAP) so the always-on entry chunk stays light.
 */
export function BrandedLoader({ onComplete }: BrandedLoaderProps) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDismissed(true);
      onComplete();
      return;
    }
    const timer = window.setTimeout(() => {
      setDismissed(true);
      onComplete();
    }, 680);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  if (dismissed) return null;

  return (
    <>
      <style>{LOADER_CSS}</style>
      <div className="awgzo-loader-root fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#10191f] px-6">
        <div className="relative flex flex-col items-center gap-5">
          <svg width="84" height="84" viewBox="0 0 84 84" fill="none" aria-hidden="true">
            <circle
              className="awgzo-loader-circle"
              pathLength={100}
              cx="42"
              cy="42"
              r="34"
              stroke="#e86d22"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="awgzo-loader-word font-display text-2xl font-bold tracking-[0.26em] text-white">
            AWGZO
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            onComplete();
          }}
          className="mt-8 cursor-pointer font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#9fa3a5] transition-colors hover:text-[#e86d22]"
        >
          Skip Intro
        </button>
      </div>
    </>
  );
}
