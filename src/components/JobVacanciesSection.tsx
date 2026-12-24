import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Briefcase, FilterX, Search } from 'lucide-react';
import {
  DEFAULT_JOB_FILTERS,
  countActiveJobFilters,
  filterJobs,
} from '../lib/jobFilters';
import { fetchActiveVacancies } from '../services/jobsService';
import type { JobFilterState, JobVacancy } from '../types/jobs';
import { JobFiltersBar } from './JobFiltersBar';
import { JobListingCard } from './JobListingCard';

interface JobVacanciesSectionProps {
  onApplyForJob: (job: JobVacancy) => void;
  onSubmitResumeClick: () => void;
}

export function JobVacanciesSection({
  onApplyForJob,
  onSubmitResumeClick,
}: JobVacanciesSectionProps) {
  const [filters, setFilters] = useState<JobFilterState>(DEFAULT_JOB_FILTERS);
  const [feedStatus, setFeedStatus] = useState<
    'loading' | 'not_configured' | 'loaded' | 'error'
  >('loading');
  const [vacancies, setVacancies] = useState<JobVacancy[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetchActiveVacancies()
      .then((result) => {
        if (!active) return;
        if (result.status === 'loaded') {
          setVacancies(result.vacancies);
          setFeedStatus('loaded');
        } else if (result.status === 'error') {
          setVacancies([]);
          setErrorMessage(result.message);
          setFeedStatus('error');
        } else {
          setVacancies([]);
          setFeedStatus('not_configured');
        }
      })
      .catch(() => {
        if (!active) return;
        setVacancies([]);
        setErrorMessage('Unable to reach the job listings service right now.');
        setFeedStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredVacancies = useMemo(
    () => filterJobs(vacancies, filters),
    [vacancies, filters]
  );

  const hasLoadedRecords = feedStatus === 'loaded' && vacancies.length > 0;
  const activeFilterCount = countActiveJobFilters(filters);

  const handleReset = () => setFilters(DEFAULT_JOB_FILTERS);

  return (
    <section
      id="job-opportunities"
      className="bg-surface-50 py-16 sm:py-20 lg:py-24 border-b border-slate-200 scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-[13px] font-semibold tracking-wide text-electric-600">
            Active Openings
          </p>
          <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-900">
            Explore Job Opportunities.
          </h2>
          <p className="mt-4 text-[15px] sm:text-base leading-[1.7] text-ink-600">
            Search open mandates across industries, functions, locations, and
            experience levels. Every listing displayed here comes directly from
            verified active requirements once our vacancies feed is connected.
          </p>
        </div>

        <div className="mt-10">
          <JobFiltersBar
            filters={filters}
            onChange={setFilters}
            onReset={handleReset}
            resultCount={filteredVacancies.length}
            hasVacanciesFeed={hasLoadedRecords}
          />
        </div>

        <div className="mt-8" aria-live="polite">
          {feedStatus === 'loading' ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <div
                aria-hidden="true"
                className="mx-auto h-10 w-10 rounded-full border-2 border-slate-200 border-t-electric-600 animate-spin"
              />
              <p className="mt-4 text-sm font-medium text-ink-600">
                Checking for active vacancies...
              </p>
            </div>
          ) : feedStatus === 'error' ? (
            <div className="rounded-2xl border border-red-200 bg-white px-6 py-14 text-center max-w-2xl mx-auto">
              <h3 className="font-display text-lg font-bold text-navy-900">
                Vacancies Feed Unavailable
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
                {errorMessage ||
                  'We could not retrieve active vacancies right now. Please share your profile below to connect with our recruitment team.'}
              </p>
              <button
                type="button"
                onClick={onSubmitResumeClick}
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-500 cursor-pointer"
              >
                <span>Submit Your Resume</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : !hasLoadedRecords ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 sm:px-10 py-14 sm:py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-surface-50 text-electric-600">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-navy-900">
                No Active Vacancies Currently Listed
              </h3>
              <p className="mt-3 mx-auto max-w-xl text-[15px] leading-[1.7] text-ink-600">
                No active vacancies are currently available. Submit your profile
                to connect with our recruitment team.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onSubmitResumeClick}
                  className="inline-flex items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer whitespace-nowrap"
                >
                  <span>Submit Your Resume</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-surface-50 cursor-pointer whitespace-nowrap"
                  >
                    <FilterX className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>Clear Filters</span>
                  </button>
                )}
              </div>
            </div>
          ) : filteredVacancies.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-surface-50 text-slate-500">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-navy-900">
                No Vacancies Match Your Filters
              </h3>
              <p className="mt-2 mx-auto max-w-md text-sm leading-relaxed text-ink-600">
                Try broadening your keyword, location, or experience criteria —
                or share your profile directly with our recruitment team.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-surface-50 cursor-pointer"
                >
                  <FilterX className="h-4 w-4" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
                <button
                  type="button"
                  onClick={onSubmitResumeClick}
                  className="inline-flex items-center gap-2 rounded-md bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-500 cursor-pointer"
                >
                  <span>Submit Your Resume</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVacancies.map((job) => (
                <JobListingCard key={job.id} job={job} onApply={onApplyForJob} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
