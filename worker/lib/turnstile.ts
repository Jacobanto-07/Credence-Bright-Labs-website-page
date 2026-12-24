import type { WorkerEnv } from '../types';

interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Fails closed whenever Turnstile is enabled (default true unless explicitly "false").
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp: string | null,
  env: WorkerEnv
): Promise<{ ok: boolean; error?: string }> {
  const isEnabled = (env.TURNSTILE_ENABLED ?? 'true').toLowerCase() !== 'false';
  if (!isEnabled) {
    return { ok: true };
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    return {
      ok: false,
      error: 'Spam protection is enabled but TURNSTILE_SECRET_KEY is not configured.',
    };
  }

  const trimmed = (token ?? '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Please complete the security verification check.' };
  }

  const body = new URLSearchParams();
  body.set('secret', env.TURNSTILE_SECRET_KEY);
  body.set('response', trimmed);
  if (remoteIp) body.set('remoteip', remoteIp);

  const response = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    }
  );

  if (!response.ok) {
    return { ok: false, error: 'Unable to verify security check right now.' };
  }

  const result = (await response.json()) as TurnstileVerifyResponse;
  if (!result.success) {
    return {
      ok: false,
      error: 'Security verification failed. Please retry the check and submit again.',
    };
  }

  return { ok: true };
}
