# Credence Bright Labs — Email Notification System Setup

> **Current Status:** Architecture, branded templates, privacy-minimized Google Sheets logging (`CBL_Email_Notification_Logs`), background dispatch (`ctx.waitUntil`), Cron retries, and Admin Portal visibility/manual retries are implemented. **Email delivery remains disabled by default** until you choose a provider and configure secrets.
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

## 2. Google Sheets Notification Log, Deduplication & Retries

Notification status records are persisted in the **`Email_Notification_Logs`** tab of your **`CBL_Email_Notification_Logs`** spreadsheet (`GSHEET_EMAIL_LOGS_ID`), with header rows auto-initialized on first access.

### Deduplication, Background Dispatch & Retries
- **Duplicate prevention:** Deterministic unique `dedupe_key` (`<event_type>:<audience>:<reference_id>`) checked and reserved before outbound dispatch.
- **Background dispatch:** Form submission handlers log initial status synchronously and run outbound HTTP delivery in `ctx.waitUntil(...)` so user submissions never stall or fail if an email provider is slow.
- **No attachments by default:** Candidate resumes remain private inside the Google Drive `Candidate_Resumes` folder and are never attached to notification emails.
- **Data minimization:** Logs store a SHA-256 hash plus masked email hint (`j***@company.com`), redacted subject lines, status (`disabled`, `pending`, `sent`, `failed`, `skipped_duplicate`), provider message ID, retry schedule, and sanitized error summary. Retries reconstruct the email payload dynamically from authoritative Google Sheets records (`CBL_Hiring_Enquiries`, `CBL_Contact_Enquiries`, `CBL_Candidate_Applications`).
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
3. Ensure `GSHEET_EMAIL_LOGS_ID` is configured in `wrangler.toml` `[vars]`.
4. Update `wrangler.toml` `[vars]` with `EMAIL_ENABLED = "true"`, `EMAIL_PROVIDER`, and dedicated internal recipient aliases if separate from `info@credencebrightlabs.in`.
5. Set `EMAIL_PROVIDER_API_KEY` via `npx wrangler secret put EMAIL_PROVIDER_API_KEY`.
6. Run `npx wrangler deploy` and verify live delivery using the Admin Console **Email Notifications** view.
