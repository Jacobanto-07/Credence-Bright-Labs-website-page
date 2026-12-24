import type { AdminRole, WorkerEnv } from '../../types';
import { isGoogleAuthConfigured } from './auth';
import {
  appendTabRecords,
  deleteTabRow,
  readTabRecords,
  updateTabRow,
} from './sheets';

export const SHEETS_SCHEMA = {
  HIRING_ENQUIRIES: {
    tab: 'Hiring_Enquiries',
    headers: [
      'id',
      'reference_id',
      'contact_person_name',
      'company_name',
      'business_email',
      'contact_number',
      'company_website',
      'industry',
      'hiring_category',
      'additional_information',
      'status',
      'created_at',
      'updated_at',
    ] as const,
  },
  HIRING_REQUIREMENTS: {
    tab: 'Hiring_Requirements',
    headers: [
      'id',
      'enquiry_id',
      'job_title',
      'vacancies',
      'experience_required',
      'employment_type',
      'job_location',
      'hiring_timeline',
      'job_description',
      'created_at',
    ] as const,
  },
  CONTACT_ENQUIRIES: {
    tab: 'Contact_Enquiries',
    headers: [
      'id',
      'reference_id',
      'full_name',
      'business_email',
      'phone_number',
      'company_name',
      'company_size',
      'recruiter_count',
      'enquiry_type',
      'subject',
      'message',
      'status',
      'created_at',
      'updated_at',
    ] as const,
  },
  CANDIDATE_APPLICATIONS: {
    tab: 'Candidate_Applications',
    headers: [
      'id',
      'reference_id',
      'job_vacancy_id',
      'full_name',
      'email',
      'mobile_number',
      'current_location',
      'preferred_job_location',
      'current_industry',
      'preferred_industry',
      'functional_area',
      'current_designation',
      'total_experience',
      'current_ctc',
      'expected_ctc',
      'notice_period',
      'resume_drive_file_id',
      'resume_original_name',
      'resume_mime_type',
      'resume_size_bytes',
      'status',
      'created_at',
      'updated_at',
    ] as const,
  },
  JOB_VACANCIES: {
    tab: 'Job_Vacancies',
    headers: [
      'id',
      'title',
      'company_name',
      'disclose_company_name',
      'industry',
      'functional_area',
      'location',
      'experience_level',
      'experience_required',
      'employment_type',
      'summary',
      'status',
      'date_posted',
      'created_by',
      'created_at',
      'updated_at',
    ] as const,
  },
  EMAIL_NOTIFICATION_LOGS: {
    tab: 'Email_Notification_Logs',
    headers: [
      'id',
      'dedupe_key',
      'event_type',
      'audience',
      'template_key',
      'reference_id',
      'secondary_reference_id',
      'recipient_hash',
      'recipient_masked',
      'subject_redacted',
      'provider_name',
      'provider_message_id',
      'status',
      'attempt_count',
      'last_error_code',
      'last_error_summary',
      'next_retry_at',
      'sent_at',
      'created_at',
      'updated_at',
    ] as const,
  },
  AUDIT_LOGS: {
    tab: 'Audit_Logs',
    headers: [
      'id',
      'actor_user_id',
      'actor_email',
      'action',
      'resource_type',
      'resource_id',
      'metadata_json',
      'created_at',
    ] as const,
  },
  STAFF_USERS: {
    tab: 'Staff_Users',
    headers: [
      'id',
      'email',
      'full_name',
      'role',
      'password_hash',
      'is_active',
      'created_at',
      'updated_at',
    ] as const,
  },
  SESSION_REVOCATIONS: {
    tab: 'Session_Revocations',
    headers: ['session_id', 'user_id', 'revoked_at', 'expires_at'] as const,
  },
} as const;

const inFlightNotificationDedupeKeys = new Set<string>();

function requireEnvValue(value: string | undefined, name: string): string {
  const cleaned = value?.trim();
  if (!cleaned) {
    throw new Error(`Missing required Google storage configuration: ${name}.`);
  }
  return cleaned;
}

export function isGoogleStorageConfigured(env: WorkerEnv): boolean {
  return Boolean(
    isGoogleAuthConfigured(env) &&
      env.GDRIVE_RESUMES_FOLDER_ID?.trim() &&
      env.GSHEET_HIRING_ENQUIRIES_ID?.trim() &&
      env.GSHEET_CONTACT_ENQUIRIES_ID?.trim() &&
      env.GSHEET_CANDIDATE_APPLICATIONS_ID?.trim() &&
      env.GSHEET_EMAIL_LOGS_ID?.trim() &&
      env.GSHEET_SYSTEM_LOGS_ID?.trim()
  );
}

