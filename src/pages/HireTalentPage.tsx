import { ArrowRight, ChevronRight } from 'lucide-react';
import { EmployerEnquiryForm } from '../components/EmployerEnquiryForm';
import { SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from '../components/SafeImage';

interface HireTalentPageProps {
  initialIndustry?: string;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateServices: () => void;
  onNavigateIndustries: () => void;
  onNavigateTa360: () => void;
  onNavigateCareers: () => void;
}

export function HireTalentPage({
  initialIndustry = '',
  onNavigateHome,
  onNavigateServices,
  onNavigateIndustries,
  onNavigateTa360,
  onNavigateCareers,
}: HireTalentPageProps) {
  return (
    <div className="pt-[72px]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-10 sm:py-14 lg:py-18">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.consulting}
            alt="Recruitment consultants reviewing hiring strategy with a business leader inside a corporate boardroom"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="Let's Build Your Team"
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/96 via-navy-950/88 to-navy-950/60"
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
              Hire Talent
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              Employer Hiring Enquiry
            </p>
            <h1 className="mt-3 font-display headline-balance text-[clamp(2rem,4.3vw,3.4rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              Let&apos;s Build Your Team.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] sm:text-[17px] leading-[1.65] text-slate-200/95">
              Tell us what your organisation is looking for. Our recruitment
              team will connect with you to understand your hiring requirements.
            </p>
          </div>
        </div>
      </section>

      {/* Main Form & Guidance Split */}
      <section className="bg-white py-10 sm:py-14 lg:py-18">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <EmployerEnquiryForm initialIndustry={initialIndustry} />
            </div>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  What to Include
                </h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-600 divide-y divide-slate-200/80">
                  <li className="pt-0">
                    Role titles, vacancy counts, and experience ranges across IT
                    or non-IT teams.
                  </li>
                  <li className="pt-3">
                    Work location preferences including onsite, hybrid, or
                    remote expectations.
                  </li>
                  <li className="pt-3">
                    Use <strong className="text-navy-900">Add Another Position</strong>{' '}
                    to capture multiple openings in a single enquiry.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-navy-950 p-6 sm:p-7 text-white">
                <p className="text-xs font-medium text-blue-300">
                  Explore Capabilities
                </p>
                <div className="mt-4 space-y-3 text-sm">
                  <button
                    type="button"
                    onClick={onNavigateServices}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Recruitment Services</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateIndustries}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Industries We Serve</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateTa360}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Credence TA360 Platform</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateCareers}
                    className="flex w-full items-center justify-between pt-2 text-blue-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Looking for a Job Instead?</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
