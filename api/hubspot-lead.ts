import type { VercelRequest, VercelResponse } from '@vercel/node';

const DEFAULT_PORTAL_ID = '149930929';
const DEFAULT_FORM_GUID = '2fe18055-68cd-4717-ac0c-8ac7398cca78';

const ipRateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

export function normalizeMoroccoPhone(raw?: string): string {
  if (!raw) return '';
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00212')) return `+212${cleaned.slice(5)}`;
  if (cleaned.startsWith('212') && cleaned.length >= 11) return `+${cleaned}`;
  if (cleaned.startsWith('0') && cleaned.length === 10) return `+212${cleaned.slice(1)}`;
  return cleaned;
}

export function splitFullName(fullName?: string): { firstname: string; lastname: string } {
  const clean = (fullName || '').trim().replace(/\s+/g, ' ');
  if (!clean) return { firstname: '', lastname: '' };
  const parts = clean.split(' ');
  if (parts.length === 1) return { firstname: parts[0], lastname: '' };
  return {
    firstname: parts[0],
    lastname: parts.slice(1).join(' '),
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const body = (req.body || {}) as {
    email?: string;
    name?: string;
    phone?: string;
    company?: string;
    source?: string;
    productName?: string;
    dealValue?: number;
    hutk?: string;
    pageUri?: string;
    pageName?: string;
  };

  const email = (body.email || '').trim().toLowerCase();
  if (!email || !email.includes('@') || email.length > 200) {
    return res.status(400).json({ error: 'Valid email required' });
  }

  const { firstname, lastname } = splitFullName(body.name);
  const phone = normalizeMoroccoPhone(body.phone);
  const portalId = process.env.HUBSPOT_PORTAL_ID || DEFAULT_PORTAL_ID;
  const formGuid = process.env.HUBSPOT_FORM_GUID || DEFAULT_FORM_GUID;
  const accessToken = process.env.HUBSPOT_ACCESS_TOKEN || '';

  const fields: Array<{ name: string; value: string }> = [{ name: 'email', value: email }];
  if (firstname) fields.push({ name: 'firstname', value: firstname });
  if (lastname) fields.push({ name: 'lastname', value: lastname });
  if (phone) fields.push({ name: 'phone', value: phone });

  const context: Record<string, string> = {
    pageUri: body.pageUri || 'https://www.gearshop.ma/',
    pageName: body.pageName || `GearShop Maroc — ${body.source || 'Lead'}`,
  };
  if (body.hutk) {
    context.hutk = body.hutk;
  }
  if (clientIp && clientIp !== 'unknown') {
    context.ipAddress = clientIp;
  }

  let formSubmitted = false;
  let crmSynced = false;

  // 1. Submit to HubSpot EU1 Forms API v3
  try {
    const formUrl = `https://api-eu1.hsforms.com/submissions/v3/integration/submit/${encodeURIComponent(
      portalId
    )}/${encodeURIComponent(formGuid)}`;
    const formRes = await fetch(formUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields, context }),
    });
    formSubmitted = formRes.ok;
  } catch {
    formSubmitted = false;
  }

  // 2. Optional: If HUBSPOT_ACCESS_TOKEN (Private App pat-eu1-...) is set, upsert Contact + Deal in CRM v3
  if (accessToken) {
    try {
      const contactProps: Record<string, string> = { email };
      if (firstname) contactProps.firstname = firstname;
      if (lastname) contactProps.lastname = lastname;
      if (phone) contactProps.phone = phone;
      if (body.company) contactProps.company = body.company.slice(0, 150);

      const upsertRes = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ properties: contactProps }),
      });

      crmSynced = upsertRes.ok || upsertRes.status === 409;

      if (body.dealValue && body.dealValue > 0) {
        await fetch('https://api.hubapi.com/crm/v3/objects/deals', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            properties: {
              dealname: `[GearShop] ${body.productName || body.source || 'Commande'} — ${firstname || email}`.slice(0, 200),
              amount: String(Math.round(body.dealValue)),
              dealstage: 'appointmentscheduled',
              pipeline: 'default',
            },
          }),
        });
      }
    } catch {
      crmSynced = false;
    }
  }

  return res.status(200).json({ ok: true, formSubmitted, crmSynced });
}
