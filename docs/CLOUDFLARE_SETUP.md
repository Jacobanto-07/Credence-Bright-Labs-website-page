# Cloudflare Backend Setup Guide — Credence Bright Labs

This guide lists the manual steps required inside your Cloudflare account to activate the Worker REST API, D1 database, private R2 resume bucket, Turnstile spam protection, and Pages hosting. **Nothing is deployed or provisioned automatically.**

The separate **Credence TA360** SaaS application and its existing backend are not touched by this setup.

---

## 1. Provision Cloudflare Resources

Install/authenticate Wrangler locally:

```bash
npm install -g wrangler
wrangler login
```

### A. Create the D1 Database

```bash
wrangler d1 create credence-bright-labs-db
```

Copy the returned `database_id` into your local `wrangler.toml` (copied from `wrangler.toml.example`).

Apply the schema:

```bash
# Local testing
wrangler d1 migrations apply credence-bright-labs-db --local

# Production
wrangler d1 migrations apply credence-bright-labs-db --remote
```

### B. Create the Private R2 Bucket

```bash
wrangler r2 bucket create credence-bright-labs-resumes-private
```

In the Cloudflare Dashboard → **R2** → `credence-bright-labs-resumes-private` → **Settings**:
- Keep **Public access (`r2.dev`) disabled**.
- Do **not** attach a public custom domain. Resumes are streamed strictly through the authenticated admin API endpoint (`GET /api/admin/candidates/:id/resume`).

### C. Create a Cloudflare Turnstile Widget

In the Cloudflare Dashboard → **Turnstile** → **Add widget**:
- Add your production domain (and `localhost` for local testing if desired).
- Save the **Site Key** (public) for Pages → `VITE_TURNSTILE_SITE_KEY`.
- Save the **Secret Key** (private) for Worker secrets → `TURNSTILE_SECRET_KEY`.

---

## 2. Configure Worker Secrets & Variables

Set non-secret vars in `wrangler.toml` (`ALLOWED_ORIGINS`, `MAX_RESUME_BYTES`, `TURNSTILE_ENABLED`).

Set **secrets** via CLI (never commit them):

```bash
wrangler secret put TURNSTILE_SECRET_KEY
wrangler secret put ADMIN_BOOTSTRAP_SECRET
```

Use a long random value for `ADMIN_BOOTSTRAP_SECRET` (e.g. `openssl rand -hex 32`).

---

## 3. Deploy the Worker API

```bash
wrangler deploy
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
    "email": "admin@your-domain.com",
    "fullName": "Primary Administrator",
    "password": "REPLACE_WITH_STRONG_UNIQUE_PASSWORD"
  }'
```

After claiming the first admin account, rotate or delete `ADMIN_BOOTSTRAP_SECRET`:

```bash
wrangler secret delete ADMIN_BOOTSTRAP_SECRET
```

---

## 4. Deploy the Frontend on Cloudflare Pages

In the Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**:
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables (public only — never place secrets here):
  - `VITE_API_BASE_URL` = your Worker API base URL (e.g. `https://credence-bright-labs-api.<subdomain>.workers.dev`, or leave blank/same-origin `/api` route if proxied under one domain)
  - `VITE_TURNSTILE_SITE_KEY` = your Turnstile Site Key

> **Recommended Production Routing**: Attach a custom route on your domain (e.g. `yourdomain.com/api/*` → `credence-bright-labs-api` Worker) and set `VITE_API_BASE_URL` to your site origin so requests stay same-origin.

---

## 5. Security Checklist Before Go-Live

- [ ] `r2.dev` public URL disabled on `credence-bright-labs-resumes-private`
- [ ] `ALLOWED_ORIGINS` restricted strictly to your exact production domain(s)
- [ ] `TURNSTILE_ENABLED = "true"` and valid `TURNSTILE_SECRET_KEY` set
- [ ] First `super_admin` created and `ADMIN_BOOTSTRAP_SECRET` deleted
- [ ] Verify resume uploads enforce `PDF`/`DOC`/`DOCX` and max **2 MB**
- [ ] Verify `GET /api/admin/candidates/:id/resume` returns `401` when signed out
