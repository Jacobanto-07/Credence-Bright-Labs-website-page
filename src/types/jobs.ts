import type { EmploymentType } from './enquiries';

export type ExperienceLevel =
  | 'Entry Level (0–2 yrs)'
  | 'Mid-Level (2–5 yrs)'
  | 'Senior (5–10 yrs)'
  | 'Lead / Manager (10+ yrs)'
  | 'Executive / Leadership';

/**
 * Schema for an authentic vacancy record supplied by a connected backend
 * or recruitment database. Never populate with fictional vacancies.
 */
export interface JobVacancy {
  id: string;
  title: string;
  /** Displayed only when discloseCompanyName is explicitly true. */
  companyName?: string;
  discloseCompanyName?: boolean;
  industry: string;
  functionalArea: string;
  location: string;
  experienceLevel: ExperienceLevel;
  experienceRequired: string;
  employmentType: EmploymentType;
  summary: string;
  /** ISO date string (e.g. "2026-04-12"), displayed only when present. */
  datePosted?: string;
}

export interface JobFilterState {
  keyword: string;
  industry: string;
  functionalArea: string;
  location: string;
  experienceLevel: '' | ExperienceLevel;
  employmentType: '' | EmploymentType;
}

export type JobsFeedResult =
  | {
      status: 'not_configured';
      vacancies: [];
    }
  | {
      status: 'loaded';
      vacancies: JobVacancy[];
    }
  | {
      status: 'error';
      vacancies: [];
      message: string;
    };
