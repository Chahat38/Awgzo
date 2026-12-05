import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  FlaskConical,
  Gamepad2,
  Hand,
  Mail,
  ScanFace,
} from 'lucide-react';
import { AWGZO_PRODUCTS, type ProductIcon } from '../data/products';
import { GlassCard } from '../components/ui/Glass';
import { FooterSlot } from '../components/slots/TeammateSlots';

const ICONS: Record<ProductIcon, typeof Compass> = {
  compass: Compass,
  face: ScanFace,
  hand: Hand,
  game: Gamepad2,
  flask: FlaskConical,
};

const labelClass =
  'font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e86d22]';

export default function ProductDetailPage() {
  const { id } = useParams();
  const index = AWGZO_PRODUCTS.findIndex((item) => item.id === id);
  const product = AWGZO_PRODUCTS[index];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  if (!product) return <Navigate to="/products" replace />;

  const next = AWGZO_PRODUCTS[(index + 1) % AWGZO_PRODUCTS.length];
  const Icon = ICONS[product.icon];
  const { pitch } = product;
  const demoHref = product.demoPath ?? product.url;
  const demoIsInternal = Boolean(product.demoPath);

  return (
    <>
      <Helmet>
        <title>{product.name} | AWGZO Products</title>
        <meta name="description" content={pitch.intro} />
        <link rel="canonical" href={`https://awgzo.com/products/${product.id}`} />
      </Helmet>

      <main className="pt-6">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#9fa3a5] transition hover:text-[#e86d22]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Products
          </Link>

          <section className="mt-8 max-w-3xl">
            <span className={labelClass}>{product.tag}</span>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              {product.name}
            </h1>
            <p className="mt-3 font-display text-2xl text-[#ee8a52] sm:text-3xl">
              {pitch.headline}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-[#9fa3a5] sm:text-base">
              {pitch.intro}
            </p>
          </section>

          <GlassCard className="mt-8 overflow-hidden">
            <div
              className="relative grid h-56 place-items-center overflow-hidden border-b border-white/10 sm:h-72"
              style={{
                background:
                  'radial-gradient(320px 200px at 50% 38%, rgba(232,109,34,0.34), transparent 70%), #10191f',
              }}
            >
              {product.videoUrl ? (
                <video
                  src={product.videoUrl}
                  poster={product.poster}
                  className="absolute inset-0 h-full w-full object-cover"
                  muted
                  loop
                  playsInline
                  autoPlay
                  preload="metadata"
                />
              ) : (
                <span className="grid h-20 w-20 place-items-center rounded-3xl border border-[#e86d22]/50 bg-[#10191f]/70 text-[#ee8a52] shadow-[0_0_38px_rgba(232,109,34,0.35)] sm:h-24 sm:w-24">
                  <Icon className="h-10 w-10" strokeWidth={1.6} />
                </span>
              )}
            </div>
          </GlassCard>

          <section className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              ['The Problem', pitch.problem],
              ['Our Solution', pitch.solution],
              ['Why It Works', pitch.value],
            ].map(([title, text]) => (
              <GlassCard key={title} className="p-6">
                <span className={labelClass}>{title}</span>
                <p className="mt-3 text-sm leading-relaxed text-[#9fa3a5]">{text}</p>
              </GlassCard>
            ))}
          </section>

          <section className="mt-8 grid gap-5 lg:grid-cols-12">
            <GlassCard className="p-6 lg:col-span-7">
              <span className={labelClass}>Key Features</span>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2">
                {pitch.features.map((feature) => (
                  <li key={feature.title} className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#e86d22]" />
                    <div>
                      <h3 className="font-display text-lg text-white">{feature.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#9fa3a5]">{feature.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </GlassCard>

            <GlassCard className="p-6 lg:col-span-5">
              <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9fa3a5]">
                Perfect For
              </span>
              <div className="mt-4 flex flex-wrap gap-2">
                {pitch.audience.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs text-white/85"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </GlassCard>
          </section>

          <section className="mt-12">
            <span className={labelClass}>How it works</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
              From link to <span className="text-[#e86d22]">experience</span> in four steps
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pitch.steps.map((step, stepIndex) => (
                <GlassCard key={step.title} className="p-6">
                  <span className="font-display text-4xl leading-none text-[#e86d22]">
                    0{stepIndex + 1}
                  </span>
                  <h3 className="mt-3 font-display text-lg text-white">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#9fa3a5]">{step.text}</p>
                </GlassCard>
              ))}
            </div>
          </section>

          <GlassCard tone="orange" className="mt-12 p-8 text-center sm:p-12">
            <div className="mx-auto max-w-2xl">
              <span className={labelClass}>Ready when you are</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
                Try <span className="text-[#e86d22]">{product.name}</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
                {pitch.closing}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#e86d22]"
                >
                  <Mail className="h-4 w-4" /> Contact Us
                </Link>
                <a
                  href={demoHref}
                  {...(demoIsInternal
                    ? {}
                    : { target: '_blank', rel: 'noopener noreferrer' })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#e86d22] px-6 py-3 text-sm font-bold text-[#10191f] transition hover:bg-[#ee8a52]"
                >
                  Demo {demoIsInternal ? <ArrowRight className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
                </a>
              </div>
            </div>
          </GlassCard>

          <div className="mt-10 flex justify-end">
            <Link
              to={`/products/${next.id}`}
              className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-6 py-4 text-sm font-semibold text-white transition hover:border-[#e86d22]"
            >
              Next Product: <span className="text-[#e86d22]">{next.name}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
      <FooterSlot />
    </>
  );
}
