import { type FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
import { DETAILED_INDUSTRIES } from '../data/industriesPageData';
import {
  countEmployerErrors,
  validateEmployerEnquiry,
} from '../lib/enquiryValidation';
import { isApiConfigured, isTurnstileConfigured } from '../config/runtime';
import { submitEmployerEnquiry } from '../services/enquiryService';
import { TurnstileWidget } from './TurnstileWidget';
import type {
  EmployerEnquiryPayload,
  EmployerFormErrors,
  EmploymentType,
  HiringCategory,
  HiringRequirementItem,
  HiringTimeline,
} from '../types/enquiries';

interface EmployerEnquiryFormProps {
  initialIndustry?: string;
}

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

let positionSeq = 1;
function createEmptyRequirement(): HiringRequirementItem {
  positionSeq += 1;
  return {
    id: `req-${Date.now()}-${positionSeq}`,
    jobTitle: '',
    vacancies: '1',
    experienceRequired: '',
    employmentType: 'Full-Time',
    jobLocation: '',
    hiringTimeline: 'Within 30 Days',
    jobDescription: '',
  };
}

function createInitialPayload(initialIndustry = ''): EmployerEnquiryPayload {
  return {
    contactPersonName: '',
    companyName: '',
    businessEmail: '',
    contactNumber: '',
    companyWebsite: '',
    industry: initialIndustry,
    hiringCategory: 'IT',
    requirements: [createEmptyRequirement()],
    additionalInformation: '',
  };
}

export function EmployerEnquiryForm({
  initialIndustry = '',
}: EmployerEnquiryFormProps) {
  const [payload, setPayload] = useState<EmployerEnquiryPayload>(() =>
    createInitialPayload(initialIndustry)
  );
  const [errors, setErrors] = useState<EmployerFormErrors>({});
  const apiConfigured = isApiConfigured();
  const turnstileRequired = apiConfigured && isTurnstileConfigured();
  const [validationState, setValidationState] = useState<
    'idle' | 'valid' | 'invalid' | 'submitted' | 'error'
  >('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  useEffect(() => {
    if (initialIndustry) {
      setPayload((prev) => ({ ...prev, industry: initialIndustry }));
    }
  }, [initialIndustry]);

  const updateTopField = <K extends keyof EmployerEnquiryPayload>(
    field: K,
    value: EmployerEnquiryPayload[K]
  ) => {
    setPayload((prev) => ({ ...prev, [field]: value }));
    setValidationState('idle');
    if (errors[field as keyof EmployerFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const updateRequirement = <K extends keyof HiringRequirementItem>(
    reqId: string,
    field: K,
    value: HiringRequirementItem[K]
  ) => {
    setPayload((prev) => ({
      ...prev,
      requirements: prev.requirements.map((item) =>
        item.id === reqId ? { ...item, [field]: value } : item
      ),
    }));
    setValidationState('idle');
    if (errors.requirements?.[reqId]?.[field as keyof typeof errors.requirements[string]]) {
      setErrors((prev) => {
        const currentPos = prev.requirements?.[reqId];
        if (!currentPos) return prev;
        const updatedPos = { ...currentPos, [field]: undefined };
        return {
          ...prev,
          requirements: {
            ...prev.requirements,
            [reqId]: updatedPos,
          },
        };
      });
    }
  };

  const addRequirement = () => {
    setPayload((prev) => ({
      ...prev,
      requirements: [...prev.requirements, createEmptyRequirement()],
    }));
    setValidationState('idle');
  };

  const removeRequirement = (reqId: string) => {
    setPayload((prev) => {
      if (prev.requirements.length <= 1) return prev;
      return {
        ...prev,
        requirements: prev.requirements.filter((item) => item.id !== reqId),
      };
    });
    setValidationState('idle');
  };

  const handleValidate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateEmployerEnquiry(payload);
    setErrors(nextErrors);
    setSubmitMessage('');
    if (countEmployerErrors(nextErrors) > 0) {
      setValidationState('invalid');
      return;
    }

    if (!apiConfigured) {
      setValidationState('valid');
      return;
    }

    if (turnstileRequired && !turnstileToken) {
      setValidationState('error');
      setSubmitMessage('Please complete the security verification check before submitting.');
      return;
    }

    setIsSubmitting(true);
    const result = await submitEmployerEnquiry(payload, turnstileToken);
    setIsSubmitting(false);

    if (result.status === 'submitted') {
      setReferenceId(result.referenceId);
      setValidationState('submitted');
      setPayload(createInitialPayload(''));
      setErrors({});
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    if (result.status === 'error') {
      if (result.fields) {
        const mapped: EmployerFormErrors = { ...errors };
        for (const [key, msg] of Object.entries(result.fields)) {
          if (key === 'contactPersonName') mapped.contactPersonName = msg;
          else if (key === 'companyName') mapped.companyName = msg;
          else if (key === 'businessEmail') mapped.businessEmail = msg;
          else if (key === 'contactNumber') mapped.contactNumber = msg;
          else if (key === 'companyWebsite') mapped.companyWebsite = msg;
          else if (key === 'industry') mapped.industry = msg;
        }
        setErrors(mapped);
      }
      setValidationState('error');
      setSubmitMessage(result.message);
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    setValidationState('valid');
  };

  const handleReset = () => {
    setPayload(createInitialPayload(''));
    setErrors({});
    setValidationState('idle');
    setSubmitMessage('');
    setReferenceId('');
    setTurnstileResetKey((k) => k + 1);
  };

  const totalErrors = countEmployerErrors(errors);

  return (
    <form onSubmit={handleValidate} noValidate className="space-y-8">
      {/* Honest Pending Backend Banner (shown only before Cloudflare API is connected) */}
      {!apiConfigured && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-lg border border-slate-200 bg-surface-50 px-4 py-3.5 text-xs sm:text-[13px] leading-relaxed text-ink-600"
        >
          <Info className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Backend submission integration is pending. You can enter multiple
            hiring requirements and validate all fields below, but enquiries are
            not transmitted or saved until your Cloudflare Worker API is
            connected.
          </span>
        </div>
      )}

      {validationState === 'invalid' && totalErrors > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Please review and correct the {totalErrors} highlighted{' '}
            {totalErrors === 1 ? 'field' : 'fields'} below.
          </span>
        </div>
      )}

      {validationState === 'error' && submitMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitMessage}</span>
        </div>
      )}

      {validationState === 'submitted' && referenceId && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Your hiring enquiry has been received. Reference ID:{' '}
            <strong className="font-semibold">{referenceId}</strong>. Our
            recruitment team will review your requirements and follow up.
          </span>
        </div>
      )}

      {validationState === 'valid' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            All organisation details and {payload.requirements.length} hiring{' '}
            {payload.requirements.length === 1 ? 'requirement' : 'requirements'}{' '}
            passed validation. No data has been submitted because backend
            integration is pending.
          </span>
        </div>
      )}

      {/* Organisation & Contact Details */}
      <fieldset className="space-y-5">
        <legend className="font-display text-lg font-bold text-navy-900 pb-3 border-b border-slate-200 w-full">
          01. Organisation &amp; Contact Details
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
          <div>
            <label
              htmlFor="emp-contact-name"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Contact Person Name <span className="text-red-600">*</span>
            </label>
            <input
              id="emp-contact-name"
              type="text"
              required
              autoComplete="name"
              value={payload.contactPersonName}
              onChange={(e) => updateTopField('contactPersonName', e.target.value)}
              aria-invalid={Boolean(errors.contactPersonName)}
              placeholder="Your full name"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.contactPersonName
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.contactPersonName && (
              <p className="mt-1.5 text-xs text-red-700">{errors.contactPersonName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-company-name"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Company Name <span className="text-red-600">*</span>
            </label>
            <input
              id="emp-company-name"
              type="text"
              required
              autoComplete="organization"
              value={payload.companyName}
              onChange={(e) => updateTopField('companyName', e.target.value)}
              aria-invalid={Boolean(errors.companyName)}
              placeholder="Organisation name"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.companyName
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.companyName && (
              <p className="mt-1.5 text-xs text-red-700">{errors.companyName}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="emp-email"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Business Email <span className="text-red-600">*</span>
            </label>
            <input
              id="emp-email"
              type="email"
              required
              autoComplete="email"
              value={payload.businessEmail}
              onChange={(e) => updateTopField('businessEmail', e.target.value)}
              aria-invalid={Boolean(errors.businessEmail)}
              placeholder="name@company.com"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.businessEmail
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.businessEmail && (
              <p className="mt-1.5 text-xs text-red-700">{errors.businessEmail}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-phone"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Contact Number <span className="text-red-600">*</span>
            </label>
            <input
              id="emp-phone"
              type="tel"
              required
              autoComplete="tel"
              value={payload.contactNumber}
              onChange={(e) => updateTopField('contactNumber', e.target.value)}
              aria-invalid={Boolean(errors.contactNumber)}
              placeholder="+00 00000 00000"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.contactNumber
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.contactNumber && (
              <p className="mt-1.5 text-xs text-red-700">{errors.contactNumber}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="emp-website"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Company Website{' '}
              <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <input
              id="emp-website"
              type="url"
              value={payload.companyWebsite}
              onChange={(e) => updateTopField('companyWebsite', e.target.value)}
              aria-invalid={Boolean(errors.companyWebsite)}
              placeholder="https://company.com"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.companyWebsite
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.companyWebsite && (
              <p className="mt-1.5 text-xs text-red-700">{errors.companyWebsite}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-industry"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Industry <span className="text-red-600">*</span>
            </label>
            <select
              id="emp-industry"
              required
              value={payload.industry}
              onChange={(e) => updateTopField('industry', e.target.value)}
              aria-invalid={Boolean(errors.industry)}
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 focus:outline-2 focus:outline-electric-600/25 ${
                errors.industry
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            >
              <option value="">Select industry</option>
              {DETAILED_INDUSTRIES.map((sector) => (
                <option key={sector.id} value={sector.name}>
                  {sector.name}
                </option>
              ))}
            </select>
            {errors.industry && (
              <p className="mt-1.5 text-xs text-red-700">{errors.industry}</p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-navy-900 mb-1.5">
              Hiring Category <span className="text-red-600">*</span>
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-slate-100 border border-slate-200">
              {HIRING_CATEGORIES.map((category) => {
                const active = payload.hiringCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => updateTopField('hiringCategory', category)}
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
        </div>
      </fieldset>

      {/* Multiple Hiring Requirements */}
      <fieldset className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <legend className="font-display text-lg font-bold text-navy-900">
            02. Hiring Requirements ({payload.requirements.length})
          </legend>
          <button
            type="button"
            onClick={addRequirement}
            className="inline-flex items-center gap-1.5 rounded-md border border-navy-900/20 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-navy-900 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Another Position
          </button>
        </div>

        <div className="space-y-6">
          {payload.requirements.map((req, index) => {
            const posErrors = errors.requirements?.[req.id] ?? {};
            return (
              <div
                key={req.id}
                className="rounded-xl border border-slate-200 bg-surface-50 p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
                  <span className="font-display text-sm font-semibold text-navy-900">
                    Position {index + 1}
                  </span>
                  {payload.requirements.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRequirement(req.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`pos-title-${req.id}`}
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Job Title / Position <span className="text-red-600">*</span>
                    </label>
                    <input
                      id={`pos-title-${req.id}`}
                      type="text"
                      required
                      value={req.jobTitle}
                      onChange={(e) =>
                        updateRequirement(req.id, 'jobTitle', e.target.value)
                      }
                      aria-invalid={Boolean(posErrors.jobTitle)}
                      placeholder="e.g., Senior Backend Engineer or Finance Controller"
                      className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                        posErrors.jobTitle
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {posErrors.jobTitle && (
                      <p className="mt-1.5 text-xs text-red-700">{posErrors.jobTitle}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`pos-vacancies-${req.id}`}
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Number of Vacancies <span className="text-red-600">*</span>
                    </label>
                    <input
                      id={`pos-vacancies-${req.id}`}
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={req.vacancies}
                      onChange={(e) =>
                        updateRequirement(req.id, 'vacancies', e.target.value)
                      }
                      aria-invalid={Boolean(posErrors.vacancies)}
                      className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 tabular-nums focus:outline-2 focus:outline-electric-600/25 ${
                        posErrors.vacancies
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {posErrors.vacancies && (
                      <p className="mt-1.5 text-xs text-red-700">{posErrors.vacancies}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label
                      htmlFor={`pos-exp-${req.id}`}
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Experience Required <span className="text-red-600">*</span>
                    </label>
                    <input
                      id={`pos-exp-${req.id}`}
                      type="text"
                      required
                      value={req.experienceRequired}
                      onChange={(e) =>
                        updateRequirement(req.id, 'experienceRequired', e.target.value)
                      }
                      aria-invalid={Boolean(posErrors.experienceRequired)}
                      placeholder="e.g., 3–6 years"
                      className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                        posErrors.experienceRequired
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {posErrors.experienceRequired && (
                      <p className="mt-1.5 text-xs text-red-700">
                        {posErrors.experienceRequired}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`pos-type-${req.id}`}
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Employment Type
                    </label>
                    <select
                      id={`pos-type-${req.id}`}
                      value={req.employmentType}
                      onChange={(e) =>
                        updateRequirement(
                          req.id,
                          'employmentType',
                          e.target.value as EmploymentType
                        )
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
                    >
                      {EMPLOYMENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`pos-loc-${req.id}`}
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Job Location <span className="text-red-600">*</span>
                    </label>
                    <input
                      id={`pos-loc-${req.id}`}
                      type="text"
                      required
                      value={req.jobLocation}
                      onChange={(e) =>
                        updateRequirement(req.id, 'jobLocation', e.target.value)
                      }
                      aria-invalid={Boolean(posErrors.jobLocation)}
                      placeholder="City / Hybrid / Remote"
                      className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                        posErrors.jobLocation
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {posErrors.jobLocation && (
                      <p className="mt-1.5 text-xs text-red-700">
                        {posErrors.jobLocation}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`pos-timeline-${req.id}`}
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Hiring Timeline
                    </label>
                    <select
                      id={`pos-timeline-${req.id}`}
                      value={req.hiringTimeline}
                      onChange={(e) =>
                        updateRequirement(
                          req.id,
                          'hiringTimeline',
                          e.target.value as HiringTimeline
                        )
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
                    >
                      {HIRING_TIMELINES.map((timeline) => (
                        <option key={timeline} value={timeline}>
                          {timeline}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`pos-desc-${req.id}`}
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Job Description / Requirements{' '}
                    <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id={`pos-desc-${req.id}`}
                    rows={3}
                    required
                    value={req.jobDescription}
                    onChange={(e) =>
                      updateRequirement(req.id, 'jobDescription', e.target.value)
                    }
                    aria-invalid={Boolean(posErrors.jobDescription)}
                    placeholder="Key responsibilities, required skills, domain background, or compensation range if available."
                    className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 resize-y ${
                      posErrors.jobDescription
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-300 focus:border-electric-600'
                    }`}
                  />
                  {posErrors.jobDescription && (
                    <p className="mt-1.5 text-xs text-red-700">
                      {posErrors.jobDescription}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </fieldset>

      {/* Additional Information */}
      <fieldset className="space-y-4">
        <legend className="font-display text-lg font-bold text-navy-900 pb-3 border-b border-slate-200 w-full">
          03. Additional Information
        </legend>

        <textarea
          id="emp-additional-info"
          rows={3}
          aria-label="Additional information"
          value={payload.additionalInformation}
          onChange={(e) =>
            updateTopField('additionalInformation', e.target.value)
          }
          placeholder="Any hiring context, preferred interview structure, or scheduling notes (optional)."
          className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25 resize-y"
        />
      </fieldset>

      {/* Turnstile Spam Protection (only rendered when site key is configured) */}
      {apiConfigured && (
        <TurnstileWidget
          onVerify={setTurnstileToken}
          resetKey={turnstileResetKey}
        />
      )}

      {/* Actions */}
      <div className="pt-2 flex flex-wrap items-center gap-3">
        {apiConfigured ? (
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-electric-500 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
          >
            {isSubmitting ? 'Submitting Enquiry…' : 'Submit Hiring Enquiry'}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Submit Hiring Enquiry (Pending Backend)
            </button>

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
            >
              Validate Enquiry
            </button>
          </>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[44px] px-3 py-2 text-sm font-medium text-ink-600 hover:text-navy-900 transition-colors cursor-pointer"
        >
          Clear Form
        </button>
      </div>
    </form>
  );
}
