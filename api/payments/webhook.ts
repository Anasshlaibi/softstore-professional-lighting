import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

/**
 * Payment Webhook Receiver (CMI Maroc & Stripe)
 * Updates payment_transactions status to 'paid' / 'failed' when payment completes.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !key) {
    return res.status(500).json({ error: 'Service role key required for payment webhooks' });
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const body = req.body || {};

  // CMI Maroc callback format
  if (body.oid && body.ProcReturnCode !== undefined) {
    const isPaid = String(body.ProcReturnCode) === '00';
    await supabase
      .from('payment_transactions')
      .update({
        status: isPaid ? 'paid' : 'failed',
        provider_ref: String(body.TransId || body.AuthCode || ''),
        paid_at: isPaid ? new Date().toISOString() : null,
        metadata: body,
      })
      .eq('order_ref', String(body.oid));

    return res.status(200).send(isPaid ? 'ACTION=POSTAUTH' : 'APPROVED');
  }

  // Stripe checkout.session.completed event
  if (body.type === 'checkout.session.completed' && body.data?.object?.client_reference_id) {
    const session = body.data.object;
    await supabase
      .from('payment_transactions')
      .update({
        status: 'paid',
        provider_ref: String(session.payment_intent || session.id || ''),
        paid_at: new Date().toISOString(),
        metadata: { stripe_session_id: session.id, amount_total: session.amount_total },
      })
      .eq('order_ref', String(session.client_reference_id));
  }

  return res.status(200).json({ received: true });
}
