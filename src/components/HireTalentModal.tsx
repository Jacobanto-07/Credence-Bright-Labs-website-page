import { FormEvent, useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { DETAILED_INDUSTRIES } from '../data/industriesPageData';

interface HireTalentModalProps {
  isOpen: boolean;
  initialVertical?: string;
  initialIndustry?: string;
  onClose: () => void;
}

interface InquiryFormState {
  fullName: string;
  email: string;
  company: string;
  vertical: string;
  industry: string;
  details: string;
}

const VERTICAL_OPTIONS = [
  'Recruitment & Talent Acquisition Consulting',
  'Credence TA360 Platform Inquiry',
  'Both Consulting & TA360',
];

export function HireTalentModal({
  isOpen,
  initialVertical = '',
  initialIndustry = '',
  onClose,
}: HireTalentModalProps) {
  const [form, setForm] = useState<InquiryFormState>({
    fullName: '',
    email: '',
    company: '',
    vertical: VERTICAL_OPTIONS[0],
    industry: '',
    details: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setCopied(false);
      setError(null);
      setForm((prev) => ({
        ...prev,
        vertical: initialVertical || VERTICAL_OPTIONS[0],
        industry: initialIndustry || prev.industry,
      }));
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, initialVertical, initialIndustry]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formattedBrief = [
    'Credence Bright Labs — Hiring Inquiry Brief',
    `Name: ${form.fullName}`,
    `Work Email: ${form.email}`,
    `Organisation: ${form.company}`,
    `Vertical: ${form.vertical}`,
    `Industry: ${form.industry || 'Not specified'}`,
    `Requirements: ${form.details}`,
  ].join('\n');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!emailPattern.test(form.email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!form.company.trim()) {
      setError('Please enter your organisation name.');
      return;
    }
    if (!form.details.trim() || form.details.trim().length < 10) {
      setError('Please share a brief summary of your hiring needs.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-navy-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-2xl border border-slate-200">
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-electric-600">
              Credence Bright Labs
            </p>
            <h2
              id="hire-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-navy-900"
            >
              Discuss Your Hiring Needs
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry form"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-500 hover:bg-surface-100 hover:text-navy-900 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-electric-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 sm:px-8 py-6">
          {submitted ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric-600/10 text-electric-600">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy-900">
                    Your hiring brief is ready
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">
                    This website preview stores no server-side submissions.
                    Copy the structured brief below to share directly with the
                    Credence Bright Labs team once your contact endpoint is wired.
                  </p>
                </div>
              </div>

              <pre className="whitespace-pre-wrap rounded-lg bg-surface-50 border border-slate-200 p-4 text-xs leading-relaxed text-navy-900 font-sans">
                {formattedBrief}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-2 rounded-md bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-500 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Brief Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Hiring Brief
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-sm font-medium text-ink-600 hover:text-navy-900 transition-colors cursor-pointer"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    placeholder="Your name"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Work Email
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="name@company.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-company"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Organisation Name
                </label>
                <input
                  id="inquiry-company"
                  type="text"
                  required
                  value={form.company}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, company: e.target.value }))
                  }
                  placeholder="Company or startup name"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-vertical"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    How Can We Help?
                  </label>
                  <select
                    id="inquiry-vertical"
                    value={form.vertical}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, vertical: e.target.value }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  >
                    {VERTICAL_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-industry"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Industry Sector
                  </label>
                  <select
                    id="inquiry-industry"
                    value={form.industry}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, industry: e.target.value }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  >
                    <option value="">Select an industry</option>
                    {DETAILED_INDUSTRIES.map((sector) => (
                      <option key={sector.id} value={sector.name}>
                        {sector.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-details"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Hiring Requirements
                </label>
                <textarea
                  id="inquiry-details"
                  rows={4}
                  required
                  value={form.details}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, details: e.target.value }))
                  }
                  placeholder="Outline the roles, team size, locations, or Credence TA360 goals you would like to discuss."
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20 resize-y"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-ink-500">
                  Generates a structured hiring brief ready to share.
                </p>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-electric-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
                >
                  Prepare Hiring Brief
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
