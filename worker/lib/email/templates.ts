import {
  escapeHtml,
  formatEmailTimestamp,
  renderBrandedEmailHtml,
  renderBrandedEmailText,
  renderDetailTableHtml,
  renderDetailTableText,
  safeHeaderText,
  type DetailRow,
} from './layout';
import type {
  CandidateRegistrationNotificationPayload,
  EmailBrandingConfig,
  EmployerEnquiryNotificationPayload,
  GeneralEnquiryNotificationPayload,
  JobApplicationNotificationPayload,
  RenderedEmailTemplate,
  Ta360EnquiryNotificationPayload,
} from './types';

function renderEmployerRequirementsHtml(
  requirements: EmployerEnquiryNotificationPayload['requirements']
): string {
  if (!requirements.length) return '';
  const rows = requirements
    .map(
      (req) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0a1932;">
          ${escapeHtml(req.jobTitle)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#334155;text-align:center;">
          ${escapeHtml(String(req.vacancies))}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#334155;">
          ${escapeHtml(req.experienceRequired)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#334155;">
          ${escapeHtml(req.jobLocation)}<br />
          <span style="font-size:11px;color:#64748b;">${escapeHtml(req.employmentType)} &middot; ${escapeHtml(req.hiringTimeline)}</span>
        </td>
      </tr>`
    )
    .join('');

  return `
  <p style="margin:18px 0 6px 0;font-size:13px;font-weight:700;color:#0a1932;text-transform:uppercase;letter-spacing:0.04em;">
    Hiring Requirement Summary
  </p>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e2e8f0;border-radius:6px;border-collapse:separate;overflow:hidden;margin:0 0 18px 0;">
    <tr style="background-color:#f1f5f9;">
      <th align="left" style="padding:9px 12px;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;border-bottom:1px solid #e2e8f0;">Role</th>
      <th align="center" style="padding:9px 12px;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;border-bottom:1px solid #e2e8f0;">Qty</th>
      <th align="left" style="padding:9px 12px;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;border-bottom:1px solid #e2e8f0;">Experience</th>
      <th align="left" style="padding:9px 12px;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;border-bottom:1px solid #e2e8f0;">Location &amp; Timeline</th>
    </tr>
    ${rows}
  </table>`;
}

function renderEmployerRequirementsText(
  requirements: EmployerEnquiryNotificationPayload['requirements']
): string {
  if (!requirements.length) return '';
  return [
    'Hiring Requirement Summary:',
    ...requirements.map(
      (req, idx) =>
        `  ${idx + 1}. ${req.jobTitle} | Vacancies: ${req.vacancies} | Experience: ${req.experienceRequired} | ${req.employmentType} | Location: ${req.jobLocation} | Timeline: ${req.hiringTimeline}`
    ),
  ].join('\n');
}

/* =========================================================================
 * 1. EMPLOYER HIRING ENQUIRY TEMPLATES
 * ========================================================================= */

export function buildEmployerEnquiryAckTemplate(
  payload: EmployerEnquiryNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const totalVacancies = payload.requirements.reduce((sum, r) => sum + r.vacancies, 0);
  const summaryRows: DetailRow[] = [
    { label: 'Company', value: payload.companyName },
    { label: 'Industry', value: payload.industry },
    { label: 'Hiring Category', value: payload.hiringCategory },
    { label: 'Total Positions / Vacancies', value: `${payload.requirements.length} role(s), ${totalVacancies} vacancy(ies)` },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const introParagraphs = [
    `Dear ${payload.contactPersonName},`,
    `Thank you for contacting ${branding.companyName}. We have received your hiring enquiry and recorded it under the reference number below.`,
    'Our recruitment consulting team will review your requirements and follow up with you regarding next steps, candidate sourcing timelines, and engagement scope.',
  ];

  return {
    templateKey: 'employer_enquiry_ack',
    eventType: 'employer_enquiry',
    audience: 'sender',
    subject: safeHeaderText(
      `Hiring Enquiry Received [${payload.referenceId}] — ${branding.companyName}`
    ),
    subjectRedacted: `Hiring Enquiry Received [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `We received your hiring enquiry (${payload.referenceId}).`,
      audienceBadge: 'Acknowledgement',
      heading: 'Thank You for Your Hiring Enquiry',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      bodyHtml:
        renderDetailTableHtml(summaryRows) +
        renderEmployerRequirementsHtml(payload.requirements),
      closingParagraph:
        'If you need to share updated role details, please quote your enquiry reference number in your reply.',
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'Thank You for Your Hiring Enquiry',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      detailsText: [
        renderDetailTableText(summaryRows),
        '',
        renderEmployerRequirementsText(payload.requirements),
      ].join('\n'),
      closingParagraph:
        'If you need to share updated role details, please quote your enquiry reference number in your reply.',
    }),
    attachmentsAllowed: false,
  };
}

export function buildEmployerEnquiryInternalTemplate(
  payload: EmployerEnquiryNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const totalVacancies = payload.requirements.reduce((sum, r) => sum + r.vacancies, 0);
  const detailsRows: DetailRow[] = [
    { label: 'Company Name', value: payload.companyName },
    { label: 'Contact Person', value: payload.contactPersonName },
    { label: 'Business Email', value: payload.businessEmail },
    { label: 'Contact Number', value: payload.contactNumber },
    { label: 'Company Website', value: payload.companyWebsite ?? 'Not provided' },
    { label: 'Industry', value: payload.industry },
    { label: 'Hiring Category', value: payload.hiringCategory },
    { label: 'Total Vacancies', value: String(totalVacancies) },
    { label: 'Additional Notes', value: payload.additionalInformation ?? 'None provided' },
    { label: 'Received At (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  return {
    templateKey: 'employer_enquiry_internal',
    eventType: 'employer_enquiry',
    audience: 'internal',
    subject: safeHeaderText(
      `[Employer Enquiry] ${payload.companyName} (${totalVacancies} vacancies) — ${payload.referenceId}`
    ),
    subjectRedacted: `[Employer Enquiry] Internal Notification [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `New employer hiring enquiry ${payload.referenceId}.`,
      audienceBadge: 'Internal Notification',
      heading: 'New Employer Hiring Enquiry',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A new employer hiring enquiry has been submitted via the corporate website. Review the summary below and update the enquiry status inside the Admin Dashboard.',
      ],
      bodyHtml:
        renderDetailTableHtml(detailsRows) +
        renderEmployerRequirementsHtml(payload.requirements),
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'New Employer Hiring Enquiry',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A new employer hiring enquiry has been submitted via the corporate website. Review the summary below and update the enquiry status inside the Admin Dashboard.',
      ],
      detailsText: [
        renderDetailTableText(detailsRows),
        '',
        renderEmployerRequirementsText(payload.requirements),
      ].join('\n'),
    }),
    attachmentsAllowed: false,
  };
}

/* =========================================================================
 * 2. JOB SEEKER REGISTRATION TEMPLATES (NO RESUME ATTACHMENTS)
 * ========================================================================= */

export function buildCandidateRegistrationAckTemplate(
  payload: CandidateRegistrationNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Current Designation', value: payload.currentDesignation },
    { label: 'Functional Area', value: payload.functionalArea },
    { label: 'Total Experience', value: payload.totalExperience },
    { label: 'Current / Preferred Location', value: `${payload.currentLocation} → ${payload.preferredJobLocation}` },
    { label: 'Resume Upload Status', value: payload.resumeReceived ? 'Received and stored securely' : 'Pending' },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const introParagraphs = [
    `Dear ${payload.fullName},`,
    `Thank you for submitting your professional profile to ${branding.companyName}. Your registration has been logged under the candidate reference number below.`,
    'Our recruitment team will review your experience against current and upcoming opportunities and contact you if your profile aligns with an active mandate.',
  ];

  const privacyNote =
    'For your privacy and data security, your resume is not attached to email notifications. It is stored privately for authorised recruitment review only.';

  return {
    templateKey: 'candidate_registration_ack',
    eventType: 'candidate_registration',
    audience: 'sender',
    subject: safeHeaderText(
      `Profile Submission Received [${payload.referenceId}] — ${branding.companyName}`
    ),
    subjectRedacted: `Profile Submission Received [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `Your candidate profile has been received (${payload.referenceId}).`,
      audienceBadge: 'Acknowledgement',
      heading: 'Profile Submission Confirmed',
      referenceLabel: 'Candidate Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      bodyHtml: renderDetailTableHtml(rows),
      noticeBox: {
        title: 'Privacy Notice',
        message: privacyNote,
        tone: 'privacy',
      },
      closingParagraph:
        'Please keep this candidate reference number for any future correspondence with our team.',
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'Profile Submission Confirmed',
      referenceLabel: 'Candidate Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      detailsText: renderDetailTableText(rows),
      noticeText: privacyNote,
      closingParagraph:
        'Please keep this candidate reference number for any future correspondence with our team.',
    }),
    attachmentsAllowed: false,
  };
}

export function buildCandidateRegistrationInternalTemplate(
  payload: CandidateRegistrationNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Candidate Reference', value: payload.referenceId },
    { label: 'Candidate Name', value: payload.fullName },
    { label: 'Industry (Current → Preferred)', value: `${payload.currentIndustry} → ${payload.preferredIndustry}` },
    { label: 'Functional Area', value: payload.functionalArea },
    { label: 'Total Experience', value: payload.totalExperience },
    { label: 'Current Location', value: payload.currentLocation },
    { label: 'Notice Period', value: payload.noticePeriod },
    { label: 'Resume Status', value: payload.resumeReceived ? 'Stored privately in R2 (no email attachment)' : 'Not attached' },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const privacyNote =
    'Resumes and full candidate contact details (phone, compensation, document file) are intentionally excluded from email alerts. Sign in to the authorised Admin Dashboard to review the complete record and download the resume securely.';

  return {
    templateKey: 'candidate_registration_internal',
    eventType: 'candidate_registration',
    audience: 'internal',
    subject: safeHeaderText(
      `[Candidate Registration] ${payload.referenceId} — ${payload.functionalArea} (${payload.totalExperience})`
    ),
    subjectRedacted: `[Candidate Registration] Internal Notification [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `New candidate profile registered (${payload.referenceId}).`,
      audienceBadge: 'Internal Notification',
      heading: 'New Job Seeker Profile Registered',
      referenceLabel: 'Candidate Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A new candidate profile has been submitted through the Careers & Job Opportunities page.',
      ],
      bodyHtml: renderDetailTableHtml(rows),
      noticeBox: {
        title: 'Resume Handling Policy',
        message: privacyNote,
        tone: 'privacy',
      },
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'New Job Seeker Profile Registered',
      referenceLabel: 'Candidate Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A new candidate profile has been submitted through the Careers & Job Opportunities page.',
      ],
      detailsText: renderDetailTableText(rows),
      noticeText: privacyNote,
    }),
    attachmentsAllowed: false,
  };
}

/* =========================================================================
 * 3. TA360 PRODUCT ENQUIRY TEMPLATES
 * ========================================================================= */

export function buildTa360EnquiryAckTemplate(
  payload: Ta360EnquiryNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Company Name', value: payload.companyName },
    { label: 'Contact Person', value: payload.contactPersonName },
    { label: 'Business Email', value: payload.businessEmail },
    { label: 'Company Size', value: payload.companySize ?? 'Not specified' },
    { label: 'Recruiters', value: payload.recruiterCount ? String(payload.recruiterCount) : 'Not specified' },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const introParagraphs = [
    `Dear ${payload.contactPersonName},`,
    `Thank you for your interest in Credence TA360, the recruitment management platform from ${branding.companyName}.`,
    'Your demonstration request has been recorded under the reference number below. Our product enquiry team will reach out to coordinate a convenient walkthrough tailored to your hiring workflow.',
  ];

  return {
    templateKey: 'ta360_enquiry_ack',
    eventType: 'ta360_enquiry',
    audience: 'sender',
    subject: safeHeaderText(
      `Credence TA360 Demo Request Received [${payload.referenceId}]`
    ),
    subjectRedacted: `TA360 Demo Request Received [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `We received your Credence TA360 enquiry (${payload.referenceId}).`,
      audienceBadge: 'Acknowledgement',
      heading: 'Credence TA360 Demo Request Received',
      referenceLabel: 'Product Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      bodyHtml: renderDetailTableHtml(rows),
      closingParagraph:
        'Please quote this product enquiry reference number when following up with our team.',
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'Credence TA360 Demo Request Received',
      referenceLabel: 'Product Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      detailsText: renderDetailTableText(rows),
      closingParagraph:
        'Please quote this product enquiry reference number when following up with our team.',
    }),
    attachmentsAllowed: false,
  };
}

