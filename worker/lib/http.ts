import type { WorkerEnv } from '../types';
import { appendAuditLog } from './google';

const rateLimitStore = new Map<string, { windowStartMs: number; requestCount: number }>();

export function parseAllowedOrigins(env: WorkerEnv): string[] {
  if (!env.ALLOWED_ORIGINS) return [];
  return env.ALLOWED_ORIGINS.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

/**
 * Returns CORS headers only when the request Origin strictly matches the
 * configured allowlist. Never emits wildcard "*" on authenticated routes.
 */
export function buildCorsHeaders(
  request: Request,
  env: WorkerEnv
): Record<string, string> {
  const origin = request.headers.get('Origin')?.replace(/\/+$/, '');
  const allowed = parseAllowedOrigins(env);
  const headers: Record<string, string> = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Bootstrap-Secret',
    'Access-Control-Max-Age': '86400',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  if (origin && allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }

  return headers;
}

export function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
      ...(extraHeaders ?? {}),
    },
  });
}

export function errorResponse(
  message: string,
  status: number,
  corsHeaders: Record<string, string>,
  details?: Record<string, unknown>,
  extraHeaders?: Record<string, string>
): Response {
  return jsonResponse(
    {
      error: message,
      ...(details ? { details } : {}),
    },
    status,
    corsHeaders,
    extraHeaders
  );
}

export function generateReferenceId(
  prefix: 'EMP' | 'CND' | 'MSG' | 'TA360' | 'APP'
): string {
  const now = new Date();
  const y = now.getUTCFullYear().toString().slice(-2);
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const code = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `CBL-${prefix}-${y}${m}${d}-${code}`;
}

export async function writeAuditLog(
  env: WorkerEnv,
  entry: {
    actorUserId?: string | null;
    actorEmail?: string | null;
    action: string;
    resourceType: string;
    resourceId?: string | null;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  try {
    await appendAuditLog(env, {
      actorUserId: entry.actorUserId ?? null,
      actorEmail: entry.actorEmail ?? null,
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId ?? null,
      metadataJson: entry.metadata ? JSON.stringify(entry.metadata) : null,
    });
  } catch {
    // Audit write failures should not crash read paths; surface in Worker logs only.
  }
}

export async function enforceRateLimit(
  _env: WorkerEnv,
  options: {
    key: string;
    maxRequests: number;
    windowMs: number;
  }
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();

  if (rateLimitStore.size > 4000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (now - v.windowStartMs > 2 * 60 * 60_000) {
        rateLimitStore.delete(k);
      }
    }
  }

  const existing = rateLimitStore.get(options.key);
  if (!existing || now - existing.windowStartMs >= options.windowMs) {
    rateLimitStore.set(options.key, { windowStartMs: now, requestCount: 1 });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const nextCount = existing.requestCount + 1;
  if (nextCount > options.maxRequests) {
    const remainingMs = Math.max(1000, options.windowMs - (now - existing.windowStartMs));
    return { allowed: false, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
  }

  existing.requestCount = nextCount;
  rateLimitStore.set(options.key, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}
