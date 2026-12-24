import type { AdminRole } from '../types';
import { cleanText, isValidEmail, isValidPhone } from './validation';

export interface ValidatedContactMessage {
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  companyName: string | null;
  companySize: string | null;
  recruiterCount: number | null;
  enquiryType: 'Employer' | 'Job Seeker' | 'TA360' | 'General';
  subject: string;
  message: string;
}

export interface ValidatedCandidateFields {
  jobVacancyId: string | null;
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
  currentCtc: string | null;
  expectedCtc: string | null;
  noticePeriod: string;
}

export interface ValidatedJobVacancyInput {
  title: string;
  companyName: string | null;
  discloseCompanyName: boolean;
  industry: string;
  functionalArea: string;
  location: string;
  experienceLevel: string;
  experienceRequired: string;
  employmentType: string;
  summary: string;
  status: 'draft' | 'published' | 'closed';
  datePosted: string | null;
}

export const EMPLOYER_STATUSES = new Set([
  'new',
  'contacted',
  'in_discussion',
  'requirement_received',
  'converted',
  'closed',
]);
export const CANDIDATE_STATUSES = new Set(['new', 'reviewing', 'shortlisted', 'archived']);
export const GENERAL_CONTACT_STATUSES = new Set(['new', 'reviewing', 'responded', 'archived']);
export const TA360_STATUSES = new Set([
  'new',
  'demo_scheduled',
  'in_discussion',
  'proposal_shared',
  'closed',
]);
export const CONTACT_STATUSES = new Set([
  ...GENERAL_CONTACT_STATUSES,
  ...TA360_STATUSES,
]);
export const JOB_STATUSES = new Set(['draft', 'published', 'closed']);
export const ADMIN_ROLES = new Set<AdminRole>(['super_admin', 'recruiter', 'viewer']);

export function validateContactPayload(
  raw: Record<string, unknown>
): { data?: ValidatedContactMessage; errors?: Record<string, string> } {
  const errors: Record<string, string> = {};
  const fullName = cleanText(raw.fullName, 160);
  const businessEmail = cleanText(raw.businessEmail, 254).toLowerCase();
  const phoneNumber = cleanText(raw.phoneNumber, 40);
  const companyName = cleanText(raw.companyName, 200);
  const companySize = cleanText(raw.companySize, 80);
  const enquiryType = cleanText(raw.enquiryType, 40);
  const subject = cleanText(raw.subject, 200);
  const message = cleanText(raw.message, 4000);

  let recruiterCount: number | null = null;
  if (
    raw.recruiterCount !== undefined &&
    raw.recruiterCount !== null &&
    String(raw.recruiterCount).trim() !== ''
  ) {
    const parsed = Number(raw.recruiterCount);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 100000) {
      errors.recruiterCount = 'Recruiter team size must be a whole number (0–100000).';
    } else {
      recruiterCount = parsed;
    }
  }

  if (fullName.length < 2) errors.fullName = 'Full name is required.';
  if (!isValidEmail(businessEmail)) errors.businessEmail = 'Valid email address is required.';
  if (!isValidPhone(phoneNumber)) errors.phoneNumber = 'Valid phone number is required.';
  if (!['Employer', 'Job Seeker', 'TA360', 'General'].includes(enquiryType)) {
    errors.enquiryType = 'Select a valid enquiry type.';
  }
  if (enquiryType === 'TA360' && companyName.length < 2) {
    errors.companyName = 'Organisation name is required for Credence TA360 enquiries.';
  }
  if (subject.length < 3) errors.subject = 'Subject is required (3+ characters).';
  if (message.length < 15) errors.message = 'Message must be at least 15 characters.';

  if (Object.keys(errors).length > 0) return { errors };
  return {
    data: {
      fullName,
      businessEmail,
      phoneNumber,
      companyName: companyName || null,
      companySize: companySize || null,
      recruiterCount,
      enquiryType: enquiryType as ValidatedContactMessage['enquiryType'],
      subject,
      message,
    },
  };
}

