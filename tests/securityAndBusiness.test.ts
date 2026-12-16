import { describe, it, expect } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAdminUser, verifyAdminRequest } from '../api/_lib/auth';
import sendEmailHandler from '../api/send-email';
import metaCapiHandler from '../api/meta-capi';
import clientOrdersHandler from '../api/client-orders';
import aiDevisHandler from '../api/ai-devis';
import hubspotLeadHandler, { normalizeMoroccoPhone, splitFullName } from '../api/hubspot-lead';
import quoteNotificationHandler from '../api/quote-notification';
import { buildDevisDocxBuffer } from '../api/_lib/devisDocxBuilder';
import { calculateErpTotals, numberToFrenchWordsMAD, buildDevisHtml } from '../src/utils/devisInvoiceGenerator';

function createMockRes() {
  const res: { statusCode: number; body: unknown; status: (c: number) => typeof res; json: (b: unknown) => typeof res } = {
    statusCode: 200,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

function createMockReq(overrides: Partial<VercelRequest> = {}): VercelRequest {
  return {
    method: 'POST',
    headers: {},
    body: {},
    socket: { remoteAddress: '127.0.0.1' },
    ...overrides,
  } as unknown as VercelRequest;
}

describe('Phase 1 Security — Admin & API Authorization', () => {
  it('rejects null or non-admin customer users in isAdminUser', () => {
    expect(isAdminUser(null)).toBe(false);
    expect(isAdminUser({ id: 'u1', email: 'customer@gmail.com' })).toBe(false);
    expect(isAdminUser({ id: 'u2', email: 'customer@gmail.com', app_metadata: { role: 'user' } })).toBe(false);
  });

  it('accepts configured admin emails and app_metadata.role === admin', () => {
    expect(isAdminUser({ id: 'a1', email: 'anasshlaibi@gmail.com' })).toBe(true);
    expect(isAdminUser({ id: 'a2', email: 'Verdanove@gmail.com' })).toBe(true);
    expect(isAdminUser({ id: 'a3', email: 'staff@gearshop.ma', app_metadata: { role: 'admin' } })).toBe(true);
  });

  it('rejects unauthenticated requests in verifyAdminRequest with 401', async () => {
    const result = await verifyAdminRequest(createMockReq());
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.status).toBe(401);
    }
  });

  it('blocks unauthenticated POST to /api/send-email with 401', async () => {
    const res = createMockRes();
    await sendEmailHandler(
      createMockReq({
        body: { to: 'victim@example.com', subject: 'Spam', html: '<p>Hi</p>' },
      }),
      res as unknown as VercelResponse
    );
    expect(res.statusCode).toBe(401);
  });

  it('blocks unauthenticated POST to /api/ai-devis with 401', async () => {
    const res = createMockRes();
    await aiDevisHandler(
      createMockReq({ body: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } }),
      res as unknown as VercelResponse
    );
    expect(res.statusCode).toBe(401);
  });

  it('blocks unauthenticated /api/client-orders bulk lookups without ref+phone', async () => {
    const res = createMockRes();
    await clientOrdersHandler(
      createMockReq({ body: { phone: '0724664656', ref: '' } }),
      res as unknown as VercelResponse
    );
    expect(res.statusCode).toBe(401);
  });

  it('validates eventName and value in /api/meta-capi', async () => {
    const badEventRes = createMockRes();
    await metaCapiHandler(
      createMockReq({ body: { eventName: 'ArbitraryCustomHack', value: 100 } }),
      badEventRes as unknown as VercelResponse
    );
    expect(badEventRes.statusCode).toBe(400);

    const badValueRes = createMockRes();
    await metaCapiHandler(
      createMockReq({ body: { eventName: 'Purchase', value: -50 } }),
      badValueRes as unknown as VercelResponse
    );
    expect(badValueRes.statusCode).toBe(400);

    const validRes = createMockRes();
    await metaCapiHandler(
      createMockReq({ body: { eventName: 'Lead', value: 21690, currency: 'MAD' } }),
      validRes as unknown as VercelResponse
    );
    expect(validRes.statusCode).toBe(200);
  });
});

