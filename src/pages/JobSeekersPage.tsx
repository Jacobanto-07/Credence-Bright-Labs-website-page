import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { CandidateEnquiryForm } from '../components/CandidateEnquiryForm';
import { JobVacanciesSection } from '../components/JobVacanciesSection';
import { SafeImage } from '../components/SafeImage';
import { SITE_IMAGES } from '../data/siteContent';
import type { JobVacancy } from '../types/jobs';

interface JobSeekersPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateIndustries: () => void;
  onNavigateAbout: () => void;
  onNavigateHireTalent: () => void;
}

export function JobSeekersPage({
  onNavigateHome,
  onNavigateIndustries,
  onNavigateAbout,
  onNavigateHireTalent,
}: JobSeekersPageProps) {
  const [selectedVacancy, setSelectedVacancy] = useState<JobVacancy | null>(null);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyForJob = (job: JobVacancy) => {
    setSelectedVacancy(job);
    scrollToSection('candidate-registration');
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
              Discover career opportunities across industries and take the next
              step in your professional journey with Credence Bright Labs.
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
                onClick={() => scrollToSection('candidate-registration')}
                className="group inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer whitespace-nowrap"
              >
                <span>Submit Your Profile</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Job Opportunities Section */}
      <JobVacanciesSection
        onApplyForJob={handleApplyForJob}
        onSubmitResumeClick={() => scrollToSection('candidate-registration')}
      />

      {/* 3. Job Seeker Registration Section */}
      <section
        id="candidate-registration"
        className="bg-white py-12 sm:py-16 lg:py-20 scroll-mt-[72px]"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl mb-8 sm:mb-10">
            <p className="text-[13px] font-semibold tracking-wide text-electric-600">
              Job Seeker Registration
            </p>
            <h2 className="mt-2.5 font-display headline-balance text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-900">
              Share Your Professional Profile.
            </h2>
            <p className="mt-3 text-[15px] sm:text-base leading-[1.65] text-ink-600">
              Tell us about your background, preferred industries, and career
              direction so our recruitment team can review your profile against
              suitable requirements once live intake is connected.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <CandidateEnquiryForm
                selectedVacancy={selectedVacancy}
                onClearSelectedVacancy={() => setSelectedVacancy(null)}
              />
            </div>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-6 sm:p-7">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Application &amp; Resume Guidelines
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-600 divide-y divide-slate-200/80">
                  <li className="pt-0">
                    Attach an updated PDF, DOC, or DOCX resume (maximum 2 MB).
                  </li>
                  <li className="pt-3">
                    Specify your core function, years of experience, and
                    preferred locations so consultants match relevant mandates.
                  </li>
                  <li className="pt-3">
                    Compensation fields are optional and handled confidentially
                    for role alignment only.
                  </li>
                </ul>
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
