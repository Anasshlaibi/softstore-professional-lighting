/**
 * GearShop.ma Smart Search Engine
 *
 * Client-side search index (~300 products) using Fuse.js + deterministic
 * domain-aware normalization, strict numeric/model matching, multilingual
 * FR/EN/Darija/Arabic synonyms, mount resolution, and e-commerce ranking.
 */

import Fuse from 'fuse.js';
import { Product } from '../../App';
import { extractProductAttributes } from '../utils/productMetadata';
import {
  KNOWN_TYPOS,
  MODEL_ALIASES,
  MOUNT_ALIASES,
  SEARCH_SYNONYMS,
} from './synonyms';

export type GearRole =
  | 'camera'
  | 'lens'
  | 'filter'
  | 'light'
  | 'tripod'
  | 'bag'
  | 'audio'
  | 'gimbal'
  | 'accessory';

export interface SearchHit {
  product: Product;
  score: number;
  matchTier: 'exact_model' | 'brand_model' | 'synonym' | 'fuzzy';
  brand: string;
  mount: string | null;
  role: GearRole;
}

export interface SuggestedFacet {
  value: string;
  label: string;
  count: number;
}

export interface SmartSearchResponse {
  query: string;
  correctedQuery: string;
  didYouMean: string | null;
  results: SearchHit[];
  totalCount: number;
  matchingCategories: SuggestedFacet[];
  matchingBrands: SuggestedFacet[];
  /** Populated when results is empty so the UI never displays a blank page */
  fallbackProducts: Product[];
  /** Populated when the top searched product is out of stock — suggests in-stock similar alternatives */
  similarInStockProducts: Product[];
  popularCategories: Array<{ label: string; category: string; count: number }>;
}

interface IndexedProduct {
  product: Product;
  nameNorm: string;
  nameTokens: string[];
  brand: string;
  brandNorm: string;
  mount: string | null;
  mountNorm: string;
  categoryNorm: string;
  role: GearRole;
  fullTextNorm: string;
  tokenSet: Set<string>;
  numberTokens: Set<string>;
  romanTokens: Set<string>;
  synonymCanonicals: Set<string>;
  fuseText: string;
}

export interface SearchIndex {
  items: IndexedProduct[];
  fuse: Fuse<IndexedProduct>;
  vocabulary: Set<string>;
  popularCategories: Array<{ label: string; category: string; count: number }>;
  productsRef: Product[];
  productsLength: number;
}

// ============================================================
// TEXT NORMALIZATION
// ============================================================

const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670]/g;

export function normalizeArabicText(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[\u0622\u0623\u0625]/g, '\u0627') // alef variants -> alef
    .replace(/\u0629/g, '\u0647') // taa marbuta -> haa
    .replace(/\u0649/g, '\u064A'); // alef maksura -> yaa
}

/**
 * Normalizes accents, capitals, spaces, dashes, decimal commas (f1,8 -> f1.8),
 * unit spacing (35 mm -> 35mm), and K&F variants (k&f / k f -> kf).
 */