export function getResumesFolderId(env: WorkerEnv): string {
  return requireEnvValue(env.GDRIVE_RESUMES_FOLDER_ID, 'GDRIVE_RESUMES_FOLDER_ID');
}

function getHiringSheetId(env: WorkerEnv): string {
  return requireEnvValue(env.GSHEET_HIRING_ENQUIRIES_ID, 'GSHEET_HIRING_ENQUIRIES_ID');
}

function getContactSheetId(env: WorkerEnv): string {
  return requireEnvValue(env.GSHEET_CONTACT_ENQUIRIES_ID, 'GSHEET_CONTACT_ENQUIRIES_ID');
}

function getCandidatesSheetId(env: WorkerEnv): string {
  return requireEnvValue(
    env.GSHEET_CANDIDATE_APPLICATIONS_ID,
    'GSHEET_CANDIDATE_APPLICATIONS_ID'
  );
}

function getEmailLogsSheetId(env: WorkerEnv): string {
  return requireEnvValue(env.GSHEET_EMAIL_LOGS_ID, 'GSHEET_EMAIL_LOGS_ID');
}

function getSystemLogsSheetId(env: WorkerEnv): string {
  return requireEnvValue(env.GSHEET_SYSTEM_LOGS_ID, 'GSHEET_SYSTEM_LOGS_ID');
}

function sortDescByIso(a: string, b: string): number {
  return b.localeCompare(a);
}

function sortAscByIso(a: string, b: string): number {
  return a.localeCompare(b);
}

// --- Job Vacancies ---

export interface JobVacancyRecord {
  id: string;
  title: string;
  companyName?: string;
  discloseCompanyName: boolean;
  industry: string;
  functionalArea: string;
  location: string;
  experienceLevel: string;
  experienceRequired: string;
  employmentType: string;
  summary: string;
  status: string;
  datePosted?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

function mapVacancyRow(r: Record<string, string>): JobVacancyRecord {
  return {
    id: r.id,
    title: r.title,
    companyName: r.company_name || undefined,
    discloseCompanyName: r.disclose_company_name === '1' || r.disclose_company_name === 'true',
    industry: r.industry,
    functionalArea: r.functional_area,
    location: r.location,
    experienceLevel: r.experience_level,
    experienceRequired: r.experience_required,
    employmentType: r.employment_type,
    summary: r.summary,
    status: r.status || 'draft',
    datePosted: r.date_posted || undefined,
    createdBy: r.created_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function listPublishedJobs(
  env: WorkerEnv,
  filters: {
    keyword?: string;
    industry?: string;
    functionalArea?: string;
    location?: string;
    experienceLevel?: string;
    employmentType?: string;
  }
) {
  const rows = await readTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    SHEETS_SCHEMA.JOB_VACANCIES.headers
  );

  return rows
    .map((entry) => mapVacancyRow(entry.record))
    .filter((v) => v.status === 'published')
    .filter((v) => {
      if (filters.keyword) {
        const kw = filters.keyword.toLowerCase();
        const hit =
          v.title.toLowerCase().includes(kw) ||
          v.summary.toLowerCase().includes(kw) ||
          v.functionalArea.toLowerCase().includes(kw);
        if (!hit) return false;
      }
      if (filters.industry && v.industry !== filters.industry) return false;
      if (filters.functionalArea && v.functionalArea !== filters.functionalArea) return false;
      if (filters.location && !v.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return false;
      }
      if (filters.experienceLevel && v.experienceLevel !== filters.experienceLevel) return false;
      if (filters.employmentType && v.employmentType !== filters.employmentType) return false;
      return true;
    })
    .sort((a, b) => sortDescByIso(a.datePosted || a.createdAt, b.datePosted || b.createdAt))
    .slice(0, 200)
    .map((v) => ({
      id: v.id,
      title: v.title,
      companyName: v.discloseCompanyName ? v.companyName : undefined,
      discloseCompanyName: v.discloseCompanyName,
      industry: v.industry,
      functionalArea: v.functionalArea,
      location: v.location,
      experienceLevel: v.experienceLevel,
      experienceRequired: v.experienceRequired,
      employmentType: v.employmentType,
      summary: v.summary,
      datePosted: v.datePosted,
    }));
}

export async function getPublishedJobById(env: WorkerEnv, id: string) {
  const rows = await readTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    SHEETS_SCHEMA.JOB_VACANCIES.headers
  );
  const found = rows
    .map((entry) => mapVacancyRow(entry.record))
    .find((v) => v.id === id && v.status === 'published');
  if (!found) return null;

  return {
    id: found.id,
    title: found.title,
    companyName: found.discloseCompanyName ? found.companyName : undefined,
    discloseCompanyName: found.discloseCompanyName,
    industry: found.industry,
    functionalArea: found.functionalArea,
    location: found.location,
    experienceLevel: found.experienceLevel,
    experienceRequired: found.experienceRequired,
    employmentType: found.employmentType,
    summary: found.summary,
    datePosted: found.datePosted,
  };
}

export async function listAllJobs(env: WorkerEnv) {
  const rows = await readTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    SHEETS_SCHEMA.JOB_VACANCIES.headers
  );
  return rows
    .map((entry) => mapVacancyRow(entry.record))
    .sort((a, b) => sortDescByIso(a.updatedAt, b.updatedAt))
    .slice(0, 300);
}

