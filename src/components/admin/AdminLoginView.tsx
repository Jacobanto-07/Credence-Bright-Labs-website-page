import { type FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  Info,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '../BrandMark';

interface AdminLoginViewProps {
  apiConfigured: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onOpenDemoPreview: () => void;
  onNavigateHome: () => void;
}

/**
 * Internal Administrator Sign-In screen.
 * - Zero hardcoded credentials.
 * - Zero public registration flow.
 * - Never simulates authentication when the backend API is unconfigured.
 */
export function AdminLoginView({
  apiConfigured,
  onLogin,
  onOpenDemoPreview,
  onNavigateHome,
}: AdminLoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!apiConfigured) {
      setError(
        'Cloudflare Workers authentication is not configured yet. Sign-in is disabled until your API URL is connected.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setError('Enter both your administrator email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await onLogin(email.trim(), password);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand / Security Architecture Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-12 border-r border-white/10 ta360-grid-bg text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-20 h-96 w-96 rounded-full bg-electric-600/20 blur-3xl"
        />

        <div className="relative z-10">
          <BrandMark tone="light" />
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-blue-300/90">
            Internal Operations Console
          </p>
          <h1 className="mt-4 font-display text-3xl xl:text-4xl font-bold leading-[1.15] tracking-[-0.02em] text-white">
            Secure Recruitment &amp; Enquiry Management.
          </h1>
          <p className="mt-4 text-sm leading-[1.7] text-slate-300 max-w-sm">
            Dedicated internal portal for managing Credence Bright Labs employer
            enquiries, candidate submissions, TA360 product requests, general
            messages, and active job vacancies.
          </p>
        </div>

        <div className="relative z-10 space-y-4 pt-8 border-t border-white/12 text-xs text-slate-300">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-electric-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Role-based access control ready (<strong className="text-white">super_admin</strong>,{' '}
              <strong className="text-white">recruiter</strong>,{' '}
              <strong className="text-white">viewer</strong>).
            </span>
          </div>
          <div className="flex items-start gap-3">
            <Lock className="h-4 w-4 text-electric-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              No hardcoded credentials, no public registration, and no passwords or
              candidate data stored in browser local storage.
            </span>
          </div>
        </div>
      </div>

      {/* Right Sign-In Card */}
      <div className="flex-1 lg:col-span-7 flex flex-col justify-between bg-surface-50 px-5 sm:px-10 py-8">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <BrandMark tone="dark" />
          </div>
          <button
            type="button"
            onClick={onNavigateHome}
            className="ml-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-ink-600 hover:text-navy-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Website
          </button>
        </div>

        <div className="mx-auto w-full max-w-md py-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 shadow-[0_12px_40px_rgba(10,25,50,0.06)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold text-navy-900 tracking-[-0.015em]">
              Administrator Sign In
            </h2>
            <p className="mt-2 text-sm text-ink-600 leading-relaxed">
              Authorized Credence Bright Labs staff only. Accounts are provisioned
              internally by a super administrator.
            </p>

            {!apiConfigured && (
              <div
                role="note"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950"
              >
                <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Authentication backend pending configuration. Set{' '}
                  <code className="font-mono text-[11px] bg-amber-100 px-1 rounded">
                    VITE_API_BASE_URL
                  </code>{' '}
                  once your Cloudflare Workers auth API is live.
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-900"
              >
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-login-email"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="username"
                  disabled={!apiConfigured || submitting}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@credencebrightlabs.in"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-login-password"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  disabled={!apiConfigured || submitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                disabled={!apiConfigured || submitting}
                className="w-full inline-flex items-center justify-center rounded-md bg-electric-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-500 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
              >
                {!apiConfigured
                  ? 'Sign In (Pending Backend Auth)'
                  : submitting
                    ? 'Verifying Credentials…'
                    : 'Sign In'}
              </button>
            </form>

            {/* Unauthenticated UI-only preview option when backend is not configured */}
            {!apiConfigured && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <p className="text-[11px] leading-relaxed text-ink-500 mb-3">
                  Want to inspect the internal dashboard layout before connecting
                  Cloudflare Workers? Open a clearly labelled, read-only preview
                  using fictional sample data. This does{' '}
                  <strong className="text-navy-900">not</strong> sign you in.
                </p>
                <button
                  type="button"
                  onClick={onOpenDemoPreview}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-surface-50 px-4 py-2.5 text-xs font-semibold text-navy-900 hover:border-navy-900 hover:bg-white transition-colors cursor-pointer"
                >
                  <Eye className="h-4 w-4 text-electric-600" aria-hidden="true" />
                  Preview Dashboard Layout (Demo Data)
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-ink-500">
          Credence Bright Labs · Internal portal separate from Credence TA360 SaaS
        </p>
      </div>
    </div>
  );
}