export function normalizeText(raw: string): string {
  if (!raw) return '';
  let s = raw.toLowerCase();
  s = normalizeArabicText(s);
  // Strip Latin diacritics (trépied -> trepied, caméra -> camera)
  s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  // Normalize K&F variants
  s = s.replace(/\bk\s*&\s*f\b/g, 'kf');
  s = s.replace(/\bk\s+f\b/g, 'kf');
  // Normalize aperture/decimal commas & slashes: f/1,8 or f 1.8 or f1,8 -> f1.8; f/4g -> f4 g
  s = s.replace(/\b([ft])\s*\/?\s*(\d+)[,.](\d+)\b/g, '$1$2.$3');
  s = s.replace(/\bf\s*\/?\s*(\d+(?:\.\d+)?)\s*g\b/g, 'f$1 g');
  // Normalize standalone decimal commas: 2,8 -> 2.8
  s = s.replace(/(\d+),(\d+)/g, '$1.$2');
  // Normalize focal/diameter unit spacing: "35 mm" -> "35mm", "82 mm" -> "82mm"
  s = s.replace(/\b(\d+(?:\.\d+)?)\s+mm\b/g, '$1mm');
  // Fix known catalog glued typos ("photomf-r76" -> "photo mf-r76")
  s = s.replace(/\bphotomf\b/g, 'photo mf');
  // Keep alphanumeric, dots inside numbers/apertures, hyphens in ranges, Arabic, spaces
  s = s.replace(/[^a-z0-9.\u0600-\u06FF\s-]/g, ' ');
  // Replace hyphens not between two digits (keep 24-70, 28-70, 16-50, nd2-32) with spaces
  s = s.replace(/(?<!\d)-|-(?!\d)/g, ' ');
  // Remove trailing/isolated dots
  s = s.replace(/(?<!\d)\.(?!\d)/g, ' ');
  // Split glued lens/mount prefixes: "af35mm" -> "af 35mm", "rf24-50" -> "rf 24-50", "e35mm" -> "e 35mm", "fe50mm" -> "fe 50mm"
  s = s.replace(/\b(af|fe|rf|ef|e)(\d+(?:-\d+)?mm)\b/g, '$1 $2');
  s = s.replace(/\b(rf|ef|fe)(\d+-\d+)\b/g, '$1 $2');
  // Normalize common zoom ranges typed with a space ("24 70" -> "24-70", "70 200" -> "70-200")
  s = s.replace(
    /\b(10 20|12 24|14 30|15 35|16 35|16 50|16 55|18 45|18 55|18 105|18 135|18 150|24 50|24 70|24 105|24 120|24 200|28 70|28 75|70 200|100 400|100 500)(mm)?\b/g,
    (_, pair: string, mm?: string) => `${pair.replace(' ', '-')}${mm || ''}`
  );
  // Collapse whitespace
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

// Precompute sorted model aliases (longest keys first)
const SORTED_MODEL_ALIASES = Object.entries(MODEL_ALIASES)
  .map(([k, v]) => [normalizeText(k), normalizeText(v)] as const)
  .sort((a, b) => b[0].length - a[0].length);

export function expandModelAliases(normText: string): string {
  let out = ` ${normText} `;
  for (const [alias, target] of SORTED_MODEL_ALIASES) {
    if (!alias) continue;
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<=\\s)${escaped}(?=\\s)`, 'g');
    if (re.test(out)) {
      out = out.replace(re, target);
    }
  }
  return out.trim().replace(/\s+/g, ' ');
}

// Build fast lookup maps from editable synonyms file
const TERM_TO_CANONICALS = new Map<string, Set<string>>();
const CANONICAL_TO_TERMS = new Map<string, string[]>();

for (const group of SEARCH_SYNONYMS) {
  const canon = normalizeText(group.canonical);
  const normTerms = group.terms.map(normalizeText).filter(Boolean);
  CANONICAL_TO_TERMS.set(canon, normTerms);
  for (const term of normTerms) {
    if (!TERM_TO_CANONICALS.has(term)) {
      TERM_TO_CANONICALS.set(term, new Set());
    }
    TERM_TO_CANONICALS.get(term)!.add(canon);
  }
}

const SORTED_MOUNT_PATTERNS = Object.values(MOUNT_ALIASES)
  .flatMap((m) =>
    m.patterns.map((p) => ({
      pattern: normalizeText(p),
      canonical: normalizeText(m.canonical),
      label: m.label,
    }))
  )
  .sort((a, b) => b.pattern.length - a.pattern.length);

// ============================================================
// PRODUCT ROLE & ATTRIBUTE EXTRACTION
// ============================================================

export function detectGearRole(product: Product): GearRole {
  const nameL = normalizeText(product.name);
  const catL = normalizeText(product.category);
  const attrs = extractProductAttributes(product);

  // Accessories/consumables MUST be caught BEFORE camera/lens so cages, batteries,
  // films, bags, cases, frames, sticks, and adapters never masquerade as primary cameras or lenses!
  if (
    /\b(cage|rig|poignee|handle|support|plate|clamp|smallrig|lens cap|utility frame|cold shoe|selfie stick|perche|ventouse|strap|matte box|viseur|porte cles|keychain|kit de remplacement|camera case|carry case|declencheur|trigger|parapluie|reflecteur)\b/.test(nameL) ||
    catL.includes('cage') ||
    catL.includes('support')
  ) {
    return 'accessory';
  }
  if (
    /\b(batterie|battery|chargeur|charger|lecteur|np f|v mount|vmount|carte memoire|sd card|cfexpress|microsd)\b/.test(nameL) ||
    catL.includes('batterie') ||
    catL.includes('carte')
  ) {
    return 'accessory';
  }
  if (
    /\b(film|papier|paper|feuille|feuilles|recharge|pellicule)\b/.test(nameL) ||
    catL.includes('papier') ||
    catL.includes('film')
  ) {
    return 'accessory';
  }
  if (
    /\b(adapter|adaptateur|bague|step up|step down|ftz|teleconvertisseur)\b/.test(nameL) ||
    attrs.product_type === 'adapter'
  ) {
    return 'accessory';
  }
  if (
    /\b(trepied|tripod|monopode|monopod)\b/.test(nameL) ||
    catL.includes('trepied')
  ) {
    return 'tripod';
  }
  if (
    /\b(sac|valise|trolley|backpack|housse|etui|bandouliere)\b/.test(nameL) ||
    catL.includes('sac') ||
    catL.includes('valise')
  ) {
    return 'bag';
  }
  if (
    /\b(filtre|filter|vnd|black mist|black diffusion|cpl|mc uv|nd2|nd4|nd8|nd32|nd64|nd1000)\b/.test(nameL) ||
    attrs.product_type === 'filter'
  ) {
    return 'filter';
  }
  if (
    /\b(stabilisateur|gimbal|ronin|rs3|rs4|flow 2|flow|osmo mobile)\b/.test(nameL) ||
    catL.includes('stabilisateur')
  ) {
    return 'gimbal';
  }
  if (
    /\b(micro|microphone|mic|intercom|casque|lark|wireless go|solidcom)\b/.test(nameL) ||
    catL.includes('micro') ||
    catL.includes('audio') ||
    catL.includes('casque') ||
    attrs.product_type === 'audio'
  ) {
    return 'audio';
  }
  if (
    /\b(flash|softbox|projecteur|led|tube lumineux|spotlight|panel|panneau|anneau lumineux|litemons|godox|sl60|vl300|ym 350|yb 300r|yb 100r|bkl 400bi|bkl400|y300s|s100w|p 60s|p 500)\b/.test(nameL) ||
    catL.includes('flash') ||
    catL.includes('lumiere') ||
    catL.includes('eclairage') ||
    catL.includes('studio') ||
    catL.includes('portable') ||
    catL.includes('tube led') ||
    attrs.product_type === 'light'
  ) {
    return 'light';
  }
  // Check camera BEFORE lens because camera kits often include "Kit + Objectif 28-70mm"
  if (
    catL.includes('appareil photo') ||
    catL.includes('camera') ||
    /\b(alpha 7|alpha 6700|alpha 6600|alpha 6400|6400k|a7s|fx2|fx3|fx30|fx5|fx6|zv e|eos r|r5 c|c50|2000d|powershot|g7 x|v10|camescope|xa60|xa65|xa70|xa75|nikon z\d|nikon zr|coolpix|p950|p1100|osmo pocket|pocket 3|pocket 4|instax|pixpro|dc5200|dc8200|x5|x4|ace pro|go 3s|go ultra|luna ultra|link 2|hero|gopro|lumix|boitier)\b/.test(nameL) ||
    attrs.product_type === 'camera'
  ) {
    return 'camera';
  }
  if (
    catL.includes('lenses') ||
    catL.includes('objectif') ||
    /\b(nikkor|tamron|7artisans|fe \d+mm|rf \d+mm|rf s \d+mm|\d+mm\s+[ft]\d)\b/.test(nameL) ||
    attrs.product_type === 'lens'
  ) {
    return 'lens';
  }

  return 'accessory';
}

function detectMountCanonical(product: Product, nameNorm: string): string | null {
  const attrs = extractProductAttributes(product);
  const rawMount = normalizeText(`${product.mount || ''} ${attrs.mount || ''} ${nameNorm}`);
  for (const entry of SORTED_MOUNT_PATTERNS) {
    const escaped = entry.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?<=^|\\s)${escaped}(?=$|\\s)`).test(rawMount)) {
      return entry.canonical;
    }
  }
  return null;
}

function extractNumbers(tokens: string[]): Set<string> {
  const nums = new Set<string>();
  for (const t of tokens) {
    // Focal/diameter: 35mm, 50mm, 82mm -> store both "35mm" and "35"
    const mmMatch = t.match(/^(\d+(?:\.\d+)?)mm$/);
    if (mmMatch) {
      nums.add(t);
      nums.add(mmMatch[1]);
      continue;
    }
    // Zoom range: 24-70mm or 24-70 -> store "24-70" (NOT individual 24 or 70 as prime match)
    const rangeMatch = t.match(/^(\d+-\d+)(?:mm)?$/);
    if (rangeMatch) {
      nums.add(rangeMatch[1]);
      nums.add(`${rangeMatch[1]}mm`);
      continue;
    }
    // Standalone integer (like 12, 3, 4, 82, 50, 7, 35)
    if (/^\d+$/.test(t)) {
      nums.add(t);
    }
  }
  return nums;
}

