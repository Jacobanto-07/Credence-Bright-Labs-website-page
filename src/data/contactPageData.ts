export type EnquiryType = 'Employer' | 'Job Seeker' | 'TA360' | 'General';

export interface EnquiryCategory {
  id: string;
  enquiryType: EnquiryType;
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
  phone: '9535394456',
  phoneHref: 'tel:9535394456',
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
    'Reach our Whitefield, Bangalore office directly or route your enquiry to our hiring, careers, or Credence TA360 teams.',
  formHeadline: 'Send an Enquiry',
  formDescription:
    'Complete the form below to prepare and validate your message. Backend submission integration is pending until your live mail or CRM service is configured.',
  pendingNotice:
    'Backend integration pending: Form submission is currently disabled so no enquiries are lost or falsely marked as sent. You can validate all fields below to test the form readiness.',
} as const;

export const ENQUIRY_CATEGORIES: EnquiryCategory[] = [
  {
    id: 'employer',
    enquiryType: 'Employer',
    label: 'Employer Enquiries',
    title: 'Looking to Hire Talent?',
    description:
      'Tell us about your recruitment requirements. Our team can help you identify and attract the right professionals.',
    ctaLabel: 'Submit Hiring Enquiry',
  },
  {
    id: 'job-seeker',
    enquiryType: 'Job Seeker',
    label: 'Job Seeker Enquiries',
    title: 'Looking for Your Next Opportunity?',
    description:
      'Connect with us and share your professional profile to explore potential career opportunities.',
    ctaLabel: 'Connect With Us',
  },
  {
    id: 'ta360',
    enquiryType: 'TA360',
    label: 'Technology & TA360 Enquiries',
    title: 'Interested in Recruitment Technology?',
    description:
      'Discover Credence TA360 and learn how our recruitment management platform can support your hiring operations.',
    ctaLabel: 'Request a Demo',
  },
];

export const ENQUIRY_TYPE_OPTIONS: { value: EnquiryType; label: string }[] = [
  { value: 'Employer', label: 'Employer' },
  { value: 'Job Seeker', label: 'Job Seeker' },
  { value: 'TA360', label: 'TA360' },
  { value: 'General', label: 'General' },
];
