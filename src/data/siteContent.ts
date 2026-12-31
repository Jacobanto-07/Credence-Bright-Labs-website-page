export interface NavItem {
  label: string;
  href: string;
  id: string;
}

export interface ServiceCapability {
  number: string;
  title: string;
  description: string;
}

export interface PlatformModule {
  id: string;
  label: string;
  title: string;
  summary: string;
  highlights: string[];
  sampleStageRows: {
    role: string;
    department: string;
    stage: string;
  }[];
}

export interface IndustryItem {
  id: string;
  name: string;
  group: 'it' | 'non-it';
  categoryLabel: string;
  summary: string;
  roles: string[];
  image?: string;
  imageAlt?: string;
}

export interface PillarItem {
  number: string;
  title: string;
  description: string;
}

export const SITE_BRAND = {
  name: 'CREDENCE BRIGHT LABS',
  displayName: 'Credence Bright Labs',
  tagline: 'Connecting Talent. Empowering Businesses.',
  productName: 'Credence TA360',
  heroSupport:
    'We partner with organisations to hire IT and non-IT talent and streamline hiring operations through Credence TA360.',
  verticals: {
    consulting: {
      label: 'Vertical 01',
      title: 'Recruitment & Talent Acquisition Consulting',
      description:
        'Consultative hiring across technology, commercial, corporate, and industrial teams—tailored to your role scope and timelines.',
    },
    technology: {
      label: 'Vertical 02',
      title: 'Recruitment Technology – Credence TA360',
      description:
        'Our proprietary SaaS platform for managing open requirements, recruiter workloads, daily activity logs, and hiring MIS in one workspace.',
    },
  },
  industriesHeader: {
    title: 'Cross-Sector Hiring Coverage.',
    description:
      'Dedicated search across 18 technology, industrial, financial, consumer, and service industries.',
  },
  closingCta: {
    title: "Let's Build Your Team Together.",
    description:
      'Connect with our team to scope an upcoming hire, request a TA360 walkthrough, or discuss a general partnership.',
    buttonLabel: 'Discuss Your Hiring Needs',
  },
} as const;

export const TOTAL_INDUSTRY_PRACTICES = 18;

export const SITE_IMAGES = {
  hero: '/src/assets/images/hero_talent_enterprise_1798041400464.jpg',
  consulting: '/src/assets/images/vertical_consulting_1798041401713.jpg',
  ta360: '/src/assets/images/vertical_ta360_workspace_1798041402955.jpg',
  industryTech: '/src/assets/images/industry_technology_1798041402217.jpg',
  industryManufacturing: '/src/assets/images/industry_manufacturing_1798041401575.jpg',
  industryFinance: '/src/assets/images/industry_finance_corp_1798041403081.jpg',
  industryConsumerD2c: '/src/assets/images/industry_consumer_d2c_1798043091203.jpg',
  industryLogistics: '/src/assets/images/industry_logistics_supply_1798043092619.jpg',
  industryHealthcare: '/src/assets/images/industry_healthcare_pharma_1798043091249.jpg',
  industryAutomotive: '/src/assets/images/industry_automotive_eng_1798043093763.jpg',
  industryRealEstate: '/src/assets/images/industry_realestate_arch_1798043092489.jpg',
  industryRenewable: '/src/assets/images/industry_renewable_energy_1798043093866.jpg',
  servicesHero: '/src/assets/images/services_hero_advisory_1798044043392.jpg',
  servicesIt: '/src/assets/images/services_it_hiring_1798044042845.jpg',
  servicesNonIt: '/src/assets/images/services_nonit_operations_1798044043719.jpg',
  aboutHero: '/src/assets/images/about_hero_collaboration_1798044419124.jpg',
  aboutPartnership: '/src/assets/images/about_partnership_editorial_1798044419359.jpg',
  careersHero: '/src/assets/images/careers_diverse_professionals_1798045384146.jpg',
  industriesHero: '/src/assets/images/industries_global_hero_1798073728662.jpg',
  contactHero: '/src/assets/images/contact_executive_hero_1798073731277.jpg',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About Us', href: '#/about', id: 'about' },
  { label: 'Services', href: '#/services', id: 'recruitment-services' },
  { label: 'Industries', href: '#/industries', id: 'industries' },
  { label: 'Credence TA360', href: '#/ta360', id: 'our-technology' },
  { label: 'AI Resume Builder', href: 'https://resume.credencebrightlabs.in/', id: 'ai-resume-builder' },
  { label: 'Contact Us', href: '#/contact', id: 'contact' },
];

