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
  heroHeadline: 'Driven by People. Powered by Innovation.',
  heroDescription:
    'Credence Bright Labs is a recruitment consulting and technology company focused on connecting businesses with the right talent and creating smarter recruitment experiences through technology.',
  whoHeadline: 'More Than Recruitment. A Partner in Growth.',
  whoParagraphs: [
    'At Credence Bright Labs, we believe that the right people are the foundation of every successful business.',
    'We work with organisations across industries to support their talent acquisition requirements, delivering recruitment solutions for diverse business functions, experience levels and hiring needs.',
    'Alongside our recruitment consulting business, we develop technology products that address practical challenges in recruitment operations.',
    'Our flagship SaaS product, Credence TA360, reflects our commitment to bringing better organisation, visibility and efficiency to recruitment management.',
  ],
  verticals: {
    consulting: {
      label: 'Vertical 01',
      title: 'Recruitment & Talent Acquisition Consulting',
      description:
        'We support organisations with IT and non-IT recruitment, permanent staffing, contract staffing, executive search, bulk hiring and specialised talent acquisition.',
      cta: 'Explore Recruitment Services',
    },
    technology: {
      label: 'Vertical 02',
      title: 'Recruitment Technology – Credence TA360',
      description:
        'We develop and operate Credence TA360, our proprietary SaaS recruitment management platform designed to help recruitment teams organise hiring activities and monitor performance.',
      cta: 'Explore Credence TA360',
    },
  },
  visionHeadline: 'Building a Better Future for Recruitment.',
  visionContent:
    'To become a trusted recruitment and technology partner for organisations by connecting exceptional talent with meaningful opportunities and continuously improving the recruitment experience.',
  missionItems: [
    'Help businesses find the right talent.',
    'Create meaningful career opportunities.',
    'Deliver adaptable recruitment solutions across industries.',
    'Leverage technology to simplify recruitment operations.',
    'Build lasting relationships through professionalism and trust.',
  ],
  approachHeadline:
    'Understanding Businesses. Delivering Talent. Building Technology.',
  closingHeadline: "Let's Grow Together.",
  closingDescription:
    'Whether you are an organisation looking for talent or a professional exploring opportunities, Credence Bright Labs is here to connect with you.',
  closingPrimaryCta: 'Partner With Us',
  closingSecondaryCta: 'Contact Our Team',
} as const;

export const CORE_VALUES: CoreValueItem[] = [
  {
    number: '01',
    id: 'integrity',
    title: 'Integrity',
    description:
      'We act with transparency, honesty, and respect in every conversation with organisations, hiring managers, and candidates.',
    icon: 'shield-check',
  },
  {
    number: '02',
    id: 'commitment',
    title: 'Commitment',
    description:
      'We stand behind every mandate with accountability, consistent communication, and focus on delivering dependable outcomes.',
    icon: 'handshake',
  },
  {
    number: '03',
    id: 'innovation',
    title: 'Innovation',
    description:
      'We apply practical technology, exemplified by Credence TA360, to simplify workflows and elevate everyday recruitment operations.',
    icon: 'lightbulb',
  },
  {
    number: '04',
    id: 'collaboration',
    title: 'Collaboration',
    description:
      'We work as an aligned extension of our clients’ teams, fostering productive partnerships between businesses and talent.',
    icon: 'users',
  },
  {
    number: '05',
    id: 'excellence',
    title: 'Excellence',
    description:
      'We maintain high standards across sourcing, screening, coordination, and platform execution to deliver lasting value.',
    icon: 'award',
  },
];

export const APPROACH_PILLARS: ApproachPillarItem[] = [
  {
    number: '01',
    title: 'Understand',
    description:
      "Understand each organisation's business and hiring requirements.",
  },
  {
    number: '02',
    title: 'Connect',
    description:
      'Identify and connect suitable professionals with opportunities.',
  },
  {
    number: '03',
    title: 'Innovate',
    description:
      'Use technology and continuous improvement to make recruitment more effective.',
  },
];
