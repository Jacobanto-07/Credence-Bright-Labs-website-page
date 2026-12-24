import { buildApiUrl, isApiConfigured } from '../config/runtime';

export type AdminRole = 'super_admin' | 'recruiter' | 'viewer';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface EmployerRequirementRecord {
  id: string;
  jobTitle: string;
  vacancies: number;
  experienceRequired: string;
  employmentType: string;
  jobLocation: string;
  hiringTimeline: string;
  jobDescription: string;
}

export type EmployerBackendStatus =
  | 'new'
  | 'contacted'
  | 'in_discussion'
  | 'requirement_received'
  | 'converted'
  | 'closed';

export interface EmployerEnquiryRecord {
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
  status: EmployerBackendStatus;
  createdAt: string;
  requirements: EmployerRequirementRecord[];
}

export interface CandidateSubmissionRecord {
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
  resumeOriginalName: string;
  resumeMimeType: string;
  resumeSizeBytes: number;
  status: 'new' | 'reviewing' | 'shortlisted' | 'archived';
  createdAt: string;
}

export type ContactBackendStatus =
  | 'new'
  | 'reviewing'
  | 'responded'
  | 'archived'
  | 'demo_scheduled'
  | 'in_discussion'
  | 'proposal_shared'
  | 'closed';

export interface ContactMessageRecord {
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
  status: ContactBackendStatus;
  createdAt: string;
}

export interface EmailNotificationRecord {
  id: string;
  eventType: string;
  audience: 'sender' | 'internal';
  templateKey: string;
  referenceId: string;
  secondaryReferenceId: string | null;
  recipientMasked: string;
  subjectRedacted: string;
  providerName: string;
  providerMessageId: string | null;
  status: 'disabled' | 'pending' | 'sent' | 'failed' | 'skipped_duplicate';
  attemptCount: number;
  lastErrorCode: string | null;
  lastErrorSummary: string | null;
  nextRetryAt: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface AdminNotificationsResponse {
  emailEnabled: boolean;
  providerName: string;
  notifications: EmailNotificationRecord[];
}

export interface AdminJobVacancyRecord {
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
  status: 'draft' | 'published' | 'closed';
  datePosted?: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  if (!isApiConfigured()) {
    throw new Error('Cloudflare Worker API is not configured yet.');
  }
  const { token, headers, ...rest } = options;
  const response = await fetch(buildApiUrl(path), {
    ...rest,
    headers: {
      ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

/**
 * Staff API client. Session tokens are passed explicitly from React memory
 * and are never persisted in localStorage or sessionStorage.
 */
export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; expiresAt: string; user: AdminUser }> {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutAdmin(token: string): Promise<void> {
  await apiFetch('/api/auth/logout', { method: 'POST', token }).catch(() => {});
}

export async function fetchEmployers(token: string): Promise<EmployerEnquiryRecord[]> {
  const res = await apiFetch<{ enquiries: EmployerEnquiryRecord[] }>('/api/admin/employers', {
    token,
  });
  return res.enquiries;
}

export async function updateEmployerStatus(
  token: string,
  id: string,
  status: EmployerEnquiryRecord['status']
): Promise<void> {
  await apiFetch(`/api/admin/employers/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ status }),
  });
}

export async function fetchCandidates(token: string): Promise<CandidateSubmissionRecord[]> {
  const res = await apiFetch<{ candidates: CandidateSubmissionRecord[] }>('/api/admin/candidates', {
    token,
  });
  return res.candidates;
}

export async function updateCandidateStatus(
  token: string,
  id: string,
  status: CandidateSubmissionRecord['status']
): Promise<void> {
  await apiFetch(`/api/admin/candidates/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ status }),
  });
}

export async function downloadCandidateResume(
  token: string,
  candidateId: string,
  fallbackFilename: string
): Promise<void> {
  if (!isApiConfigured()) {
    throw new Error('Cloudflare Worker API is not configured yet.');
  }
  const response = await fetch(
    buildApiUrl(`/api/admin/candidates/${encodeURIComponent(candidateId)}/resume`),
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) {
    throw new Error('Unable to download resume file.');
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fallbackFilename || 'resume.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function fetchContacts(token: string): Promise<ContactMessageRecord[]> {
  const res = await apiFetch<{ messages: ContactMessageRecord[] }>('/api/admin/contacts', {
    token,
  });
  return res.messages;
}

export async function updateContactStatus(
  token: string,
  id: string,
  status: ContactMessageRecord['status']
): Promise<void> {
  await apiFetch(`/api/admin/contacts/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ status }),
  });
}

export async function fetchAdminJobs(token: string): Promise<AdminJobVacancyRecord[]> {
  const res = await apiFetch<{ vacancies: AdminJobVacancyRecord[] }>('/api/admin/jobs', {
    token,
  });
  return res.vacancies;
}

export async function createAdminJob(
  token: string,
  payload: Omit<AdminJobVacancyRecord, 'id' | 'updatedAt'>
): Promise<{ id: string }> {
  return apiFetch('/api/admin/jobs', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
}

export async function updateAdminJob(
  token: string,
  id: string,
  payload: Partial<Omit<AdminJobVacancyRecord, 'id' | 'updatedAt'>>
): Promise<void> {
  await apiFetch(`/api/admin/jobs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminJob(token: string, id: string): Promise<void> {
  await apiFetch(`/api/admin/jobs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function fetchAdminUsers(token: string): Promise<AdminUser[]> {
  const res = await apiFetch<{ users: AdminUser[] }>('/api/admin/users', { token });
  return res.users;
}

export async function createAdminUser(
  token: string,
  payload: { email: string; fullName: string; role: AdminRole; password: string }
): Promise<{ id: string }> {
  return apiFetch('/api/admin/users', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUser(
  token: string,
  id: string,
  payload: { role?: AdminRole; isActive?: boolean }
): Promise<void> {
  await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
}

export async function fetchAuditLogs(token: string): Promise<AuditLogRecord[]> {
  const res = await apiFetch<{ logs: AuditLogRecord[] }>('/api/admin/audit-logs', { token });
  return res.logs;
}

export async function fetchAdminNotifications(
  token: string
): Promise<AdminNotificationsResponse> {
  return apiFetch<AdminNotificationsResponse>('/api/admin/notifications', { token });
}

export async function retryAdminNotification(
  token: string,
  id: string
): Promise<{ id: string; ok: boolean; status: string; reason?: string }> {
  return apiFetch(`/api/admin/notifications/${encodeURIComponent(id)}/retry`, {
    method: 'POST',
    token,
  });
}
