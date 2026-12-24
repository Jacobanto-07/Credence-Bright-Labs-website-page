# Credence Bright Labs — Email Notification System Setup

> **Current Status:** Architecture, branded templates, privacy-minimized D1 logging, background dispatch (`ctx.waitUntil`), Cron retries, and Admin Portal visibility/manual retries are implemented. **Email delivery remains disabled by default** until you choose a provider and configure secrets.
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

## 2. Database Migration & Retries

Apply all D1 migrations (`0001_initial_schema.sql`, `0002_email_notifications.sql`, `0003_phase2_alignment.sql`):

```bash
npm run d1:migrate:local
npx wrangler d1 migrations apply credence-bright-labs-db --remote
```

### Deduplication, Background Dispatch & Retries
- **Duplicate prevention:** Deterministic unique `dedupe_key` (`<event_type>:<audience>:<reference_id>`) reserved atomically via `INSERT OR IGNORE`.
- **Background dispatch:** Form submission handlers reserve D1 log slots synchronously and run outbound HTTP delivery in `ctx.waitUntil(...)` so user submissions never stall or fail if an email provider is slow.
- **No attachments by default:** Candidate resumes remain private in Cloudflare R2 and are never attached to notification emails.
- **Data minimization:** Logs store a SHA-256 hash plus masked email hint (`j***@company.com`), redacted subject lines, status (`disabled`, `pending`, `sent`, `failed`, `skipped_duplicate`), provider message ID, retry schedule, and sanitized error summary. Retries reconstruct the email payload dynamically from D1 source records without storing raw PII in `email_notifications`.
- **Admin visibility & manual retry:** `super_admin` users can view logs in the **Email Notifications** tab (`GET /api/admin/notifications`) and trigger manual retries (`POST /api/admin/notifications/:id/retry`).
- **Scheduled Cron retries:** `wrangler.toml` includes a `[triggers]` cron (`*/15 * * * *`) invoking `retryDueFailedNotifications()` for failed emails due for retry (`attempt_count < EMAIL_MAX_RETRIES`).

---

## 3. Server-Side Configuration (Pending Provider Selection)

All email credentials live exclusively in **Cloudflare Workers** bindings and secrets — never in frontend `VITE_*` variables or committed files.

### Non-secret variables (`wrangler.toml` `[vars]`)
```toml
EMAIL_ENABLED = "true"
EMAIL_PROVIDER = "resend" # "resend" | "postmark" | "brevo" | "custom_http"
EMAIL_FROM_ADDRESS = "no-reply@credencebrightlabs.in"
EMAIL_FROM_NAME = "Credence Bright Labs"
EMAIL_REPLY_TO = "info@credencebrightlabs.in"

EMAIL_RECIPIENT_RECRUITMENT = "info@credencebrightlabs.in"
EMAIL_RECIPIENT_CANDIDATES = "info@credencebrightlabs.in"
EMAIL_RECIPIENT_TA360 = "info@credencebrightlabs.in"
EMAIL_RECIPIENT_GENERAL = "info@credencebrightlabs.in"

EMAIL_WEBSITE_URL = "https://credencebrightlabs.in"
EMAIL_PUBLIC_CONTACT_EMAIL = "info@credencebrightlabs.in"
EMAIL_PUBLIC_CONTACT_PHONE = "9535394456"
EMAIL_PUBLIC_CONTACT_ADDRESS = "Vinayaka Nagar, Whitefield, Bangalore"
EMAIL_MAX_RETRIES = "3"
```

### Secret (via Wrangler CLI only)
```bash
npx wrangler secret put EMAIL_PROVIDER_API_KEY
```

---

## 4. Remaining Manual Provisioning Steps

1. Choose a transactional email provider (Resend, Postmark, Brevo, or custom HTTPS relay).
2. Verify the sending domain (`credencebrightlabs.in`) with SPF, DKIM, and DMARC DNS records (without altering `ta360.credencebrightlabs.in` records).
3. Update `wrangler.toml` `[vars]` with `EMAIL_ENABLED = "true"`, `EMAIL_PROVIDER`, and dedicated internal recipient aliases if separate from `info@credencebrightlabs.in`.
4. Set `EMAIL_PROVIDER_API_KEY` via `npx wrangler secret put EMAIL_PROVIDER_API_KEY`.
5. Run `npx wrangler deploy` and verify live delivery using the Admin Console **Email Notifications** view.
