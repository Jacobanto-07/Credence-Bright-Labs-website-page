-- Credence Bright Labs corporate website — Phase 2 schema alignment
-- Apply locally:  wrangler d1 migrations apply credence-bright-labs-db --local
-- Apply remote:   wrangler d1 migrations apply credence-bright-labs-db --remote

PRAGMA defer_foreign_keys = ON;

-- 1. Align employer_enquiries statuses 1:1 with Admin Portal workflow
--    ('new', 'contacted', 'in_discussion', 'requirement_received', 'converted', 'closed')
CREATE TABLE employer_enquiries_v2 (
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
  status TEXT NOT NULL DEFAULT 'new' CHECK (
    status IN (
      'new',
      'contacted',
      'in_discussion',
      'requirement_received',
      'converted',
      'closed'
    )
  ),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE employer_requirements_v2 (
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
  FOREIGN KEY (enquiry_id) REFERENCES employer_enquiries_v2(id) ON DELETE CASCADE
);

INSERT INTO employer_enquiries_v2 (
  id, reference_id, contact_person_name, company_name, business_email,
  contact_number, company_website, industry, hiring_category,
  additional_information, status, created_at, updated_at
)
SELECT
  id,
  reference_id,
  contact_person_name,
  company_name,
  business_email,
  contact_number,
  company_website,
  industry,
  hiring_category,
  additional_information,
  CASE status
    WHEN 'reviewing' THEN 'in_discussion'
    WHEN 'archived' THEN 'closed'
    ELSE status
  END,
  created_at,
  updated_at
FROM employer_enquiries;

INSERT INTO employer_requirements_v2 (
  id, enquiry_id, job_title, vacancies, experience_required,
  employment_type, job_location, hiring_timeline, job_description, created_at
)
SELECT
  id, enquiry_id, job_title, vacancies, experience_required,
  employment_type, job_location, hiring_timeline, job_description, created_at
FROM employer_requirements;

DROP TABLE employer_requirements;
DROP TABLE employer_enquiries;

ALTER TABLE employer_enquiries_v2 RENAME TO employer_enquiries;
ALTER TABLE employer_requirements_v2 RENAME TO employer_requirements;

CREATE INDEX IF NOT EXISTS idx_employer_enquiries_status ON employer_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_employer_enquiries_created_at ON employer_enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_employer_requirements_enquiry_id ON employer_requirements(enquiry_id);

-- 2. Add TA360 organization metadata and align TA360 / General contact statuses
CREATE TABLE contact_messages_v2 (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  business_email TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  company_name TEXT,
  company_size TEXT,
  recruiter_count INTEGER CHECK (recruiter_count IS NULL OR (recruiter_count >= 0 AND recruiter_count <= 100000)),
  enquiry_type TEXT NOT NULL CHECK (enquiry_type IN ('Employer', 'Job Seeker', 'TA360', 'General')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (
    status IN (
      'new',
      'reviewing',
      'responded',
      'archived',
      'demo_scheduled',
      'in_discussion',
      'proposal_shared',
      'closed'
    )
  ),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT INTO contact_messages_v2 (
  id, reference_id, full_name, business_email, phone_number,
  company_name, company_size, recruiter_count, enquiry_type,
  subject, message, status, created_at, updated_at
)
SELECT
  id, reference_id, full_name, business_email, phone_number,
  company_name, NULL, NULL, enquiry_type,
  subject, message, status, created_at, updated_at
FROM contact_messages;

DROP TABLE contact_messages;
ALTER TABLE contact_messages_v2 RENAME TO contact_messages;

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at DESC);

-- 3. D1-backed sliding/fixed window rate limiting for login & public submissions
CREATE TABLE IF NOT EXISTS rate_limits (
  rate_key TEXT PRIMARY KEY,
  window_start_ms INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start_ms);
