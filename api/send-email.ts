import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyAdminRequest } from './_lib/auth.js';
import { sendProEmail } from './_lib/mailer.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await verifyAdminRequest(req);
  if (auth.ok === false) {
    return res.status(auth.status).json({ error: auth.error });
  }

  const { from, to, subject, html } = req.body || {};

  if (!to || !subject || !html) {
    return res.status(400).json({ error: 'Missing required fields: to, subject, html' });
  }

  const recipients = Array.isArray(to) ? to : [to];
  if (
    recipients.length === 0 ||
    recipients.length > 50 ||
    !recipients.every((r) => typeof r === 'string' && EMAIL_RE.test(r.trim()))
  ) {
    return res.status(400).json({ error: 'Invalid recipient email address(es)' });
  }

  if (typeof subject !== 'string' || subject.trim().length === 0 || subject.length > 200) {
    return res.status(400).json({ error: 'Invalid subject length' });
  }

  if (typeof html !== 'string' || html.length > 100_000) {
    return res.status(400).json({ error: 'HTML content exceeds 100 KB limit' });
  }

  const result = await sendProEmail({
    from: from || 'GearShop Maroc <gearshop@verdanove.ma>',
    to: recipients,
    subject: subject.trim(),
    html,
  });

  if (!result.ok) {
    return res.status(500).json({ error: result.error || 'Failed to send email', provider: result.provider });
  }

  return res.status(200).json({ ok: true, id: result.messageId, provider: result.provider });
}
