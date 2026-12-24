# Cloudflare Worker & Google Drive / Sheets Setup Guide — Credence Bright Labs

This guide lists the manual steps required inside your Google Cloud / Google Drive workspace and Cloudflare account to activate the Worker REST API, dedicated Google Drive & Sheets storage, Turnstile spam protection, and Pages hosting. **Nothing is provisioned or deployed automatically.**

The separate **Credence TA360** SaaS application (`https://ta360.credencebrightlabs.in/login`) and any of its existing databases, spreadsheets, Drive folders, or credentials are **completely separate and untouched**.

---

## 1. Create the Isolated Google Drive & Sheets Workspace

Do **not** reuse any folder, spreadsheet, GCP project, or service account belonging to Credence TA360.

1. In Google Drive, create a dedicated root folder (keep sharing **Restricted**):
   - **`Credence Bright Labs – Website Data`**
2. Inside `Credence Bright Labs – Website Data`, create **two private subfolders**:
   - **`Candidate_Resumes`** (stores candidate PDF/DOC/DOCX uploads <= 2 MB; never enable link sharing)
   - **`System_Logs`** (stores system audit logs, staff RBAC accounts, and session revocations)
3. Inside `Credence Bright Labs – Website Data`, create **four separate Google Sheets**:
   - **`CBL_Hiring_Enquiries`** (Worker automatically initializes `Hiring_Enquiries` and `Hiring_Requirements` tabs on first write/read)
   - **`CBL_Contact_Enquiries`** (Worker initializes `Contact_Enquiries` tab)
   - **`CBL_Candidate_Applications`** (Worker initializes `Candidate_Applications` and `Job_Vacancies` tabs)
   - **`CBL_Email_Notification_Logs`** (Worker initializes `Email_Notification_Logs` tab)
4. Inside **`System_Logs`**, create one private Google Sheet:
   - **`CBL_System_Logs`** (Worker initializes `Audit_Logs`, `Staff_Users`, and `Session_Revocations` tabs)
5. Copy the Folder IDs and Spreadsheet IDs from their Google Drive/Sheets URLs into `wrangler.toml` `[vars]` (or `.dev.vars` for local dev). Never hardcode IDs in source code.

---

## 2. Create Dedicated Google Service Account & Permissions

1. In a dedicated **Google Cloud Console** project for the Credence Bright Labs corporate website, enable:
   - **Google Drive API** (`drive.googleapis.com`)
   - **Google Sheets API** (`sheets.googleapis.com`)
2. Open **IAM & Admin → Service Accounts → Create Service Account** (e.g., `cbl-website-api`).
   - Do **not** grant Domain-Wide Delegation or organization-wide Drive roles.
3. Generate a JSON key for that Service Account, extract `client_email` and `private_key`, and keep the JSON file secure off-repo.
4. In Google Drive, share **only** the root folder **`Credence Bright Labs – Website Data`** with that `client_email` as **Editor** (so all child folders and the 5 spreadsheets inherit access, while everything outside that folder—including TA360—remains completely inaccessible).

The Cloudflare Worker mints short-lived OAuth2 access tokens server-side using WebCrypto RS256 JWT signing with scopes:
- `https://www.googleapis.com/auth/spreadsheets`
- `https://www.googleapis.com/auth/drive`

---

## 3. Simple Local Testing (Windows One-Click Launcher)

You do **not** need multiple terminal windows or manual `.dev.vars` formatting:

1. Copy your existing **`google-config.txt`** (or copy `local-secrets/google-ids.example.json` to `local-secrets/google-ids.json` and fill in the 8 IDs) into the **`local-secrets/`** folder:
   - `local-secrets/google-config.txt`
2. Copy your downloaded Google Service Account JSON key into the **`local-secrets/`** folder and name it **`service-account.json`**:
   - `local-secrets/service-account.json`
3. **Double-click `start-local.bat`** in the project root folder (or run `npm run dev:local` on macOS/Linux).
   - It automatically validates all 8 Google IDs, reads the Service Account JSON without exposing secrets, generates gitignored `.dev.vars` with random local session secrets, and starts both the Cloudflare Worker API (`http://127.0.0.1:8787`) and the website (`http://localhost:3000`) in one window.
4. Once running, open `http://localhost:3000` in your browser (and optionally bootstrap a local `super_admin` via `/api/auth/bootstrap` using `ADMIN_BOOTSTRAP_SECRET` from `.dev.vars`).

---

## 4. Configure Cloudflare Turnstile & Worker Secrets

In the Cloudflare Dashboard → **Turnstile** → **Add widget** for `credencebrightlabs.in`, then configure **all secrets** via Wrangler CLI (never commit them):

```bash
npx wrangler login
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_EMAIL
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
npx wrangler secret put SESSION_SIGNING_SECRET
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put ADMIN_BOOTSTRAP_SECRET
```

Generate random values for `SESSION_SIGNING_SECRET` and `ADMIN_BOOTSTRAP_SECRET` (e.g. `openssl rand -hex 32`). Update `ALLOWED_ORIGINS` and the `GDRIVE_*` / `GSHEET_*` IDs in `wrangler.toml`.

---

## 5. Deploy the Worker API

```bash
npx wrangler deploy
curl https://YOUR_WORKER_URL/api/health
```

Verify `/api/health` returns `"storageBackend": "google_drive_sheets"` and `"storageConfigured": true`.

### Create the First `super_admin` Account (One-Time)

```bash
curl -X POST https://YOUR_WORKER_URL/api/auth/bootstrap \
  -H "Content-Type: application/json" \
  -H "X-Bootstrap-Secret: YOUR_ADMIN_BOOTSTRAP_SECRET" \
  -d '{
    "email": "admin@credencebrightlabs.in",
    "fullName": "Primary Administrator",
    "password": "REPLACE_WITH_STRONG_UNIQUE_PASSWORD"
  }'
```

Delete the bootstrap secret immediately after claiming the account:

```bash
npx wrangler secret delete ADMIN_BOOTSTRAP_SECRET
```

---

## 6. Deploy the Frontend on Cloudflare Pages

In the Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**:
- Build command: `npm run build`
- Build output directory: `dist`
- Public environment variables (never place secrets here):
  - `VITE_API_BASE_URL` = your Worker API base URL (or `/` if routing `credencebrightlabs.in/api/*` to the Worker)
  - `VITE_TURNSTILE_SITE_KEY` = your Turnstile Site Key

---

## 7. Security Checklist Before Go-Live

- [ ] No Cloudflare D1 or R2 bindings attached to `credence-bright-labs-api`
- [ ] `Credence Bright Labs – Website Data`, `Candidate_Resumes`, and `System_Logs` kept **Restricted** (link sharing disabled)
- [ ] Dedicated Service Account shared **only** on `Credence Bright Labs – Website Data` (zero TA360 overlap)
- [ ] `ALLOWED_ORIGINS` restricted strictly to `https://credencebrightlabs.in`
- [ ] `TURNSTILE_ENABLED = "true"`, `SESSION_SIGNING_SECRET`, and `TURNSTILE_SECRET_KEY` set via secrets
- [ ] First `super_admin` created and `ADMIN_BOOTSTRAP_SECRET` deleted
- [ ] Verify resume uploads enforce `PDF`/`DOC`/`DOCX` and max **2 MB** (`2097152` bytes)
- [ ] Verify `GET /api/admin/candidates/:id/resume` returns `401` when signed out and `403` for `viewer` roles
- [ ] Deployment verification update – December 2026
