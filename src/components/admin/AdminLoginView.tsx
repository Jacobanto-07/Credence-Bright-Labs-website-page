import {
  ArrowLeft,
  ExternalLink,
  Eye,
  Info,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '../BrandMark';

interface AdminLoginViewProps {
  onOpenDemoPreview: () => void;
  onNavigateHome: () => void;
}

/**
 * Standalone Internal Staff Portal entry view.
 * Operates as a standalone informational portal with zero backend API dependency.
 */
export function AdminLoginView({
  onOpenDemoPreview,
  onNavigateHome,
}: AdminLoginViewProps) {
  return (
    <div className="min-h-screen bg-navy-950 flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand / Architecture Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-12 border-r border-white/10 ta360-grid-bg text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-20 h-96 w-96 rounded-full bg-electric-600/20 blur-3xl"
        />

        <div className="relative z-10">
          <BrandMark tone="light" />
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-blue-300/90">
            Internal Operations Preview
          </p>
          <h1 className="mt-4 font-display text-3xl xl:text-4xl font-bold leading-[1.15] tracking-[-0.02em] text-white">
            Credence Bright Labs — Staff Portal.
          </h1>
          <p className="mt-4 text-sm leading-[1.7] text-slate-300 max-w-sm">
            The corporate website runs in standalone informational mode without
            an attached backend API. Active recruitment delivery and ATS
            workflows run on Credence TA360.
          </p>
        </div>

        <div className="relative z-10 space-y-4 pt-8 border-t border-white/12 text-xs text-slate-300">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-electric-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Separate from the live <strong className="text-white">Credence TA360</strong> SaaS platform and environment.
            </span>
          </div>
          <div className="flex items-start gap-3">
            <Lock className="h-4 w-4 text-electric-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              No credentials, candidate profiles, or private files are stored in browser storage.
            </span>
          </div>
        </div>
      </div>

      {/* Right Informational Card */}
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
              Internal Staff Portal
            </h2>
            <p className="mt-2 text-sm text-ink-600 leading-relaxed">
              This corporate website operates without a backend API. Staff
              sign-in and live enquiry databases are currently disabled.
            </p>

            <div
              role="note"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-3 text-xs leading-relaxed text-navy-900"
            >
              <Info className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                For live recruitment operations, access the dedicated{' '}
                <strong>Credence TA360</strong> workspace below, or open the
                read-only layout preview using fictional sample data.
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <a
                href="https://ta360.credencebrightlabs.in/login"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-500"
              >
                <span>Open Credence TA360 Login</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenDemoPreview}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-surface-50 px-4 py-2.5 text-xs font-semibold text-navy-900 hover:border-navy-900 hover:bg-white transition-colors cursor-pointer"
              >
                <Eye className="h-4 w-4 text-electric-600" aria-hidden="true" />
                Preview Dashboard Layout (Demo Data)
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-ink-500">
          Credence Bright Labs · Corporate informational site (standalone mode)
        </p>
      </div>
    </div>
  );
}
