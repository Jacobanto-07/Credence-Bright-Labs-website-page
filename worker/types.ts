export type AdminRole = 'super_admin' | 'recruiter' | 'viewer';

export interface D1ResultMeta {
  changes?: number;
  last_row_id?: number;
}

export interface D1QueryResult<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: D1ResultMeta;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(column?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1QueryResult<T>>;
  run(): Promise<D1QueryResult>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1QueryResult[]>;
}

export interface R2ObjectBody {
  key: string;
  size: number;
  httpMetadata?: {
    contentType?: string;
    contentDisposition?: string;
  };
  body: ReadableStream<Uint8Array>;
}

export interface R2PutOptions {
  httpMetadata?: {
    contentType?: string;
    contentDisposition?: string;
  };
  customMetadata?: Record<string, string>;
}

export interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array | ReadableStream<Uint8Array>,
    options?: R2PutOptions
  ): Promise<unknown>;
  get(key: string): Promise<R2ObjectBody | null>;
  delete(key: string): Promise<void>;
}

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
