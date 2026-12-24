export type ValueIconKey =
  | 'shield-check'
  | 'handshake'
  | 'lightbulb'
  | 'users'
  | 'award';

export interface CoreValueItem {
  number: string;
  id: string;
  title: string;
  description: string;
  icon: ValueIconKey;
}

export interface ApproachPillarItem {
  number: string;
  title: string;
  description: string;
}

export const ABOUT_PAGE_CONTENT = {
  heading: 'About Us',
  heroHeadline: 'Driven by People. Built for Dependable Hiring.',
  heroDescription:
    'Headquartered in Whitefield, Bangalore, Credence Bright Labs combines recruitment consulting with hiring software so organisations build stronger teams with less operational friction.',
  whoHeadline: 'Company Background & Dual Practice',
  whoParagraphs: [
    'Credence Bright Labs was founded on a direct premise: hiring succeeds when sector knowledge meets disciplined execution. Our consultants advise employers across technical, commercial, corporate, and operational functions.',
    'Because spreadsheet-driven recruiting slows down both agencies and internal HR teams, we also engineered Credence TA360—bringing structured role intake, daily activity tracking, and leadership reporting into everyday hiring operations.',
  ],
  visionHeadline: 'Long-Term Perspective',
  visionContent:
    'To serve as a dependable recruitment and talent technology partner—known for straightforward communication, thorough evaluation, and measurable operational clarity.',
  missionItems: [
    'Align every shortlist with real team, cultural, and commercial requirements.',
    'Support professionals through transparent communication across career moves.',
    'Replace fragmented hiring spreadsheets with structured software workflows.',
  ],
  approachHeadline:
    'Understand · Connect · Innovate',
  closingHeadline: 'Work With Credence Bright Labs',
  closingDescription:
    'Explore our advisory services, review the Credence TA360 platform, or reach our Bangalore team directly.',
  closingPrimaryCta: 'Explore Recruitment Services',
  closingSecondaryCta: 'Contact Our Team',
} as const;

export const CORE_VALUES: CoreValueItem[] = [
  {
    number: '01',
    id: 'integrity',
    title: 'Integrity',
    description:
      'Straightforward representation of roles, timelines, and candidate expectations on every assignment.',
    icon: 'shield-check',
  },
  {
    number: '02',
    id: 'commitment',
    title: 'Accountability',
    description:
      'Clear ownership of active mandates with consistent feedback loops from initial brief through onboarding.',
    icon: 'handshake',
  },
  {
    number: '03',
    id: 'innovation',
    title: 'Practical Innovation',
    description:
      'Applying software only where it removes real administrative bottlenecks in daily recruitment work.',
    icon: 'lightbulb',
  },
  {
    number: '04',
    id: 'collaboration',
    title: 'Partnership',
    description:
      'Working alongside internal HR leads and hiring managers as a coordinated extension of their team.',
    icon: 'users',
  },
  {
    number: '05',
    id: 'excellence',
    title: 'Quality Standards',
    description:
      'Evaluating functional depth and role suitability carefully rather than flooding inboxes with unscreened resumes.',
    icon: 'award',
  },
];

export const APPROACH_PILLARS: ApproachPillarItem[] = [
  {
    number: '01',
    title: 'Understand',
    description:
      'Study your business model, team structure, and non-negotiable role expectations before sourcing begins.',
  },
  {
    number: '02',
    title: 'Connect',
    description:
      'Identify qualified professionals through targeted market outreach and structured screening.',
  },
  {
    number: '03',
    title: 'Innovate',
    description:
      'Refine hiring coordination continuously using Credence TA360 tracking and reporting.',
  },
];