const ROMAN_SET = new Set(['ii', 'iii', 'iv', 'v']);

function extractRomans(tokens: string[]): Set<string> {
  const romans = new Set<string>();
  for (const t of tokens) {
    if (ROMAN_SET.has(t)) romans.add(t);
  }
  return romans;
}

// ============================================================
// LEVENSHTEIN & TYPO CORRECTION
// ============================================================

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  if (Math.abs(al - bl) > 2) return 3;

  const prev = new Array<number>(bl + 1);
  const curr = new Array<number>(bl + 1);
  for (let j = 0; j <= bl; j++) prev[j] = j;

  for (let i = 1; i <= al; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    let rowMin = curr[0];
    for (let j = 1; j <= bl; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > 2) return 3;
    for (let j = 0; j <= bl; j++) prev[j] = curr[j];
  }
  return prev[bl];
}

function isStrictNumericOrCode(token: string): boolean {
  if (/^\d+(?:\.\d+)?(?:mm)?$/.test(token)) return true;
  if (/^\d+-\d+(?:mm)?$/.test(token)) return true;
  if (/^[ft]\d+(?:\.\d+)?$/.test(token)) return true;
  if (ROMAN_SET.has(token)) return true;
  if (/^[a-z]{1,2}\d{1,3}[a-z]?$/.test(token)) return true; // e.g., r6, z50, a7, fx3, nd82
  return false;
}

// ============================================================
// INDEX BUILDER (MEMOIZED)
// ============================================================

let cachedIndex: SearchIndex | null = null;

export function getOrBuildSearchIndex(products: Product[]): SearchIndex {
  if (
    cachedIndex &&
    cachedIndex.productsRef === products &&
    cachedIndex.productsLength === products.length
  ) {
    return cachedIndex;
  }

  const vocabulary = new Set<string>();
  const categoryCounts = new Map<string, number>();

  // Add synonym terms to vocabulary for typo correction
  for (const group of SEARCH_SYNONYMS) {
    for (const term of group.terms) {
      const nt = normalizeText(term);
      if (nt && !nt.includes(' ') && nt.length >= 3) {
        vocabulary.add(nt);
      }
    }
  }

  const items: IndexedProduct[] = products.map((product) => {
    const attrs = extractProductAttributes(product);
    const brand = attrs.brand && attrs.brand !== 'Équipement Pro' ? attrs.brand : '';
    const brandNorm = normalizeText(brand);
    const nameNorm = expandModelAliases(normalizeText(product.name));
    const categoryNorm = normalizeText(product.category);
    const mountNorm = detectMountCanonical(product, nameNorm) || '';
    const role = detectGearRole(product);

    const aliasText = Array.isArray(product.search_aliases)
      ? product.search_aliases.map(normalizeText).join(' ')
      : '';
    const specsText = Array.isArray(product.specs)
      ? product.specs.map(normalizeText).join(' ')
      : '';
    const descNorm = normalizeText(product.desc || '').slice(0, 320);

    const baseNameTokens = nameNorm.split(' ').filter(Boolean);
    // Universal model-code stem extraction:
    // "ad200pro" -> also index "ad200", "v860iii" -> "v860", "ml100bi" -> "ml100",
    // "la300r" -> "la300", "lc500r" -> "lc500", "sk300iii" -> "sk300", "bkl400bi" -> "bkl400", "v1pro" -> "v1"
    const derivedModelStems: string[] = [];
    for (const nt of baseNameTokens) {
      const m = nt.match(/^([a-z]{1,3}\d{1,4})(pro|bi|bm|iii|ii|r|d|w|s|k|v|c|a|m|h|t|g)$/);
      if (m && m[1].length >= 2) {
        derivedModelStems.push(m[1]);
      }
      // Also split glued number+color/unit like "21gris" -> "21", "gris"
      const numWord = nt.match(/^(\d{2,4})([a-z]{3,})$/);
      if (numWord && numWord[2] !== 'mm' && numWord[2] !== 'gb' && numWord[2] !== 'cm') {
        derivedModelStems.push(numWord[1], numWord[2]);
      }
    }
    const nameTokens = Array.from(new Set([...baseNameTokens, ...derivedModelStems]));
    const coreText = `${nameNorm} ${derivedModelStems.join(' ')} ${brandNorm} ${mountNorm} ${categoryNorm} ${aliasText}`.trim();
    const fullTextNorm = `${coreText} ${specsText} ${descNorm}`.trim();

    const tokenSet = new Set<string>(coreText.split(' ').filter(Boolean));
    // Add role canonical synonyms so "objectif" matches lenses, "trepied" matches tripods, etc.
    const synonymCanonicals = new Set<string>();
    const roleToCanonical: Record<GearRole, string | null> = {
      camera: 'camera',
      lens: 'objectif',
      filter: 'filtre',
      light: 'eclairage',
      tripod: 'trepied',
      bag: 'sac',
      audio: 'micro',
      gimbal: 'stabilisateur',
      accessory: null,
    };
    const roleCanon = roleToCanonical[role];
    if (roleCanon) synonymCanonicals.add(roleCanon);

    // Check which synonym groups match this product's name/category
    for (const [term, canonSet] of TERM_TO_CANONICALS.entries()) {
      if (
        (term.includes(' ') && coreText.includes(term)) ||
        (!term.includes(' ') && tokenSet.has(term))
      ) {
        canonSet.forEach((c) => synonymCanonicals.add(c));
      }
    }

    // Add all synonym terms of matched canonicals to tokenSet & vocabulary
    for (const canon of synonymCanonicals) {
      tokenSet.add(canon);
    }

    // Populate vocabulary with clean alphabetic/brand tokens from name & brand
    for (const tok of [...nameTokens, ...brandNorm.split(' ')]) {
      if (tok && tok.length >= 3 && !isStrictNumericOrCode(tok)) {
        vocabulary.add(tok);
      }
    }

    // Also add "7artisans" explicitly if brand is 7Artisans
    if (brandNorm) {
      brandNorm.split(' ').forEach((bt) => {
        if (bt) {
          tokenSet.add(bt);
          if (bt.length >= 3) vocabulary.add(bt);
        }
      });
    }

    // Extract strict numbers from name + specs (prioritizing name)
    const numberTokens = extractNumbers(nameTokens);
    const romanTokens = extractRomans(nameTokens);

    // Count categories for popular categories fallback
    const catLabel = product.category || 'Accessoires';
    categoryCounts.set(catLabel, (categoryCounts.get(catLabel) || 0) + 1);

    const mountObj = mountNorm ? MOUNT_ALIASES[mountNorm] : undefined;

    return {
      product,
      nameNorm,
      nameTokens,
      brand: brand || 'GearShop',
      brandNorm,
      mount: mountObj ? mountObj.label : attrs.mount || null,
      mountNorm,
      categoryNorm,
      role,
      fullTextNorm,
      tokenSet,
      numberTokens,
      romanTokens,
      synonymCanonicals,
      fuseText: `${nameNorm} ${brandNorm} ${mountNorm} ${categoryNorm} ${Array.from(synonymCanonicals).join(' ')}`,
    };
  });

  const fuse = new Fuse(items, {
    keys: [
      { name: 'nameNorm', weight: 0.55 },
      { name: 'brandNorm', weight: 0.2 },
      { name: 'fuseText', weight: 0.25 },
    ],
    threshold: 0.34,
    ignoreLocation: true,
    minMatchCharLength: 3,
    includeScore: true,
  });

  const popularCategories = [
    { label: 'Appareils Photo', category: 'Appareils Photo' },
    { label: 'Objectifs', category: 'Objectifs' },
    { label: 'Éclairage & Flash', category: 'Éclairage & Flash' },
    { label: 'Filtres', category: 'Filtres' },
    { label: 'Stabilisateurs & Trépieds', category: 'Stabilisateurs & Trépieds' },
    { label: 'Audio & Micros', category: 'Audio & Micros' },
    { label: 'Sacs & Accessoires', category: 'Sacs & Accessoires' },
  ].map((c) => ({
    ...c,
    count: items.filter((it) => {
      if (c.category === 'Appareils Photo') return it.role === 'camera';
      if (c.category === 'Objectifs') return it.role === 'lens';
      if (c.category === 'Éclairage & Flash') return it.role === 'light';
      if (c.category === 'Filtres') return it.role === 'filter';
      if (c.category === 'Stabilisateurs & Trépieds') return it.role === 'gimbal' || it.role === 'tripod';
      if (c.category === 'Audio & Micros') return it.role === 'audio';
      return it.role === 'bag' || it.role === 'accessory';
    }).length,
  }));

  cachedIndex = {
    items,
    fuse,
    vocabulary,
    popularCategories,
    productsRef: products,
    productsLength: products.length,
  };

  return cachedIndex;
}

