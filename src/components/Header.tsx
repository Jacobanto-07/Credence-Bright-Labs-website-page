import { useEffect, useState } from 'react';
import { ExternalLink, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { NAV_ITEMS } from '../data/siteContent';

interface HeaderProps {
  activeSection: string;
  onNavigate: (id: string) => void;
  onPrefetch?: (id: string) => void;
}

export function Header({ activeSection, onNavigate, onPrefetch }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 h-[72px] transition-colors duration-200 ${
          scrolled || mobileMenuOpen
            ? 'bg-navy-950/95 backdrop-blur-md border-b border-white/10 shadow-[0_6px_24px_rgba(6,15,32,0.22)]'
            : 'bg-navy-950/80 backdrop-blur-sm border-b border-white/8'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 xl:gap-8 px-5 sm:px-6 xl:px-10">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400 rounded-sm"
            aria-label="Credence Bright Labs home"
          >
            <BrandMark tone="light" />
          </a>

          {/* Zone 2: Single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isExternal = item.href.startsWith('http');
              if (isExternal) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex items-center gap-1.5 py-1.5 text-[13px] xl:text-sm font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400 rounded-sm"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3 w-3 text-electric-400 opacity-90 transition-transform group-hover:scale-110" aria-hidden="true" />
                  </a>
                );
              }
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onMouseEnter={() => onPrefetch?.(item.id)}
                  onFocus={() => onPrefetch?.(item.id)}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`group relative py-1.5 text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-400 rounded-sm ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-electric-400 transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-45'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Mobile menu toggle */}
          <div className="flex items-center lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-md text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="fixed inset-0 top-[72px] z-40 lg:hidden bg-navy-950/98 backdrop-blur-md overflow-y-auto"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col px-5 py-6 max-w-md mx-auto"
          >
            {[
              ...NAV_ITEMS,
              { label: 'Careers & Job Opportunities', href: '#/careers', id: 'careers' },
            ].map((item) => {
              const isExternal = item.href.startsWith('http');
              if (isExternal) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between min-h-[48px] py-3 border-b border-white/10 text-base font-medium text-slate-100 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span>{item.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-electric-400" />
                    </span>
                    <ExternalLink className="h-4 w-4 text-slate-400" />
                  </a>
                );
              }
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`flex items-center justify-between min-h-[48px] py-3 border-b border-white/10 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded-sm ${
                    isActive ? 'text-electric-400' : 'text-slate-100 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-electric-400"
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
