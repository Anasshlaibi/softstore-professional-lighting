import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendProEmail, MailAttachment } from './_lib/mailer.js';
import { buildDevisDocxBuffer } from './_lib/devisDocxBuilder.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRIMARY_RECIPIENT = 'anasshlaibi@gmail.com';
const SECONDARY_RECIPIENT = 'gearshop@verdanove.ma';

interface CatalogQuoteItem {
  id?: number | string;
  sku?: string;
  name: string;
  quantity: number;
  unitPriceTtc: number;
}

interface CustomQuoteItem {
  name: string;
  quantity: number;
  notes?: string;
}

function escapeHtml(text: unknown): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body || {};
  const docNumber = String(body.docNumber || '').trim().slice(0, 40) || `DEVIS-${Date.now()}`;
  const clientName = String(body.clientName || '').trim().slice(0, 120);
  const clientEmail = String(body.clientEmail || '').trim().toLowerCase().slice(0, 160);
  const clientPhone = String(body.clientPhone || '').trim().slice(0, 60);
  const clientCompany = String(body.clientCompany || '').trim().slice(0, 140);
  const clientIce = String(body.clientIce || '').trim().slice(0, 60);
  const clientCity = String(body.clientCity || '').trim().slice(0, 80);
  const notes = String(body.notes || '').trim().slice(0, 1500);
  const devisHtml = typeof body.devisHtml === 'string' && body.devisHtml.length <= 150_000 ? body.devisHtml : '';

  const catalogItems: CatalogQuoteItem[] = Array.isArray(body.catalogItems)
    ? body.catalogItems
        .filter((x: unknown): x is CatalogQuoteItem => Boolean(x && typeof x === 'object' && (x as CatalogQuoteItem).name))
        .slice(0, 60)
        .map((x: CatalogQuoteItem) => ({
          id: x.id,
          sku: x.sku ? String(x.sku).slice(0, 40) : undefined,
          name: String(x.name).trim().slice(0, 200),
          quantity: Math.max(1, Math.min(999, Number(x.quantity) || 1)),
          unitPriceTtc: Math.max(0, Number(x.unitPriceTtc) || 0),
        }))
    : [];

  const customItems: CustomQuoteItem[] = Array.isArray(body.customItems)
    ? body.customItems
        .filter((x: unknown): x is CustomQuoteItem => Boolean(x && typeof x === 'object' && (x as CustomQuoteItem).name))
        .slice(0, 40)
        .map((x: CustomQuoteItem) => ({
          name: String(x.name).trim().slice(0, 220),
          quantity: Math.max(1, Math.min(999, Number(x.quantity) || 1)),
          notes: x.notes ? String(x.notes).trim().slice(0, 500) : '',
        }))
    : [];

  if (!clientName || !clientPhone) {
    return res.status(400).json({ error: 'Missing required fields: clientName and clientPhone' });
  }

  if (catalogItems.length === 0 && customItems.length === 0) {
    return res.status(400).json({ error: 'At least one catalog or custom item is required' });
  }

  const catalogSubtotalTtc = catalogItems.reduce((sum, it) => sum + it.unitPriceTtc * it.quantity, 0);
  const companyIceParts = [clientCompany, clientIce ? `ICE: ${clientIce}` : ''].filter(Boolean);
  const companySuffix = companyIceParts.length > 0 ? ` (${companyIceParts.join(' / ')})` : '';
  const subject = `[GearShop.ma] Nouvelle Demande de Devis - ${clientName}${companySuffix}`;

  const catalogRowsHtml = catalogItems
    .map(
      (it) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">${escapeHtml(it.name)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-family:monospace;color:#6b7280;text-align:center;">${escapeHtml(it.sku || (it.id ? `GS-${it.id}` : '—'))}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:center;font-weight:700;">${it.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;">${it.unitPriceTtc.toLocaleString('fr-FR')} DH</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;color:#b91c1c;">${(it.unitPriceTtc * it.quantity).toLocaleString('fr-FR')} DH</td>
      </tr>`
    )
    .join('');

  const customRowsHtml = customItems
    .map(
      (it) => `
      <tr style="background:#fffbeb;">
        <td style="padding:10px 12px;border-bottom:1px solid #fde68a;font-weight:700;color:#78350f;">
          ${escapeHtml(it.name)}
          <span style="display:inline-block;margin-left:6px;padding:2px 7px;border-radius:999px;background:#fef3c7;border:1px solid #f59e0b;color:#92400e;font-size:10px;font-weight:800;">SUR DEMANDE</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #fde68a;text-align:center;font-weight:700;color:#78350f;">${it.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #fde68a;color:#92400e;">${escapeHtml(it.notes || 'Aucune précision supplémentaire')}</td>
      </tr>`
    )
    .join('');

  const totalLineText =
    catalogItems.length > 0 && customItems.length > 0
      ? `${catalogSubtotalTtc.toLocaleString('fr-FR')} DH TTC + ${customItems.length} article(s) sur demande (Tarif à confirmer par l'équipe)`
      : catalogItems.length > 0
      ? `${catalogSubtotalTtc.toLocaleString('fr-FR')} DH TTC`
      : `Articles sur demande uniquement (${customItems.length} réf.) — Tarif à confirmer par l'équipe`;

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f9fafb;padding:24px;color:#111827;">
    <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
      <div style="background:#b91c1c;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;opacity:0.9;">GearShop.ma • VERDANOVE SARL</div>
        <h1 style="margin:6px 0 0;font-size:20px;font-weight:900;">Nouvelle Demande de Devis #${escapeHtml(docNumber)}</h1>
      </div>

      <div style="padding:24px;">
        <h2 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:0.5px;color:#374151;border-bottom:2px solid #f3f4f6;padding-bottom:6px;">
          1. Informations Client
        </h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:22px;">
          <tr><td style="padding:6px 8px;color:#6b7280;width:34%;">Nom Complet</td><td style="padding:6px 8px;font-weight:700;">${escapeHtml(clientName)}</td></tr>
          <tr style="background:#f9fafb;"><td style="padding:6px 8px;color:#6b7280;">Email</td><td style="padding:6px 8px;font-weight:700;">${escapeHtml(clientEmail || 'Non renseigné')}</td></tr>
          <tr><td style="padding:6px 8px;color:#6b7280;">Téléphone / WhatsApp</td><td style="padding:6px 8px;font-weight:700;">${escapeHtml(clientPhone)}</td></tr>
          <tr style="background:#f9fafb;"><td style="padding:6px 8px;color:#6b7280;">Société</td><td style="padding:6px 8px;">${escapeHtml(clientCompany || '—')}</td></tr>
          <tr><td style="padding:6px 8px;color:#6b7280;">N° ICE</td><td style="padding:6px 8px;font-family:monospace;">${escapeHtml(clientIce || '—')}</td></tr>
          <tr style="background:#f9fafb;"><td style="padding:6px 8px;color:#6b7280;">Ville</td><td style="padding:6px 8px;">${escapeHtml(clientCity || '—')}</td></tr>
          <tr><td style="padding:6px 8px;color:#6b7280;vertical-align:top;">Précisions / Délai souhaité</td><td style="padding:6px 8px;">${escapeHtml(notes || 'Aucune note')}</td></tr>
        </table>

        ${
          catalogItems.length > 0
            ? `
        <h2 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:0.5px;color:#374151;border-bottom:2px solid #f3f4f6;padding-bottom:6px;">
          2. Produits du Catalogue (${catalogItems.length})
        </h2>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:22px;">
          <thead>
            <tr style="background:#111827;color:#ffffff;">
              <th style="padding:9px 12px;text-align:left;">Produit</th>
              <th style="padding:9px 12px;text-align:center;">SKU / ID</th>
              <th style="padding:9px 12px;text-align:center;">Qté</th>
              <th style="padding:9px 12px;text-align:right;">Prix Unit.</th>
              <th style="padding:9px 12px;text-align:right;">Sous-total</th>
            </tr>
          </thead>
          <tbody>${catalogRowsHtml}</tbody>
        </table>`
            : ''
        }

        ${
          customItems.length > 0
            ? `
        <h2 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:0.5px;color:#92400e;border-bottom:2px solid #fde68a;padding-bottom:6px;">
          ${catalogItems.length > 0 ? '3.' : '2.'} Produits Hors Catalogue / Sur Demande (${customItems.length})
        </h2>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:22px;border:1px solid #f59e0b;">
          <thead>
            <tr style="background:#b45309;color:#ffffff;">
              <th style="padding:9px 12px;text-align:left;">Produit / Référence demandée</th>
              <th style="padding:9px 12px;text-align:center;width:60px;">Qté</th>
              <th style="padding:9px 12px;text-align:left;">Notes / Lien / Spécifications</th>
            </tr>
          </thead>
          <tbody>${customRowsHtml}</tbody>
        </table>`
            : ''
        }

        <div style="background:#111827;color:#ffffff;padding:16px 20px;border-radius:12px;font-size:14px;">
          <div style="font-size:11px;text-transform:uppercase;color:#9ca3af;margin-bottom:4px;">Récapitulatif Estimation</div>
          <div style="font-weight:900;color:#fca5a5;">${escapeHtml(totalLineText)}</div>
        </div>
      </div>

      <div style="background:#f3f4f6;padding:14px 24px;font-size:11px;color:#6b7280;text-align:center;">
        Notification automatique envoyée depuis l'Espace Client GearShop.ma • Répondez directement à cet email pour contacter le client.
      </div>
    </div>
  </div>`;

  const attachments: MailAttachment[] = [];
  try {
    const docxBuffer = await buildDevisDocxBuffer({
      docNumber,
      clientName,
      clientEmail,
      clientPhone,
      clientCompany,
      clientIce,
      clientCity,
      notes,
      catalogItems,
      customItems,
    });
    attachments.push({
      filename: `Devis-${docNumber}.docx`,
      content: docxBuffer,
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
  } catch (docxErr) {
    console.error('DOCX generation error (non-blocking):', docxErr);
  }
  if (devisHtml) {
    attachments.push({
      filename: `Devis-${docNumber}.html`,
      content: devisHtml,
      contentType: 'text/html; charset=utf-8',
    });
  }

  const result = await sendProEmail({
    from: 'GearShop Maroc <gearshop@verdanove.ma>',
    to: [PRIMARY_RECIPIENT, SECONDARY_RECIPIENT],
    replyTo: EMAIL_RE.test(clientEmail) ? clientEmail : undefined,
    subject,
    html,
    attachments: attachments.length > 0 ? attachments : undefined,
  });

  if (!result.ok) {
    return res.status(502).json({
      ok: false,
      error: result.error || 'Failed to send quote notification email',
      provider: result.provider,
    });
  }

  return res.status(200).json({
    ok: true,
    id: result.messageId,
    provider: result.provider,
    recipients: [PRIMARY_RECIPIENT, SECONDARY_RECIPIENT],
  });
}
