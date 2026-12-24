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
    'Your trusted recruitment partner for every industry. We help organisations discover exceptional talent through strategic recruitment solutions, industry expertise and technology-driven hiring.',
  verticals: {
    consulting: {
      label: 'Vertical 01',
      title: 'Recruitment & Talent Acquisition Consulting',
      description:
        'Comprehensive IT and non-IT recruitment solutions connecting businesses with the right professionals across industries, roles, and experience levels.',
    },
    technology: {
      label: 'Vertical 02',
      title: 'Recruitment Technology – Credence TA360',
      description:
        'Credence TA360 is our proprietary SaaS recruitment management platform designed to simplify hiring operations, organise team workflows, and empower recruitment professionals.',
    },
  },
  industriesHeader: {
    title: 'Talent Solutions Across Every Industry.',
    description:
      'From emerging startups to established enterprises, we support diverse hiring requirements across multiple industries.',
  },
  closingCta: {
    title: "Let's Build Your Team Together.",
    description:
      'Whether you need one specialist or an entire team, Credence Bright Labs is ready to support your recruitment requirements.',
    buttonLabel: 'Discuss Your Hiring Needs',
  },
} as const;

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
  { label: 'About Us', href: '#about', id: 'about' },
  { label: 'Recruitment Services', href: '#recruitment-services', id: 'recruitment-services' },
  { label: 'Industries We Serve', href: '#industries', id: 'industries' },
  { label: 'Credence TA360', href: '#our-technology', id: 'our-technology' },
  { label: 'Contact Us', href: '#contact', id: 'contact' },
];

export const CONSULTING_CAPABILITIES: ServiceCapability[] = [
  {
    number: '01',
    title: 'Executive & Leadership Search',
    description:
      'Confidential, research-led hiring for senior leaders, department heads, and critical strategic appointments.',
  },
  {
    number: '02',
    title: 'Permanent & Specialist Hiring',
    description:
      'End-to-end talent acquisition for mid-to-senior technical, functional, and domain-specific roles across IT and non-IT teams.',
  },
  {
    number: '03',
    title: 'Startup & Growth Team Building',
    description:
      'Structured hiring support for emerging businesses establishing core engineering, commercial, and operational teams.',
  },
  {
    number: '04',
    title: 'Contract & Project Staffing',
    description:
      'Flexible recruitment engagement models tailored for time-bound transformations, expansions, and specialized initiatives.',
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
    name: 'Information Technology & Digital',
    group: 'it',
    categoryLabel: 'IT & Digital',
    summary:
      'Software engineering, cloud infrastructure, cybersecurity, data platforms, product management, and digital transformation talent.',
    roles: ['Software Engineers', 'Cloud & DevOps', 'Data & Analytics', 'Product & UX'],
    image: SITE_IMAGES.industryTech,
    imageAlt: 'Software engineering and product specialists collaborating in a glass-walled studio',
  },
  {
    id: 'engineering-manufacturing',
    name: 'Engineering & Manufacturing',
    group: 'non-it',
    categoryLabel: 'Industrial & Core',
    summary:
      'Precision engineering, plant operations, automation, quality assurance, maintenance, and industrial leadership talent.',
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
      'Accounting, corporate finance, risk governance, audit, investment operations, and executive financial leadership.',
    roles: ['Finance Controllers', 'Risk & Compliance', 'FP&A Analysts', 'Audit Leads'],
    image: SITE_IMAGES.industryFinance,
    imageAlt: 'Financial executives discussing strategy in a contemporary high-rise boardroom',
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    group: 'non-it',
    categoryLabel: 'Healthcare',
    summary:
      'Clinical operations, pharmaceutical specialists, regulatory affairs, medical technology, and healthcare administration professionals.',
    roles: ['Clinical Operations', 'Regulatory Affairs', 'Quality & Compliance', 'Hospital Admin'],
  },
  {
    id: 'supply-chain',
    name: 'Supply Chain & Logistics',
    group: 'non-it',
    categoryLabel: 'Operations',
    summary:
      'Procurement, warehousing, demand planning, distribution networks, and end-to-end supply chain management roles.',
    roles: ['Procurement Leads', 'Logistics Managers', 'Demand Planners', 'Operations Heads'],
  },
  {
    id: 'commercial-saas',
    name: 'SaaS, Cloud & Enterprise Software',
    group: 'it',
    categoryLabel: 'IT & Digital',
    summary:
      'Go-to-market teams, solutions architects, customer success leaders, and technical product specialists scaling software companies.',
    roles: ['Solutions Architects', 'Customer Success', 'Enterprise Sales', 'Platform Engineering'],
  },
];


export const WHY_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Multi-Industry Recruitment Expertise',
    description:
      'Our consultants operate across diverse business sectors, bringing practical market awareness to every mandate — from high-growth startups to established organisations.',
  },
  {
    number: '02',
    title: 'IT & Non-IT Hiring Capabilities',
    description:
      'A single recruitment partner covering engineering, product, and digital functions alongside finance, operations, commercial, industrial, and leadership roles.',
  },
  {
    number: '03',
    title: 'Business-Focused Recruitment',
    description:
      'We begin with your commercial objectives, team structure, and role expectations — aligning shortlists closely with organisational priorities rather than volume alone.',
  },
  {
    number: '04',
    title: 'Technology-Enabled Hiring Processes',
    description:
      'Supported by Credence TA360, our workflows maintain structured communication, clear pipeline visibility, and consistent execution from brief to hire.',
  },
];
