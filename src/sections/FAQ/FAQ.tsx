import { useState } from 'react';
import { FAQ_ITEMS } from '../../data/faq';
import { GlassCard } from '../../components/ui/Glass';

function FAQItem({
  question,
  answer,
  defaultOpen = false,
}: {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <GlassCard className="p-0" depth="low">
      <details
        className="group"
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5">
          <h3 className="font-display text-base font-semibold text-white">{question}</h3>
          <span
            aria-hidden="true"
            className="shrink-0 text-lg leading-none text-[#e86d22] transition-transform duration-200 group-open:rotate-45"
          >
            +
          </span>
        </summary>
        <p className="px-5 pb-5 text-sm leading-relaxed text-[#9fa3a5]">{answer}</p>
      </details>
    </GlassCard>
  );
}

export function FAQ() {
  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="relative z-10 border-t border-white/[0.08] py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-[1440px] px-6 lg:px-12">
        <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.2em] text-[#e86d22]">
          FAQ &middot; Common questions
        </span>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Frequently Asked Questions
        </h2>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {FAQ_ITEMS.map((item, index) => (
            <FAQItem
              key={item.question}
              question={item.question}
              answer={item.answer}
              defaultOpen={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
