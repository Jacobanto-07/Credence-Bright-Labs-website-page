import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  GraduationCap,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  HIRING_PROCESS_STEPS,
  IT_CAPABILITIES,
  NON_IT_CAPABILITIES,
  RECRUITMENT_SERVICE_CARDS,
  SERVICE_CLIENT_SEGMENTS,
  SERVICES_PAGE_CONTENT,
  type ServiceIconKey,
} from '../data/servicesPageData';
import { SITE_IMAGES } from '../data/siteContent';
import { ExpandableSection } from '../components/ExpandableSection';
import { SafeImage } from '../components/SafeImage';

const SERVICE_ICON_MAP: Record<ServiceIconKey, LucideIcon> = {
  code: Code2,
  briefcase: Briefcase,
  'user-check': UserCheck,
  clock: Clock,
  search: Search,
  award: Award,
  users: Users,
  'graduation-cap': GraduationCap,
  'trending-up': TrendingUp,
  target: Target,
  cpu: Cpu,
  compass: Compass,
};

interface ServicesPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateIndustries: () => void;
  onHireClick: (vertical?: string, industry?: string) => void;
}

export function ServicesPage({
  onNavigateHome,
  onNavigateIndustries,
  onHireClick,
}: ServicesPageProps) {
  const primaryServices = RECRUITMENT_SERVICE_CARDS.slice(0, 6);
  const specialisedServices = RECRUITMENT_SERVICE_CARDS.slice(6);

  return (
    <div className="pt-[72px]">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-12 sm:py-16 lg:py-20">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.servicesHero}
            alt="Executive recruitment advisors collaborating in a glass-walled corporate boardroom at dusk"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="Recruitment & Talent Acquisition Services"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/55"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-300 mb-5 sm:mb-6"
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
              Recruitment Services
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              {SERVICES_PAGE_CONTENT.heading}
            </p>
            <h1 className="mt-3 font-display headline-balance text-[clamp(2rem,4.3vw,3.5rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              {SERVICES_PAGE_CONTENT.heroHeadline}
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] sm:text-[17px] leading-[1.65] text-slate-200/95">
              {SERVICES_PAGE_CONTENT.heroDescription}
            </p>
          </div>

          {/* Quiet internal jump anchors */}
          <div className="mt-8 sm:mt-10 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-slate-300">
            {[
              { id: 'services-catalog', label: 'Core Services' },
              { id: 'it-recruitment', label: 'IT Recruitment' },
              { id: 'non-it-recruitment', label: 'Non-IT Recruitment' },
              { id: 'hiring-approach', label: 'Hiring Approach' },
              { id: 'who-we-work-with', label: 'Who We Work With' },
            ].map((anchor) => (
              <button
                key={anchor.id}
                type="button"
                onClick={() =>
                  document
                    .getElementById(anchor.id)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="min-h-[38px] py-1 rounded-sm hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400"
              >
                {anchor.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Our Recruitment Services — 6 Core + 6 Expandable Specialised */}
      <section
        id="services-catalog"
        className="scroll-mt-[72px] bg-surface-50 py-12 sm:py-16 lg:py-20 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 sm:pb-10 border-b border-slate-200">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-electric-600">
                Our Recruitment Services
              </p>
              <h2 className="mt-2 font-display headline-balance text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
                End-to-End Hiring Capabilities Across Functions
              </h2>
            </div>
            <p className="text-sm text-ink-600 max-w-sm">
              Nine structured service lines covering permanent, leadership,
              contract, and volume hiring.
            </p>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {primaryServices.map((service) => {
              const Icon = SERVICE_ICON_MAP[service.icon];
              return (
                <article
                  key={service.id}
                  className="group flex h-full flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-200 group-hover:bg-electric-600">
                        <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <span className="font-display text-xs font-semibold text-ink-500 tabular-nums pt-1">
                        {service.number}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-semibold text-navy-900 leading-snug">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.62] text-ink-600">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        onHireClick('Recruitment & Talent Acquisition Consulting')
                      }
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-900 transition-colors group-hover:text-electric-600 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 rounded-sm"
                    >
                      Discuss this service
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

          <div className="mt-7 sm:mt-8">
            <ExpandableSection
              title={`Explore ${specialisedServices.length} Specialised Hiring Services`}
              subtitle="Campus Recruitment · Specialist & Niche Recruitment · Sales & Commercial Hiring"
            >
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
                {specialisedServices.map((service) => {
                  const Icon = SERVICE_ICON_MAP[service.icon];
                  return (
                    <article
                      key={service.id}
                      className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-surface-50 p-5 transition-colors duration-150 hover:border-electric-600/40"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-200 group-hover:bg-electric-600">
                            <Icon className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
                          </div>
                          <span className="font-display text-xs font-semibold text-ink-500 tabular-nums pt-1">
                            {service.number}
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-base font-semibold text-navy-900 leading-snug">
                          {service.title}
                        </h3>
                        <p className="mt-2 text-sm leading-[1.6] text-ink-600">
                          {service.description}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-200/80">
                        <button
                          type="button"
                          onClick={() =>
                            onHireClick('Recruitment & Talent Acquisition Consulting')
                          }
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-900 transition-colors group-hover:text-electric-600 cursor-pointer"
                        >
                          Discuss this service
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </ExpandableSection>
          </div>

          <div className="mt-8 sm:mt-10 rounded-2xl border border-electric-600/30 bg-gradient-to-br from-white via-surface-50 to-blue-50/40 p-6 sm:p-8 shadow-[0_12px_32px_rgba(24,87,224,0.06)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-electric-600 text-white shadow-md">
                  <Sparkles className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-electric-600 uppercase tracking-wider">
                    Candidate &amp; Professional Platform Solution
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold text-navy-900">
                    Credence AI Resume Builder
                  </h3>
                  <p className="mt-2 text-sm sm:text-base leading-[1.65] text-ink-600 max-w-2xl">
                    An AI-powered resume creation and enhancement platform with ATS optimisation.
                  </p>
                </div>
              </div>
              <div className="shrink-0">
                <a
                  href="https://resume.credencebrightlabs.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 whitespace-nowrap cursor-pointer"
                >
                  <span>Build Your Resume</span>
                  <ExternalLink className="h-4 w-4 opacity-90 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. IT Recruitment Capabilities (Deep Navy Band) */}
      <section
        id="it-recruitment"
        className="scroll-mt-[72px] relative overflow-hidden bg-navy-950 text-white py-12 sm:py-16 lg:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 left-0 h-[460px] w-[460px] rounded-full bg-electric-600/12 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex">
              <div className="relative w-full overflow-hidden rounded-xl border border-white/12 bg-navy-900 min-h-[240px] sm:min-h-[300px] lg:min-h-full">
                <SafeImage
                  src={SITE_IMAGES.servicesIt}
                  alt="Software engineers and cloud architects collaborating inside a glass-enclosed technology studio"
                  fallbackLabel="IT Recruitment Capabilities"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-medium text-blue-300/95">
                  Technology Practice
                </p>
                <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                  {SERVICES_PAGE_CONTENT.itHeadline}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-[1.68] text-slate-300">
                  {SERVICES_PAGE_CONTENT.itDescription}
                </p>

                <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 border-t border-white/12">
                  {IT_CAPABILITIES.map((domain) => (
                    <div
                      key={domain.number}
                      className="flex items-baseline gap-3.5 py-4 sm:pr-6 border-b border-white/12"
                    >
                      <span className="font-display text-xs font-semibold text-blue-300 tabular-nums shrink-0">
                        {domain.number}.
                      </span>
                      <span className="text-[15px] font-medium text-white leading-snug">
                        {domain.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    onHireClick(
                      'Recruitment & Talent Acquisition Consulting',
                      'Information Technology & Software'
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 cursor-pointer"
                >
                  Hire IT Talent
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Non-IT Recruitment Capabilities (Crisp White Band) */}
      <section
        id="non-it-recruitment"
        className="scroll-mt-[72px] bg-white py-12 sm:py-16 lg:py-20 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between order-2 lg:order-1">
              <div>
                <p className="text-[13px] font-medium text-electric-600">
                  Core &amp; Corporate Functions
                </p>
                <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
                  {SERVICES_PAGE_CONTENT.nonItHeadline}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-[1.68] text-ink-600">
                  {SERVICES_PAGE_CONTENT.nonItDescription}
                </p>

                <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 border-t border-slate-200">
                  {NON_IT_CAPABILITIES.map((domain) => (
                    <div
                      key={domain.number}
                      className="flex items-baseline gap-3.5 py-4 sm:pr-6 border-b border-slate-200"
                    >
                      <span className="font-display text-xs font-semibold text-electric-600 tabular-nums shrink-0">
                        {domain.number}.
                      </span>
                      <span className="text-[15px] font-medium text-navy-900 leading-snug">
                        {domain.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() =>
                    onHireClick('Recruitment & Talent Acquisition Consulting')
                  }
                  className="inline-flex items-center gap-2 rounded-md bg-navy-900 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-navy-800 cursor-pointer"
                >
                  Hire Non-IT Talent
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onNavigateIndustries}
                  className="text-sm font-semibold text-navy-900 underline underline-offset-4 decoration-slate-300 hover:text-electric-600 hover:decoration-electric-600 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Explore Industries We Serve
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex order-1 lg:order-2">
              <div className="relative w-full overflow-hidden rounded-xl border border-slate-200/80 bg-surface-100 shadow-[0_12px_36px_rgba(10,25,50,0.06)] min-h-[240px] sm:min-h-[300px] lg:min-h-full">
                <SafeImage
                  src={SITE_IMAGES.servicesNonIt}
                  alt="Business leaders across finance, HR, operations, and strategy meeting in a bright glass boardroom"
                  fallbackLabel="Non-IT Recruitment Capabilities"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Our Hiring Approach & Expandable Organisational Fit */}
      <section
        id="hiring-approach"
        className="scroll-mt-[72px] bg-surface-50 py-12 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl pb-8 sm:pb-10 border-b border-slate-200">
            <p className="text-[13px] font-medium text-electric-600">
              How We Deliver
            </p>
            <h2 className="mt-2.5 font-display headline-balance text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {SERVICES_PAGE_CONTENT.processHeadline}
            </h2>
            <p className="mt-3 text-[15px] sm:text-base leading-[1.65] text-ink-600">
              {SERVICES_PAGE_CONTENT.processDescription}
            </p>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 sm:gap-y-9">
            {HIRING_PROCESS_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="flex flex-col pt-6 border-t border-navy-900/20"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-2xl font-bold text-electric-600 tabular-nums">
                    {step.stepNumber}
                  </span>
                  <span className="text-xs font-medium text-ink-500">
                    {step.stepLabel}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-navy-900 leading-snug">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.68] text-ink-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div id="who-we-work-with" className="scroll-mt-[84px] mt-10 sm:mt-12">
            <ExpandableSection
              title={SERVICES_PAGE_CONTENT.whoHeadline}
              subtitle="Startups & Growth-Stage · Mid-Sized Enterprises · Large & Multi-Location Organisations"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                {SERVICE_CLIENT_SEGMENTS.map((segment) => (
                  <div
                    key={segment.number}
                    className="py-5 lg:py-4 lg:px-6 lg:first:pl-0 lg:last:pr-0 flex flex-col"
                  >
                    <span className="font-display text-sm font-bold text-electric-600 tabular-nums">
                      {segment.number}.
                    </span>
                    <h3 className="mt-2 font-display text-lg font-semibold text-navy-900 tracking-[-0.015em]">
                      {segment.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.65] text-ink-600">
                      {segment.description}
                    </p>
                    <ul className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs sm:text-sm text-navy-900/90">
                      {segment.highlights.map((item) => (
                        <li key={item} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </ExpandableSection>
          </div>
        </div>
      </section>

      {/* 6. Closing CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d6e] py-12 sm:py-16 lg:py-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-electric-500/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-blue-300/95">
              Start Your Search
            </p>
            <h2 className="mt-4 font-display headline-balance text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
              {SERVICES_PAGE_CONTENT.closingHeadline}
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
              {SERVICES_PAGE_CONTENT.closingDescription}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  onHireClick('Recruitment & Talent Acquisition Consulting')
                }
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                {SERVICES_PAGE_CONTENT.closingCta}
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