export const CONSULTING_CAPABILITIES: ServiceCapability[] = [
  {
    number: '01',
    title: 'Executive & Leadership Search',
    description:
      'Confidential search for senior executives, department heads, and critical strategic appointments.',
  },
  {
    number: '02',
    title: 'Permanent & Specialist Hiring',
    description:
      'Full-cycle hiring for technical, functional, and domain-specific roles with long-term team alignment.',
  },
  {
    number: '03',
    title: 'Volume & Growth Hiring',
    description:
      'Structured multi-role hiring programmes for new team launches, expansions, and operational scale-ups.',
  },
  {
    number: '04',
    title: 'Contract & Project Staffing',
    description:
      'Fixed-term specialist resourcing for time-bound transformations and project deliverables.',
  },
];

export const TA360_MODULES: PlatformModule[] = [
  {
    id: 'requisitions',
    label: 'Requisitions',
    title: 'Structured Job Requisitions',
    summary:
      'Standardise role intake across departments with clear hiring criteria, ownership tracking, and approval alignment before sourcing begins.',
    highlights: [
      'Centralised role briefs and hiring priorities',
      'Clear department and recruiter ownership',
      'Consistent intake workflow for IT and non-IT openings',
    ],
    sampleStageRows: [
      { role: 'Senior Full-Stack Engineer', department: 'Engineering', stage: 'Intake Approved' },
      { role: 'Regional Finance Controller', department: 'Finance', stage: 'Active Search' },
      { role: 'Plant Operations Lead', department: 'Manufacturing', stage: 'Brief Finalised' },
    ],
  },
  {
    id: 'pipeline',
    label: 'Candidate Pipeline',
    title: 'Unified Talent Pipelines',
    summary:
      'Keep every candidate profile, evaluation note, and stage transition organised inside one shared workspace for hiring teams.',
    highlights: [
      'Stage-by-stage visibility across active mandates',
      'Structured screening notes and shortlist records',
      'Seamless collaboration between recruiters and hiring leads',
    ],
    sampleStageRows: [
      { role: 'Cloud Infrastructure Architect', department: 'IT & Cloud', stage: 'Shortlisted' },
      { role: 'Supply Chain Manager', department: 'Logistics', stage: 'Screening Review' },
      { role: 'Commercial Sales Director', department: 'Sales', stage: 'Client Submission' },
    ],
  },
  {
    id: 'interviews',
    label: 'Interviews',
    title: 'Coordinated Interview Workflows',
    summary:
      'Streamline multi-round scheduling, panel feedback collection, and decision documentation without losing momentum between rounds.',
    highlights: [
      'Round-wise interview tracking and reminders',
      'Consolidated panel feedback in one view',
      'Faster alignment from evaluation to final offer',
    ],
    sampleStageRows: [
      { role: 'Data Platform Engineer', department: 'Analytics', stage: 'Technical Panel' },
      { role: 'HR Business Partner', department: 'People Ops', stage: 'Leadership Round' },
      { role: 'Quality Assurance Lead', department: 'Operations', stage: 'Feedback Pending' },
    ],
  },
  {
    id: 'operations',
    label: 'Hiring Operations',
    title: 'Clear Operational Oversight',
    summary:
      'Equip recruitment leaders with dependable visibility over open roles, recruiter workloads, and process bottlenecks.',
    highlights: [
      'Single view of open, paused, and closed requisitions',
      'Consistent reporting foundations for stakeholders',
      'Built for internal talent teams and consulting desks',
    ],
    sampleStageRows: [
      { role: 'Product Designer', department: 'Digital', stage: 'Offer Stage' },
      { role: 'Procurement Specialist', department: 'Operations', stage: 'Pipeline Active' },
      { role: 'Clinical Research Associate', department: 'Healthcare', stage: 'Onboarding Prep' },
    ],
  },
];

