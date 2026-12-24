import {
  ArrowRight,
  Briefcase,
  Building2,
  Cpu,
  FileText,
  Mail,
  Users,
} from 'lucide-react';
import type { AdminSectionId } from '../../types/admin';

interface AdminOverviewCounts {
  employerEnquiries: number;
  jobSeekerRegistrations: number;
  ta360Enquiries: number;
  generalEnquiries: number;
  jobApplications: number;
  activeVacancies: number;
}

interface AdminOverviewSectionProps {
  counts: AdminOverviewCounts;
  isDemoMode: boolean;
  onNavigateSection: (section: AdminSectionId) => void;
}

export function AdminOverviewSection({
  counts,
  isDemoMode,
  onNavigateSection,
}: AdminOverviewSectionProps) {
  const cards: {
    label: string;
    value: number;
    description: string;
    icon: typeof Building2;
    target: AdminSectionId;
  }[] = [
    {
      label: 'Employer Enquiries',
      value: counts.employerEnquiries,
      description: 'Corporate hiring requests across IT & non-IT',
      icon: Building2,
      target: 'employers',
    },
    {
      label: 'Job Seeker Registrations',
      value: counts.jobSeekerRegistrations,
      description: 'Candidate profiles with resume attachments',
      icon: Users,
      target: 'candidates',
    },
    {
      label: 'TA360 Product Enquiries',
      value: counts.ta360Enquiries,
      description: 'SaaS walkthrough & platform requests',
      icon: Cpu,
      target: 'ta360',
    },
    {
      label: 'General Enquiries',
      value: counts.generalEnquiries,
      description: 'Business partnerships & direct questions',
      icon: Mail,
      target: 'general',
    },
    {
      label: 'Job Applications',
      value: counts.jobApplications,
      description: 'Applications linked to published vacancies',
      icon: FileText,
      target: 'jobs',
    },
    {
      label: 'Active Job Vacancies',
      value: counts.activeVacancies,
      description: 'Currently published on Careers page',
      icon: Briefcase,
      target: 'jobs',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
          Operations Overview
        </h2>
        <p className="mt-1 text-sm text-ink-600">
          {isDemoMode
            ? 'Showing fictional sample counts for layout inspection only. No backend database is connected.'
            : 'Live summary of corporate enquiries, candidate submissions, and active vacancies.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateSection(card.target)}
              className="group text-left rounded-xl border border-slate-200 bg-white p-5 sm:p-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-ink-500 uppercase tracking-wide">
                    {card.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                    {card.value}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-electric-50 text-electric-600 group-hover:bg-electric-600 group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-ink-500">
                <span>{card.description}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-electric-600 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-bold text-navy-900">
            Data Separation &amp; Access Policy
          </h3>
          <ul className="mt-3 space-y-2 text-xs sm:text-sm text-ink-600 leading-relaxed list-disc pl-5">
            <li>Employer enquiries, candidate profiles, TA360 requests, and general messages are separated into distinct tables.</li>
            <li>Candidate personal details and resumes remain restricted to authorized administrators.</li>
            <li>Only vacancies marked <strong className="text-navy-900">Published</strong> appear on the public Careers page.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-bold text-navy-900">
            Standalone Website Architecture
          </h3>
          <ul className="mt-3 space-y-2 text-xs sm:text-sm text-ink-600 leading-relaxed list-disc pl-5">
            <li>Corporate website operates cleanly without backend API calls or environment-variable dependencies.</li>
            <li>Public enquiries are handled directly via business email and office telephone channels.</li>
            <li>Separate from the standalone Credence TA360 SaaS application and login environment.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
