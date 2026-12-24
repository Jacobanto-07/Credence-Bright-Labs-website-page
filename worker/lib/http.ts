import type { WorkerEnv } from '../types';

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
    await env.DB.prepare(
      `INSERT INTO audit_logs (id, actor_user_id, actor_email, action, resource_type, resource_id, metadata_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        crypto.randomUUID(),
        entry.actorUserId ?? null,
        entry.actorEmail ?? null,
        entry.action,
        entry.resourceType,
        entry.resourceId ?? null,
        entry.metadata ? JSON.stringify(entry.metadata) : null
      )
      .run();
  } catch {
    // Audit write failures should not crash read paths; surface in Worker logs only.
  }
}

export async function enforceRateLimit(
  env: WorkerEnv,
  options: {
    key: string;
    maxRequests: number;
    windowMs: number;
  }
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();
  try {
    const existing = await env.DB.prepare(
      `SELECT window_start_ms, request_count FROM rate_limits WHERE rate_key = ?`
    )
      .bind(options.key)
      .first<{ window_start_ms: number; request_count: number }>();

    if (!existing || now - Number(existing.window_start_ms) >= options.windowMs) {
      await env.DB.prepare(
        `INSERT INTO rate_limits (rate_key, window_start_ms, request_count)
         VALUES (?, ?, 1)
         ON CONFLICT(rate_key) DO UPDATE SET window_start_ms = excluded.window_start_ms, request_count = 1`
      )
        .bind(options.key, now)
        .run();
      return { allowed: true, retryAfterSeconds: 0 };
    }

    const nextCount = Number(existing.request_count) + 1;
    if (nextCount > options.maxRequests) {
      const remainingMs = Math.max(1000, options.windowMs - (now - Number(existing.window_start_ms)));
      return { allowed: false, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
    }

    await env.DB.prepare(
      `UPDATE rate_limits SET request_count = request_count + 1 WHERE rate_key = ?`
    )
      .bind(options.key)
      .run();
    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    // Never crash core functionality if rate_limits table has not been created yet.
    return { allowed: true, retryAfterSeconds: 0 };
  }
}
