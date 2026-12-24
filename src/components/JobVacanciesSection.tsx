import { useMemo, useState } from 'react';
import { ArrowRight, Briefcase, FilterX } from 'lucide-react';
import {
  DEFAULT_JOB_FILTERS,
  countActiveJobFilters,
  filterJobs,
} from '../lib/jobFilters';
import type { JobFilterState, JobVacancy } from '../types/jobs';
import { JobFiltersBar } from './JobFiltersBar';
import { JobListingCard } from './JobListingCard';

interface JobVacanciesSectionProps {
  onApplyForJob: (job: JobVacancy) => void;
  onContactClick: () => void;
}

const PUBLISHED_VACANCIES: JobVacancy[] = [];

export function JobVacanciesSection({
  onApplyForJob,
  onContactClick,
}: JobVacanciesSectionProps) {
  const [filters, setFilters] = useState<JobFilterState>(DEFAULT_JOB_FILTERS);

  const filteredVacancies = useMemo(
    () => filterJobs(PUBLISHED_VACANCIES, filters),
    [filters]
  );

  const hasPublishedVacancies = PUBLISHED_VACANCIES.length > 0;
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
          <h2 className="mt-2.5 font-display headline-balance text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-900">
            Explore Job Opportunities.
          </h2>
          <p className="mt-3 text-[15px] sm:text-base leading-[1.65] text-ink-600">
            Browse published opportunities across client mandates or contact our
            recruitment team directly regarding upcoming roles.
          </p>
        </div>

        <div className="mt-10">
          <JobFiltersBar
            filters={filters}
            onChange={setFilters}
            onReset={handleReset}
            resultCount={filteredVacancies.length}
            hasVacanciesFeed={hasPublishedVacancies}
          />
        </div>

        <div className="mt-8" aria-live="polite">
          {!hasPublishedVacancies || filteredVacancies.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 sm:px-10 py-14 sm:py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-surface-50 text-electric-600">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-navy-900">
                No Active Vacancies Currently Listed
              </h3>
              <p className="mt-3 mx-auto max-w-xl text-[15px] leading-[1.7] text-ink-600">
                No active vacancies are currently published online. Connect with
                our recruitment team via the Contact Us page.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer whitespace-nowrap"
                >
                  <span>Contact Us</span>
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
