import type { WorkerEnv } from '../../types';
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

/**
 * Coordinates template rendering, deduplication, privacy-minimized status
 * logging, and provider dispatch for a workflow event.
 *
 * Guarantees:
 * - Never sends actual emails unless server-side provider credentials are configured.
 * - Never reports a fake "sent" status when disabled or failed.
 * - Never attaches candidate resumes by default.
 * - Never throws back into the calling form-submission handler on log/email errors.
 */
export async function dispatchWorkflowNotifications(
  env: WorkerEnv,
  payload: NotificationWorkflowPayload
): Promise<NotificationDispatchSummary> {
  const config = loadServerEmailConfig(env);
  const provider = createEmailProvider(config);
  const dispatches = prepareDispatchesForEvent(payload, config);
  const primaryRef =
    payload.eventType === 'job_application'
      ? payload.applicationReferenceId
      : payload.referenceId;

  const results: NotificationDispatchItemResult[] = [];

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
        config.enabled && hasValidRecipient ? 'pending' : 'disabled';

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

      if (!config.enabled) {
        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'disabled',
          dedupeKey,
          reason: 'Email provider is not configured.',
        });
        continue;
      }

      if (!hasValidRecipient || !config.fromAddress) {
        await env.DB.prepare(
          `UPDATE email_notifications
           SET status = 'disabled',
               last_error_code = 'RECIPIENT_OR_SENDER_UNCONFIGURED',
               last_error_summary = 'Configured sender or recipient address is missing.',
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(logId)
          .run();

        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'disabled',
          dedupeKey,
          reason: 'Recipient or sender email address is not configured.',
        });
        continue;
      }

      const sendResult = await provider.send({
        to: item.recipientEmail!,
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
               attempt_count = 1,
               provider_message_id = ?,
               last_error_code = NULL,
               last_error_summary = NULL,
               next_retry_at = NULL,
               sent_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(sendResult.providerMessageId ?? null, logId)
          .run();

        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'sent',
          dedupeKey,
        });
      } else if (sendResult.status === 'disabled') {
        await env.DB.prepare(
          `UPDATE email_notifications
           SET status = 'disabled',
               last_error_code = ?,
               last_error_summary = ?,
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(sendResult.errorCode ?? 'PROVIDER_NOT_CONFIGURED', sendResult.errorSummary ?? null, logId)
          .run();

        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'disabled',
          dedupeKey,
          reason: sendResult.errorSummary ?? undefined,
        });
      } else {
        await env.DB.prepare(
          `UPDATE email_notifications
           SET status = 'failed',
               attempt_count = 1,
               last_error_code = ?,
               last_error_summary = ?,
               next_retry_at = ?,
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(
            sendResult.errorCode ?? 'SEND_FAILED',
            sendResult.errorSummary ?? 'Provider send failed.',
            computeNextRetryIso(1),
            logId
          )
          .run();

        results.push({
          templateKey: item.template.templateKey,
          audience: item.template.audience,
          status: 'failed',
          dedupeKey,
          reason: sendResult.errorSummary ?? 'Provider send failed.',
        });
      }
    } catch {
      // Never let notification logging errors crash a persisted enquiry submission.
      results.push({
        templateKey: item.template.templateKey,
        audience: item.template.audience,
        status: 'failed',
        dedupeKey,
        reason: 'Notification logging unavailable.',
      });
    }
  }

  return {
    eventType: payload.eventType,
    referenceId: primaryRef,
    emailEnabled: config.enabled,
    providerName: provider.name,
    results,
  };
}
