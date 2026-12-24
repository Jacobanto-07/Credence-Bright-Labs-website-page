import { ArrowRight, ChevronRight } from 'lucide-react';
import { COMPANY_CONTACT } from '../data/contactPageData';
import { SITE_BRAND } from '../data/siteContent';

export type LegalDocType = 'privacy' | 'terms' | 'cookies';

interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  showContactLinks?: boolean;
}

interface LegalDocumentContent {
  label: string;
  title: string;
  summary: string;
  sections: LegalSection[];
}

const LEGAL_DOCUMENTS: Record<LegalDocType, LegalDocumentContent> = {
  privacy: {
    label: 'Legal & Privacy',
    title: 'Privacy Policy',
    summary:
      'How Credence Bright Labs handles information shared through this corporate website, including recruitment enquiries, candidate profiles, and future backend integration readiness.',
    sections: [
      {
        heading: '1. Scope & Current Website Status',
        paragraphs: [
          `This Privacy Policy applies to the ${SITE_BRAND.displayName} corporate website. It does not govern the separate Credence TA360 SaaS platform, which operates under its own environment and customer agreements.`,
          'While live backend submission services are pending configuration, employer enquiries, contact messages, and candidate profiles entered into website forms remain strictly in temporary page memory for client-side validation and are not transmitted, stored in databases, or saved in browser local storage.',
        ],
      },
      {
        heading: '2. Information We May Collect Once Live Services Are Enabled',
        paragraphs: [
          'When our Cloudflare-hosted backend API is activated, we may collect only the information you choose to submit through official enquiry forms:',
        ],
        bullets: [
          'Employer Hiring Enquiries: contact person name, company name, business email, phone number, optional company website, industry, and position requirements.',
          'Candidate Submissions: full name, contact details, current and preferred locations, industry, functional area, experience summary, notice period, optional compensation preferences, and resume attachment (PDF, DOC, or DOCX up to 2 MB).',
          'General & TA360 Enquiries: contact details, enquiry category, subject, and message contents.',
        ],
      },
      {
        heading: '3. Resume & Data Security',
        paragraphs: [
          'Our architecture separates employer enquiries, candidate submissions, and general messages. When connected to live storage, resumes are designed to be stored privately—never at public links—and accessed only by authorized recruitment staff with role-based permissions and audit logging.',
          'Submitting a candidate profile enables our team to review your background for potentially suitable mandates; it does not constitute a job offer or guarantee employment.',
        ],
      },
      {
        heading: '4. Your Rights & Contact',
        paragraphs: [
          'You may request access, correction, or deletion of personal information held by our team once live data processing is enabled. Reach our team directly for privacy inquiries:',
        ],
        showContactLinks: true,
      },
    ],
  },
  terms: {
    label: 'Legal & Privacy',
    title: 'Terms & Conditions',
    summary:
      'Terms governing the use of the Credence Bright Labs corporate website, informational content, recruitment enquiries, and product previews.',
    sections: [
      {
        heading: '1. Use of This Website',
        paragraphs: [
          `This website provides corporate information about ${SITE_BRAND.displayName}, our multi-industry recruitment and talent acquisition consulting services, and our proprietary recruitment management platform, Credence TA360.`,
          'You agree to use this website lawfully and not to attempt unauthorized access, automated scraping, spam submission, or disruption of site availability.',
        ],
      },
      {
        heading: '2. Recruitment Enquiries & No Placement Guarantee',
        paragraphs: [
          'Information submitted through employer or candidate forms represents an expression of interest and does not create a binding recruitment contract, retainer agreement, or employment offer.',
          'Active job vacancies are published only when verified requirements are connected to the website. When no live vacancy feed is connected, no active roles are advertised.',
        ],
      },
      {
        heading: '3. Credence TA360 Product Previews',
        paragraphs: [
          'Dashboard previews, workflow tables, and sample labels displayed on this corporate website use illustrative demonstration data to explain platform capabilities. They do not represent live customer metrics or production tenant records.',
        ],
      },
      {
        heading: '4. Intellectual Property',
        paragraphs: [
          `All branding, logos, layout designs, copy, and product presentation materials on this website belong to ${SITE_BRAND.displayName} unless otherwise noted. Unauthorized reproduction or misuse of brand assets is prohibited.`,
        ],
      },
      {
        heading: '5. Updates to These Terms',
        paragraphs: [
          'These terms may be updated as our services and backend integrations evolve. Continued use of the website after updates are published indicates acceptance of the revised terms.',
        ],
      },
    ],
  },
  cookies: {
    label: 'Legal & Privacy',
    title: 'Cookie Policy',
    summary:
      'Information about browser storage, cookies, and security verification technologies used—or prepared for future use—on the Credence Bright Labs corporate website.',
    sections: [
      {
        heading: '1. Current Cookie & Browser Storage Usage',
        paragraphs: [
          'This corporate website does not currently set advertising, cross-site tracking, or third-party analytics cookies.',
          'Sensitive candidate details, resume files, and staff portal session tokens are never stored in browser localStorage or sessionStorage.',
        ],
      },
      {
        heading: '2. Strictly Necessary & Security Technologies',
        paragraphs: [
          'When Cloudflare Turnstile spam protection is configured in the future, Cloudflare may perform privacy-preserving security verification checks to protect public enquiry forms from automated abuse.',
          'Any future essential cookies introduced for site security or routing will remain strictly limited to delivering requested functionality.',
        ],
      },
      {
        heading: '3. Managing Browser Preferences',
        paragraphs: [
          'You can review, restrict, or clear cookies and site data at any time through your web browser settings. Blocking strictly necessary security checks once active may affect form submission availability.',
        ],
      },
      {
        heading: '4. Questions',
        paragraphs: [
          'If you have questions about how this website handles cookies or browser storage, please reach us via the Contact Us page or directly below:',
        ],
        showContactLinks: true,
      },
    ],
  },
};

