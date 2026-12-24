import {
  Activity,
  ArrowRight,
  BarChart3,
  ChevronRight,
  ClipboardList,
  Gauge,
  ShieldCheck,
  Target,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  TA360_AUDIENCES,
  TA360_BENEFITS,
  TA360_CORE_FEATURES,
  TA360_PAGE_CONTENT,
  type Ta360FeatureIconKey,
} from '../data/ta360PageData';
import { Ta360DashboardMockup } from '../components/Ta360DashboardMockup';

const FEATURE_ICON_MAP: Record<Ta360FeatureIconKey, LucideIcon> = {
  'clipboard-list': ClipboardList,
  users: Users,
  'user-check': UserCheck,
  activity: Activity,
  target: Target,
  'bar-chart': BarChart3,
  gauge: Gauge,
  'shield-check': ShieldCheck,
};

interface Ta360PageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateContact: () => void;
  onHireClick: (vertical?: string, industry?: string) => void;
}

export function Ta360Page({
  onNavigateHome,
  onNavigateContact,
  onHireClick,
}: Ta360PageProps) {
  const scrollToSection = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pt-[72px]">
      {/* 1. Product Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 ta360-grid-bg text-white py-16 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[560px] w-[560px] rounded-full bg-electric-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-electric-400/50 to-transparent"
        />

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
              Credence TA360
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-5">
              {/* Product Brand Lockup */}
              <div className="inline-flex items-center gap-3 mb-5">
                <img
                  src="/assets/aistudio/credence_ta360_mark_blue.png"
                  alt="Credence TA360 logo"
                  width={34}
                  height={34}
                  className="h-9 w-9 object-contain shrink-0"
                />
                <span className="font-display text-sm sm:text-base font-bold tracking-[0.08em] text-white">
                  {TA360_PAGE_CONTENT.brandName}
                </span>
              </div>

              <p className="text-xs font-medium text-blue-300/95 mb-4">
                {TA360_PAGE_CONTENT.category}
              </p>

              <h1 className="font-display headline-balance text-[clamp(2.15rem,4.2vw,3.5rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
                {TA360_PAGE_CONTENT.heroHeadline}
              </h1>

              <p className="mt-5 text-base leading-[1.68] text-slate-200/95 max-w-xl">
                {TA360_PAGE_CONTENT.heroDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('ta360-overview')}
                  className="group inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
                >
                  Explore TA360
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onNavigateContact}
                  className="inline-flex items-center justify-center rounded-md border border-white/30 bg-navy-950/40 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/10 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
                >
                  Contact Us
                </button>
              </div>
            </div>

            {/* Hero Desktop Dashboard Screen */}
            <div className="lg:col-span-7">
              <Ta360DashboardMockup variant="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Overview */}
      <section
        id="ta360-overview"
        className="scroll-mt-[72px] bg-white py-20 sm:py-24 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-electric-600">
              Product Overview
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {TA360_PAGE_CONTENT.overviewHeadline}
            </h2>
            <p className="mt-5 text-base sm:text-[17px] leading-[1.7] text-ink-600">
              {TA360_PAGE_CONTENT.overviewDescription}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            {[
              { label: '01', title: 'Recruitment Requirements' },
              { label: '02', title: 'Recruiter Management' },
              { label: '03', title: 'Daily Hiring Activities' },
              { label: '04', title: 'Performance Monitoring' },
            ].map((item) => (
              <div key={item.label} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                <span className="font-display text-xs font-bold text-electric-600 tabular-nums">
                  {item.label}
                </span>
                <p className="mt-1.5 font-display text-base font-semibold text-navy-900">
                  {item.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Product Features — 8 Uniform Cards */}
      <section
        id="ta360-features"
        className="scroll-mt-[72px] bg-surface-50 py-20 sm:py-24 lg:py-28 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-slate-200">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-electric-600">
                Core Capabilities
              </p>
              <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
                Core Product Features
              </h2>
            </div>
            <p className="text-sm text-ink-600 max-w-sm">
              Eight structured modules engineered for everyday recruitment
              operations and team visibility.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {TA360_CORE_FEATURES.map((feature) => {
              const Icon = FEATURE_ICON_MAP[feature.icon];
              return (
                <article
                  key={feature.id}
                  className="group flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-200 group-hover:bg-electric-600">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="font-display text-xs font-semibold text-ink-500 tabular-nums pt-1">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[17px] font-semibold text-navy-900 leading-snug">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-ink-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive Dashboard Showcase */}
      <section
        id="ta360-showcase"
        className="scroll-mt-[72px] bg-white py-20 sm:py-24 lg:py-28 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl mb-12">
            <p className="text-[13px] font-medium text-electric-600">
              Platform Interface Showcase
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {TA360_PAGE_CONTENT.showcaseHeadline}
            </h2>
            <p className="mt-4 text-base leading-[1.68] text-ink-600">
              {TA360_PAGE_CONTENT.showcaseDescription}
            </p>
          </div>

          <Ta360DashboardMockup variant="showcase" />

          <p className="mt-4 text-xs text-ink-500 text-center">
            This interactive view illustrates Credence TA360 workflows using
            fictional sample demonstration data.
          </p>
        </div>
      </section>

      {/* 5. Who Is It Designed For? */}
      <section className="relative overflow-hidden bg-navy-950 ta360-grid-bg text-white py-20 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric-400/40 to-transparent"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="text-[13px] font-medium text-blue-300/95">
                Built For Hiring Teams
              </p>
              <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                {TA360_PAGE_CONTENT.audienceHeadline}
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-slate-300 max-w-md">
                {TA360_PAGE_CONTENT.audienceDescription}
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-white/12 border-t border-b border-white/12">
              {TA360_AUDIENCES.map((item) => (
                <div
                  key={item.number}
                  className="grid grid-cols-1 sm:grid-cols-[3.5rem_1fr] gap-2 sm:gap-5 py-7"
                >
                  <span className="font-display text-sm font-bold text-blue-300 tabular-nums pt-0.5">
                    {item.number}.
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white tracking-[-0.01em]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.68] text-slate-300 max-w-xl">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Benefits */}
      <section className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl pb-12 border-b border-slate-200">
            <p className="text-[13px] font-medium text-electric-600">
              Platform Benefits
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {TA360_PAGE_CONTENT.benefitsHeadline}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {TA360_BENEFITS.map((benefit) => (
              <div
                key={benefit.number}
                className="pt-6 border-t border-navy-900/20"
              >
                <span className="font-display text-sm font-bold text-electric-600 tabular-nums">
                  {benefit.number}.
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-navy-900 leading-snug">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.68] text-ink-600">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Closing Call to Action */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d6e] py-20 sm:py-24 lg:py-28 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-electric-500/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-blue-300/95">
              Credence TA360
            </p>
            <h2 className="mt-4 font-display headline-balance text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
              {TA360_PAGE_CONTENT.closingHeadline}
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
              {TA360_PAGE_CONTENT.closingDescription}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onHireClick('Credence TA360 Platform Inquiry')}
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                {TA360_PAGE_CONTENT.closingPrimaryCta}
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onNavigateContact}
                className="inline-flex items-center justify-center rounded-md border border-white/30 bg-navy-950/35 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/10 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                {TA360_PAGE_CONTENT.closingSecondaryCta}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