export function buildTa360EnquiryInternalTemplate(
  payload: Ta360EnquiryNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Company Name', value: payload.companyName },
    { label: 'Contact Person', value: payload.contactPersonName },
    { label: 'Business Email', value: payload.businessEmail },
    { label: 'Phone Number', value: payload.phoneNumber },
    { label: 'Company Size', value: payload.companySize ?? 'Not specified' },
    { label: 'Number of Recruiters', value: payload.recruiterCount ? String(payload.recruiterCount) : 'Not specified' },
    { label: 'Enquiry Notes', value: payload.message ?? 'None provided' },
    { label: 'Received At (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  return {
    templateKey: 'ta360_enquiry_internal',
    eventType: 'ta360_enquiry',
    audience: 'internal',
    subject: safeHeaderText(
      `[TA360 Demo Request] ${payload.companyName} — ${payload.referenceId}`
    ),
    subjectRedacted: `[TA360 Demo Request] Internal Notification [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `New Credence TA360 demo enquiry ${payload.referenceId}.`,
      audienceBadge: 'Internal Notification',
      heading: 'New Credence TA360 Product Enquiry',
      referenceLabel: 'Product Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A company has requested a demonstration of Credence TA360 through the corporate website. Review the contact details below and schedule follow-up via the TA360 Product Enquiries section in the Admin Dashboard.',
      ],
      bodyHtml: renderDetailTableHtml(rows),
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'New Credence TA360 Product Enquiry',
      referenceLabel: 'Product Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A company has requested a demonstration of Credence TA360 through the corporate website.',
      ],
      detailsText: renderDetailTableText(rows),
    }),
    attachmentsAllowed: false,
  };
}

/* =========================================================================
 * 4. JOB APPLICATION TEMPLATES (NO RESUME ATTACHMENTS)
 * ========================================================================= */

export function buildJobApplicationAckTemplate(
  payload: JobApplicationNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Position Applied For', value: payload.jobTitle },
    { label: 'Job Reference ID', value: payload.jobReferenceId },
    { label: 'Current Location', value: payload.currentLocation },
    { label: 'Total Experience', value: payload.totalExperience },
    { label: 'Notice Period', value: payload.noticePeriod },
    { label: 'Resume Upload Status', value: payload.resumeReceived ? 'Received and stored securely' : 'Pending' },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const introParagraphs = [
    `Dear ${payload.fullName},`,
    `Thank you for applying for the ${payload.jobTitle} position through ${branding.companyName}. We have logged your application with both your application reference and the job reference ID below.`,
    'Our recruitment team will evaluate your application against the role requirements and contact shortlisted candidates regarding the next stage.',
  ];

  const privacyNote =
    'Your resume is never attached to email notifications. It is stored privately and accessed only by authorised recruitment staff.';

  return {
    templateKey: 'job_application_ack',
    eventType: 'job_application',
    audience: 'sender',
    subject: safeHeaderText(
      `Application Received: ${payload.jobTitle} [${payload.applicationReferenceId}]`
    ),
    subjectRedacted: `Job Application Received [${payload.applicationReferenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `Application received for ${payload.jobTitle} (${payload.applicationReferenceId}).`,
      audienceBadge: 'Acknowledgement',
      heading: 'Job Application Received',
      referenceLabel: 'Application Reference Number',
      referenceId: payload.applicationReferenceId,
      secondaryReference: { label: 'Job Reference ID', value: payload.jobReferenceId },
      introParagraphs,
      bodyHtml: renderDetailTableHtml(rows),
      noticeBox: {
        title: 'Privacy Notice',
        message: privacyNote,
        tone: 'privacy',
      },
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'Job Application Received',
      referenceLabel: 'Application Reference Number',
      referenceId: payload.applicationReferenceId,
      secondaryReference: { label: 'Job Reference ID', value: payload.jobReferenceId },
      introParagraphs,
      detailsText: renderDetailTableText(rows),
      noticeText: privacyNote,
    }),
    attachmentsAllowed: false,
  };
}