interface LegalPageProps {
  docType: LegalDocType;
  onNavigateHome: () => void;
  onNavigateContact: () => void;
  onNavigateLegal: (nextDoc: LegalDocType) => void;
}

export function LegalPage({
  docType,
  onNavigateHome,
  onNavigateContact,
  onNavigateLegal,
}: LegalPageProps) {
  const doc = LEGAL_DOCUMENTS[docType];

  const siblingLinks: { id: LegalDocType; label: string }[] = [
    { id: 'privacy', label: 'Privacy Policy' },
    { id: 'terms', label: 'Terms & Conditions' },
    { id: 'cookies', label: 'Cookie Policy' },
  ];

  return (
    <div className="pt-[72px] bg-white">
      {/* Compact Navy Corporate Header */}
      <section className="bg-navy-950 text-white py-14 sm:py-18 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-300 mb-7"
          >
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-blue-300 font-medium whitespace-nowrap">
              {doc.title}
            </span>
          </nav>

          <p className="text-[13px] font-medium tracking-wide text-blue-300/95">
            {doc.label}
          </p>
          <h1 className="mt-3 font-display headline-balance text-[clamp(2.1rem,4vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
            {doc.title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-[1.7] text-slate-200/95">
            {doc.summary}
          </p>
        </div>
      </section>

      {/* Policy Body */}
      <section className="py-14 sm:py-18 lg:py-22 bg-white">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <article className="lg:col-span-8 space-y-10">
              {doc.sections.map((section) => (
                <section key={section.heading} className="space-y-3.5">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900 tracking-[-0.015em]">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-sm sm:text-[15px] leading-[1.75] text-ink-600"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] leading-[1.7] text-ink-600">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                  {section.showContactLinks && (
                    <p className="text-sm sm:text-[15px] leading-[1.75] text-ink-600">
                      Email:{' '}
                      <a
                        href={COMPANY_CONTACT.emailHref}
                        className="font-medium text-electric-600 hover:underline underline-offset-4"
                      >
                        {COMPANY_CONTACT.email}
                      </a>
                      {' · '}
                      Phone:{' '}
                      <a
                        href={COMPANY_CONTACT.phoneHref}
                        className="font-medium text-electric-600 hover:underline underline-offset-4 tabular-nums"
                      >
                        {COMPANY_CONTACT.phone}
                      </a>
                      {' · '}
                      Office: {COMPANY_CONTACT.address}
                    </p>
                  )}
                </section>
              ))}

              <p className="pt-6 border-t border-slate-200 text-xs leading-relaxed text-ink-500">
                Note: These policy drafts describe the current website architecture
                and are intended to be reviewed and finalized with your official
                registered corporate entity details and legal counsel prior to
                commercial launch.
              </p>
            </article>

            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-surface-50 p-6">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Policy Documents
                </h2>
                <nav aria-label="Policy navigation" className="mt-4 space-y-1.5">
                  {siblingLinks.map((item) => {
                    const isActive = item.id === docType;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onNavigateLegal(item.id)}
                        className={`w-full flex items-center justify-between rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-electric-600 text-white'
                            : 'text-ink-600 hover:bg-white hover:text-navy-900'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Need Assistance?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Reach our corporate team regarding hiring enquiries, candidate
                  support, or policy clarifications.
                </p>
                <button
                  type="button"
                  onClick={onNavigateContact}
                  className="mt-4 inline-flex items-center gap-2 rounded-md bg-navy-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-electric-600 transition-colors cursor-pointer"
                >
                  Contact Us
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
