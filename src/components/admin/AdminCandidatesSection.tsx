import { useMemo, useState } from 'react';
import { Download, Lock, Search } from 'lucide-react';
import { formatFileSize } from '../../lib/enquiryValidation';
import type { DashboardCandidateRow } from '../../types/admin';
import { AdminStatusBadge } from './AdminStatusBadge';

interface AdminCandidatesSectionProps {
  rows: DashboardCandidateRow[];
  canAccessResumes: boolean;
  canWrite: boolean;
  isDemoMode: boolean;
  onDownloadResume: (candidate: DashboardCandidateRow) => void;
  onStatusChange: (id: string, status: DashboardCandidateRow['status']) => void;
}

const CANDIDATE_STATUS_OPTIONS: DashboardCandidateRow['status'][] = [
  'new',
  'reviewing',
  'shortlisted',
  'archived',
];

export function AdminCandidatesSection({
  rows,
  canAccessResumes,
  canWrite,
  isDemoMode,
  onDownloadResume,
  onStatusChange,
}: AdminCandidatesSectionProps) {
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [noticeFilter, setNoticeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const industries = useMemo(
    () => Array.from(new Set(rows.map((r) => r.industry))).sort(),
    [rows]
  );
  const noticeOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.noticePeriod))).sort(),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (industryFilter && row.industry !== industryFilter) return false;
      if (noticeFilter && row.noticePeriod !== noticeFilter) return false;
      if (statusFilter && row.status !== statusFilter) return false;
      if (q) {
        const hay = `${row.candidateId} ${row.fullName} ${row.email} ${row.currentLocation} ${row.industry}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, industryFilter, noticeFilter, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
            Candidate Management
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Candidate contact details and resumes are restricted to authorised recruitment administrators.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-ink-600 w-fit">
          <Lock className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
          Restricted Resume Access (Demo)
        </span>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, name, email, or location..."
            aria-label="Search candidates"
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
          />
        </div>
        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          aria-label="Filter candidates by industry"
          className="md:col-span-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Industries</option>
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <select
          value={noticeFilter}
          onChange={(e) => setNoticeFilter(e.target.value)}
          aria-label="Filter candidates by notice period"
          className="md:col-span-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Notice Periods</option>
          {noticeOptions.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter candidates by status"
          className="md:col-span-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Statuses</option>
          {CANDIDATE_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[1220px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-50 border-b border-slate-200 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Candidate ID</th>
              <th className="px-4 py-3 font-semibold">Candidate Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">Industry</th>
              <th className="px-4 py-3 font-semibold">Experience</th>
              <th className="px-4 py-3 font-semibold">Current Location</th>
              <th className="px-4 py-3 font-semibold">Notice Period</th>
              <th className="px-4 py-3 font-semibold">Resume</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Registered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-12 text-center text-sm text-ink-500">
                  No matching candidate records found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-surface-50/70">
                  <td className="px-4 py-3.5 font-mono text-xs text-electric-600 whitespace-nowrap">
                    {row.candidateId}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-navy-900 whitespace-nowrap">
                    {row.fullName}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-700">{row.email}</td>
                  <td className="px-4 py-3.5 text-xs text-ink-700 tabular-nums whitespace-nowrap">
                    {row.phone}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 max-w-[170px]">
                    {row.industry}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-navy-900 whitespace-nowrap">
                    {row.experience}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 whitespace-nowrap">
                    {row.currentLocation}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 whitespace-nowrap">
                    {row.noticePeriod}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {canAccessResumes && !isDemoMode ? (
                      <button
                        type="button"
                        onClick={() => onDownloadResume(row)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:border-electric-600 hover:text-electric-600 transition-colors cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatFileSize(row.resumeSizeBytes)}
                      </button>
                    ) : (
                      <span
                        title={
                          isDemoMode
                            ? 'Demo record — no file exists in storage'
                            : 'Authorised recruiter or super admin access required'
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-ink-500"
                      >
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {isDemoMode ? 'Demo Only' : 'Restricted'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {canWrite && !isDemoMode ? (
                      <select
                        aria-label={`Status for ${row.fullName}`}
                        value={row.status}
                        onChange={(e) =>
                          onStatusChange(row.id, e.target.value as DashboardCandidateRow['status'])
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                      >
                        {CANDIDATE_STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <AdminStatusBadge status={row.status} />
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-500 tabular-nums whitespace-nowrap">
                    {row.registrationDate}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