// ============================================================
// QUERY ANALYSIS & TYPO RESOLUTION
// ============================================================

interface ParsedQuery {
  raw: string;
  normalized: string;
  correctedDisplay: string;
  wasTypoCorrected: boolean;
  tokens: string[];
  queryNumbers: Set<string>;
  queryRomans: Set<string>;
  queryMounts: Set<string>;
  querySynonymCanonicals: Set<string>;
  intendedRoles: Set<GearRole>;
  isCameraQuery: boolean;
  isLensQuery: boolean;
}

const STOP_WORDS = new Set(['de', 'du', 'des', 'le', 'la', 'les', 'un', 'une', 'pour', 'avec', 'en', 'et', 'a', 'au', 'aux', 'for', 'with', 'the', 'and', 'in']);

// Abbreviations that are valid shorthands (should NOT trigger "Did you mean?" banner)
const VALID_SHORTHANDS = new Set(['kf', 'fuji', 'mic', 'nd', 'vnd', 'cpl', 'af', 'ff', 'm43', 'mft', 'stab', 'led', 'trepied', 'eclairage', 'camera', 'boitier', 'objectif', 'filtre', 'sac', 'micro', 'flash', 'instax']);

function analyzeQuery(rawQuery: string, vocabulary: Set<string>): ParsedQuery {
  const baseNorm = normalizeText(rawQuery);
  const rawTokens = baseNorm.split(' ').filter(Boolean);

  let wasTypoCorrected = false;
  const correctedTokens: string[] = [];
  const displayTokens: string[] = [];

  for (const tok of rawTokens) {
    // 1. Check explicit typo dictionary first
    if (KNOWN_TYPOS[tok]) {
      const replacement = normalizeText(KNOWN_TYPOS[tok]);
      correctedTokens.push(...replacement.split(' ').filter(Boolean));
      displayTokens.push(KNOWN_TYPOS[tok]);
      if (!VALID_SHORTHANDS.has(tok) && replacement !== tok) {
        wasTypoCorrected = true;
      }
      continue;
    }

    // 2. Keep strict numbers, model codes, stop words, Arabic words, and already-known vocab untouched
    if (
      tok.length < 4 ||
      isStrictNumericOrCode(tok) ||
      STOP_WORDS.has(tok) ||
      /[\u0600-\u06FF]/.test(tok) ||
      vocabulary.has(tok) ||
      TERM_TO_CANONICALS.has(tok)
    ) {
      correctedTokens.push(tok);
      displayTokens.push(tok);
      continue;
    }

    // 3. Fuzzy vocabulary lookup (Levenshtein <= 1 for 4-5 chars, <= 2 for >= 6 chars)
    const maxDist = tok.length >= 6 ? 2 : 1;
    let bestWord: string | null = null;
    let bestDist = maxDist + 1;

    for (const vocabWord of vocabulary) {
      if (Math.abs(vocabWord.length - tok.length) > maxDist) continue;
      // Require same first letter for short words (<= 5 chars) to prevent wild swaps
      if (tok.length <= 5 && vocabWord[0] !== tok[0]) continue;
      const d = levenshtein(tok, vocabWord);
      if (d < bestDist) {
        bestDist = d;
        bestWord = vocabWord;
        if (d === 1) break;
      }
    }

    if (bestWord && bestDist <= maxDist) {
      correctedTokens.push(bestWord);
      displayTokens.push(bestWord);
      wasTypoCorrected = true;
    } else {
      correctedTokens.push(tok);
      displayTokens.push(tok);
    }
  }

  // Apply model aliases AFTER typo correction (so "sonny a7 iv" -> "sony alpha 7 iv", "a7m4" -> "alpha 7 iv")
  const correctedJoined = correctedTokens.join(' ');
  const expanded = expandModelAliases(correctedJoined);
  const finalTokens = expanded
    .split(' ')
    .filter((t) => Boolean(t) && !STOP_WORDS.has(t));

  // Detect mounts in expanded query
  const queryMounts = new Set<string>();
  for (const entry of SORTED_MOUNT_PATTERNS) {
    const escaped = entry.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?<=^|\\s)${escaped}(?=$|\\s)`).test(expanded)) {
      queryMounts.add(entry.canonical);
    }
  }

  // Detect synonym canonicals (both multi-word phrases like "appareil photo" and single tokens)
  const querySynonymCanonicals = new Set<string>();
  for (const [term, canonSet] of TERM_TO_CANONICALS.entries()) {
    if (term.includes(' ')) {
      if (` ${expanded} `.includes(` ${term} `)) {
        canonSet.forEach((c) => querySynonymCanonicals.add(c));
      }
    } else if (finalTokens.includes(term)) {
      canonSet.forEach((c) => querySynonymCanonicals.add(c));
    }
  }

  // Detect intended gear roles
  const intendedRoles = new Set<GearRole>();
  if (querySynonymCanonicals.has('camera') || querySynonymCanonicals.has('instax')) intendedRoles.add('camera');
  if (querySynonymCanonicals.has('objectif')) intendedRoles.add('lens');
  if (querySynonymCanonicals.has('filtre')) intendedRoles.add('filter');
  if (querySynonymCanonicals.has('eclairage') || querySynonymCanonicals.has('flash')) intendedRoles.add('light');
  if (querySynonymCanonicals.has('trepied')) intendedRoles.add('tripod');
  if (querySynonymCanonicals.has('sac')) intendedRoles.add('bag');
  if (querySynonymCanonicals.has('micro')) intendedRoles.add('audio');
  if (querySynonymCanonicals.has('stabilisateur')) intendedRoles.add('gimbal');
  if (
    querySynonymCanonicals.has('cage') ||
    querySynonymCanonicals.has('batterie') ||
    querySynonymCanonicals.has('carte memoire') ||
    querySynonymCanonicals.has('adaptateur') ||
    querySynonymCanonicals.has('film')
  ) {
    intendedRoles.add('accessory');
  }

  // Camera model detection even when user doesn't type "camera"
  const hasCameraModelSignal =
    /\b(alpha 7|alpha 6700|alpha 6600|alpha 6400|6400k|a7s|a7r|a7c|fx|fx2|fx3|fx30|fx5|fx6|ilme|zv e|eos r|r5|r6|r8|r50|r10|r100|c50|2000d|g7 x|powershot|v10|xa60|xa65|xa70|xa75|nikon zr|z30|z50|z5|z6|z7|z8|z9|coolpix|p950|p1100|pocket 3|pocket 4|instax|mini 11|mini 12|mini 41|mini evo|wide 400|pixpro|dc5200|dc8200|x5|x4|ace pro|go 3s|go ultra|luna ultra|link 2|gopro)\b/.test(
      expanded
    );
  const isAccessoryExplicit =
    intendedRoles.has('accessory') ||
    intendedRoles.has('bag') ||
    intendedRoles.has('tripod') ||
    intendedRoles.has('filter') ||
    intendedRoles.has('light') ||
    intendedRoles.has('lens') ||
    intendedRoles.has('audio') ||
    intendedRoles.has('gimbal');

  const isCameraQuery =
    intendedRoles.has('camera') || (hasCameraModelSignal && !isAccessoryExplicit);
  const isLensQuery = intendedRoles.has('lens') || /\b\d+mm\b/.test(expanded) && !intendedRoles.has('filter');

  const queryNumbers = extractNumbers(finalTokens);
  const queryRomans = extractRomans(finalTokens);

  return {
    raw: rawQuery,
    normalized: expanded,
    correctedDisplay: displayTokens.join(' '),
    wasTypoCorrected,
    tokens: finalTokens,
    queryNumbers,
    queryRomans,
    queryMounts,
    querySynonymCanonicals,
    intendedRoles,
    isCameraQuery,
    isLensQuery,
  };
}

// ============================================================
// SCORING & STRICT MATCHING
// ============================================================

function tokenMatchesItem(
  tok: string,
  item: IndexedProduct,
  pq: ParsedQuery
): 'exact_name' | 'exact_meta' | 'synonym' | 'prefix' | 'fuzzy' | null {
  // 1. Strict numeric & zoom-range token handling (e.g., "35mm", "24-70", "82", "50", "12", "3")
  if (/^\d+-\d+(?:mm)?$/.test(tok)) {
    const bare = tok.replace(/mm$/, '');
    if (item.numberTokens.has(tok) || item.numberTokens.has(bare) || item.numberTokens.has(`${bare}mm`)) {
      return 'exact_name';
    }
    return null;
  }

  if (/^\d+(?:\.\d+)?mm$/.test(tok)) {
    const bare = tok.replace(/mm$/, '');
    // Must match exact focal/diameter number (e.g. "35mm" must NOT match "50mm")
    if (item.numberTokens.has(tok)) return 'exact_name';
    if (item.nameTokens.includes(tok) || item.nameTokens.includes(bare)) return 'exact_name';
    // Check specs for diameter like "Diamètre: 82mm"
    if (new RegExp(`(?<!\\d)${bare}\\s*mm\\b`).test(item.fullTextNorm)) return 'exact_meta';
    return null;
  }

  if (/^\d+$/.test(tok)) {
    // Bare number (e.g., "82" in "filtre nd 82", "50" in "objectif nikon z 50", "12" in "instax mini 12", "3" in "osmo pocket 3")
    if (item.numberTokens.has(tok) || item.numberTokens.has(`${tok}mm`)) return 'exact_name';
    if (item.nameTokens.includes(tok)) return 'exact_name';
    if (new RegExp(`(?<!\\d)${tok}(?:mm)?(?!\\d)`).test(item.fullTextNorm)) return 'exact_meta';
    return null;
  }

  // 2. Strict Roman numeral handling (iv != iii != ii != v)
  if (ROMAN_SET.has(tok)) {
    if (item.romanTokens.has(tok)) return 'exact_name';
    return null;
  }

  // 3. Direct exact token match in product name
  if (item.nameTokens.includes(tok)) return 'exact_name';

  // 4. Direct exact token match in brand/mount/category/aliases
  if (item.tokenSet.has(tok)) return 'exact_meta';

  // 5. Synonym expansion match
  const canons = TERM_TO_CANONICALS.get(tok);
  if (canons) {
    for (const c of canons) {
      if (item.synonymCanonicals.has(c)) return 'synonym';
    }
  }

  // 6. Prefix match:
  //    - Pure alphabetic 2+ char model/series prefixes (e.g. "fx" -> "fx3"/"fx30"/"fx2", "son" -> "sony", "obj" -> "objectif")
  //    - Model code + single letter variant suffix (e.g. "6400" -> "6400k", "fx3" -> "fx3a"), NEVER matching extra digits ("fx3" != "fx30")
  if (tok.length >= 2 && /^[a-z]+$/.test(tok)) {
    for (const nt of item.nameTokens) {
      if (nt.startsWith(tok)) return 'prefix';
    }
    if (tok.length >= 3 && item.brandNorm && item.brandNorm.startsWith(tok)) return 'prefix';
  } else if (tok.length >= 3 && /^[a-z0-9]+$/.test(tok) && !tok.endsWith('mm')) {
    for (const nt of item.nameTokens) {
      if (nt.startsWith(tok) && nt.length === tok.length + 1 && /[a-z]$/.test(nt)) {
        return 'exact_name';
      }
    }
  }

  // 7. Full text substring for descriptors like "nd", "vnd", "ttl", "macro", "rgb", "4k", "f1.8"
  if (tok.length >= 2 && new RegExp(`(?<=^|\\s)${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|\\s)`).test(item.fullTextNorm)) {
    return 'exact_meta';
  }

  // 8. Soft fuzzy match for longer alphabetic words (distance 1)
  if (tok.length >= 5 && !isStrictNumericOrCode(tok) && !/[\u0600-\u06FF]/.test(tok)) {
    for (const nt of item.nameTokens) {
      if (nt.length >= 5 && Math.abs(nt.length - tok.length) <= 1 && levenshtein(tok, nt) <= 1) {
        return 'fuzzy';
      }
    }
  }

  // 9. Handle multi-word mount token like "e" or "z" or "rf" when part of a detected mount
  if (pq.queryMounts.size > 0 && (tok === 'e' || tok === 'z' || tok === 'rf' || tok === 'x' || tok === 'l' || tok === 'mount' || tok === 'monture')) {
    for (const qm of pq.queryMounts) {
      if (item.mountNorm === qm) return 'exact_meta';
    }
  }

  return null;
}

function scoreItem(item: IndexedProduct, pq: ParsedQuery): SearchHit | null {
  if (pq.tokens.length === 0) return null;

  // Ignore pure mount helper word "mount" / "monture" when counting required matches if mount matched
  const meaningfulTokens = pq.tokens.filter(
    (t) => !(t === 'mount' || t === 'monture') || pq.tokens.length === 1
  );

  // Deduplicate tokens while preserving order
  const uniqueTokens = Array.from(new Set(meaningfulTokens));
  if (uniqueTokens.length === 0) return null;

  let exactNameHits = 0;
  let exactMetaHits = 0;
  let synonymHits = 0;
  let prefixHits = 0;
  let fuzzyHits = 0;
  let matchedCount = 0;

  // Strict check: if query has a Roman numeral (iv, iii, ii, v), product MUST contain that exact Roman numeral
  for (const r of pq.queryRomans) {
    if (!item.romanTokens.has(r)) {
      return null;
    }
  }

  // Strict check: if query has a focal/diameter or model number (35mm, 82, 50, 12, 3),
  // require it to match in the product's title numbers (or explicit mm spec), never loose digits in descriptions!
  for (const qn of pq.queryNumbers) {
    // Skip the bare number if its mm variant is already checked
    if (!qn.endsWith('mm') && pq.queryNumbers.has(`${qn}mm`)) continue;
    const bare = qn.replace(/mm$/, '');
    const hasExactNum =
      item.numberTokens.has(qn) ||
      item.numberTokens.has(bare) ||
      item.numberTokens.has(`${bare}mm`) ||
      (bare.length >= 2 && new RegExp(`(?<!\\d)${bare}\\s*mm\\b`).test(item.fullTextNorm));
    if (!hasExactNum) {
      return null;
    }
  }

  for (const tok of uniqueTokens) {
    const res = tokenMatchesItem(tok, item, pq);
    if (!res) continue;
    matchedCount++;
    if (res === 'exact_name') exactNameHits++;
    else if (res === 'exact_meta') exactMetaHits++;
    else if (res === 'synonym') synonymHits++;
    else if (res === 'prefix') prefixHits++;
    else if (res === 'fuzzy') fuzzyHits++;
  }

  // Require ALL meaningful tokens to match (for 1-3 tokens), or at least n-1 for long 4+ token queries
  const requiredMatches =
    uniqueTokens.length <= 3 ? uniqueTokens.length : Math.max(3, uniqueTokens.length - 1);

  if (matchedCount < requiredMatches) {
    return null;
  }

  // If user specified a mount (e.g. "sony e", "nikon z", "canon rf"), require mount match when item has a mount
  if (pq.queryMounts.size > 0 && item.mountNorm) {
    let mountOk = false;
    for (const qm of pq.queryMounts) {
      if (item.mountNorm === qm) mountOk = true;
    }
    if (!mountOk) return null;
  }

  // ---- SCORING (STEP 3 RANKING) ----
  let score = 0;
  const allMatched = matchedCount === uniqueTokens.length;

  // Base token score
  score += exactNameHits * 35;
  score += exactMetaHits * 24;
  score += synonymHits * 20;
  score += prefixHits * 15;
  score += fuzzyHits * 10;

  if (allMatched) score += 40;

  // 1. Exact phrase / exact model match bonus
  // Handles BOTH contiguous ("Sony Alpha 7 IV") AND marketing-word-separated ("Sony Cinema Line FX3" for "sony fx3")
  const fullPhraseInName = ` ${item.nameNorm} `.includes(` ${pq.normalized} `);
  const allExactInName = exactNameHits === uniqueTokens.length;
  const hasStrictModelCode = uniqueTokens.some((t) => /^[a-z]{1,2}\d{1,4}[a-z]?$/.test(t) || /^\d{4}[a-z]?$/.test(t));

  if (item.nameNorm === pq.normalized) {
    score += 180; // Pure exact title match (e.g. "Nikon ZR", "Sony Alpha 7 IV")
  } else if (fullPhraseInName) {
    // Shorter names containing the exact phrase rank closer to pure model (e.g. "Sony Alpha 7 IV" > "Sony Alpha 7 IV Kit...")
    const lengthBonus = Math.max(0, 40 - Math.max(0, item.nameNorm.length - pq.normalized.length));
    score += 115 + lengthBonus;
  } else if (allExactInName && (hasStrictModelCode || uniqueTokens.length >= 2)) {
    // Every query token is an exact token in the product title (e.g. "sony fx3" -> "Sony Cinema Line FX3")
    const lengthBonus = Math.max(0, 35 - Math.max(0, item.nameNorm.length - pq.normalized.length));
    score += 105 + lengthBonus;
  } else if (item.nameNorm.startsWith(uniqueTokens[0])) {
    score += 20;
  }

  // Exact model-code boost in title (ensures "fx3" puts Sony Cinema Line FX3 way ahead of lenses/accessories)
  if (hasStrictModelCode) {
    for (const tok of uniqueTokens) {
      if (/^[a-z]{1,2}\d{1,4}[a-z]?$/.test(tok) && item.nameTokens.includes(tok)) {
        score += 45;
      }
    }
  }

  // 2. Mount exact bonus
  if (pq.queryMounts.size > 0 && item.mountNorm && pq.queryMounts.has(item.mountNorm)) {
    score += 35;
  }

  // 3. Brand match bonus
  if (item.brandNorm && uniqueTokens.some((t) => item.brandNorm.includes(t))) {
    score += 25;
  }

  // 4. Primary gear role priority (STEP 3: Camera before cages/batteries/cases/films!)
  if (pq.isCameraQuery) {
    if (item.role === 'camera') {
      score += 90;
      // Standalone body/camera slightly ahead of bundles/packs unless user asked for pack/kit
      if (/\b(pack|kit)\b/.test(item.nameNorm) && !pq.tokens.includes('pack') && !pq.tokens.includes('kit')) {
        score -= 10;
      }
    } else if (item.role === 'accessory' || item.role === 'bag') {
      score -= 80;
    } else {
      score -= 35;
    }
  } else if (pq.intendedRoles.size > 0) {
    if (pq.intendedRoles.has(item.role)) {
      score += 65;
    } else if (item.role === 'accessory') {
      score -= 35;
    }
  } else if (pq.isLensQuery && item.role === 'lens') {
    score += 55;
  }

  // 5. Strict prime focal match boost for lens searches (e.g., "objectif nikon z 50" -> 50mm prime > 16-50mm zoom)
  if (pq.isLensQuery && pq.queryNumbers.size > 0) {
    for (const qn of pq.queryNumbers) {
      const bare = qn.replace(/mm$/, '');
      if (item.nameTokens.includes(`${bare}mm`)) {
        score += 35;
      }
    }
  }

  // 6. In-stock boost (STEP 3: In-stock products rank higher without overriding exact model vs unrelated)
  if (item.product.inStock) {
    score += 18;
  }

  // Determine match tier
  let matchTier: SearchHit['matchTier'] = 'brand_model';
  if (
    item.nameNorm === pq.normalized ||
    (fullPhraseInName && allExactInName) ||
    (allExactInName && hasStrictModelCode)
  ) {
    matchTier = 'exact_model';
  } else if (pq.wasTypoCorrected || fuzzyHits > 0) {
    matchTier = 'fuzzy';
  } else if (synonymHits > 0) {
    matchTier = 'synonym';
  }

  return {
    product: item.product,
    score,
    matchTier,
    brand: item.brand,
    mount: item.mount,
    role: item.role,
  };
}

// ============================================================
// SIMILAR IN-STOCK PRODUCT RECOMMENDER
// ============================================================

/**
 * Finds truly similar IN-STOCK products to a given target product
 * (same role, mount, brand, focal/model tokens, and closest price range).
 */
export function findSimilarInStockProducts(
  target: Product,
  products: Product[],
  limit = 4,
  excludeIds?: Set<number>
): Product[] {
  const index = getOrBuildSearchIndex(products);
  const targetItem =
    index.items.find((it) => it.product.id === target.id) ||
    getOrBuildSearchIndex([target]).items[0];
  if (!targetItem) return [];

  const targetPrice = Number(target.price) || 0;
  const scored: Array<{ product: Product; score: number }> = [];

  for (const cand of index.items) {
    if (!cand.product.inStock) continue;
    if (cand.product.id === target.id) continue;
    if (excludeIds && excludeIds.has(cand.product.id)) continue;
    if (Number(cand.product.price) <= 0) continue;

    let score = 0;

    // 1. Same gear role is the strongest signal (camera -> camera, lens -> lens, flash -> flash)
    if (cand.role === targetItem.role) {
      score += 100;
    } else if (cand.categoryNorm === targetItem.categoryNorm) {
      score += 40;
    } else {
      continue; // Never suggest a tripod when the user wanted a camera
    }

    // 2. Same mount (critical for lenses & bodies)
    if (targetItem.mountNorm && cand.mountNorm && cand.mountNorm === targetItem.mountNorm) {
      score += 45;
    }

    // 3. Same brand
    if (targetItem.brandNorm && cand.brandNorm && cand.brandNorm === targetItem.brandNorm) {
      score += 35;
    }

    // 4. Shared focal length / diameter / numeric specs (e.g. 35mm -> 35mm, 82mm -> 82mm)
    for (const num of targetItem.numberTokens) {
      if (cand.numberTokens.has(num)) {
        score += 30;
      }
    }

    // 5. Shared meaningful name tokens
    for (const tok of targetItem.nameTokens) {
      if (tok.length >= 3 && !STOP_WORDS.has(tok) && cand.tokenSet.has(tok)) {
        score += 12;
      }
    }

    // 6. Price proximity bonus
    const candPrice = Number(cand.product.price) || 0;
    if (targetPrice > 0 && candPrice > 0) {
      const ratio = Math.abs(candPrice - targetPrice) / Math.max(targetPrice, candPrice);
      if (ratio <= 0.35) score += 20;
      else if (ratio <= 0.65) score += 10;
    }

    scored.push({ product: cand.product, score });
  }

  scored.sort((a, b) => b.score - a.score || a.product.id - b.product.id);
  return scored.slice(0, limit).map((s) => s.product);
}

function findSimilarInStockForQuery(
  index: SearchIndex,
  pq: ParsedQuery,
  limit = 6
): Product[] {
  const scored: Array<{ product: Product; score: number }> = [];
  const fuseMap = new Map<number, number>();
  for (const fr of index.fuse.search(pq.normalized, { limit: 15 })) {
    fuseMap.set(fr.item.product.id, Math.round((1 - (fr.score ?? 0.6)) * 35));
  }

  for (const cand of index.items) {
    if (!cand.product.inStock) continue;
    if (Number(cand.product.price) <= 0) continue;

    let score = 0;

    // 1. Role alignment (e.g. "sony fx6" -> cameras, "sigma 35mm sony" -> lenses)
    if (pq.isCameraQuery && cand.role === 'camera') score += 90;
    else if (pq.isLensQuery && cand.role === 'lens') score += 85;
    else if (pq.intendedRoles.has(cand.role)) score += 80;

    // 2. Mount match
    if (pq.queryMounts.size > 0 && cand.mountNorm && pq.queryMounts.has(cand.mountNorm)) {
      score += 50;
    }

    // 3. Brand match
    if (cand.brandNorm && pq.tokens.some((t) => cand.brandNorm.includes(t))) {
      score += 45;
    }

    // 4. Focal/diameter match (e.g. "sigma 35mm" -> in-stock 35mm lenses)
    for (const qn of pq.queryNumbers) {
      const bare = qn.replace(/mm$/, '');
      if (cand.numberTokens.has(qn) || cand.numberTokens.has(bare) || cand.numberTokens.has(`${bare}mm`)) {
        score += 35;
      }
    }

    // 5. Partial token or synonym overlap
    for (const tok of pq.tokens) {
      if (cand.nameTokens.includes(tok)) score += 25;
      else if (cand.tokenSet.has(tok)) score += 16;
      else if (tok.length >= 2 && /^[a-z]+$/.test(tok) && cand.nameTokens.some((nt) => nt.startsWith(tok))) {
        score += 14;
      }
    }

    // 6. Fuse fuzzy similarity boost
    score += fuseMap.get(cand.product.id) || 0;

    if (score >= 30) {
      scored.push({ product: cand.product, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.product.id - b.product.id);
  const results = scored.slice(0, limit).map((s) => s.product);

  // Final safety net so UI is never empty even for total gibberish
  if (results.length < 4) {
    const seen = new Set(results.map((p) => p.id));
    for (const it of index.items) {
      if (it.product.inStock && Number(it.product.price) > 0 && !seen.has(it.product.id)) {
        results.push(it.product);
        seen.add(it.product.id);
        if (results.length >= limit) break;
      }
    }
  }

  return results;
}

// ============================================================
// PUBLIC SEARCH API
// ============================================================

export function smartSearch(products: Product[], rawQuery: string): SmartSearchResponse {
  const index = getOrBuildSearchIndex(products);
  const trimmed = (rawQuery || '').trim();

  if (!trimmed) {
    return {
      query: '',
      correctedQuery: '',
      didYouMean: null,
      results: [],
      totalCount: 0,
      matchingCategories: [],
      matchingBrands: [],
      fallbackProducts: products.filter((p) => p.inStock).slice(0, 6),
      similarInStockProducts: [],
      popularCategories: index.popularCategories,
    };
  }

  const pq = analyzeQuery(trimmed, index.vocabulary);

  // 1. Primary deterministic + synonym + strict-number pass
  const hits: SearchHit[] = [];
  for (const item of index.items) {
    const hit = scoreItem(item, pq);
    if (hit) hits.push(hit);
  }

  // 2. Fuse.js fallback ONLY if deterministic pass returned 0 results AND query has no strict numeric mismatch
  if (hits.length === 0 && pq.normalized.length >= 3) {
    const fuseResults = index.fuse.search(pq.normalized, { limit: 18 });
    for (const fr of fuseResults) {
      const item = fr.item;
      // Still enforce strict Roman numeral, numeric, AND model-code rules in fuzzy fallback!
      let strictOk = true;
      for (const r of pq.queryRomans) {
        if (!item.romanTokens.has(r)) strictOk = false;
      }
      for (const qn of pq.queryNumbers) {
        const bare = qn.replace(/mm$/, '');
        if (
          !item.numberTokens.has(qn) &&
          !item.numberTokens.has(bare) &&
          !item.numberTokens.has(`${bare}mm`)
        ) {
          strictOk = false;
        }
      }
      for (const tok of pq.tokens) {
        if (/^[a-z]{1,2}\d{1,3}[a-z]?$/.test(tok) && !item.tokenSet.has(tok)) {
          strictOk = false;
        }
      }
      if (!strictOk) continue;

      const fuseScore = Math.round((1 - (fr.score ?? 0.5)) * 80) + (item.product.inStock ? 15 : 0);
      hits.push({
        product: item.product,
        score: fuseScore,
        matchTier: 'fuzzy',
        brand: item.brand,
        mount: item.mount,
        role: item.role,
      });
    }
  }

  // Sort by descending score, then inStock, then deterministic name/id
  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.product.inStock !== b.product.inStock) return a.product.inStock ? -1 : 1;
    return a.product.id - b.product.id;
  });

  // Compute matching categories & brands from results
  const catMap = new Map<string, number>();
  const brandMap = new Map<string, number>();
  for (const h of hits) {
    const cat = h.product.category || 'Accessoires';
    catMap.set(cat, (catMap.get(cat) || 0) + 1);
    if (h.brand && h.brand !== 'GearShop') {
      brandMap.set(h.brand, (brandMap.get(h.brand) || 0) + 1);
    }
  }

  const matchingCategories: SuggestedFacet[] = Array.from(catMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([value, count]) => ({ value, label: value, count }));

  const matchingBrands: SuggestedFacet[] = Array.from(brandMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([value, count]) => ({ value, label: value, count }));

  // Compute truly similar IN-STOCK fallback products if zero results
  let fallbackProducts: Product[] = [];
  if (hits.length === 0) {
    fallbackProducts = findSimilarInStockForQuery(index, pq, 6);
  }

  // If the top matched product is OUT OF STOCK, suggest similar IN-STOCK alternatives
  let similarInStockProducts: Product[] = [];
  if (hits.length > 0 && !hits[0].product.inStock) {
    const topInStockIds = new Set(
      hits
        .slice(0, 4)
        .filter((h) => h.product.inStock)
        .map((h) => h.product.id)
    );
    similarInStockProducts = findSimilarInStockProducts(
      hits[0].product,
      products,
      4,
      topInStockIds
    );
  }

  const didYouMean =
    pq.wasTypoCorrected &&
    pq.correctedDisplay.toLowerCase() !== trimmed.toLowerCase() &&
    hits.length > 0
      ? pq.correctedDisplay
      : null;

  return {
    query: trimmed,
    correctedQuery: pq.correctedDisplay,
    didYouMean,
    results: hits,
    totalCount: hits.length,
    matchingCategories,
    matchingBrands,
    fallbackProducts,
    similarInStockProducts,
    popularCategories: index.popularCategories,
  };
}
