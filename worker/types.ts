import type {
  D1Database,
  ExecutionContext,
  R2Bucket,
  ScheduledController,
} from '@cloudflare/workers-types';

export type AdminRole = 'super_admin' | 'recruiter' | 'viewer';

export type WorkerExecutionContext = Pick<ExecutionContext, 'waitUntil'>;
export type WorkerScheduledController = Pick<ScheduledController, 'cron' | 'scheduledTime'>;

export interface WorkerEnv {
  DB: D1Database;
  RESUMES_BUCKET: R2Bucket;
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
}
