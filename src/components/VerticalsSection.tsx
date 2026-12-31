import { useState } from 'react';
import { ArrowRight, Check, ExternalLink, Sparkles } from 'lucide-react';
import {
  CONSULTING_CAPABILITIES,
  SITE_BRAND,
  SITE_IMAGES,
  TA360_MODULES,
} from '../data/siteContent';
import { SafeImage } from './SafeImage';
import { Ta360DashboardMockup } from './Ta360DashboardMockup';

interface VerticalsSectionProps {
  onHireClick: (presetVertical?: string) => void;
  onNavigateServices: () => void;
  onNavigateTa360: () => void;
}

export function VerticalsSection({
  onHireClick,
  onNavigateServices,
  onNavigateTa360,
}: VerticalsSectionProps) {
  const [activeModuleId, setActiveModuleId] = useState<string>(TA360_MODULES[0].id);
  const activeModule =
    TA360_MODULES.find((item) => item.id === activeModuleId) ?? TA360_MODULES[0];

  return (
    <>
      {/* Vertical A: Recruitment & Talent Acquisition Consulting (Light Architectural Band) */}
      <section
        id="recruitment-services"
        className="scroll-mt-[72px] bg-white py-12 sm:py-16 lg:py-22 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
            {/* Editorial Copy & Capabilities */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-medium text-electric-600">
                  {SITE_BRAND.verticals.consulting.label} · Core Business
                </p>

                <h2 className="mt-2.5 font-display headline-balance text-[clamp(1.75rem,3.1vw,2.6rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
                  {SITE_BRAND.verticals.consulting.title}
                </h2>

                <p className="mt-4 max-w-xl text-[15px] sm:text-base leading-[1.65] text-ink-600">
                  {SITE_BRAND.verticals.consulting.description}
                </p>

                <div className="mt-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                  {CONSULTING_CAPABILITIES.map((capability) => (
                    <div
                      key={capability.number}
                      className="grid grid-cols-[2.25rem_1fr] gap-3.5 py-4"
                    >
                      <span className="font-display text-sm font-semibold text-electric-600 tabular-nums pt-0.5">
                        {capability.number}.
                      </span>
                      <div>
                        <h3 className="font-display text-base font-semibold text-navy-900">
                          {capability.title}
                        </h3>
                        <p className="mt-1 text-sm leading-[1.6] text-ink-600">
                          {capability.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onHireClick('Recruitment & Talent Acquisition Consulting')}
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-md bg-navy-900 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
                >
                  Engage Our Consultants
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateServices}
                  className="min-h-[40px] px-1 text-sm font-semibold text-navy-900 underline underline-offset-4 decoration-slate-300 hover:text-electric-600 hover:decoration-electric-600 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 rounded-sm cursor-pointer"
                >
                  View All Services
                </button>
              </div>
            </div>

            {/* Editorial Photography */}
            <div className="lg:col-span-6 flex">
              <div className="relative w-full overflow-hidden rounded-xl border border-slate-200/80 bg-surface-100 shadow-[0_12px_36px_rgba(10,25,50,0.06)] min-h-[260px] sm:min-h-[320px] lg:min-h-full">
                <SafeImage
                  src={SITE_IMAGES.consulting}
                  alt="Senior recruitment consultants advising a business leader inside a bright corporate boardroom"
                  fallbackLabel="Recruitment & Talent Acquisition Consulting"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vertical B: Recruitment Technology — Credence TA360 (Deep Navy SaaS Product Band) */}
      <section
        id="our-technology"
        className="scroll-mt-[72px] relative overflow-hidden bg-navy-950 ta360-grid-bg py-12 sm:py-16 lg:py-22 text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-electric-600/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric-400/50 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          {/* Header split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-8 sm:pb-10 border-b border-white/12">
            <div className="lg:col-span-7">
              <p className="text-[13px] font-medium text-blue-300/95">
                {SITE_BRAND.verticals.technology.label} · Proprietary SaaS Platform
              </p>

              <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                {SITE_BRAND.verticals.technology.title}
              </h2>

              <p className="mt-5 max-w-2xl text-base leading-[1.7] text-slate-300">
                {SITE_BRAND.verticals.technology.description}
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap items-center gap-5 lg:justify-end">
              <button
                type="button"
                onClick={onNavigateTa360}
                className="min-h-[40px] px-1 text-sm font-medium text-slate-200 underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded-sm cursor-pointer"
              >
                Explore TA360
              </button>
              <button
                type="button"
                onClick={() => onHireClick('Credence TA360 Platform Inquiry')}
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                Request TA360 Walkthrough
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Interactive platform showcase + workspace visual */}
          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left: TA360 Workflow Explorer */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <div
                  role="tablist"
                  aria-label="Credence TA360 platform modules"
                  className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-white/6 border border-white/10 w-full sm:w-fit"
                >
                  {TA360_MODULES.map((mod) => {
                    const isActive = mod.id === activeModuleId;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`ta360-panel-${mod.id}`}
                        onClick={() => setActiveModuleId(mod.id)}
                        className={`min-h-[38px] px-3.5 py-2 text-xs sm:text-[13px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-electric-400 ${
                          isActive
                            ? 'bg-electric-600 text-white shadow-xs'
                            : 'text-slate-300 hover:text-white hover:bg-white/8'
                        }`}
                      >
                        {mod.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  id={`ta360-panel-${activeModule.id}`}
                  role="tabpanel"
                  className="mt-8"
                >
                  <h3 className="font-display text-2xl font-semibold text-white tracking-[-0.01em]">
                    {activeModule.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.68] text-slate-300 max-w-xl">
                    {activeModule.summary}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {activeModule.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-3 text-sm text-slate-200"
                      >
                        <Check
                          className="h-4 w-4 text-electric-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Conceptual workflow table */}
                  <div className="mt-8 rounded-lg border border-white/12 bg-navy-900/80 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 text-xs text-slate-400">
                      <span className="font-display font-semibold text-slate-200">
                        Credence TA360 · {activeModule.label}
                      </span>
                      <span>Illustrative Workflow View</span>
                    </div>
                    <div className="divide-y divide-white/8">
                      {activeModule.sampleStageRows.map((row) => (
                        <div
                          key={row.role}
                          className="grid grid-cols-1 sm:grid-cols-[1.4fr_0.9fr_0.9fr] gap-1 sm:gap-4 px-5 py-3.5 text-sm"
                        >
                          <span className="font-medium text-white truncate">
                            {row.role}
                          </span>
                          <span className="text-slate-400 text-[13px] truncate">
                            {row.department}
                          </span>
                          <span className="text-blue-300 text-[13px] sm:text-right whitespace-nowrap">
                            {row.stage}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Framed TA360 Product Interface Preview (visually distinct from consulting photography) */}
            <div className="lg:col-span-6 flex flex-col justify-center gap-3">
              <Ta360DashboardMockup variant="hero" />
              <p className="px-1 text-xs text-slate-400">
                Product preview showing illustrative sample data
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product C: Credence AI Resume Builder */}
      <section className="bg-surface-50 py-12 sm:py-16 lg:py-20 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="rounded-2xl border border-electric-600/30 bg-gradient-to-br from-white via-surface-50 to-blue-50/40 p-6 sm:p-10 shadow-[0_12px_32px_rgba(24,87,224,0.06)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-electric-600 text-white shadow-md">
                  <Sparkles className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-electric-600 uppercase tracking-wider">
                    Candidate &amp; Professional Platform Solution
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold text-navy-900">
                    Credence AI Resume Builder
                  </h3>
                  <p className="mt-2.5 text-base sm:text-lg leading-[1.65] text-ink-600 max-w-2xl">
                    An AI-powered resume creation and enhancement platform with ATS optimisation.
                  </p>
                </div>
              </div>
              <div className="shrink-0">
                <a
                  href="https://resume.credencebrightlabs.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 whitespace-nowrap cursor-pointer shadow-md"
                >
                  <span>Build Your Resume</span>
                  <ExternalLink className="h-4 w-4 opacity-90 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