export async function getJobById(env: WorkerEnv, id: string) {
  const rows = await readTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    SHEETS_SCHEMA.JOB_VACANCIES.headers
  );
  const entry = rows.find((item) => item.record.id === id);
  return entry ? { rowNumber: entry.rowNumber, record: entry.record, mapped: mapVacancyRow(entry.record) } : null;
}

export async function createJobVacancy(
  env: WorkerEnv,
  input: {
    id: string;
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
    status: string;
    datePosted: string | null;
    createdBy: string;
  }
) {
  const now = new Date().toISOString();
  await appendTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    SHEETS_SCHEMA.JOB_VACANCIES.headers,
    [
      {
        id: input.id,
        title: input.title,
        company_name: input.companyName ?? '',
        disclose_company_name: input.discloseCompanyName ? '1' : '0',
        industry: input.industry,
        functional_area: input.functionalArea,
        location: input.location,
        experience_level: input.experienceLevel,
        experience_required: input.experienceRequired,
        employment_type: input.employmentType,
        summary: input.summary,
        status: input.status,
        date_posted: input.datePosted ?? '',
        created_by: input.createdBy,
        created_at: now,
        updated_at: now,
      },
    ]
  );
}

export async function updateJobVacancy(
  env: WorkerEnv,
  id: string,
  input: {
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
    status: string;
    datePosted: string | null;
  }
): Promise<boolean> {
  const found = await getJobById(env, id);
  if (!found) return false;

  const now = new Date().toISOString();
  await updateTabRow(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    SHEETS_SCHEMA.JOB_VACANCIES.headers,
    found.rowNumber,
    {
      ...found.record,
      title: input.title,
      company_name: input.companyName ?? '',
      disclose_company_name: input.discloseCompanyName ? '1' : '0',
      industry: input.industry,
      functional_area: input.functionalArea,
      location: input.location,
      experience_level: input.experienceLevel,
      experience_required: input.experienceRequired,
      employment_type: input.employmentType,
      summary: input.summary,
      status: input.status,
      date_posted: input.datePosted ?? '',
      updated_at: now,
    }
  );
  return true;
}

export async function deleteJobVacancy(env: WorkerEnv, id: string): Promise<boolean> {
  const found = await getJobById(env, id);
  if (!found) return false;

  await deleteTabRow(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.JOB_VACANCIES.tab,
    found.rowNumber
  );
  return true;
}

// --- Employer Hiring Enquiries ---

export async function createEmployerEnquiry(
  env: WorkerEnv,
  input: {
    id: string;
    referenceId: string;
    contactPersonName: string;
    companyName: string;
    businessEmail: string;
    contactNumber: string;
    companyWebsite: string | null;
    industry: string;
    hiringCategory: string;
    additionalInformation: string | null;
    requirements: Array<{
      jobTitle: string;
      vacancies: number;
      experienceRequired: string;
      employmentType: string;
      jobLocation: string;
      hiringTimeline: string;
      jobDescription: string;
    }>;
  }
): Promise<{ createdAt: string }> {
  const now = new Date().toISOString();
  const sheetId = getHiringSheetId(env);

  await appendTabRecords(
    env,
    sheetId,
    SHEETS_SCHEMA.HIRING_ENQUIRIES.tab,
    SHEETS_SCHEMA.HIRING_ENQUIRIES.headers,
    [
      {
        id: input.id,
        reference_id: input.referenceId,
        contact_person_name: input.contactPersonName,
        company_name: input.companyName,
        business_email: input.businessEmail,
        contact_number: input.contactNumber,
        company_website: input.companyWebsite ?? '',
        industry: input.industry,
        hiring_category: input.hiringCategory,
        additional_information: input.additionalInformation ?? '',
        status: 'new',
        created_at: now,
        updated_at: now,
      },
    ]
  );

  await appendTabRecords(
    env,
    sheetId,
    SHEETS_SCHEMA.HIRING_REQUIREMENTS.tab,
    SHEETS_SCHEMA.HIRING_REQUIREMENTS.headers,
    input.requirements.map((req) => ({
      id: crypto.randomUUID(),
      enquiry_id: input.id,
      job_title: req.jobTitle,
      vacancies: req.vacancies,
      experience_required: req.experienceRequired,
      employment_type: req.employmentType,
      job_location: req.jobLocation,
      hiring_timeline: req.hiringTimeline,
      job_description: req.jobDescription,
      created_at: now,
    }))
  );

  return { createdAt: now };
}

