import { describe, it, expect } from 'vitest';
import type { Product } from '../App';
import { smartSearch, normalizeText } from '../src/search/searchEngine';
import catalogSnapshot from './fixtures/catalogSnapshot.json';
import { defaultProducts } from '../data/products';

const catalog = catalogSnapshot as Product[];

function top3Names(query: string): string[] {
  const res = smartSearch(catalog, query);
  return res.results.slice(0, 3).map((h) => h.product.name);
}

describe('STEP 6 — Required Top-3 Queries on Real GearShop.ma Catalog (299 products)', () => {
  it('"sonny a7 iv" returns Sony Alpha 7 IV in top 3 and suggests correction', () => {
    const res = smartSearch(catalog, 'sonny a7 iv');
    const names = res.results.slice(0, 3).map((h) => h.product.name.toLowerCase());
    expect(names.some((n) => n.includes('sony alpha 7 iv'))).toBe(true);
    expect(names[0]).toContain('alpha 7 iv');
    expect(names.some((n) => n.includes('alpha 7 iii'))).toBe(false);
    expect(res.didYouMean).toBeTruthy();
  });

  it('"a7m4" returns Sony Alpha 7 IV in top 3', () => {
    const names = top3Names('a7m4').map((n) => n.toLowerCase());
    expect(names.some((n) => n.includes('sony alpha 7 iv'))).toBe(true);
    expect(names[0]).toContain('alpha 7 iv');
  });

  it('"osmo poket 3" returns DJI Osmo Pocket 3 Creator Combo in top 3 (not Pocket 4)', () => {
    const res = smartSearch(catalog, 'osmo poket 3');
    const names = res.results.slice(0, 3).map((h) => h.product.name.toLowerCase());
    expect(names[0]).toContain('osmo pocket 3');
    expect(names.some((n) => n.includes('pocket 4'))).toBe(false);
    expect(res.didYouMean).toContain('pocket');
  });

  it('"7artisant 35mm sony" returns 7Artisans 35mm Sony E lens in top 3', () => {
    const res = smartSearch(catalog, '7artisant 35mm sony');
    const top3 = res.results.slice(0, 3);
    expect(top3.length).toBeGreaterThan(0);
    expect(
      top3.every(
        (h) =>
          h.brand.toLowerCase() === '7artisans' &&
          h.product.name.toLowerCase().includes('35mm') &&
          h.product.name.toLowerCase().includes('sony')
      )
    ).toBe(true);
    expect(res.didYouMean).toContain('7artisans');
  });

  it('"filtre nd 82" returns 82mm ND filter in top 3', () => {
    const names = top3Names('filtre nd 82').map((n) => n.toLowerCase());
    expect(names.length).toBeGreaterThan(0);
    expect(names[0]).toContain('82mm');
    expect(names[0]).toContain('nd');
  });

  it('"objectif nikon z 50" returns Nikon Z 50mm lens in top 3', () => {
    const res = smartSearch(catalog, 'objectif nikon z 50');
    const top3 = res.results.slice(0, 3);
    expect(top3.length).toBeGreaterThan(0);
    expect(top3.some((h) => /nikon.*50mm|50mm.*nikon/i.test(h.product.name) && h.role === 'lens')).toBe(true);
    expect(top3[0].role).toBe('lens');
  });

  it('"godx flash" returns Godox Flash in top 3', () => {
    const res = smartSearch(catalog, 'godx flash');
    const names = res.results.slice(0, 3).map((h) => h.product.name.toLowerCase());
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((n) => n.includes('godox') && n.includes('flash'))).toBe(true);
    expect(res.didYouMean).toContain('godox');
  });

  it('"trepied vangard" returns Vanguard Trépied in top 3 (not bags)', () => {
    const res = smartSearch(catalog, 'trepied vangard');
    const top3 = res.results.slice(0, 3);
    expect(top3.length).toBeGreaterThan(0);
    expect(top3.every((h) => h.product.name.toLowerCase().includes('vanguard') && h.role === 'tripod')).toBe(true);
    expect(res.didYouMean).toContain('vanguard');
  });

  it('"fuji instax mini 12" returns Fujifilm Instax Mini 12 in top 3', () => {
    const names = top3Names('fuji instax mini 12').map((n) => n.toLowerCase());
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((n) => n.includes('instax mini 12'))).toBe(true);
  });

  it('"instax mini" returns Instax Mini cameras in top 3 before film', () => {
    const res = smartSearch(catalog, 'instax mini');
    const top3 = res.results.slice(0, 3);
    expect(top3.length).toBe(3);
    expect(top3.every((h) => h.role === 'camera' && h.product.name.toLowerCase().includes('instax mini'))).toBe(true);
  });

  it('"nikon zr" ranks Nikon ZR camera #1 ahead of SmallRig cage accessory', () => {
    const res = smartSearch(catalog, 'nikon zr');
    expect(res.results.length).toBeGreaterThanOrEqual(2);
    expect(res.results[0].product.name.toLowerCase()).toBe('nikon zr');
    expect(res.results[0].role).toBe('camera');
    const cageIdx = res.results.findIndex((h) => h.product.name.toLowerCase().includes('cage'));
    if (cageIdx !== -1) {
      expect(cageIdx).toBeGreaterThan(0);
    }
  });
});

