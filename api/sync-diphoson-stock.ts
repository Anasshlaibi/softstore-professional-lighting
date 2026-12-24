import type { VercelRequest, VercelResponse } from '@vercel/node';

interface DiphosonItem {
  code?: string;
  name: string;
  brand?: string;
  stock: number;
  publicPrice?: number;
  promoPrice?: number;
}

interface SupabaseProductRow {
  id: number;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
  specs?: string | string[] | null;
  desc?: string | null;
}

const PROTECTED_BRANDS = /\b(7artisans|dji|osmo|ronin|occasion)\b/i;

function normalizeText(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractModelTokens(s: string): string[] {
  const stop = new Set([
    'appareil', 'photo', 'numerique', 'apn', 'boitier', 'objectif', 'ref', 'kit',
    'camera', 'flash', 'studio', 'led', 'blanc', 'noir', 'black', 'white', 'silver',
    'pour', 'avec', 'sans', 'fil', 'pack', 'combo', 'standard', 'edition', 'version',
    'panneau', 'lumineux', 'projecteur', 'lampe', 'portable', 'bicolore', 'tube',
    'softbox', 'parabolique', 'sac', 'dos', 'trepied', 'carte', 'memoire',
  ]);
  return normalizeText(s)
    .split(' ')
    .filter((t) => t.length >= 2 && !stop.has(t));
}

function isProtectedRow(row: SupabaseProductRow): boolean {
  if (row.id >= 1000 && row.id <= 1399) return true; // 7Artisans
  if (row.id === 3001 || (row.id >= 6024 && row.id <= 6026) || row.id === 6106 || (row.id >= 6200 && row.id <= 6299)) {
    return true; // DJI direct supplier
  }
  if ((row.category || '').toLowerCase().includes('occasion')) return true;
  if (PROTECTED_BRANDS.test(row.name || '')) return true;
  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedSecret = process.env.DIPHOSON_SYNC_SECRET;
  const providedSecret = String(req.headers['x-sync-secret'] || '');
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return res.status(401).json({ error: 'Unauthorized sync secret' });
  }

  const supabaseUrl =
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    'https://gunuqwikqhtllwplzcru.supabase.co';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured on server' });
  }

  const { items, dryRun = false } = (req.body || {}) as {
    items?: DiphosonItem[];
    dryRun?: boolean;
  };

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'No items provided' });
  }

  const headers: Record<string, string> = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  try {
    const fetchUrl = `${supabaseUrl}/rest/v1/${encodeURIComponent('products gearshop')}?select=id,name,price,category,inStock,specs,desc&limit=1500`;
    const r = await fetch(fetchUrl, { headers });
    if (!r.ok) {
      return res.status(502).json({ error: `Supabase read failed (${r.status})` });
    }
    const rows = (await r.json()) as SupabaseProductRow[];

    // Index non-protected rows by EAN code & tokens
    const eligibleRows = rows.filter((row) => !isProtectedRow(row));
    const eanMap = new Map<string, SupabaseProductRow>();
    const rowTokens = eligibleRows.map((row) => {
      const specsStr = Array.isArray(row.specs) ? row.specs.join(' ') : String(row.specs || '');
      const fullMeta = `${specsStr} ${row.desc || ''}`;
      for (const m of fullMeta.matchAll(/\b(\d{12,14})\b/g)) {
        eanMap.set(m[1], row);
      }
      return { row, tokens: extractModelTokens(row.name), brand: normalizeText(row.name).split(' ')[0] };
    });

    const updates: Array<{ id: number; name: string; prevStock: boolean; nextStock: boolean; supplierQty: number }> = [];
    const matchedIds = new Set<number>();

    for (const item of items) {
      const cleanCode = String(item.code || '').replace(/[^0-9]/g, '');
      const qty = Number(item.stock) || 0;
      const nextInStock = qty > 0;

      // 1. Exact EAN match first
      let matchedRow = cleanCode.length >= 12 ? eanMap.get(cleanCode) : undefined;

      // 2. Strict Brand + Model Token overlap fallback (>= 75% of item tokens & >= 2 tokens)
      if (!matchedRow && item.name) {
        const itemBrand = normalizeText(item.brand || item.name).split(' ')[0];
        const itemToks = extractModelTokens(item.name);
        if (itemToks.length >= 2) {
          let bestScore = 0;
          let bestRow: SupabaseProductRow | undefined;
          for (const cand of rowTokens) {
            if (cand.brand !== itemBrand) continue;
            const overlap = itemToks.filter((t) => cand.tokens.includes(t)).length;
            const ratio = overlap / Math.min(itemToks.length, cand.tokens.length || 1);
            if (overlap >= 2 && ratio >= 0.75 && overlap > bestScore) {
              bestScore = overlap;
              bestRow = cand.row;
            }
          }
          matchedRow = bestRow;
        }
      }

      if (!matchedRow || matchedIds.has(matchedRow.id)) continue;
      matchedIds.add(matchedRow.id);

      const currentInStock = matchedRow.inStock !== false;
      if (currentInStock !== nextInStock) {
        updates.push({
          id: matchedRow.id,
          name: matchedRow.name,
          prevStock: currentInStock,
          nextStock: nextInStock,
          supplierQty: qty,
        });
      }
    }

    // Apply only changed stock statuses in Supabase
    if (!dryRun) {
      for (const u of updates) {
        const patchUrl = `${supabaseUrl}/rest/v1/${encodeURIComponent('products gearshop')}?id=eq.${u.id}`;
        await fetch(patchUrl, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ inStock: u.nextStock }),
        });
      }
    }

    const wentOnOrder = updates.filter((u) => !u.nextStock).map((u) => `#${u.id} ${u.name}`);
    const backInStock = updates.filter((u) => u.nextStock).map((u) => `#${u.id} ${u.name}`);

    return res.status(200).json({
      ok: true,
      dryRun,
      totalReceived: items.length,
      matchedProducts: matchedIds.size,
      changedCount: updates.length,
      wentToSurCommande: wentOnOrder,
      backInStock,
    });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Sync failed' });
  }
}
