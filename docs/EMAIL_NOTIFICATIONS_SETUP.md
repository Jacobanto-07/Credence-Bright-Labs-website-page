# Credence Bright Labs — Email Notification System Setup

> **Current Status:** Architecture and branded templates are prepared. **Email delivery is disabled by default** — no emails are sent, no delivery success is simulated, and no email API credentials are required to build or run the corporate website.
>
> **Scope Boundary:** Applies only to the **Credence Bright Labs** corporate website (`credencebrightlabs.in`). The separate **Credence TA360** SaaS application (`ta360.credencebrightlabs.in`) is unaffected.

---

## 1. Branded Email Templates Created

All templates live in `/worker/lib/email/templates.ts` and share the responsive HTML + plain-text layout in `/worker/lib/email/layout.ts` featuring **Credence Bright Labs** and the tagline **"Connecting Talent. Empowering Businesses."**

| Workflow | Audience | Template Key | Resume Attached? |
| --- | --- | --- | --- |
| Employer Hiring Enquiry | Employer | `employer_enquiry_ack` | No |
| Employer Hiring Enquiry | Recruitment Team | `employer_enquiry_internal` | No |
| Job Seeker Registration | Candidate | `candidate_registration_ack` | Never |
| Job Seeker Registration | Recruitment Admin Team | `candidate_registration_internal` | Never |
| TA360 Product Enquiry | Enquiring Company | `ta360_enquiry_ack` | No |
| TA360 Product Enquiry | TA360 Product Team | `ta360_enquiry_internal` | No |
| Job Application | Applicant | `job_application_ack` | Never |
| Job Application | Recruitment Team | `job_application_internal` | Never |
| General Enquiry | Sender | `general_enquiry_ack` | No |
| General Enquiry | Designated Company Contact | `general_enquiry_internal` | No |

---

## 2. Database Migration

Apply the privacy-minimized notification log table alongside the initial D1 schema:

```bash
wrangler d1 migrations apply credence-bright-labs-db --local
wrangler d1 migrations apply credence-bright-labs-db --remote
```

File: `/migrations/0002_email_notifications.sql`

### Deduplication & Privacy Controls
- **Duplicate prevention:** Deterministic unique `dedupe_key` (`<event_type>:<audience>:<reference_id>`) reserved atomically via `INSERT OR IGNORE`.
- **No attachments by default:** Candidate resumes remain private in Cloudflare R2 and are never attached to notification emails.
- **Data minimization:** Logs store a SHA-256 hash plus masked email hint (`j***@company.com`), redacted subject lines, status (`disabled`, `pending`, `sent`, `failed`, `skipped_duplicate`), provider message ID, retry schedule, and sanitized error summary — never passwords, raw resume bytes, CTC, or phone numbers.
- **Admin visibility:** `GET /api/admin/notifications` (restricted to `super_admin`) returns delivery status rows without exposing unmasked recipient addresses or sensitive payloads.

---

## 3. Server-Side Configuration (Pending Provider Selection)

All email credentials live exclusively in **Cloudflare Workers** bindings and secrets — never in frontend `VITE_*` variables or committed files.

### Non-secret variables (`wrangler.toml` `[vars]`)
```toml
EMAIL_ENABLED = "true"
EMAIL_PROVIDER = "resend" # "resend" | "postmark" | "brevo" | "custom_http"
EMAIL_FROM_ADDRESS = "no-reply@credencebrightlabs.in"
EMAIL_FROM_NAME = "Credence Bright Labs"
EMAIL_REPLY_TO = "contact@credencebrightlabs.in"

EMAIL_RECIPIENT_RECRUITMENT = "recruitment@credencebrightlabs.in"
EMAIL_RECIPIENT_CANDIDATES = "candidates@credencebrightlabs.in"
EMAIL_RECIPIENT_TA360 = "ta360@credencebrightlabs.in"
EMAIL_RECIPIENT_GENERAL = "contact@credencebrightlabs.in"

EMAIL_WEBSITE_URL = "https://credencebrightlabs.in"
EMAIL_PUBLIC_CONTACT_EMAIL = "contact@credencebrightlabs.in"
EMAIL_PUBLIC_CONTACT_PHONE = "+91-XXXXXXXXXX"
EMAIL_PUBLIC_CONTACT_ADDRESS = "Registered Office Address"
EMAIL_MAX_RETRIES = "3"
```

### Secret (via Wrangler CLI only)
```bash
wrangler secret put EMAIL_PROVIDER_API_KEY
```

---

## 4. Integrations Still Pending

1. Choose a transactional email provider (Resend, Postmark, Brevo, or custom HTTPS relay).
2. Verify the sending domain (`credencebrightlabs.in`) with SPF, DKIM, and DMARC DNS records (without altering `ta360.credencebrightlabs.in` records).
3. Configure final official sender and internal recipient addresses (`recruitment@`, `candidates@`, `ta360@`, `contact@`).
4. Replace footer/template contact placeholders (`email`, `phone`, `address`).
5. Apply `/migrations/0002_email_notifications.sql` to D1 and set `EMAIL_PROVIDER_API_KEY` via `wrangler secret put`.
6. Optionally add a scheduled Cloudflare Worker Cron Trigger to retry rows where `status = 'failed' AND next_retry_at <= now`.
7. Wire live end-to-end delivery testing once the Worker API and email provider are active.
