const STATUS_STYLES: Record<string, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  contacted: 'bg-sky-50 text-sky-700 border-sky-200',
  reviewing: 'bg-amber-50 text-amber-700 border-amber-200',
  'in discussion': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'demo scheduled': 'bg-violet-50 text-violet-700 border-violet-200',
  'proposal shared': 'bg-purple-50 text-purple-700 border-purple-200',
  'requirement received': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  responded: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-300',
  archived: 'bg-slate-100 text-slate-500 border-slate-200',
  disabled: 'bg-slate-100 text-slate-600 border-slate-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  sent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  skipped_duplicate: 'bg-slate-100 text-slate-600 border-slate-200',
};

interface AdminStatusBadgeProps {
  status: string;
}

export function AdminStatusBadge({ status }: AdminStatusBadgeProps) {
  const key = status.toLowerCase();
  const colorClass = STATUS_STYLES[key] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  const label = status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${colorClass}`}
    >
      {label}
    </span>
  );
}
