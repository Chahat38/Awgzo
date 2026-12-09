import { Link } from 'react-router-dom';
import { Seo } from '../components/seo/Seo';
import { FooterSlot } from '../components/slots/TeammateSlots';

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page not found | AWGZO"
        description="The page you are looking for does not exist. Explore AWGZO services, products, work or contact the studio."
        path="/404"
        robots="noindex, follow"
      />

      <main className="relative z-10 flex min-h-screen items-center pt-28 pb-20">
        <div className="mx-auto w-full max-w-[900px] px-6 lg:px-12">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#e86d22]">
            404 &mdash; Not found
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            This page took a wrong turn.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#9fa3a5] sm:text-base">
            The link may be out of date, or the page may have moved. Use the links below to get
            back to the work.
          </p>

          <nav aria-label="Helpful links" className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/"
              className="rounded-full bg-[#e86d22] px-5 py-2.5 text-sm font-semibold text-[#10191f] transition hover:bg-[#ee8a52]"
            >
              Home
            </Link>
            <Link
              to="/services"
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:border-[#e86d22]/60"
            >
              Services
            </Link>
            <Link
              to="/products"
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:border-[#e86d22]/60"
            >
              Products
            </Link>
            <Link
              to="/contact"
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition hover:border-[#e86d22]/60"
            >
              Contact
            </Link>
          </nav>
        </div>
      </main>
      <FooterSlot />
    </>
  );
}
