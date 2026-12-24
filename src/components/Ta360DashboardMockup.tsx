import { useState } from 'react';
import {
  Activity,
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import {
  SAMPLE_DAILY_ACTIVITIES,
  SAMPLE_MIS_MONTHLY,
  SAMPLE_MIS_WEEKLY,
  SAMPLE_RECRUITERS,
  SAMPLE_REQUIREMENTS,
} from '../data/ta360PageData';

type DashboardTab = 'overview' | 'requirements' | 'recruiters' | 'daily' | 'mis';

interface Ta360DashboardMockupProps {
  variant?: 'hero' | 'showcase';
}

const SIDEBAR_ITEMS: {
  id: DashboardTab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'requirements', label: 'Requirements', icon: ClipboardList },
  { id: 'recruiters', label: 'Recruiters & Targets', icon: Users },
  { id: 'daily', label: 'Daily Tracker', icon: Activity },
  { id: 'mis', label: 'MIS Reports', icon: BarChart3 },
];

function StatusLabel({ status }: { status: 'Active' | 'Interviewing' | 'Priority' }) {
  const colorClass =
    status === 'Priority'
      ? 'text-amber-700'
      : status === 'Interviewing'
        ? 'text-electric-600'
        : 'text-slate-600';

  return <span className={`text-xs font-semibold ${colorClass}`}>{status}</span>;
}

