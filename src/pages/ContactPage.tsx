import { type FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Globe,
  Info,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  UserSearch,
} from 'lucide-react';
import {
  CONTACT_INFO_LIST,
  CONTACT_PAGE_CONTENT,
  ENQUIRY_CATEGORIES,
  ENQUIRY_TYPE_OPTIONS,
  type EnquiryType,
} from '../data/contactPageData';
import { SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from '../components/SafeImage';
import { TurnstileWidget } from '../components/TurnstileWidget';
import { isApiConfigured, isTurnstileConfigured } from '../config/runtime';
import { submitContactMessage } from '../services/enquiryService';

interface ContactPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateTa360: () => void;
  onNavigateHireTalent: () => void;
  onNavigateCareers: () => void;
}

interface ContactFormValues {
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  companyName: string;
  enquiryType: EnquiryType;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  fullName: '',
  businessEmail: '',
  phoneNumber: '',
  companyName: '',
  enquiryType: 'Employer',
  subject: '',
  message: '',
};

const CATEGORY_ICON_MAP = {
  employer: Briefcase,
  'job-seeker': UserSearch,
  ta360: Cpu,
} as const;

const INFO_ICON_MAP = {
  email: Mail,
  phone: Phone,
  address: MapPin,
  linkedin: Linkedin,
  social: Globe,
} as const;

function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneAllowedRegex = /^[+\d()\s-]+$/;
  const phoneDigits = values.phoneNumber.replace(/\D/g, '');

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter at least 2 characters.';
  }

  if (!values.businessEmail.trim()) {
    errors.businessEmail = 'Business email is required.';
  } else if (!emailRegex.test(values.businessEmail.trim())) {
    errors.businessEmail = 'Please enter a valid email address.';
  }

  if (!values.phoneNumber.trim()) {
    errors.phoneNumber = 'Phone number is required.';
  } else if (
    !phoneAllowedRegex.test(values.phoneNumber.trim()) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phoneNumber = 'Please enter a valid phone number (7 to 15 digits).';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Subject is required.';
  } else if (values.subject.trim().length < 3) {
    errors.subject = 'Please provide a brief subject (at least 3 characters).';
  }

  if (!values.message.trim()) {
    errors.message = 'Message is required.';
  } else if (values.message.trim().length < 15) {
    errors.message = 'Please enter a message of at least 15 characters.';
  }

  return errors;
}

