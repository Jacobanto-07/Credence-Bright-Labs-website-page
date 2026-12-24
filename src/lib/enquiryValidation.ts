import type {
  CandidateFormErrors,
  CandidateSubmissionPayload,
  EmployerEnquiryPayload,
  EmployerFormErrors,
  PositionFieldErrors,
} from '../types/enquiries';

export const RESUME_MAX_BYTES = 2 * 1024 * 1024; // 2 MB (2,097,152 bytes)
export const RESUME_MAX_LABEL = '2 MB';
export const RESUME_ACCEPTED_EXTENSIONS = ['.pdf', '.doc', '.docx'] as const;
export const RESUME_ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^[+\d()\s-]+$/;

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return PHONE_ALLOWED_PATTERN.test(value.trim()) && digits.length >= 7 && digits.length <= 15;
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return Boolean(parsed.hostname && parsed.hostname.includes('.'));
  } catch {
    return false;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateResumeFile(file: File | null): string | undefined {
  if (!file) {
    return 'Please attach your resume (PDF, DOC, or DOCX).';
  }

  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = RESUME_ACCEPTED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasAllowedMime =
    !file.type ||
    (RESUME_ACCEPTED_MIME_TYPES as readonly string[]).includes(file.type);

  if (!hasAllowedExtension || !hasAllowedMime) {
    return 'Invalid file type. Only PDF, DOC, and DOCX files are accepted.';
  }

  if (file.size === 0) {
    return 'The selected file appears to be empty.';
  }

  if (file.size > RESUME_MAX_BYTES) {
    return 'Resume file size must not exceed 2 MB.';
  }

  return undefined;
}

export function validateEmployerEnquiry(
  payload: EmployerEnquiryPayload
): EmployerFormErrors {
  const errors: EmployerFormErrors = {};

  if (!payload.contactPersonName.trim()) {
    errors.contactPersonName = 'Contact person name is required.';
  } else if (payload.contactPersonName.trim().length < 2) {
    errors.contactPersonName = 'Please enter at least 2 characters.';
  }

  if (!payload.companyName.trim()) {
    errors.companyName = 'Company name is required.';
  }

  if (!payload.businessEmail.trim()) {
    errors.businessEmail = 'Business email is required.';
  } else if (!EMAIL_PATTERN.test(payload.businessEmail.trim())) {
    errors.businessEmail = 'Please enter a valid business email address.';
  }

  if (!payload.contactNumber.trim()) {
    errors.contactNumber = 'Contact number is required.';
  } else if (!isValidPhone(payload.contactNumber)) {
    errors.contactNumber = 'Please enter a valid phone number (7 to 15 digits).';
  }

  if (!isValidOptionalUrl(payload.companyWebsite)) {
    errors.companyWebsite = 'Please enter a valid website URL (e.g., https://example.com).';
  }

  if (!payload.industry.trim()) {
    errors.industry = 'Please select an industry.';
  }

  const reqErrors: Record<string, PositionFieldErrors> = {};
  for (const item of payload.requirements) {
    const posErr: PositionFieldErrors = {};

    if (!item.jobTitle.trim()) {
      posErr.jobTitle = 'Job title or position is required.';
    }

    const vacanciesNum = Number(item.vacancies);
    if (!item.vacancies.trim() || Number.isNaN(vacanciesNum) || vacanciesNum < 1 || !Number.isInteger(vacanciesNum)) {
      posErr.vacancies = 'Enter a whole number of 1 or more.';
    }

    if (!item.experienceRequired.trim()) {
      posErr.experienceRequired = 'Please specify the experience required.';
    }

    if (!item.jobLocation.trim()) {
      posErr.jobLocation = 'Please enter the job location (or Remote/Hybrid).';
    }

    if (!item.jobDescription.trim()) {
      posErr.jobDescription = 'Please provide a summary of the role requirements.';
    } else if (item.jobDescription.trim().length < 15) {
      posErr.jobDescription = 'Please include at least 15 characters describing the role.';
    }

    if (Object.keys(posErr).length > 0) {
      reqErrors[item.id] = posErr;
    }
  }

  if (Object.keys(reqErrors).length > 0) {
    errors.requirements = reqErrors;
  }

  return errors;
}

export function countEmployerErrors(errors: EmployerFormErrors): number {
  let count = 0;
  if (errors.contactPersonName) count += 1;
  if (errors.companyName) count += 1;
  if (errors.businessEmail) count += 1;
  if (errors.contactNumber) count += 1;
  if (errors.companyWebsite) count += 1;
  if (errors.industry) count += 1;
  if (errors.requirements) {
    for (const pos of Object.values(errors.requirements)) {
      count += Object.keys(pos).length;
    }
  }
  return count;
}

export function validateCandidateSubmission(
  payload: CandidateSubmissionPayload
): CandidateFormErrors {
  const errors: CandidateFormErrors = {};

  if (!payload.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (payload.fullName.trim().length < 2) {
    errors.fullName = 'Please enter at least 2 characters.';
  }

  if (!payload.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!payload.mobileNumber.trim()) {
    errors.mobileNumber = 'Mobile number is required.';
  } else if (!isValidPhone(payload.mobileNumber)) {
    errors.mobileNumber = 'Please enter a valid mobile number (7 to 15 digits).';
  }

  if (!payload.currentLocation.trim()) {
    errors.currentLocation = 'Current location is required.';
  }

  if (!payload.preferredJobLocation.trim()) {
    errors.preferredJobLocation = 'Preferred job location is required.';
  }

  if (!payload.currentIndustry.trim()) {
    errors.currentIndustry = 'Please select your current industry.';
  }

  if (!payload.preferredIndustry.trim()) {
    errors.preferredIndustry = 'Please select your preferred industry.';
  }

  if (!payload.functionalArea.trim()) {
    errors.functionalArea = 'Functional area is required.';
  }

  if (!payload.currentDesignation.trim()) {
    errors.currentDesignation = 'Current designation is required.';
  }

  if (!payload.totalExperience.trim()) {
    errors.totalExperience = 'Total experience is required.';
  }

  const resumeErr = validateResumeFile(payload.resumeFile);
  if (resumeErr) {
    errors.resumeFile = resumeErr;
  }

  return errors;
}
