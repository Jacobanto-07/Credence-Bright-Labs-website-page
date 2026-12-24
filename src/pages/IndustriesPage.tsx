import { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronRight,
  Cloud,
  Code2,
  Cog,
  Factory,
  Globe,
  GraduationCap,
  HeartPulse,
  Hotel,
  Landmark,
  Package,
  Radio,
  ShoppingBag,
  Store,
  Sun,
  TrendingUp,
  Truck,
  type LucideIcon,
} from 'lucide-react';
import {
  BUSINESS_SCALES,
  DETAILED_INDUSTRIES,
  INDUSTRIES_PAGE_CONTENT,
  INDUSTRY_FILTER_TABS,
  SECTOR_PHOTO_HIGHLIGHTS,
  type IndustryFilterGroup,
  type IndustryIconKey,
} from '../data/industriesPageData';
import { SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from '../components/SafeImage';

const INDUSTRY_ICON_MAP: Record<IndustryIconKey, LucideIcon> = {
  'shopping-bag': ShoppingBag,
  globe: Globe,
  store: Store,
  factory: Factory,
  cog: Cog,
  landmark: Landmark,
  'trending-up': TrendingUp,
  code: Code2,
  cloud: Cloud,
  truck: Truck,
  package: Package,
  'heart-pulse': HeartPulse,
  briefcase: Briefcase,
  hotel: Hotel,
  'graduation-cap': GraduationCap,
  building: Building2,
  radio: Radio,
  sun: Sun,
};

interface IndustriesPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onHireClick: (vertical?: string, industry?: string) => void;
}

