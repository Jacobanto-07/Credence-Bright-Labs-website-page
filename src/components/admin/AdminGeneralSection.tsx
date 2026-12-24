import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { DashboardGeneralRow } from '../../types/admin';
import { AdminStatusBadge } from './AdminStatusBadge';

interface AdminGeneralSectionProps {
  rows: DashboardGeneralRow[];
  canWrite: boolean;
  isDemoMode: boolean;
  onStatusChange: (id: string, status: DashboardGeneralRow['status']) => void;
}

export function AdminGeneralSection({
  rows,
  canWrite,
  isDemoMode,
  onStatusChange,
}: AdminGeneralSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter && row.status !== statusFilter) return false;
      if (q) {
        const hay = `${row.referenceId} ${row.fullName} ${row.email} ${row.subject} ${row.companyName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
          General Enquiries
        </h2>
        <p className="mt-1 text-sm text-ink-600">
          Separate table for general corporate questions and partnership requests.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference ID, name, email, or subject..."
            aria-label="Search general enquiries"
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter general enquiries by status"
          className="md:col-span-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="reviewing">Reviewing</option>
          <option value="responded">Responded</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[820px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-50 border-b border-slate-200 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Reference</th>
              <th className="px-4 py-3 font-semibold">Contact</th>
              <th className="px-4 py-3 font-semibold">Company</th>
              <th className="px-4 py-3 font-semibold">Subject &amp; Message</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-ink-500">
                  No general enquiries found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-surface-50/70 align-top">
                  <td className="px-4 py-3.5 font-mono text-xs text-electric-600 whitespace-nowrap">
                    {row.referenceId}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-semibold text-navy-900">{row.fullName}</p>
                    <p className="text-xs text-ink-500">{row.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 whitespace-nowrap">
                    {row.companyName}
                  </td>
                  <td className="px-4 py-3.5 max-w-md">
                    <p className="font-semibold text-navy-900">{row.subject}</p>
                    <p className="text-xs text-ink-600 mt-0.5 line-clamp-2">{row.message}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-500 tabular-nums whitespace-nowrap">
                    {row.dateReceived}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {canWrite && !isDemoMode ? (
                      <select
                        aria-label={`Status for ${row.subject}`}
                        value={row.status}
                        onChange={(e) =>
                          onStatusChange(row.id, e.target.value as DashboardGeneralRow['status'])
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                      >
                        <option value="new">New</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="responded">Responded</option>
                        <option value="archived">Archived</option>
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
