import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { DETAILED_INDUSTRIES } from '../data/industriesPageData';
import {
  EXPERIENCE_LEVEL_OPTIONS,
  FUNCTIONAL_AREA_OPTIONS,
  JOB_EMPLOYMENT_TYPE_OPTIONS,
  countActiveJobFilters,
} from '../lib/jobFilters';
import type { EmploymentType } from '../types/enquiries';
import type { ExperienceLevel, JobFilterState } from '../types/jobs';

interface JobFiltersBarProps {
  filters: JobFilterState;
  onChange: (next: JobFilterState) => void;
  onReset: () => void;
  resultCount: number;
  hasVacanciesFeed: boolean;
}

export function JobFiltersBar({
  filters,
  onChange,
  onReset,
  resultCount,
  hasVacanciesFeed,
}: JobFiltersBarProps) {
  const activeCount = countActiveJobFilters(filters);

  const update = <K extends keyof JobFilterState>(
    key: K,
    value: JobFilterState[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_8px_30px_rgba(10,25,50,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-navy-900">
          <SlidersHorizontal className="h-4 w-4 text-electric-600" aria-hidden="true" />
          <span className="font-display text-sm font-semibold">
            Search &amp; Filter Opportunities
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-ink-500 tabular-nums">
            {hasVacanciesFeed
              ? `${resultCount} ${resultCount === 1 ? 'role' : 'roles'} found`
              : activeCount > 0
                ? `${activeCount} ${activeCount === 1 ? 'filter' : 'filters'} selected`
                : 'Filters ready for live vacancies'}
          </span>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 font-semibold text-electric-600 hover:text-electric-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary search row */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <label
            htmlFor="job-filter-keyword"
            className="block text-xs font-semibold text-navy-900 mb-1.5"
          >
            Job Title / Keywords
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="job-filter-keyword"
              type="search"
              value={filters.keyword}
              onChange={(e) => update('keyword', e.target.value)}
              placeholder="Role title, skill, or keyword"
              className="w-full rounded-md border border-slate-300 bg-surface-50/50 pl-10 pr-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:bg-white focus:outline-2 focus:outline-electric-600/20"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="job-filter-industry"
            className="block text-xs font-semibold text-navy-900 mb-1.5"
          >
            Industry
          </label>
          <select
            id="job-filter-industry"
            value={filters.industry}
            onChange={(e) => update('industry', e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-surface-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:bg-white focus:outline-2 focus:outline-electric-600/20"
          >
            <option value="">All Industries</option>
            {DETAILED_INDUSTRIES.map((sector) => (
              <option key={sector.id} value={sector.name}>
                {sector.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="job-filter-location"
            className="block text-xs font-semibold text-navy-900 mb-1.5"
          >
            Job Location
          </label>
          <input
            id="job-filter-location"
            type="text"
            value={filters.location}
            onChange={(e) => update('location', e.target.value)}
            placeholder="City, region, or Remote"
            className="w-full rounded-md border border-slate-300 bg-surface-50/50 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:bg-white focus:outline-2 focus:outline-electric-600/20"
          />
        </div>
      </div>

      {/* Secondary refinement row */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="job-filter-function"
            className="block text-xs font-semibold text-navy-900 mb-1.5"
          >
            Functional Area
          </label>
          <select
            id="job-filter-function"
            value={filters.functionalArea}
            onChange={(e) => update('functionalArea', e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-surface-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:bg-white focus:outline-2 focus:outline-electric-600/20"
          >
            <option value="">All Functional Areas</option>
            {FUNCTIONAL_AREA_OPTIONS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="job-filter-experience"
            className="block text-xs font-semibold text-navy-900 mb-1.5"
          >
            Experience Level
          </label>
          <select
            id="job-filter-experience"
            value={filters.experienceLevel}
            onChange={(e) =>
              update('experienceLevel', e.target.value as '' | ExperienceLevel)
            }
            className="w-full rounded-md border border-slate-300 bg-surface-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:bg-white focus:outline-2 focus:outline-electric-600/20"
          >
            <option value="">All Experience Levels</option>
            {EXPERIENCE_LEVEL_OPTIONS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="job-filter-employment-type"
            className="block text-xs font-semibold text-navy-900 mb-1.5"
          >
            Employment Type
          </label>
          <select
            id="job-filter-employment-type"
            value={filters.employmentType}
            onChange={(e) =>
              update('employmentType', e.target.value as '' | EmploymentType)
            }
            className="w-full rounded-md border border-slate-300 bg-surface-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:bg-white focus:outline-2 focus:outline-electric-600/20"
          >
            <option value="">All Employment Types</option>
            {JOB_EMPLOYMENT_TYPE_OPTIONS.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
