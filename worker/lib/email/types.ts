export type EmailEventType =
  | 'employer_enquiry'
  | 'candidate_registration'
  | 'ta360_enquiry'
  | 'job_application'
  | 'general_enquiry';

export type EmailAudience = 'sender' | 'internal';

export type EmailTemplateKey =
  | 'employer_enquiry_ack'
  | 'employer_enquiry_internal'
  | 'candidate_registration_ack'
  | 'candidate_registration_internal'
  | 'ta360_enquiry_ack'
  | 'ta360_enquiry_internal'
  | 'job_application_ack'
  | 'job_application_internal'
  | 'general_enquiry_ack'
  | 'general_enquiry_internal';

export type EmailNotificationStatus =
  | 'disabled'
  | 'pending'
  | 'sent'
  | 'failed'
  | 'skipped_duplicate';

export type EmailProviderName = 'disabled' | 'resend' | 'postmark' | 'brevo' | 'custom_http';

export interface EmailBrandingConfig {
  companyName: string;
  tagline: string;
  websiteUrl: string;
  contactEmailPlaceholder: string;
  contactPhonePlaceholder: string;
  contactAddressPlaceholder: string;
  privacyEmailPlaceholder: string;
}

export interface EmailRoutingConfig {
  recruitmentTeam: string | null;
  candidateAdminTeam: string | null;
  ta360ProductTeam: string | null;
  generalContactTeam: string | null;
}

export interface ServerEmailConfig {
  enabled: boolean;
  provider: EmailProviderName;
  fromAddress: string | null;
  fromName: string;
  replyToAddress: string | null;
  providerApiKey: string | null;
  providerEndpoint: string | null;
  allowResumeAttachments: boolean;
  maxRetries: number;
  routing: EmailRoutingConfig;
  branding: EmailBrandingConfig;
}

export interface RenderedEmailTemplate {
  templateKey: EmailTemplateKey;
  eventType: EmailEventType;
  audience: EmailAudience;
  subject: string;
  /** Redacted subject stored in logs so sensitive subjects/names are minimized. */
  subjectRedacted: string;
  htmlBody: string;
  textBody: string;
  /** Always empty by default — resumes are never attached to notification emails. */
  attachmentsAllowed: false;
}

export interface OutboundEmailMessage {
  to: string;
  fromAddress: string;
  fromName: string;
  replyTo?: string | null;
  subject: string;
  htmlBody: string;
  textBody: string;
  dedupeKey: string;
  templateKey: EmailTemplateKey;
  referenceId: string;
  /** Strictly empty by default to enforce private R2 resume handling. */
  attachments: readonly never[];
}

export interface EmailSendResult {
  ok: boolean;
  status: 'sent' | 'disabled' | 'failed';
  providerName: EmailProviderName;
  providerMessageId?: string | null;
  errorCode?: string | null;
  errorSummary?: string | null;
}

export interface NotificationDispatchItemResult {
  templateKey: EmailTemplateKey;
  audience: EmailAudience;
  status: EmailNotificationStatus;
  dedupeKey: string;
  reason?: string;
}

export interface NotificationDispatchSummary {
  eventType: EmailEventType;
  referenceId: string;
  emailEnabled: boolean;
  providerName: EmailProviderName;
  results: NotificationDispatchItemResult[];
}

/* --- Workflow Event Payloads --- */

export interface EmployerRequirementSummary {
  jobTitle: string;
  vacancies: number;
  experienceRequired: string;
  employmentType: string;
  jobLocation: string;
  hiringTimeline: string;
}

export interface EmployerEnquiryNotificationPayload {
  eventType: 'employer_enquiry';
  referenceId: string;
  contactPersonName: string;
  companyName: string;
  businessEmail: string;
  contactNumber: string;
  companyWebsite?: string | null;
  industry: string;
  hiringCategory: string;
  additionalInformation?: string | null;
  requirements: EmployerRequirementSummary[];
  submittedAtIso: string;
}

export interface CandidateRegistrationNotificationPayload {
  eventType: 'candidate_registration';
  referenceId: string;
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
  noticePeriod: string;
  resumeReceived: boolean;
  submittedAtIso: string;
}

export interface Ta360EnquiryNotificationPayload {
  eventType: 'ta360_enquiry';
  referenceId: string;
  contactPersonName: string;
  companyName: string;
  businessEmail: string;
  phoneNumber: string;
  companySize?: string | null;
  recruiterCount?: number | null;
  message?: string | null;
  submittedAtIso: string;
}

export interface JobApplicationNotificationPayload {
  eventType: 'job_application';
  applicationReferenceId: string;
  jobReferenceId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  currentLocation: string;
  totalExperience: string;
  noticePeriod: string;
  resumeReceived: boolean;
  submittedAtIso: string;
}

export interface GeneralEnquiryNotificationPayload {
  eventType: 'general_enquiry';
  referenceId: string;
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  companyName?: string | null;
  enquiryCategory: string;
  subject: string;
  message: string;
  submittedAtIso: string;
}

export type NotificationWorkflowPayload =
  | EmployerEnquiryNotificationPayload
  | CandidateRegistrationNotificationPayload
  | Ta360EnquiryNotificationPayload
  | JobApplicationNotificationPayload
  | GeneralEnquiryNotificationPayload;
