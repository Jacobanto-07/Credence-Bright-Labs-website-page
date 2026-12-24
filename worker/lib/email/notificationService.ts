import type { WorkerEnv, WorkerExecutionContext } from '../../types';
import {
  getCandidateSubmissionByReferenceId,
  getContactMessageByReferenceId,
  getEmployerEnquiryByReferenceId,
  getNotificationLogById,
  listDueFailedNotifications,
  reserveNotificationLogSlot,
  updateNotificationLog,
} from '../google';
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

      await updateNotificationLog(env, logId, {
        status: 'disabled',
        providerName: provider.name,
        lastErrorCode: code,
        lastErrorSummary: summary,
        nextRetryAt: null,
      });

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
      await updateNotificationLog(env, logId, {
        status: 'sent',
        providerName: provider.name,
        attemptCount: nextAttemptNumber,
        providerMessageId: sendResult.providerMessageId ?? null,
        lastErrorCode: null,
        lastErrorSummary: null,
        nextRetryAt: null,
        sentAt: new Date().toISOString(),
      });

      return {
        templateKey: item.template.templateKey,
        audience: item.template.audience,
        status: 'sent',
        dedupeKey,
      };
    }

    if (sendResult.status === 'disabled') {
      await updateNotificationLog(env, logId, {
        status: 'disabled',
        providerName: provider.name,
        lastErrorCode: sendResult.errorCode ?? 'PROVIDER_NOT_CONFIGURED',
        lastErrorSummary: sendResult.errorSummary ?? null,
        nextRetryAt: null,
      });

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
    await updateNotificationLog(env, logId, {
      status: 'failed',
      providerName: provider.name,
      attemptCount: nextAttemptNumber,
      lastErrorCode: sendResult.errorCode ?? 'SEND_FAILED',
      lastErrorSummary: sendResult.errorSummary ?? 'Provider send failed.',
      nextRetryAt: nextRetry,
    });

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
 * Reconstructs a workflow payload from authoritative Google Sheets records so retries
 * never require duplicating candidate or enquiry PII in `CBL_Email_Notification_Logs`.
 */
async function reconstructPayloadFromSheets(
  env: WorkerEnv,
  eventType: EmailEventType,
  referenceId: string,
  secondaryReferenceId?: string | null
): Promise<NotificationWorkflowPayload | null> {
  if (eventType === 'employer_enquiry') {
    const enquiry = await getEmployerEnquiryByReferenceId(env, referenceId);
    if (!enquiry) return null;

    return {
      eventType: 'employer_enquiry',
      referenceId: enquiry.referenceId,
      contactPersonName: enquiry.contactPersonName,
      companyName: enquiry.companyName,
      businessEmail: enquiry.businessEmail,
      contactNumber: enquiry.contactNumber,
      companyWebsite: enquiry.companyWebsite,
      industry: enquiry.industry,
      hiringCategory: enquiry.hiringCategory,
      additionalInformation: enquiry.additionalInformation,
      requirements: enquiry.requirements,
      submittedAtIso: enquiry.createdAt,
    };
  }

  if (eventType === 'candidate_registration') {
    const res = await getCandidateSubmissionByReferenceId(env, referenceId);
    if (!res) return null;
    const row = res.record;

    return {
      eventType: 'candidate_registration',
      referenceId: row.reference_id,
      fullName: row.full_name,
      email: row.email,
      mobileNumber: row.mobile_number,
      currentLocation: row.current_location,
      preferredJobLocation: row.preferred_job_location,
      currentIndustry: row.current_industry,
      preferredIndustry: row.preferred_industry,
      functionalArea: row.functional_area,
      currentDesignation: row.current_designation,
      totalExperience: row.total_experience,
      noticePeriod: row.notice_period,
      resumeReceived: true,
      submittedAtIso: row.created_at,
    };
  }

  if (eventType === 'job_application') {
    const res = await getCandidateSubmissionByReferenceId(env, referenceId);
    if (!res) return null;
    const row = res.record;

    return {
      eventType: 'job_application',
      applicationReferenceId: row.reference_id,
      jobReferenceId: row.job_vacancy_id || secondaryReferenceId || 'VACANCY',
      jobTitle: res.vacancyTitle || 'Published Vacancy',
      fullName: row.full_name,
      email: row.email,
      currentLocation: row.current_location,
      totalExperience: row.total_experience,
      noticePeriod: row.notice_period,
      resumeReceived: true,
      submittedAtIso: row.created_at,
    };
  }

  if (eventType === 'ta360_enquiry') {
    const msg = await getContactMessageByReferenceId(env, referenceId);
    if (!msg) return null;

    return {
      eventType: 'ta360_enquiry',
      referenceId: msg.referenceId,
      contactPersonName: msg.fullName,
      companyName: msg.companyName ?? 'Not provided',
      businessEmail: msg.businessEmail,
      phoneNumber: msg.phoneNumber,
      companySize: msg.companySize,
      recruiterCount: msg.recruiterCount,
      message: msg.message || null,
      submittedAtIso: msg.createdAt,
    };
  }

  if (eventType === 'general_enquiry') {
    const msg = await getContactMessageByReferenceId(env, referenceId);
    if (!msg) return null;

    return {
      eventType: 'general_enquiry',
      referenceId: msg.referenceId,
      fullName: msg.fullName,
      businessEmail: msg.businessEmail,
      phoneNumber: msg.phoneNumber,
      companyName: msg.companyName,
      enquiryCategory: msg.enquiryType,
      subject: msg.subject,
      message: msg.message,
      submittedAtIso: msg.createdAt,
    };
  }

  return null;
}

/**
 * Coordinates template rendering, deduplication, privacy-minimized status
 * logging in `CBL_Email_Notification_Logs`, and background/direct provider dispatch.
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

      const reserved = await reserveNotificationLogSlot(env, {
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
  const row = await getNotificationLogById(env, notificationId);
  if (!row) {
    return {
      id: notificationId,
      ok: false,
      status: 'failed',
      reason: 'Notification log entry not found.',
    };
  }

  const currentStatus = row.status as EmailNotificationStatus;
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

  const eventType = row.event_type as EmailEventType;
  const audience = row.audience as EmailAudience;
  const referenceId = row.reference_id;
  const secondaryReferenceId = row.secondary_reference_id || null;

  const payload = await reconstructPayloadFromSheets(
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

  const nextAttempt = Number(row.attempt_count || '0') + 1;
  const result = await executeAndPersistSend(env, config, {
    logId: notificationId,
    dedupeKey: row.dedupe_key,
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

  const dueRows = await listDueFailedNotifications(env, config.maxRetries, limit);
  let sent = 0;
  let failed = 0;
  for (const r of dueRows) {
    const res = await retryNotificationById(env, r.id);
    if (res.status === 'sent') sent += 1;
    else failed += 1;
  }

  return { processed: dueRows.length, sent, failed };
}
