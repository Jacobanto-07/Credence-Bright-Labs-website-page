export type HiringCategory = 'IT' | 'Non-IT' | 'Both';

export type EmploymentType =
  | 'Full-Time'
  | 'Contract'
  | 'Permanent'
  | 'Project / Fixed-Term'
  | 'Internship';

export type HiringTimeline =
  | 'Immediate'
  | 'Within 30 Days'
  | '1–3 Months'
  | '3+ Months'
  | 'Flexible';

export type NoticePeriodOption =
  | 'Immediate / Serving Notice'
  | '15 Days or Less'
  | '30 Days'
  | '60 Days'
  | '90 Days'
  | 'More Than 90 Days';

export interface HiringRequirementItem {
  id: string;
  jobTitle: string;
  vacancies: string;
  experienceRequired: string;
  employmentType: EmploymentType;
  jobLocation: string;
  hiringTimeline: HiringTimeline;
  jobDescription: string;
}

export interface EmployerEnquiryPayload {
  contactPersonName: string;
  companyName: string;
  businessEmail: string;
  contactNumber: string;
  companyWebsite: string;
  industry: string;
  hiringCategory: HiringCategory;
  requirements: HiringRequirementItem[];
  additionalInformation: string;
}

/**
 * Candidate data is kept strictly in React memory during form entry and is
 * never persisted to browser localStorage or sessionStorage.
 */
export interface CandidateSubmissionPayload {
  fullName: string;
  email: string;
  mobileNumber: string;
  currentLocation: string;
  preferredJobLocation: string;
  currentIndustry: string;
  preferredIndustry: string;
  functionalArea: string;
  currentDesignation: string;
  totalExperience: string;
  currentCtc: string;
  expectedCtc: string;
  noticePeriod: NoticePeriodOption;
  resumeFile: File | null;
}

export interface PositionFieldErrors {
  jobTitle?: string;
  vacancies?: string;
  experienceRequired?: string;
  jobLocation?: string;
  jobDescription?: string;
}

export interface EmployerFormErrors {
  contactPersonName?: string;
  companyName?: string;
  businessEmail?: string;
  contactNumber?: string;
  companyWebsite?: string;
  industry?: string;
  requirements?: Record<string, PositionFieldErrors>;
}

export interface CandidateFormErrors {
  fullName?: string;
  email?: string;
  mobileNumber?: string;
  currentLocation?: string;
  preferredJobLocation?: string;
  currentIndustry?: string;
  preferredIndustry?: string;
  functionalArea?: string;
  currentDesignation?: string;
  totalExperience?: string;
  resumeFile?: string;
}
