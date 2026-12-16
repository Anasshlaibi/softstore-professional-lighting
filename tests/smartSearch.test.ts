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

  it('ranks Sony Cinema Line FX3 #1 for "sony fx3", "fx3", "fx 3", "sonny fx3" and finds FX line for "sony fx"', () => {
    const fxCatalog: Product[] = [
      ...catalog.filter((p) => ![5119, 5120, 5114, 5999].includes(p.id)),
      {
        id: 5119,
        name: 'Sony ILME-FX2',
        category: 'Appareil Photo',
        price: 29900,
        image: '/images/products/fx2.webp',
        gallery: [],
        stars: 5,
        inStock: true,
        desc: 'Caméra cinéma Sony FX2',
        specs: ['Sony E'],
      },
      {
        id: 5120,
        name: 'Sony Cinema Line FX3',
        category: 'Appareil Photo',
        price: 39900,
        image: '/images/products/fx3.webp',
        gallery: [],
        stars: 5,
        inStock: true,
        desc: 'Caméra plein format Sony FX3',
        specs: ['Sony E'],
      },
      {
        id: 5114,
        name: 'Sony Cinema Line FX30',
        category: 'Appareil Photo',
        price: 21900,
        image: '/images/products/fx30.webp',
        gallery: [],
        stars: 5,
        inStock: true,
        desc: 'Caméra APS-C Sony FX30',
        specs: ['Sony E'],
      },
      {
        id: 5999,
        name: 'SmallRig Cage pour Sony FX3 / FX30',
        category: 'Accessoires',
        price: 1100,
        image: '/images/products/cage.webp',
        gallery: [],
        stars: 5,
        inStock: true,
        desc: 'Cage SmallRig pour Sony FX3',
        specs: [],
      },
    ];

    for (const q of ['sony fx3', 'fx3', 'fx 3', 'sonny fx3', 'sonyfx3', 'ilme-fx3']) {
      const res = smartSearch(fxCatalog, q);
      expect(res.results.length, `Expected results for "${q}"`).toBeGreaterThan(0);
      expect(res.results[0].product.id, `Expected Sony Cinema Line FX3 #1 for "${q}"`).toBe(5120);
    }

    const prefixRes = smartSearch(fxCatalog, 'sony fx');
    const prefixIds = prefixRes.results.slice(0, 3).map((r) => r.product.id);
    expect(prefixIds).toContain(5120);
    expect(prefixIds).toContain(5119);
    expect(prefixIds).toContain(5114);
    expect(prefixIds).not.toContain(5999);
  });

  it('handles universal model codes, zoom spaces, and camera-over-accessory ranking across all brands', () => {
    const mock = (id: number, name: string, category: string): Product => ({
      id,
      name,
      category,
      price: 5000,
      image: '/images/products/test.webp',
      gallery: [],
      stars: 5,
      inStock: true,
      desc: name,
      specs: [],
    });

    const broadCatalog: Product[] = [
      mock(6002, 'Canon Cinema EOS C50', 'Appareil Photo'),
      mock(6031, 'Smallrig Cage Protege Camera Canon EOS C50', 'Caméra'),
      mock(6003, 'Canon Cinema EOS R5 C', 'Appareil Photo'),
      mock(6100, 'Canon PowerShot G7 X Mark III Silver', 'Appareil Photo'),
      mock(5054, 'Insta360 X5 Kit Standard 360 (Noir)', 'Caméra'),
      mock(5047, 'Insta360 X5 Lens Cap CINSBAHL', 'Accessoires'),
      mock(5048, 'Insta360 X5 Utility Frame CINSBAHN', 'Accessoires'),
      mock(5062, 'Insta360 X5 Carry Case CINSBAMC', 'Sac & Valise'),
      mock(6137, 'Godox Flash Autonome AD200Pro II', 'Flash'),
      mock(5039, 'Godox Flash Appareil Photo Sony TTL V860III', 'Flash'),
      mock(6142, 'Godox Flash Appareil Photo Sony V1Pro', 'Flash'),
      mock(6154, 'Godox Lampe LED Portable Bicolore Kit ML100Bi K1', 'portable'),
      mock(5135, 'Sony FE 24-70mm F2.8 GM', 'Objectif'),
      mock(6025, 'DJI Osmo Mobile 7 Stabilisateur Smartphone', 'Stabilisateur'),
      mock(5043, 'Hollyland Microphone Sans fil LARK A1 Combo', 'Microphone'),
      mock(15, 'Atomos Ninja V 5" 4K HDR (Moniteur + Câble + Chargeur + Batterie) - Occasion', 'occasion'),
      mock(1, 'YM 350', 'studio'),
      mock(3, 'BKL 400Bi Éclairage Studio Bi-Color 400W', 'studio'),
    ];

    expect(smartSearch(broadCatalog, 'canon c50').results[0].product.id).toBe(6002);
    expect(smartSearch(broadCatalog, 'canon r5c').results[0].product.id).toBe(6003);
    expect(smartSearch(broadCatalog, 'canon g7x').results[0].product.id).toBe(6100);
    expect(smartSearch(broadCatalog, 'insta360 x5').results[0].product.id).toBe(5054);
    expect(smartSearch(broadCatalog, 'x5').results[0].product.id).toBe(5054);
    expect(smartSearch(broadCatalog, 'godox ad200').results[0].product.id).toBe(6137);
    expect(smartSearch(broadCatalog, 'godox v860').results[0].product.id).toBe(5039);
    expect(smartSearch(broadCatalog, 'godox v1 pro').results[0].product.id).toBe(6142);
    expect(smartSearch(broadCatalog, 'godox ml100').results[0].product.id).toBe(6154);
    expect(smartSearch(broadCatalog, '24 70 sony').results[0].product.id).toBe(5135);
    expect(smartSearch(broadCatalog, 'om7').results[0].product.id).toBe(6025);
    expect(smartSearch(broadCatalog, 'larka1').results[0].product.id).toBe(5043);
    expect(smartSearch(broadCatalog, 'ninja 5').results[0].product.id).toBe(15);
    expect(smartSearch(broadCatalog, 'ym350').results[0].product.id).toBe(1);
    expect(smartSearch(broadCatalog, 'bkl400').results[0].product.id).toBe(3);
  });

  it('suggests similar IN-STOCK products when a searched product is unavailable or out of stock', () => {
    const mock = (id: number, name: string, category: string, price: number, inStock = true): Product => ({
      id,
      name,
      category,
      price,
      image: '/images/products/test.webp',
      gallery: [],
      stars: 5,
      inStock,
      desc: name,
      specs: [],
    });

    const testCat: Product[] = [
      mock(5120, 'Sony Cinema Line FX3', 'Appareil Photo', 39900, false), // OUT OF STOCK
      mock(5114, 'Sony Cinema Line FX30', 'Appareil Photo', 21900, true),
      mock(5119, 'Sony ILME-FX2', 'Appareil Photo', 29900, true),
      mock(5115, 'Sony Alpha 7 IV', 'Appareil Photo', 26900, true),
      mock(5155, 'Vanguard Trépied VESTA 233AP', 'Trépied', 990, true),
    ];

    // Case 1: Product exists in catalog but is OUT OF STOCK -> similarInStockProducts populated with Sony cameras (not tripod)
    const oosRes = smartSearch(testCat, 'sony fx3');
    expect(oosRes.results[0].product.id).toBe(5120);
    expect(oosRes.similarInStockProducts.length).toBeGreaterThan(0);
    expect(oosRes.similarInStockProducts.every((p) => p.inStock)).toBe(true);
    expect(oosRes.similarInStockProducts.map((p) => p.id)).toContain(5114);
    expect(oosRes.similarInStockProducts.map((p) => p.id)).not.toContain(5155);

    // Case 2: Product does NOT exist in catalog ("sony fx6") -> fallbackProducts suggests in-stock Sony cameras first
    const missingRes = smartSearch(testCat, 'sony fx6');
    expect(missingRes.totalCount).toBe(0);
    expect(missingRes.fallbackProducts.length).toBeGreaterThan(0);
    expect(missingRes.fallbackProducts[0].name.toLowerCase()).toContain('sony');
    expect(missingRes.fallbackProducts[0].inStock).toBe(true);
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