export function Ta360DashboardMockup({
  variant = 'showcase',
}: Ta360DashboardMockupProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [misPeriod, setMisPeriod] = useState<'weekly' | 'monthly'>('weekly');

  const isHero = variant === 'hero';
  const misRows = misPeriod === 'weekly' ? SAMPLE_MIS_WEEKLY : SAMPLE_MIS_MONTHLY;

  if (isHero) {
    return (
      <div className="rounded-xl border border-white/15 bg-navy-900 shadow-2xl overflow-hidden">
        {/* Desktop application window bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-navy-950 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15 shrink-0" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15 shrink-0" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15 shrink-0" aria-hidden="true" />
            <span className="ml-1.5 font-display text-[11px] font-semibold tracking-wide text-slate-300 truncate">
              Credence TA360 · Workspace
            </span>
          </div>
          <span className="text-[11px] text-blue-300/90 whitespace-nowrap">
            Sample Preview
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[148px_1fr] bg-surface-50 text-ink-900">
          {/* Compact Sidebar */}
          <div className="hidden sm:flex flex-col bg-navy-900 text-slate-300 p-3.5 border-r border-white/10">
            <div className="flex items-center gap-2 font-display text-xs font-bold tracking-wider text-white mb-5 px-2">
              <img
                src="/assets/aistudio/credence_ta360_mark_blue.webp"
                alt=""
                aria-hidden="true"
                width={16}
                height={16}
                decoding="async"
                className="h-4 w-4 object-contain shrink-0"
              />
              <span>TA360</span>
            </div>
            <div className="space-y-1 text-[11px]">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.id === 'overview';
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md ${
                      active
                        ? 'bg-electric-600 text-white font-semibold'
                        : 'text-slate-300/85'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-auto pt-4 border-t border-white/10 flex items-center gap-2 px-2 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-300 shrink-0" aria-hidden="true" />
              <span className="truncate">Admin Access</span>
            </div>
          </div>

          {/* Hero Preview Main Body */}
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-sm font-bold text-navy-900">
                  Recruitment Overview
                </p>
                <p className="text-[11px] text-ink-500">
                  Sample Demonstration Data
                </p>
              </div>
              <span className="text-[11px] font-medium text-electric-600 whitespace-nowrap">
                Daily Target View
              </span>
            </div>

            {/* Summary KPI strip inside screen */}
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Active Reqs', value: '23' },
                { label: 'Today Activity', value: '40' },
                { label: 'Avg Target', value: '87%' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg bg-white border border-slate-200 px-3 py-2.5"
                >
                  <p className="text-[10px] text-ink-500 truncate">{stat.label}</p>
                  <p className="mt-0.5 font-display text-lg font-bold text-navy-900 tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Compact Requirements Preview */}
            <div className="rounded-lg bg-white border border-slate-200 overflow-hidden">
              <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-navy-900">
                  Open Requirements
                </span>
                <span className="text-ink-500">Assigned Recruiter</span>
              </div>
              <div className="divide-y divide-slate-100 text-[11px]">
                {SAMPLE_REQUIREMENTS.slice(0, 3).map((row) => (
                  <div
                    key={row.code}
                    className="flex items-center justify-between gap-3 px-3.5 py-2"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-navy-900 truncate">
                        {row.role}
                      </p>
                      <p className="text-[10px] text-ink-500 tabular-nums">
                        {row.code} · {row.submissions} submissions
                      </p>
                    </div>
                    <span className="text-ink-600 shrink-0">{row.assignedTo}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Target Bars */}
            <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-navy-900">
                  Recruiter Target Progress
                </span>
                <span className="text-ink-500">Sample</span>
              </div>
              {SAMPLE_RECRUITERS.slice(0, 3).map((rec) => {
                const pct = Math.min(
                  100,
                  Math.round((rec.completedToday / rec.dailyTarget) * 100)
                );
                return (
                  <div key={rec.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-navy-900 font-medium">{rec.name}</span>
                      <span className="text-ink-500 tabular-nums">
                        {rec.completedToday}/{rec.dailyTarget}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-electric-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Full Interactive Showcase Dashboard
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xl overflow-hidden">
      {/* Application Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-navy-950 text-white border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          </div>
          <span className="font-display text-xs font-semibold tracking-wide text-slate-200">
            Credence TA360 · Recruitment Management Workspace
          </span>
        </div>
        <span className="text-xs font-medium text-blue-300">
          Sample Demonstration Data
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[224px_1fr] min-h-[540px]">
        {/* Left Sidebar Navigation */}
        <aside className="bg-navy-900 text-slate-300 p-4 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between">
          <div>
            <div className="px-3 pb-4 mb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/aistudio/credence_ta360_mark_blue.webp"
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  decoding="async"
                  className="h-5 w-5 object-contain shrink-0"
                />
                <p className="font-display text-sm font-bold tracking-[0.06em] text-white">
                  CREDENCE TA360
                </p>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Sample Team Workspace
              </p>
            </div>

            <div
              role="tablist"
              aria-label="TA360 showcase views"
              className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0"
            >
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex min-h-[38px] items-center gap-2.5 px-3 py-2 rounded-md text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-electric-400 ${
                      isActive
                        ? 'bg-electric-600 text-white'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:block pt-4 mt-6 border-t border-white/10 px-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-electric-400 shrink-0" aria-hidden="true" />
              <span className="font-medium">Role-Based View</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
              Administrator perspective showing sample team records.
            </p>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="bg-surface-50 p-5 sm:p-7 overflow-x-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    Recruitment Operations Overview
                  </h3>
                  <p className="text-xs text-ink-500 mt-0.5">
                    Summary view of active requirements, recruiter targets, and daily activity (sample data)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('mis')}
                  className="text-xs font-semibold text-electric-600 hover:text-navy-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  View MIS Reporting
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Active Requirements', value: '23', sub: 'Across 5 functions' },
                  { label: 'Assigned Recruiters', value: '5', sub: 'Role-based accounts' },
                  { label: 'Daily Activities Logged', value: '40', sub: 'Sample day record' },
                  { label: 'Team Target Progress', value: '87%', sub: '40 of 46 target items' },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg bg-white border border-slate-200 p-4"
                  >
                    <p className="text-xs text-ink-500">{metric.label}</p>
                    <p className="mt-1.5 font-display text-2xl font-bold text-navy-900 tabular-nums">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-500">{metric.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-7 rounded-lg bg-white border border-slate-200 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                    <span className="font-display text-sm font-semibold text-navy-900">
                      Recent Requirements
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('requirements')}
                      className="text-xs font-medium text-electric-600 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {SAMPLE_REQUIREMENTS.slice(0, 4).map((req) => (
                      <div
                        key={req.code}
                        className="grid grid-cols-1 sm:grid-cols-[1.5fr_0.9fr_0.6fr] gap-1 sm:gap-3 items-start sm:items-center px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-navy-900 truncate">
                            {req.role}
                          </p>
                          <p className="text-[11px] text-ink-500 tabular-nums">
                            {req.code} · {req.functionArea}
                          </p>
                        </div>
                        <span className="text-ink-600 truncate">{req.assignedTo}</span>
                        <div className="sm:text-right">
                          <StatusLabel status={req.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 rounded-lg bg-white border border-slate-200 p-4">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <span className="font-display text-sm font-semibold text-navy-900">
                      Daily Targets
                    </span>
                    <Target className="h-4 w-4 text-electric-600" aria-hidden="true" />
                  </div>
                  <div className="space-y-3.5">
                    {SAMPLE_RECRUITERS.slice(0, 4).map((rec) => {
                      const pct = Math.min(
                        100,
                        Math.round((rec.completedToday / rec.dailyTarget) * 100)
                      );
                      return (
                        <div key={rec.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-navy-900">
                              {rec.name}
                            </span>
                            <span className="text-ink-500 tabular-nums">
                              {rec.completedToday} / {rec.dailyTarget} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-electric-600 transition-[width] duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'requirements' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Requirement Management
                </h3>
                <p className="text-xs text-ink-500 mt-0.5">
                  Structured open requirements with assigned ownership and submission counts (sample data)
                </p>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[560px]">
                  <thead className="bg-surface-50 border-b border-slate-200 text-ink-500 font-semibold">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Position Title</th>
                      <th className="px-4 py-3">Function</th>
                      <th className="px-4 py-3">Assigned Recruiter</th>
                      <th className="px-4 py-3 text-right">Submissions</th>
                      <th className="px-4 py-3 text-right">Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SAMPLE_REQUIREMENTS.map((row) => (
                      <tr key={row.code} className="hover:bg-surface-50/80">
                        <td className="px-4 py-3 font-medium text-ink-500 tabular-nums">
                          {row.code}
                        </td>
                        <td className="px-4 py-3 font-semibold text-navy-900">
                          {row.role}
                        </td>
                        <td className="px-4 py-3 text-ink-600">
                          {row.functionArea}
                        </td>
                        <td className="px-4 py-3 text-ink-600">{row.assignedTo}</td>
                        <td className="px-4 py-3 text-right font-semibold text-navy-900 tabular-nums">
                          {row.submissions}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <StatusLabel status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'recruiters' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Recruiter List &amp; Target Management
                </h3>
                <p className="text-xs text-ink-500 mt-0.5">
                  Organised accounts, role-based access levels, active requirements, and daily targets (sample data)
                </p>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[560px]">
                  <thead className="bg-surface-50 border-b border-slate-200 text-ink-500 font-semibold">
                    <tr>
                      <th className="px-4 py-3">Recruiter</th>
                      <th className="px-4 py-3">Assigned Role</th>
                      <th className="px-4 py-3">Access Level</th>
                      <th className="px-4 py-3 text-right">Active Reqs</th>
                      <th className="px-4 py-3 text-right">Daily Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SAMPLE_RECRUITERS.map((rec) => (
                      <tr key={rec.name} className="hover:bg-surface-50/80">
                        <td className="px-4 py-3 font-semibold text-navy-900">
                          {rec.name}
                        </td>
                        <td className="px-4 py-3 text-ink-600">{rec.roleLabel}</td>
                        <td className="px-4 py-3 font-medium text-electric-600">
                          {rec.accessLevel}
                        </td>
                        <td className="px-4 py-3 text-right text-navy-900 tabular-nums">
                          {rec.activeRequirements}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-navy-900 tabular-nums">
                          {rec.completedToday} / {rec.dailyTarget}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'daily' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Daily Recruitment Tracker
                </h3>
                <p className="text-xs text-ink-500 mt-0.5">
                  Chronological record of daily recruitment actions logged by the team (sample data)
                </p>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 divide-y divide-slate-100">
                {SAMPLE_DAILY_ACTIVITIES.map((entry) => (
                  <div
                    key={`${entry.time}-${entry.recruiter}`}
                    className="grid grid-cols-1 sm:grid-cols-[88px_120px_1fr] gap-1.5 sm:gap-4 px-4 py-3.5 text-xs items-baseline"
                  >
                    <span className="text-ink-500 tabular-nums font-medium">
                      {entry.time}
                    </span>
                    <span className="font-semibold text-navy-900">
                      {entry.recruiter}
                    </span>
                    <div className="min-w-0">
                      <span className="text-navy-900">{entry.action}</span>
                      <span className="text-ink-500"> · {entry.requirement}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'mis' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    Weekly &amp; Monthly MIS Report
                  </h3>
                  <p className="text-xs text-ink-500 mt-0.5">
                    Team productivity and target attainment overview (sample demonstration data)
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-200/80">
                  {(['weekly', 'monthly'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setMisPeriod(period)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded capitalize transition-colors cursor-pointer ${
                        misPeriod === period
                          ? 'bg-white text-navy-900 shadow-xs'
                          : 'text-ink-600 hover:text-navy-900'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[540px]">
                  <thead className="bg-surface-50 border-b border-slate-200 text-ink-500 font-semibold">
                    <tr>
                      <th className="px-4 py-3">Recruiter</th>
                      <th className="px-4 py-3 text-right">Profiles Sourced</th>
                      <th className="px-4 py-3 text-right">Submissions</th>
                      <th className="px-4 py-3 text-right">Interviews</th>
                      <th className="px-4 py-3 w-48">Target Attainment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {misRows.map((row) => (
                      <tr key={row.recruiter}>
                        <td className="px-4 py-3 font-semibold text-navy-900">
                          {row.recruiter}
                        </td>
                        <td className="px-4 py-3 text-right text-ink-600 tabular-nums">
                          {row.sourcing}
                        </td>
                        <td className="px-4 py-3 text-right text-ink-600 tabular-nums">
                          {row.submissions}
                        </td>
                        <td className="px-4 py-3 text-right text-ink-600 tabular-nums">
                          {row.interviews}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-electric-600 transition-[width] duration-300"
                                style={{ width: `${row.targetPct}%` }}
                              />
                            </div>
                            <span className="font-semibold text-navy-900 tabular-nums w-9 text-right">
                              {row.targetPct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
