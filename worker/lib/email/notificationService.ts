import type { WorkerEnv, WorkerExecutionContext } from '../../types';
import { isValidEmail } from '../validation';
import { loadServerEmailConfig } from './config';
import { createEmailProvider } from './provider';
import {
  buildCandidateRegistrationAckTemplate,
  buildCandidateRegistrationInternalTemplate,
  buildEmployerEnquiryAckTemplate,
  buildEmployerEnquiryInternalTemplate,
  buildGeneralEnquiryAckTemplate,
  buildGeneralEnquiryInternalTemplate,
  buildJobApplicationAckTemplate,
  buildJobApplicationInternalTemplate,
  buildTa360EnquiryAckTemplate,
  buildTa360EnquiryInternalTemplate,
} from './templates';
import type {
  EmailAudience,
  EmailEventType,
  EmailNotificationStatus,
  NotificationDispatchItemResult,
  NotificationDispatchSummary,
  NotificationWorkflowPayload,
  RenderedEmailTemplate,
  ServerEmailConfig,
} from './types';

interface PreparedDispatch {
  recipientEmail: string | null;
  template: RenderedEmailTemplate;
  primaryReferenceId: string;
  secondaryReferenceId?: string | null;
}

export interface RetryNotificationResult {
  id: string;
  ok: boolean;
  status: EmailNotificationStatus;
  reason?: string;
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Redacts email addresses for operational logs (e.g. `j***@company.com`) so
 * raw candidate or contact emails are not duplicated in notification logs.
 */
export function maskEmailForLog(email: string): string {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.indexOf('@');
  if (atIndex <= 0) return 'redacted';
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  return `${local[0]}***@${domain}`;
}

function buildDedupeKey(
  eventType: string,
  audience: string,
  referenceId: string
): string {
  return `${eventType}:${audience}:${referenceId}`.toLowerCase();
}

function computeNextRetryIso(attemptCount: number): string {
  const delayMinutes = Math.min(60, 5 * Math.pow(2, Math.max(0, attemptCount - 1)));
  return new Date(Date.now() + delayMinutes * 60_000).toISOString();
}

function prepareDispatchesForEvent(
  payload: NotificationWorkflowPayload,
  config: ServerEmailConfig
): PreparedDispatch[] {
  const { branding, routing } = config;

  switch (payload.eventType) {
    case 'employer_enquiry':
      return [
        {
          recipientEmail: payload.businessEmail,
          template: buildEmployerEnquiryAckTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
        {
          recipientEmail: routing.recruitmentTeam,
          template: buildEmployerEnquiryInternalTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
      ];

    case 'candidate_registration':
      return [
        {
          recipientEmail: payload.email,
          template: buildCandidateRegistrationAckTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
        {
          recipientEmail: routing.candidateAdminTeam,
          template: buildCandidateRegistrationInternalTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
      ];

    case 'ta360_enquiry':
      return [
        {
          recipientEmail: payload.businessEmail,
          template: buildTa360EnquiryAckTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
        {
          recipientEmail: routing.ta360ProductTeam,
          template: buildTa360EnquiryInternalTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
      ];

    case 'job_application':
      return [
        {
          recipientEmail: payload.email,
          template: buildJobApplicationAckTemplate(payload, branding),
          primaryReferenceId: payload.applicationReferenceId,
          secondaryReferenceId: payload.jobReferenceId,
        },
        {
          recipientEmail: routing.recruitmentTeam,
          template: buildJobApplicationInternalTemplate(payload, branding),
          primaryReferenceId: payload.applicationReferenceId,
          secondaryReferenceId: payload.jobReferenceId,
        },
      ];

    case 'general_enquiry':
      return [
        {
          recipientEmail: payload.businessEmail,
          template: buildGeneralEnquiryAckTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
        {
          recipientEmail: routing.generalContactTeam,
          template: buildGeneralEnquiryInternalTemplate(payload, branding),
          primaryReferenceId: payload.referenceId,
        },
      ];
  }
}

async function reserveNotificationSlot(
  env: WorkerEnv,
  params: {
    id: string;
    dedupeKey: string;
    eventType: string;
    audience: string;
    templateKey: string;
    referenceId: string;
    secondaryReferenceId?: string | null;
    recipientHash: string;
    recipientMasked: string;
    subjectRedacted: string;
    providerName: string;
    initialStatus: 'disabled' | 'pending';
  }
): Promise<boolean> {
  const result = await env.DB.prepare(
    `INSERT OR IGNORE INTO email_notifications (
       id, dedupe_key, event_type, audience, template_key,
       reference_id, secondary_reference_id, recipient_hash, recipient_masked,
       subject_redacted, provider_name, status, attempt_count
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
  )
    .bind(
      params.id,
      params.dedupeKey,
      params.eventType,
      params.audience,
      params.templateKey,
      params.referenceId,
      params.secondaryReferenceId ?? null,
      params.recipientHash,
      params.recipientMasked,
      params.subjectRedacted,
      params.providerName,
      params.initialStatus
    )
    .run();

  return Number(result.meta.changes ?? 0) > 0;
}

async function executeAndPersistSend(
  env: WorkerEnv,
  config: ServerEmailConfig,
  params: {
    logId: string;
    dedupeKey: string;
    item: PreparedDispatch;
    nextAttemptNumber: number;
    maxRetries: number;
  }
): Promise<NotificationDispatchItemResult> {
  const provider = createEmailProvider(config);
  const { item, logId, dedupeKey, nextAttemptNumber, maxRetries } = params;
  const recipientEmail = item.recipientEmail;

  try {
    if (!config.enabled || !recipientEmail || !isValidEmail(recipientEmail) || !config.fromAddress) {
      const code = !config.enabled
        ? 'PROVIDER_NOT_CONFIGURED'
        : 'RECIPIENT_OR_SENDER_UNCONFIGURED';
      const summary = !config.enabled
        ? 'Email provider is not configured.'
        : 'Configured sender or recipient address is missing.';

      await env.DB.prepare(
        `UPDATE email_notifications
         SET status = 'disabled',
             provider_name = ?,
             last_error_code = ?,
             last_error_summary = ?,
             next_retry_at = NULL,
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?`
      )
        .bind(provider.name, code, summary, logId)
        .run();

      return {
        templateKey: item.template.templateKey,
        audience: item.template.audience,
        status: 'disabled',
        dedupeKey,
        reason: summary,
      };
    }

    const sendResult = await provider.send({
      to: recipientEmail,
      fromAddress: config.fromAddress,
      fromName: config.fromName,
      replyTo: config.replyToAddress,
      subject: item.template.subject,
      htmlBody: item.template.htmlBody,
      textBody: item.template.textBody,
      dedupeKey,
      templateKey: item.template.templateKey,
      referenceId: item.primaryReferenceId,
      attachments: [],
    });

    if (sendResult.ok && sendResult.status === 'sent') {
      await env.DB.prepare(
        `UPDATE email_notifications
         SET status = 'sent',
             provider_name = ?,
             attempt_count = ?,
             provider_message_id = ?,
             last_error_code = NULL,
             last_error_summary = NULL,
             next_retry_at = NULL,
             sent_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?`
      )
        .bind(provider.name, nextAttemptNumber, sendResult.providerMessageId ?? null, logId)
        .run();

      return {
        templateKey: item.template.templateKey,
        audience: item.template.audience,
        status: 'sent',
        dedupeKey,
      };
    }

    if (sendResult.status === 'disabled') {
      await env.DB.prepare(
        `UPDATE email_notifications
         SET status = 'disabled',
             provider_name = ?,
             last_error_code = ?,
             last_error_summary = ?,
             next_retry_at = NULL,
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?`
      )
        .bind(
          provider.name,
          sendResult.errorCode ?? 'PROVIDER_NOT_CONFIGURED',
          sendResult.errorSummary ?? null,
          logId
        )
        .run();

      return {
        templateKey: item.template.templateKey,
        audience: item.template.audience,
        status: 'disabled',
        dedupeKey,
        reason: sendResult.errorSummary ?? undefined,
      };
    }

    const nextRetry =
      nextAttemptNumber < maxRetries ? computeNextRetryIso(nextAttemptNumber) : null;
    await env.DB.prepare(
      `UPDATE email_notifications
       SET status = 'failed',
           provider_name = ?,
           attempt_count = ?,
           last_error_code = ?,
           last_error_summary = ?,
           next_retry_at = ?,
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`
    )
      .bind(
        provider.name,
        nextAttemptNumber,
        sendResult.errorCode ?? 'SEND_FAILED',
        sendResult.errorSummary ?? 'Provider send failed.',
        nextRetry,
        logId
      )
      .run();

    return {
      templateKey: item.template.templateKey,
      audience: item.template.audience,
      status: 'failed',
      dedupeKey,
      reason: sendResult.errorSummary ?? 'Provider send failed.',
    };
  } catch {
    return {
      templateKey: item.template.templateKey,
      audience: item.template.audience,
      status: 'failed',
      dedupeKey,
      reason: 'Notification delivery encountered an unexpected error.',
    };
  }
}

/**
 * Reconstructs a workflow payload from authoritative D1 tables so retries
 * never require duplicating candidate or enquiry PII in `email_notifications`.
 */
async function reconstructPayloadFromD1(
  env: WorkerEnv,
  eventType: EmailEventType,
  referenceId: string,
  secondaryReferenceId?: string | null
): Promise<NotificationWorkflowPayload | null> {
  if (eventType === 'employer_enquiry') {
    const row = await env.DB.prepare(
      `SELECT id, reference_id, contact_person_name, company_name, business_email,
              contact_number, company_website, industry, hiring_category,
              additional_information, created_at
       FROM employer_enquiries WHERE reference_id = ?`
    )
      .bind(referenceId)
      .first<Record<string, unknown>>();
    if (!row) return null;

    const reqRows = await env.DB.prepare(
      `SELECT job_title, vacancies, experience_required, employment_type,
              job_location, hiring_timeline
       FROM employer_requirements
       WHERE enquiry_id = ?
       ORDER BY created_at ASC`
    )
      .bind(String(row.id))
      .all<Record<string, unknown>>();

    return {
      eventType: 'employer_enquiry',
      referenceId: String(row.reference_id),
      contactPersonName: String(row.contact_person_name),
      companyName: String(row.company_name),
      businessEmail: String(row.business_email),
      contactNumber: String(row.contact_number),
      companyWebsite: row.company_website ? String(row.company_website) : null,
      industry: String(row.industry),
      hiringCategory: String(row.hiring_category),
      additionalInformation: row.additional_information
        ? String(row.additional_information)
        : null,
      requirements: reqRows.results.map((r) => ({
        jobTitle: String(r.job_title),
        vacancies: Number(r.vacancies),
        experienceRequired: String(r.experience_required),
        employmentType: String(r.employment_type),
        jobLocation: String(r.job_location),
        hiringTimeline: String(r.hiring_timeline),
      })),
      submittedAtIso: String(row.created_at),
    };
  }

  if (eventType === 'candidate_registration') {
    const row = await env.DB.prepare(
      `SELECT reference_id, full_name, email, mobile_number, current_location,
              preferred_job_location, current_industry, preferred_industry,
              functional_area, current_designation, total_experience,
              notice_period, created_at
       FROM candidate_submissions WHERE reference_id = ?`
    )
      .bind(referenceId)
      .first<Record<string, unknown>>();
    if (!row) return null;

    return {
      eventType: 'candidate_registration',
      referenceId: String(row.reference_id),
      fullName: String(row.full_name),
      email: String(row.email),
      mobileNumber: String(row.mobile_number),
      currentLocation: String(row.current_location),
      preferredJobLocation: String(row.preferred_job_location),
      currentIndustry: String(row.current_industry),
      preferredIndustry: String(row.preferred_industry),
      functionalArea: String(row.functional_area),
      currentDesignation: String(row.current_designation),
      totalExperience: String(row.total_experience),
      noticePeriod: String(row.notice_period),
      resumeReceived: true,
      submittedAtIso: String(row.created_at),
    };
  }

  if (eventType === 'job_application') {
    const row = await env.DB.prepare(
      `SELECT c.reference_id, c.job_vacancy_id, c.full_name, c.email,
              c.current_location, c.total_experience, c.notice_period, c.created_at,
              v.title AS vacancy_title
       FROM candidate_submissions c
       LEFT JOIN job_vacancies v ON v.id = c.job_vacancy_id
       WHERE c.reference_id = ?`
    )
      .bind(referenceId)
      .first<Record<string, unknown>>();
    if (!row) return null;

    return {
      eventType: 'job_application',
      applicationReferenceId: String(row.reference_id),
      jobReferenceId: String(row.job_vacancy_id ?? secondaryReferenceId ?? 'VACANCY'),
      jobTitle: row.vacancy_title ? String(row.vacancy_title) : 'Published Vacancy',
      fullName: String(row.full_name),
      email: String(row.email),
      currentLocation: String(row.current_location),
      totalExperience: String(row.total_experience),
      noticePeriod: String(row.notice_period),
      resumeReceived: true,
      submittedAtIso: String(row.created_at),
    };
  }

  if (eventType === 'ta360_enquiry') {
    const row = await env.DB.prepare(
      `SELECT reference_id, full_name, business_email, phone_number,
              company_name, company_size, recruiter_count, message, created_at
       FROM contact_messages WHERE reference_id = ?`
    )
      .bind(referenceId)
      .first<Record<string, unknown>>();
    if (!row) return null;

    return {
      eventType: 'ta360_enquiry',
      referenceId: String(row.reference_id),
      contactPersonName: String(row.full_name),
      companyName: row.company_name ? String(row.company_name) : 'Not provided',
      businessEmail: String(row.business_email),
      phoneNumber: String(row.phone_number),
      companySize: row.company_size ? String(row.company_size) : null,
      recruiterCount:
        row.recruiter_count !== null && row.recruiter_count !== undefined
          ? Number(row.recruiter_count)
          : null,
      message: row.message ? String(row.message) : null,
      submittedAtIso: String(row.created_at),
    };
  }

  if (eventType === 'general_enquiry') {
    const row = await env.DB.prepare(
      `SELECT reference_id, full_name, business_email, phone_number,
              company_name, enquiry_type, subject, message, created_at
       FROM contact_messages WHERE reference_id = ?`
    )
      .bind(referenceId)
      .first<Record<string, unknown>>();
    if (!row) return null;

    return {
      eventType: 'general_enquiry',
      referenceId: String(row.reference_id),
      fullName: String(row.full_name),
      businessEmail: String(row.business_email),
      phoneNumber: String(row.phone_number),
      companyName: row.company_name ? String(row.company_name) : null,
      enquiryCategory: String(row.enquiry_type),
      subject: String(row.subject),
      message: String(row.message),
      submittedAtIso: String(row.created_at),
    };
  }

  return null;
}

/**
 * Coordinates template rendering, deduplication, privacy-minimized status
 * logging, and background/direct provider dispatch for a workflow event.
 *
 * Guarantees:
 * - Never sends actual emails unless server-side provider credentials are configured.
 * - Never reports a fake "sent" status when disabled or failed.
 * - Never attaches candidate resumes by default.
 * - Never throws back into the calling form-submission handler on log/email errors.
 */
export async function dispatchWorkflowNotifications(
  env: WorkerEnv,
  payload: NotificationWorkflowPayload,
  options?: { backgroundCtx?: WorkerExecutionContext }
): Promise<NotificationDispatchSummary> {
  const config = loadServerEmailConfig(env);
  const provider = createEmailProvider(config);
  const dispatches = prepareDispatchesForEvent(payload, config);
  const primaryRef =
    payload.eventType === 'job_application'
      ? payload.applicationReferenceId
      : payload.referenceId;

  const results: NotificationDispatchItemResult[] = [];
  const backgroundTasks: Promise<unknown>[] = [];

  for (const item of dispatches) {
    const dedupeKey = buildDedupeKey(
      item.template.eventType,
      item.template.audience,
      item.primaryReferenceId
    );
    const hasValidRecipient = Boolean(
      item.recipientEmail && isValidEmail(item.recipientEmail)
    );
    const recipientForHash = hasValidRecipient
      ? item.recipientEmail!.trim().toLowerCase()
      : 'unconfigured-internal-recipient';
    const recipientHash = await sha256Hex(recipientForHash);
    const recipientMasked = hasValidRecipient
      ? maskEmailForLog(recipientForHash)
      : 'not-configured';

    try {
      const logId = crypto.randomUUID();
      const initialStatus: 'disabled' | 'pending' =
        config.enabled && hasValidRecipient && Boolean(config.fromAddress)
          ? 'pending'
          : 'disabled';

      const reserved = await reserveNotificationSlot(env, {
        id: logId,
        dedupeKey,
        eventType: item.template.eventType,
        audience: item.template.audience,
        templateKey: item.template.templateKey,
        referenceId: item.primaryReferenceId,
        secondaryReferenceId: item.secondaryReferenceId,
        recipientHash,
        recipientMasked,
        subjectRedacted: item.template.subjectRedacted,
        providerName: provider.name,
        initialStatus,
      });

      if (!reserved) {
        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'skipped_duplicate',
          dedupeKey,
          reason: 'Notification with this dedupe key already exists.',
        });
        continue;
      }

      if (initialStatus === 'disabled') {
        const res = await executeAndPersistSend(env, config, {
          logId,
          dedupeKey,
          item,
          nextAttemptNumber: 0,
          maxRetries: config.maxRetries,
        });
        results.push(res);
        continue;
      }

      if (options?.backgroundCtx) {
        backgroundTasks.push(
          executeAndPersistSend(env, config, {
            logId,
            dedupeKey,
            item,
            nextAttemptNumber: 1,
            maxRetries: config.maxRetries,
          })
        );
        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'pending',
          dedupeKey,
          reason: 'Queued for background email dispatch.',
        });
      } else {
        const res = await executeAndPersistSend(env, config, {
          logId,
          dedupeKey,
          item,
          nextAttemptNumber: 1,
          maxRetries: config.maxRetries,
        });
        results.push(res);
      }
    } catch {
      results.push({
        templateKey: item.template.templateKey,
        audience: item.template.audience,
        status: 'failed',
        dedupeKey,
        reason: 'Notification logging unavailable.',
      });
    }
  }

  if (options?.backgroundCtx && backgroundTasks.length > 0) {
    options.backgroundCtx.waitUntil(Promise.allSettled(backgroundTasks));
  }

  return {
    eventType: payload.eventType,
    referenceId: primaryRef,
    emailEnabled: config.enabled,
    providerName: provider.name,
    results,
  };
}

export async function retryNotificationById(
  env: WorkerEnv,
  notificationId: string
): Promise<RetryNotificationResult> {
  const row = await env.DB.prepare(
    `SELECT id, dedupe_key, event_type, audience, reference_id, secondary_reference_id,
            status, attempt_count
     FROM email_notifications WHERE id = ?`
  )
    .bind(notificationId)
    .first<Record<string, unknown>>();

  if (!row) {
    return {
      id: notificationId,
      ok: false,
      status: 'failed',
      reason: 'Notification log entry not found.',
    };
  }

  const currentStatus = String(row.status) as EmailNotificationStatus;
  if (currentStatus === 'sent' || currentStatus === 'skipped_duplicate') {
    return {
      id: notificationId,
      ok: true,
      status: currentStatus,
      reason: 'Notification has already completed.',
    };
  }

  const config = loadServerEmailConfig(env);
  if (!config.enabled) {
    return {
      id: notificationId,
      ok: false,
      status: 'disabled',
      reason: 'Transactional email delivery is currently disabled (configure EMAIL_ENABLED and provider credentials first).',
    };
  }

  const eventType = String(row.event_type) as EmailEventType;
  const audience = String(row.audience) as EmailAudience;
  const referenceId = String(row.reference_id);
  const secondaryReferenceId = row.secondary_reference_id
    ? String(row.secondary_reference_id)
    : null;

  const payload = await reconstructPayloadFromD1(
    env,
    eventType,
    referenceId,
    secondaryReferenceId
  );
  if (!payload) {
    return {
      id: notificationId,
      ok: false,
      status: 'failed',
      reason: 'Original enquiry record was not found for template rendering.',
    };
  }

  const dispatches = prepareDispatchesForEvent(payload, config);
  const target = dispatches.find((d) => d.template.audience === audience);
  if (!target) {
    return {
      id: notificationId,
      ok: false,
      status: 'failed',
      reason: 'Matching notification template audience was not found.',
    };
  }

  const nextAttempt = Number(row.attempt_count ?? 0) + 1;
  const result = await executeAndPersistSend(env, config, {
    logId: notificationId,
    dedupeKey: String(row.dedupe_key),
    item: target,
    nextAttemptNumber: nextAttempt,
    maxRetries: Math.max(config.maxRetries, nextAttempt),
  });

  return {
    id: notificationId,
    ok: result.status === 'sent',
    status: result.status,
    reason: result.reason,
  };
}

export async function retryDueFailedNotifications(
  env: WorkerEnv,
  limit = 25
): Promise<{ processed: number; sent: number; failed: number }> {
  const config = loadServerEmailConfig(env);
  if (!config.enabled) {
    return { processed: 0, sent: 0, failed: 0 };
  }

  const dueRows = await env.DB.prepare(
    `SELECT id
     FROM email_notifications
     WHERE status = 'failed'
       AND attempt_count < ?
       AND (next_retry_at IS NULL OR next_retry_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     ORDER BY COALESCE(next_retry_at, created_at) ASC
     LIMIT ?`
  )
    .bind(config.maxRetries, limit)
    .all<{ id: string }>();

  let sent = 0;
  let failed = 0;
  for (const r of dueRows.results) {
    const res = await retryNotificationById(env, String(r.id));
    if (res.status === 'sent') sent += 1;
    else failed += 1;
  }

  return { processed: dueRows.results.length, sent, failed };
}
