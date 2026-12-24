import { ArrowRight } from 'lucide-react';
import { SITE_BRAND } from '../data/siteContent';

interface ClosingCtaSectionProps {
  onDiscussClick: () => void;
  onNavigateTa360: () => void;
}

export function ClosingCtaSection({
  onDiscussClick,
  onNavigateTa360,
}: ClosingCtaSectionProps) {
  return (
    <section
      id="contact"
      className="scroll-mt-[72px] relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d6e] py-20 sm:py-24 lg:py-28 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-electric-500/18 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-[13px] font-medium text-blue-300/95">
            Partner With Us
          </p>
          <h2 className="mt-4 font-display headline-balance text-[clamp(2.1rem,4vw,3.35rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
            {SITE_BRAND.closingCta.title}
          </h2>
          <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
            {SITE_BRAND.closingCta.description}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onDiscussClick}
              className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
            >
              {SITE_BRAND.closingCta.buttonLabel}
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onNavigateTa360}
              className="min-h-[40px] px-1 text-sm font-medium text-slate-200 underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded-sm cursor-pointer"
            >
              Explore Credence TA360
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
