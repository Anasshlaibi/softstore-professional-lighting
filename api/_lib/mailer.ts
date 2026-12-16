import nodemailer from 'nodemailer';

export interface MailAttachment {
  filename: string;
  content: string | Buffer;
  contentType?: string;
}

export interface SendMailOptions {
  to: string | string[];
  cc?: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  attachments?: MailAttachment[];
}

export interface SendMailResult {
  ok: boolean;
  provider: 'smtp' | 'resend' | 'none';
  messageId?: string;
  error?: string;
}

const DEFAULT_SMTP_HOST = 'mail.verdanove.ma';
const DEFAULT_SMTP_PORT = 465;
const DEFAULT_SMTP_USER = 'gearshop@verdanove.ma';
const DEFAULT_FROM = 'GearShop Maroc <gearshop@verdanove.ma>';

/**
 * Sends email via cPanel SMTP (mail.verdanove.ma:465 SSL/TLS for gearshop@verdanove.ma)
 * when SMTP_PASS is set, falling back to Resend when RESEND_API_KEY is set.
 */
export async function sendProEmail(options: SendMailOptions): Promise<SendMailResult> {
  const recipients = Array.isArray(options.to) ? options.to : [options.to];
  const validRecipients = recipients.map((r) => r.trim()).filter((r) => r.includes('@'));
  if (validRecipients.length === 0) {
    return { ok: false, provider: 'none', error: 'No valid recipient email' };
  }

  const smtpPass = process.env.SMTP_PASS || '';
  const smtpHost = process.env.SMTP_HOST || DEFAULT_SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || DEFAULT_SMTP_PORT);
  const smtpUser = process.env.SMTP_USER || DEFAULT_SMTP_USER;
  const fromAddress = options.from || process.env.SMTP_FROM || DEFAULT_FROM;

  // 1. Primary: Official cPanel Pro SMTP (mail.verdanove.ma:465 SSL/TLS)
  if (smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465, // true for 465 SSL/TLS
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
      });

      const ccList = options.cc
        ? (Array.isArray(options.cc) ? options.cc : [options.cc]).map((r) => r.trim()).filter((r) => r.includes('@'))
        : [];

      const info = await transporter.sendMail({
        from: fromAddress,
        to: validRecipients.join(', '),
        ...(ccList.length > 0 ? { cc: ccList.join(', ') } : {}),
        replyTo: options.replyTo || smtpUser,
        subject: options.subject.trim(),
        html: options.html,
        ...(options.attachments && options.attachments.length > 0
          ? {
              attachments: options.attachments.map((att) => ({
                filename: att.filename,
                content: att.content,
                contentType: att.contentType || 'text/html; charset=utf-8',
              })),
            }
          : {}),
      });

      return { ok: true, provider: 'smtp', messageId: info.messageId };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'SMTP send failed';
      console.error('cPanel SMTP error:', message);
      // Fall through to Resend if configured
      if (!process.env.RESEND_API_KEY) {
        return { ok: false, provider: 'smtp', error: message };
      }
    }
  }

  // 2. Fallback: Resend API
  const resendKey = process.env.RESEND_API_KEY || '';
  if (resendKey) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromAddress,
          to: validRecipients,
          ...(options.cc
            ? { cc: (Array.isArray(options.cc) ? options.cc : [options.cc]).filter((r) => r.includes('@')) }
            : {}),
          ...(options.replyTo ? { reply_to: options.replyTo } : {}),
          subject: options.subject.trim(),
          html: options.html,
          ...(options.attachments && options.attachments.length > 0
            ? {
                attachments: options.attachments.map((att) => ({
                  filename: att.filename,
                  content: Buffer.isBuffer(att.content)
                    ? att.content.toString('base64')
                    : Buffer.from(att.content, 'utf8').toString('base64'),
                })),
              }
            : {}),
        }),
      });
      const data = (await resendRes.json()) as { id?: string; message?: string };
      if (!resendRes.ok) {
        return { ok: false, provider: 'resend', error: data.message || 'Resend API error' };
      }
      return { ok: true, provider: 'resend', messageId: data.id };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Resend request failed';
      return { ok: false, provider: 'resend', error: message };
    }
  }

  return {
    ok: false,
    provider: 'none',
    error: 'Configure SMTP_PASS (for gearshop@verdanove.ma) or RESEND_API_KEY in Vercel Environment Variables',
  };
}
