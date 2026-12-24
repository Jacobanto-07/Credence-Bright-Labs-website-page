# Cloudflare Pages Deployment Guide — Credence Bright Labs

This guide covers deploying the **Credence Bright Labs** corporate website to **Cloudflare Pages** on `credencebrightlabs.in` while keeping your existing SaaS product at `ta360.credencebrightlabs.in` completely separate and unaffected.

**Important:** Nothing has been deployed or modified in your Cloudflare account automatically. No backend credentials (`VITE_API_BASE_URL` or `VITE_TURNSTILE_SITE_KEY`) are required for this deployment.

---

## Verified Project Build Settings

| Setting | Value |
| --- | --- |
| Framework preset | Vite (React + TypeScript + Tailwind CSS) |
| Package installation | `npm install` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variables required | **None** (backend vars remain optional & disabled) |

Included Cloudflare Pages static config files (automatically copied into `dist/`):
- `public/_redirects` — SPA fallback (`/* /index.html 200`). Existing static assets are served before this rule.
- `public/_headers` — Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and static asset caching rules.
- `public/robots.txt` — Standard crawler directive.

---

## 1. Connect the Repository to Cloudflare Pages

1. Sign in to the **Cloudflare Dashboard**.
2. Go to **Workers & Pages** → **Create** → select the **Pages** tab.
3. Click **Connect to Git** and authorize GitHub or GitLab.
4. Select the **Credence Bright Labs corporate website** repository (confirm it is **not** the separate Credence TA360 repository).
5. Enter a clear project name (for example: `credence-bright-labs-website`).

---

## 2. Configure the Build Command

In **Set up builds and deployments**:
- **Production branch**: `main` (or your primary release branch).
- **Framework preset**: `Vite`.
- **Build command**: `npm run build`.
- **Package manager / install**: Cloudflare Pages runs `npm install` automatically when `package-lock.json` or `package.json` is detected. If your repository contains a `bun.lock` file and you want npm specifically, confirm the build logs use `npm install` (or set `NODE_VERSION = 20` or `22` under Environment Variables).

---

## 3. Configure the `dist` Output Directory

- **Build output directory**: `dist`
- **Root directory**: leave blank (repository root).
- **Environment variables**: leave `VITE_API_BASE_URL` and `VITE_TURNSTILE_SITE_KEY` **unset** for now. The site builds cleanly and keeps backend-dependent submissions disabled until you separately configure Cloudflare Workers, D1, R2, and Turnstile (see `docs/CLOUDFLARE_SETUP.md`).

---

## 4. Deploy the First Production Build

1. Click **Save and Deploy**.
2. Wait for the build log to confirm:
   - `npm run build` completed without errors.
   - Static files uploaded from `dist/`.
3. Open the temporary `*.pages.dev` preview URL assigned by Cloudflare Pages and verify:
   - Homepage loads with images, logos, and fonts (`Plus Jakarta Sans` and `Manrope`).
   - All routes work via navigation and direct refresh: `#/about`, `#/services`, `#/industries`, `#/ta360`, `#/contact`, `#/hire-talent`, `#/careers`, `#/privacy`, `#/terms`, `#/cookies`, and `#/admin`.
   - Employer, candidate, and contact forms remain honestly disabled with client-side validation active.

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
- [ ] Official contact details updated in `src/data/contactPageData.ts` before launch
- [ ] Legal pages (`#/privacy`, `#/terms`, `#/cookies`) reviewed with registered entity details
- [ ] `credencebrightlabs.in` connected with **Active** SSL
- [ ] `ta360.credencebrightlabs.in` confirmed completely unaffected
