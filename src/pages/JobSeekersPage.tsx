import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  Compass,
  Handshake,
  Layers,
  UserCheck,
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

const WHY_CONNECT_CARDS = [
  {
    icon: Compass,
    title: 'Opportunities Across Industries',
    description:
      'Stay visible for mandates spanning IT, SaaS, consumer brands, manufacturing, engineering, finance, healthcare, and logistics.',
  },
  {
    icon: Layers,
    title: 'Diverse Career Categories',
    description:
      'From specialist technical and functional roles to commercial, operational, and leadership positions across experience levels.',
  },
  {
    icon: UserCheck,
    title: 'Professional Recruitment Support',
    description:
      'Structured communication and attentive profile evaluation guided by recruitment consultants who understand diverse business contexts.',
  },
  {
    icon: Handshake,
    title: 'Career-Focused Connections',
    description:
      'We focus on thoughtful alignment between your background, industry preferences, and genuine hiring requirements as they arise.',
  },
] as const;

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
      <section className="relative overflow-hidden bg-navy-950 text-white py-20 sm:py-24 lg:py-28">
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
              Careers &amp; Opportunities
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              Careers &amp; Job Opportunities
            </p>
            <h1 className="mt-4 font-display headline-balance text-[clamp(2.35rem,4.8vw,3.85rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
              Your Career. Your Next Opportunity.
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-[17px] leading-[1.7] text-slate-200/95">
              Discover career opportunities across industries and take the next
              step in your professional journey with Credence Bright Labs.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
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
        className="bg-white py-16 sm:py-20 lg:py-24 scroll-mt-[72px]"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl mb-12">
            <p className="text-[13px] font-semibold tracking-wide text-electric-600">
              Job Seeker Registration
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-900">
              Share Your Professional Profile.
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-[1.7] text-ink-600">
              Tell us about your background, preferred industries, and career
              direction so our recruitment team can review your profile against
              suitable requirements once live intake is connected.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-8">
              <CandidateEnquiryForm
                selectedVacancy={selectedVacancy}
                onClearSelectedVacancy={() => setSelectedVacancy(null)}
              />
            </div>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-6 sm:p-7">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Resume Guidelines
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-600 divide-y divide-slate-200/80">
                  <li className="pt-0">
                    Attach an updated PDF, DOC, or DOCX file (maximum 2 MB).
                  </li>
                  <li className="pt-3">
                    Highlight your functional area, total experience, and
                    preferred industry or location clearly.
                  </li>
                  <li className="pt-3">
                    Salary expectations remain optional and are never stored in
                    browser local storage.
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

      {/* 4. Why Connect With Credence Bright Labs */}
      <section className="bg-surface-50 py-16 sm:py-20 lg:py-24 border-t border-slate-200">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-semibold tracking-wide text-electric-600">
              Why Connect With Us
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-900">
              Why Connect With Credence Bright Labs?
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-[1.7] text-ink-600">
              Sharing your profile helps our consultants consider your
              experience when relevant mandates open across our network. While
              connecting does not guarantee interviews or employment, we aim to
              maintain a respectful, transparent process.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CONNECT_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.title}
                  className="group flex flex-col rounded-xl border border-slate-200/90 bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-electric-50 border border-electric-600/15 text-electric-600 transition-colors duration-200 group-hover:bg-electric-600 group-hover:text-white group-hover:border-electric-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold leading-snug text-navy-900">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-ink-600">
                    {card.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Candidate Call to Action */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-20 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-electric-600/15 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 text-center">
          <h2 className="font-display headline-balance text-[clamp(2rem,3.8vw,3rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
            Don&apos;t Miss Your Next Opportunity.
          </h2>
          <p className="mt-4 mx-auto max-w-2xl text-base sm:text-[17px] leading-[1.7] text-slate-300">
            Share your professional profile and let our recruitment team know
            what kind of opportunity you&apos;re looking for.
          </p>
          <div className="mt-9">
            <button
              type="button"
              onClick={() => scrollToSection('candidate-registration')}
              className="group inline-flex items-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer whitespace-nowrap"
            >
              <span>Submit Your Profile</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
