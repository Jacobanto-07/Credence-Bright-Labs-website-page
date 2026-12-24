import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Briefcase,
  Building2,
  Cpu,
  Eye,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AdminCandidatesSection } from '../components/admin/AdminCandidatesSection';
import { AdminEmployersSection } from '../components/admin/AdminEmployersSection';
import { AdminGeneralSection } from '../components/admin/AdminGeneralSection';
import { AdminJobsSection } from '../components/admin/AdminJobsSection';
import { AdminLoginView } from '../components/admin/AdminLoginView';
import { AdminNotificationsSection } from '../components/admin/AdminNotificationsSection';
import { AdminOverviewSection } from '../components/admin/AdminOverviewSection';
import { AdminTa360Section } from '../components/admin/AdminTa360Section';
import { isApiConfigured } from '../config/runtime';
import {
  DEMO_CANDIDATES,
  DEMO_EMPLOYER_ENQUIRIES,
  DEMO_GENERAL_ENQUIRIES,
  DEMO_JOBS,
  DEMO_TA360_ENQUIRIES,
} from '../data/adminDemoData';
import {
  type AdminJobVacancyRecord,
  type AdminRole,
  type AdminUser,
  type AuditLogRecord,
  type CandidateSubmissionRecord,
  type ContactBackendStatus,
  type ContactMessageRecord,
  createAdminJob,
  createAdminUser,
  deleteAdminJob,
  downloadCandidateResume,
  type EmailNotificationRecord,
  type EmployerBackendStatus,
  type EmployerEnquiryRecord,
  fetchAdminJobs,
  fetchAdminNotifications,
  fetchAdminUsers,
  fetchAuditLogs,
  fetchCandidates,
  fetchContacts,
  fetchEmployers,
  loginAdmin,
  logoutAdmin,
  retryAdminNotification,
  updateAdminJob,
  updateAdminUser,
  updateCandidateStatus,
  updateContactStatus,
  updateEmployerStatus,
} from '../services/adminService';
import type {
  AdminSectionId,
  DashboardCandidateRow,
  DashboardEmployerRow,
  DashboardGeneralRow,
  DashboardJobRow,
  DashboardTa360Row,
  EmployerWorkflowStatus,
  Ta360FollowUpStatus,
} from '../types/admin';

interface AdminPageProps {
  onNavigateHome: () => void;
}

const BACKEND_EMP_STATUS_MAP: Record<string, EmployerWorkflowStatus> = {
  new: 'New',
  contacted: 'Contacted',
  in_discussion: 'In Discussion',
  requirement_received: 'Requirement Received',
  converted: 'Converted',
  closed: 'Closed',
  reviewing: 'In Discussion',
  archived: 'Closed',
};

const FRONTEND_TO_BACKEND_EMP_STATUS: Record<
  EmployerWorkflowStatus,
  EmployerBackendStatus
> = {
  New: 'new',
  Contacted: 'contacted',
  'In Discussion': 'in_discussion',
  'Requirement Received': 'requirement_received',
  Converted: 'converted',
  Closed: 'closed',
};

const BACKEND_TA360_STATUS_MAP: Record<string, Ta360FollowUpStatus> = {
  new: 'New',
  demo_scheduled: 'Demo Scheduled',
  in_discussion: 'In Discussion',
  proposal_shared: 'Proposal Shared',
  closed: 'Closed',
  responded: 'In Discussion',
  archived: 'Closed',
};

const FRONTEND_TO_BACKEND_TA360_STATUS: Record<
  Ta360FollowUpStatus,
  ContactBackendStatus
> = {
  New: 'new',
  'Demo Scheduled': 'demo_scheduled',
  'In Discussion': 'in_discussion',
  'Proposal Shared': 'proposal_shared',
  Closed: 'closed',
};

function formatDateOnly(iso: string): string {
  return iso ? iso.slice(0, 10) : '—';
}

