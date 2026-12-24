import type { EmailBrandingConfig } from './types';

/**
 * Escapes untrusted text before interpolation into HTML email templates.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips CR/LF control characters to prevent email header/subject injection.
 */
export function safeHeaderText(value: string, maxLen = 180): string {
  return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Validates that dynamic links only use http(s) schemes before rendering href.
 */
export function safeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatEmailTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toUTCString();
}

export interface DetailRow {
  label: string;
  value: string;
}

export function renderDetailTableHtml(rows: DetailRow[]): string {
  const items = rows
    .filter((row) => row.value.trim().length > 0)
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;width:38%;font-size:13px;font-weight:600;color:#334155;vertical-align:top;background-color:#f8fafc;">
          ${escapeHtml(row.label)}
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#0b162c;vertical-align:top;line-height:1.5;white-space:pre-line;">
          ${escapeHtml(row.value)}
        </td>
      </tr>`
    )
    .join('');

  return `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e2e8f0;border-radius:6px;border-collapse:separate;overflow:hidden;margin:18px 0;">
    ${items}
  </table>`;
}

export function renderDetailTableText(rows: DetailRow[]): string {
  return rows
    .filter((row) => row.value.trim().length > 0)
    .map((row) => `- ${row.label}: ${row.value}`)
    .join('\n');
}

export interface BrandedLayoutOptions {
  branding: EmailBrandingConfig;
  preheader: string;
  audienceBadge: 'Acknowledgement' | 'Internal Notification';
  heading: string;
  referenceLabel: string;
  referenceId: string;
  secondaryReference?: { label: string; value: string };
  introParagraphs: string[];
  bodyHtml?: string;
  noticeBox?: { title: string; message: string; tone?: 'info' | 'privacy' };
  closingParagraph?: string;
}

export function renderBrandedEmailHtml(opts: BrandedLayoutOptions): string {
  const { branding } = opts;
  const websiteHref = safeHttpUrl(branding.websiteUrl);
  const badgeBg = opts.audienceBadge === 'Internal Notification' ? '#0a1932' : '#eef4ff';
  const badgeColor = opts.audienceBadge === 'Internal Notification' ? '#ffffff' : '#1857e0';
  const noticeBg = opts.noticeBox?.tone === 'privacy' ? '#fef9ec' : '#f1f5f9';
  const noticeBorder = opts.noticeBox?.tone === 'privacy' ? '#d97706' : '#1857e0';
  const noticeHeadingColor = opts.noticeBox?.tone === 'privacy' ? '#92400e' : '#0a1932';

  const introHtml = opts.introParagraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;font-size:14px;line-height:1.65;color:#1e293b;">${escapeHtml(p)}</p>`
    )
    .join('');

  const secondaryRefHtml = opts.secondaryReference
    ? `<div style="margin-top:8px;padding-top:8px;border-top:1px solid #cbd5e1;font-size:12px;color:#475569;">
         <span style="font-weight:600;text-transform:uppercase;letter-spacing:0.04em;">${escapeHtml(opts.secondaryReference.label)}:</span>
         <span style="font-family:Menlo,Consolas,monospace;color:#0a1932;font-weight:700;margin-left:6px;">${escapeHtml(opts.secondaryReference.value)}</span>
       </div>`
    : '';

  const noticeHtml = opts.noticeBox
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;background-color:${noticeBg};border-left:3px solid ${noticeBorder};border-radius:4px;">
         <tr>
           <td style="padding:12px 14px;">
             <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:${noticeHeadingColor};text-transform:uppercase;letter-spacing:0.04em;">
               ${escapeHtml(opts.noticeBox.title)}
             </p>
             <p style="margin:0;font-size:13px;line-height:1.5;color:#334155;">
               ${escapeHtml(opts.noticeBox.message)}
             </p>
           </td>
         </tr>
       </table>`
    : '';

  const closingHtml = opts.closingParagraph
    ? `<p style="margin:18px 0 0 0;font-size:14px;line-height:1.65;color:#1e293b;">${escapeHtml(opts.closingParagraph)}</p>`
    : '';

  const websiteFooterHtml = websiteHref
    ? `<a href="${escapeHtml(websiteHref)}" style="color:#1857e0;text-decoration:none;font-weight:600;">${escapeHtml(websiteHref)}</a>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(opts.heading)} — ${escapeHtml(branding.companyName)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0b162c;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${escapeHtml(opts.preheader)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f6fa;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color:#0a1932;padding:26px 28px;border-bottom:3px solid #1857e0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:20px;font-weight:700;letter-spacing:-0.01em;color:#ffffff;">
                      ${escapeHtml(branding.companyName)}
                    </p>
                    <p style="margin:4px 0 0 0;font-size:12px;letter-spacing:0.03em;color:#93c5fd;">
                      ${escapeHtml(branding.tagline)}
                    </p>
                  </td>
                  <td align="right" style="vertical-align:top;">
                    <span style="display:inline-block;padding:4px 10px;border-radius:4px;background-color:${badgeBg};color:${badgeColor};font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">
                      ${escapeHtml(opts.audienceBadge)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 16px 0;font-size:20px;line-height:1.3;color:#0a1932;">
                ${escapeHtml(opts.heading)}
              </h1>

              <!-- Reference Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;">
                <tr>
                  <td style="padding:12px 16px;">
                    <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.05em;">
                      ${escapeHtml(opts.referenceLabel)}
                    </div>
                    <div style="margin-top:4px;font-size:16px;font-weight:700;font-family:Menlo,Consolas,monospace;color:#1857e0;">
                      ${escapeHtml(opts.referenceId)}
                    </div>
                    ${secondaryRefHtml}
                  </td>
                </tr>
              </table>

              ${introHtml}
              ${opts.bodyHtml ?? ''}
              ${noticeHtml}
              ${closingHtml}

              <p style="margin:24px 0 0 0;font-size:14px;line-height:1.6;color:#334155;">
                Warm regards,<br />
                <strong style="color:#0a1932;">${escapeHtml(branding.companyName)}</strong><br />
                <span style="font-size:12px;color:#64748b;">${escapeHtml(branding.tagline)}</span>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;">
              <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;color:#0a1932;">
                ${escapeHtml(branding.companyName)}
              </p>
              <p style="margin:0 0 4px 0;font-size:12px;line-height:1.5;color:#64748b;">
                Email: ${escapeHtml(branding.contactEmailPlaceholder)} &nbsp;|&nbsp; Phone: ${escapeHtml(branding.contactPhonePlaceholder)}
              </p>
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.5;color:#64748b;">
                Address: ${escapeHtml(branding.contactAddressPlaceholder)}
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#94a3b8;">
                ${websiteFooterHtml ? `${websiteFooterHtml} &nbsp;&middot;&nbsp; ` : ''}This is an automated message prepared for the ${escapeHtml(branding.companyName)} corporate website. Please retain your reference number for future correspondence.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderBrandedEmailText(opts: {
  branding: EmailBrandingConfig;
  heading: string;
  referenceLabel: string;
  referenceId: string;
  secondaryReference?: { label: string; value: string };
  introParagraphs: string[];
  detailsText?: string;
  noticeText?: string;
  closingParagraph?: string;
}): string {
  const lines: string[] = [
    `${opts.branding.companyName}`,
    `${opts.branding.tagline}`,
    '------------------------------------------------------------',
    opts.heading,
    '',
    `${opts.referenceLabel}: ${opts.referenceId}`,
  ];

  if (opts.secondaryReference) {
    lines.push(`${opts.secondaryReference.label}: ${opts.secondaryReference.value}`);
  }

  lines.push('');
  for (const p of opts.introParagraphs) {
    lines.push(p, '');
  }

  if (opts.detailsText) {
    lines.push(opts.detailsText, '');
  }

  if (opts.noticeText) {
    lines.push(`NOTE: ${opts.noticeText}`, '');
  }

  if (opts.closingParagraph) {
    lines.push(opts.closingParagraph, '');
  }

  lines.push(
    'Warm regards,',
    opts.branding.companyName,
    opts.branding.tagline,
    '------------------------------------------------------------',
    `Email: ${opts.branding.contactEmailPlaceholder}`,
    `Phone: ${opts.branding.contactPhonePlaceholder}`,
    `Address: ${opts.branding.contactAddressPlaceholder}`,
    `Website: ${opts.branding.websiteUrl}`
  );

  return lines.join('\n');
}
