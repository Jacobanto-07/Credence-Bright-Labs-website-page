import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  type DashboardEmployerRow,
  EMPLOYER_WORKFLOW_STATUSES,
  type EmployerWorkflowStatus,
} from '../../types/admin';
import { AdminStatusBadge } from './AdminStatusBadge';

interface AdminEmployersSectionProps {
  rows: DashboardEmployerRow[];
  canWrite: boolean;
  isDemoMode: boolean;
  onStatusChange: (id: string, nextStatus: EmployerWorkflowStatus) => void;
}

export function AdminEmployersSection({
  rows,
  canWrite,
  isDemoMode,
  onStatusChange,
}: AdminEmployersSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');

  const industries = useMemo(
    () => Array.from(new Set(rows.map((r) => r.industry))).sort(),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter && row.status !== statusFilter) return false;
      if (industryFilter && row.industry !== industryFilter) return false;
      if (q) {
        const hay = `${row.enquiryId} ${row.companyName} ${row.contactPerson} ${row.businessEmail} ${row.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, statusFilter, industryFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
          Employer Enquiry Management
        </h2>
        <p className="mt-1 text-sm text-ink-600">
          Track multi-industry corporate hiring enquiries from initial contact through conversion.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, company, contact, or location..."
            aria-label="Search employer enquiries"
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
          />
        </div>
        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          aria-label="Filter by industry"
          className="md:col-span-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Industries</option>
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by enquiry status"
          className="md:col-span-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Statuses</option>
          {EMPLOYER_WORKFLOW_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[980px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-50 border-b border-slate-200 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Enquiry ID</th>
              <th className="px-4 py-3 font-semibold">Company Name</th>
              <th className="px-4 py-3 font-semibold">Contact Person</th>
              <th className="px-4 py-3 font-semibold">Industry</th>
              <th className="px-4 py-3 font-semibold">Hiring Category</th>
              <th className="px-4 py-3 font-semibold text-right">Vacancies</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Date Received</th>
              <th className="px-4 py-3 font-semibold">Enquiry Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-sm text-ink-500">
                  No matching employer enquiries found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-surface-50/70">
                  <td className="px-4 py-3.5 font-mono text-xs text-electric-600 whitespace-nowrap">
                    {row.enquiryId}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-navy-900">
                    {row.companyName}
                  </td>
                  <td className="px-4 py-3.5 text-ink-700">
                    <p>{row.contactPerson}</p>
                    <p className="text-xs text-ink-500">{row.businessEmail}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 max-w-[180px]">
                    {row.industry}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-navy-900 whitespace-nowrap">
                    {row.hiringCategory}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-navy-900 tabular-nums">
                    {row.vacancies}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 whitespace-nowrap">
                    {row.location}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-500 tabular-nums whitespace-nowrap">
                    {row.dateReceived}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {canWrite && !isDemoMode ? (
                      <select
                        aria-label={`Status for ${row.companyName}`}
                        value={row.status}
                        onChange={(e) =>
                          onStatusChange(row.id, e.target.value as EmployerWorkflowStatus)
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                      >
                        {EMPLOYER_WORKFLOW_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <AdminStatusBadge status={row.status} />
                    )}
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
