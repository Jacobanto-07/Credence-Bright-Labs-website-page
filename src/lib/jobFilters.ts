import type { EmploymentType } from '../types/enquiries';
import type { ExperienceLevel, JobFilterState, JobVacancy } from '../types/jobs';

export const DEFAULT_JOB_FILTERS: JobFilterState = {
  keyword: '',
  industry: '',
  functionalArea: '',
  location: '',
  experienceLevel: '',
  employmentType: '',
};

export const FUNCTIONAL_AREA_OPTIONS: readonly string[] = [
  'Software Engineering & IT',
  'Cloud, Infrastructure & Security',
  'Data, Analytics & AI',
  'Product & Design',
  'Sales & Business Development',
  'Marketing & Growth',
  'Finance & Accounting',
  'Human Resources & Talent Acquisition',
  'Operations & Supply Chain',
  'Procurement & Logistics',
  'Engineering & Manufacturing',
  'Quality & Regulatory Affairs',
  'Healthcare & Life Sciences',
  'Legal, Risk & Compliance',
  'Customer Success & Support',
  'Executive & General Management',
] as const;

export const EXPERIENCE_LEVEL_OPTIONS: readonly ExperienceLevel[] = [
  'Entry Level (0–2 yrs)',
  'Mid-Level (2–5 yrs)',
  'Senior (5–10 yrs)',
  'Lead / Manager (10+ yrs)',
  'Executive / Leadership',
] as const;

export const JOB_EMPLOYMENT_TYPE_OPTIONS: readonly EmploymentType[] = [
  'Full-Time',
  'Permanent',
  'Contract',
  'Project / Fixed-Term',
  'Internship',
] as const;

export function countActiveJobFilters(filters: JobFilterState): number {
  let count = 0;
  if (filters.keyword.trim()) count += 1;
  if (filters.industry) count += 1;
  if (filters.functionalArea) count += 1;
  if (filters.location.trim()) count += 1;
  if (filters.experienceLevel) count += 1;
  if (filters.employmentType) count += 1;
  return count;
}

/**
 * Filters real vacancy records returned by a connected backend.
 * Matches keywords against title, summary, industry, functional area,
 * and disclosed company names only.
 */
export function filterJobs(
  vacancies: readonly JobVacancy[],
  filters: JobFilterState
): JobVacancy[] {
  const keyword = filters.keyword.trim().toLowerCase();
  const locationQuery = filters.location.trim().toLowerCase();

  return vacancies.filter((job) => {
    if (keyword) {
      const searchableParts = [
        job.title,
        job.summary,
        job.industry,
        job.functionalArea,
        job.discloseCompanyName && job.companyName ? job.companyName : '',
      ];
      const matchesKeyword = searchableParts.some((part) =>
        part.toLowerCase().includes(keyword)
      );
      if (!matchesKeyword) return false;
    }

    if (
      filters.industry &&
      job.industry.toLowerCase() !== filters.industry.toLowerCase()
    ) {
      return false;
    }

    if (
      filters.functionalArea &&
      job.functionalArea.toLowerCase() !== filters.functionalArea.toLowerCase()
    ) {
      return false;
    }

    if (
      locationQuery &&
      !job.location.toLowerCase().includes(locationQuery)
    ) {
      return false;
    }

    if (
      filters.experienceLevel &&
      job.experienceLevel !== filters.experienceLevel
    ) {
      return false;
    }

    if (
      filters.employmentType &&
      job.employmentType !== filters.employmentType
    ) {
      return false;
    }

    return true;
  });
}

export function formatPostedDate(isoDate?: string): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
