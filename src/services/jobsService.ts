import { buildApiUrl, isApiConfigured } from '../config/runtime';
import type { JobFilterState, JobsFeedResult, JobVacancy } from '../types/jobs';

/**
 * Connects to the Cloudflare Worker `/api/jobs` endpoint when VITE_API_BASE_URL
 * is configured. Never returns fictional vacancies.
 */
export const JOBS_BACKEND_CONFIG = {
  get isJobListingsEnabled(): boolean {
    return isApiConfigured();
  },
  get isJobApplicationEnabled(): boolean {
    return isApiConfigured();
  },
};

export async function fetchActiveVacancies(
  initialFilters?: Partial<JobFilterState>
): Promise<JobsFeedResult> {
  if (!isApiConfigured()) {
    return {
      status: 'not_configured',
      vacancies: [],
    };
  }

  try {
    const params = new URLSearchParams();
    if (initialFilters?.keyword) params.set('keyword', initialFilters.keyword);
    if (initialFilters?.industry) params.set('industry', initialFilters.industry);
    if (initialFilters?.functionalArea) {
      params.set('functionalArea', initialFilters.functionalArea);
    }
    if (initialFilters?.location) params.set('location', initialFilters.location);
    if (initialFilters?.experienceLevel) {
      params.set('experienceLevel', initialFilters.experienceLevel);
    }
    if (initialFilters?.employmentType) {
      params.set('employmentType', initialFilters.employmentType);
    }

    const query = params.toString();
    const response = await fetch(buildApiUrl(`/api/jobs${query ? `?${query}` : ''}`), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return {
        status: 'error',
        vacancies: [],
        message: 'Unable to load active vacancies right now.',
      };
    }

    const data = (await response.json()) as { vacancies?: JobVacancy[] };
    const vacancies = Array.isArray(data.vacancies) ? data.vacancies : [];

    return {
      status: 'loaded',
      vacancies,
    };
  } catch {
    return {
      status: 'error',
      vacancies: [],
      message: 'Network error while connecting to the vacancies service.',
    };
  }
}