export function ContactPage({
  onNavigateHome,
  onNavigateTa360,
  onNavigateHireTalent,
  onNavigateCareers,
}: ContactPageProps) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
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

  const selectCategoryAndScroll = (type: EnquiryType) => {
    setValues((prev) => ({ ...prev, enquiryType: type }));
    setValidationState('idle');
    const formSection = document.getElementById('contact-form');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K]
  ) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setValidationState('idle');
    if (touched[field]) {
      const nextErrors = validateContactForm(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field: keyof ContactFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateContactForm(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleValidate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const allTouched: Partial<Record<keyof ContactFormValues, boolean>> = {
      fullName: true,
      businessEmail: true,
      phoneNumber: true,
      companyName: true,
      enquiryType: true,
      subject: true,
      message: true,
    };
    setTouched(allTouched);
    setSubmitMessage('');

    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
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
    const result = await submitContactMessage(values, turnstileToken);
    setIsSubmitting(false);

    if (result.status === 'submitted') {
      setReferenceId(result.referenceId);
      setValidationState('submitted');
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    if (result.status === 'error') {
      setValidationState('error');
      setSubmitMessage(result.message);
      setTurnstileResetKey((k) => k + 1);
      return;
    }

    setValidationState('valid');
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
    setValidationState('idle');
    setSubmitMessage('');
    setReferenceId('');
    setTurnstileResetKey((k) => k + 1);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <div className="pt-[72px]">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-20 sm:py-24 lg:py-28">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.contactHero}
            alt="Two business consultants in navy attire speaking in a bright modern reception lounge"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="Contact Credence Bright Labs"
            className="h-full w-full object-cover object-right opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/96 via-navy-950/88 to-navy-950/48"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/55"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-300 mb-8"
          >
            <button
              type="button"
              onClick={() => onNavigateHome('home')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-blue-300 font-medium whitespace-nowrap">
              {CONTACT_PAGE_CONTENT.heading}
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              {CONTACT_PAGE_CONTENT.heading} · Credence Bright Labs
            </p>
            <h1 className="mt-4 font-display headline-balance text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              {CONTACT_PAGE_CONTENT.heroHeadline}
            </h1>
            <p className="mt-6 max-w-2xl text-base sm:text-[17px] leading-[1.7] text-slate-200/95">
              {CONTACT_PAGE_CONTENT.heroDescription}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Three Enquiry Categories */}
      <section className="bg-surface-50 py-16 sm:py-20 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl mb-10">
            <p className="text-[13px] font-medium text-electric-600">
              How Can We Help?
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-bold tracking-[-0.02em] text-navy-900">
              Choose an Enquiry Category
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {ENQUIRY_CATEGORIES.map((category) => {
              const Icon =
                CATEGORY_ICON_MAP[
                  category.id as keyof typeof CATEGORY_ICON_MAP
                ];
              return (
                <article
                  key={category.id}
                  className="group flex h-full flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-7 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-200 group-hover:bg-electric-600">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <p className="mt-5 text-xs font-medium text-electric-600">
                      {category.label}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-navy-900 leading-snug">
                      {category.title}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.68] text-ink-600">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        if (category.enquiryType === 'Employer') {
                          onNavigateHireTalent();
                        } else if (category.enquiryType === 'Job Seeker') {
                          onNavigateCareers();
                        } else {
                          selectCategoryAndScroll(category.enquiryType);
                        }
                      }}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 transition-colors group-hover:text-electric-600 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 rounded-sm"
                    >
                      {category.ctaLabel}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Contact Form + 4. Contact Information Placeholders */}
      <section
        id="contact-form"
        className="scroll-mt-[72px] bg-white py-20 sm:py-24 lg:py-28 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Form Column */}
            <div className="lg:col-span-7">
              <p className="text-[13px] font-medium text-electric-600">
                Enquiry Form
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.45rem)] font-bold tracking-[-0.02em] text-navy-900">
                {CONTACT_PAGE_CONTENT.formHeadline}
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-[1.68] text-ink-600 max-w-2xl">
                {CONTACT_PAGE_CONTENT.formDescription}
              </p>

              {/* Honest Backend Pending Notice (shown only when API is unconfigured) */}
              {!apiConfigured && (
                <div
                  role="note"
                  className="mt-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-surface-50 px-4 py-3.5 text-xs sm:text-[13px] leading-relaxed text-ink-600"
                >
                  <Info
                    className="h-4 w-4 text-electric-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{CONTACT_PAGE_CONTENT.pendingNotice}</span>
                </div>
              )}

              {/* Validation Result Feedback */}
              {validationState === 'invalid' && errorCount > 0 && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
                >
                  <AlertCircle
                    className="h-4 w-4 text-red-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Please correct the {errorCount} highlighted{' '}
                    {errorCount === 1 ? 'field' : 'fields'} below before
                    proceeding.
                  </span>
                </div>
              )}

              {validationState === 'error' && submitMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
                >
                  <AlertCircle
                    className="h-4 w-4 text-red-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{submitMessage}</span>
                </div>
              )}

              {validationState === 'submitted' && referenceId && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Thank you. Your message has been received. Reference ID:{' '}
                    <strong className="font-semibold">{referenceId}</strong>.
                  </span>
                </div>
              )}

              {validationState === 'valid' && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    All fields passed validation. This enquiry has not been sent
                    because backend submission integration is still pending.
                  </span>
                </div>
              )}

              <form onSubmit={handleValidate} noValidate className="mt-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      value={values.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      onBlur={() => handleBlur('fullName')}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={
                        errors.fullName ? 'contact-full-name-error' : undefined
                      }
                      placeholder="Enter your full name"
                      className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-2 focus:outline-electric-600/25 ${
                        errors.fullName
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        id="contact-full-name-error"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-business-email"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Business Email <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-business-email"
                      name="businessEmail"
                      type="email"
                      required
                      autoComplete="email"
                      value={values.businessEmail}
                      onChange={(e) =>
                        updateField('businessEmail', e.target.value)
                      }
                      onBlur={() => handleBlur('businessEmail')}
                      aria-invalid={Boolean(errors.businessEmail)}
                      aria-describedby={
                        errors.businessEmail
                          ? 'contact-business-email-error'
                          : undefined
                      }
                      placeholder="name@company.com"
                      className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-2 focus:outline-electric-600/25 ${
                        errors.businessEmail
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {errors.businessEmail && (
                      <p
                        id="contact-business-email-error"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.businessEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      name="phoneNumber"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={values.phoneNumber}
                      onChange={(e) => updateField('phoneNumber', e.target.value)}
                      onBlur={() => handleBlur('phoneNumber')}
                      aria-invalid={Boolean(errors.phoneNumber)}
                      aria-describedby={
                        errors.phoneNumber ? 'contact-phone-error' : undefined
                      }
                      placeholder="+00 00000 00000"
                      className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-2 focus:outline-electric-600/25 ${
                        errors.phoneNumber
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p
                        id="contact-phone-error"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Company Name{' '}
                      <span className="font-normal text-ink-500">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="contact-company"
                      name="companyName"
                      type="text"
                      autoComplete="organization"
                      value={values.companyName}
                      onChange={(e) => updateField('companyName', e.target.value)}
                      placeholder="Your organisation name"
                      className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-enquiry-type"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Enquiry Type <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-enquiry-type"
                      name="enquiryType"
                      value={values.enquiryType}
                      onChange={(e) =>
                        updateField('enquiryType', e.target.value as EnquiryType)
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 transition-colors focus:border-electric-600 focus:outline-2 focus:outline-electric-600/25"
                    >
                      {ENQUIRY_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-navy-900 mb-1.5"
                    >
                      Subject <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      value={values.subject}
                      onChange={(e) => updateField('subject', e.target.value)}
                      onBlur={() => handleBlur('subject')}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={
                        errors.subject ? 'contact-subject-error' : undefined
                      }
                      placeholder="Brief topic of your enquiry"
                      className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-2 focus:outline-electric-600/25 ${
                        errors.subject
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-300 focus:border-electric-600'
                      }`}
                    />
                    {errors.subject && (
                      <p
                        id="contact-subject-error"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.subject}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-navy-900 mb-1.5"
                  >
                    Message <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={values.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    onBlur={() => handleBlur('message')}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'contact-message-error' : undefined
                    }
                    placeholder="Share details about your hiring needs, career goals, or Credence TA360 demonstration request."
                    className={`w-full rounded-md border bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-2 focus:outline-electric-600/25 resize-y ${
                      errors.message
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-300 focus:border-electric-600'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 text-xs text-red-700"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {apiConfigured && (
                  <TurnstileWidget
                    onVerify={setTurnstileToken}
                    resetKey={turnstileResetKey}
                  />
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {apiConfigured ? (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-electric-500 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
                    >
                      {isSubmitting ? 'Sending Message…' : 'Submit Enquiry'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap shrink-0"
                      >
                        Submit Enquiry (Pending Backend)
                      </button>

                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
                      >
                        Validate Form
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
            </div>

            {/* Contact Information Editable Placeholders Column */}
            <aside className="lg:col-span-5 lg:pt-12">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-7 sm:p-8">
                <p className="text-[13px] font-medium text-electric-600">
                  Contact Information
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-navy-900 tracking-[-0.015em]">
                  Direct Details
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-500">
                  Official corporate contact channels below are ready to be
                  populated once confirmed before launch.
                </p>

                <dl className="mt-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                  {CONTACT_INFO_LIST.map((item) => {
                    const Icon =
                      INFO_ICON_MAP[item.id as keyof typeof INFO_ICON_MAP];
                    return (
                      <div key={item.id} className="flex items-start gap-3.5 py-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white border border-slate-200 text-navy-900 mt-0.5">
                          <Icon
                            className="h-4 w-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0">
                          <dt className="text-xs font-semibold text-navy-900">
                            {item.label}
                          </dt>
                          <dd className="mt-0.5 text-sm text-ink-600">
                            {item.value}
                          </dd>
                          <p className="mt-0.5 text-[11px] text-ink-500">
                            {item.note}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </dl>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={onNavigateTa360}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-electric-600 transition-colors cursor-pointer"
                  >
                    Explore Credence TA360
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 5. Final CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d6e] py-20 sm:py-24 lg:py-28 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-electric-500/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-blue-300/95">
              Credence Bright Labs
            </p>
            <h2 className="mt-4 font-display headline-balance text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
              {CONTACT_PAGE_CONTENT.finalCtaHeadline}
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-[1.68] text-slate-200/95">
              {CONTACT_PAGE_CONTENT.finalCtaDescription}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('contact-form')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center justify-center gap-2 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                Start an Enquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateHome('home')}
                className="text-sm font-medium text-slate-200 underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Back to Homepage
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
