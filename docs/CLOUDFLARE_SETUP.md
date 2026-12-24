# Cloudflare Backend Setup Guide — Credence Bright Labs

This guide lists the manual steps required inside your Cloudflare account to activate the Worker REST API, D1 database, private R2 resume bucket, Turnstile spam protection, and Pages hosting. **Nothing is deployed or provisioned automatically.**

The separate **Credence TA360** SaaS application (`https://ta360.credencebrightlabs.in/login`) and its existing backend are not touched by this setup.

---

## 1. Local Development Testing (`wrangler dev`)

You can test the full Worker API + local D1 SQLite database + local R2 bucket emulation before provisioning Cloudflare resources:

1. Copy `.dev.vars.example` to `.dev.vars`:
   ```bash
   cp .dev.vars.example .dev.vars
   ```
2. Apply all D1 migrations locally (`0001_initial_schema.sql`, `0002_email_notifications.sql`, `0003_phase2_alignment.sql`):
   ```bash
   npm run d1:migrate:local
   ```
3. Start the Worker locally on port `8787` alongside the Vite dev server (`http://127.0.0.1:3000`, which proxies `/api` to `http://127.0.0.1:8787`):
   ```bash
   # Terminal 1 — Cloudflare Worker API
   npm run dev:worker

   # Terminal 2 — Vite frontend (set VITE_API_BASE_URL="/" in .env.local or pass inline)
   VITE_API_BASE_URL="/" npm run dev
   ```
4. Bootstrap a local `super_admin` user (for local testing only):
   ```bash
   curl -X POST http://127.0.0.1:8787/api/auth/bootstrap \
     -H "Content-Type: application/json" \
     -H "X-Bootstrap-Secret: local-dev-bootstrap-secret-change-me" \
     -d '{"email":"admin@credencebrightlabs.in","fullName":"Local Admin","password":"ChangeThisLocalPass123!"}'
   ```

---

## 2. Provision Production Cloudflare Resources

Authenticate Wrangler with your Cloudflare account:

```bash
npx wrangler login
```

### A. Create the D1 Database

```bash
npx wrangler d1 create credence-bright-labs-db
```

Copy the returned `database_id` into `wrangler.toml` under `[[d1_databases]]`.

Apply all three migrations to production:

```bash
npx wrangler d1 migrations apply credence-bright-labs-db --remote
```

### B. Create the Private R2 Bucket

```bash
npx wrangler r2 bucket create credence-bright-labs-resumes-private
```

In the Cloudflare Dashboard → **R2** → `credence-bright-labs-resumes-private` → **Settings**:
- Keep **Public access (`r2.dev`) disabled**.
- Do **not** attach a public custom domain. Resumes are streamed strictly through the authenticated admin API endpoint (`GET /api/admin/candidates/:id/resume`), restricted to `super_admin` and `recruiter` roles.

### C. Create a Cloudflare Turnstile Widget

In the Cloudflare Dashboard → **Turnstile** → **Add widget**:
- Add your production domain (`credencebrightlabs.in`).
- Save the **Site Key** (public) for Pages → `VITE_TURNSTILE_SITE_KEY`.
- Save the **Secret Key** (private) for Worker secrets → `TURNSTILE_SECRET_KEY`.

---

## 3. Configure Worker Secrets & Variables

Non-secret defaults are defined in `wrangler.toml` (`ALLOWED_ORIGINS`, `MAX_RESUME_BYTES = "2097152"`, `TURNSTILE_ENABLED = "true"`, plus `[triggers]` cron `*/15 * * * *`). Update `ALLOWED_ORIGINS` to your exact Cloudflare Pages / custom domain origin(s).

Set **secrets** via CLI (never commit them):

```bash
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put ADMIN_BOOTSTRAP_SECRET
```

Use a long random value for `ADMIN_BOOTSTRAP_SECRET` (e.g. `openssl rand -hex 32`).

---

## 4. Deploy the Worker API

```bash
npx wrangler deploy
```

Verify health:

```bash
curl https://YOUR_WORKER_URL/api/health
```

### Create the First `super_admin` Account (One-Time)

The bootstrap route permanently locks itself as soon as any `super_admin` exists in D1:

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

After claiming the first admin account, delete `ADMIN_BOOTSTRAP_SECRET`:

```bash
npx wrangler secret delete ADMIN_BOOTSTRAP_SECRET
```

---

## 5. Deploy the Frontend on Cloudflare Pages

In the Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**:
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables (public only — never place secrets here):
  - `VITE_API_BASE_URL` = your Worker API base URL (e.g. `https://credence-bright-labs-api.<subdomain>.workers.dev`, or `/` if routing `credencebrightlabs.in/api/*` to the Worker)
  - `VITE_TURNSTILE_SITE_KEY` = your Turnstile Site Key

---

## 6. Security Checklist Before Go-Live

- [ ] `r2.dev` public URL disabled on `credence-bright-labs-resumes-private`
- [ ] `ALLOWED_ORIGINS` restricted strictly to `https://credencebrightlabs.in`
- [ ] `TURNSTILE_ENABLED = "true"` and valid `TURNSTILE_SECRET_KEY` set
- [ ] First `super_admin` created and `ADMIN_BOOTSTRAP_SECRET` deleted
- [ ] Verify resume uploads enforce `PDF`/`DOC`/`DOCX` and max **2 MB** (`2097152` bytes)
- [ ] Verify `GET /api/admin/candidates/:id/resume` returns `401` when signed out and `403` for `viewer` roles