export function AdminPage({ onNavigateHome }: AdminPageProps) {
  const apiConfigured = isApiConfigured();

  // Strictly in-memory session state — NEVER persisted to localStorage or sessionStorage.
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<AdminUser | null>(null);
  const [demoPreviewOpen, setDemoPreviewOpen] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Live API records
  const [liveEmployers, setLiveEmployers] = useState<EmployerEnquiryRecord[]>([]);
  const [liveCandidates, setLiveCandidates] = useState<CandidateSubmissionRecord[]>([]);
  const [liveContacts, setLiveContacts] = useState<ContactMessageRecord[]>([]);
  const [liveJobs, setLiveJobs] = useState<AdminJobVacancyRecord[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [notificationsState, setNotificationsState] = useState<{
    emailEnabled: boolean;
    providerName: string;
    notifications: EmailNotificationRecord[];
  }>({ emailEnabled: false, providerName: 'disabled', notifications: [] });
  const [retryingNotificationId, setRetryingNotificationId] = useState<string | null>(null);

  const [userForm, setUserForm] = useState({
    fullName: '',
    email: '',
    role: 'recruiter' as AdminRole,
    password: '',
  });

  const isAuthenticated = Boolean(token && user);
  // Demo preview is ONLY permitted when no live backend API is configured.
  const isDemoMode = !isAuthenticated && !apiConfigured && demoPreviewOpen;
  const canWrite = isAuthenticated && (user?.role === 'super_admin' || user?.role === 'recruiter');
  const canAccessResumes = canWrite;
  const isSuperAdmin = isAuthenticated && user?.role === 'super_admin';

  const loadLiveData = useCallback(
    async (authToken: string, currentUser: AdminUser) => {
      setLoading(true);
      setError('');
      try {
        const [emp, cand, msg, jobs] = await Promise.all([
          fetchEmployers(authToken),
          fetchCandidates(authToken),
          fetchContacts(authToken),
          fetchAdminJobs(authToken),
        ]);
        setLiveEmployers(emp);
        setLiveCandidates(cand);
        setLiveContacts(msg);
        setLiveJobs(jobs);

        if (currentUser.role === 'super_admin') {
          const [u, logs, notifs] = await Promise.all([
            fetchAdminUsers(authToken),
            fetchAuditLogs(authToken),
            fetchAdminNotifications(authToken),
          ]);
          setUsers(u);
          setAuditLogs(logs);
          setNotificationsState(notifs);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (token && user) {
      void loadLiveData(token, user);
    }
  }, [token, user, loadLiveData]);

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

  const handleLogin = async (email: string, password: string) => {
    const session = await loginAdmin(email, password);
    setDemoPreviewOpen(false);
    setToken(session.token);
    setUser(session.user);
    setActiveSection('overview');
  };

  const handleLogout = async () => {
    if (token) await logoutAdmin(token);
    setToken('');
    setUser(null);
    setDemoPreviewOpen(false);
    setLiveEmployers([]);
    setLiveCandidates([]);
    setLiveContacts([]);
    setLiveJobs([]);
    setUsers([]);
    setAuditLogs([]);
    setNotificationsState({ emailEnabled: false, providerName: 'disabled', notifications: [] });
  };

  // Map live records or strictly isolated fictional demo datasets
  const employerRows: DashboardEmployerRow[] = useMemo(() => {
    if (isDemoMode) return DEMO_EMPLOYER_ENQUIRIES;
    return liveEmployers.map((e) => {
      const totalVacancies = e.requirements.reduce((sum, r) => sum + (r.vacancies || 0), 0);
      const firstLocation = e.requirements[0]?.jobLocation ?? '—';
      return {
        id: e.id,
        enquiryId: e.referenceId,
        companyName: e.companyName,
        contactPerson: e.contactPersonName,
        businessEmail: e.businessEmail,
        industry: e.industry,
        hiringCategory: (['IT', 'Non-IT', 'Both'].includes(e.hiringCategory)
          ? e.hiringCategory
          : 'Both') as 'IT' | 'Non-IT' | 'Both',
        vacancies: totalVacancies,
        location: firstLocation,
        dateReceived: formatDateOnly(e.createdAt),
        status: BACKEND_EMP_STATUS_MAP[e.status] ?? 'New',
      };
    });
  }, [isDemoMode, liveEmployers]);

  const candidateRows: DashboardCandidateRow[] = useMemo(() => {
    if (isDemoMode) return DEMO_CANDIDATES;
    return liveCandidates.map((c) => ({
      id: c.id,
      candidateId: c.referenceId,
      fullName: c.fullName,
      email: c.email,
      phone: c.mobileNumber,
      industry: c.preferredIndustry || c.currentIndustry,
      experience: c.totalExperience,
      currentLocation: c.currentLocation,
      noticePeriod: c.noticePeriod,
      resumeName: c.resumeOriginalName,
      resumeSizeBytes: c.resumeSizeBytes,
      registrationDate: formatDateOnly(c.createdAt),
      status: c.status,
    }));
  }, [isDemoMode, liveCandidates]);

  const ta360Rows: DashboardTa360Row[] = useMemo(() => {
    if (isDemoMode) return DEMO_TA360_ENQUIRIES;
    return liveContacts
      .filter((m) => m.enquiryType === 'TA360')
      .map((m) => ({
        id: m.id,
        companyName: m.companyName ?? '—',
        contactPerson: m.fullName,
        businessEmail: m.businessEmail,
        companySize: m.companySize ?? '—',
        recruiterCount: m.recruiterCount ?? 0,
        enquiryDate: formatDateOnly(m.createdAt),
        followUpStatus: BACKEND_TA360_STATUS_MAP[m.status] ?? 'New',
      }));
  }, [isDemoMode, liveContacts]);

  const generalRows: DashboardGeneralRow[] = useMemo(() => {
    if (isDemoMode) return DEMO_GENERAL_ENQUIRIES;
    return liveContacts
      .filter((m) => m.enquiryType !== 'TA360')
      .map((m) => ({
        id: m.id,
        referenceId: m.referenceId,
        fullName: m.fullName,
        email: m.businessEmail,
        companyName: m.companyName ?? '—',
        subject: m.subject,
        message: m.message,
        dateReceived: formatDateOnly(m.createdAt),
        status:
          (['new', 'reviewing', 'responded', 'archived'].includes(m.status)
            ? m.status
            : 'new') as DashboardGeneralRow['status'],
      }));
  }, [isDemoMode, liveContacts]);

  const jobRows: DashboardJobRow[] = useMemo(() => {
    if (isDemoMode) return DEMO_JOBS;
    return liveJobs.map((j) => {
      const linked = liveCandidates.filter((c) => c.jobVacancyId === j.id);
      return {
        id: j.id,
        title: j.title,
        companyName: j.companyName,
        discloseCompanyName: j.discloseCompanyName,
        industry: j.industry,
        functionalArea: j.functionalArea,
        location: j.location,
        experienceLevel: j.experienceLevel,
        experienceRequired: j.experienceRequired,
        employmentType: j.employmentType,
        summary: j.summary,
        status: j.status,
        datePosted: j.datePosted,
        applicationsCount: linked.length,
        applications: linked.map((c) => ({
          id: c.id,
          candidateName: c.fullName,
          email: c.email,
          experience: c.totalExperience,
          location: c.currentLocation,
          appliedDate: formatDateOnly(c.createdAt),
          status:
            c.status === 'shortlisted'
              ? 'Shortlisted'
              : c.status === 'reviewing'
                ? 'Reviewing'
                : 'New',
        })),
      };
    });
  }, [isDemoMode, liveJobs, liveCandidates]);

  const overviewCounts = useMemo(
    () => ({
      employerEnquiries: employerRows.length,
      jobSeekerRegistrations: candidateRows.length,
      ta360Enquiries: ta360Rows.length,
      generalEnquiries: generalRows.length,
      jobApplications: jobRows.reduce((sum, j) => sum + j.applicationsCount, 0),
      activeVacancies: jobRows.filter((j) => j.status === 'published').length,
    }),
    [employerRows, candidateRows, ta360Rows, generalRows, jobRows]
  );

  // Protected route gate: render login screen unless authenticated or in explicit read-only demo preview
  if (!isAuthenticated && !isDemoMode) {
    return (
      <AdminLoginView
        apiConfigured={apiConfigured}
        onLogin={handleLogin}
        onOpenDemoPreview={() => {
          if (!apiConfigured) {
            setDemoPreviewOpen(true);
            setActiveSection('overview');
          }
        }}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  const navItems: {
    id: AdminSectionId;
    label: string;
    icon: typeof LayoutDashboard;
    show: boolean;
  }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, show: true },
    { id: 'employers', label: 'Employer Enquiries', icon: Building2, show: true },
    { id: 'candidates', label: 'Candidates', icon: Users, show: true },
    { id: 'ta360', label: 'TA360 Enquiries', icon: Cpu, show: true },
    { id: 'jobs', label: 'Job Management', icon: Briefcase, show: true },
    { id: 'general', label: 'General Enquiries', icon: Mail, show: true },
    { id: 'notifications', label: 'Email Notifications', icon: Bell, show: isSuperAdmin },
    { id: 'users', label: 'Staff & Roles', icon: Shield, show: isSuperAdmin },
    { id: 'audit', label: 'Audit Log', icon: Shield, show: isSuperAdmin },
  ];

  const handleCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !user || !isSuperAdmin) return;
    setError('');
    try {
      await createAdminUser(token, userForm);
      setUserForm({ fullName: '', email: '', role: 'recruiter', password: '' });
      await loadLiveData(token, user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create staff account.');
    }
  };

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
              Admin Console
            </p>
            <nav aria-label="Admin sidebar navigation" className="space-y-1">
              {navItems
                .filter((item) => item.show)
                .map((item) => {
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
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isDemoMode ? 'Exit Demo Preview' : 'Sign Out'}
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
            {isDemoMode ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-900 whitespace-nowrap">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Unauthenticated Demo
              </span>
            ) : (
              <>
                <span className="hidden sm:inline text-xs text-ink-600">
                  <strong className="text-navy-900">{user?.fullName}</strong> ·{' '}
                  {user?.role.replace('_', ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => token && user && void loadLiveData(token, user)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-navy-900 transition-colors focus-visible:outline-2 focus-visible:outline-electric-600 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Refresh
                </button>
              </>
            )}
          </div>
        </header>

        {/* Persistent Watermark Banner when viewing Fictional Demo Data */}
        {isDemoMode && (
          <div
            role="note"
            className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2"
          >
            <span>
              <strong>DEMO PREVIEW MODE:</strong> Displaying strictly fictional sample
              records. You are <strong>not</strong> signed in and no Cloudflare database
              is connected. All write actions and resume downloads are disabled.
            </span>
            <button
              type="button"
              onClick={() => setDemoPreviewOpen(false)}
              className="font-semibold underline underline-offset-2 hover:text-navy-900 cursor-pointer whitespace-nowrap"
            >
              Return to Login Screen
            </button>
          </div>
        )}

        {/* Section Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-ink-500">
              Loading dashboard records…
            </div>
          ) : activeSection === 'overview' ? (
            <AdminOverviewSection
              counts={overviewCounts}
              isDemoMode={isDemoMode}
              onNavigateSection={handleSelectNav}
            />
          ) : activeSection === 'employers' ? (
            <AdminEmployersSection
              rows={employerRows}
              canWrite={canWrite}
              isDemoMode={isDemoMode}
              onStatusChange={(id, nextStatus) => {
                if (!token || !user || !canWrite) return;
                void updateEmployerStatus(
                  token,
                  id,
                  FRONTEND_TO_BACKEND_EMP_STATUS[nextStatus]
                )
                  .then(() => loadLiveData(token, user))
                  .catch((err) =>
                    setError(err instanceof Error ? err.message : 'Status update failed.')
                  );
              }}
            />
          ) : activeSection === 'candidates' ? (
            <AdminCandidatesSection
              rows={candidateRows}
              canAccessResumes={canAccessResumes}
              canWrite={canWrite}
              isDemoMode={isDemoMode}
              onDownloadResume={(cand) => {
                if (!token || !canAccessResumes || isDemoMode) return;
                void downloadCandidateResume(token, cand.id, cand.resumeName).catch((err) =>
                  setError(err instanceof Error ? err.message : 'Resume download failed.')
                );
              }}
              onStatusChange={(id, nextStatus) => {
                if (!token || !user || !canWrite) return;
                void updateCandidateStatus(token, id, nextStatus)
                  .then(() => loadLiveData(token, user))
                  .catch((err) =>
                    setError(err instanceof Error ? err.message : 'Candidate status update failed.')
                  );
              }}
            />
          ) : activeSection === 'ta360' ? (
            <AdminTa360Section
              rows={ta360Rows}
              canWrite={canWrite}
              isDemoMode={isDemoMode}
              onStatusChange={(id, nextStatus) => {
                if (!token || !user || !canWrite) return;
                void updateContactStatus(
                  token,
                  id,
                  FRONTEND_TO_BACKEND_TA360_STATUS[nextStatus]
                )
                  .then(() => loadLiveData(token, user))
                  .catch((err) =>
                    setError(err instanceof Error ? err.message : 'TA360 status update failed.')
                  );
              }}
            />
          ) : activeSection === 'jobs' ? (
            <AdminJobsSection
              rows={jobRows}
              canWrite={canWrite}
              isDemoMode={isDemoMode}
              onCreateJob={async (input) => {
                if (!token || !user || !canWrite) return;
                await createAdminJob(token, {
                  ...input,
                  companyName: input.companyName.trim() || undefined,
                });
                await loadLiveData(token, user);
              }}
              onUpdateJob={async (id, input) => {
                if (!token || !user || !canWrite) return;
                await updateAdminJob(token, id, input);
                await loadLiveData(token, user);
              }}
              onDeleteJob={async (id) => {
                if (!token || !user || !canWrite) return;
                await deleteAdminJob(token, id);
                await loadLiveData(token, user);
              }}
            />
          ) : activeSection === 'general' ? (
            <AdminGeneralSection
              rows={generalRows}
              canWrite={canWrite}
              isDemoMode={isDemoMode}
              onStatusChange={(id, status) => {
                if (!token || !user || !canWrite) return;
                void updateContactStatus(token, id, status)
                  .then(() => loadLiveData(token, user))
                  .catch((err) =>
                    setError(err instanceof Error ? err.message : 'Status update failed.')
                  );
              }}
            />
          ) : activeSection === 'notifications' && isSuperAdmin ? (
            <AdminNotificationsSection
              emailEnabled={notificationsState.emailEnabled}
              providerName={notificationsState.providerName}
              rows={notificationsState.notifications}
              retryingId={retryingNotificationId}
              onRetry={(notificationId) => {
                if (!token || !user) return;
                setRetryingNotificationId(notificationId);
                setError('');
                void retryAdminNotification(token, notificationId)
                  .then(async (res) => {
                    if (!res.ok && res.reason) {
                      setError(res.reason);
                    }
                    await loadLiveData(token, user);
                  })
                  .catch((err) =>
                    setError(
                      err instanceof Error ? err.message : 'Unable to retry email notification.'
                    )
                  )
                  .finally(() => setRetryingNotificationId(null));
              }}
            />
          ) : activeSection === 'users' && isSuperAdmin ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
                  Staff &amp; Role Management
                </h2>
                <p className="mt-1 text-sm text-ink-600">
                  Internal accounts only. There is no public admin registration.
                </p>
              </div>
              <form
                onSubmit={handleCreateUser}
                className="rounded-xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={userForm.fullName}
                  onChange={(e) => setUserForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Staff Email"
                  value={userForm.email}
                  onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, role: e.target.value as AdminRole }))
                  }
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="recruiter">Recruiter</option>
                  <option value="viewer">Viewer</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <input
                  required
                  type="password"
                  placeholder="Temp Password (12+ chars)"
                  value={userForm.password}
                  onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="sm:col-span-4 flex justify-end">
                  <button
                    type="submit"
                    className="rounded-md bg-electric-600 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-500 cursor-pointer"
                  >
                    Create Staff User
                  </button>
                </div>
              </form>
              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-navy-900 text-sm">{u.fullName}</p>
                      <p className="text-xs text-ink-500">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Role for ${u.email}`}
                        value={u.role}
                        onChange={(e) => {
                          if (!token || !user) return;
                          void updateAdminUser(token, u.id, {
                            role: e.target.value as AdminRole,
                          }).then(() => loadLiveData(token, user));
                        }}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                      >
                        <option value="super_admin">Super Admin</option>
                        <option value="recruiter">Recruiter</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <button
                        type="button"
                        disabled={u.id === user?.id}
                        onClick={() => {
                          if (!token || !user) return;
                          void updateAdminUser(token, u.id, { isActive: !u.isActive }).then(() =>
                            loadLiveData(token, user)
                          );
                        }}
                        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-navy-900 disabled:opacity-50 cursor-pointer"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeSection === 'audit' && isSuperAdmin ? (
            <div className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
                Security &amp; Admin Audit Log
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-surface-50 border-b border-slate-200 uppercase text-ink-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Timestamp</th>
                      <th className="px-4 py-3 font-semibold">Actor</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                      <th className="px-4 py-3 font-semibold">Resource</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-2.5 text-ink-500 whitespace-nowrap tabular-nums">
                          {log.createdAt}
                        </td>
                        <td className="px-4 py-2.5 text-navy-900">
                          {log.actorEmail ?? 'public'}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-navy-900">{log.action}</td>
                        <td className="px-4 py-2.5 text-ink-600">{log.resourceType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
