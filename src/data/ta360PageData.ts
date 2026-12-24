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
  category: 'Recruitment Management System · Talent Acquisition Platform',
  heroHeadline: 'Take Control of Your Recruitment Operations.',
  heroDescription:
    'An intelligent recruitment management platform designed to simplify hiring workflows, empower recruiters and provide better visibility into recruitment activities and team performance.',
  overviewHeadline: 'Everything You Need to Manage Recruitment.',
  overviewDescription:
    'Credence TA360 brings recruitment requirements, recruiter management, daily hiring activities and performance monitoring into one organised platform.',
  showcaseHeadline: 'Inside Credence TA360',
  showcaseDescription:
    'Explore how requirements, recruiter teams, daily activity tracking, targets, and MIS reporting come together in a structured workspace. All figures and records below are fictional sample demonstration data.',
  audienceHeadline: 'Who Is Credence TA360 Designed For?',
  audienceDescription:
    'Purpose-built for recruitment teams that need structured workflows, daily accountability, and clear administrative control.',
  benefitsHeadline: 'Smarter Recruitment. Better Visibility. Organised Operations.',
  closingHeadline: 'Ready to Experience Credence TA360?',
  closingDescription:
    'Discover a smarter way to organise your recruitment operations.',
  closingPrimaryCta: 'Request a Product Demonstration',
  closingSecondaryCta: 'Contact Our Team',
} as const;

export const TA360_CORE_FEATURES: Ta360Feature[] = [
  {
    number: '01',
    id: 'requirement-management',
    title: 'Requirement Management',
    description:
      'Manage recruitment requirements and maintain structured hiring information.',
    icon: 'clipboard-list',
  },
  {
    number: '02',
    id: 'recruiter-management',
    title: 'Recruiter Management',
    description:
      'Organise recruiter accounts, access and responsibilities.',
    icon: 'users',
  },
  {
    number: '03',
    id: 'candidate-tracking',
    title: 'Candidate Tracking',
    description:
      'Maintain candidate submissions and recruitment records.',
    icon: 'user-check',
  },
  {
    number: '04',
    id: 'daily-recruitment-tracker',
    title: 'Daily Recruitment Tracker',
    description:
      'Record and monitor daily recruitment activities.',
    icon: 'activity',
  },
  {
    number: '05',
    id: 'recruiter-target-management',
    title: 'Recruiter Target Management',
    description:
      'Define and monitor daily recruitment targets.',
    icon: 'target',
  },
  {
    number: '06',
    id: 'weekly-monthly-mis',
    title: 'Weekly & Monthly MIS',
    description:
      'Review recruitment activity and performance through reporting views.',
    icon: 'bar-chart',
  },
  {
    number: '07',
    id: 'team-performance-monitoring',
    title: 'Team Performance Monitoring',
    description:
      'Understand recruiter productivity and identify performance gaps.',
    icon: 'gauge',
  },
  {
    number: '08',
    id: 'role-based-access',
    title: 'Role-Based Access',
    description:
      'Separate administrative and recruiter access according to assigned roles.',
    icon: 'shield-check',
  },
];

export const TA360_AUDIENCES: Ta360AudienceItem[] = [
  {
    number: '01',
    title: 'Recruitment Consultancies',
    description:
      'Coordinate multi-mandate requirements, track daily submissions across recruiters, and review team output in one organised workspace.',
  },
  {
    number: '02',
    title: 'Corporate Talent Acquisition Teams',
    description:
      'Standardise internal hiring records, maintain clear recruiter assignments, and generate consistent weekly and monthly MIS reporting.',
  },
  {
    number: '03',
    title: 'Recruitment Managers',
    description:
      'Monitor daily recruitment targets, follow active requirement coverage, and identify productivity gaps across assigned teams.',
  },
  {
    number: '04',
    title: 'Staffing Companies',
    description:
      'Manage recruiter workloads, keep candidate submission records structured, and maintain role-based access as teams scale.',
  },
  {
    number: '05',
    title: 'Growing Businesses',
    description:
      'Replace fragmented spreadsheets with a clear, structured recruitment management system built around everyday hiring operations.',
  },
];

export const TA360_BENEFITS: Ta360BenefitItem[] = [
  {
    number: '01',
    title: 'Centralised recruitment information.',
    description:
      'Keep requirements, candidate submission records, and recruiter assignments organised inside a single reliable system.',
  },
  {
    number: '02',
    title: 'Structured recruiter activity tracking.',
    description:
      'Log and review daily recruitment activities consistently so managers always have clear operational context.',
  },
  {
    number: '03',
    title: 'Better visibility into daily targets.',
    description:
      'Define daily expectations per recruiter and track completion progress clearly throughout each working cycle.',
  },
  {
    number: '04',
    title: 'Organised recruitment workflows.',
    description:
      'Move requirements and candidate records forward smoothly with consistent structure across every open mandate.',
  },
  {
    number: '05',
    title: 'Performance reporting.',
    description:
      'Evaluate activity trends and team output using structured weekly and monthly MIS reporting views.',
  },
  {
    number: '06',
    title: 'Role-based administration.',
    description:
      'Assign distinct administrative and recruiter views so every team member accesses only what matches their responsibility.',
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