export function IndustriesPage({
  onNavigateHome,
  onHireClick,
}: IndustriesPageProps) {
  const [activeFilter, setActiveFilter] = useState<IndustryFilterGroup>('all');

  const filteredIndustries =
    activeFilter === 'all'
      ? DETAILED_INDUSTRIES
      : DETAILED_INDUSTRIES.filter((item) => item.filterGroup === activeFilter);

  return (
    <div className="pt-[72px]">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-20 sm:py-24 lg:py-28">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.industriesHero}
            alt="International business district skyline at blue hour seen through modern glass towers"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="Industries We Serve"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/96 via-navy-950/86 to-navy-950/48"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/55"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          {/* Clean Breadcrumb */}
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
              {INDUSTRIES_PAGE_CONTENT.heading}
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              Multi-Sector Recruitment Practice
            </p>
            <h1 className="mt-4 font-display headline-balance text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              {INDUSTRIES_PAGE_CONTENT.headline}
            </h1>
            <p className="mt-6 max-w-2xl text-base sm:text-[17px] leading-[1.7] text-slate-200/95">
              {INDUSTRIES_PAGE_CONTENT.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('all-industries')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                Explore All 18 Industries
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onHireClick('Recruitment & Talent Acquisition Consulting')
                }
                className="inline-flex items-center justify-center rounded-md border border-white/30 bg-navy-950/40 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/10 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                Share Your Hiring Requirements
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Sector Visual Showcase */}
      <section className="bg-white py-16 sm:py-20 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10">
            <div>
              <p className="text-[13px] font-medium text-electric-600">
                Cross-Sector Reach
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-[-0.02em] text-navy-900">
                Hiring Perspectives Across Key Industries
              </h2>
            </div>
            <p className="text-sm text-ink-600 max-w-sm">
              IT and non-IT recruitment capabilities tailored to real operational
              contexts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SECTOR_PHOTO_HIGHLIGHTS.map((spotlight) => (
              <button
                key={spotlight.industryName}
                type="button"
                onClick={() =>
                  onHireClick(
                    'Recruitment & Talent Acquisition Consulting',
                    spotlight.industryName
                  )
                }
                className="group relative overflow-hidden rounded-xl bg-navy-950 text-left aspect-[4/3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
              >
                <SafeImage
                  src={spotlight.image}
                  alt={spotlight.imageAlt}
                  fallbackLabel={spotlight.industryName}
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-950/92 via-navy-950/38 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <span className="text-xs font-medium text-blue-300/95">
                    {spotlight.sectorLabel}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-white leading-snug">
                    {spotlight.industryName}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200/90 line-clamp-2">
                    {spotlight.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Complete 18 Industry Categories Directory */}
      <section
        id="all-industries"
        className="scroll-mt-[72px] bg-surface-50 py-20 sm:py-24 lg:py-28 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-6 pb-10 border-b border-slate-200">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-[13px] font-medium text-electric-600">
                  Industry Coverage
                </p>
                <h2 className="mt-2 font-display headline-balance text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
                  18 Core Industry Practices
                </h2>
              </div>
              <p className="text-sm text-ink-500 tabular-nums whitespace-nowrap">
                Showing {filteredIndustries.length} of {DETAILED_INDUSTRIES.length}{' '}
                industries
              </p>
            </div>

            {/* Interactive filter controls */}
            <div
              role="tablist"
              aria-label="Filter industry categories"
              className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/75 w-full sm:w-fit"
            >
              {INDUSTRY_FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`min-h-[38px] px-3.5 py-2 text-xs sm:text-[13px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-electric-600 ${
                      isActive
                        ? 'bg-white text-navy-900 shadow-xs'
                        : 'text-ink-600 hover:text-navy-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Uniform 18-card responsive grid */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredIndustries.map((industry) => {
              const Icon = INDUSTRY_ICON_MAP[industry.icon];
              return (
                <article
                  key={industry.id}
                  className="group flex h-full flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-6 sm:p-7 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-200 group-hover:bg-electric-600">
                        <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <span className="font-display text-xs font-semibold text-ink-500 tabular-nums pt-1">
                        {industry.number}
                      </span>
                    </div>

                    <p className="mt-5 text-xs font-medium text-electric-600">
                      {industry.sectorLabel}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-navy-900 leading-snug">
                      {industry.name}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.65] text-ink-600">
                      {industry.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        onHireClick(
                          'Recruitment & Talent Acquisition Consulting',
                          industry.name
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-900 transition-colors group-hover:text-electric-600 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 rounded-sm"
                    >
                      Discuss hiring
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* From Startups to Enterprises */}
      <section className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl pb-12 border-b border-slate-200">
            <p className="text-[13px] font-medium text-electric-600">
              Built for Every Stage
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {INDUSTRIES_PAGE_CONTENT.businessScaleHeadline}
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-ink-600">
              {INDUSTRIES_PAGE_CONTENT.businessScaleDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 border-b border-slate-200">
            {BUSINESS_SCALES.map((tier) => (
              <div
                key={tier.number}
                className="py-10 lg:px-8 lg:first:pl-0 lg:last:pr-0 flex flex-col"
              >
                <span className="font-display text-sm font-bold text-electric-600 tabular-nums">
                  {tier.number}.
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-navy-900 tracking-[-0.015em]">
                  {tier.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-ink-600">
                  {tier.description}
                </p>
                <ul className="mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-sm text-navy-900/90">
                  {tier.focusAreas.map((focus) => (
                    <li key={focus} className="leading-relaxed">
                      {focus}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d6e] py-20 sm:py-24 lg:py-28 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-electric-500/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-blue-300/95">
              Start a Conversation
            </p>
            <h2 className="mt-4 font-display headline-balance text-[clamp(2rem,3.8vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
              {INDUSTRIES_PAGE_CONTENT.closingCtaHeadline}
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
              {INDUSTRIES_PAGE_CONTENT.closingCtaDescription}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  onHireClick('Recruitment & Talent Acquisition Consulting')
                }
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                {INDUSTRIES_PAGE_CONTENT.closingCtaButton}
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateHome('home')}
                className="text-sm font-medium text-slate-200 underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Back to Homepage
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
