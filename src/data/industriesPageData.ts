import { SITE_IMAGES } from './siteContent';

export type IndustryFilterGroup =
  | 'all'
  | 'consumer'
  | 'technology'
  | 'industrial'
  | 'finance'
  | 'services';

export type IndustryIconKey =
  | 'shopping-bag'
  | 'globe'
  | 'store'
  | 'factory'
  | 'cog'
  | 'landmark'
  | 'trending-up'
  | 'code'
  | 'cloud'
  | 'truck'
  | 'package'
  | 'heart-pulse'
  | 'briefcase'
  | 'hotel'
  | 'graduation-cap'
  | 'building'
  | 'radio'
  | 'sun';

export interface DetailedIndustry {
  number: string;
  id: string;
  name: string;
  filterGroup: Exclude<IndustryFilterGroup, 'all'>;
  sectorLabel: string;
  description: string;
  icon: IndustryIconKey;
  image?: string;
  imageAlt?: string;
}

export interface SectorHighlight {
  industryName: string;
  sectorLabel: string;
  image: string;
  imageAlt: string;
  caption: string;
}

export interface BusinessScaleItem {
  number: string;
  title: string;
  description: string;
  focusAreas: string[];
}

export const INDUSTRIES_PAGE_CONTENT = {
  heading: 'Industries We Serve',
  headline: 'Recruiting Talent Across Every Industry.',
  description:
    'Every industry has unique hiring challenges. At Credence Bright Labs, we understand diverse business requirements and connect organisations with the right professionals across industries, functions and experience levels.',
  businessScaleHeadline:
    'From Startups to Enterprises, We Hire for Every Business.',
  businessScaleDescription:
    "Whether you're building your first team, expanding operations or strengthening leadership, our recruitment capabilities adapt to your business needs.",
  closingCtaHeadline: 'Looking for the Right Talent in Your Industry?',
  closingCtaDescription:
    'Tell us about your hiring requirements. Our recruitment team is ready to help.',
  closingCtaButton: 'Share Your Hiring Requirements',
} as const;

export const INDUSTRY_FILTER_TABS: {
  id: IndustryFilterGroup;
  label: string;
}[] = [
  { id: 'all', label: 'All Industries' },
  { id: 'consumer', label: 'Consumer & Retail' },
  { id: 'technology', label: 'Technology' },
  { id: 'industrial', label: 'Industrial & Logistics' },
  { id: 'finance', label: 'Finance & Corporate' },
  { id: 'services', label: 'Health, Infra & Services' },
];

export const SECTOR_PHOTO_HIGHLIGHTS: SectorHighlight[] = [
  {
    industryName: 'D2C & Consumer Brands',
    sectorLabel: 'Consumer & Retail',
    image: SITE_IMAGES.industryConsumerD2c,
    imageAlt:
      'Consumer brand and D2C product specialists reviewing unbranded packaging concepts in a bright modern studio',
    caption: 'Brand strategy, digital growth, category management, and product operations.',
  },
  {
    industryName: 'Engineering & Automotive',
    sectorLabel: 'Industrial & Engineering',
    image: SITE_IMAGES.industryAutomotive,
    imageAlt:
      'Automotive and mechanical engineering professionals inspecting a precision aluminum chassis inside a modern R&D studio',
    caption: 'R&D engineering, vehicle systems, quality assurance, and plant leadership.',
  },
  {
    industryName: 'Logistics & Supply Chain',
    sectorLabel: 'Supply Chain & Operations',
    image: SITE_IMAGES.industryLogistics,
    imageAlt:
      'Supply chain and logistics managers collaborating with tablets inside a modern automated distribution facility',
    caption: 'Demand planning, fleet operations, procurement, and distribution leadership.',
  },
  {
    industryName: 'Healthcare & Pharmaceuticals',
    sectorLabel: 'Health & Life Sciences',
    image: SITE_IMAGES.industryHealthcare,
    imageAlt:
      'Healthcare and pharmaceutical leaders conferring inside a luminous contemporary life sciences facility',
    caption: 'Clinical operations, regulatory compliance, medical affairs, and administration.',
  },
  {
    industryName: 'Real Estate & Construction',
    sectorLabel: 'Property & Development',
    image: SITE_IMAGES.industryRealEstate,
    imageAlt:
      'Real estate and construction executives reviewing architectural blueprints in a high-rise glass conference room',
    caption: 'Project management, civil engineering, commercial leasing, and development.',
  },
  {
    industryName: 'Renewable Energy & Infrastructure',
    sectorLabel: 'Energy & Infrastructure',
    image: SITE_IMAGES.industryRenewable,
    imageAlt:
      'Renewable energy engineers walking beside a modern control building with wind turbines and solar arrays',
    caption: 'Grid integration, solar and wind project delivery, HSE, and asset operations.',
  },
];

