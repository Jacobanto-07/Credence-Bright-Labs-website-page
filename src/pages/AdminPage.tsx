import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Cpu,
  Eye,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AdminCandidatesSection } from '../components/admin/AdminCandidatesSection';
import { AdminEmployersSection } from '../components/admin/AdminEmployersSection';
import { AdminGeneralSection } from '../components/admin/AdminGeneralSection';
import { AdminJobsSection } from '../components/admin/AdminJobsSection';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { AdminOverviewSection } from '../components/admin/AdminOverviewSection';
import { AdminTa360Section } from '../components/admin/AdminTa360Section';
import {
  DEMO_CANDIDATES,
  DEMO_EMPLOYER_ENQUIRIES,
  DEMO_GENERAL_ENQUIRIES,
  DEMO_JOBS,
  DEMO_TA360_ENQUIRIES,
} from '../data/adminDemoData';
import type { AdminSectionId } from '../types/admin';

interface AdminPageProps {
  onNavigateHome: () => void;
}

export function AdminPage({ onNavigateHome }: AdminPageProps) {
  const [demoPreviewOpen, setDemoPreviewOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [sidebarOpen]);

  const overviewCounts = useMemo(
    () => ({
      employerEnquiries: DEMO_EMPLOYER_ENQUIRIES.length,
      jobSeekerRegistrations: DEMO_CANDIDATES.length,
      ta360Enquiries: DEMO_TA360_ENQUIRIES.length,
      generalEnquiries: DEMO_GENERAL_ENQUIRIES.length,
      jobApplications: DEMO_JOBS.reduce((sum, j) => sum + j.applicationsCount, 0),
      activeVacancies: DEMO_JOBS.filter((j) => j.status === 'published').length,
    }),
    []
  );

  if (!demoPreviewOpen) {
    return (
      <AdminLoginView
        onOpenDemoPreview={() => {
          setDemoPreviewOpen(true);
          setActiveSection('overview');
        }}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  const navItems: {
    id: AdminSectionId;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'employers', label: 'Employer Enquiries', icon: Building2 },
    { id: 'candidates', label: 'Candidates', icon: Users },
    { id: 'ta360', label: 'TA360 Enquiries', icon: Cpu },
    { id: 'jobs', label: 'Job Management', icon: Briefcase },
    { id: 'general', label: 'General Enquiries', icon: Mail },
  ];

  const handleSelectNav = (id: AdminSectionId) => {
    setActiveSection(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-surface-50 text-ink-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-navy-950/60 lg:hidden"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy-950 text-slate-300 flex flex-col justify-between border-r border-white/10 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-[68px] px-5 flex items-center justify-between border-b border-white/10">
            <button
              type="button"
              onClick={() => handleSelectNav('overview')}
              className="text-left cursor-pointer"
              aria-label="Admin dashboard overview"
            >
              <BrandMark tone="light" />
            </button>
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-electric-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-4 py-5">
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Portal Layout Preview
            </p>
            <nav aria-label="Admin sidebar navigation" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-electric-600 text-white'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            Back to Corporate Site
          </button>
          <button
            type="button"
            onClick={() => setDemoPreviewOpen(false)}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            Exit Demo Preview
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-[68px] bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation sidebar"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 text-navy-900 hover:bg-surface-50 transition-colors focus-visible:outline-2 focus-visible:outline-electric-600 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-navy-900 truncate">
                Credence Bright Labs — Internal Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-900 whitespace-nowrap">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Read-Only Demo Preview
            </span>
          </div>
        </header>

        {/* Persistent Demo Preview Banner */}
        <div
          role="note"
          className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            <strong>DEMO PREVIEW MODE:</strong> Displaying strictly fictional sample
            records. No backend API or database is connected, and all write actions
            and downloads are disabled.
          </span>
          <button
            type="button"
            onClick={() => setDemoPreviewOpen(false)}
            className="font-semibold underline underline-offset-2 hover:text-navy-900 cursor-pointer whitespace-nowrap"
          >
            Return to Portal Entry
          </button>
        </div>

        {/* Section Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeSection === 'overview' ? (
            <AdminOverviewSection
              counts={overviewCounts}
              isDemoMode
              onNavigateSection={handleSelectNav}
            />
          ) : activeSection === 'employers' ? (
            <AdminEmployersSection
              rows={DEMO_EMPLOYER_ENQUIRIES}
              canWrite={false}
              isDemoMode
              onStatusChange={() => {}}
            />
          ) : activeSection === 'candidates' ? (
            <AdminCandidatesSection
              rows={DEMO_CANDIDATES}
              canAccessResumes={false}
              canWrite={false}
              isDemoMode
              onDownloadResume={() => {}}
              onStatusChange={() => {}}
            />
          ) : activeSection === 'ta360' ? (
            <AdminTa360Section
              rows={DEMO_TA360_ENQUIRIES}
              canWrite={false}
              isDemoMode
            />
          ) : activeSection === 'jobs' ? (
            <AdminJobsSection
              rows={DEMO_JOBS}
              canWrite={false}
              isDemoMode
              onCreateJob={async () => {}}
              onUpdateJob={async () => {}}
              onDeleteJob={async () => {}}
            />
          ) : activeSection === 'general' ? (
            <AdminGeneralSection
              rows={DEMO_GENERAL_ENQUIRIES}
              canWrite={false}
              isDemoMode
              onStatusChange={() => {}}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
