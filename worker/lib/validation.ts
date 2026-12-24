export const DEFAULT_MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB (2,097,152 bytes)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d()\s-]+$/;

export const ALLOWED_RESUME_EXTENSIONS = new Set(['pdf', 'doc', 'docx']);
export const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return PHONE_RE.test(value) && digits.length >= 7 && digits.length <= 15;
}

export function isValidOptionalUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > 500) return false;
  try {
    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  if (dot < 0) return '';
  return filename.slice(dot + 1).toLowerCase();
}

export function sanitizeDownloadFilename(original: string): string {
  const cleaned = original.replace(/[^\w.\- ()]/g, '_').slice(0, 120);
  return cleaned || 'resume.pdf';
}

/**
 * Checks leading magic bytes to ensure uploaded files genuinely match
 * PDF, DOC (OLE Compound Binary), or DOCX (ZIP/OOXML) containers.
 */
export function hasValidResumeSignature(bytes: Uint8Array, ext: string): boolean {
  if (bytes.length < 8) return false;

  if (ext === 'pdf') {
    // %PDF-
    return (
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  if (ext === 'docx') {
    // PK\x03\x04
    return (
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      bytes[2] === 0x03 &&
      bytes[3] === 0x04
    );
  }

  if (ext === 'doc') {
    // OLE2 Compound File Binary: D0 CF 11 E0 A1 B1 1A E1
    return (
      bytes[0] === 0xd0 &&
      bytes[1] === 0xcf &&
      bytes[2] === 0x11 &&
      bytes[3] === 0xe0 &&
      bytes[4] === 0xa1 &&
      bytes[5] === 0xb1 &&
      bytes[6] === 0x1a &&
      bytes[7] === 0xe1
    );
  }

  return false;
}

export interface ValidatedEmployerEnquiry {
  contactPersonName: string;
  companyName: string;
  businessEmail: string;
  contactNumber: string;
  companyWebsite: string | null;
  industry: string;
  hiringCategory: 'IT' | 'Non-IT' | 'Both';
  additionalInformation: string | null;
  requirements: {
    jobTitle: string;
    vacancies: number;
    experienceRequired: string;
    employmentType: string;
    jobLocation: string;
    hiringTimeline: string;
    jobDescription: string;
  }[];
}

export function validateEmployerPayload(
  raw: Record<string, unknown>
): { data?: ValidatedEmployerEnquiry; errors?: Record<string, string> } {
  const errors: Record<string, string> = {};
  const contactPersonName = cleanText(raw.contactPersonName, 160);
  const companyName = cleanText(raw.companyName, 200);
  const businessEmail = cleanText(raw.businessEmail, 254).toLowerCase();
  const contactNumber = cleanText(raw.contactNumber, 40);
  const companyWebsite = cleanText(raw.companyWebsite, 500);
  const industry = cleanText(raw.industry, 160);
  const hiringCategory = cleanText(raw.hiringCategory, 20);
  const additionalInformation = cleanText(raw.additionalInformation, 2500);

  if (contactPersonName.length < 2) errors.contactPersonName = 'Contact person name is required.';
  if (!companyName) errors.companyName = 'Company name is required.';
  if (!isValidEmail(businessEmail)) errors.businessEmail = 'Valid business email is required.';
  if (!isValidPhone(contactNumber)) errors.contactNumber = 'Valid contact number is required.';
  if (!isValidOptionalUrl(companyWebsite)) errors.companyWebsite = 'Invalid website URL.';
  if (!industry) errors.industry = 'Industry is required.';
  if (!['IT', 'Non-IT', 'Both'].includes(hiringCategory)) {
    errors.hiringCategory = 'Hiring category must be IT, Non-IT, or Both.';
  }

  const rawReqs = Array.isArray(raw.requirements) ? raw.requirements : [];
  if (rawReqs.length === 0 || rawReqs.length > 25) {
    errors.requirements = 'Provide between 1 and 25 hiring requirements.';
  }

  const requirements: ValidatedEmployerEnquiry['requirements'] = [];
  for (let i = 0; i < rawReqs.length && i < 25; i += 1) {
    const item = (rawReqs[i] ?? {}) as Record<string, unknown>;
    const jobTitle = cleanText(item.jobTitle, 200);
    const vacancies = Number(item.vacancies);
    const experienceRequired = cleanText(item.experienceRequired, 100);
    const employmentType = cleanText(item.employmentType, 80);
    const jobLocation = cleanText(item.jobLocation, 180);
    const hiringTimeline = cleanText(item.hiringTimeline, 80);
    const jobDescription = cleanText(item.jobDescription, 4000);

    if (
      !jobTitle ||
      !Number.isInteger(vacancies) ||
      vacancies < 1 ||
      vacancies > 5000 ||
      !experienceRequired ||
      !employmentType ||
      !jobLocation ||
      !hiringTimeline ||
      jobDescription.length < 15
    ) {
      errors[`requirement_${i + 1}`] =
        'Each position requires a title, whole vacancy count, experience, employment type, location, timeline, and description (15+ characters).';
    } else {
      requirements.push({
        jobTitle,
        vacancies,
        experienceRequired,
        employmentType,
        jobLocation,
        hiringTimeline,
        jobDescription,
      });
    }
  }

  if (Object.keys(errors).length > 0) return { errors };
  return {
    data: {
      contactPersonName,
      companyName,
      businessEmail,
      contactNumber,
      companyWebsite: companyWebsite || null,
      industry,
      hiringCategory: hiringCategory as 'IT' | 'Non-IT' | 'Both',
      additionalInformation: additionalInformation || null,
      requirements,
    },
  };
}
