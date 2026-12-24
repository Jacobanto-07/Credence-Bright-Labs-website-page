import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  type DashboardTa360Row,
  TA360_FOLLOW_UP_STATUSES,
  type Ta360FollowUpStatus,
} from '../../types/admin';
import { AdminStatusBadge } from './AdminStatusBadge';

interface AdminTa360SectionProps {
  rows: DashboardTa360Row[];
  canWrite: boolean;
  isDemoMode: boolean;
  onStatusChange?: (id: string, status: Ta360FollowUpStatus) => void;
}

export function AdminTa360Section({
  rows,
  canWrite,
  isDemoMode,
  onStatusChange,
}: AdminTa360SectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter && row.followUpStatus !== statusFilter) return false;
      if (q) {
        const hay = `${row.companyName} ${row.contactPerson} ${row.businessEmail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
          TA360 Product Enquiries
        </h2>
        <p className="mt-1 text-sm text-ink-600">
          Separate pipeline for Credence TA360 demonstration and SaaS licensing requests.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, contact person, or business email..."
            aria-label="Search TA360 enquiries"
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by follow-up status"
          className="md:col-span-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Follow-up Statuses</option>
          {TA360_FOLLOW_UP_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[860px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-50 border-b border-slate-200 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Company Name</th>
              <th className="px-4 py-3 font-semibold">Contact Person</th>
              <th className="px-4 py-3 font-semibold">Business Email</th>
              <th className="px-4 py-3 font-semibold">Company Size</th>
              <th className="px-4 py-3 font-semibold text-right">Recruiters</th>
              <th className="px-4 py-3 font-semibold">Enquiry Date</th>
              <th className="px-4 py-3 font-semibold">Follow-up Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-ink-500">
                  No TA360 product enquiries found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-surface-50/70">
                  <td className="px-4 py-3.5 font-semibold text-navy-900">
                    {row.companyName}
                  </td>
                  <td className="px-4 py-3.5 text-ink-700">{row.contactPerson}</td>
                  <td className="px-4 py-3.5 text-xs text-ink-700">{row.businessEmail}</td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 whitespace-nowrap">
                    {row.companySize}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-navy-900 tabular-nums">
                    {row.recruiterCount}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-500 tabular-nums whitespace-nowrap">
                    {row.enquiryDate}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {canWrite && !isDemoMode && onStatusChange ? (
                      <select
                        aria-label={`Follow-up status for ${row.companyName}`}
                        value={row.followUpStatus}
                        onChange={(e) =>
                          onStatusChange(row.id, e.target.value as Ta360FollowUpStatus)
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                      >
                        {TA360_FOLLOW_UP_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <AdminStatusBadge status={row.followUpStatus} />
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
