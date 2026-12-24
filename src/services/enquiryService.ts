import { buildApiUrl, isApiConfigured } from '../config/runtime';
import { validateResumeFile } from '../lib/enquiryValidation';
import type {
  CandidateSubmissionPayload,
  EmployerEnquiryPayload,
} from '../types/enquiries';

export type EnquirySubmissionResult =
  | {
      status: 'not_configured';
      message: string;
    }
  | {
      status: 'submitted';
      referenceId: string;
    }
  | {
      status: 'error';
      message: string;
      fields?: Record<string, string>;
    };

export interface ContactMessagePayload {
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  companyName: string;
  companySize?: string;
  recruiterCount?: number | null;
  enquiryType: 'Employer' | 'Job Seeker' | 'TA360' | 'General';
  subject: string;
  message: string;
}

export const ENQUIRY_BACKEND_CONFIG = {
  get isEmployerSubmissionEnabled(): boolean {
    return isApiConfigured();
  },
  get isCandidateSubmissionEnabled(): boolean {
    return isApiConfigured();
  },
  get isContactSubmissionEnabled(): boolean {
    return isApiConfigured();
  },
};

function parseErrorPayload(data: unknown, fallback: string): {
  message: string;
  fields?: Record<string, string>;
} {
  if (data && typeof data === 'object') {
    const obj = data as { error?: unknown; details?: { fields?: Record<string, string> } };
    return {
      message: typeof obj.error === 'string' ? obj.error : fallback,
      fields: obj.details?.fields,
    };
  }
  return { message: fallback };
}

export async function submitEmployerEnquiry(
  payload: EmployerEnquiryPayload,
  turnstileToken?: string
): Promise<EnquirySubmissionResult> {
  if (!isApiConfigured()) {
    return {
      status: 'not_configured',
      message:
        'Employer enquiry submission is not yet connected to a Cloudflare Worker API.',
    };
  }

  try {
    const response = await fetch(buildApiUrl('/api/enquiries/employer'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contactPersonName: payload.contactPersonName,
        companyName: payload.companyName,
        businessEmail: payload.businessEmail,
        contactNumber: payload.contactNumber,
        companyWebsite: payload.companyWebsite,
        industry: payload.industry,
        hiringCategory: payload.hiringCategory,
        additionalInformation: payload.additionalInformation,
        requirements: payload.requirements.map((req) => ({
          jobTitle: req.jobTitle,
          vacancies: Number(req.vacancies),
          experienceRequired: req.experienceRequired,
          employmentType: req.employmentType,
          jobLocation: req.jobLocation,
          hiringTimeline: req.hiringTimeline,
          jobDescription: req.jobDescription,
        })),
        turnstileToken: turnstileToken ?? '',
      }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = parseErrorPayload(body, 'Unable to submit employer enquiry.');
      return { status: 'error', message: parsed.message, fields: parsed.fields };
    }

    const referenceId =
      body && typeof body === 'object' && typeof (body as { referenceId?: unknown }).referenceId === 'string'
        ? (body as { referenceId: string }).referenceId
        : '';
    if (!referenceId) {
      return {
        status: 'error',
        message: 'Server response was incomplete. Please try again.',
      };
    }

    return { status: 'submitted', referenceId };
  } catch {
    return {
      status: 'error',
      message: 'Network error while connecting to the submission service. Please try again.',
    };
  }
}

export async function submitContactMessage(
  payload: ContactMessagePayload,
  turnstileToken?: string
): Promise<EnquirySubmissionResult> {
  if (!isApiConfigured()) {
    return {
      status: 'not_configured',
      message: 'Contact form submission is not yet connected to a Cloudflare Worker API.',
    };
  }

  try {
    const response = await fetch(buildApiUrl('/api/enquiries/contact'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        turnstileToken: turnstileToken ?? '',
      }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = parseErrorPayload(body, 'Unable to send your message.');
      return { status: 'error', message: parsed.message, fields: parsed.fields };
    }

    const referenceId =
      body && typeof body === 'object' && typeof (body as { referenceId?: unknown }).referenceId === 'string'
        ? (body as { referenceId: string }).referenceId
        : '';
    if (!referenceId) {
      return { status: 'error', message: 'Server response was incomplete.' };
    }

    return { status: 'submitted', referenceId };
  } catch {
    return {
      status: 'error',
      message: 'Network error while sending your message. Please try again.',
    };
  }
}

/**
 * Uses XMLHttpRequest so upload progress reflects real bytes sent over the network.
 */
export async function submitCandidateProfile(
  payload: CandidateSubmissionPayload,
  onUploadProgress?: (percent: number) => void,
  jobVacancyId?: string,
  turnstileToken?: string
): Promise<EnquirySubmissionResult> {
  if (!isApiConfigured()) {
    return {
      status: 'not_configured',
      message:
        'Candidate submission and private R2 resume storage are not yet connected to a Cloudflare Worker API.',
    };
  }

  const resumeError = validateResumeFile(payload.resumeFile);
  if (resumeError || !payload.resumeFile) {
    const message = resumeError ?? 'Please attach your resume (PDF, DOC, or DOCX).';
    return {
      status: 'error',
      message,
      fields: { resumeFile: message },
    };
  }

  const formData = new FormData();
  if (jobVacancyId) formData.append('jobVacancyId', jobVacancyId);
  formData.append('fullName', payload.fullName);
  formData.append('email', payload.email);
  formData.append('mobileNumber', payload.mobileNumber);
  formData.append('currentLocation', payload.currentLocation);
  formData.append('preferredJobLocation', payload.preferredJobLocation);
  formData.append('currentIndustry', payload.currentIndustry);
  formData.append('preferredIndustry', payload.preferredIndustry);
  formData.append('functionalArea', payload.functionalArea);
  formData.append('currentDesignation', payload.currentDesignation);
  formData.append('totalExperience', payload.totalExperience);
  formData.append('currentCtc', payload.currentCtc);
  formData.append('expectedCtc', payload.expectedCtc);
  formData.append('noticePeriod', payload.noticePeriod);
  formData.append('resume', payload.resumeFile);
  if (turnstileToken) formData.append('turnstileToken', turnstileToken);

  return new Promise<EnquirySubmissionResult>((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildApiUrl('/api/candidates/submit'), true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onUploadProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      let body: unknown = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = null;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        const referenceId =
          body && typeof body === 'object' && typeof (body as { referenceId?: unknown }).referenceId === 'string'
            ? (body as { referenceId: string }).referenceId
            : '';
        if (!referenceId) {
          resolve({ status: 'error', message: 'Server response was incomplete.' });
          return;
        }
        resolve({ status: 'submitted', referenceId });
        return;
      }

      const parsed = parseErrorPayload(body, 'Unable to submit your profile.');
      resolve({ status: 'error', message: parsed.message, fields: parsed.fields });
    };

    xhr.onerror = () => {
      resolve({
        status: 'error',
        message: 'Network error while uploading your profile. Please try again.',
      });
    };

    xhr.send(formData);
  });
}
