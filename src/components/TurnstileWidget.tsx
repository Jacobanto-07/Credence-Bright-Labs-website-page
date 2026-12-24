import { useEffect, useRef, useState } from 'react';
import { isTurnstileConfigured, TURNSTILE_SITE_KEY } from '../config/runtime';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    }
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_ID = 'cf-turnstile-script';
let scriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          scriptPromise = null;
          reject(new Error('Failed to load Turnstile'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Failed to load Turnstile'));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  resetKey?: number;
  theme?: 'light' | 'dark' | 'auto';
}

/**
 * Renders Cloudflare Turnstile only when VITE_TURNSTILE_SITE_KEY is configured.
 * Renders nothing when unconfigured so the app stays clean before Cloudflare setup.
 */
export function TurnstileWidget({
  onVerify,
  onExpire,
  resetKey = 0,
  theme = 'light',
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const [widgetError, setWidgetError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  onVerifyRef.current = onVerify;
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!isTurnstileConfigured() || !containerRef.current) return;

    let cancelled = false;
    setWidgetError(null);

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        if (widgetIdRef.current) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme,
          callback: (token) => {
            setWidgetError(null);
            onVerifyRef.current(token);
          },
          'expired-callback': () => {
            onVerifyRef.current('');
            onExpireRef.current?.();
          },
          'error-callback': () => {
            onVerifyRef.current('');
            setWidgetError('Security verification could not complete. Please retry.');
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          onVerifyRef.current('');
          setWidgetError(
            'Security verification widget failed to load. Check network or content blockers and retry.'
          );
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup race if script was detached.
        }
        widgetIdRef.current = null;
      }
    };
  }, [theme, reloadNonce]);

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      onVerifyRef.current('');
      setWidgetError(null);
    }
  }, [resetKey]);

  if (!isTurnstileConfigured()) return null;

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="min-h-[65px]" />
      {widgetError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950"
        >
          <span>{widgetError}</span>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="font-semibold underline underline-offset-2 hover:text-navy-900 cursor-pointer"
          >
            Retry Check
          </button>
        </div>
      )}
    </div>
  );
}
