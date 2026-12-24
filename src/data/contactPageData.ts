export interface EnquiryCategory {
  id: 'employer' | 'job-seeker' | 'ta360';
  label: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface ContactInfoItem {
  id: 'email' | 'phone' | 'address';
  label: string;
  value: string;
  href?: string;
}

/**
 * Official Credence Bright Labs contact details displayed across
 * the Contact Us page, global footer, and legal notices.
 */
export const COMPANY_CONTACT = {
  email: 'info@credencebrightlabs.in',
  emailHref: 'mailto:info@credencebrightlabs.in',
  gmailComposeHref:
    'https://mail.google.com/mail/?view=cm&fs=1&to=info%40credencebrightlabs.in',
  phone: '9535394456',
  phoneHref: 'tel:+919535394456',
  address: 'Vinayaka Nagar, Whitefield, Bangalore',
} as const;

export const CONTACT_INFO_LIST: ContactInfoItem[] = [
  {
    id: 'email',
    label: 'Business Email',
    value: COMPANY_CONTACT.email,
    href: COMPANY_CONTACT.emailHref,
  },
  {
    id: 'phone',
    label: 'Contact Number',
    value: COMPANY_CONTACT.phone,
    href: COMPANY_CONTACT.phoneHref,
  },
  {
    id: 'address',
    label: 'Office Address',
    value: COMPANY_CONTACT.address,
  },
];

export const CONTACT_PAGE_CONTENT = {
  heading: 'Contact Us',
  heroHeadline: 'Get in Touch With Our Team',
  heroDescription:
    'Reach our Whitefield, Bangalore office directly by email or phone regarding recruitment consulting, career opportunities, or Credence TA360.',
  directHeadline: 'Start a Conversation Directly',
  directDescription:
    'Connect directly with our team at Credence Bright Labs. Send an email via Gmail or call our Whitefield office to discuss hiring mandates, career opportunities, or Credence TA360.',
} as const;

export const ENQUIRY_CATEGORIES: EnquiryCategory[] = [
  {
    id: 'employer',
    label: 'Hiring Solutions',
    title: 'Looking to Hire Talent?',
    description:
      'Explore how our recruitment consultants support IT and non-IT hiring across industries.',
    ctaLabel: 'Explore Hire Talent',
  },
  {
    id: 'job-seeker',
    label: 'Careers',
    title: 'Looking for Your Next Opportunity?',
    description:
      'Learn about career opportunities and how to connect with our recruitment team.',
    ctaLabel: 'View Careers',
  },
  {
    id: 'ta360',
    label: 'Recruitment Technology',
    title: 'Interested in Credence TA360?',
    description:
      'Explore our recruitment management platform or reach out for a walkthrough.',
    ctaLabel: 'Explore Credence TA360',
  },
];
