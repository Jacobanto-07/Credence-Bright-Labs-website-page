import {
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  Handshake,
  Lightbulb,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  ABOUT_PAGE_CONTENT,
  APPROACH_PILLARS,
  CORE_VALUES,
  type ValueIconKey,
} from '../data/aboutPageData';
import { SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from '../components/SafeImage';

const VALUE_ICON_MAP: Record<ValueIconKey, LucideIcon> = {
  'shield-check': ShieldCheck,
  handshake: Handshake,
  lightbulb: Lightbulb,
  users: Users,
  award: Award,
};

interface AboutPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateServices: () => void;
  onNavigateTa360: () => void;
  onNavigateContact: () => void;
  onHireClick: (vertical?: string, industry?: string) => void;
}

export function AboutPage({
  onNavigateHome,
  onNavigateServices,
  onNavigateTa360,
  onNavigateContact,
  onHireClick,
}: AboutPageProps) {
  return (
    <div className="pt-[72px]">
      {/* 1. About Us – Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-20 sm:py-24 lg:py-28">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.aboutHero}
            alt="Diverse business leaders and technology specialists collaborating in an architectural atrium at twilight"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="About Credence Bright Labs"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/55"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-300 mb-8"
          >
            <button
              type="button"
              onClick={() => onNavigateHome('home')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-blue-300 font-medium whitespace-nowrap">
              {ABOUT_PAGE_CONTENT.heading}
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              {ABOUT_PAGE_CONTENT.heading} · Credence Bright Labs
            </p>
            <h1 className="mt-4 font-display headline-balance text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              {ABOUT_PAGE_CONTENT.heroHeadline}
            </h1>
            <p className="mt-6 max-w-2xl text-base sm:text-[17px] leading-[1.7] text-slate-200/95">
              {ABOUT_PAGE_CONTENT.heroDescription}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Who We Are */}
      <section className="bg-white py-20 sm:py-24 lg:py-28 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-medium text-electric-600">
                Who We Are
              </p>
              <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
                {ABOUT_PAGE_CONTENT.whoHeadline}
              </h2>
              <div className="mt-6 space-y-4 text-base leading-[1.72] text-ink-600">
                {ABOUT_PAGE_CONTENT.whoParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full overflow-hidden rounded-xl border border-slate-200/80 bg-surface-100 shadow-[0_12px_36px_rgba(10,25,50,0.06)] min-h-[320px] lg:min-h-full">
                <SafeImage
                  src={SITE_IMAGES.aboutPartnership}
                  alt="Senior business partners reviewing recruitment strategy together inside a sunlit corporate office"
                  fallbackLabel="A Partner in Growth"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Business Verticals */}
      <section className="bg-surface-50 py-20 sm:py-24 lg:py-28 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl pb-12">
            <p className="text-[13px] font-medium text-electric-600">
              Our Business Verticals
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              Two Aligned Verticals. One Purpose.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
            {/* Vertical A: Light Architectural Panel */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 sm:p-10">
              <div>
                <p className="text-xs font-semibold text-electric-600">
                  {ABOUT_PAGE_CONTENT.verticals.consulting.label} · Core Business
                </p>
                <h3 className="mt-3 font-display text-2xl sm:text-[26px] font-bold tracking-[-0.02em] text-navy-900 leading-snug">
                  {ABOUT_PAGE_CONTENT.verticals.consulting.title}
                </h3>
                <p className="mt-4 text-base leading-[1.7] text-ink-600">
                  {ABOUT_PAGE_CONTENT.verticals.consulting.description}
                </p>
              </div>

              <div className="mt-9 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onNavigateServices}
                  className="group inline-flex items-center gap-2 rounded-md bg-navy-900 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-navy-800 cursor-pointer"
                >
                  {ABOUT_PAGE_CONTENT.verticals.consulting.cta}
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Vertical B: Deep Navy SaaS Panel */}
            <div className="relative overflow-hidden flex flex-col justify-between rounded-2xl bg-navy-950 ta360-grid-bg p-8 sm:p-10 text-white border border-electric-400/15">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-electric-600/22 blur-3xl"
              />
              <div className="relative z-10">
                <p className="text-xs font-semibold text-blue-300">
                  {ABOUT_PAGE_CONTENT.verticals.technology.label} · Proprietary SaaS
                </p>
                <h3 className="mt-3 font-display text-2xl sm:text-[26px] font-bold tracking-[-0.02em] text-white leading-snug">
                  {ABOUT_PAGE_CONTENT.verticals.technology.title}
                </h3>
                <p className="mt-4 text-base leading-[1.7] text-slate-300">
                  {ABOUT_PAGE_CONTENT.verticals.technology.description}
                </p>
              </div>

              <div className="relative z-10 mt-9 pt-6 border-t border-white/12">
                <button
                  type="button"
                  onClick={onNavigateTa360}
                  className="group inline-flex items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 cursor-pointer"
                >
                  {ABOUT_PAGE_CONTENT.verticals.technology.cta}
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Vision & 5. Our Mission */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-20 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-0 h-[440px] w-[440px] rounded-full bg-electric-600/15 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Vision */}
            <div className="lg:col-span-6">
              <p className="text-[13px] font-medium text-blue-300/95">
                Our Vision
              </p>
              <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.3vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                {ABOUT_PAGE_CONTENT.visionHeadline}
              </h2>
              <p className="mt-5 text-base sm:text-[17px] leading-[1.72] text-slate-300 max-w-xl">
                {ABOUT_PAGE_CONTENT.visionContent}
              </p>
            </div>

            {/* Mission */}
            <div className="lg:col-span-6 lg:border-l lg:border-white/12 lg:pl-14">
              <p className="text-[13px] font-medium text-blue-300/95">
                Our Mission
              </p>
              <ul className="mt-6 divide-y divide-white/12 border-t border-b border-white/12">
                {ABOUT_PAGE_CONTENT.missionItems.map((mission) => (
                  <li
                    key={mission}
                    className="flex items-start gap-3.5 py-4 text-base text-slate-100 leading-relaxed"
                  >
                    <Check
                      className="h-5 w-5 text-electric-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{mission}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Core Values — 5 Balanced Cards */}
      <section className="bg-surface-50 py-20 sm:py-24 lg:py-28 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl pb-12 border-b border-slate-200">
            <p className="text-[13px] font-medium text-electric-600">
              Our Core Values
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              Principles That Guide Every Partnership
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-stretch">
            {CORE_VALUES.map((value, index) => {
              const Icon = VALUE_ICON_MAP[value.icon];
              const colSpanClass = index < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
              return (
                <article
                  key={value.id}
                  className={`${colSpanClass} group flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-7 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-200 group-hover:bg-electric-600">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="font-display text-xs font-semibold text-ink-500 tabular-nums pt-1">
                      {value.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-semibold text-navy-900">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.68] text-ink-600">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Our Approach — 3 Pillars */}
      <section className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl pb-12 border-b border-slate-200">
            <p className="text-[13px] font-medium text-electric-600">
              Our Approach
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {ABOUT_PAGE_CONTENT.approachHeadline}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 border-b border-slate-200">
            {APPROACH_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="py-10 lg:px-8 lg:first:pl-0 lg:last:pr-0 flex flex-col"
              >
                <span className="font-display text-2xl font-bold text-electric-600 tabular-nums">
                  {pillar.number}.
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-navy-900 tracking-[-0.015em]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-base leading-[1.68] text-ink-600">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Closing CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d6e] py-20 sm:py-24 lg:py-28 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-electric-500/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-blue-300/95">
              Connect With Us
            </p>
            <h2 className="mt-4 font-display headline-balance text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
              {ABOUT_PAGE_CONTENT.closingHeadline}
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
              {ABOUT_PAGE_CONTENT.closingDescription}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  onHireClick('Recruitment & Talent Acquisition Consulting')
                }
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                {ABOUT_PAGE_CONTENT.closingPrimaryCta}
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onNavigateContact}
                className="inline-flex items-center justify-center rounded-md border border-white/30 bg-navy-950/35 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/10 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                {ABOUT_PAGE_CONTENT.closingSecondaryCta}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
