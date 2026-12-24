/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Optional public URL of your deployed Cloudflare Worker API.
   * Leave unset or blank until the backend is provisioned.
   */
  readonly VITE_API_BASE_URL?: string;
  /**
   * Optional public Cloudflare Turnstile site key.
   * Never store the Turnstile secret key in frontend environment variables.
   */
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