describe('Phase 2 & ERP — Devis & TVA Calculations', () => {
  it('extracts 20% TVA accurately when taxMode is ttc_includes_20', () => {
    const totals = calculateErpTotals({
      docType: 'DEVIS',
      docNumber: 'FA2600001',
      issueDate: '2026-11-18',
      clientName: 'Client Test',
      items: [{ name: 'Nikon ZR', quantity: 1, unitPriceTtc: 12000 }],
      taxMode: 'ttc_includes_20',
      shippingCostTtc: 0,
    });
    expect(Math.round(totals.afterDiscountHt)).toBe(10000);
    expect(Math.round(totals.totalTva)).toBe(2000);
    expect(Math.round(totals.grandTotalTtc)).toBe(12000);
  });

  it('formats French MAD amount words cleanly', () => {
    expect(numberToFrenchWordsMAD(12000).toLowerCase()).toContain('douze mille');
  });

  it('handles mixed catalog + custom unlisted items in Devis PDF without breaking totals', () => {
    const payload = {
      docType: 'DEVIS' as const,
      docNumber: 'FA2699999',
      issueDate: '2026-12-16',
      clientName: 'Studio Atlas',
      items: [
        { name: 'Nikon ZR', quantity: 1, unitPriceTtc: 12000, isCustom: false },
        { name: 'Sony FX3 Body (Sur demande)', quantity: 2, unitPriceTtc: 0, isCustom: true, notes: 'Boîtier nu' },
      ],
      taxMode: 'ttc_includes_20' as const,
      shippingCostTtc: 0,
      isConfirmedByOwner: false,
      showStamp: false,
    };
    const totals = calculateErpTotals(payload);
    expect(totals.hasCatalogItems).toBe(true);
    expect(totals.hasCustomItems).toBe(true);
    expect(Math.round(totals.grandTotalTtc)).toBe(12000);
    const html = buildDevisHtml(payload);
    expect(html).toContain('SUR DEMANDE');
    expect(html).toContain('Articles sur demande (Tarif à confirmer');
  });

  it('rejects /api/quote-notification payloads with no items or missing client info with 400', async () => {
    const emptyItemsRes = createMockRes();
    await quoteNotificationHandler(
      createMockReq({
        body: { clientName: 'Test Client', clientPhone: '0612345678', catalogItems: [], customItems: [] },
      }),
      emptyItemsRes as unknown as VercelResponse
    );
    expect(emptyItemsRes.statusCode).toBe(400);

    const missingClientRes = createMockRes();
    await quoteNotificationHandler(
      createMockReq({
        body: { clientName: '', clientPhone: '', customItems: [{ name: 'Sony FX3', quantity: 1 }] },
      }),
      missingClientRes as unknown as VercelResponse
    );
    expect(missingClientRes.statusCode).toBe(400);
  });

  it('generates a valid editable Word .docx buffer for custom & catalog Devis emails', async () => {
    const buf = await buildDevisDocxBuffer({
      docNumber: 'FA2600953',
      issueDate: '2026-12-16',
      clientName: 'ANASS HLAIBI',
      clientCompany: 'DSAS',
      clientIce: 'DASDASD',
      clientPhone: '0724664656',
      clientEmail: 'client@example.com',
      catalogItems: [],
      customItems: [{ name: 'Sony FX3 Body', quantity: 1, notes: 'Boîtier nu' }],
    });
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.length).toBeGreaterThan(2000);
    // Valid OOXML .docx ZIP signature ("PK")
    expect(buf[0]).toBe(0x50);
    expect(buf[1]).toBe(0x4b);
  });
});

describe('HubSpot CRM Integration', () => {
  it('normalizes Moroccan phone numbers to +212 international format and splits names', () => {
    expect(normalizeMoroccoPhone('07 24 66 46 56')).toBe('+212724664656');
    expect(normalizeMoroccoPhone('0612345678')).toBe('+212612345678');
    expect(normalizeMoroccoPhone('+212724664656')).toBe('+212724664656');
    expect(splitFullName('Anass Hlaibi')).toEqual({ firstname: 'Anass', lastname: 'Hlaibi' });
  });

  it('rejects invalid email payloads on /api/hubspot-lead with 400', async () => {
    const res = createMockRes();
    await hubspotLeadHandler(
      createMockReq({ body: { email: 'not-an-email', name: 'Test' } }),
      res as unknown as VercelResponse
    );
    expect(res.statusCode).toBe(400);
  });
});
