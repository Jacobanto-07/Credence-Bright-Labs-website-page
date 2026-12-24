-- Credence Bright Labs corporate website — Cloudflare D1 initial schema
-- Apply locally:  wrangler d1 migrations apply credence-bright-labs-db --local
-- Apply remote:   wrangler d1 migrations apply credence-bright-labs-db --remote
-- Separate from the standalone Credence TA360 SaaS database.

PRAGMA foreign_keys = ON;

-- 1. Employer Hiring Enquiries
CREATE TABLE IF NOT EXISTS employer_enquiries (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  contact_person_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  business_email TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  company_website TEXT,
  industry TEXT NOT NULL,
  hiring_category TEXT NOT NULL CHECK (hiring_category IN ('IT', 'Non-IT', 'Both')),
  additional_information TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'contacted', 'archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_employer_enquiries_status ON employer_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_employer_enquiries_created_at ON employer_enquiries(created_at DESC);

-- 2. Employer Multi-Role Requirements (1-to-many)
CREATE TABLE IF NOT EXISTS employer_requirements (
  id TEXT PRIMARY KEY,
  enquiry_id TEXT NOT NULL,
  job_title TEXT NOT NULL,
  vacancies INTEGER NOT NULL CHECK (vacancies >= 1),
  experience_required TEXT NOT NULL,
  employment_type TEXT NOT NULL,
  job_location TEXT NOT NULL,
  hiring_timeline TEXT NOT NULL,
  job_description TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (enquiry_id) REFERENCES employer_enquiries(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_employer_requirements_enquiry_id ON employer_requirements(enquiry_id);

-- 3. Active Job Vacancies
CREATE TABLE IF NOT EXISTS job_vacancies (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  company_name TEXT,
  disclose_company_name INTEGER NOT NULL DEFAULT 0 CHECK (disclose_company_name IN (0, 1)),
  industry TEXT NOT NULL,
  functional_area TEXT NOT NULL,
  location TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  experience_required TEXT NOT NULL,
  employment_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed')),
  date_posted TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_job_vacancies_status ON job_vacancies(status);
CREATE INDEX IF NOT EXISTS idx_job_vacancies_industry ON job_vacancies(industry);
CREATE INDEX IF NOT EXISTS idx_job_vacancies_date_posted ON job_vacancies(date_posted DESC);

-- 4. Candidate Profile & Resume Submissions (separate from employer & contact records)
CREATE TABLE IF NOT EXISTS candidate_submissions (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  job_vacancy_id TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  current_location TEXT NOT NULL,
  preferred_job_location TEXT NOT NULL,
  current_industry TEXT NOT NULL,
  preferred_industry TEXT NOT NULL,
  functional_area TEXT NOT NULL,
  current_designation TEXT NOT NULL,
  total_experience TEXT NOT NULL,
  current_ctc TEXT,
  expected_ctc TEXT,
  notice_period TEXT NOT NULL,
  -- Private R2 object reference (never a public URL)
  resume_object_key TEXT NOT NULL UNIQUE,
  resume_original_name TEXT NOT NULL,
  resume_mime_type TEXT NOT NULL,
  resume_size_bytes INTEGER NOT NULL CHECK (resume_size_bytes > 0 AND resume_size_bytes <= 2097152),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'shortlisted', 'archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (job_vacancy_id) REFERENCES job_vacancies(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_candidate_submissions_status ON candidate_submissions(status);
CREATE INDEX IF NOT EXISTS idx_candidate_submissions_vacancy ON candidate_submissions(job_vacancy_id);
CREATE INDEX IF NOT EXISTS idx_candidate_submissions_created_at ON candidate_submissions(created_at DESC);

-- 5. General / Employer / TA360 Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  business_email TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  company_name TEXT,
  enquiry_type TEXT NOT NULL CHECK (enquiry_type IN ('Employer', 'Job Seeker', 'TA360', 'General')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'responded', 'archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at DESC);

-- 6. Staff Users & RBAC
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'recruiter', 'viewer')),
  -- Format: pbkdf2_sha256$<iterations>$<salt_b64>$<hash_b64>
  password_hash TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 7. Revocable Server-Side Sessions (only SHA-256 token hash persisted)
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token_hash ON admin_sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_user_id ON admin_sessions(user_id);

-- 8. Append-Only Security & Admin Audit Log
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT,
  actor_email TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
