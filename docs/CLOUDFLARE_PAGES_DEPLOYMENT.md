# Cloudflare Pages Deployment Guide — Credence Bright Labs

This guide covers deploying the **Credence Bright Labs** corporate website to **Cloudflare Pages** on `credencebrightlabs.in` while keeping your existing SaaS product at `ta360.credencebrightlabs.in` completely separate and unaffected.

**Important:** Nothing has been deployed or modified in your Cloudflare account automatically. No backend credentials (`VITE_API_BASE_URL` or `VITE_TURNSTILE_SITE_KEY`) are required for this deployment.

---

## Verified Project Build Settings

| Setting | Value |
| --- | --- |
| Framework preset | `Vite` (React + TypeScript + Tailwind CSS) |
| Package installation | `npm install` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (leave blank or `/` in Cloudflare Pages) |
| Environment variables required | **None** (`VITE_API_BASE_URL` and `VITE_TURNSTILE_SITE_KEY` remain optional) |

Included Cloudflare Pages static config files (automatically copied into `dist/`):
- `public/_redirects` — SPA fallback (`/* /index.html 200`). Static assets in `dist/` are served directly before this rule.
- `public/_headers` — Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and static asset caching rules.
- `public/robots.txt` — Standard crawler directive.

---

## Deployment Options (Choose One)

### Option A: Direct Upload (No Git Repository Required)

Use this option if your project is not connected to GitHub or GitLab:

1. Locally or in your workspace, ensure dependencies are installed and build the production bundle without setting optional backend variables:
   ```bash
   npm install
   npm run build
   ```
   Verify the generated `dist/` folder contains `index.html`, `assets/`, `src/assets/images/`, `_redirects`, `_headers`, and `robots.txt`.
2. **Via Cloudflare Dashboard (Upload Assets):**
   - Sign in to the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
   - Create a new project name (for example: `credence-bright-labs-website` — confirm it does **not** overwrite any existing TA360 project).
   - Drag and drop or upload the entire `dist/` directory and deploy.
3. **Or via Wrangler CLI:**
   ```bash
   npx wrangler pages deploy dist --project-name=credence-bright-labs-website
   ```

---

### Option B: Connect a Git Repository (Automatic CI/CD Builds)

Use this option if you push this project to GitHub or GitLab:

1. Sign in to the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorize GitHub or GitLab and select **only** the Credence Bright Labs corporate website repository (confirm it is **not** the separate Credence TA360 repository).
3. Enter a new project name (for example: `credence-bright-labs-website`) and configure:
   - **Production branch**: `main` (or your primary release branch)
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/`
   - **Environment variables**: leave `VITE_API_BASE_URL` and `VITE_TURNSTILE_SITE_KEY` **unset** for now (`NODE_VERSION = 20` or `22` optional if forcing npm).
4. Click **Save and Deploy** and confirm the build log succeeds cleanly.

---

## Verify the Preview Deployment (`*.pages.dev`)

Open the temporary `*.pages.dev` preview URL assigned by Cloudflare Pages and verify:
- Homepage loads cleanly with hero imagery, SVG/PNG logos, and fonts (`Plus Jakarta Sans` and `Manrope`).
- All routes work via header/footer navigation, browser Back/Forward, and direct page refresh: `#/about`, `#/services`, `#/industries`, `#/ta360`, `#/contact`, `#/hire-talent`, `#/careers`, `#/privacy`, `#/terms`, `#/cookies`, and `#/admin`.
- Employer, candidate (2 MB PDF/DOC/DOCX limit), and contact forms remain clearly disabled until backend configuration is added.

---

## 5. Connect `credencebrightlabs.in`

> **Domain safety:** Only attach the apex domain (`credencebrightlabs.in`) and optionally `www.credencebrightlabs.in`. Do **not** touch, edit, or delete the existing DNS record or Pages/Worker route for `ta360.credencebrightlabs.in`.

1. Inside your new Pages project, open **Custom domains** → **Set up a custom domain**.
2. Enter `credencebrightlabs.in` and click **Continue**.
3. Review the DNS change Cloudflare proposes:
   - Confirm it only modifies the apex record (`@` / `credencebrightlabs.in`).
   - Confirm `ta360.credencebrightlabs.in` is **not** listed for modification.
4. Click **Activate domain**.
5. *(Optional)* Add `www.credencebrightlabs.in` and configure a Redirect Rule in Cloudflare to redirect `www.credencebrightlabs.in/*` → `https://credencebrightlabs.in/$1` (HTTP 301).

---

## 6. Verify SSL / HTTPS

1. Under **Custom domains**, wait until `credencebrightlabs.in` shows status **Active** (SSL certificate provisioned automatically by Cloudflare).
2. In your domain's **SSL/TLS** → **Overview**, verify encryption mode is **Full** or **Full (strict)** (do not downgrade existing settings used by `ta360.credencebrightlabs.in`).
3. Visit `https://credencebrightlabs.in` in a browser and confirm:
   - Valid padlock / HTTPS certificate with no mixed-content warnings.
   - `http://credencebrightlabs.in` redirects cleanly to `https://credencebrightlabs.in`.
   - Browser DevTools **Network** tab shows `200` for images, fonts, SVG marks, and JS/CSS bundles.

---

## 7. Verify `ta360.credencebrightlabs.in` Remains Unaffected

1. Open `https://ta360.credencebrightlabs.in` in an incognito/private browser window.
2. Confirm the existing Credence TA360 application loads normally with valid SSL.
3. Confirm sign-in / core workspace routes in TA360 remain unaffected.
4. In Cloudflare **DNS** → **Records**, confirm the `ta360` record still points to its original target unchanged.

---

## Production Pre-Launch Checklist

- [ ] Repository connected to Cloudflare Pages (separate from TA360 repo)
- [ ] Build command set to `npm run build` and output directory set to `dist`
- [ ] `VITE_API_BASE_URL` and `VITE_TURNSTILE_SITE_KEY` left unset until backend setup is ready
- [ ] First production build succeeded on temporary `*.pages.dev` URL
- [ ] All pages, direct refreshes, images, logos, and fonts checked on desktop & mobile
- [x] Official contact details configured in `src/data/contactPageData.ts` (`info@credencebrightlabs.in`, `9535394456`, `Vinayaka Nagar, Whitefield, Bangalore`)
- [ ] Legal pages (`#/privacy`, `#/terms`, `#/cookies`) reviewed with registered entity details
- [ ] `credencebrightlabs.in` connected with **Active** SSL
- [ ] `ta360.credencebrightlabs.in` confirmed completely unaffected
