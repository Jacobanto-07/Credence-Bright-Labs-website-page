import { type FormEvent, useState } from 'react';
import { AlertCircle, Briefcase, CheckCircle2, Info, ShieldCheck, X } from 'lucide-react';
import { DETAILED_INDUSTRIES } from '../data/industriesPageData';
import { validateCandidateSubmission } from '../lib/enquiryValidation';
import { FUNCTIONAL_AREA_OPTIONS } from '../lib/jobFilters';
import { isApiConfigured, isTurnstileConfigured } from '../config/runtime';
import { submitCandidateProfile } from '../services/enquiryService';
import type {
  CandidateFormErrors,
  CandidateSubmissionPayload,
  NoticePeriodOption,
} from '../types/enquiries';
import type { JobVacancy } from '../types/jobs';
import { ResumeDropzone } from './ResumeDropzone';
import { TurnstileWidget } from './TurnstileWidget';

const NOTICE_PERIOD_OPTIONS: NoticePeriodOption[] = [
  'Immediate / Serving Notice',
  '15 Days or Less',
  '30 Days',
  '60 Days',
  '90 Days',
  'More Than 90 Days',
];

const INITIAL_CANDIDATE_STATE: CandidateSubmissionPayload = {
  fullName: '',
  email: '',
  mobileNumber: '',
  currentLocation: '',
  preferredJobLocation: '',
  currentIndustry: '',
  preferredIndustry: '',
  functionalArea: '',
  currentDesignation: '',
  totalExperience: '',
  currentCtc: '',
  expectedCtc: '',
  noticePeriod: '30 Days',
  resumeFile: null,
};

interface CandidateEnquiryFormProps {
  selectedVacancy?: JobVacancy | null;
  onClearSelectedVacancy?: () => void;
}

