export type Ta360FeatureIconKey =
  | 'clipboard-list'
  | 'users'
  | 'user-check'
  | 'activity'
  | 'target'
  | 'bar-chart'
  | 'gauge'
  | 'shield-check';

export interface Ta360Feature {
  number: string;
  id: string;
  title: string;
  description: string;
  icon: Ta360FeatureIconKey;
}

export interface Ta360AudienceItem {
  number: string;
  title: string;
  description: string;
}

export interface Ta360BenefitItem {
  number: string;
  title: string;
  description: string;
}

export interface SampleRequirementRow {
  code: string;
  role: string;
  functionArea: string;
  assignedTo: string;
  submissions: number;
  status: 'Active' | 'Interviewing' | 'Priority';
}

export interface SampleRecruiterRow {
  name: string;
  roleLabel: string;
  accessLevel: 'Admin' | 'Manager' | 'Recruiter';
  dailyTarget: number;
  completedToday: number;
  activeRequirements: number;
}

export interface SampleDailyActivity {
  time: string;
  recruiter: string;
  action: string;
  requirement: string;
}

export interface SampleMisPeriodRow {
  recruiter: string;
  sourcing: number;
  submissions: number;
  interviews: number;
  targetPct: number;
}

export const TA360_PAGE_CONTENT = {
  brandName: 'CREDENCE TA360',
  category: 'Recruitment Management System · SaaS Platform',
  heroHeadline: 'Take Control of Your Recruitment Operations.',
  heroDescription:
    'Manage open requirements, coordinate recruiter activity, and review team performance from a single web workspace.',
  overviewHeadline: 'Four Operational Pillars',
  overviewDescription:
    'Credence TA360 connects daily sourcing work with leadership reporting without relying on disconnected spreadsheets.',
  showcaseHeadline: 'Inside Credence TA360',
  showcaseDescription:
    'Switch through the workspace tabs below to preview requirement tracking, team targets, activity logs, and MIS views using fictional sample data.',
  audienceHeadline: 'Who Uses Credence TA360',
  audienceDescription:
    'Designed for recruitment teams requiring structured workflows, daily accountability, and clear administrative controls.',
  benefitsHeadline: 'Operational Outcomes',
  closingHeadline: 'Schedule a Product Walkthrough',
  closingDescription:
    'See how Credence TA360 fits your team structure, reporting cadence, and recruiter workflows.',
  closingPrimaryCta: 'Request a Product Demonstration',
  closingSecondaryCta: 'Contact Our Team',
} as const;

export const TA360_CORE_FEATURES: Ta360Feature[] = [
  {
    number: '01',
    id: 'requirement-management',
    title: 'Requirement Management',
    description:
      'Manage job requisitions, role criteria, and priority status in structured records.',
    icon: 'clipboard-list',
  },
  {
    number: '02',
    id: 'recruiter-management',
    title: 'Recruiter Management',
    description:
      'Organise recruiter accounts, team assignments, and role ownership.',
    icon: 'users',
  },
  {
    number: '03',
    id: 'candidate-tracking',
    title: 'Candidate Tracking',
    description:
      'Track candidate submissions, evaluation stages, and shortlist history per mandate.',
    icon: 'user-check',
  },
  {
    number: '04',
    id: 'daily-recruitment-tracker',
    title: 'Daily Recruitment Tracker',
    description:
      'Log daily sourcing, screening, and submission actions as work progresses.',
    icon: 'activity',
  },
  {
    number: '05',
    id: 'recruiter-target-management',
    title: 'Recruiter Target Management',
    description:
      'Set daily sourcing and submission targets alongside real-time completion status.',
    icon: 'target',
  },
  {
    number: '06',
    id: 'weekly-monthly-mis',
    title: 'Weekly & Monthly MIS',
    description:
      'Compile structured activity and conversion summaries across weekly and monthly cycles.',
    icon: 'bar-chart',
  },
  {
    number: '07',
    id: 'team-performance-monitoring',
    title: 'Team Performance Monitoring',
    description:
      'Compare recruiter output against goals to spot bottlenecks early.',
    icon: 'gauge',
  },
  {
    number: '08',
    id: 'role-based-access',
    title: 'Role-Based Access',
    description:
      'Control workspace permissions across administrators, managers, and recruiters.',
    icon: 'shield-check',
  },
];

export const TA360_AUDIENCES: Ta360AudienceItem[] = [
  {
    number: '01',
    title: 'Recruitment Consultancies',
    description:
      'Manage multi-client mandates and monitor daily recruiter submissions in one place.',
  },
  {
    number: '02',
    title: 'Corporate Talent Acquisition Teams',
    description:
      'Keep internal requisitions, recruiter workloads, and stakeholder MIS reports consistent.',
  },
  {
    number: '03',
    title: 'Recruitment Managers',
    description:
      'Review daily target attainment and requirement coverage without manual status chasing.',
  },
  {
    number: '04',
    title: 'Staffing Companies',
    description:
      'Scale candidate submission tracking and permission controls across expanding delivery teams.',
  },
  {
    number: '05',
    title: 'Growing Businesses',
    description:
      'Move away from scattered spreadsheets into a repeatable hiring administration system.',
  },
];

