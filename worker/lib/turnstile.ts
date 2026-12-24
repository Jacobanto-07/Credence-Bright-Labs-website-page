import type { WorkerEnv } from '../types';

interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Fails closed whenever Turnstile is enabled (default true unless explicitly "false"),
 * and catches upstream network/timeout failures gracefully without throwing 500s.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp: string | null,
  env: WorkerEnv
): Promise<{ ok: boolean; status?: 403 | 503; error?: string }> {
  const isEnabled = (env.TURNSTILE_ENABLED ?? 'true').toLowerCase() !== 'false';
  if (!isEnabled) {
    return { ok: true };
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    return {
      ok: false,
      status: 503,
      error: 'Spam protection is enabled but TURNSTILE_SECRET_KEY is not configured.',
    };
  }

  const trimmed = (token ?? '').trim();
  if (!trimmed) {
    return {
      ok: false,
      status: 403,
      error: 'Please complete the security verification check.',
    };
  }

  const body = new URLSearchParams();
  body.set('secret', env.TURNSTILE_SECRET_KEY);
  body.set('response', trimmed);
  if (remoteIp) body.set('remoteip', remoteIp);

  try {
    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!response.ok) {
      return {
        ok: false,
        status: 503,
        error: 'Unable to verify security check right now. Please try again.',
      };
    }

    const result = (await response.json()) as TurnstileVerifyResponse;
    if (!result.success) {
      return {
        ok: false,
        status: 403,
        error: 'Security verification failed. Please retry the check and submit again.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 503,
      error: 'Security verification timed out or is unreachable. Please retry shortly.',
    };
  }
}
