export type AdminSectionId =
  | 'overview'
  | 'employers'
  | 'candidates'
  | 'ta360'
  | 'jobs'
  | 'general'
  | 'notifications'
  | 'users'
  | 'audit';

export type EmployerWorkflowStatus =
  | 'New'
  | 'Contacted'
  | 'In Discussion'
  | 'Requirement Received'
  | 'Converted'
  | 'Closed';

export const EMPLOYER_WORKFLOW_STATUSES: readonly EmployerWorkflowStatus[] = [
  'New',
  'Contacted',
  'In Discussion',
  'Requirement Received',
  'Converted',
  'Closed',
] as const;

export type Ta360FollowUpStatus =
  | 'New'
  | 'Demo Scheduled'
  | 'In Discussion'
  | 'Proposal Shared'
  | 'Closed';

export const TA360_FOLLOW_UP_STATUSES: readonly Ta360FollowUpStatus[] = [
  'New',
  'Demo Scheduled',
  'In Discussion',
  'Proposal Shared',
  'Closed',
] as const;

export interface DashboardEmployerRow {
  id: string;
  enquiryId: string;
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  industry: string;
  hiringCategory: 'IT' | 'Non-IT' | 'Both';
  vacancies: number;
  location: string;
  dateReceived: string;
  status: EmployerWorkflowStatus;
  isDemo?: boolean;
}

export interface DashboardCandidateRow {
  id: string;
  candidateId: string;
  fullName: string;
  email: string;
  phone: string;
  industry: string;
  experience: string;
  currentLocation: string;
  noticePeriod: string;
  resumeName: string;
  resumeSizeBytes: number;
  registrationDate: string;
  status: 'new' | 'reviewing' | 'shortlisted' | 'archived';
  isDemo?: boolean;
}

export interface DashboardTa360Row {
  id: string;
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  companySize: string;
  recruiterCount: number;
  enquiryDate: string;
  followUpStatus: Ta360FollowUpStatus;
  isDemo?: boolean;
}

export interface DashboardGeneralRow {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  companyName: string;
  subject: string;
  message: string;
  dateReceived: string;
  status: 'new' | 'reviewing' | 'responded' | 'archived';
  isDemo?: boolean;
}

export interface DashboardJobApplicationRow {
  id: string;
  candidateName: string;
  email: string;
  experience: string;
  location: string;
  appliedDate: string;
  status: 'New' | 'Reviewing' | 'Shortlisted';
}

export interface DashboardJobRow {
  id: string;
  title: string;
  companyName?: string;
  discloseCompanyName: boolean;
  industry: string;
  functionalArea: string;
  location: string;
  experienceLevel: string;
  experienceRequired: string;
  employmentType: string;
  summary: string;
  status: 'draft' | 'published' | 'closed';
  datePosted?: string;
  applicationsCount: number;
  applications?: DashboardJobApplicationRow[];
  isDemo?: boolean;
}
