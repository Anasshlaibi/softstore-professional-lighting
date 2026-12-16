import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import { normalizeMoroccoPhone } from './hubspot-lead.js';

/**
 * Meta WhatsApp Business Cloud API Webhook
 * - GET: Verifies webhook with Meta using WHATSAPP_VERIFY_TOKEN
 * - POST: Automatically logs every incoming WhatsApp message into crm_customers & crm_communications
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || 'gearshop_maroc_wa_verify_2026';

    if (mode === 'subscribe' && token === expectedToken) {
      return res.status(200).send(String(challenge || ''));
    }
    return res.status(403).json({ error: 'Verification failed' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

  try {
    const payload = req.body || {};
    const entries = Array.isArray(payload.entry) ? payload.entry : [];

    for (const entry of entries) {
      const changes = Array.isArray(entry.changes) ? entry.changes : [];
      for (const change of changes) {
        const value = change?.value || {};
        const contacts = Array.isArray(value.contacts) ? value.contacts : [];
        const messages = Array.isArray(value.messages) ? value.messages : [];

        for (const msg of messages) {
          const rawFrom = msg.from || '';
          const phone = normalizeMoroccoPhone(rawFrom);
          const contactName =
            contacts.find((c: { wa_id?: string; profile?: { name?: string } }) => c.wa_id === rawFrom)?.profile?.name ||
            'Client WhatsApp';
          const textBody =
            msg.text?.body ||
            msg.button?.text ||
            msg.interactive?.button_reply?.title ||
            `[${msg.type || 'message'} reçu sur WhatsApp]`;

          if (supabase && phone) {
            let customerId: string | null = null;
            const { data: existing } = await supabase
              .from('crm_customers')
              .select('id')
              .eq('phone', phone)
              .maybeSingle();

            if (existing?.id) {
              customerId = existing.id;
              await supabase
                .from('crm_customers')
                .update({ last_contacted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
                .eq('id', existing.id);
            } else {
              const { data: created } = await supabase
                .from('crm_customers')
                .insert([
                  {
                    full_name: contactName,
                    phone,
                    source: 'whatsapp_cloud_api',
                    last_contacted_at: new Date().toISOString(),
                  },
                ])
                .select('id')
                .maybeSingle();
              if (created?.id) customerId = created.id;
            }

            await supabase.from('crm_communications').insert([
              {
                customer_id: customerId,
                customer_phone: phone,
                channel: 'whatsapp',
                direction: 'inbound',
                subject: `Message WhatsApp de ${contactName}`,
                body: textBody,
                status: 'logged',
                metadata: { wa_message_id: msg.id || null, type: msg.type || 'text' },
              },
            ]);
          }
        }
      }
    }
  } catch (err) {
    console.error('WhatsApp webhook processing error:', err);
  }

  // Always return 200 to Meta so webhook stays healthy
  return res.status(200).json({ received: true });
}
