import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Clock,
  MapPin,
} from 'lucide-react';
import { formatPostedDate } from '../lib/jobFilters';
import type { JobVacancy } from '../types/jobs';

interface JobListingCardProps {
  job: JobVacancy;
  onApply: (job: JobVacancy) => void;
}

/**
 * Displays an authentic vacancy record. Company Name and Date Posted are
 * rendered strictly when supplied (and authorised for disclosure).
 */
export function JobListingCard({ job, onApply }: JobListingCardProps) {
  const showCompany = Boolean(job.discloseCompanyName && job.companyName?.trim());
  const postedLabel = formatPostedDate(job.datePosted);

  return (
    <article className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/45 hover:shadow-[0_14px_32px_rgba(10,25,50,0.06)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-electric-600">
            {job.industry}
          </p>
          <h3 className="mt-1.5 font-display text-xl font-bold leading-snug text-navy-900 group-hover:text-electric-600 transition-colors">
            {job.title}
          </h3>
          {showCompany && (
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink-600">
              <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{job.companyName}</span>
            </p>
          )}
        </div>

        <span className="shrink-0 rounded-md bg-surface-50 border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900">
          {job.employmentType}
        </span>
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-600">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Location</dt>
          <dd>{job.location}</dd>
        </div>

        <div className="flex items-center gap-1.5">
          <BriefcaseBusiness
            className="h-3.5 w-3.5 text-slate-400 shrink-0"
            aria-hidden="true"
          />
          <dt className="sr-only">Experience Required</dt>
          <dd>{job.experienceRequired}</dd>
        </div>

        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Functional Area</dt>
          <dd>{job.functionalArea}</dd>
        </div>

        {postedLabel && (
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Date Posted</dt>
            <dd className="tabular-nums">Posted {postedLabel}</dd>
          </div>
        )}
      </dl>

      <p className="mt-4 text-sm leading-[1.65] text-ink-600 line-clamp-3 flex-1">
        {job.summary}
      </p>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
        <span className="text-xs text-ink-500">{job.experienceLevel}</span>
        <button
          type="button"
          onClick={() => onApply(job)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer whitespace-nowrap"
        >
          <span>Enquire Now</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
