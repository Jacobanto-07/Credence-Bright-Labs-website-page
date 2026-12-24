-- Credence Bright Labs corporate website — Email Notification Log Schema
-- Apply locally:  wrangler d1 migrations apply credence-bright-labs-db --local
-- Apply remote:   wrangler d1 migrations apply credence-bright-labs-db --remote
--
-- Privacy design:
--   - Never stores resume files, attachment payloads, or full candidate profiles.
--   - Never stores raw SMTP passwords, API keys, or provider tokens.
--   - Stores recipient email only as a SHA-256 hash plus a masked display hint.

CREATE TABLE IF NOT EXISTS email_notifications (
  id TEXT PRIMARY KEY,
  -- Deterministic key (<event_type>:<audience>:<reference_id>) preventing duplicate sends
  dedupe_key TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'employer_enquiry',
      'candidate_registration',
      'ta360_enquiry',
      'job_application',
      'general_enquiry'
    )
  ),
  audience TEXT NOT NULL CHECK (audience IN ('sender', 'internal')),
  template_key TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  secondary_reference_id TEXT,
  recipient_hash TEXT NOT NULL,
  recipient_masked TEXT NOT NULL,
  subject_redacted TEXT NOT NULL,
  provider_name TEXT NOT NULL DEFAULT 'disabled',
  provider_message_id TEXT,
  status TEXT NOT NULL CHECK (
    status IN ('disabled', 'pending', 'sent', 'failed', 'skipped_duplicate')
  ),
  attempt_count INTEGER NOT NULL DEFAULT 0,
  last_error_code TEXT,
  last_error_summary TEXT,
  next_retry_at TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_email_notifications_status ON email_notifications(status);
CREATE INDEX IF NOT EXISTS idx_email_notifications_reference_id ON email_notifications(reference_id);
CREATE INDEX IF NOT EXISTS idx_email_notifications_event_type ON email_notifications(event_type);
CREATE INDEX IF NOT EXISTS idx_email_notifications_created_at ON email_notifications(created_at DESC);
