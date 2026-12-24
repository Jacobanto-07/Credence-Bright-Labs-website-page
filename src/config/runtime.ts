/**
 * Public, non-secret runtime configuration injected at build time by Vite.
 * Both VITE_API_BASE_URL and VITE_TURNSTILE_SITE_KEY are strictly optional.
 * Never place secrets (Turnstile secret keys, admin secrets, tokens) in VITE_* variables.
 */
const PLACEHOLDER_PATTERN =
  /(placeholder|replace_me|your-worker|your_worker|your-site-key|your_site_key|your-domain|yourdomain|change-me|<|>|\btodo\b|\btbd\b)/i;

const PLACEHOLDER_HOST_PATTERN =
  /(^|\.)example\.(com|org|net)$|(^|\.)invalid$|(^|\.)test$/i;

function normalizeApiBaseUrl(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || PLACEHOLDER_PATTERN.test(trimmed)) return '';
  if (trimmed === '/') return '/';

  const withoutTrailing = trimmed.replace(/\/+$/, '');
  try {
    const parsed = new URL(withoutTrailing);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (!parsed.hostname || PLACEHOLDER_HOST_PATTERN.test(parsed.hostname)) return '';
    const basePath = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.origin}${basePath}`;
  } catch {
    return '';
  }
}

function normalizeTurnstileSiteKey(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (/\s/.test(trimmed) || PLACEHOLDER_PATTERN.test(trimmed)) return '';
  return trimmed;
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);
export const TURNSTILE_SITE_KEY = normalizeTurnstileSiteKey(
  import.meta.env.VITE_TURNSTILE_SITE_KEY
);

export function isApiConfigured(): boolean {
  return Boolean(API_BASE_URL);
}

export function isTurnstileConfigured(): boolean {
  return Boolean(TURNSTILE_SITE_KEY);
}

export function buildApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error('Cloudflare Worker API URL is not configured (VITE_API_BASE_URL).');
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL === '/' ? normalizedPath : `${API_BASE_URL}${normalizedPath}`;
}
