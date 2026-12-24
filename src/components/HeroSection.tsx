import { ArrowRight } from 'lucide-react';
import { SITE_BRAND, SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onHireClick: () => void;
  onNavigateServices: () => void;
  onNavigateTa360: () => void;
}

export function HeroSection({
  onHireClick,
  onNavigateServices,
  onNavigateTa360,
}: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative min-h-[640px] sm:min-h-[700px] lg:min-h-[780px] flex flex-col justify-end bg-navy-950 pt-[72px] overflow-hidden"
    >
      {/* Full-bleed architectural corporate photography */}
      <div className="absolute inset-0">
        <SafeImage
          src={SITE_IMAGES.hero}
          alt="Senior executives and recruitment leaders collaborating in a modern glass atrium headquarters"
          loading="eager"
          fetchPriority="high"
          fallbackLabel="Credence Bright Labs"
          className="h-full w-full object-cover object-center lg:object-[62%_center]"
        />
        {/* Measured scrim for crisp WCAG AA contrast across the entire headline zone */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-navy-950/96 via-navy-950/84 to-navy-950/38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-navy-950/96 via-transparent to-navy-950/48"
        />
      </div>

      {/* Foreground content */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10 pt-16 pb-14 sm:pt-24 sm:pb-20 lg:pb-24">
        <div className="max-w-2xl">
          <p className="animate-subtle-rise text-[13px] font-medium tracking-wide text-blue-300/95 mb-4 sm:mb-5">
            Recruitment Consulting · Talent Acquisition · Credence TA360
          </p>

          <h1 className="animate-subtle-rise font-display headline-balance text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
            {SITE_BRAND.tagline}
          </h1>

          <p className="animate-subtle-rise-delay-1 mt-5 sm:mt-6 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
            {SITE_BRAND.heroSupport}
          </p>

          <div className="animate-subtle-rise-delay-2 mt-8 sm:mt-9 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={onHireClick}
              className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
            >
              Hire Talent
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onNavigateServices}
              className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-white/30 bg-navy-950/40 px-7 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-xs transition-colors duration-150 hover:bg-white/12 hover:border-white/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
            >
              Explore Our Services
            </button>
          </div>
        </div>

        {/* Quiet architectural vertical anchors */}
        <div className="mt-12 sm:mt-16 lg:mt-20 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-12 max-w-3xl">
          <button
            type="button"
            onClick={onNavigateServices}
            className="group block pt-5 border-t border-white/18 hover:border-electric-400/80 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400 rounded-sm cursor-pointer"
          >
            <span className="text-xs font-medium text-blue-300/90 tabular-nums">
              01 · Core Practice
            </span>
            <p className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-blue-200 transition-colors">
              Recruitment &amp; Talent Acquisition Consulting
            </p>
          </button>

          <button
            type="button"
            onClick={onNavigateTa360}
            className="group block pt-5 border-t border-white/18 hover:border-electric-400/80 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400 rounded-sm cursor-pointer"
          >
            <span className="text-xs font-medium text-blue-300/90 tabular-nums">
              02 · Proprietary SaaS
            </span>
            <p className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-blue-200 transition-colors">
              Recruitment Technology – Credence TA360
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
