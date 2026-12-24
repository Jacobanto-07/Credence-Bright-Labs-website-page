import { useMemo, useState } from 'react';
import { Bell, Info, RefreshCw, Search } from 'lucide-react';
import type { EmailNotificationRecord } from '../../services/adminService';
import { AdminStatusBadge } from './AdminStatusBadge';

interface AdminNotificationsSectionProps {
  emailEnabled: boolean;
  providerName: string;
  rows: EmailNotificationRecord[];
  retryingId: string | null;
  onRetry: (id: string) => void;
}

export function AdminNotificationsSection({
  emailEnabled,
  providerName,
  rows,
  retryingId,
  onRetry,
}: AdminNotificationsSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter && row.status !== statusFilter) return false;
      if (q) {
        const hay = `${row.referenceId} ${row.templateKey} ${row.recipientMasked} ${row.eventType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
            Email Notification Logs &amp; Retries
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Privacy-minimized delivery log for workflow acknowledgements and internal team alerts.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-navy-900 w-fit">
          <Bell className="h-3.5 w-3.5 text-electric-600" aria-hidden="true" />
          Provider: {providerName}
        </span>
      </div>

      {!emailEnabled && (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
        >
          <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Server-side email delivery is currently <strong>disabled</strong>. Workflow
            notifications are recorded below without transmitting emails until{' '}
            <code className="font-mono bg-amber-100 px-1 rounded">EMAIL_ENABLED=&quot;true&quot;</code>, a
            verified sender, and <code className="font-mono bg-amber-100 px-1 rounded">EMAIL_PROVIDER_API_KEY</code> are
            configured in Cloudflare Workers.
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference ID, template, masked recipient..."
            aria-label="Search notifications"
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-2 focus:outline-electric-600/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter notifications by status"
          className="md:col-span-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
        >
          <option value="">All Statuses</option>
          <option value="sent">Sent</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="disabled">Disabled</option>
          <option value="skipped_duplicate">Skipped Duplicate</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[1080px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-50 border-b border-slate-200 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Reference ID</th>
              <th className="px-4 py-3 font-semibold">Template</th>
              <th className="px-4 py-3 font-semibold">Audience</th>
              <th className="px-4 py-3 font-semibold">Recipient (Masked)</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Attempts</th>
              <th className="px-4 py-3 font-semibold">Detail / Next Retry</th>
              <th className="px-4 py-3 font-semibold">Timestamp</th>
              <th className="px-4 py-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-sm text-ink-500">
                  No email notification log entries found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const canRetry =
                  emailEnabled && (row.status === 'failed' || row.status === 'disabled' || row.status === 'pending');
                return (
                  <tr key={row.id} className="hover:bg-surface-50/70">
                    <td className="px-4 py-3.5 font-mono text-xs text-electric-600 whitespace-nowrap">
                      {row.referenceId}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-navy-900 whitespace-nowrap">
                      {row.templateKey}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-600 capitalize whitespace-nowrap">
                      {row.audience}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-700 whitespace-nowrap">
                      {row.recipientMasked}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <AdminStatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-navy-900 tabular-nums">
                      {row.attemptCount}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-600 max-w-xs">
                      {row.lastErrorSummary ? (
                        <span className="line-clamp-2">{row.lastErrorSummary}</span>
                      ) : row.sentAt ? (
                        <span className="text-emerald-700">Delivered {row.sentAt.slice(0, 10)}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-500 tabular-nums whitespace-nowrap">
                      {row.createdAt.slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!canRetry || retryingId === row.id}
                        onClick={() => onRetry(row.id)}
                        title={
                          emailEnabled
                            ? 'Retry sending this workflow email'
                            : 'Configure transactional email provider to enable retries'
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900 hover:border-electric-600 hover:text-electric-600 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${retryingId === row.id ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        {retryingId === row.id ? 'Retrying…' : 'Retry'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
