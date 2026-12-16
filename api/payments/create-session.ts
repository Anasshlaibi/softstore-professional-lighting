import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { normalizeMoroccoPhone } from '../hubspot-lead.js';

/**
 * Morocco-Ready Payment Session Creator
 * Supports:
 * - COD (Cash on Delivery) & Virement Bancaire (active immediately)
 * - CMI Maroc (Centre Monétique Interbancaire — activates automatically when CMI_CLIENT_ID & CMI_STORE_KEY are set)
 * - Stripe Checkout (activates automatically when STRIPE_SECRET_KEY is set)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body || {}) as {
    orderRef?: string;
    provider?: 'cod' | 'virement' | 'cmi' | 'stripe';
    amountMad?: number;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    itemsSummary?: string;
  };

  const orderRef = (body.orderRef || `GS-${Date.now()}`).trim();
  const provider = body.provider || 'cod';
  const amountMad = Math.round(Number(body.amountMad) || 0);
  const phone = normalizeMoroccoPhone(body.customerPhone);
  const email = (body.customerEmail || '').trim().toLowerCase();

  if (amountMad <= 0) {
    return res.status(400).json({ error: 'Montant invalide' });
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

  if (supabase) {
    await supabase.from('payment_transactions').insert([
      {
        order_ref: orderRef,
        customer_name: body.customerName || 'Client GearShop',
        customer_phone: phone || null,
        customer_email: email || null,
        provider,
        amount_mad: amountMad,
        currency: 'MAD',
        status: 'pending',
        metadata: { itemsSummary: body.itemsSummary || '' },
      },
    ]);
  }

  // 1. CMI Maroc signed payment form payload (when configured)
  if (provider === 'cmi') {
    const clientId = process.env.CMI_CLIENT_ID;
    const storeKey = process.env.CMI_STORE_KEY;
    const gatewayUrl = process.env.CMI_GATEWAY_URL || 'https://payment.cmi.co.ma/fim/est3Dgate';

    if (!clientId || !storeKey) {
      return res.status(503).json({
        error: 'CMI Maroc non encore activé. Choisissez Paiement à la livraison (COD) ou Virement Bancaire.',
        configured: false,
      });
    }

    const rnd = String(Date.now());
    const params: Record<string, string> = {
      clientid: clientId,
      amount: amountMad.toFixed(2),
      okUrl: `https://www.gearshop.ma/suivi?order=${encodeURIComponent(orderRef)}&paid=1`,
      failUrl: `https://www.gearshop.ma/suivi?order=${encodeURIComponent(orderRef)}&paid=0`,
      TranType: 'PreAuth',
      callbackUrl: 'https://www.gearshop.ma/api/payments/webhook',
      shopurl: 'https://www.gearshop.ma',
      currency: '504', // MAD ISO-4217
      rnd,
      storetype: '3D_PAY_HOSTING',
      hashAlgorithm: 'ver3',
      lang: 'fr',
      oid: orderRef,
      email: email || 'contact@gearshop.ma',
      BillToName: body.customerName || 'Client GearShop',
      tel: phone || '',
    };

    const sortedKeys = Object.keys(params).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    const hashInput = sortedKeys.map((k) => params[k].replace(/\\/g, '\\\\').replace(/\|/g, '\\|')).join('|') + '|' + storeKey;
    params.hash = crypto.createHash('sha512').update(hashInput, 'utf8').digest('base64');

    return res.status(200).json({ ok: true, provider: 'cmi', gatewayUrl, formParams: params, orderRef });
  }

  // 2. Stripe Checkout Session (when configured)
  if (provider === 'stripe') {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return res.status(503).json({
        error: 'Paiement carte Stripe non encore activé. Choisissez Paiement à la livraison (COD) ou Virement Bancaire.',
        configured: false,
      });
    }

    const form = new URLSearchParams();
    form.set('mode', 'payment');
    form.set('success_url', `https://www.gearshop.ma/suivi?order=${encodeURIComponent(orderRef)}&paid=1`);
    form.set('cancel_url', `https://www.gearshop.ma/suivi?order=${encodeURIComponent(orderRef)}&paid=0`);
    form.set('client_reference_id', orderRef);
    form.set('line_items[0][quantity]', '1');
    form.set('line_items[0][price_data][currency]', 'mad');
    form.set('line_items[0][price_data][unit_amount]', String(amountMad * 100));
    form.set('line_items[0][price_data][product_data][name]', `Commande GearShop ${orderRef}`);
    if (email) form.set('customer_email', email);

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    const session = await stripeRes.json();
    if (!stripeRes.ok) {
      return res.status(502).json({ error: session?.error?.message || 'Erreur Stripe' });
    }

    return res.status(200).json({ ok: true, provider: 'stripe', checkoutUrl: session.url, orderRef });
  }

  // 3. COD or Virement Bancaire (instant confirmation)
  return res.status(200).json({ ok: true, provider, orderRef, status: 'pending' });
}