export function buildJobApplicationInternalTemplate(
  payload: JobApplicationNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Application Reference', value: payload.applicationReferenceId },
    { label: 'Job Reference ID', value: payload.jobReferenceId },
    { label: 'Vacancy Title', value: payload.jobTitle },
    { label: 'Applicant Name', value: payload.fullName },
    { label: 'Total Experience', value: payload.totalExperience },
    { label: 'Current Location', value: payload.currentLocation },
    { label: 'Notice Period', value: payload.noticePeriod },
    { label: 'Resume Status', value: payload.resumeReceived ? 'Stored privately in R2 (no email attachment)' : 'Not attached' },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const privacyNote =
    'For data protection, the applicant resume and full contact details are not attached or exposed in email notifications. Review the application inside the authorised Admin Dashboard under Job Management.';

  return {
    templateKey: 'job_application_internal',
    eventType: 'job_application',
    audience: 'internal',
    subject: safeHeaderText(
      `[Job Application] ${payload.jobReferenceId} — ${payload.applicationReferenceId}`
    ),
    subjectRedacted: `[Job Application] Internal Notification [${payload.applicationReferenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `New application ${payload.applicationReferenceId} for job ${payload.jobReferenceId}.`,
      audienceBadge: 'Internal Notification',
      heading: 'New Vacancy Application Received',
      referenceLabel: 'Application Reference Number',
      referenceId: payload.applicationReferenceId,
      secondaryReference: { label: 'Job Reference ID', value: payload.jobReferenceId },
      introParagraphs: [
        'A candidate has submitted an application for a published vacancy on the Careers & Job Opportunities page.',
      ],
      bodyHtml: renderDetailTableHtml(rows),
      noticeBox: {
        title: 'Resume Handling Policy',
        message: privacyNote,
        tone: 'privacy',
      },
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'New Vacancy Application Received',
      referenceLabel: 'Application Reference Number',
      referenceId: payload.applicationReferenceId,
      secondaryReference: { label: 'Job Reference ID', value: payload.jobReferenceId },
      introParagraphs: [
        'A candidate has submitted an application for a published vacancy on the Careers & Job Opportunities page.',
      ],
      detailsText: renderDetailTableText(rows),
      noticeText: privacyNote,
    }),
    attachmentsAllowed: false,
  };
}

/* =========================================================================
 * 5. GENERAL ENQUIRY TEMPLATES
 * ========================================================================= */

export function buildGeneralEnquiryAckTemplate(
  payload: GeneralEnquiryNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Enquiry Category', value: payload.enquiryCategory },
    { label: 'Subject', value: payload.subject },
    { label: 'Company', value: payload.companyName ?? 'Not provided' },
    { label: 'Submitted On (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  const introParagraphs = [
    `Dear ${payload.fullName},`,
    `Thank you for reaching out to ${branding.companyName}. We have received your message and logged it under the reference number below.`,
    'The relevant team member will review your enquiry and respond as appropriate.',
  ];

  return {
    templateKey: 'general_enquiry_ack',
    eventType: 'general_enquiry',
    audience: 'sender',
    subject: safeHeaderText(
      `Enquiry Received [${payload.referenceId}] — ${branding.companyName}`
    ),
    subjectRedacted: `General Enquiry Received [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `Thank you for contacting ${branding.companyName} (${payload.referenceId}).`,
      audienceBadge: 'Acknowledgement',
      heading: 'Thank You for Contacting Us',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      bodyHtml: renderDetailTableHtml(rows),
      closingParagraph:
        'Please include your enquiry reference number if you reply with additional information.',
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'Thank You for Contacting Us',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs,
      detailsText: renderDetailTableText(rows),
      closingParagraph:
        'Please include your enquiry reference number if you reply with additional information.',
    }),
    attachmentsAllowed: false,
  };
}

