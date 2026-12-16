import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import { normalizeMoroccoPhone } from './hubspot-lead.js';
import { sendProEmail } from './_lib/mailer.js';

function getServerSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function generateTicketRef(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SAV-2026-${rand}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const supabase = getServerSupabase();
  if (!supabase) {
    return res.status(500).json({ error: 'Database not configured' });
  }

  // GET: Public guest lookup by ticket ref + last 6 digits of phone
  if (req.method === 'GET') {
    const ref = String(req.query.ref || '').trim().toUpperCase();
    const phoneDigits = String(req.query.phone || '').replace(/\D/g, '');
    if (!ref || phoneDigits.length < 6) {
      return res.status(400).json({ error: 'Référence ticket et téléphone requis' });
    }

    const { data, error } = await supabase
      .from('support_tickets')
      .select('ticket_ref, customer_name, customer_phone, order_ref, category, priority, status, subject, description, created_at, updated_at')
      .eq('ticket_ref', ref)
      .maybeSingle();

    if (error || !data) {
      return res.status(404).json({ error: 'Ticket introuvable' });
    }

    const storedDigits = String(data.customer_phone || '').replace(/\D/g, '');
    if (!storedDigits.endsWith(phoneDigits.slice(-6))) {
      return res.status(403).json({ error: 'Le numéro de téléphone ne correspond pas à ce ticket' });
    }

    return res.status(200).json({
      ticket: {
        ticket_ref: data.ticket_ref,
        customer_name: data.customer_name,
        order_ref: data.order_ref,
        category: data.category,
        priority: data.priority,
        status: data.status,
        subject: data.subject,
        description: data.description,
        created_at: data.created_at,
        updated_at: data.updated_at,
      },
    });
  }

  // POST: Create a new support ticket + link to crm_customers + send Resend alert
  if (req.method === 'POST') {
    const body = (req.body || {}) as {
      name?: string;
      phone?: string;
      email?: string;
      orderRef?: string;
      category?: string;
      subject?: string;
      description?: string;
    };

    const name = (body.name || '').trim();
    const phone = normalizeMoroccoPhone(body.phone);
    const email = (body.email || '').trim().toLowerCase();
    const subject = (body.subject || '').trim();
    const description = (body.description || '').trim();

    if (!name || !phone || !subject || !description) {
      return res.status(400).json({ error: 'Veuillez remplir nom, téléphone, sujet et description.' });
    }

    const validCategories = ['garantie', 'livraison', 'compatibilite', 'retour', 'facture_ice', 'autre'];
    const category = validCategories.includes(body.category || '') ? body.category! : 'garantie';
    const ticketRef = generateTicketRef();

    // Upsert customer
    let customerId: string | null = null;
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: existing } = await supabase
        .from('crm_customers')
        .select('id')
        .eq('phone', phone)
        .maybeSingle();
      if (existing?.id) {
        customerId = existing.id;
      } else {
        const { data: inserted } = await supabase
          .from('crm_customers')
          .insert([{ full_name: name, phone, email: email || null, source: 'support_portal' }])
          .select('id')
          .maybeSingle();
        if (inserted?.id) customerId = inserted.id;
      }
    }

    const { error: insertErr } = await supabase.from('support_tickets').insert([
      {
        ticket_ref: ticketRef,
        customer_id: customerId,
        customer_name: name,
        customer_phone: phone,
        customer_email: email || null,
        order_ref: body.orderRef?.trim() || null,
        category,
        priority: category === 'garantie' || category === 'retour' ? 'high' : 'normal',
        status: 'open',
        subject,
        description,
      },
    ]);

    if (insertErr) {
      return res.status(500).json({ error: insertErr.message });
    }

    // Log in crm_communications
    await supabase.from('crm_communications').insert([
      {
        customer_id: customerId,
        customer_phone: phone,
        customer_email: email || null,
        channel: 'support',
        direction: 'inbound',
        subject: `[${ticketRef}] ${subject}`,
        body: description,
        status: 'logged',
      },
    ]);

    // Automatic confirmation email to client + instant alert to gearshop@verdanove.ma
    if (email && email.includes('@')) {
      await sendProEmail({
        from: 'SAV GearShop Maroc <gearshop@verdanove.ma>',
        to: email,
        subject: `Ticket SAV ${ticketRef} — Nous prenons en charge votre demande`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0a0a0a;color:#fff;border-radius:16px;">
          <h2 style="color:#dc2626;margin:0 0 10px;">SAV GearShop Maroc — ${ticketRef}</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Votre ticket support <strong>${ticketRef}</strong> (${category}) a bien été ouvert.</p>
          <p style="background:#18181b;padding:12px;border-radius:8px;border:1px solid #27272a;"><strong>Sujet :</strong> ${subject}<br/>${description}</p>
          <p>Notre équipe technique basée à Casablanca vous répondra sous 2h ouvrées (WhatsApp : +212 724 664 656).</p>
          <a href="https://www.gearshop.ma/support" style="display:inline-block;margin-top:12px;background:#dc2626;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">Suivre mon ticket</a>
        </div>`,
      });
    }
    await sendProEmail({
      from: 'GearShop Alertes SAV <gearshop@verdanove.ma>',
      to: process.env.SMTP_USER || 'gearshop@verdanove.ma',
      subject: `[NOUVEAU SAV ${ticketRef}] ${subject} — ${name}`,
      html: `<p><strong>Ticket :</strong> ${ticketRef}</p><p><strong>Client :</strong> ${name} (${phone} / ${email || 'sans email'})</p><p><strong>Catégorie :</strong> ${category}</p><p><strong>Commande :</strong> ${body.orderRef || '-'}</p><p><strong>Description :</strong><br/>${description}</p>`,
    });

    return res.status(200).json({ ok: true, ticketRef });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