export async function listEmployerEnquiries(env: WorkerEnv) {
  const sheetId = getHiringSheetId(env);
  const [enquiryRows, reqRows] = await Promise.all([
    readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.HIRING_ENQUIRIES.tab,
      SHEETS_SCHEMA.HIRING_ENQUIRIES.headers
    ),
    readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.HIRING_REQUIREMENTS.tab,
      SHEETS_SCHEMA.HIRING_REQUIREMENTS.headers
    ),
  ]);

  const reqsByEnquiry = new Map<
    string,
    Array<{
      id: string;
      jobTitle: string;
      vacancies: number;
      experienceRequired: string;
      employmentType: string;
      jobLocation: string;
      hiringTimeline: string;
      jobDescription: string;
      createdAt: string;
    }>
  >();

  for (const item of reqRows) {
    const r = item.record;
    const list = reqsByEnquiry.get(r.enquiry_id) ?? [];
    list.push({
      id: r.id,
      jobTitle: r.job_title,
      vacancies: Number(r.vacancies || '1'),
      experienceRequired: r.experience_required,
      employmentType: r.employment_type,
      jobLocation: r.job_location,
      hiringTimeline: r.hiring_timeline,
      jobDescription: r.job_description,
      createdAt: r.created_at,
    });
    reqsByEnquiry.set(r.enquiry_id, list);
  }

  for (const list of reqsByEnquiry.values()) {
    list.sort((a, b) => sortAscByIso(a.createdAt, b.createdAt));
  }

  return enquiryRows
    .map((entry) => entry.record)
    .sort((a, b) => sortDescByIso(a.created_at, b.created_at))
    .slice(0, 200)
    .map((e) => ({
      id: e.id,
      referenceId: e.reference_id,
      contactPersonName: e.contact_person_name,
      companyName: e.company_name,
      businessEmail: e.business_email,
      contactNumber: e.contact_number,
      companyWebsite: e.company_website || null,
      industry: e.industry,
      hiringCategory: e.hiring_category,
      additionalInformation: e.additional_information || null,
      status: e.status || 'new',
      createdAt: e.created_at,
      requirements: (reqsByEnquiry.get(e.id) ?? []).map(({ createdAt: _c, ...rest }) => rest),
    }));
}

export async function getEmployerEnquiryByReferenceId(env: WorkerEnv, referenceId: string) {
  const sheetId = getHiringSheetId(env);
  const [enquiryRows, reqRows] = await Promise.all([
    readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.HIRING_ENQUIRIES.tab,
      SHEETS_SCHEMA.HIRING_ENQUIRIES.headers
    ),
    readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.HIRING_REQUIREMENTS.tab,
      SHEETS_SCHEMA.HIRING_REQUIREMENTS.headers
    ),
  ]);

  const found = enquiryRows.find((entry) => entry.record.reference_id === referenceId);
  if (!found) return null;
  const e = found.record;

  const requirements = reqRows
    .map((item) => item.record)
    .filter((r) => r.enquiry_id === e.id)
    .sort((a, b) => sortAscByIso(a.created_at, b.created_at))
    .map((r) => ({
      jobTitle: r.job_title,
      vacancies: Number(r.vacancies || '1'),
      experienceRequired: r.experience_required,
      employmentType: r.employment_type,
      jobLocation: r.job_location,
      hiringTimeline: r.hiring_timeline,
    }));

  return {
    id: e.id,
    referenceId: e.reference_id,
    contactPersonName: e.contact_person_name,
    companyName: e.company_name,
    businessEmail: e.business_email,
    contactNumber: e.contact_number,
    companyWebsite: e.company_website || null,
    industry: e.industry,
    hiringCategory: e.hiring_category,
    additionalInformation: e.additional_information || null,
    createdAt: e.created_at,
    requirements,
  };
}

