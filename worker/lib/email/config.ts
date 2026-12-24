import type { WorkerEnv } from '../../types';
import { cleanText, isValidEmail } from '../validation';
import type { EmailProviderName, ServerEmailConfig } from './types';

const VALID_PROVIDERS = new Set<EmailProviderName>([
  'disabled',
  'resend',
  'postmark',
  'brevo',
  'custom_http',
]);

function normalizeOptionalEmail(raw: string | undefined): string | null {
  const cleaned = cleanText(raw ?? '', 254).toLowerCase();
  return cleaned && isValidEmail(cleaned) ? cleaned : null;
}

function normalizeProvider(raw: string | undefined): EmailProviderName {
  const normalized = cleanText(raw ?? '', 32).toLowerCase() as EmailProviderName;
  return VALID_PROVIDERS.has(normalized) ? normalized : 'disabled';
}

function normalizeSafeWebsiteUrl(raw: string | undefined): string {
  const candidate = cleanText(raw ?? '', 200);
  if (!candidate) return 'https://credencebrightlabs.in';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().replace(/\/+$/, '');
    }
  } catch {
    // Fall back to canonical corporate domain when env value is malformed.
  }
  return 'https://credencebrightlabs.in';
}

function normalizeOptionalHttpsEndpoint(raw: string | undefined): string | null {
  const candidate = cleanText(raw ?? '', 300);
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    // Block loopback and link-local hosts for outbound provider calls.
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('169.254.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Loads server-side email configuration exclusively from Cloudflare Worker
 * environment variables and secrets. When unset, email sending stays safely
 * disabled with zero fake delivery and zero required credentials.
 */
export function loadServerEmailConfig(env: WorkerEnv): ServerEmailConfig {
  const rawEnabled = (env.EMAIL_ENABLED ?? 'false').trim().toLowerCase() === 'true';
  const provider = normalizeProvider(env.EMAIL_PROVIDER);
  const fromAddress = normalizeOptionalEmail(env.EMAIL_FROM_ADDRESS);
  const providerApiKey = cleanText(env.EMAIL_PROVIDER_API_KEY ?? '', 512) || null;
  const providerEndpoint = normalizeOptionalHttpsEndpoint(env.EMAIL_PROVIDER_ENDPOINT);

  // Only treat email delivery as truly active when explicitly enabled AND
  // backed by a configured provider, verified sender, and server-side API key.
  const canActivate =
    rawEnabled && provider !== 'disabled' && Boolean(fromAddress) && Boolean(providerApiKey);

  const recruitmentTeam = normalizeOptionalEmail(env.EMAIL_RECIPIENT_RECRUITMENT);
  const candidateAdminTeam =
    normalizeOptionalEmail(env.EMAIL_RECIPIENT_CANDIDATES) ?? recruitmentTeam;
  const ta360ProductTeam =
    normalizeOptionalEmail(env.EMAIL_RECIPIENT_TA360) ?? recruitmentTeam;
  const generalContactTeam =
    normalizeOptionalEmail(env.EMAIL_RECIPIENT_GENERAL) ?? recruitmentTeam;

  const parsedRetries = Number(env.EMAIL_MAX_RETRIES ?? '3');
  const maxRetries =
    Number.isFinite(parsedRetries) && parsedRetries >= 1 && parsedRetries <= 5
      ? Math.floor(parsedRetries)
      : 3;

  return {
    enabled: canActivate,
    provider: canActivate ? provider : 'disabled',
    fromAddress,
    fromName: cleanText(env.EMAIL_FROM_NAME ?? '', 100) || 'Credence Bright Labs',
    replyToAddress: normalizeOptionalEmail(env.EMAIL_REPLY_TO),
    providerApiKey,
    providerEndpoint,
    // Strictly false by default so candidate resumes are never attached to emails.
    allowResumeAttachments: false,
    maxRetries,
    routing: {
      recruitmentTeam,
      candidateAdminTeam,
      ta360ProductTeam,
      generalContactTeam,
    },
    branding: {
      companyName: 'Credence Bright Labs',
      tagline: 'Connecting Talent. Empowering Businesses.',
      websiteUrl: normalizeSafeWebsiteUrl(env.EMAIL_WEBSITE_URL),
      contactEmailPlaceholder:
        cleanText(env.EMAIL_PUBLIC_CONTACT_EMAIL ?? '', 160) ||
        'Business Email — to be configured',
      contactPhonePlaceholder:
        cleanText(env.EMAIL_PUBLIC_CONTACT_PHONE ?? '', 80) ||
        'Contact Number — to be configured',
      contactAddressPlaceholder:
        cleanText(env.EMAIL_PUBLIC_CONTACT_ADDRESS ?? '', 240) ||
        'Office Address — to be configured',
      privacyEmailPlaceholder:
        cleanText(env.EMAIL_PUBLIC_PRIVACY_EMAIL ?? '', 160) ||
        'Privacy Contact — to be configured',
    },
  };
}