export const DETAILED_INDUSTRIES: DetailedIndustry[] = [
  {
    number: '01',
    id: 'd2c-consumer-brands',
    name: 'D2C & Consumer Brands',
    filterGroup: 'consumer',
    sectorLabel: 'Consumer & Retail',
    description:
      'Supporting digital-first and established consumer brands with talent across brand marketing, performance growth, product development, and marketplace scaling.',
    icon: 'shopping-bag',
    image: SITE_IMAGES.industryConsumerD2c,
  },
  {
    number: '02',
    id: 'ecommerce-online-marketplaces',
    name: 'E-commerce & Online Marketplaces',
    filterGroup: 'consumer',
    sectorLabel: 'Consumer & Retail',
    description:
      'Connecting online platforms and commerce teams with specialists in category management, vendor partnerships, customer retention, and fulfilment operations.',
    icon: 'globe',
  },
  {
    number: '03',
    id: 'retail-lifestyle',
    name: 'Retail & Lifestyle',
    filterGroup: 'consumer',
    sectorLabel: 'Consumer & Retail',
    description:
      'Hiring omnichannel retail leaders, visual merchandising specialists, store operations managers, and buying teams for modern lifestyle businesses.',
    icon: 'store',
  },
  {
    number: '04',
    id: 'manufacturing-industrial',
    name: 'Manufacturing & Industrial',
    filterGroup: 'industrial',
    sectorLabel: 'Industrial & Logistics',
    description:
      'Delivering dependable recruitment for production management, plant leadership, quality control, maintenance engineering, and safety operations.',
    icon: 'factory',
    image: SITE_IMAGES.industryManufacturing,
  },
  {
    number: '05',
    id: 'engineering-automotive',
    name: 'Engineering & Automotive',
    filterGroup: 'industrial',
    sectorLabel: 'Industrial & Logistics',
    description:
      'Placing mechanical, electrical, design, and R&D professionals supporting mobility, EV platforms, precision components, and industrial engineering.',
    icon: 'cog',
    image: SITE_IMAGES.industryAutomotive,
  },
  {
    number: '06',
    id: 'banking-financial-services',
    name: 'Banking & Financial Services',
    filterGroup: 'finance',
    sectorLabel: 'Finance & Corporate',
    description:
      'Recruiting experienced professionals across corporate banking, credit risk, compliance, audit, treasury, wealth advisory, and financial governance.',
    icon: 'landmark',
    image: SITE_IMAGES.industryFinance,
  },
  {
    number: '07',
    id: 'fintech-stock-broking',
    name: 'Fintech & Stock Broking',
    filterGroup: 'finance',
    sectorLabel: 'Finance & Corporate',
    description:
      'Supporting digital payments, lending, capital markets, and broking firms with regulatory, product, quantitative, and client advisory talent.',
    icon: 'trending-up',
  },
  {
    number: '08',
    id: 'it-software',
    name: 'Information Technology & Software',
    filterGroup: 'technology',
    sectorLabel: 'Technology',
    description:
      'Building engineering teams across full-stack development, cloud infrastructure, cybersecurity, data platforms, quality assurance, and technical architecture.',
    icon: 'code',
    image: SITE_IMAGES.industryTech,
  },
  {
    number: '09',
    id: 'saas-technology-products',
    name: 'SaaS & Technology Products',
    filterGroup: 'technology',
    sectorLabel: 'Technology',
    description:
      'Helping software product companies hire across product management, UX design, solutions engineering, enterprise sales, and customer success.',
    icon: 'cloud',
  },
  {
    number: '10',
    id: 'logistics-supply-chain',
    name: 'Logistics & Supply Chain',
    filterGroup: 'industrial',
    sectorLabel: 'Industrial & Logistics',
    description:
      'Identifying capable leaders and specialists in procurement, freight management, demand planning, vendor coordination, and end-to-end supply chain design.',
    icon: 'truck',
    image: SITE_IMAGES.industryLogistics,
  },
  {
    number: '11',
    id: 'warehousing-distribution',
    name: 'Warehousing & Distribution',
    filterGroup: 'industrial',
    sectorLabel: 'Industrial & Logistics',
    description:
      'Staffing hub operations, inventory control, cold-chain management, dispatch supervision, and regional distribution teams built for operational reliability.',
    icon: 'package',
  },
  {
    number: '12',
    id: 'healthcare-pharmaceuticals',
    name: 'Healthcare & Pharmaceuticals',
    filterGroup: 'services',
    sectorLabel: 'Health & Life Sciences',
    description:
      'Connecting hospitals, diagnostics providers, and pharma companies with clinical operations, regulatory affairs, quality, and healthcare leadership talent.',
    icon: 'heart-pulse',
    image: SITE_IMAGES.industryHealthcare,
  },
  {
    number: '13',
    id: 'corporate-professional-services',
    name: 'Corporate & Professional Services',
    filterGroup: 'finance',
    sectorLabel: 'Finance & Corporate',
    description:
      'Supporting consulting practices and corporate headquarters across HR leadership, finance, legal, strategy, administration, and business operations.',
    icon: 'briefcase',
  },
  {
    number: '14',
    id: 'hospitality-tourism',
    name: 'Hospitality & Tourism',
    filterGroup: 'consumer',
    sectorLabel: 'Consumer & Retail',
    description:
      'Sourcing guest experience leaders, property operations managers, revenue specialists, and commercial talent for hotels, travel, and service brands.',
    icon: 'hotel',
  },
  {
    number: '15',
    id: 'education-edtech',
    name: 'Education & EdTech',
    filterGroup: 'technology',
    sectorLabel: 'Technology',
    description:
      'Hiring academic directors, instructional designers, learning technology engineers, and growth teams across institutions and digital education providers.',
    icon: 'graduation-cap',
  },
  {
    number: '16',
    id: 'real-estate-construction',
    name: 'Real Estate & Construction',
    filterGroup: 'services',
    sectorLabel: 'Infra & Services',
    description:
      'Recruiting civil engineers, site directors, quantity surveyors, commercial leasing professionals, and project management leaders for built-environment firms.',
    icon: 'building',
    image: SITE_IMAGES.industryRealEstate,
  },
  {
    number: '17',
    id: 'telecom-media',
    name: 'Telecom & Media',
    filterGroup: 'services',
    sectorLabel: 'Infra & Services',
    description:
      'Connecting network infrastructure providers, digital publishers, and media organisations with technical, editorial, advertising, and distribution talent.',
    icon: 'radio',
  },
  {
    number: '18',
    id: 'renewable-energy-infrastructure',
    name: 'Renewable Energy & Infrastructure',
    filterGroup: 'services',
    sectorLabel: 'Infra & Services',
    description:
      'Supporting solar, wind, power transmission, and public infrastructure initiatives with engineering, project execution, safety, and operations professionals.',
    icon: 'sun',
    image: SITE_IMAGES.industryRenewable,
  },
];

export const BUSINESS_SCALES: BusinessScaleItem[] = [
  {
    number: '01',
    title: 'Startups & Emerging Businesses',
    description:
      'Founding hires and versatile specialists who can build processes from the ground up while adapting to rapid commercial evolution.',
    focusAreas: [
      'Early leadership & founding team mandates',
      'Cross-functional product, tech & growth roles',
      'Flexible recruitment aligned with hiring stages',
    ],
  },
  {
    number: '02',
    title: 'Growing & Mid-Sized Companies',
    description:
      'Structured hiring support for organisations expanding into new markets, strengthening middle management, and formalising specialist functions.',
    focusAreas: [
      'Department heads & functional specialists',
      'Multi-role expansion across IT & non-IT teams',
      'Consistent pipeline coordination via Credence TA360',
    ],
  },
  {
    number: '03',
    title: 'Large Enterprises',
    description:
      'Disciplined, process-oriented recruitment partnerships supporting multi-location requirements, specialised domains, and senior leadership appointments.',
    focusAreas: [
      'Executive & niche domain talent search',
      'High-accountability governance across stakeholders',
      'Scalable IT, corporate & industrial hiring support',
    ],
  },
];
