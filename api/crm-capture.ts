import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import { normalizeMoroccoPhone, splitFullName } from './hubspot-lead.js';
import { sendProEmail } from './_lib/mailer.js';

function getServerSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

async function sendAutoConfirmationEmail(params: {
  to: string;
  name: string;
  subject: string;
  bodyHtml: string;
}) {
  const result = await sendProEmail({
    from: 'GearShop Maroc <gearshop@verdanove.ma>',
    to: params.to,
    subject: params.subject,
    html: params.bodyHtml,
  });
  return result.ok;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body || {}) as {
    name?: string;
    phone?: string;
    email?: string;
    city?: string;
    company?: string;
    iceNumber?: string;
    channel?: 'whatsapp' | 'email' | 'phone' | 'promo_campaign' | 'support' | 'system';
    source?: string;
    subject?: string;
    message?: string;
    productId?: number;
    productName?: string;
    dealValue?: number;
    campaignTag?: string;
    sendAutoEmail?: boolean;
  };

  const normalizedPhone = normalizeMoroccoPhone(body.phone);
  const cleanEmail = (body.email || '').trim().toLowerCase();
  const cleanName = (body.name || 'Client GearShop').trim();

  if (!normalizedPhone && (!cleanEmail || !cleanEmail.includes('@'))) {
    return res.status(400).json({ error: 'Téléphone ou email requis' });
  }

  const supabase = getServerSupabase();
  let customerId: string | null = null;
  let dbSaved = false;
  let hubspotSynced = false;
  let emailSent = false;

  // 1. Upsert into unified crm_customers (zero data loss)
  if (supabase) {
    try {
      let existingId: string | null = null;

      if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
        if (normalizedPhone) {
          const { data } = await supabase
            .from('crm_customers')
            .select('id')
            .eq('phone', normalizedPhone)
            .maybeSingle();
          if (data?.id) existingId = data.id;
        }
        if (!existingId && cleanEmail) {
          const { data } = await supabase
            .from('crm_customers')
            .select('id')
            .ilike('email', cleanEmail)
            .maybeSingle();
          if (data?.id) existingId = data.id;
        }
      }

      if (existingId) {
        customerId = existingId;
        await supabase
          .from('crm_customers')
          .update({
            ...(cleanName !== 'Client GearShop' ? { full_name: cleanName } : {}),
            ...(body.city ? { city: body.city.trim() } : {}),
            ...(body.company ? { company: body.company.trim(), segment: 'B2B_Pro' } : {}),
            ...(body.iceNumber ? { ice_number: body.iceNumber.trim() } : {}),
            ...(cleanEmail ? { email: cleanEmail } : {}),
            last_contacted_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingId);
        dbSaved = true;
      } else {
        const { data: inserted } = await supabase
          .from('crm_customers')
          .insert([
            {
              full_name: cleanName,
              phone: normalizedPhone || null,
              email: cleanEmail || null,
              city: body.city?.trim() || null,
              company: body.company?.trim() || null,
              ice_number: body.iceNumber?.trim() || null,
              segment: body.company ? 'B2B_Pro' : 'B2C',
              source: body.source || body.channel || 'whatsapp',
              last_contacted_at: new Date().toISOString(),
            },
          ])
          .select('id')
          .maybeSingle();
        if (inserted?.id) customerId = inserted.id;
        dbSaved = true;
      }

      // 2. Log permanent communication record
      await supabase.from('crm_communications').insert([
        {
          customer_id: customerId,
          customer_phone: normalizedPhone || null,
          customer_email: cleanEmail || null,
          channel: body.channel || 'whatsapp',
          direction: 'inbound',
          subject: body.subject || (body.productName ? `Intérêt WhatsApp — ${body.productName}` : 'Contact Client'),
          body: body.message || '',
          product_id: body.productId || null,
          product_name: body.productName || null,
          deal_value_mad: Number(body.dealValue) || 0,
          campaign_tag: body.campaignTag || null,
          status: 'logged',
          metadata: {
            source: body.source || 'website',
            city: body.city || null,
          },
        },
      ]);
    } catch (err) {
      console.error('CRM Supabase capture error:', err);
    }
  }

  // 3. Sync to HubSpot EU1 CRM v3 (supports phone-only WhatsApp leads when HUBSPOT_ACCESS_TOKEN is set!)
  const hsToken = process.env.HUBSPOT_ACCESS_TOKEN || '';
  if (hsToken) {
    try {
      const { firstname, lastname } = splitFullName(cleanName);
      const props: Record<string, string> = {};
      if (cleanEmail) props.email = cleanEmail;
      if (firstname) props.firstname = firstname;
      if (lastname) props.lastname = lastname;
      if (normalizedPhone) props.phone = normalizedPhone;
      if (body.city) props.city = body.city.trim();
      if (body.company) props.company = body.company.trim();

      const hsRes = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${hsToken}`,
        },
        body: JSON.stringify({ properties: props }),
      });
      hubspotSynced = hsRes.ok || hsRes.status === 409;
    } catch {
      hubspotSynced = false;
    }
  }

  // 4. Optional automatic confirmation email to client via gearshop@verdanove.ma
  if (body.sendAutoEmail && cleanEmail && cleanEmail.includes('@')) {
    emailSent = await sendAutoConfirmationEmail({
      to: cleanEmail,
      name: cleanName,
      subject: body.productName
        ? `GearShop Maroc — Votre demande pour ${body.productName}`
        : 'GearShop Maroc — Confirmation de votre demande',
      bodyHtml: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0a0a0a;color:#ffffff;border-radius:16px;">
          <h2 style="color:#dc2626;margin:0 0 12px;">GearShop Maroc</h2>
          <p>Bonjour <strong>${cleanName}</strong>,</p>
          <p>Nous avons bien enregistré votre demande${body.productName ? ` concernant <strong>${body.productName}</strong>` : ''}.</p>
          <p>Un conseiller technique GearShop à Casablanca vous répond immédiatement sur WhatsApp (+212 724 664 656).</p>
          <p style="margin-top:20px;">
            <a href="https://www.gearshop.ma/suivi" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold;">
              Suivre ma commande / devis
            </a>
          </p>
          <p style="font-size:12px;color:#9ca3af;margin-top:24px;">GearShop Maroc — Livraison 24h-48h • Paiement à la livraison (COD) • Garantie 1 an &amp; Facture ICE</p>
        </div>
      `,
    });
  }

  // 5. Instant Admin Notification Email straight to gearshop@verdanove.ma so every client pings your phone!
  const waDigits = (normalizedPhone || '').replace(/\D/g, '');
  const waQuickReply = waDigits
    ? `<p style="margin-top:16px;"><a href="https://wa.me/${waDigits}" style="display:inline-block;background:#059669;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold;">💬 Répondre sur WhatsApp (${normalizedPhone})</a></p>`
    : '';
  await sendProEmail({
    from: 'GearShop CRM Alertes <gearshop@verdanove.ma>',
    to: process.env.SMTP_USER || 'gearshop@verdanove.ma',
    replyTo: cleanEmail || undefined,
    subject: `[NOUVEAU CLIENT ${String(body.source || body.channel || 'WEB').toUpperCase()}] ${cleanName}${body.company ? ` (${body.company})` : ''}${body.dealValue ? ` — ${Number(body.dealValue).toLocaleString('fr-FR')} DH` : ''}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#0a0a0a;color:#ffffff;border-radius:16px;border:1px solid #27272a;">
        <h2 style="color:#dc2626;margin:0 0 14px;">🔔 Nouveau Client GearShop Maroc</h2>
        <table style="width:100%;font-size:13px;border-collapse:collapse;">
          <tr><td style="padding:6px 0;color:#a1a1aa;">Nom :</td><td style="padding:6px 0;font-weight:bold;">${cleanName}</td></tr>
          ${body.company ? `<tr><td style="padding:6px 0;color:#a1a1aa;">Société :</td><td style="padding:6px 0;font-weight:bold;color:#fbbf24;">${body.company}</td></tr>` : ''}
          ${body.iceNumber ? `<tr><td style="padding:6px 0;color:#a1a1aa;">ICE :</td><td style="padding:6px 0;font-weight:bold;">${body.iceNumber}</td></tr>` : ''}
          <tr><td style="padding:6px 0;color:#a1a1aa;">Téléphone :</td><td style="padding:6px 0;font-weight:bold;">${normalizedPhone || '—'}</td></tr>
          <tr><td style="padding:6px 0;color:#a1a1aa;">Email :</td><td style="padding:6px 0;">${cleanEmail || '—'}</td></tr>
          <tr><td style="padding:6px 0;color:#a1a1aa;">Ville :</td><td style="padding:6px 0;">${body.city || 'Maroc'}</td></tr>
          <tr><td style="padding:6px 0;color:#a1a1aa;">Canal / Source :</td><td style="padding:6px 0;">${body.channel || 'whatsapp'} (${body.source || 'website'})</td></tr>
          ${body.productName ? `<tr><td style="padding:6px 0;color:#a1a1aa;">Produit :</td><td style="padding:6px 0;font-weight:bold;">${body.productName}</td></tr>` : ''}
          ${body.dealValue ? `<tr><td style="padding:6px 0;color:#a1a1aa;">Montant :</td><td style="padding:6px 0;font-weight:bold;color:#34d399;">${Number(body.dealValue).toLocaleString('fr-FR')} DH</td></tr>` : ''}
        </table>
        ${body.message ? `<div style="margin-top:12px;padding:12px;background:#18181b;border-radius:10px;font-size:12px;color:#e4e4e7;white-space:pre-line;">${body.message}</div>` : ''}
        ${waQuickReply}
        <p style="margin-top:16px;font-size:12px;"><a href="https://www.gearshop.ma/admin" style="color:#60a5fa;">Ouvrir dans CRM 360° (/admin) →</a></p>
      </div>
    `,
  });

  return res.status(200).json({
    ok: true,
    customerId,
    dbSaved,
    hubspotSynced,
    emailSent,
  });
}