export async function updateEmployerEnquiryStatus(
  env: WorkerEnv,
  id: string,
  status: string
): Promise<boolean> {
  const sheetId = getHiringSheetId(env);
  const rows = await readTabRecords(
    env,
    sheetId,
    SHEETS_SCHEMA.HIRING_ENQUIRIES.tab,
    SHEETS_SCHEMA.HIRING_ENQUIRIES.headers
  );
  const found = rows.find((entry) => entry.record.id === id);
  if (!found) return false;

  await updateTabRow(
    env,
    sheetId,
    SHEETS_SCHEMA.HIRING_ENQUIRIES.tab,
    SHEETS_SCHEMA.HIRING_ENQUIRIES.headers,
    found.rowNumber,
    {
      ...found.record,
      status,
      updated_at: new Date().toISOString(),
    }
  );
  return true;
}

// --- Contact & TA360 Enquiries ---

export async function createContactMessage(
  env: WorkerEnv,
  input: {
    id: string;
    referenceId: string;
    fullName: string;
    businessEmail: string;
    phoneNumber: string;
    companyName: string | null;
    companySize: string | null;
    recruiterCount: number | null;
    enquiryType: string;
    subject: string;
    message: string;
  }
): Promise<{ createdAt: string }> {
  const now = new Date().toISOString();
  await appendTabRecords(
    env,
    getContactSheetId(env),
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.tab,
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.headers,
    [
      {
        id: input.id,
        reference_id: input.referenceId,
        full_name: input.fullName,
        business_email: input.businessEmail,
        phone_number: input.phoneNumber,
        company_name: input.companyName ?? '',
        company_size: input.companySize ?? '',
        recruiter_count: input.recruiterCount !== null ? String(input.recruiterCount) : '',
        enquiry_type: input.enquiryType,
        subject: input.subject,
        message: input.message,
        status: 'new',
        created_at: now,
        updated_at: now,
      },
    ]
  );
  return { createdAt: now };
}

export async function listContactMessages(env: WorkerEnv) {
  const rows = await readTabRecords(
    env,
    getContactSheetId(env),
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.tab,
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.headers
  );

  return rows
    .map((entry) => entry.record)
    .sort((a, b) => sortDescByIso(a.created_at, b.created_at))
    .slice(0, 200)
    .map((m) => ({
      id: m.id,
      referenceId: m.reference_id,
      fullName: m.full_name,
      businessEmail: m.business_email,
      phoneNumber: m.phone_number,
      companyName: m.company_name || null,
      companySize: m.company_size || null,
      recruiterCount: m.recruiter_count !== '' ? Number(m.recruiter_count) : null,
      enquiryType: m.enquiry_type,
      subject: m.subject,
      message: m.message,
      status: m.status || 'new',
      createdAt: m.created_at,
    }));
}

export async function getContactMessageById(env: WorkerEnv, id: string) {
  const rows = await readTabRecords(
    env,
    getContactSheetId(env),
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.tab,
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.headers
  );
  return rows.find((entry) => entry.record.id === id) ?? null;
}

export async function getContactMessageByReferenceId(env: WorkerEnv, referenceId: string) {
  const rows = await readTabRecords(
    env,
    getContactSheetId(env),
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.tab,
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.headers
  );
  const found = rows.find((entry) => entry.record.reference_id === referenceId);
  if (!found) return null;
  const m = found.record;
  return {
    id: m.id,
    referenceId: m.reference_id,
    fullName: m.full_name,
    businessEmail: m.business_email,
    phoneNumber: m.phone_number,
    companyName: m.company_name || null,
    companySize: m.company_size || null,
    recruiterCount: m.recruiter_count !== '' ? Number(m.recruiter_count) : null,
    enquiryType: m.enquiry_type,
    subject: m.subject,
    message: m.message,
    createdAt: m.created_at,
  };
}

export async function updateContactMessageStatus(
  env: WorkerEnv,
  id: string,
  status: string
): Promise<{ ok: boolean; enquiryType?: string }> {
  const found = await getContactMessageById(env, id);
  if (!found) return { ok: false };

  await updateTabRow(
    env,
    getContactSheetId(env),
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.tab,
    SHEETS_SCHEMA.CONTACT_ENQUIRIES.headers,
    found.rowNumber,
    {
      ...found.record,
      status,
      updated_at: new Date().toISOString(),
    }
  );
  return { ok: true, enquiryType: found.record.enquiry_type };
}

// --- Candidate Applications ---