export const FEATURED_INDUSTRIES: IndustryItem[] = [
  {
    id: 'it-digital',
    name: 'Information Technology & Software',
    group: 'it',
    categoryLabel: 'IT & Digital',
    summary:
      'Software engineering, cloud infrastructure, cybersecurity, data platforms, and product roles.',
    roles: ['Software Engineers', 'Cloud & DevOps', 'Data & Analytics', 'Product & UX'],
    image: SITE_IMAGES.industryTech,
    imageAlt: 'Software engineering and product specialists collaborating in a glass-walled studio',
  },
  {
    id: 'engineering-manufacturing',
    name: 'Manufacturing & Industrial',
    group: 'non-it',
    categoryLabel: 'Industrial & Core',
    summary:
      'Plant operations, process engineering, industrial automation, quality control, and maintenance leadership.',
    roles: ['Plant Heads', 'Process Engineers', 'Quality Assurance', 'Automation Specialists'],
    image: SITE_IMAGES.industryManufacturing,
    imageAlt: 'Engineering leaders reviewing operations inside a modern precision manufacturing facility',
  },
  {
    id: 'banking-finance',
    name: 'Banking & Financial Services',
    group: 'non-it',
    categoryLabel: 'Corporate & Finance',
    summary:
      'Corporate finance, risk governance, statutory audit, treasury operations, and leadership mandates.',
    roles: ['Finance Controllers', 'Risk & Compliance', 'FP&A Analysts', 'Audit Leads'],
    image: SITE_IMAGES.industryFinance,
    imageAlt: 'Financial executives discussing strategy in a contemporary high-rise boardroom',
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Pharmaceuticals',
    group: 'non-it',
    categoryLabel: 'Healthcare',
    summary:
      'Clinical operations, pharmaceutical specialists, regulatory affairs, and hospital management.',
    roles: ['Clinical Operations', 'Regulatory Affairs', 'Quality & Compliance', 'Hospital Admin'],
  },
  {
    id: 'supply-chain',
    name: 'Logistics & Supply Chain',
    group: 'non-it',
    categoryLabel: 'Operations',
    summary:
      'Procurement, warehousing, demand planning, and distribution network management.',
    roles: ['Procurement Leads', 'Logistics Managers', 'Demand Planners', 'Operations Heads'],
  },
  {
    id: 'commercial-saas',
    name: 'SaaS & Technology Products',
    group: 'it',
    categoryLabel: 'IT & Digital',
    summary:
      'Solutions architecture, enterprise sales, customer success, and technical product scaling teams.',
    roles: ['Solutions Architects', 'Customer Success', 'Enterprise Sales', 'Platform Engineering'],
  },
];

export const WHY_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Single Partner for Technical & Core Functions',
    description:
      'Coordinated hiring across software, product, corporate finance, commercial, and industrial operations without splitting vendors.',
  },
  {
    number: '02',
    title: 'Role Clarity Before Sourcing',
    description:
      'We calibrate hiring criteria, team context, and compensation bands upfront so every shortlist matches real expectations.',
  },
  {
    number: '03',
    title: 'Sector-Specific Market Knowledge',
    description:
      'Consultants track compensation benchmarks, talent availability, and regulatory nuances across 18 distinct industries.',
  },
  {
    number: '04',
    title: 'Process Discipline Powered by Credence TA360',
    description:
      'Every requirement, screening note, and interview stage is tracked systematically for transparent status updates.',
  },
];
