import type {
  ExecutionContext,
  ScheduledController,
} from '@cloudflare/workers-types';

export type AdminRole = 'super_admin' | 'recruiter' | 'viewer';

export type WorkerExecutionContext = Pick<ExecutionContext, 'waitUntil'>;
export type WorkerScheduledController = Pick<ScheduledController, 'cron' | 'scheduledTime'>;

export interface WorkerEnv {
  // Primary Storage Backend: Google Drive + Google Sheets (isolated from Credence TA360)
  STORAGE_BACKEND?: string;
  GDRIVE_ROOT_FOLDER_ID?: string;
  GDRIVE_RESUMES_FOLDER_ID?: string;
  GDRIVE_SYSTEM_LOGS_FOLDER_ID?: string;
  GSHEET_HIRING_ENQUIRIES_ID?: string;
  GSHEET_CONTACT_ENQUIRIES_ID?: string;
  GSHEET_CANDIDATE_APPLICATIONS_ID?: string;
  GSHEET_EMAIL_LOGS_ID?: string;
  GSHEET_SYSTEM_LOGS_ID?: string;

  // Google Service Account Secrets (configure via `wrangler secret put`, never hardcode)
  GOOGLE_SERVICE_ACCOUNT_EMAIL?: string;
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?: string;

  // Auth, Security & CORS
  SESSION_SIGNING_SECRET?: string;
  ALLOWED_ORIGINS?: string;
  MAX_RESUME_BYTES?: string;
  TURNSTILE_ENABLED?: string;
  TURNSTILE_SECRET_KEY?: string;
  ADMIN_BOOTSTRAP_SECRET?: string;
  SESSION_TTL_HOURS?: string;
  ENVIRONMENT?: string;

  // Optional server-side transactional email configuration (never expose via VITE_*)
  EMAIL_ENABLED?: string;
  EMAIL_PROVIDER?: string;
  EMAIL_FROM_ADDRESS?: string;
  EMAIL_FROM_NAME?: string;
  EMAIL_REPLY_TO?: string;
  EMAIL_PROVIDER_API_KEY?: string;
  EMAIL_PROVIDER_ENDPOINT?: string;
  EMAIL_MAX_RETRIES?: string;
  EMAIL_RECIPIENT_RECRUITMENT?: string;
  EMAIL_RECIPIENT_CANDIDATES?: string;
  EMAIL_RECIPIENT_TA360?: string;
  EMAIL_RECIPIENT_GENERAL?: string;
  EMAIL_WEBSITE_URL?: string;
  EMAIL_PUBLIC_CONTACT_EMAIL?: string;
  EMAIL_PUBLIC_CONTACT_PHONE?: string;
  EMAIL_PUBLIC_CONTACT_ADDRESS?: string;
  EMAIL_PUBLIC_PRIVACY_EMAIL?: string;
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  sessionId: string;
  expiresAt: string;
}
