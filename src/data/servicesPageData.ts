export type ServiceIconKey =
  | 'code'
  | 'briefcase'
  | 'user-check'
  | 'clock'
  | 'search'
  | 'award'
  | 'users'
  | 'graduation-cap'
  | 'trending-up'
  | 'target'
  | 'cpu'
  | 'compass';

export interface RecruitmentServiceCard {
  number: string;
  id: string;
  title: string;
  description: string;
  icon: ServiceIconKey;
}

export interface RecruitmentDomainItem {
  number: string;
  name: string;
}

export interface HiringProcessStep {
  stepNumber: string;
  stepLabel: string;
  title: string;
  description: string;
}

export interface ClientSegment {
  number: string;
  title: string;
  description: string;
  highlights: string[];
}

export const SERVICES_PAGE_CONTENT = {
  heading: 'Recruitment & Talent Acquisition Services',
  heroHeadline: 'Recruitment Solutions Built Around Your Business.',
  heroDescription:
    'From individual specialist positions to large-scale workforce requirements, Credence Bright Labs delivers comprehensive recruitment solutions across IT and non-IT industries.',
  itHeadline: 'IT Recruitment Capabilities',
  itDescription:
    'Dedicated technical sourcing and structured screening across software engineering, cloud platforms, data systems, security, and digital product teams.',
  nonItHeadline: 'Non-IT Recruitment Capabilities',
  nonItDescription:
    'Cross-functional hiring expertise supporting commercial growth, corporate governance, plant operations, supply chain continuity, and executive leadership.',
  processHeadline: 'Our Hiring Approach',
  processDescription:
    'A disciplined, transparent six-step recruitment process designed to align hiring teams, protect candidate experience, and deliver dependable outcomes.',
  whoHeadline: 'Who We Work With',
  whoDescription:
    'Flexible recruitment consulting models tailored to the hiring structure, urgency, and organisational maturity of every business.',
  closingHeadline: 'Your Next Great Hire Starts Here.',
  closingDescription:
    'Share your hiring requirements with our team and let us help you find the right people.',
  closingCta: 'Submit Hiring Requirements',
} as const;

export const RECRUITMENT_SERVICE_CARDS: RecruitmentServiceCard[] = [
  {
    number: '01',
    id: 'it-recruitment',
    title: 'IT Recruitment',
    description:
      'Targeted sourcing for software engineers, cloud specialists, data professionals, cybersecurity experts, and digital product leaders.',
    icon: 'code',
  },
  {
    number: '02',
    id: 'non-it-recruitment',
    title: 'Non-IT Recruitment',
    description:
      'Structured hiring across sales, finance, HR, operations, manufacturing, logistics, healthcare, and corporate business functions.',
    icon: 'briefcase',
  },
  {
    number: '03',
    id: 'permanent-staffing',
    title: 'Permanent Staffing',
    description:
      'End-to-end talent acquisition focused on long-term organisational fit, role alignment, and dependable retention across full-time mandates.',
    icon: 'user-check',
  },
  {
    number: '04',
    id: 'contract-staffing',
    title: 'Contract Staffing',
    description:
      'Agile project-based and fixed-term workforce support helping organisations scale specialist capacity for evolving business timelines.',
    icon: 'clock',
  },
  {
    number: '05',
    id: 'executive-search',
    title: 'Executive Search',
    description:
      'Discreet, research-driven search for C-suite executives, business heads, and high-impact decision-makers shaping company direction.',
    icon: 'search',
  },
  {
    number: '06',
    id: 'leadership-hiring',
    title: 'Leadership Hiring',
    description:
      'Identifying functional directors, VPs, and department heads with the strategic maturity and execution capability to lead growing teams.',
    icon: 'award',
  },
  {
    number: '07',
    id: 'bulk-volume-hiring',
    title: 'Bulk & Volume Hiring',
    description:
      'Coordinated multi-position recruitment drives for expansions, new facilities, operational launches, and seasonal hiring demands.',
    icon: 'users',
  },
  {
    number: '08',
    id: 'campus-recruitment',
    title: 'Campus Recruitment',
    description:
      'Structured graduate and early-career hiring programmes connecting emerging talent with technical, analytical, and management tracks.',
    icon: 'graduation-cap',
  },
  {
    number: '09',
    id: 'sales-bd-hiring',
    title: 'Sales & Business Development Hiring',
    description:
      'Revenue-focused hiring for enterprise account executives, regional sales managers, channel leads, and commercial growth specialists.',
    icon: 'trending-up',
  },
  {
    number: '10',
    id: 'specialist-niche-recruitment',
    title: 'Specialist & Niche Recruitment',
    description:
      'Focused headhunting for scarce skill sets, emerging domains, regulatory roles, and hard-to-fill industry mandates.',
    icon: 'target',
  },
  {
    number: '11',
    id: 'technical-recruitment',
    title: 'Technical Recruitment',
    description:
      'Domain-aware evaluation across both software engineering and core industrial, electrical, mechanical, and quality engineering disciplines.',
    icon: 'cpu',
  },
  {
    number: '12',
    id: 'talent-acquisition-consulting',
    title: 'Talent Acquisition Consulting',
    description:
      'Practical advisory on hiring process design, role scoping, market mapping, and recruitment workflow structure supported by Credence TA360.',
    icon: 'compass',
  },
];