export function buildGeneralEnquiryInternalTemplate(
  payload: GeneralEnquiryNotificationPayload,
  branding: EmailBrandingConfig
): RenderedEmailTemplate {
  const rows: DetailRow[] = [
    { label: 'Enquiry Category', value: payload.enquiryCategory },
    { label: 'Subject', value: payload.subject },
    { label: 'Sender Name', value: payload.fullName },
    { label: 'Business Email', value: payload.businessEmail },
    { label: 'Phone Number', value: payload.phoneNumber },
    { label: 'Company', value: payload.companyName ?? 'Not provided' },
    { label: 'Message', value: payload.message },
    { label: 'Received At (UTC)', value: formatEmailTimestamp(payload.submittedAtIso) },
  ];

  return {
    templateKey: 'general_enquiry_internal',
    eventType: 'general_enquiry',
    audience: 'internal',
    subject: safeHeaderText(
      `[${payload.enquiryCategory} Enquiry] ${payload.subject} — ${payload.referenceId}`
    ),
    subjectRedacted: `[General Enquiry] Internal Notification [${payload.referenceId}]`,
    htmlBody: renderBrandedEmailHtml({
      branding,
      preheader: `New ${payload.enquiryCategory} enquiry (${payload.referenceId}).`,
      audienceBadge: 'Internal Notification',
      heading: 'New Website Enquiry Received',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A new enquiry has been submitted through the Contact Us page. Review the category and message below, then respond and update status in the Admin Dashboard.',
      ],
      bodyHtml: renderDetailTableHtml(rows),
    }),
    textBody: renderBrandedEmailText({
      branding,
      heading: 'New Website Enquiry Received',
      referenceLabel: 'Enquiry Reference Number',
      referenceId: payload.referenceId,
      introParagraphs: [
        'A new enquiry has been submitted through the Contact Us page.',
      ],
      detailsText: renderDetailTableText(rows),
    }),
    attachmentsAllowed: false,
  };
}