describe('STEP 2 & 3 — Normalization, Synonyms, Aliases, Mounts, Strict Numbers & Ranking', () => {
  it('normalizes spaces, dashes, accents, capitals, decimals, K&F', () => {
    expect(normalizeText('Trépied')).toBe('trepied');
    expect(normalizeText('35 mm')).toBe('35mm');
    expect(normalizeText('F1,8')).toBe('f1.8');
    expect(normalizeText('K&F')).toBe('kf');

    const a7iv = smartSearch(catalog, 'a7iv').results[0]?.product.id;
    const a7IvSpace = smartSearch(catalog, 'A7 IV').results[0]?.product.id;
    const alpha7Iv = smartSearch(catalog, 'Alpha 7 IV').results[0]?.product.id;
    expect(a7iv).toBeDefined();
    expect(a7iv).toBe(a7IvSpace);
    expect(a7iv).toBe(alpha7Iv);

    const kf = smartSearch(catalog, 'kf 82mm').results.length;
    const kAndF = smartSearch(catalog, 'K&F 82mm').results.length;
    expect(kf).toBeGreaterThan(0);
    expect(kf).toBe(kAndF);
  });

  it('handles multilingual synonyms (FR / EN / Arabic)', () => {
    expect(smartSearch(catalog, 'lentille 35mm').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'lens 35mm').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'عدسة 35mm').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'tripod vanguard').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'bag vanguard').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'كاميرا sony').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'microphone').totalCount).toBeGreaterThan(0);
    expect(smartSearch(catalog, 'light godox').totalCount).toBeGreaterThan(0);
  });

  it('handles model aliases (A7S3, R6 2)', () => {
    const a7s3 = smartSearch(catalog, 'A7S3').results[0]?.product.name.toLowerCase();
    expect(a7s3).toContain('alpha 7s iii');

    const r62 = smartSearch(catalog, 'R6 2').results[0]?.product.name.toLowerCase();
    expect(r62).toContain('r6 mark ii');
  });

  it('handles mounts (sony e, e mount, nikon z, canon rf, fuji x, l mount, m43)', () => {
    for (const q of ['sony e', 'e mount', 'nikon z', 'canon rf', 'fuji x', 'l mount', 'm43']) {
      const res = smartSearch(catalog, q);
      expect(res.totalCount, `Expected results for mount "${q}"`).toBeGreaterThan(0);
    }
  });

  it('handles words in any order ("35mm nikon" = "nikon 35mm")', () => {
    const a = smartSearch(catalog, '35mm nikon').results.map((h) => h.product.id);
    const b = smartSearch(catalog, 'nikon 35mm').results.map((h) => h.product.id);
    expect(a.length).toBeGreaterThan(0);
    expect(new Set(a)).toEqual(new Set(b));
  });

  it('enforces strict numbers ("35mm" never returns 50mm; "a7 iv" never ranks a7 iii first)', () => {
    const res35 = smartSearch(catalog, '35mm');
    expect(res35.totalCount).toBeGreaterThan(0);
    expect(res35.results.every((h) => !/\b50mm\b/i.test(h.product.name))).toBe(true);

    const resA7iv = smartSearch(catalog, 'a7 iv');
    expect(resA7iv.results[0].product.name.toLowerCase()).toContain('alpha 7 iv');
    expect(resA7iv.results.some((h) => h.product.name.toLowerCase().includes('alpha 7 iii'))).toBe(false);
  });

  it('never returns an empty fallback state on unknown queries', () => {
    const res = smartSearch(catalog, 'xyzproductinexistant9999');
    expect(res.totalCount).toBe(0);
    expect(res.fallbackProducts.length).toBeGreaterThan(0);
    expect(res.popularCategories.length).toBeGreaterThan(0);
  });

  it('has clean local product image paths in fallback defaultProducts', () => {
    const broken = defaultProducts.filter(
      (p) =>
        !p.image ||
        p.image.includes('7artisans.store') ||
        p.image.includes('cdn-for-hk') ||
        p.image.includes('via.placeholder')
    );
    expect(broken).toHaveLength(0);
  });
});