export async function createCandidateSubmission(
  env: WorkerEnv,
  input: {
    id: string;
    referenceId: string;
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
    resumeDriveFileId: string;
    resumeOriginalName: string;
    resumeMimeType: string;
    resumeSizeBytes: number;
  }
): Promise<{ createdAt: string }> {
  const now = new Date().toISOString();
  await appendTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.tab,
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.headers,
    [
      {
        id: input.id,
        reference_id: input.referenceId,
        job_vacancy_id: input.jobVacancyId ?? '',
        full_name: input.fullName,
        email: input.email,
        mobile_number: input.mobileNumber,
        current_location: input.currentLocation,
        preferred_job_location: input.preferredJobLocation,
        current_industry: input.currentIndustry,
        preferred_industry: input.preferredIndustry,
        functional_area: input.functionalArea,
        current_designation: input.currentDesignation,
        total_experience: input.totalExperience,
        current_ctc: input.currentCtc ?? '',
        expected_ctc: input.expectedCtc ?? '',
        notice_period: input.noticePeriod,
        resume_drive_file_id: input.resumeDriveFileId,
        resume_original_name: input.resumeOriginalName,
        resume_mime_type: input.resumeMimeType,
        resume_size_bytes: String(input.resumeSizeBytes),
        status: 'new',
        created_at: now,
        updated_at: now,
      },
    ]
  );
  return { createdAt: now };
}

export async function listCandidateSubmissions(env: WorkerEnv) {
  const rows = await readTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.tab,
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.headers
  );

  return rows
    .map((entry) => entry.record)
    .sort((a, b) => sortDescByIso(a.created_at, b.created_at))
    .slice(0, 200);
}

export async function getCandidateSubmissionById(env: WorkerEnv, id: string) {
  const rows = await readTabRecords(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.tab,
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.headers
  );
  return rows.find((entry) => entry.record.id === id) ?? null;
}

export async function getCandidateSubmissionByReferenceId(
  env: WorkerEnv,
  referenceId: string
): Promise<{ record: Record<string, string>; vacancyTitle: string | null } | null> {
  const sheetId = getCandidatesSheetId(env);
  const [candRows, jobRows] = await Promise.all([
    readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.tab,
      SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.headers
    ),
    readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.JOB_VACANCIES.tab,
      SHEETS_SCHEMA.JOB_VACANCIES.headers
    ),
  ]);

  const found = candRows.find((entry) => entry.record.reference_id === referenceId);
  if (!found) return null;
  const vacancy = found.record.job_vacancy_id
    ? jobRows.find((j) => j.record.id === found.record.job_vacancy_id)?.record
    : undefined;

  return {
    record: found.record,
    vacancyTitle: vacancy?.title || null,
  };
}

export async function updateCandidateStatus(
  env: WorkerEnv,
  id: string,
  status: string
): Promise<boolean> {
  const found = await getCandidateSubmissionById(env, id);
  if (!found) return false;

  await updateTabRow(
    env,
    getCandidatesSheetId(env),
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.tab,
    SHEETS_SCHEMA.CANDIDATE_APPLICATIONS.headers,
    found.rowNumber,
    {
      ...found.record,
      status,
      updated_at: new Date().toISOString(),
    }
  );
  return true;
}

// --- Staff Users & Session Revocations (System_Logs) ---

export interface StoredStaffUser {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  passwordHash: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function mapStaffUser(r: Record<string, string>): StoredStaffUser {
  return {
    id: r.id,
    email: r.email,
    fullName: r.full_name,
    role: r.role as AdminRole,
    passwordHash: r.password_hash,
    isActive: r.is_active === '1' || r.is_active === 'true',
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function hasAnySuperAdmin(env: WorkerEnv): Promise<boolean> {
  const rows = await readTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.STAFF_USERS.tab,
    SHEETS_SCHEMA.STAFF_USERS.headers
  );
  return rows.some((entry) => entry.record.role === 'super_admin');
}

export async function findAdminUserByEmail(
  env: WorkerEnv,
  email: string
): Promise<StoredStaffUser | null> {
  const normalized = email.trim().toLowerCase();
  const rows = await readTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.STAFF_USERS.tab,
    SHEETS_SCHEMA.STAFF_USERS.headers
  );
  const found = rows.find((entry) => entry.record.email.toLowerCase() === normalized);
  return found ? mapStaffUser(found.record) : null;
}

export async function findAdminUserById(
  env: WorkerEnv,
  id: string
): Promise<{ rowNumber: number; record: Record<string, string>; user: StoredStaffUser } | null> {
  const rows = await readTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.STAFF_USERS.tab,
    SHEETS_SCHEMA.STAFF_USERS.headers
  );
  const found = rows.find((entry) => entry.record.id === id);
  return found
    ? { rowNumber: found.rowNumber, record: found.record, user: mapStaffUser(found.record) }
    : null;
}

export async function listAdminUsers(env: WorkerEnv): Promise<StoredStaffUser[]> {
  const rows = await readTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.STAFF_USERS.tab,
    SHEETS_SCHEMA.STAFF_USERS.headers
  );
  return rows
    .map((entry) => mapStaffUser(entry.record))
    .sort((a, b) => sortAscByIso(a.createdAt, b.createdAt));
}

