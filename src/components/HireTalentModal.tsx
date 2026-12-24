import { type FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { DETAILED_INDUSTRIES } from '../data/industriesPageData';
import { isApiConfigured, isTurnstileConfigured } from '../config/runtime';
import {
  countEmployerErrors,
  validateEmployerEnquiry,
} from '../lib/enquiryValidation';
import {
  submitContactMessage,
  submitEmployerEnquiry,
} from '../services/enquiryService';
import type {
  EmployerFormErrors,
  EmploymentType,
  HiringCategory,
  HiringRequirementItem,
  HiringTimeline,
} from '../types/enquiries';
import { TurnstileWidget } from './TurnstileWidget';

interface HireTalentModalProps {
  isOpen: boolean;
  initialVertical?: string;
  initialIndustry?: string;
  onClose: () => void;
}

const VERTICAL_OPTIONS = [
  'Recruitment & Talent Acquisition Consulting',
  'Credence TA360 Platform Inquiry',
  'Both Consulting & TA360',
] as const;

const EMPLOYMENT_TYPES: EmploymentType[] = [
  'Full-Time',
  'Contract',
  'Permanent',
  'Project / Fixed-Term',
  'Internship',
];

const HIRING_TIMELINES: HiringTimeline[] = [
  'Immediate',
  'Within 30 Days',
  '1–3 Months',
  '3+ Months',
  'Flexible',
];

const HIRING_CATEGORIES: HiringCategory[] = ['IT', 'Non-IT', 'Both'];

const COMPANY_SIZE_OPTIONS = [
  '1–25 Employees',
  '26–100 Employees',
  '101–500 Employees',
  '501–1,000 Employees',
  '1,000+ Employees',
];

let modalReqSeq = 1;
function createModalRequirement(): HiringRequirementItem {
  modalReqSeq += 1;
  return {
    id: `modal-req-${Date.now()}-${modalReqSeq}`,
    jobTitle: '',
    vacancies: '1',
    experienceRequired: '',
    employmentType: 'Full-Time',
    jobLocation: '',
    hiringTimeline: 'Within 30 Days',
    jobDescription: '',
  };
}

interface ModalState {
  fullName: string;
  email: string;
  contactNumber: string;
  company: string;
  companyWebsite: string;
  vertical: string;
  industry: string;
  hiringCategory: HiringCategory;
  requirements: HiringRequirementItem[];
  additionalInformation: string;
  companySize: string;
  recruiterCount: string;
  ta360Details: string;
}

function createInitialModalState(
  initialVertical = '',
  initialIndustry = ''
): ModalState {
  return {
    fullName: '',
    email: '',
    contactNumber: '',
    company: '',
    companyWebsite: '',
    vertical: initialVertical || VERTICAL_OPTIONS[0],
    industry: initialIndustry,
    hiringCategory: 'IT',
    requirements: [createModalRequirement()],
    additionalInformation: '',
    companySize: '',
    recruiterCount: '',
    ta360Details: '',
  };
}

export function HireTalentModal({
  isOpen,
  initialVertical = '',
  initialIndustry = '',
  onClose,
}: HireTalentModalProps) {
  const apiConfigured = isApiConfigured();
  const turnstileRequired = apiConfigured && isTurnstileConfigured();

  const [form, setForm] = useState<ModalState>(() =>
    createInitialModalState(initialVertical, initialIndustry)
  );
  const [employerErrors, setEmployerErrors] = useState<EmployerFormErrors>({});
  const [ta360Errors, setTa360Errors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [previewReady, setPreviewReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const isTa360Mode = form.vertical === 'Credence TA360 Platform Inquiry';

  useEffect(() => {
    if (isOpen) {
      setSubmittedRef(null);
      setPreviewReady(false);
      setCopied(false);
      setError(null);
      setEmployerErrors({});
      setTa360Errors({});
      setTurnstileToken('');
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

  const updateRequirement = <K extends keyof HiringRequirementItem>(
    reqId: string,
    field: K,
    value: HiringRequirementItem[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      requirements: prev.requirements.map((item) =>
        item.id === reqId ? { ...item, [field]: value } : item
      ),
    }));
    if (employerErrors.requirements?.[reqId]?.[field as keyof typeof employerErrors.requirements[string]]) {
      setEmployerErrors((prev) => {
        const current = prev.requirements?.[reqId];
        if (!current) return prev;
        return {
          ...prev,
          requirements: {
            ...prev.requirements,
            [reqId]: { ...current, [field]: undefined },
          },
        };
      });
    }
  };

  const addRequirement = () => {
    setForm((prev) => ({
      ...prev,
      requirements: [...prev.requirements, createModalRequirement()],
    }));
  };

  const removeRequirement = (reqId: string) => {
    setForm((prev) => {
      if (prev.requirements.length <= 1) return prev;
      return {
        ...prev,
        requirements: prev.requirements.filter((item) => item.id !== reqId),
      };
    });
  };

  const formattedBrief = isTa360Mode
    ? [
        'Credence Bright Labs — Credence TA360 Platform Inquiry',
        `Name: ${form.fullName}`,
        `Work Email: ${form.email}`,
        `Contact Number: ${form.contactNumber}`,
        `Organisation: ${form.company}`,
        `Company Size: ${form.companySize || 'Not specified'}`,
        `Recruiter Team Size: ${form.recruiterCount || 'Not specified'}`,
        `Details: ${form.ta360Details}`,
      ].join('\n')
    : [
        'Credence Bright Labs — Hiring Inquiry Brief',
        `Name: ${form.fullName}`,
        `Work Email: ${form.email}`,
        `Contact Number: ${form.contactNumber}`,
        `Organisation: ${form.company}`,
        `Vertical: ${form.vertical}`,
        `Industry: ${form.industry || 'Not specified'}`,
        `Hiring Category: ${form.hiringCategory}`,
        ...form.requirements.map(
          (req, idx) =>
            `Position ${idx + 1}: ${req.jobTitle} | Vacancies: ${req.vacancies} | Experience: ${req.experienceRequired} | ${req.employmentType} | ${req.jobLocation} | Timeline: ${req.hiringTimeline}\n  Notes: ${req.jobDescription}`
        ),
        ...(form.additionalInformation.trim()
          ? [`Additional Notes: ${form.additionalInformation.trim()}`]
          : []),
      ].join('\n');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (isTa360Mode) {
      const nextErrors: Record<string, string> = {};
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const digits = form.contactNumber.replace(/\D/g, '');
      if (form.fullName.trim().length < 2) {
        nextErrors.fullName = 'Please enter your full name.';
      }
      if (!emailPattern.test(form.email.trim())) {
        nextErrors.businessEmail = 'Please enter a valid work email address.';
      }
      if (!/^[+\d()\s-]+$/.test(form.contactNumber.trim()) || digits.length < 7 || digits.length > 15) {
        nextErrors.phoneNumber = 'Enter a valid phone number (7 to 15 digits).';
      }
      if (form.company.trim().length < 2) {
        nextErrors.companyName = 'Please enter your organisation name.';
      }
      if (form.recruiterCount.trim() !== '') {
        const count = Number(form.recruiterCount);
        if (!Number.isInteger(count) || count < 0 || count > 100000) {
          nextErrors.recruiterCount = 'Enter a valid whole number of recruiters.';
        }
      }
      if (form.ta360Details.trim().length < 15) {
        nextErrors.message = 'Please share at least 15 characters on your TA360 goals.';
      }

      setTa360Errors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        setError('Please correct the highlighted fields below.');
        return;
      }

      if (!apiConfigured) {
        setPreviewReady(true);
        return;
      }

      if (turnstileRequired && !turnstileToken) {
        setError('Please complete the security verification check before submitting.');
        return;
      }

      setIsSubmitting(true);
      const result = await submitContactMessage(
        {
          fullName: form.fullName.trim(),
          businessEmail: form.email.trim(),
          phoneNumber: form.contactNumber.trim(),
          companyName: form.company.trim(),
          companySize: form.companySize.trim() || undefined,
          recruiterCount:
            form.recruiterCount.trim() !== '' ? Number(form.recruiterCount) : null,
          enquiryType: 'TA360',
          subject: `Credence TA360 Demo Enquiry — ${form.company.trim()}`,
          message: form.ta360Details.trim(),
        },
        turnstileToken
      );
      setIsSubmitting(false);

      if (result.status === 'submitted') {
        setSubmittedRef(result.referenceId);
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      if (result.status === 'error') {
        if (result.fields) setTa360Errors(result.fields);
        setError(result.message);
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      setPreviewReady(true);
      return;
    }

    // Employer Hiring Consulting (or Both Consulting & TA360)
    const combinedAdditional =
      form.vertical === 'Both Consulting & TA360'
        ? `[Also interested in Credence TA360 Platform]${form.additionalInformation.trim() ? ` ${form.additionalInformation.trim()}` : ''}`
        : form.additionalInformation;

    const employerPayload = {
      contactPersonName: form.fullName,
      companyName: form.company,
      businessEmail: form.email,
      contactNumber: form.contactNumber,
      companyWebsite: form.companyWebsite,
      industry: form.industry,
      hiringCategory: form.hiringCategory,
      requirements: form.requirements,
      additionalInformation: combinedAdditional,
    };

    const nextEmployerErrors = validateEmployerEnquiry(employerPayload);
    setEmployerErrors(nextEmployerErrors);
    if (countEmployerErrors(nextEmployerErrors) > 0) {
      setError('Please review and correct the highlighted hiring details below.');
      return;
    }

    if (!apiConfigured) {
      setPreviewReady(true);
      return;
    }

    if (turnstileRequired && !turnstileToken) {
      setError('Please complete the security verification check before submitting.');
      return;
    }

    setIsSubmitting(true);
    const result = await submitEmployerEnquiry(employerPayload, turnstileToken);
    setIsSubmitting(false);

    if (result.status === 'submitted') {
      setSubmittedRef(result.referenceId);
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    if (result.status === 'error') {
      setError(result.message);
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    setPreviewReady(true);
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
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-2xl border border-slate-200">
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div>
            <p className="text-xs font-medium text-electric-600">
              Credence Bright Labs
            </p>
            <h2
              id="hire-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-navy-900"
            >
              {isTa360Mode ? 'Request a Credence TA360 Demo' : 'Discuss Your Hiring Needs'}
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
          {submittedRef ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy-900">
                    Enquiry submitted securely
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">
                    Your {isTa360Mode ? 'Credence TA360 demo request' : 'hiring enquiry'} has been recorded.
                    Reference ID:{' '}
                    <strong className="font-mono text-navy-900">{submittedRef}</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setForm(createInitialModalState(initialVertical, initialIndustry));
                  }}
                  className="text-sm font-semibold text-electric-600 hover:text-navy-900 transition-colors cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : previewReady ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric-600/10 text-electric-600">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy-900">
                    Your structured brief is ready
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">
                    Backend submission integration is pending. Copy the structured brief below to
                    share directly with the Credence Bright Labs team.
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
                      Copy Brief
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewReady(false)}
                  className="text-sm font-medium text-ink-600 hover:text-navy-900 transition-colors cursor-pointer"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {!apiConfigured && (
                <div
                  role="note"
                  className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-surface-50 px-3.5 py-3 text-xs leading-relaxed text-ink-600"
                >
                  <Info className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Backend submission is pending configuration. You can validate your details and
                    generate a copyable brief below.
                  </span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Your name"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  />
                  {(employerErrors.contactPersonName || ta360Errors.fullName) && (
                    <p className="mt-1 text-xs text-red-700">
                      {employerErrors.contactPersonName || ta360Errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Work Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="name@company.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  />
                  {(employerErrors.businessEmail || ta360Errors.businessEmail) && (
                    <p className="mt-1 text-xs text-red-700">
                      {employerErrors.businessEmail || ta360Errors.businessEmail}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-phone"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Contact Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    required
                    value={form.contactNumber}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, contactNumber: e.target.value }))
                    }
                    placeholder="9535394456"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  />
                  {(employerErrors.contactNumber || ta360Errors.phoneNumber) && (
                    <p className="mt-1 text-xs text-red-700">
                      {employerErrors.contactNumber || ta360Errors.phoneNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-company"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Organisation Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="inquiry-company"
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
                    placeholder="Company or startup name"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  />
                  {(employerErrors.companyName || ta360Errors.companyName) && (
                    <p className="mt-1 text-xs text-red-700">
                      {employerErrors.companyName || ta360Errors.companyName}
                    </p>
                  )}
                </div>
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
                    onChange={(e) => {
                      setError(null);
                      setEmployerErrors({});
                      setTa360Errors({});
                      setForm((prev) => ({ ...prev, vertical: e.target.value }));
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                  >
                    {VERTICAL_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {!isTa360Mode ? (
                  <div>
                    <label
                      htmlFor="inquiry-industry"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Industry Sector <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="inquiry-industry"
                      value={form.industry}
                      onChange={(e) => setForm((prev) => ({ ...prev, industry: e.target.value }))}
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                    >
                      <option value="">Select an industry</option>
                      {DETAILED_INDUSTRIES.map((sector) => (
                        <option key={sector.id} value={sector.name}>
                          {sector.name}
                        </option>
                      ))}
                    </select>
                    {employerErrors.industry && (
                      <p className="mt-1 text-xs text-red-700">{employerErrors.industry}</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="inquiry-company-size"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Company Size
                    </label>
                    <select
                      id="inquiry-company-size"
                      value={form.companySize}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, companySize: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                    >
                      <option value="">Select organisation size</option>
                      {COMPANY_SIZE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {isTa360Mode ? (
                <>
                  <div>
                    <label
                      htmlFor="inquiry-recruiter-count"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Recruiter / TA Team Size{' '}
                      <span className="font-normal text-ink-500">(optional)</span>
                    </label>
                    <input
                      id="inquiry-recruiter-count"
                      type="number"
                      min={0}
                      max={100000}
                      value={form.recruiterCount}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, recruiterCount: e.target.value }))
                      }
                      placeholder="e.g., 8"
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                    />
                    {ta360Errors.recruiterCount && (
                      <p className="mt-1 text-xs text-red-700">{ta360Errors.recruiterCount}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-ta360-details"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      TA360 Platform Requirements <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="inquiry-ta360-details"
                      rows={4}
                      required
                      value={form.ta360Details}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, ta360Details: e.target.value }))
                      }
                      placeholder="Describe your recruitment workflow, team size, and Credence TA360 demonstration goals."
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20 resize-y"
                    />
                    {ta360Errors.message && (
                      <p className="mt-1 text-xs text-red-700">{ta360Errors.message}</p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-semibold text-navy-900 mb-1.5">
                        Hiring Category <span className="text-red-600">*</span>
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-slate-100 border border-slate-200">
                        {HIRING_CATEGORIES.map((category) => {
                          const active = form.hiringCategory === category;
                          return (
                            <button
                              key={category}
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({ ...prev, hiringCategory: category }))
                              }
                              aria-pressed={active}
                              className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                                active
                                  ? 'bg-navy-900 text-white'
                                  : 'text-ink-600 hover:text-navy-900'
                              }`}
                            >
                              {category}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-website"
                        className="block text-xs font-semibold text-navy-900 mb-1.5"
                      >
                        Company Website{' '}
                        <span className="font-normal text-ink-500">(optional)</span>
                      </label>
                      <input
                        id="inquiry-website"
                        type="url"
                        value={form.companyWebsite}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, companyWebsite: e.target.value }))
                        }
                        placeholder="https://company.com"
                        className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
                      />
                      {employerErrors.companyWebsite && (
                        <p className="mt-1 text-xs text-red-700">
                          {employerErrors.companyWebsite}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Multiple Positions */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy-900">
                        Positions Required ({form.requirements.length})
                      </p>
                      <button
                        type="button"
                        onClick={addRequirement}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:border-navy-900 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add Position
                      </button>
                    </div>

                    {form.requirements.map((req, index) => {
                      const posErr = employerErrors.requirements?.[req.id] ?? {};
                      return (
                        <div
                          key={req.id}
                          className="rounded-lg border border-slate-200 bg-surface-50 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-navy-900">
                              Position {index + 1}
                            </span>
                            {form.requirements.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeRequirement(req.id)}
                                className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                              <input
                                type="text"
                                aria-label={`Position ${index + 1} job title`}
                                placeholder="Job Title * (e.g., Senior Backend Engineer)"
                                value={req.jobTitle}
                                onChange={(e) =>
                                  updateRequirement(req.id, 'jobTitle', e.target.value)
                                }
                                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900"
                              />
                              {posErr.jobTitle && (
                                <p className="mt-1 text-[11px] text-red-700">{posErr.jobTitle}</p>
                              )}
                            </div>

                            <div>
                              <input
                                type="number"
                                min={1}
                                aria-label={`Position ${index + 1} vacancies`}
                                placeholder="Vacancies *"
                                value={req.vacancies}
                                onChange={(e) =>
                                  updateRequirement(req.id, 'vacancies', e.target.value)
                                }
                                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900 tabular-nums"
                              />
                              {posErr.vacancies && (
                                <p className="mt-1 text-[11px] text-red-700">{posErr.vacancies}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <input
                                type="text"
                                aria-label={`Position ${index + 1} experience`}
                                placeholder="Experience * (e.g., 3–6 years)"
                                value={req.experienceRequired}
                                onChange={(e) =>
                                  updateRequirement(req.id, 'experienceRequired', e.target.value)
                                }
                                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900"
                              />
                              {posErr.experienceRequired && (
                                <p className="mt-1 text-[11px] text-red-700">
                                  {posErr.experienceRequired}
                                </p>
                              )}
                            </div>

                            <div>
                              <input
                                type="text"
                                aria-label={`Position ${index + 1} location`}
                                placeholder="Location * (City / Hybrid / Remote)"
                                value={req.jobLocation}
                                onChange={(e) =>
                                  updateRequirement(req.id, 'jobLocation', e.target.value)
                                }
                                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900"
                              />
                              {posErr.jobLocation && (
                                <p className="mt-1 text-[11px] text-red-700">{posErr.jobLocation}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <select
                              aria-label={`Position ${index + 1} employment type`}
                              value={req.employmentType}
                              onChange={(e) =>
                                updateRequirement(
                                  req.id,
                                  'employmentType',
                                  e.target.value as EmploymentType
                                )
                              }
                              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900"
                            >
                              {EMPLOYMENT_TYPES.map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label={`Position ${index + 1} hiring timeline`}
                              value={req.hiringTimeline}
                              onChange={(e) =>
                                updateRequirement(
                                  req.id,
                                  'hiringTimeline',
                                  e.target.value as HiringTimeline
                                )
                              }
                              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900"
                            >
                              {HIRING_TIMELINES.map((timeline) => (
                                <option key={timeline} value={timeline}>
                                  {timeline}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <textarea
                              rows={2}
                              aria-label={`Position ${index + 1} job description`}
                              placeholder="Key skills, responsibilities & role notes * (min 15 chars)"
                              value={req.jobDescription}
                              onChange={(e) =>
                                updateRequirement(req.id, 'jobDescription', e.target.value)
                              }
                              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-navy-900 resize-y"
                            />
                            {posErr.jobDescription && (
                              <p className="mt-1 text-[11px] text-red-700">
                                {posErr.jobDescription}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-additional"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Additional Notes{' '}
                      <span className="font-normal text-ink-500">(optional)</span>
                    </label>
                    <textarea
                      id="inquiry-additional"
                      rows={2}
                      value={form.additionalInformation}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          additionalInformation: e.target.value,
                        }))
                      }
                      placeholder="Interview timeline or engagement preferences"
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20 resize-y"
                    />
                  </div>
                </>
              )}

              {apiConfigured && (
                <TurnstileWidget
                  onVerify={setTurnstileToken}
                  resetKey={turnstileResetKey}
                />
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-ink-500">
                  {apiConfigured
                    ? 'Submits securely to the Credence Bright Labs API.'
                    : 'Generates a structured brief ready to copy.'}
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-electric-500 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
                >
                  {apiConfigured
                    ? isSubmitting
                      ? 'Submitting Enquiry…'
                      : isTa360Mode
                        ? 'Submit TA360 Enquiry'
                        : 'Submit Hiring Enquiry'
                    : 'Prepare Brief'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
