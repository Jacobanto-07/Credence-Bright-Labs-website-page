import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import { COMPANY_CONTACT } from '../data/contactPageData';
import { SITE_IMAGES } from '../data/siteContent';
import { SafeImage } from '../components/SafeImage';

interface HireTalentPageProps {
  initialIndustry?: string;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateContact: () => void;
  onNavigateServices: () => void;
  onNavigateIndustries: () => void;
  onNavigateTa360: () => void;
  onNavigateCareers: () => void;
}

const ENGAGEMENT_STEPS = [
  {
    step: '01',
    title: 'Share Your Role Requirements',
    description:
      'Connect with our team through the Contact Us page or by email to outline role scope, team structure, and target timelines.',
  },
  {
    step: '02',
    title: 'Targeted Sourcing & Evaluation',
    description:
      'Dedicated IT and non-IT specialists map relevant talent pools, screen candidates thoroughly, and align expectations early.',
  },
  {
    step: '03',
    title: 'Curated Shortlists & Coordination',
    description:
      'Receive vetted profiles matched to technical, functional, and cultural priorities along with structured interview scheduling.',
  },
  {
    step: '04',
    title: 'Offer Closure & Onboarding Support',
    description:
      'Our consultants support offer alignment, notice-period engagement, and smooth joining follow-through.',
  },
] as const;

export function HireTalentPage({
  initialIndustry = '',
  onNavigateHome,
  onNavigateContact,
  onNavigateServices,
  onNavigateIndustries,
  onNavigateTa360,
  onNavigateCareers,
}: HireTalentPageProps) {

  return (
    <div className="pt-[72px]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white py-12 sm:py-16 lg:py-18">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_IMAGES.consulting}
            alt="Recruitment consultants reviewing hiring strategy with a business leader inside a corporate boardroom"
            loading="eager"
            fetchPriority="high"
            fallbackLabel="Let's Build Your Team"
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/96 via-navy-950/88 to-navy-950/60"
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
              Hire Talent
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
              Talent Acquisition Partner
            </p>
            <h1 className="mt-3 font-display headline-balance text-[clamp(2rem,4.3vw,3.4rem)] font-bold leading-[1.09] tracking-[-0.025em] text-white">
              Let&apos;s Build Your Team.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] sm:text-[17px] leading-[1.65] text-slate-200/95">
              Partner with Credence Bright Labs for permanent, leadership,
              contract, and growth hiring across IT and non-IT functions.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onNavigateContact}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-electric-600 px-6 sm:px-7 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                <span>Contact Us to Hire</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onNavigateServices}
                className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-white/30 bg-navy-950/40 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white/10 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
              >
                Explore Services
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Guidance Split (Informational — No Public Form) */}
      <section className="bg-white py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8 space-y-10">
              {initialIndustry && (
                <div className="rounded-xl border border-electric-600/25 bg-blue-50/70 px-5 py-4 text-sm text-navy-900">
                  Selected Sector Focus:{' '}
                  <strong className="font-semibold text-electric-600">
                    {initialIndustry}
                  </strong>
                  . Use the Contact Us button below to discuss mandates in this
                  industry.
                </div>
              )}

              <div>
                <p className="text-[13px] font-medium text-electric-600">
                  Employer Engagement Overview
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.02em] text-navy-900">
                  How We Partner With Hiring Teams
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] leading-[1.68] text-ink-600 max-w-2xl">
                  Whether you are filling a single specialist role or scaling an
                  entire business unit, our consultants structure the search
                  around clear role criteria and reliable delivery milestones.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {ENGAGEMENT_STEPS.map((item) => (
                    <article
                      key={item.step}
                      className="rounded-xl border border-slate-200 bg-surface-50 p-6"
                    >
                      <span className="font-display text-xs font-bold text-electric-600 tabular-nums">
                        Step {item.step}
                      </span>
                      <h3 className="mt-2 font-display text-lg font-semibold text-navy-900">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.65] text-ink-600">
                        {item.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              {/* Coverage Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-navy-900">
                    IT &amp; Digital Hiring
                  </h3>
                  <p className="mt-2 text-sm leading-[1.62] text-ink-600">
                    Software engineering, cloud architecture, data platforms,
                    cybersecurity, QA, product, and technology leadership.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-navy-900">
                    Non-IT &amp; Core Operations
                  </h3>
                  <p className="mt-2 text-sm leading-[1.62] text-ink-600">
                    Finance, HR, commercial sales, plant manufacturing, supply
                    chain, healthcare operations, and executive appointments.
                  </p>
                </div>
              </div>

              {/* Direct Call to Action Banner */}
              <div className="rounded-2xl border border-slate-200 bg-navy-950 p-7 sm:p-8 text-white">
                <h2 className="font-display text-xl sm:text-2xl font-bold">
                  Ready to Discuss Your Hiring Requirements?
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.65] text-slate-300 max-w-2xl">
                  Connect with our team through the Contact Us page or reach our
                  Whitefield, Bangalore office directly via email or phone.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onNavigateContact}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-electric-600 px-6 py-3 text-sm font-semibold text-white hover:bg-electric-500 transition-colors cursor-pointer"
                  >
                    <span>Go to Contact Us</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href={COMPANY_CONTACT.emailHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>{COMPANY_CONTACT.email}</span>
                  </a>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  What to Share With Us
                </h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-600">
                  {[
                    'Role titles, open headcount, and required years of experience.',
                    'Work arrangement (onsite, hybrid, or remote) and job location.',
                    'Preferred hiring timeline and key domain skills.',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 text-electric-600 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-5 border-t border-slate-200 space-y-2.5 text-sm">
                  <p className="flex items-center gap-2 text-navy-900 font-medium">
                    <Phone className="h-4 w-4 text-electric-600 shrink-0" aria-hidden="true" />
                    <a href={COMPANY_CONTACT.phoneHref} className="hover:underline tabular-nums">
                      {COMPANY_CONTACT.phone}
                    </a>
                  </p>
                  <p className="flex items-center gap-2 text-navy-900 font-medium break-all">
                    <Mail className="h-4 w-4 text-electric-600 shrink-0" aria-hidden="true" />
                    <a href={COMPANY_CONTACT.emailHref} className="hover:underline">
                      {COMPANY_CONTACT.email}
                    </a>
                  </p>
                  <p className="flex items-start gap-2 text-ink-600">
                    <MapPin className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{COMPANY_CONTACT.address}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-navy-950 p-6 sm:p-7 text-white">
                <p className="text-xs font-medium text-blue-300">
                  Explore Capabilities
                </p>
                <div className="mt-4 space-y-3 text-sm">
                  <button
                    type="button"
                    onClick={onNavigateServices}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Recruitment Services</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateIndustries}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Industries We Serve</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateTa360}
                    className="flex w-full items-center justify-between py-2 border-b border-white/12 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Credence TA360 Platform</span>
                    <ArrowRight className="h-4 w-4 text-blue-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateCareers}
                    className="flex w-full items-center justify-between pt-2 text-blue-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Looking for a Job Instead?</span>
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