export const IT_CAPABILITIES: RecruitmentDomainItem[] = [
  { number: '01', name: 'Software Development' },
  { number: '02', name: 'Full Stack Development' },
  { number: '03', name: 'Frontend & Backend Development' },
  { number: '04', name: 'DevOps & Cloud' },
  { number: '05', name: 'Data Engineering & Analytics' },
  { number: '06', name: 'AI & Machine Learning' },
  { number: '07', name: 'Cybersecurity' },
  { number: '08', name: 'QA & Testing' },
  { number: '09', name: 'IT Infrastructure' },
  { number: '10', name: 'Product Management' },
];

export const NON_IT_CAPABILITIES: RecruitmentDomainItem[] = [
  { number: '01', name: 'Sales & Marketing' },
  { number: '02', name: 'Human Resources' },
  { number: '03', name: 'Finance & Accounting' },
  { number: '04', name: 'Banking & Financial Services' },
  { number: '05', name: 'Operations & Administration' },
  { number: '06', name: 'Supply Chain & Logistics' },
  { number: '07', name: 'Manufacturing & Production' },
  { number: '08', name: 'Quality & Engineering' },
  { number: '09', name: 'Retail & Store Operations' },
  { number: '10', name: 'Customer Support' },
  { number: '11', name: 'Business Development' },
  { number: '12', name: 'Senior Management & Leadership' },
];

export const HIRING_PROCESS_STEPS: HiringProcessStep[] = [
  {
    stepNumber: '01',
    stepLabel: 'Step 1',
    title: 'Understand Hiring Requirements',
    description:
      'We align closely with hiring managers to clarify role scope, core competencies, team context, compensation bands, and business timelines.',
  },
  {
    stepNumber: '02',
    stepLabel: 'Step 2',
    title: 'Talent Sourcing & Market Mapping',
    description:
      'Targeted headhunting, domain networks, and structured market research help identify both active applicants and passive high-calibre talent.',
  },
  {
    stepNumber: '03',
    stepLabel: 'Step 3',
    title: 'Screening & Shortlisting',
    description:
      'Every profile is evaluated against role essentials, functional depth, and organisational fit before presenting a focused, relevant shortlist.',
  },
  {
    stepNumber: '04',
    stepLabel: 'Step 4',
    title: 'Interview Coordination',
    description:
      'We streamline scheduling, briefing, and structured feedback collection across hiring panels to keep momentum clear and candidate-friendly.',
  },
  {
    stepNumber: '05',
    stepLabel: 'Step 5',
    title: 'Offer Management',
    description:
      'Transparent expectation alignment and negotiation support help convert selected candidates smoothly without delays or last-minute friction.',
  },
  {
    stepNumber: '06',
    stepLabel: 'Step 6',
    title: 'Joining & Follow-up',
    description:
      'We stay engaged through notice periods, onboarding readiness, and post-joining check-ins to support a smooth transition into your team.',
  },
];

export const SERVICE_CLIENT_SEGMENTS: ClientSegment[] = [
  {
    number: '01',
    title: 'Startups & Emerging Businesses',
    description:
      'High-ownership generalists, founding engineers, and commercial builders ready to establish core capabilities from day one.',
    highlights: [
      'Role scoping aligned with early-stage priorities',
      'Direct collaboration with founders and hiring leads',
      'Balanced focus on speed, capability, and cultural fit',
    ],
  },
  {
    number: '02',
    title: 'Growing & Mid-Sized Organisations',
    description:
      'Scalable hiring support as teams expand into new functions, geographies, customer segments, and structured leadership layers.',
    highlights: [
      'Balanced IT and non-IT recruitment bandwidth',
      'Middle-management and specialist role pipelines',
      'Structured visibility supported by Credence TA360',
    ],
  },
  {
    number: '03',
    title: 'Large Enterprises',
    description:
      'Process-driven recruitment consulting supporting multi-department hiring, niche technical domains, and executive leadership mandates.',
    highlights: [
      'Disciplined stakeholder and panel coordination',
      'Targeted search for specialist and leadership roles',
      'Consistent governance from brief through joining',
    ],
  },
];
