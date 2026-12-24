import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Cpu,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  UserSearch,
} from 'lucide-react';
import {
  COMPANY_CONTACT,
  CONTACT_INFO_LIST,
  CONTACT_PAGE_CONTENT,
  ENQUIRY_CATEGORIES,
} from '../data/contactPageData';
import { SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from '../components/SafeImage';

interface ContactPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onNavigateTa360: () => void;
  onNavigateHireTalent: () => void;
  onNavigateCareers: () => void;
}

const CATEGORY_ICON_MAP = {
  employer: Briefcase,
  'job-seeker': UserSearch,
  ta360: Cpu,
} as const;

const INFO_ICON_MAP = {
  email: Mail,
  phone: Phone,
  address: MapPin,
} as const;

const EMAIL_TOPICS = [
  {
    title: 'Employer Hiring Mandates',
    description:
      'Share open roles, team size, target locations, and timelines for IT or non-IT recruitment support.',
  },
  {
    title: 'Careers & Professional Opportunities',
    description:
      'Introduce your background, core domain, and preferred locations when connecting about roles.',
  },
  {
    title: 'Credence TA360 Enquiries',
    description:
      'Request a walkthrough or product conversation for your internal talent acquisition or agency team.',
  },
] as const;

export function ContactPage({
  onNavigateHome,
  onNavigateTa360,
  onNavigateHireTalent,
  onNavigateCareers,
}: ContactPageProps) {
  return (
    <div className="pt-[72px]">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-12 sm:py-16 lg:py-18">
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
            className="flex items-center gap-2 text-xs text-slate-300 mb-5 sm:mb-6"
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
            <h1 className="mt-3 font-display headline-balance text-[clamp(2rem,4.3vw,3.4rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              {CONTACT_PAGE_CONTENT.heroHeadline}
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] sm:text-[17px] leading-[1.65] text-slate-200/95">
              {CONTACT_PAGE_CONTENT.heroDescription}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Quick Links + Direct Outreach + Office Details */}
      <section className="bg-white py-10 sm:py-14 lg:py-18 border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          {/* Compact 3-way informational strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-8 sm:pb-10 mb-8 sm:mb-10 border-b border-slate-200">
            {ENQUIRY_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICON_MAP[category.id];
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    if (category.id === 'employer') {
                      onNavigateHireTalent();
                    } else if (category.id === 'job-seeker') {
                      onNavigateCareers();
                    } else {
                      onNavigateTa360();
                    }
                  }}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-surface-50 p-4 sm:p-5 text-left transition-colors duration-150 hover:border-electric-600/50 hover:bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors duration-150 group-hover:bg-electric-600">
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-electric-600">
                        {category.label}
                      </p>
                      <p className="font-display text-sm sm:text-base font-semibold text-navy-900 truncate">
                        {category.ctaLabel}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-navy-900 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-electric-600"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Direct Email & Phone Outreach Column */}
            <div className="lg:col-span-7">
              <p className="text-[13px] font-medium text-electric-600">
                Direct Communication
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.45rem)] font-bold tracking-[-0.02em] text-navy-900">
                {CONTACT_PAGE_CONTENT.directHeadline}
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-[1.68] text-ink-600 max-w-2xl">
                {CONTACT_PAGE_CONTENT.directDescription}
              </p>

              {/* Prominent Email & Phone Action Panel */}
              <div className="mt-7 rounded-2xl border border-slate-200 bg-surface-50 p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Reach Us At {COMPANY_CONTACT.email}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <a
                    href={COMPANY_CONTACT.gmailComposeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md bg-electric-600 px-7 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Send Us an Email</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
                  </a>

                  <a
                    href={COMPANY_CONTACT.phoneHref}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md border border-navy-900/20 bg-white px-6 py-3.5 text-sm font-semibold text-navy-900 whitespace-nowrap shrink-0 transition-colors hover:border-navy-900 hover:bg-navy-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Call Us</span>
                  </a>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-ink-500">
                  Clicking <strong className="text-navy-900">Send Us an Email</strong> opens Gmail compose addressed to{' '}
                  <span className="font-medium text-navy-900">
                    {COMPANY_CONTACT.email}
                  </span>
                  .
                </p>
              </div>

              {/* Structured Guidance on How Our Team Can Help */}
              <div className="mt-8 space-y-4">
                <h3 className="font-display text-base font-semibold text-navy-900">
                  How We Can Assist You
                </h3>
                <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                  {EMAIL_TOPICS.map((topic) => (
                    <div key={topic.title} className="flex items-start gap-3 py-4">
                      <CheckCircle2
                        className="h-4.5 w-4.5 text-electric-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-display text-sm font-semibold text-navy-900">
                          {topic.title}
                        </p>
                        <p className="mt-1 text-sm leading-[1.6] text-ink-600">
                          {topic.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct Contact Information Column */}
            <aside className="lg:col-span-5 lg:pt-2">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-7 sm:p-8">
                <p className="text-[13px] font-medium text-electric-600">
                  Contact Information
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-navy-900 tracking-[-0.015em]">
                  Direct Details
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-500">
                  Reach the Credence Bright Labs team directly by email, phone,
                  or at our Bangalore office.
                </p>

                <dl className="mt-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                  {CONTACT_INFO_LIST.map((item) => {
                    const Icon = INFO_ICON_MAP[item.id];
                    const isEmail = item.id === 'email';
                    const resolvedHref = isEmail
                      ? COMPANY_CONTACT.gmailComposeHref
                      : item.href;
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
                            {resolvedHref ? (
                              <a
                                href={resolvedHref}
                                target={isEmail ? '_blank' : undefined}
                                rel={isEmail ? 'noopener noreferrer' : undefined}
                                className={`inline-block rounded-sm font-medium text-navy-900 hover:text-electric-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 ${
                                  item.id === 'phone' ? 'tabular-nums' : 'break-all'
                                }`}
                              >
                                {item.value}
                              </a>
                            ) : (
                              <span>{item.value}</span>
                            )}
                          </dd>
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
    </div>
  );
}
