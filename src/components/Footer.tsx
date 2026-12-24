import type { MouseEvent } from 'react';
import { BrandMark } from './BrandMark';
import { SITE_BRAND } from '../data/siteContent';
import { CONTACT_PLACEHOLDERS } from '../data/contactPageData';

interface FooterProps {
  onNavigate: (id: string) => void;
}

const FOOTER_NAV_LINKS: { label: string; id: string; href: string }[] = [
  { label: 'Home', id: 'home', href: '#home' },
  { label: 'About Us', id: 'about', href: '#/about' },
  { label: 'Recruitment Services', id: 'recruitment-services', href: '#/services' },
  { label: 'Industries We Serve', id: 'industries', href: '#/industries' },
  { label: 'Credence TA360', id: 'our-technology', href: '#/ta360' },
  { label: 'Contact Us', id: 'contact', href: '#/contact' },
];

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  const handleLink = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    onNavigate(id);
  };

  return (
    <footer className="bg-navy-950 border-t border-white/10 text-slate-300">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Summary */}
          <div className="sm:col-span-2 lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => handleLink(e, 'home')}
              className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400"
              aria-label="Credence Bright Labs home"
            >
              <BrandMark tone="light" />
            </a>
            <p className="mt-4 font-display text-sm font-medium text-white">
              {SITE_BRAND.tagline}
            </p>
            <p className="mt-3 text-sm leading-[1.65] text-slate-400 max-w-sm">
              Multi-industry recruitment and talent acquisition consulting across
              IT and non-IT roles, paired with our proprietary recruitment
              management platform, Credence TA360.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLink(e, item.id)}
                    className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Business Verticals */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Business Verticals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#/services"
                  onClick={(e) => handleLink(e, 'recruitment-services')}
                  className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
                >
                  Recruitment &amp; Talent Acquisition Consulting
                </a>
              </li>
              <li>
                <a
                  href="#/ta360"
                  onClick={(e) => handleLink(e, 'our-technology')}
                  className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
                >
                  Recruitment Technology – Credence TA360
                </a>
              </li>
              <li className="pt-2">
                <a
                  href="#/hire-talent"
                  onClick={(e) => handleLink(e, 'hire-talent')}
                  className="inline-block py-0.5 rounded-sm text-blue-300 font-medium hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
                >
                  Hire Talent
                </a>
              </li>
              <li>
                <a
                  href="#/careers"
                  onClick={(e) => handleLink(e, 'careers')}
                  className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
                >
                  Careers &amp; Job Opportunities
                </a>
              </li>
            </ul>
          </div>

          {/* Editable Contact Placeholders */}
          <div className="sm:col-span-2 lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-400">
              <li>{CONTACT_PLACEHOLDERS.email}</li>
              <li>{CONTACT_PLACEHOLDERS.phone}</li>
              <li>{CONTACT_PLACEHOLDERS.address}</li>
              <li>{CONTACT_PLACEHOLDERS.linkedin}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-slate-400">
          <p>© {year} {SITE_BRAND.displayName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
            <a
              href="#/privacy"
              onClick={(e) => handleLink(e, 'privacy')}
              className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 whitespace-nowrap"
            >
              Privacy Policy
            </a>
            <a
              href="#/terms"
              onClick={(e) => handleLink(e, 'terms')}
              className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 whitespace-nowrap"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="#/cookies"
              onClick={(e) => handleLink(e, 'cookies')}
              className="inline-block py-0.5 rounded-sm text-slate-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 whitespace-nowrap"
            >
              Cookie Policy
            </a>
            <a
              href="#/admin"
              onClick={(e) => handleLink(e, 'admin')}
              className="inline-block py-0.5 rounded-sm text-slate-500 hover:text-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 whitespace-nowrap"
            >
              Staff Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
