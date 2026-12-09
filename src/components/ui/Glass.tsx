import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tone?: 'neutral' | 'orange';
  depth?: 'low' | 'high';
  interactiveGlow?: boolean;
  className?: string;
  contentClassName?: string;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  {
    children,
    tone = 'neutral',
    depth = 'high',
    interactiveGlow = true,
    className = '',
    contentClassName = '',
    ...rest
  },
  forwardedRef
) {
  const localRef = useRef<HTMLDivElement | null>(null);
  useImperativeHandle(forwardedRef, () => localRef.current as HTMLDivElement);

  useEffect(() => {
    const el = localRef.current;
    if (!el || !interactiveGlow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    return () => el.removeEventListener('pointermove', onMove);
  }, [interactiveGlow]);

  const toneClass = tone === 'orange' ? 'awgzo-glass--orange' : '';
  const depthClass = depth === 'low' ? 'awgzo-glass--low' : '';

  return (
    <div
      ref={localRef}
      className={`awgzo-glass ${toneClass} ${depthClass} ${className}`}
      {...rest}
    >
      {interactiveGlow && <div aria-hidden="true" className="awgzo-glass-spotlight" />}
      <div aria-hidden="true" className="awgzo-glass-grain" />
      <div className={`relative z-[2] ${contentClassName}`}>{children}</div>
    </div>
  );
});

/* Magnetic Interactive Glass / Accent CTA */
export function MagneticCta({
  children,
  variant = 'orange',
  className = '',
  cursorLabel = 'OPEN',
  onClick,
  type = 'button',
  disabled = false,
  ...rest
}: {
  children: ReactNode;
  variant?: 'orange' | 'glass';
  className?: string;
  cursorLabel?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'>) {
  const ref = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.style.transition = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const y = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };
    const onLeave = () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.style.transform = '';
      el.style.transition = '';
    };
  }, []);

  const styles =
    variant === 'orange'
      ? 'bg-[#e86d22] text-[#10191f] font-semibold hover:bg-[#ee8a52] border border-[#ee8a52]/60'
      : 'awgzo-glass awgzo-glass--low text-white font-medium hover:border-[#e86d22]/60';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      data-cursor={cursorLabel}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm whitespace-nowrap shrink-0 transition-[background-color,border-color,color] duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 ${styles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
