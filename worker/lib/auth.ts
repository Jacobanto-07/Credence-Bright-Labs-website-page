import type { AdminRole, AuthenticatedAdmin, WorkerEnv } from '../types';
import {
  findAdminUserById,
  isSessionRevoked,
  revokeAdminSession,
} from './google';

const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const DERIVED_KEY_BITS = 256;

let ephemeralDevSecretBytes: Uint8Array | null = null;

interface SignedSessionPayload {
  sid: string;
  uid: string;
  role: AdminRole;
  exp: number;
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toBase64Url(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
  return fromBase64(padded);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  return timingSafeEqual(encoder.encode(a), encoder.encode(b));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(SALT_BYTES);
  crypto.getRandomValues(salt);
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations: PBKDF2_ITERATIONS,
    },
    baseKey,
    DERIVED_KEY_BITS
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toBase64(salt)}$${toBase64(new Uint8Array(derived))}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10_000) return false;

  const salt = fromBase64(parts[2]);
  const expected = fromBase64(parts[3]);
  const encoder = new TextEncoder();

  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations,
    },
    baseKey,
    expected.length * 8
  );

  return timingSafeEqual(new Uint8Array(derived), expected);
}

async function getSessionHmacKey(
  env: WorkerEnv,
  usage: 'sign' | 'verify'
): Promise<CryptoKey | null> {
  const configured = env.SESSION_SIGNING_SECRET?.trim();
  let secretBytes: Uint8Array;

  if (configured && configured.length >= 16) {
    secretBytes = new TextEncoder().encode(configured);
  } else if ((env.ENVIRONMENT ?? '').toLowerCase() === 'development') {
    if (!ephemeralDevSecretBytes) {
      ephemeralDevSecretBytes = new Uint8Array(32);
      crypto.getRandomValues(ephemeralDevSecretBytes);
    }
    secretBytes = ephemeralDevSecretBytes;
  } else {
    return null;
  }

  return crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export async function createAdminSession(
  env: WorkerEnv,
  user: { id: string; role: AdminRole }
): Promise<{ token: string; expiresAt: string; sessionId: string }> {
  const signingKey = await getSessionHmacKey(env, 'sign');
  if (!signingKey) {
    throw new Error('SESSION_SIGNING_SECRET must be configured before issuing admin sessions.');
  }

  const sessionId = crypto.randomUUID();
  const ttlHours = Math.max(1, Math.min(72, Number(env.SESSION_TTL_HOURS) || 12));
  const expMs = Date.now() + ttlHours * 3600 * 1000;
  const payload: SignedSessionPayload = {
    sid: sessionId,
    uid: user.id,
    role: user.role,
    exp: expMs,
  };

  const payloadEncoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign(
    'HMAC',
    signingKey,
    new TextEncoder().encode(payloadEncoded)
  );
  const token = `${payloadEncoded}.${toBase64Url(new Uint8Array(sig))}`;

  return {
    token,
    sessionId,
    expiresAt: new Date(expMs).toISOString(),
  };
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('Authorization');
  if (!auth) return null;
  const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(auth.trim());
  return match ? match[1] : null;
}

export async function verifySessionToken(
  token: string,
  env: WorkerEnv
): Promise<SignedSessionPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadEncoded, sigEncoded] = parts;
  if (!payloadEncoded || !sigEncoded) return null;

  const verifyKey = await getSessionHmacKey(env, 'verify');
  if (!verifyKey) return null;

  try {
    const signatureBytes = fromBase64Url(sigEncoded);
    const valid = await crypto.subtle.verify(
      'HMAC',
      verifyKey,
      signatureBytes,
      new TextEncoder().encode(payloadEncoded)
    );
    if (!valid) return null;

    const jsonStr = new TextDecoder().decode(fromBase64Url(payloadEncoded));
    const parsed = JSON.parse(jsonStr) as Partial<SignedSessionPayload>;
    if (
      !parsed ||
      typeof parsed.sid !== 'string' ||
      typeof parsed.uid !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    return {
      sid: parsed.sid,
      uid: parsed.uid,
      role: (parsed.role ?? 'viewer') as AdminRole,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(
  request: Request,
  env: WorkerEnv
): Promise<AuthenticatedAdmin | null> {
  const token = extractBearerToken(request);
  if (!token) return null;

  const payload = await verifySessionToken(token, env);
  if (!payload) return null;

  const [staffEntry, revoked] = await Promise.all([
    findAdminUserById(env, payload.uid),
    isSessionRevoked(env, payload.sid),
  ]);

  if (!staffEntry || !staffEntry.user.isActive || revoked) {
    return null;
  }

  return {
    id: staffEntry.user.id,
    email: staffEntry.user.email,
    fullName: staffEntry.user.fullName,
    role: staffEntry.user.role,
    sessionId: payload.sid,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export async function revokeCurrentSession(
  request: Request,
  env: WorkerEnv
): Promise<void> {
  const token = extractBearerToken(request);
  if (!token) return;
  const payload = await verifySessionToken(token, env);
  if (!payload) return;

  await revokeAdminSession(
    env,
    payload.sid,
    payload.uid,
    new Date(payload.exp).toISOString()
  );
}

export function hasRole(admin: AuthenticatedAdmin, allowed: readonly AdminRole[]): boolean {
  return allowed.includes(admin.role);
}
