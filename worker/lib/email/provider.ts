import type { EmailSendResult, OutboundEmailMessage, ServerEmailConfig } from './types';

export interface EmailProviderAdapter {
  readonly name: ServerEmailConfig['provider'];
  send(message: OutboundEmailMessage): Promise<EmailSendResult>;
}

/**
 * Default no-op provider used while transactional email credentials are not
 * configured. Never fakes successful delivery.
 */
export class DisabledEmailProvider implements EmailProviderAdapter {
  readonly name = 'disabled' as const;

  async send(_message: OutboundEmailMessage): Promise<EmailSendResult> {
    return {
      ok: false,
      status: 'disabled',
      providerName: 'disabled',
      providerMessageId: null,
      errorCode: 'PROVIDER_NOT_CONFIGURED',
      errorSummary:
        'Email delivery is disabled until a transactional email provider and server-side API key are configured.',
    };
  }
}

function sanitizeProviderError(raw: string): string {
  return raw
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/api[-_]?key[=:]\s*[^\s&"']+/gi, 'api_key=[REDACTED]')
    .slice(0, 200);
}

/**
 * Server-side HTTP transactional email adapter skeleton compatible with
 * Cloudflare Workers `fetch`. Supports Resend, Postmark, Brevo, or a custom
 * HTTPS relay endpoint using secrets injected only in Worker env bindings.
 *
 * NOTE: Inactive unless EMAIL_ENABLED="true", EMAIL_PROVIDER, EMAIL_FROM_ADDRESS,
 * and EMAIL_PROVIDER_API_KEY are explicitly provisioned on Cloudflare Workers.
 */
export class HttpTransactionalEmailProvider implements EmailProviderAdapter {
  readonly name: ServerEmailConfig['provider'];

  constructor(private readonly config: ServerEmailConfig) {
    this.name = config.provider;
  }

  async send(message: OutboundEmailMessage): Promise<EmailSendResult> {
    if (!this.config.enabled || !this.config.providerApiKey || !this.config.fromAddress) {
      return new DisabledEmailProvider().send(message);
    }

    // Hard guarantee: never attach candidate resumes through this adapter.
    if (message.attachments.length > 0) {
      return {
        ok: false,
        status: 'failed',
        providerName: this.name,
        errorCode: 'ATTACHMENTS_BLOCKED',
        errorSummary: 'Attachments are disabled by default for data protection.',
      };
    }

    try {
      const requestInit = this.buildProviderRequest(message);
      if (!requestInit) {
        return {
          ok: false,
          status: 'disabled',
          providerName: 'disabled',
          errorCode: 'PROVIDER_ENDPOINT_MISSING',
          errorSummary: 'Provider API endpoint is not configured.',
        };
      }

      const response = await fetch(requestInit.endpoint, requestInit.init);
      if (!response.ok) {
        return {
          ok: false,
          status: 'failed',
          providerName: this.name,
          errorCode: `HTTP_${response.status}`,
          errorSummary: sanitizeProviderError(`Email provider returned HTTP ${response.status}.`),
        };
      }

      let messageId: string | null = null;
      try {
        const json = (await response.json()) as Record<string, unknown>;
        const idCandidate = json.id ?? json.MessageID ?? json.messageId;
        if (typeof idCandidate === 'string' && idCandidate.trim()) {
          messageId = idCandidate.trim().slice(0, 128);
        }
      } catch {
        // Some providers return empty 202/204 responses on accept.
      }

      return {
        ok: true,
        status: 'sent',
        providerName: this.name,
        providerMessageId: messageId,
      };
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Network error';
      return {
        ok: false,
        status: 'failed',
        providerName: this.name,
        errorCode: 'NETWORK_ERROR',
        errorSummary: sanitizeProviderError(detail),
      };
    }
  }

  private buildProviderRequest(
    message: OutboundEmailMessage
  ): { endpoint: string; init: RequestInit } | null {
    const apiKey = this.config.providerApiKey ?? '';
    const formattedFrom = `${message.fromName} <${message.fromAddress}>`;
    const commonHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'Idempotency-Key': message.dedupeKey,
    };

    if (this.name === 'resend') {
      return {
        endpoint: this.config.providerEndpoint ?? 'https://api.resend.com/emails',
        init: {
          method: 'POST',
          headers: { ...commonHeaders, Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            from: formattedFrom,
            to: [message.to],
            reply_to: message.replyTo ?? undefined,
            subject: message.subject,
            html: message.htmlBody,
            text: message.textBody,
          }),
        },
      };
    }

    if (this.name === 'postmark') {
      return {
        endpoint: this.config.providerEndpoint ?? 'https://api.postmarkapp.com/email',
        init: {
          method: 'POST',
          headers: {
            ...commonHeaders,
            Accept: 'application/json',
            'X-Postmark-Server-Token': apiKey,
          },
          body: JSON.stringify({
            From: formattedFrom,
            To: message.to,
            ReplyTo: message.replyTo ?? undefined,
            Subject: message.subject,
            HtmlBody: message.htmlBody,
            TextBody: message.textBody,
            MessageStream: 'outbound',
          }),
        },
      };
    }

    if (this.name === 'brevo') {
      return {
        endpoint: this.config.providerEndpoint ?? 'https://api.brevo.com/v3/smtp/email',
        init: {
          method: 'POST',
          headers: {
            ...commonHeaders,
            Accept: 'application/json',
            'api-key': apiKey,
          },
          body: JSON.stringify({
            sender: { name: message.fromName, email: message.fromAddress },
            to: [{ email: message.to }],
            replyTo: message.replyTo ? { email: message.replyTo } : undefined,
            subject: message.subject,
            htmlContent: message.htmlBody,
            textContent: message.textBody,
          }),
        },
      };
    }

    if (this.name === 'custom_http' && this.config.providerEndpoint) {
      return {
        endpoint: this.config.providerEndpoint,
        init: {
          method: 'POST',
          headers: { ...commonHeaders, Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            from: { name: message.fromName, email: message.fromAddress },
            to: message.to,
            replyTo: message.replyTo ?? undefined,
            subject: message.subject,
            html: message.htmlBody,
            text: message.textBody,
            referenceId: message.referenceId,
            templateKey: message.templateKey,
            dedupeKey: message.dedupeKey,
          }),
        },
      };
    }

    return null;
  }
}

export function createEmailProvider(config: ServerEmailConfig): EmailProviderAdapter {
  if (!config.enabled || config.provider === 'disabled') {
    return new DisabledEmailProvider();
  }
  return new HttpTransactionalEmailProvider(config);
}
