export type EnquiryType = 'Employer' | 'Job Seeker' | 'TA360' | 'General';

export interface EnquiryCategory {
  id: string;
  enquiryType: EnquiryType;
  label: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface ContactPlaceholderItem {
  id: string;
  label: string;
  value: string;
  note: string;
}

/**
 * Replace the placeholder strings below with official Credence Bright Labs
 * contact details before publishing. Changes automatically update both the
 * Contact Us page and the global site footer.
 */
export const CONTACT_PLACEHOLDERS: {
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  socialMedia: string;
} = {
  email: 'Business Email — to be configured',
  phone: 'Contact Number — to be configured',
  address: 'Office Address — to be configured',
  linkedin: 'LinkedIn Page — to be configured',
  socialMedia: 'Company Social Media — to be configured',
};

export const CONTACT_INFO_LIST: ContactPlaceholderItem[] = [
  {
    id: 'email',
    label: 'Business Email',
    value: CONTACT_PLACEHOLDERS.email,
    note: 'Add your official corporate email address.',
  },
  {
    id: 'phone',
    label: 'Contact Number',
    value: CONTACT_PLACEHOLDERS.phone,
    note: 'Add your primary business telephone number.',
  },
  {
    id: 'address',
    label: 'Office Address',
    value: CONTACT_PLACEHOLDERS.address,
    note: 'Add your registered office or headquarters address.',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: CONTACT_PLACEHOLDERS.linkedin,
    note: 'Add your official company LinkedIn URL.',
  },
  {
    id: 'social',
    label: 'Company Social Media',
    value: CONTACT_PLACEHOLDERS.socialMedia,
    note: 'Add any additional verified corporate profiles.',
  },
];

export const CONTACT_PAGE_CONTENT = {
  heading: 'Contact Us',
  heroHeadline: "Let's Start a Conversation.",
  heroDescription:
    "Whether you're looking to hire exceptional talent, explore career opportunities or discover our recruitment technology, we'd love to hear from you.",
  formHeadline: 'Send an Enquiry',
  formDescription:
    'Complete the form below to prepare and validate your enquiry. Backend submission integration is pending until your live mail or CRM service is configured.',
  pendingNotice:
    'Backend integration pending: Form submission is currently disabled so no enquiries are lost or falsely marked as sent. You can validate all fields below to test the form readiness.',
  finalCtaHeadline: 'Your Next Step Starts Here.',
  finalCtaDescription:
    "Let's discuss how Credence Bright Labs can support your business or career journey.",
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
