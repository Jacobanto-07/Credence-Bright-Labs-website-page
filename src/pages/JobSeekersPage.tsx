import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { COMPANY_CONTACT } from '../data/contactPageData';
import { JobVacanciesSection } from '../components/JobVacanciesSection';
import { SafeImage } from '../components/SafeImage';
import { SITE_IMAGES } from '../data/siteContent';
import type { JobVacancy } from '../types/jobs';

interface JobSeekersPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateContact: () => void;
  onNavigateIndustries: () => void;
  onNavigateAbout: () => void;
  onNavigateHireTalent: () => void;
}

export function JobSeekersPage({
  onNavigateHome,
  onNavigateContact,
  onNavigateIndustries,
  onNavigateAbout,
  onNavigateHireTalent,
}: JobSeekersPageProps) {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyForJob = (_job: JobVacancy) => {
    onNavigateContact();
  };

  return (
    <div className="pt-[72px]">
      {/* 1. Careers Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-12 sm:py-16 lg:py-20">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.careersHero}
            alt="Diverse working professionals collaborating around a table in a bright modern corporate office"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="Your Career. Your Next Opportunity."
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/88 to-navy-950/55"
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
              Careers &amp; Opportunities
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              Careers &amp; Job Opportunities
            </p>
            <h1 className="mt-3 font-display headline-balance text-[clamp(2rem,4.3vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
              Your Career. Your Next Opportunity.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] sm:text-[17px] leading-[1.65] text-slate-200/95">
              Discover career opportunities across industries and connect with
              Credence Bright Labs for your next professional step.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollToSection('job-opportunities')}
                className="group inline-flex items-center gap-2 rounded-md bg-electric-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer whitespace-nowrap"
              >
                <span>Explore Opportunities</span>
                <ArrowDown className="h-4 w-4 transition-transform duration-150 group-hover:translate-y-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onNavigateContact}
                className="group inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer whitespace-nowrap"
              >
                <span>Contact Us</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Job Opportunities Section */}
      <JobVacanciesSection
        onApplyForJob={handleApplyForJob}
        onContactClick={onNavigateContact}
      />

      {/* 3. Connecting With Our Team (Informational — No Public Form) */}
      <section className="bg-white py-12 sm:py-16 lg:py-20 scroll-mt-[72px]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <p className="text-[13px] font-semibold tracking-wide text-electric-600">
                Connect With Our Recruitment Team
              </p>
              <h2 className="mt-2.5 font-display headline-balance text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-900">
                Interested in Working With Us or Exploring Roles?
              </h2>
              <p className="mt-3 text-[15px] sm:text-base leading-[1.68] text-ink-600 max-w-2xl">
                We recruit specialists and leaders across 18 industries for
                partner organisations, as well as roles within Credence Bright
                Labs. Reach out through our Contact Us page or write directly to
                our office with your background details.
              </p>

              <div className="mt-8 rounded-2xl border border-slate-200 bg-surface-50 p-7 sm:p-8">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  How to Reach Us Regarding Opportunities
                </h3>
                <p className="mt-2 text-sm leading-[1.68] text-ink-600">
                  Use our single Contact Us page to share your target function,
                  preferred location, and experience summary—or email our
                  recruitment desk directly.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onNavigateContact}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white hover:bg-electric-500 transition-colors cursor-pointer"
                  >
                    <span>Go to Contact Us</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <a
                    href={COMPANY_CONTACT.emailHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 hover:bg-surface-50 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-electric-600" aria-hidden="true" />
                    <span>{COMPANY_CONTACT.email}</span>
                  </a>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-6 sm:p-7">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Direct Office Contact
                </h3>
                <div className="mt-4 space-y-3 text-sm">
                  <p className="flex items-center gap-2.5 text-navy-900 font-medium break-all">
                    <Mail className="h-4 w-4 text-electric-600 shrink-0" aria-hidden="true" />
                    <a href={COMPANY_CONTACT.emailHref} className="hover:underline">
                      {COMPANY_CONTACT.email}
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5 text-navy-900 font-medium">
                    <Phone className="h-4 w-4 text-electric-600 shrink-0" aria-hidden="true" />
                    <a href={COMPANY_CONTACT.phoneHref} className="hover:underline tabular-nums">
                      {COMPANY_CONTACT.phone}
                    </a>
                  </p>
                  <p className="flex items-start gap-2.5 text-ink-600">
                    <MapPin className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{COMPANY_CONTACT.address}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-navy-950 p-6 sm:p-7 text-white">
                <p className="text-xs font-medium text-blue-300">
                  Helpful Links
                </p>
                <div className="mt-4 space-y-3 text-sm">
                  <button
                    type="button"
                    onClick={onNavigateIndustries}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Explore 18 Industries</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateAbout}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>About Credence Bright Labs</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateHireTalent}
                    className="flex w-full items-center justify-between pt-2 text-blue-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Hiring for Your Organisation?</span>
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