export const TA360_BENEFITS: Ta360BenefitItem[] = [
  {
    number: '01',
    title: 'Fewer Manual Status Updates',
    description:
      'Because activity is logged directly against open requirements, managers check live status instead of assembling spreadsheet updates.',
  },
  {
    number: '02',
    title: 'Clear Daily Accountability',
    description:
      'Recruiters see exact daily goals and active mandates, keeping sourcing cadence steady throughout the week.',
  },
  {
    number: '03',
    title: 'Audit-Ready Candidate History',
    description:
      'Every submission and screening transition remains linked to its requirement for quick handover across team members.',
  },
  {
    number: '04',
    title: 'Faster Leadership Reviews',
    description:
      'Pre-structured weekly and monthly MIS views replace manual spreadsheet consolidation before review meetings.',
  },
  {
    number: '05',
    title: 'Balanced Workload Allocation',
    description:
      'Visibility into active requirements per recruiter helps leads redistribute priority roles before backlogs form.',
  },
  {
    number: '06',
    title: 'Controlled Data Scope',
    description:
      'Role-based views ensure recruiters focus on assigned work while administrators oversee team-wide operations.',
  },
];

// Clearly marked fictional sample demonstration data
export const SAMPLE_REQUIREMENTS: SampleRequirementRow[] = [
  {
    code: 'REQ-1042',
    role: 'Senior Full-Stack Developer',
    functionArea: 'IT & Software',
    assignedTo: 'Ananya R.',
    submissions: 9,
    status: 'Interviewing',
  },
  {
    code: 'REQ-1043',
    role: 'Regional Sales Manager',
    functionArea: 'Commercial Sales',
    assignedTo: 'Karthik M.',
    submissions: 6,
    status: 'Active',
  },
  {
    code: 'REQ-1044',
    role: 'Finance Controller',
    functionArea: 'Finance & Accounting',
    assignedTo: 'Priya S.',
    submissions: 4,
    status: 'Priority',
  },
  {
    code: 'REQ-1045',
    role: 'Plant Quality Engineer',
    functionArea: 'Manufacturing',
    assignedTo: 'David K.',
    submissions: 7,
    status: 'Interviewing',
  },
  {
    code: 'REQ-1046',
    role: 'Supply Chain Executive',
    functionArea: 'Logistics',
    assignedTo: 'Meera N.',
    submissions: 5,
    status: 'Active',
  },
];

export const SAMPLE_RECRUITERS: SampleRecruiterRow[] = [
  {
    name: 'Ananya R.',
    roleLabel: 'Senior Technical Recruiter',
    accessLevel: 'Recruiter',
    dailyTarget: 12,
    completedToday: 11,
    activeRequirements: 6,
  },
  {
    name: 'Karthik M.',
    roleLabel: 'Non-IT Recruiter',
    accessLevel: 'Recruiter',
    dailyTarget: 10,
    completedToday: 8,
    activeRequirements: 5,
  },
  {
    name: 'Priya S.',
    roleLabel: 'Team Lead',
    accessLevel: 'Manager',
    dailyTarget: 8,
    completedToday: 8,
    activeRequirements: 4,
  },
  {
    name: 'David K.',
    roleLabel: 'Operations Recruiter',
    accessLevel: 'Recruiter',
    dailyTarget: 10,
    completedToday: 7,
    activeRequirements: 5,
  },
  {
    name: 'Meera N.',
    roleLabel: 'Platform Administrator',
    accessLevel: 'Admin',
    dailyTarget: 6,
    completedToday: 6,
    activeRequirements: 3,
  },
];

export const SAMPLE_DAILY_ACTIVITIES: SampleDailyActivity[] = [
  {
    time: '09:45 AM',
    recruiter: 'Ananya R.',
    action: 'Submitted 2 candidate profiles',
    requirement: 'REQ-1042 · Senior Full-Stack Developer',
  },
  {
    time: '10:30 AM',
    recruiter: 'Priya S.',
    action: 'Updated screening status',
    requirement: 'REQ-1044 · Finance Controller',
  },
  {
    time: '11:15 AM',
    recruiter: 'Karthik M.',
    action: 'Logged daily sourcing activity',
    requirement: 'REQ-1043 · Regional Sales Manager',
  },
  {
    time: '12:05 PM',
    recruiter: 'David K.',
    action: 'Scheduled evaluation record',
    requirement: 'REQ-1045 · Plant Quality Engineer',
  },
  {
    time: '02:20 PM',
    recruiter: 'Meera N.',
    action: 'Assigned recruiter access & target',
    requirement: 'REQ-1046 · Supply Chain Executive',
  },
];

export const SAMPLE_MIS_WEEKLY: SampleMisPeriodRow[] = [
  { recruiter: 'Ananya R.', sourcing: 58, submissions: 18, interviews: 7, targetPct: 92 },
  { recruiter: 'Karthik M.', sourcing: 46, submissions: 14, interviews: 5, targetPct: 80 },
  { recruiter: 'Priya S.', sourcing: 40, submissions: 13, interviews: 6, targetPct: 100 },
  { recruiter: 'David K.', sourcing: 42, submissions: 12, interviews: 4, targetPct: 74 },
];

export const SAMPLE_MIS_MONTHLY: SampleMisPeriodRow[] = [
  { recruiter: 'Ananya R.', sourcing: 232, submissions: 68, interviews: 26, targetPct: 95 },
  { recruiter: 'Karthik M.', sourcing: 190, submissions: 54, interviews: 19, targetPct: 84 },
  { recruiter: 'Priya S.', sourcing: 168, submissions: 51, interviews: 22, targetPct: 98 },
  { recruiter: 'David K.', sourcing: 174, submissions: 47, interviews: 16, targetPct: 78 },
];