export function CandidateEnquiryForm({
  selectedVacancy,
  onClearSelectedVacancy,
}: CandidateEnquiryFormProps = {}) {
  // Strictly held in memory — never persisted to localStorage or sessionStorage
  const [payload, setPayload] = useState<CandidateSubmissionPayload>(
    INITIAL_CANDIDATE_STATE
  );
  const [errors, setErrors] = useState<CandidateFormErrors>({});
  const apiConfigured = isApiConfigured();
  const turnstileRequired = apiConfigured && isTurnstileConfigured();
  const [validationState, setValidationState] = useState<
    'idle' | 'valid' | 'invalid' | 'submitted' | 'error'
  >('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitMessage, setSubmitMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const updateField = <K extends keyof CandidateSubmissionPayload>(
    field: K,
    value: CandidateSubmissionPayload[K]
  ) => {
    setPayload((prev) => ({ ...prev, [field]: value }));
    setValidationState('idle');
    if (errors[field as keyof CandidateFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleResumeSelect = (file: File | null, validationError?: string) => {
    setPayload((prev) => ({ ...prev, resumeFile: file }));
    setErrors((prev) => ({ ...prev, resumeFile: validationError }));
    setValidationState('idle');
  };

  const handleValidate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateCandidateSubmission(payload);
    setErrors(nextErrors);
    setSubmitMessage('');
    if (Object.keys(nextErrors).length > 0) {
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
    setUploadProgress(0);
    const result = await submitCandidateProfile(
      payload,
      (percent) => setUploadProgress(percent),
      selectedVacancy?.id,
      turnstileToken
    );
    setIsSubmitting(false);

    if (result.status === 'submitted') {
      setReferenceId(result.referenceId);
      setValidationState('submitted');
      setPayload(INITIAL_CANDIDATE_STATE);
      setErrors({});
      setUploadProgress(null);
      setTurnstileResetKey((k) => k + 1);
      onClearSelectedVacancy?.();
      return;
    }

    setUploadProgress(null);
    if (result.status === 'error') {
      if (result.fields) {
        setErrors((prev) => ({
          ...prev,
          ...(result.fields as CandidateFormErrors),
        }));
      }
      setValidationState('error');
      setSubmitMessage(result.message);
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    setValidationState('valid');
  };

  const handleReset = () => {
    setPayload(INITIAL_CANDIDATE_STATE);
    setErrors({});
    setValidationState('idle');
    setUploadProgress(null);
    setSubmitMessage('');
    setReferenceId('');
    setTurnstileResetKey((k) => k + 1);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <form onSubmit={handleValidate} noValidate className="space-y-8">
      {/* Honest Pending Backend & Privacy Banner (shown only before Cloudflare API is connected) */}
      {!apiConfigured && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-lg border border-slate-200 bg-surface-50 px-4 py-3.5 text-xs sm:text-[13px] leading-relaxed text-ink-600"
        >
          <Info className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Backend submission and private resume storage integration are pending.
            You can validate your profile and resume attachment below; nothing is
            transmitted or stored in your browser.
          </span>
        </div>
      )}

      {selectedVacancy && (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-electric-600/30 bg-electric-50/70 px-4 py-3.5">
          <div className="flex items-start gap-3 min-w-0">
            <Briefcase className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-electric-600">
                Applying for active role
              </p>
              <p className="text-sm font-bold text-navy-900 truncate">
                {selectedVacancy.title}
              </p>
              <p className="text-xs text-ink-600">
                {selectedVacancy.industry} · {selectedVacancy.location}
              </p>
            </div>
          </div>
          {onClearSelectedVacancy && (
            <button
              type="button"
              onClick={onClearSelectedVacancy}
              aria-label="Remove selected vacancy"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-500 hover:bg-white hover:text-navy-900 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {validationState === 'invalid' && errorCount > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Please correct the {errorCount} highlighted{' '}
            {errorCount === 1 ? 'field' : 'fields'} below before proceeding.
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
            Your profile and resume have been received securely. Reference ID:{' '}
            <strong className="font-semibold">{referenceId}</strong>. Our
            recruitment team will review your background against relevant roles.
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
            Your profile details and attached resume passed validation. No data
            has been uploaded or saved because backend integration is pending.
          </span>
        </div>
      )}

      {/* Personal & Contact Information */}
      <fieldset className="space-y-5">
        <legend className="font-display text-lg font-bold text-navy-900 pb-3 border-b border-slate-200 w-full">
          01. Personal &amp; Contact Information
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
          <div>
            <label
              htmlFor="cand-full-name"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-full-name"
              type="text"
              required
              autoComplete="name"
              value={payload.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              placeholder="Your full name"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.fullName
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-red-700">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cand-email"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-email"
              type="email"
              required
              autoComplete="email"
              value={payload.email}
              onChange={(e) => updateField('email', e.target.value)}
              aria-invalid={Boolean(errors.email)}
              placeholder="you@example.com"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.email
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-700">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cand-mobile"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Mobile Number <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-mobile"
              type="tel"
              required
              autoComplete="tel"
              value={payload.mobileNumber}
              onChange={(e) => updateField('mobileNumber', e.target.value)}
              aria-invalid={Boolean(errors.mobileNumber)}
              placeholder="+00 00000 00000"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.mobileNumber
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.mobileNumber && (
              <p className="mt-1.5 text-xs text-red-700">{errors.mobileNumber}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="cand-current-location"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Current Location <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-current-location"
              type="text"
              required
              value={payload.currentLocation}
              onChange={(e) => updateField('currentLocation', e.target.value)}
              aria-invalid={Boolean(errors.currentLocation)}
              placeholder="Current city / region"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.currentLocation
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.currentLocation && (
              <p className="mt-1.5 text-xs text-red-700">{errors.currentLocation}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cand-preferred-location"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Preferred Location <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-preferred-location"
              type="text"
              required
              value={payload.preferredJobLocation}
              onChange={(e) =>
                updateField('preferredJobLocation', e.target.value)
              }
              aria-invalid={Boolean(errors.preferredJobLocation)}
              placeholder="Preferred city / Hybrid / Remote"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.preferredJobLocation
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.preferredJobLocation && (
              <p className="mt-1.5 text-xs text-red-700">
                {errors.preferredJobLocation}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Experience & Preferences */}
      <fieldset className="space-y-5">
        <legend className="font-display text-lg font-bold text-navy-900 pb-3 border-b border-slate-200 w-full">
          02. Professional Background &amp; Preferences
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
          <div>
            <label
              htmlFor="cand-current-industry"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Current Industry <span className="text-red-600">*</span>
            </label>
            <select
              id="cand-current-industry"
              required
              value={payload.currentIndustry}
              onChange={(e) => updateField('currentIndustry', e.target.value)}
              aria-invalid={Boolean(errors.currentIndustry)}
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 focus:outline-2 focus:outline-electric-600/25 ${
                errors.currentIndustry
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            >
              <option value="">Select current industry</option>
              {DETAILED_INDUSTRIES.map((sector) => (
                <option key={sector.id} value={sector.name}>
                  {sector.name}
                </option>
              ))}
            </select>
            {errors.currentIndustry && (
              <p className="mt-1.5 text-xs text-red-700">{errors.currentIndustry}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cand-preferred-industry"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Industry Preference <span className="text-red-600">*</span>
            </label>
            <select
              id="cand-preferred-industry"
              required
              value={payload.preferredIndustry}
              onChange={(e) => updateField('preferredIndustry', e.target.value)}
              aria-invalid={Boolean(errors.preferredIndustry)}
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 focus:outline-2 focus:outline-electric-600/25 ${
                errors.preferredIndustry
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            >
              <option value="">Select preferred industry</option>
              {DETAILED_INDUSTRIES.map((sector) => (
                <option key={sector.id} value={sector.name}>
                  {sector.name}
                </option>
              ))}
            </select>
            {errors.preferredIndustry && (
              <p className="mt-1.5 text-xs text-red-700">
                {errors.preferredIndustry}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="cand-functional-area"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Functional Area <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-functional-area"
              type="text"
              list="functional-area-suggestions"
              required
              value={payload.functionalArea}
              onChange={(e) => updateField('functionalArea', e.target.value)}
              aria-invalid={Boolean(errors.functionalArea)}
              placeholder="e.g., Software Engineering, Finance, Sales"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.functionalArea
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            <datalist id="functional-area-suggestions">
              {FUNCTIONAL_AREA_OPTIONS.map((area) => (
                <option key={area} value={area} />
              ))}
            </datalist>
            {errors.functionalArea && (
              <p className="mt-1.5 text-xs text-red-700">{errors.functionalArea}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cand-designation"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Current Designation <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-designation"
              type="text"
              required
              value={payload.currentDesignation}
              onChange={(e) => updateField('currentDesignation', e.target.value)}
              aria-invalid={Boolean(errors.currentDesignation)}
              placeholder="Current role title"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.currentDesignation
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.currentDesignation && (
              <p className="mt-1.5 text-xs text-red-700">
                {errors.currentDesignation}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cand-experience"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Total Experience <span className="text-red-600">*</span>
            </label>
            <input
              id="cand-experience"
              type="text"
              required
              value={payload.totalExperience}
              onChange={(e) => updateField('totalExperience', e.target.value)}
              aria-invalid={Boolean(errors.totalExperience)}
              placeholder="e.g., 4 years"
              className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-2 focus:outline-electric-600/25 ${
                errors.totalExperience
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.totalExperience && (
              <p className="mt-1.5 text-xs text-red-700">{errors.totalExperience}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="cand-current-ctc"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Current Salary / CTC{' '}
              <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <input
              id="cand-current-ctc"
              type="text"
              value={payload.currentCtc}
              onChange={(e) => updateField('currentCtc', e.target.value)}
              placeholder="Current annual compensation"
              className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
            />
          </div>

          <div>
            <label
              htmlFor="cand-expected-ctc"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Expected Salary{' '}
              <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <input
              id="cand-expected-ctc"
              type="text"
              value={payload.expectedCtc}
              onChange={(e) => updateField('expectedCtc', e.target.value)}
              placeholder="Expected annual compensation"
              className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
            />
          </div>

          <div>
            <label
              htmlFor="cand-notice-period"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Notice Period <span className="text-red-600">*</span>
            </label>
            <select
              id="cand-notice-period"
              value={payload.noticePeriod}
              onChange={(e) =>
                updateField('noticePeriod', e.target.value as NoticePeriodOption)
              }
              className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
            >
              {NOTICE_PERIOD_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      {/* Resume Upload */}
      <fieldset className="space-y-4">
        <legend className="font-display text-lg font-bold text-navy-900 pb-3 border-b border-slate-200 w-full">
          03. Resume Attachment
        </legend>
        <ResumeDropzone
          file={payload.resumeFile}
          error={errors.resumeFile}
          uploadProgress={uploadProgress}
          onFileSelect={handleResumeSelect}
        />
      </fieldset>

      {/* Honest Disclaimer & Privacy Note */}
      <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-500">
        <ShieldCheck className="h-4 w-4 text-navy-900 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Connecting with Credence Bright Labs helps our recruitment team review
          your background for potentially suitable openings; submitting a profile
          does not constitute a job offer or guarantee placement. Personal data
          entered here stays strictly in temporary page memory and is never saved
          in browser local storage.
        </p>
      </div>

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
            {isSubmitting ? 'Uploading Profile…' : 'Submit Profile'}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Submit Profile (Pending Backend)
            </button>

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
            >
              Validate Profile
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
