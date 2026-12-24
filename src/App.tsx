import { Suspense, lazy, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { VerticalsSection } from './components/VerticalsSection';
import { IndustriesSection } from './components/IndustriesSection';
import { WhySection } from './components/WhySection';
import { ClosingCtaSection } from './components/ClosingCtaSection';
import { Footer } from './components/Footer';

const HireTalentModal = lazy(() =>
  import('./components/HireTalentModal').then((m) => ({ default: m.HireTalentModal }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const HireTalentPage = lazy(() =>
  import('./pages/HireTalentPage').then((m) => ({ default: m.HireTalentPage }))
);
const IndustriesPage = lazy(() =>
  import('./pages/IndustriesPage').then((m) => ({ default: m.IndustriesPage }))
);
const JobSeekersPage = lazy(() =>
  import('./pages/JobSeekersPage').then((m) => ({ default: m.JobSeekersPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const Ta360Page = lazy(() =>
  import('./pages/Ta360Page').then((m) => ({ default: m.Ta360Page }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);

type AppPage =
  | 'home'
  | 'about'
  | 'industries'
  | 'services'
  | 'ta360'
  | 'contact'
  | 'hire-talent'
  | 'careers'
  | 'admin'
  | 'privacy'
  | 'terms'
  | 'cookies';

const PAGE_SEO: Record<AppPage, { title: string; description: string }> = {
  home: {
    title: 'Credence Bright Labs — Connecting Talent. Empowering Businesses.',
    description:
      'Credence Bright Labs delivers multi-industry recruitment consulting and talent acquisition, powered by Credence TA360 hiring management software.',
  },
  about: {
    title: 'About Us | Credence Bright Labs',
    description:
      'Discover Credence Bright Labs, our recruitment consulting and TA360 technology verticals, vision, mission, core values, and approach to hiring.',
  },
  services: {
    title: 'Recruitment Services | Credence Bright Labs',
    description:
      'Explore IT and non-IT recruitment services, permanent and contract staffing, executive search, volume hiring, and our structured six-step process.',
  },
  industries: {
    title: 'Industries We Serve | Credence Bright Labs',
    description:
      'Recruiting talent across 18 core industries including IT, SaaS, consumer brands, manufacturing, finance, logistics, healthcare, and infrastructure.',
  },
  ta360: {
    title: 'Credence TA360 — Recruitment Management Platform',
    description:
      'Take control of recruitment operations with Credence TA360: role intake, recruiter tracking, targets, daily activity workflows, and MIS reporting.',
  },
  contact: {
    title: 'Contact Us | Credence Bright Labs',
    description:
      'Contact Credence Bright Labs for employer hiring enquiries, career opportunities, or a walkthrough of the Credence TA360 recruitment platform.',
  },
  'hire-talent': {
    title: "Let's Build Your Team | Credence Bright Labs",
    description:
      'Submit structured IT and non-IT hiring requirements across multiple positions with the Credence Bright Labs recruitment consulting team.',
  },
  careers: {
    title: 'Careers & Job Opportunities | Credence Bright Labs',
    description:
      'Discover career opportunities across industries, filter active vacancies when connected, and submit your professional profile to Credence Bright Labs.',
  },
  admin: {
    title: 'Staff Portal | Credence Bright Labs',
    description:
      'Role-based internal recruitment management portal for Credence Bright Labs staff.',
  },
  privacy: {
    title: 'Privacy Policy | Credence Bright Labs',
    description:
      'Privacy Policy for the Credence Bright Labs corporate website covering recruitment enquiries, candidate profiles, and data handling practices.',
  },
  terms: {
    title: 'Terms & Conditions | Credence Bright Labs',
    description:
      'Terms and Conditions governing use of the Credence Bright Labs corporate website and Credence TA360 preview materials.',
  },
  cookies: {
    title: 'Cookie Policy | Credence Bright Labs',
    description:
      'Cookie and browser storage policy for the Credence Bright Labs corporate website.',
  },
};

function getPageFromHash(): AppPage {
  if (typeof window === 'undefined') return 'home';
  const normalized = window.location.hash.replace(/\/+$/, '').toLowerCase();
  if (normalized === '#/about') return 'about';
  if (normalized === '#/industries') return 'industries';
  if (normalized === '#/services') return 'services';
  if (normalized === '#/ta360') return 'ta360';
  if (normalized === '#/contact') return 'contact';
  if (normalized === '#/hire-talent') return 'hire-talent';
  if (normalized === '#/careers') return 'careers';
  if (normalized === '#/admin') return 'admin';
  if (normalized === '#/privacy') return 'privacy';
  if (normalized === '#/terms') return 'terms';
  if (normalized === '#/cookies') return 'cookies';
  return 'home';
}

function getActiveNavForPage(page: AppPage): string {
  if (page === 'about') return 'about';
  if (page === 'industries') return 'industries';
  if (page === 'services') return 'recruitment-services';
  if (page === 'ta360') return 'our-technology';
  if (page === 'contact') return 'contact';
  if (
    page === 'hire-talent' ||
    page === 'careers' ||
    page === 'admin' ||
    page === 'privacy' ||
    page === 'terms' ||
    page === 'cookies'
  ) {
    return '';
  }
  return 'home';
}

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>(() => getPageFromHash());
  const [activeSection, setActiveSection] = useState<string>(() =>
    getActiveNavForPage(getPageFromHash())
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [presetVertical, setPresetVertical] = useState<string>('');
  const [presetIndustry, setPresetIndustry] = useState<string>('');
  const [hirePageIndustry, setHirePageIndustry] = useState<string>('');

  useEffect(() => {
    const onHashChange = () => {
      const nextPage = getPageFromHash();
      setCurrentPage(nextPage);
      setActiveSection(getActiveNavForPage(nextPage));
      if (nextPage !== 'home') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    setActiveSection(getActiveNavForPage(currentPage));
    const seo = PAGE_SEO[currentPage];
    document.title = seo.title;
    updateMetaTag('meta[name="description"]', seo.description);
    updateMetaTag('meta[property="og:title"]', seo.title);
    updateMetaTag('meta[property="og:description"]', seo.description);
    updateMetaTag('meta[name="twitter:title"]', seo.title);
    updateMetaTag('meta[name="twitter:description"]', seo.description);

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = currentPage === 'admin' ? 'noindex, nofollow' : 'index, follow';

    const canonicalHref = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;
  }, [currentPage]);

  const navigateTo = (targetId: string, industryPreset?: string) => {
    const pageRouteMap: Record<string, { page: AppPage; hash: string }> = {
      about: { page: 'about', hash: '#/about' },
      industries: { page: 'industries', hash: '#/industries' },
      'recruitment-services': { page: 'services', hash: '#/services' },
      'our-technology': { page: 'ta360', hash: '#/ta360' },
      contact: { page: 'contact', hash: '#/contact' },
      'hire-talent': { page: 'hire-talent', hash: '#/hire-talent' },
      careers: { page: 'careers', hash: '#/careers' },
      admin: { page: 'admin', hash: '#/admin' },
      privacy: { page: 'privacy', hash: '#/privacy' },
      terms: { page: 'terms', hash: '#/terms' },
      cookies: { page: 'cookies', hash: '#/cookies' },
    };

    const route = pageRouteMap[targetId];
    if (route) {
      if (targetId === 'hire-talent') {
        setHirePageIndustry(industryPreset ?? '');
      }
      if (currentPage !== route.page) {
        window.location.hash = route.hash;
        setCurrentPage(route.page);
      }
      setActiveSection(getActiveNavForPage(route.page));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const scrollToSection = () => {
      if (targetId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
        return;
      }
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(targetId);
      }
    };

    if (currentPage !== 'home') {
      window.location.hash = '#home';
      setCurrentPage('home');
      setActiveSection('home');
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(scrollToSection);
      });
    } else {
      window.location.hash = `#${targetId}`;
      scrollToSection();
    }
  };

  const handleEnquiryAction = (vertical?: string, industry?: string) => {
    if (vertical === 'Credence TA360 Platform Inquiry') {
      setPresetVertical(vertical);
      setPresetIndustry(industry ?? '');
      setModalOpen(true);
      return;
    }
    navigateTo('hire-talent', industry);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink-900">
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('main-content');
          if (main) {
            main.focus({ preventScroll: false });
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-electric-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {currentPage !== 'admin' && (
        <Header
          activeSection={activeSection}
          onNavigate={(id) => navigateTo(id)}
          onHireClick={() => navigateTo('hire-talent')}
        />
      )}

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {currentPage === 'home' ? (
          <>
            <HeroSection
              onHireClick={() => navigateTo('hire-talent')}
              onNavigateServices={() => navigateTo('recruitment-services')}
              onNavigateTa360={() => navigateTo('our-technology')}
              onNavigateContact={() => navigateTo('contact')}
            />

            <VerticalsSection
              onHireClick={handleEnquiryAction}
              onNavigateServices={() => navigateTo('recruitment-services')}
              onNavigateTa360={() => navigateTo('our-technology')}
            />

            <IndustriesSection
              onSelectIndustryInquiry={(industry) =>
                navigateTo('hire-talent', industry)
              }
              onExploreAllIndustries={() => navigateTo('industries')}
            />

            <WhySection />

            <ClosingCtaSection
              onDiscussClick={() => navigateTo('hire-talent')}
              onNavigateTa360={() => navigateTo('our-technology')}
              onNavigateContact={() => navigateTo('contact')}
            />
          </>
        ) : (
          <Suspense
            fallback={
              <div
                aria-live="polite"
                className="min-h-[60vh] flex items-center justify-center pt-[72px] px-4 text-sm font-medium text-ink-500"
              >
                Loading page…
              </div>
            }
          >
            {currentPage === 'about' ? (
              <AboutPage
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onNavigateServices={() => navigateTo('recruitment-services')}
                onNavigateTa360={() => navigateTo('our-technology')}
                onNavigateContact={() => navigateTo('contact')}
              />
            ) : currentPage === 'industries' ? (
              <IndustriesPage
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onHireClick={handleEnquiryAction}
              />
            ) : currentPage === 'services' ? (
              <ServicesPage
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onNavigateIndustries={() => navigateTo('industries')}
                onNavigateContact={() => navigateTo('contact')}
                onHireClick={handleEnquiryAction}
              />
            ) : currentPage === 'ta360' ? (
              <Ta360Page
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onNavigateContact={() => navigateTo('contact')}
                onHireClick={handleEnquiryAction}
              />
            ) : currentPage === 'contact' ? (
              <ContactPage
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onNavigateTa360={() => navigateTo('our-technology')}
                onNavigateHireTalent={() => navigateTo('hire-talent')}
                onNavigateCareers={() => navigateTo('careers')}
              />
            ) : currentPage === 'hire-talent' ? (
              <HireTalentPage
                initialIndustry={hirePageIndustry}
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onNavigateServices={() => navigateTo('recruitment-services')}
                onNavigateIndustries={() => navigateTo('industries')}
                onNavigateTa360={() => navigateTo('our-technology')}
                onNavigateCareers={() => navigateTo('careers')}
              />
            ) : currentPage === 'careers' ? (
              <JobSeekersPage
                onNavigateHome={(sectionId) => navigateTo(sectionId ?? 'home')}
                onNavigateIndustries={() => navigateTo('industries')}
                onNavigateAbout={() => navigateTo('about')}
                onNavigateHireTalent={() => navigateTo('hire-talent')}
              />
            ) : currentPage === 'admin' ? (
              <AdminPage onNavigateHome={() => navigateTo('home')} />
            ) : currentPage === 'privacy' ||
              currentPage === 'terms' ||
              currentPage === 'cookies' ? (
              <LegalPage
                docType={currentPage}
                onNavigateHome={() => navigateTo('home')}
                onNavigateContact={() => navigateTo('contact')}
                onNavigateLegal={(nextDoc) => navigateTo(nextDoc)}
              />
            ) : null}
          </Suspense>
        )}
      </main>

      {currentPage !== 'admin' && (
        <>
          <Footer
            onNavigate={(id) => navigateTo(id)}
          />

          {modalOpen && (
            <Suspense fallback={null}>
              <HireTalentModal
                isOpen={modalOpen}
                initialVertical={presetVertical}
                initialIndustry={presetIndustry}
                onClose={() => setModalOpen(false)}
              />
            </Suspense>
          )}
        </>
      )}
    </div>
  );
}
