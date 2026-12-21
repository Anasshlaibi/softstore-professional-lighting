import type { Product } from '../../App';

export interface LensVariantMeta {
  familyKey: string;
  familyTitle: string;
  mount: string;
  color: string;
  sensor?: string;
}

const MOUNT_ORDER = ['Sony E', 'Canon RF', 'Nikon Z', 'Fuji X', 'L Mount', 'Micro 4/3', 'Canon EF', 'PL'];
const COLOR_ORDER = ['Black', 'Titanium Gray', 'White', 'Silver', 'Purple'];

export const COLOR_LABELS_FR: Record<string, string> = {
  Black: 'Noir',
  'Titanium Gray': 'Gris Titane',
  White: 'Blanc',
  Silver: 'Argent',
  Purple: 'Violet',
};

function detectMount(name: string, explicitMount?: string): string | null {
  const source = `${explicitMount || ''} ${name}`.toLowerCase();
  if (/(eos-?r|\bcanon rf\b|\brf mount\b|\b\(rf\))/i.test(source)) return 'Canon RF';
  if (/(\bsony e\b|\(e mount\)|\be-?mount\b|\bsony \(e)/i.test(source)) return 'Sony E';
  if (/(\bfuji x\b|\bfx mount\b|\bfujifilm x\b|\bfuji \(fx)/i.test(source)) return 'Fuji X';
  if (/(\bnikon z\b|\(z mount\)|\bz-?mount\b|\bnikon \(z)/i.test(source)) return 'Nikon Z';
  if (/(\bl mount\b|panasonic\/leica\/sigma|leica l|\bl-?mount\b)/i.test(source)) return 'L Mount';
  if (/(micro 4\/3|\bm4\/?3\b|panasonic \/ om system|panasonic olympus)/i.test(source)) return 'Micro 4/3';
  if (/\bcanon ef\b|\bef mount\b/i.test(source) && !/nikon z|ef-nz/i.test(source)) return 'Canon EF';
  if (/(pl mount|\bmonture pl\b|\bpl\b)/i.test(source) && !/4-?en-?1|4-?in-?1|plus|plein|plan/i.test(source)) return 'PL';
  return null;
}

function detectColor(name: string): string {
  if (/titanium gray|gris titane/i.test(name)) return 'Titanium Gray';
  if (/\bwhite\b|\bblanc\b/i.test(name)) return 'White';
  if (/purple|violet/i.test(name)) return 'Purple';
  if (/silver|argent/i.test(name)) return 'Silver';
  return 'Black';
}

function isSevenArtisansLens(product: Product): boolean {
  if (product.id >= 1000 && product.id <= 1059) return true;
  if (product.id >= 1100 && product.id <= 1399) return true;
  const brand = (product.brand || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const cat = (product.category || '').toLowerCase();
  if (cat !== 'lenses' && !/objectif|cin[eé]ma|t\d|f\d/i.test(name)) return false;
  if (/adaptateur|adapter|bague|filtre|filter/i.test(name)) return false;
  return brand.includes('7artisan') || name.includes('7artisan');
}

/**
 * Extracts normalized family key, clean title, mount and color for any
 * multi-mount 7Artisans lens so all mounts collapse into 1 card & 1 product page.
 */
export function parseLensVariantMeta(product: Product): LensVariantMeta | null {
  if (!isSevenArtisansLens(product)) return null;
  const mount = detectMount(product.name, product.mount);
  if (!mount) return null;

  const color = detectColor(product.name);
  const id = product.id;

  // Explicit mapping for existing Supabase 7Artisans IDs (1000-1059)
  if (id >= 1000 && id <= 1003) {
    return { familyKey: '7artisans-spectrum-35mm-t2-0', familyTitle: '7Artisans Spectrum 35mm T2.0 Cinéma (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id >= 1004 && id <= 1007) {
    return { familyKey: '7artisans-spectrum-50mm-t2-0', familyTitle: '7Artisans Spectrum 50mm T2.0 Cinéma (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id === 1008) {
    return { familyKey: '7artisans-af-35mm-f1-4-apsc', familyTitle: '7Artisans AF 35mm F1.4 (APS-C)', mount, color, sensor: 'APS-C' };
  }
  if (id >= 1009 && id <= 1011) {
    return { familyKey: '7artisans-af-35mm-f1-8-apsc', familyTitle: '7Artisans AF 35mm F1.8 Lite (APS-C)', mount, color, sensor: 'APS-C' };
  }
  if (id >= 1012 && id <= 1014) {
    return { familyKey: '7artisans-af-50mm-f1-8-apsc', familyTitle: '7Artisans AF 50mm F1.8 Lite (APS-C)', mount, color, sensor: 'APS-C' };
  }
  if (id >= 1015 && id <= 1017) {
    return { familyKey: '7artisans-af-24mm-f1-8-ff', familyTitle: '7Artisans AF 24mm F1.8 (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id >= 1018 && id <= 1020) {
    return { familyKey: '7artisans-af-35mm-f1-8-ff', familyTitle: '7Artisans AF 35mm F1.8 (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id === 1021 || id === 1280 || id === 1281) {
    return { familyKey: '7artisans-af-40mm-f2-5-ff', familyTitle: '7Artisans AF 40mm F2.5 (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id >= 1022 && id <= 1024) {
    return { familyKey: '7artisans-af-50mm-f1-8-ff', familyTitle: '7Artisans AF 50mm F1.8 (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id >= 1025 && id <= 1027) {
    return { familyKey: '7artisans-af-135mm-f1-8-ff', familyTitle: '7Artisans AF 135mm F1.8 (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id >= 1028 && id <= 1031) {
    return { familyKey: '7artisans-35mm-f1-4-mk3-ff', familyTitle: '7Artisans 35mm F1.4 Mark III (Full Frame)', mount, color, sensor: 'Full Frame' };
  }
  if (id >= 1032 && id <= 1035) {
    return { familyKey: '7artisans-50mm-f1-2-apsc', familyTitle: '7Artisans 50mm F1.2 (APS-C)', mount, color, sensor: 'APS-C' };
  }
  if (id >= 1036 && id <= 1037) {
    return { familyKey: '7artisans-50mm-f1-8-apsc', familyTitle: '7Artisans 50mm F1.8 (APS-C)', mount, color, sensor: 'APS-C' };
  }
  if (id >= 1038 && id <= 1042) {
    return { familyKey: '7artisans-35mm-f1-4-apsc', familyTitle: '7Artisans 35mm F1.4 (APS-C)', mount, color, sensor: 'APS-C' };
  }
  if (id >= 1044 && id <= 1051) {
    return { familyKey: '7artisans-hope-10mm-t2-1', familyTitle: '7Artisans Hope 10mm T2.1 Cinéma (S35)', mount, color, sensor: 'S35 / APS-C' };
  }
  if (id >= 1052 && id <= 1059) {
    return { familyKey: '7artisans-hope-16mm-t2-1', familyTitle: '7Artisans Hope 16mm T2.1 Cinéma (S35)', mount, color, sensor: 'S35 / APS-C' };
  }

  // Dynamic grouping for new 7Artisans lenses (IDs 1100+) using normalized base title
  const rawBase = product.name
    .replace(/\s*\((?:Sony E|Fuji X|Canon RF|Canon EF|Nikon Z|L Mount|Micro 4\/3|EOS-R Mount|FX Mount|E Mount|Z Mount|PL Mount|PL|Black|Titanium Gray|White|Blanc|Noir|Gris Titane|Silver|Argent|Purple|Violet)[^)]*\)/gi, '')
    .replace(/\s*-\s*(?:Black|Titanium Gray|White|Blanc|Noir|Gris Titane|Silver|Argent|Purple|Violet)\b/gi, '')
    .replace(/\b(?:Sony E|Fuji X|Canon RF|Canon EF|Nikon Z|L Mount|Micro 4\/3|Panasonic\/Leica\/Sigma|Panasonic \/ OM System|EOS-R|PL Mount)\b/gi, '')
    .replace(/\s+PL\s*$/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s-]+$/, '')
    .trim();

  const familyKey = rawBase
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return { familyKey, familyTitle: rawBase, mount, color };
}

export interface ProductVariantOption {
  product: Product;
  meta: LensVariantMeta;
}

export function getVariantSiblings(product: Product, allProducts: Product[]): ProductVariantOption[] {
  const meta = parseLensVariantMeta(product);
  if (!meta) return [];

  const siblings: ProductVariantOption[] = [];
  for (const p of allProducts) {
    const pm = parseLensVariantMeta(p);
    if (pm && pm.familyKey === meta.familyKey) {
      siblings.push({ product: p, meta: pm });
    }
  }

  siblings.sort((a, b) => {
    const mA = MOUNT_ORDER.indexOf(a.meta.mount);
    const mB = MOUNT_ORDER.indexOf(b.meta.mount);
    if (mA !== mB) return (mA === -1 ? 99 : mA) - (mB === -1 ? 99 : mB);
    const cA = COLOR_ORDER.indexOf(a.meta.color);
    const cB = COLOR_ORDER.indexOf(b.meta.color);
    return (cA === -1 ? 99 : cA) - (cB === -1 ? 99 : cB);
  });

  return siblings;
}

export function getUniqueMounts(variants: ProductVariantOption[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of variants) {
    if (!seen.has(v.meta.mount)) {
      seen.add(v.meta.mount);
      out.push(v.meta.mount);
    }
  }
  return out;
}

export function getUniqueColors(variants: ProductVariantOption[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of variants) {
    if (!seen.has(v.meta.color)) {
      seen.add(v.meta.color);
      out.push(v.meta.color);
    }
  }
  return out;
}

/**
 * Returns a deduplicated list of products where multi-mount 7Artisans lens
 * families appear only ONCE (with the clean family title & mount count).
 * Keeps non-variant products untouched and preserves original order.
 */
export function deduplicateProductsByFamily(products: Product[], allProducts?: Product[]): Product[] {
  const source = allProducts || products;
  const familyVariantsCache = new Map<string, ProductVariantOption[]>();
  const seenFamilies = new Set<string>();
  const result: Product[] = [];

  for (const p of products) {
    const meta = parseLensVariantMeta(p);
    if (!meta) {
      result.push(p);
      continue;
    }
    if (seenFamilies.has(meta.familyKey)) {
      continue;
    }
    seenFamilies.add(meta.familyKey);

    let variants = familyVariantsCache.get(meta.familyKey);
    if (!variants) {
      variants = getVariantSiblings(p, source);
      familyVariantsCache.set(meta.familyKey, variants);
    }

    // Pick best representative: inStock first, then Black, then Sony E
    const preferred =
      variants.find((v) => v.product.inStock && v.meta.color === 'Black' && v.meta.mount === 'Sony E') ||
      variants.find((v) => v.product.inStock && v.meta.color === 'Black') ||
      variants.find((v) => v.product.inStock) ||
      variants[0];

    const rep = preferred ? preferred.product : p;
    const mounts = getUniqueMounts(variants);

    result.push({
      ...rep,
      name: meta.familyTitle,
      mount: mounts.length > 1 ? mounts.join(' · ') : meta.mount,
      variantCount: mounts.length,
      availableMounts: mounts,
    });
  }

  return result;
}
