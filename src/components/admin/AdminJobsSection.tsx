import { type FormEvent, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { DETAILED_INDUSTRIES } from '../../data/industriesPageData';
import { EXPERIENCE_LEVEL_OPTIONS, FUNCTIONAL_AREA_OPTIONS } from '../../lib/jobFilters';
import type { DashboardJobRow } from '../../types/admin';
import type { ExperienceLevel } from '../../types/jobs';
import { AdminStatusBadge } from './AdminStatusBadge';

interface JobFormInput {
  title: string;
  companyName: string;
  discloseCompanyName: boolean;
  industry: string;
  functionalArea: string;
  location: string;
  experienceLevel: ExperienceLevel;
  experienceRequired: string;
  employmentType: string;
  summary: string;
  status: 'draft' | 'published' | 'closed';
}

const EMPTY_JOB_INPUT: JobFormInput = {
  title: '',
  companyName: '',
  discloseCompanyName: false,
  industry: DETAILED_INDUSTRIES[0]?.name ?? 'Information Technology & Software',
  functionalArea: FUNCTIONAL_AREA_OPTIONS[0] ?? 'Software Engineering',
  location: '',
  experienceLevel: EXPERIENCE_LEVEL_OPTIONS[1] ?? 'Mid-Level (2–5 yrs)',
  experienceRequired: '',
  employmentType: 'Full-Time',
  summary: '',
  status: 'draft',
};

interface AdminJobsSectionProps {
  rows: DashboardJobRow[];
  canWrite: boolean;
  isDemoMode: boolean;
  onCreateJob: (input: JobFormInput) => Promise<void>;
  onUpdateJob: (id: string, input: Partial<JobFormInput>) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
}

export function AdminJobsSection({
  rows,
  canWrite,
  isDemoMode,
  onCreateJob,
  onUpdateJob,
  onDeleteJob,
}: AdminJobsSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<JobFormInput>(EMPTY_JOB_INPUT);
  const [viewingAppsJob, setViewingAppsJob] = useState<DashboardJobRow | null>(null);
  const [saving, setSaving] = useState(false);

  const allowMutations = canWrite && !isDemoMode;

  useEffect(() => {
    if (!viewingAppsJob) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setViewingAppsJob(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingAppsJob]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_JOB_INPUT);
    setFormOpen(true);
  };

  const openEdit = (job: DashboardJobRow) => {
    setEditingId(job.id);
    setForm({
      title: job.title,
      companyName: job.companyName ?? '',
      discloseCompanyName: job.discloseCompanyName,
      industry: job.industry,
      functionalArea: job.functionalArea,
      location: job.location,
      experienceLevel: (job.experienceLevel as ExperienceLevel) || EMPTY_JOB_INPUT.experienceLevel,
      experienceRequired: job.experienceRequired,
      employmentType: job.employmentType,
      summary: job.summary,
      status: job.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!allowMutations) return;
    setSaving(true);
    try {
      if (editingId) {
        await onUpdateJob(editingId, form);
      } else {
        await onCreateJob(form);
      }
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_JOB_INPUT);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
            Job Vacancy Management
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Only vacancies marked <strong className="text-navy-900">Published</strong> appear on the public Careers page.
          </p>
        </div>

        <button
          type="button"
          disabled={!allowMutations}
          onClick={openCreate}
          title={
            isDemoMode
              ? 'Connect Cloudflare backend to create real vacancies'
              : !canWrite
                ? 'Read-only role'
                : 'Add a new job vacancy'
          }
          className="inline-flex items-center gap-1.5 rounded-md bg-electric-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-electric-500 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer w-fit"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Job
        </button>
      </div>

      {formOpen && allowMutations && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-navy-900">
              {editingId ? 'Edit Job Vacancy' : 'Create Job Vacancy'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close job form"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-500 hover:bg-surface-100 hover:text-navy-900 transition-colors focus-visible:outline-2 focus-visible:outline-electric-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Job Title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              placeholder="Company Name (optional)"
              value={form.companyName}
              onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
              className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
            />
            <select
              value={form.industry}
              onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              {DETAILED_INDUSTRIES.map((i) => (
                <option key={i.id} value={i.name}>
                  {i.name}
                </option>
              ))}
            </select>
            <select
              value={form.functionalArea}
              onChange={(e) => setForm((p) => ({ ...p, functionalArea: e.target.value }))}
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              {FUNCTIONAL_AREA_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Location (e.g., Bengaluru / Hybrid)"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              required
              placeholder="Experience Required (e.g., 4–7 Years)"
              value={form.experienceRequired}
              onChange={(e) => setForm((p) => ({ ...p, experienceRequired: e.target.value }))}
              className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
            />
            <select
              value={form.experienceLevel}
              onChange={(e) =>
                setForm((p) => ({ ...p, experienceLevel: e.target.value as ExperienceLevel }))
              }
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              {EXPERIENCE_LEVEL_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value as JobFormInput['status'],
                }))
              }
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Live on Careers)</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-600">
            <input
              type="checkbox"
              checked={form.discloseCompanyName}
              onChange={(e) =>
                setForm((p) => ({ ...p, discloseCompanyName: e.target.checked }))
              }
            />
            Disclose client company name publicly on the Careers page
          </label>

          <textarea
            required
            rows={3}
            placeholder="Job description summary (minimum 20 characters)"
            value={form.summary}
            onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
            className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-ink-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-navy-900 px-5 py-2 text-xs font-semibold text-white hover:bg-electric-600 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Vacancy'}
            </button>
          </div>
        </form>
      )}

      {/* Job Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[900px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-50 border-b border-slate-200 text-[11px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Job Title</th>
              <th className="px-4 py-3 font-semibold">Industry</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Applications</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-ink-500">
                  No job vacancies configured yet.
                </td>
              </tr>
            ) : (
              rows.map((job) => (
                <tr key={job.id} className="hover:bg-surface-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-navy-900">{job.title}</p>
                    <p className="text-xs text-ink-500">
                      {job.experienceRequired} · {job.employmentType}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 max-w-[180px]">
                    {job.industry}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-600 whitespace-nowrap">
                    {job.location}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <AdminStatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setViewingAppsJob(job)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer tabular-nums"
                    >
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {job.applicationsCount} View
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!allowMutations}
                        onClick={() => openEdit(job)}
                        title="Edit Job"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-navy-900 hover:border-navy-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        Edit
                      </button>
                      {job.status !== 'published' ? (
                        <button
                          type="button"
                          disabled={!allowMutations}
                          onClick={() => void onUpdateJob(job.id, { status: 'published' })}
                          className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!allowMutations}
                          onClick={() => void onUpdateJob(job.id, { status: 'closed' })}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-ink-600 hover:text-navy-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Close
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!allowMutations}
                        aria-label={`Delete ${job.title}`}
                        onClick={() => void onDeleteJob(job.id)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-ink-500 hover:text-red-700 hover:border-red-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Applications Modal */}
      {viewingAppsJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-apps-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingAppsJob(null);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-electric-600 flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Applications {isDemoMode ? '(Sample Demo Data)' : ''}
                </p>
                <h3 id="job-apps-title" className="font-display text-lg font-bold text-navy-900 mt-0.5 truncate">
                  {viewingAppsJob.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close applications dialog"
                onClick={() => setViewingAppsJob(null)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-500 hover:bg-surface-100 hover:text-navy-900 transition-colors focus-visible:outline-2 focus-visible:outline-electric-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 sm:p-6 overflow-y-auto">
              {(viewingAppsJob.applications ?? []).length === 0 ? (
                <p className="text-sm text-ink-500 text-center py-6">
                  {isDemoMode
                    ? 'No sample applications attached to this demo vacancy.'
                    : 'No applications linked to this vacancy yet.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {(viewingAppsJob.applications ?? []).map((app) => (
                    <div key={app.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy-900">{app.candidateName}</p>
                        <p className="text-xs text-ink-500 break-words">
                          {app.email} · {app.experience} · {app.location}
                        </p>
                      </div>
                      <div className="sm:text-right shrink-0 flex sm:block items-center gap-3">
                        <AdminStatusBadge status={app.status} />
                        <p className="text-[11px] text-ink-500 sm:mt-1 tabular-nums">{app.appliedDate}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
