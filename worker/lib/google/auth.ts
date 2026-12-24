import type { WorkerEnv } from '../../types';

const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive',
].join(' ');

interface CachedToken {
  cacheKey: string;
  accessToken: string;
  expiresAtMs: number;
}

let cachedToken: CachedToken | null = null;
const importedKeyCache = new Map<string, CryptoKey>();

function toBase64Url(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function normalizePemKey(rawKey: string): string {
  return rawKey.replace(/\\n/g, '\n').trim();
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const normalized = normalizePemKey(pem);
  const body = normalized
    .replace(/-----BEGIN [A-Z0-9 ]+-----/g, '')
    .replace(/-----END [A-Z0-9 ]+-----/g, '')
    .replace(/\s+/g, '');

  if (!body) {
    throw new Error('Google Service Account private key is empty or malformed.');
  }

  const binary = atob(body);
  const buffer = new ArrayBuffer(binary.length);
  const view = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    view[i] = binary.charCodeAt(i);
  }
  return buffer;
}

async function fingerprintCredentials(email: string, privateKey: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${email}::${privateKey}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function importPrivateKey(cacheKey: string, privateKeyPem: string): Promise<CryptoKey> {
  const existing = importedKeyCache.get(cacheKey);
  if (existing) return existing;

  const pkcs8 = pemToArrayBuffer(privateKeyPem);
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pkcs8,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );

  if (importedKeyCache.size > 4) {
    importedKeyCache.clear();
  }
  importedKeyCache.set(cacheKey, key);
  return key;
}

export function isGoogleAuthConfigured(env: WorkerEnv): boolean {
  return Boolean(
    env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
      env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim()
  );
}

/**
 * Mints a short-lived Google OAuth2 access token using WebCrypto RS256 JWT
 * assertion for the dedicated Credence Bright Labs website Service Account.
 * Tokens are cached in memory per Worker isolate until 60s before expiry.
 */
export async function getGoogleAccessToken(env: WorkerEnv): Promise<string> {
  const serviceEmail = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKeyPem = env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();

  if (!serviceEmail || !privateKeyPem) {
    throw new Error('Google Service Account credentials are not configured.');
  }

  const cacheKey = await fingerprintCredentials(serviceEmail, privateKeyPem);
  const nowMs = Date.now();
  if (cachedToken && cachedToken.cacheKey === cacheKey && cachedToken.expiresAtMs - 60_000 > nowMs) {
    return cachedToken.accessToken;
  }

  const nowSeconds = Math.floor(nowMs / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = toBase64Url(
    JSON.stringify({
      iss: serviceEmail,
      scope: GOOGLE_SCOPES,
      aud: GOOGLE_TOKEN_ENDPOINT,
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    })
  );

  const signingInput = `${header}.${claimSet}`;
  const cryptoKey = await importPrivateKey(cacheKey, privateKeyPem);
  const signatureBuffer = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );
  const assertion = `${signingInput}.${toBase64Url(new Uint8Array(signatureBuffer))}`;

  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });

  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Google OAuth token exchange failed (${response.status}).`);
  }

  const json = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!json.access_token) {
    throw new Error('Google OAuth token response did not include an access_token.');
  }

  const expiresInMs = Math.max(120, Number(json.expires_in ?? 3600)) * 1000;
  cachedToken = {
    cacheKey,
    accessToken: json.access_token,
    expiresAtMs: nowMs + expiresInMs,
  };

  return json.access_token;
}

export function clearGoogleAuthCache(): void {
  cachedToken = null;
  importedKeyCache.clear();
}