export async function createAdminUser(
  env: WorkerEnv,
  input: {
    id: string;
    email: string;
    fullName: string;
    role: AdminRole;
    passwordHash: string;
  }
): Promise<void> {
  const now = new Date().toISOString();
  await appendTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.STAFF_USERS.tab,
    SHEETS_SCHEMA.STAFF_USERS.headers,
    [
      {
        id: input.id,
        email: input.email.trim().toLowerCase(),
        full_name: input.fullName,
        role: input.role,
        password_hash: input.passwordHash,
        is_active: '1',
        created_at: now,
        updated_at: now,
      },
    ]
  );
}

export async function updateAdminUser(
  env: WorkerEnv,
  id: string,
  patch: { role: AdminRole; isActive: boolean }
): Promise<boolean> {
  const found = await findAdminUserById(env, id);
  if (!found) return false;

  await updateTabRow(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.STAFF_USERS.tab,
    SHEETS_SCHEMA.STAFF_USERS.headers,
    found.rowNumber,
    {
      ...found.record,
      role: patch.role,
      is_active: patch.isActive ? '1' : '0',
      updated_at: new Date().toISOString(),
    }
  );
  return true;
}

export async function isSessionRevoked(env: WorkerEnv, sessionId: string): Promise<boolean> {
  const rows = await readTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.SESSION_REVOCATIONS.tab,
    SHEETS_SCHEMA.SESSION_REVOCATIONS.headers
  );
  return rows.some((entry) => entry.record.session_id === sessionId);
}

export async function revokeAdminSession(
  env: WorkerEnv,
  sessionId: string,
  userId: string,
  expiresAt: string
): Promise<void> {
  await appendTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.SESSION_REVOCATIONS.tab,
    SHEETS_SCHEMA.SESSION_REVOCATIONS.headers,
    [
      {
        session_id: sessionId,
        user_id: userId,
        revoked_at: new Date().toISOString(),
        expires_at: expiresAt,
      },
    ]
  );
}

export async function pruneExpiredSessionRevocations(env: WorkerEnv): Promise<void> {
  const sheetId = getSystemLogsSheetId(env);
  const rows = await readTabRecords(
    env,
    sheetId,
    SHEETS_SCHEMA.SESSION_REVOCATIONS.tab,
    SHEETS_SCHEMA.SESSION_REVOCATIONS.headers
  );
  const nowMs = Date.now();
  const expiredRowNumbers = rows
    .filter((entry) => {
      const expMs = Date.parse(entry.record.expires_at);
      return Number.isFinite(expMs) && expMs <= nowMs;
    })
    .map((entry) => entry.rowNumber)
    .sort((a, b) => b - a); // delete bottom-up to keep row numbers stable

  for (const rowNum of expiredRowNumbers) {
    await deleteTabRow(
      env,
      sheetId,
      SHEETS_SCHEMA.SESSION_REVOCATIONS.tab,
      rowNum
    );
  }
}

// --- Audit Logs (System_Logs) ---

export async function appendAuditLog(
  env: WorkerEnv,
  entry: {
    actorUserId?: string | null;
    actorEmail?: string | null;
    action: string;
    resourceType: string;
    resourceId?: string | null;
    metadataJson?: string | null;
  }
): Promise<void> {
  await appendTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.AUDIT_LOGS.tab,
    SHEETS_SCHEMA.AUDIT_LOGS.headers,
    [
      {
        id: crypto.randomUUID(),
        actor_user_id: entry.actorUserId ?? '',
        actor_email: entry.actorEmail ?? '',
        action: entry.action,
        resource_type: entry.resourceType,
        resource_id: entry.resourceId ?? '',
        metadata_json: entry.metadataJson ?? '',
        created_at: new Date().toISOString(),
      },
    ]
  );
}

export async function listAuditLogs(env: WorkerEnv, limit = 150) {
  const rows = await readTabRecords(
    env,
    getSystemLogsSheetId(env),
    SHEETS_SCHEMA.AUDIT_LOGS.tab,
    SHEETS_SCHEMA.AUDIT_LOGS.headers
  );
  return rows
    .map((entry) => entry.record)
    .sort((a, b) => sortDescByIso(a.created_at, b.created_at))
    .slice(0, limit);
}

// --- Email Notification Logs (CBL_Email_Notification_Logs) ---