export function validateCandidateFormData(
  form: FormData
): { data?: ValidatedCandidateFields; errors?: Record<string, string> } {
  const get = (key: string, max: number) => {
    const val = form.get(key);
    return typeof val === 'string' ? cleanText(val, max) : '';
  };

  const errors: Record<string, string> = {};
  const jobVacancyId = get('jobVacancyId', 100);
  const fullName = get('fullName', 160);
  const email = get('email', 254).toLowerCase();
  const mobileNumber = get('mobileNumber', 40);
  const currentLocation = get('currentLocation', 180);
  const preferredJobLocation = get('preferredJobLocation', 180);
  const currentIndustry = get('currentIndustry', 160);
  const preferredIndustry = get('preferredIndustry', 160);
  const functionalArea = get('functionalArea', 160);
  const currentDesignation = get('currentDesignation', 160);
  const totalExperience = get('totalExperience', 80);
  const currentCtc = get('currentCtc', 80);
  const expectedCtc = get('expectedCtc', 80);
  const noticePeriod = get('noticePeriod', 80);

  if (fullName.length < 2) errors.fullName = 'Full name is required.';
  if (!isValidEmail(email)) errors.email = 'Valid email address is required.';
  if (!isValidPhone(mobileNumber)) errors.mobileNumber = 'Valid mobile number is required.';
  if (!currentLocation) errors.currentLocation = 'Current location is required.';
  if (!preferredJobLocation) errors.preferredJobLocation = 'Preferred job location is required.';
  if (!currentIndustry) errors.currentIndustry = 'Current industry is required.';
  if (!preferredIndustry) errors.preferredIndustry = 'Preferred industry is required.';
  if (!functionalArea) errors.functionalArea = 'Functional area is required.';
  if (!currentDesignation) errors.currentDesignation = 'Current designation is required.';
  if (!totalExperience) errors.totalExperience = 'Total experience is required.';
  if (!noticePeriod) errors.noticePeriod = 'Notice period is required.';

  if (Object.keys(errors).length > 0) return { errors };
  return {
    data: {
      jobVacancyId: jobVacancyId || null,
      fullName,
      email,
      mobileNumber,
      currentLocation,
      preferredJobLocation,
      currentIndustry,
      preferredIndustry,
      functionalArea,
      currentDesignation,
      totalExperience,
      currentCtc: currentCtc || null,
      expectedCtc: expectedCtc || null,
      noticePeriod,
    },
  };
}

export function validateJobVacancyPayload(
  raw: Record<string, unknown>
): { data?: ValidatedJobVacancyInput; errors?: Record<string, string> } {
  const errors: Record<string, string> = {};
  const title = cleanText(raw.title, 200);
  const companyName = cleanText(raw.companyName, 200);
  const discloseCompanyName = Boolean(raw.discloseCompanyName);
  const industry = cleanText(raw.industry, 160);
  const functionalArea = cleanText(raw.functionalArea, 160);
  const location = cleanText(raw.location, 180);
  const experienceLevel = cleanText(raw.experienceLevel, 80);
  const experienceRequired = cleanText(raw.experienceRequired, 100);
  const employmentType = cleanText(raw.employmentType, 80);
  const summary = cleanText(raw.summary, 4000);
  const status = cleanText(raw.status, 20) || 'draft';
  const datePostedRaw = cleanText(raw.datePosted, 40);

  if (title.length < 3) errors.title = 'Job title is required (3+ characters).';
  if (!industry) errors.industry = 'Industry is required.';
  if (!functionalArea) errors.functionalArea = 'Functional area is required.';
  if (!location) errors.location = 'Location is required.';
  if (!experienceLevel) errors.experienceLevel = 'Experience level is required.';
  if (!experienceRequired) errors.experienceRequired = 'Experience required is required.';
  if (!employmentType) errors.employmentType = 'Employment type is required.';
  if (summary.length < 20) errors.summary = 'Summary must be at least 20 characters.';
  if (!JOB_STATUSES.has(status)) {
    errors.status = 'Status must be draft, published, or closed.';
  }

  let datePosted: string | null = datePostedRaw || null;
  if (datePosted && Number.isNaN(Date.parse(datePosted))) {
    errors.datePosted = 'Date posted must be a valid ISO date string.';
  }
  if (status === 'published' && !datePosted) {
    datePosted = new Date().toISOString().slice(0, 10);
  }

  if (Object.keys(errors).length > 0) return { errors };
  return {
    data: {
      title,
      companyName: companyName || null,
      discloseCompanyName,
      industry,
      functionalArea,
      location,
      experienceLevel,
      experienceRequired,
      employmentType,
      summary,
      status: status as ValidatedJobVacancyInput['status'],
      datePosted,
    },
  };
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 12) return 'Password must be at least 12 characters long.';
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include uppercase letters, lowercase letters, and at least one number.';
  }
  return null;
}

export function validateAdminRole(value: unknown): AdminRole | null {
  const role = cleanText(value, 30) as AdminRole;
  return ADMIN_ROLES.has(role) ? role : null;
}
