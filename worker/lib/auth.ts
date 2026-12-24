import type { AdminRole, AuthenticatedAdmin, WorkerEnv } from '../types';

const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const DERIVED_KEY_BITS = 256;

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

export async function hashSessionToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(token));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createAdminSession(
  env: WorkerEnv,
  userId: string
): Promise<{ token: string; expiresAt: string }> {
  const raw = new Uint8Array(32);
  crypto.getRandomValues(raw);
  const token = Array.from(raw)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const tokenHash = await hashSessionToken(token);
  const ttlHours = Math.max(1, Math.min(72, Number(env.SESSION_TTL_HOURS) || 12));
  const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000).toISOString();

  await env.DB.prepare(
    `INSERT INTO admin_sessions (id, user_id, token_hash, expires_at)
     VALUES (?, ?, ?, ?)`
  )
    .bind(crypto.randomUUID(), userId, tokenHash, expiresAt)
    .run();

  return { token, expiresAt };
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('Authorization');
  if (!auth) return null;
  const match = /^Bearer\s+([a-fA-F0-9]{64})$/.exec(auth.trim());
  return match ? match[1] : null;
}

export async function getAuthenticatedAdmin(
  request: Request,
  env: WorkerEnv
): Promise<AuthenticatedAdmin | null> {
  const token = extractBearerToken(request);
  if (!token) return null;

  const tokenHash = await hashSessionToken(token);
  const row = await env.DB.prepare(
    `SELECT
       s.id AS session_id,
       s.expires_at AS expires_at,
       s.revoked_at AS revoked_at,
       u.id AS user_id,
       u.email AS email,
       u.full_name AS full_name,
       u.role AS role,
       u.is_active AS is_active
     FROM admin_sessions s
     INNER JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  )
    .bind(tokenHash)
    .first<{
      session_id: string;
      expires_at: string;
      revoked_at: string | null;
      user_id: string;
      email: string;
      full_name: string;
      role: AdminRole;
      is_active: number;
    }>();

  if (!row || row.revoked_at || row.is_active !== 1) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) return null;

  return {
    id: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    sessionId: row.session_id,
  };
}

export function hasRole(admin: AuthenticatedAdmin, allowed: readonly AdminRole[]): boolean {
  return allowed.includes(admin.role);
}