export async function reserveNotificationLogSlot(
  env: WorkerEnv,
  params: {
    id: string;
    dedupeKey: string;
    eventType: string;
    audience: string;
    templateKey: string;
    referenceId: string;
    secondaryReferenceId?: string | null;
    recipientHash: string;
    recipientMasked: string;
    subjectRedacted: string;
    providerName: string;
    initialStatus: 'disabled' | 'pending';
  }
): Promise<boolean> {
  if (inFlightNotificationDedupeKeys.has(params.dedupeKey)) {
    return false;
  }

  inFlightNotificationDedupeKeys.add(params.dedupeKey);
  try {
    const sheetId = getEmailLogsSheetId(env);
    const existing = await readTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
      SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers
    );
    if (existing.some((entry) => entry.record.dedupe_key === params.dedupeKey)) {
      return false;
    }

    const now = new Date().toISOString();
    await appendTabRecords(
      env,
      sheetId,
      SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
      SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers,
      [
        {
          id: params.id,
          dedupe_key: params.dedupeKey,
          event_type: params.eventType,
          audience: params.audience,
          template_key: params.templateKey,
          reference_id: params.referenceId,
          secondary_reference_id: params.secondaryReferenceId ?? '',
          recipient_hash: params.recipientHash,
          recipient_masked: params.recipientMasked,
          subject_redacted: params.subjectRedacted,
          provider_name: params.providerName,
          provider_message_id: '',
          status: params.initialStatus,
          attempt_count: '0',
          last_error_code: '',
          last_error_summary: '',
          next_retry_at: '',
          sent_at: '',
          created_at: now,
          updated_at: now,
        },
      ]
    );
    return true;
  } finally {
    inFlightNotificationDedupeKeys.delete(params.dedupeKey);
  }
}

export async function updateNotificationLog(
  env: WorkerEnv,
  id: string,
  patch: {
    status: string;
    providerName: string;
    attemptCount?: number;
    providerMessageId?: string | null;
    lastErrorCode?: string | null;
    lastErrorSummary?: string | null;
    nextRetryAt?: string | null;
    sentAt?: string | null;
  }
): Promise<boolean> {
  const sheetId = getEmailLogsSheetId(env);
  const rows = await readTabRecords(
    env,
    sheetId,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers
  );
  const found = rows.find((entry) => entry.record.id === id);
  if (!found) return false;

  await updateTabRow(
    env,
    sheetId,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers,
    found.rowNumber,
    {
      ...found.record,
      status: patch.status,
      provider_name: patch.providerName,
      attempt_count:
        patch.attemptCount !== undefined
          ? String(patch.attemptCount)
          : found.record.attempt_count,
      provider_message_id:
        patch.providerMessageId !== undefined
          ? (patch.providerMessageId ?? '')
          : found.record.provider_message_id,
      last_error_code:
        patch.lastErrorCode !== undefined
          ? (patch.lastErrorCode ?? '')
          : found.record.last_error_code,
      last_error_summary:
        patch.lastErrorSummary !== undefined
          ? (patch.lastErrorSummary ?? '')
          : found.record.last_error_summary,
      next_retry_at:
        patch.nextRetryAt !== undefined
          ? (patch.nextRetryAt ?? '')
          : found.record.next_retry_at,
      sent_at:
        patch.sentAt !== undefined ? (patch.sentAt ?? '') : found.record.sent_at,
      updated_at: new Date().toISOString(),
    }
  );
  return true;
}

export async function getNotificationLogById(env: WorkerEnv, id: string) {
  const rows = await readTabRecords(
    env,
    getEmailLogsSheetId(env),
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers
  );
  return rows.find((entry) => entry.record.id === id)?.record ?? null;
}

export async function listNotificationLogs(env: WorkerEnv, limit = 200) {
  const rows = await readTabRecords(
    env,
    getEmailLogsSheetId(env),
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers
  );
  return rows
    .map((entry) => entry.record)
    .sort((a, b) => sortDescByIso(a.created_at, b.created_at))
    .slice(0, limit);
}

export async function listDueFailedNotifications(
  env: WorkerEnv,
  maxRetries: number,
  limit = 25
) {
  const rows = await readTabRecords(
    env,
    getEmailLogsSheetId(env),
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.tab,
    SHEETS_SCHEMA.EMAIL_NOTIFICATION_LOGS.headers
  );
  const nowMs = Date.now();
  return rows
    .map((entry) => entry.record)
    .filter((r) => {
      if (r.status !== 'failed') return false;
      const attempts = Number(r.attempt_count || '0');
      if (attempts >= maxRetries) return false;
      if (!r.next_retry_at) return true;
      const nextMs = Date.parse(r.next_retry_at);
      return Number.isNaN(nextMs) || nextMs <= nowMs;
    })
    .sort((a, b) =>
      sortAscByIso(a.next_retry_at || a.created_at, b.next_retry_at || b.created_at)
    )
    .slice(0, limit);
}
