import type { Product } from '../../App';
import { generateProductSearchAliases } from './textNormalization';
import { moroccanCities, getCityBySlug, type MoroccanCity } from '../data/moroccanCities';

export const DEFAULT_SEO_CITY = 'Casablanca';

export interface ProductBrandModel {
  brand: string;
  model: string;
  displayBrandModel: string;
}

export interface ProductSeoOptions {
  city?: string;
}

export interface SEOHighlight {
  label: string;
  value: string;
  icon?: string;
}

export interface SEOSpecification {
  label: string;
  value: string;
}

export interface SEOFAQItem {
  question: string;
  answer: string;
}

export interface SEOQualityReport {
  score: number; // 0 - 100
  passedChecks: string[];
  missingFields: string[];
}

export interface ProductSEOPackage {
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  seoCity: string;
  seoCitySlug: string;
  brand: string;
  model: string;
  introduction: string;
  highlights: SEOHighlight[];
  specifications: SEOSpecification[];
  targetAudience: string;
  useCases: string[];
  compatibilityText: string;
  compatibilityLink?: { label: string; url: string };
  relatedProducts: Product[];
  faqs: SEOFAQItem[];
  productSchema: Record<string, unknown>;
  breadcrumbSchema: Record<string, unknown>;
  faqSchema: Record<string, unknown>;
  seoQuality: SEOQualityReport;
  searchAliases: string[];
}

export function slugify(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function getProductBrand(product: Product): string {
  if (product.brand && product.brand.trim()) return product.brand.trim();
  const id = typeof product.id === 'number' ? product.id : parseInt(String(product.id || 0), 10);
  if (id >= 1000 && id < 2000) return '7Artisans';
  if (id >= 2000 && id < 3000) return 'K&F Concept';
  if (id >= 3000 && id < 4000) return 'DJI';

  const text = `${product.name || ''} ${product.category || ''}`.toLowerCase();
  if (text.includes('7artisans') || text.includes('7 artisans')) return '7Artisans';
  if (text.includes('ttartisan')) return 'TTArtisan';
  if (text.includes('tamron')) return 'Tamron';
  if (text.includes('sigma')) return 'Sigma';
  if (text.includes('k&f') || text.includes('kf concept') || text.includes('concept')) return 'K&F Concept';
  if (text.includes('dji') || text.includes('osmo') || text.includes('ronin')) return 'DJI';
  if (text.includes('godox')) return 'Godox';
  if (text.includes('nanlite')) return 'Nanlite';
  if (text.includes('aputure') || text.includes('amaran')) return 'Aputure';
  if (text.includes('rode') || text.includes('røde')) return 'Røde';
  if (text.includes('smallrig')) return 'SmallRig';
  if (text.includes('hollyland')) return 'Hollyland';
  if (text.includes('vanguard')) return 'Vanguard';
  if (text.includes('insta360')) return 'Insta360';
  if (text.includes('sandisk')) return 'SanDisk';
  if (text.includes('atomos')) return 'Atomos';
  if (text.includes('yongnuo')) return 'Yongnuo';
  if (text.includes('sirui')) return 'Sirui';
  if (text.includes('zhiyun')) return 'Zhiyun';
  if (text.includes('fujifilm') || (text.includes('fuji') && !text.includes('fuji fx') && !text.includes('fujifilm x'))) return 'Fujifilm';
  if (text.includes('panasonic') || text.includes('lumix')) return 'Panasonic';
  if (text.includes('sony') && !text.includes('sony e') && !text.includes('(e mount)') && !text.includes('for sony')) return 'Sony';
  if (text.includes('canon') && !text.includes('canon rf') && !text.includes('(eos-r') && !text.includes('canon ef') && !text.includes('for canon')) return 'Canon';
  if (text.includes('nikon') && !text.includes('nikon z') && !text.includes('(z mount)') && !text.includes('for nikon')) return 'Nikon';
  return 'GearShop';
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts clean Brand and Model parts from a product without duplicating the brand name.
 */
export function extractProductBrandAndModel(product: Product): ProductBrandModel {
  const rawBrand = getProductBrand(product);
  const rawName = (product.name || '').trim().replace(/\s+/g, ' ');
  const isGenericBrand = !rawBrand || rawBrand.toLowerCase() === 'gearshop' || rawBrand.toLowerCase() === 'équipement pro';

  if (isGenericBrand) {
    return {
      brand: rawBrand || 'GearShop',
      model: rawName,
      displayBrandModel: rawName,
    };
  }

  // Strip leading brand prefix (and common aliases like "K&F", "KF Concept", "7 Artisans", "Rode")
  const brandPatterns = [escapeRegExp(rawBrand)];
  if (rawBrand === 'K&F Concept') brandPatterns.push('k&f\\s*concept', 'kf\\s*concept', 'k&f');
  if (rawBrand === '7Artisans') brandPatterns.push('7\\s*artisans', 'sevenartisans');
  if (rawBrand === 'Røde') brandPatterns.push('rode');

  const prefixRegex = new RegExp(`^(?:${brandPatterns.join('|')})(?:\\s*[-–:|/]+\\s*|\\s+)`, 'i');
  const cleanedModel = rawName.replace(prefixRegex, '').trim();

  // If the product name is identical to the brand itself, keep it intact
  const model = cleanedModel || rawName;
  const alreadyStartsWithBrand = new RegExp(`^(?:${brandPatterns.join('|')})\\b`, 'i').test(rawName);
  const displayBrandModel = alreadyStartsWithBrand && !cleanedModel
    ? rawName
    : `${rawBrand} ${model}`.replace(/\s+/g, ' ').trim();

  return {
    brand: rawBrand,
    model,
    displayBrandModel,
  };
}

/**
 * Resolves any Moroccan city slug or name into a structured city record, defaulting to Casablanca.
 */
export function resolveSeoCity(cityInput?: string): Pick<MoroccanCity, 'slug' | 'name' | 'region' | 'deliveryTime' | 'isLocalShowroom'> {
  const defaultCity = moroccanCities[0]; // Casablanca
  if (!cityInput || !cityInput.trim()) {
    return defaultCity;
  }

  const trimmed = cityInput.trim();
  const bySlug = getCityBySlug(slugify(trimmed));
  if (bySlug) return bySlug;

  const normalizedLower = trimmed.toLowerCase();
  const byName = moroccanCities.find(
    (c) => c.name.toLowerCase() === normalizedLower || c.slug === normalizedLower
  );
  if (byName) return byName;

  return {
    slug: slugify(trimmed) || defaultCity.slug,
    name: trimmed,
    region: 'Maroc',
    deliveryTime: '24h - 48h Express',
    isLocalShowroom: false,
  };
}

function truncateAtWordBoundary(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen).trim();
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).replace(/[-–:,/+]+$/, '').trim();
}

/**
 * Generates a high-intent local purchase title for product pages:
 * "Acheter [Brand] [Model] à [City] - GearShop Maroc"
 */
export function generateProductLocalSeoTitle(
  product: Product,
  cityInput?: string
): string {
  const { displayBrandModel } = extractProductBrandAndModel(product);
  const city = resolveSeoCity(cityInput);
  const suffix = ` à ${city.name} - GearShop Maroc`;
  const prefix = 'Acheter ';

  let subject = displayBrandModel || (product.name || 'Matériel Photo').trim();
  let candidate = `${prefix}${subject}${suffix}`;

  // If the product name is unusually verbose, strip parenthetical specs first while keeping brand + model clear
  if (candidate.length > 74) {
    const withoutParens = subject.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (withoutParens.length >= 6) {
      subject = withoutParens;
      candidate = `${prefix}${subject}${suffix}`;
    }
  }

  // Soft clamp for SERP readability while preserving exact "Acheter ... à [City] - GearShop Maroc" format
  const maxTotalLength = 78;
  if (candidate.length > maxTotalLength) {
    const allowedSubjectLen = Math.max(16, maxTotalLength - prefix.length - suffix.length);
    subject = truncateAtWordBoundary(subject, allowedSubjectLen);
    candidate = `${prefix}${subject}${suffix}`;
  }

  return candidate;
}

export function getProductMount(product: Product): string | undefined {
  if (product.mount && product.mount.trim()) return product.mount.trim();
  const text = `${product.name || ''} ${product.desc || ''}`.toLowerCase();
  if (text.includes('sony e') || text.includes('e-mount') || text.includes('e mount')) return 'Sony E';
  if (text.includes('canon rf') || text.includes('eos-r') || text.includes('rf-mount') || text.includes('rf mount')) return 'Canon RF';
  if (text.includes('canon ef')) return 'Canon EF';
  if (text.includes('nikon z') || text.includes('z-mount') || text.includes('z mount')) return 'Nikon Z';
  if (text.includes('fuji fx') || text.includes('x-mount') || text.includes('fujifilm x')) return 'Fujifilm X';
  if (text.includes('l-mount') || text.includes('l mount')) return 'L-Mount';
  if (text.includes('m43') || text.includes('micro 4/3') || text.includes('micro four thirds')) return 'Micro 4/3';
  if (text.includes('pl mount') || text.includes('pl-mount')) return 'PL Mount';
  return undefined;
}

// Parse attributes reliably from verified strings without inventing missing data
function parseTechnicalAttributes(product: Product) {
  const cat = (product.category || '').toLowerCase();
  const text = `${product.name} ${product.desc} ${(product.specs || []).join(' ')}`.toLowerCase();
  const isLightOrNonOptical =
    cat.includes('studio') ||
    cat.includes('éclairage') ||
    cat.includes('eclairage') ||
    cat.includes('portable') ||
    cat.includes('flash') ||
    cat.includes('audio');

  const focalMatch = !isLightOrNonOptical
    ? product.name.match(/\b(\d+(?:-\d+)?\s*mm)\b/i) || text.match(/\b(\d+(?:-\d+)?\s*mm)\b/i)
    : null;
  const focalLength = focalMatch ? focalMatch[1] : undefined;

  // Match isolated aperture/t-stop like F1.8, f/2.8, T2.0 without grabbing digits from AF135
  const apertureMatch = !isLightOrNonOptical
    ? product.name.match(/(?:^|\s|\/|[^\w])(f\/?\d+(?:\.\d+)?|t\d+(?:\.\d+)?)(?:\s|$|[^\w])/i) ||
      text.match(/(?:^|\s|\/|[^\w])(f\/?\d+(?:\.\d+)?|t\d+(?:\.\d+)?)(?:\s|$|[^\w])/i)
    : null;
  const aperture = apertureMatch ? apertureMatch[1].toUpperCase() : undefined;

  const powerMatch = product.name.match(/\b(\d+W|\d+\s*watts)\b/i) || text.match(/\b(\d+W|\d+\s*watts)\b/i);
  const power = powerMatch ? powerMatch[1].toUpperCase() : undefined;

  const isAF = !isLightOrNonOptical && (text.includes('autofocus') || text.includes('auto focus') || text.includes('af ') || product.name.includes('AF'));
  const focusType = (focalLength || aperture) ? (isAF ? 'Autofocus' : 'Mise au point manuelle') : undefined;

  return { focalLength, aperture, focusType, power };
}

export function generateProductSEOPackage(
  product: Product,
  allProducts: Product[] = [],
  options: ProductSeoOptions = {}
): ProductSEOPackage {
  const { brand, model, displayBrandModel } = extractProductBrandAndModel(product);
  const resolvedCity = resolveSeoCity(options.city);
  const hasExplicitCityOverride = Boolean(options.city && slugify(options.city) !== 'casablanca');
  const mount = getProductMount(product);
  const { focalLength, aperture, focusType, power } = parseTechnicalAttributes(product);
  const slug = slugify(product.name);
  const canonicalUrl = `https://www.gearshop.ma/product/${product.id}-${slug}`;

  const isPreorder = product.isPreorder ||
    (product as unknown as Record<string, unknown>).status === 'Précommande' ||
    product.name.toLowerCase().includes('précommande') ||
    product.name.toLowerCase().includes('preorder') ||
    (product.specs || []).some(s => s.toLowerCase().includes('précommande'));

  // ===== 1. DYNAMIC LOCAL SEO TITLE (Admin Override > Dynamic Brand + Model + City) =====
  const seoTitle = (!hasExplicitCityOverride && product.seo_title?.trim())
    ? product.seo_title.trim()
    : generateProductLocalSeoTitle(product, resolvedCity.name);

  // ===== 2. META DESCRIPTION (Priority: Admin Override > City-Targeted Generated) =====
  let metaDescription = !hasExplicitCityOverride ? product.meta_description : undefined;
  if (!metaDescription) {
    const priceText = product.price > 0 ? ` à ${product.price.toLocaleString('fr-MA')} DH` : '';
    const stockStatusText = isPreorder
      ? `Précommande disponible à ${resolvedCity.name}`
      : product.inStock
      ? resolvedCity.isLocalShowroom
        ? `En stock au showroom de ${resolvedCity.name} (${resolvedCity.deliveryTime})`
        : `Livraison ${resolvedCity.deliveryTime} à ${resolvedCity.name}`
      : `Disponible sur commande à ${resolvedCity.name}`;
    const specDetails = [mount ? `monture ${mount}` : null, focalLength, aperture].filter(Boolean).join(', ');

    metaDescription = `Achetez ${displayBrandModel}${specDetails ? ` (${specDetails})` : ''}${priceText} chez GearShop Maroc. ${stockStatusText}. Garantie 1 an & paiement à la livraison.`;
    if (metaDescription.length > 160) {
      metaDescription = truncateAtWordBoundary(metaDescription, 157) + '...';
    }
  }

  // ===== 3. INTRODUCTION (Priority: Admin Override > Generated > Fallback) =====
  let introduction = product.seo_intro || product.seo_description;
  if (!introduction) {
    const cat = (product.category || '').toLowerCase();
    if (cat.includes('objectif') || cat.includes('lens') || cat.includes('lentille')) {
      introduction = `Le ${product.name} est un objectif développé par ${brand}${mount ? ` pour la monture ${mount}` : ''}. Sélectionné par GearShop Maroc pour sa précision optique et sa qualité de fabrication, cet objectif convient aux photographes et vidéastes exigeants.`;
    } else if (cat.includes('éclairage') || cat.includes('light') || cat.includes('studio') || cat.includes('portable')) {
      introduction = `Le projecteur ${product.name} de ${brand} offre un éclairage performant pour les shootings photo et tournages vidéo au Maroc, garantissant un contrôle précis de la lumière.`;
    } else if (cat.includes('accessoire') || cat.includes('filter') || cat.includes('filtre')) {
      introduction = `Le ${product.name} par ${brand} est un accessoire conçu pour optimiser la qualité de vos prises de vues en studio et sur le terrain.`;
    } else {
      introduction = `Le ${product.name} de ${brand} est disponible chez GearShop Maroc. Cet équipement est sélectionné pour sa fiabilité et ses performances adaptées aux créateurs d'images au Maroc.`;
    }
  }

  // ===== 4. HIGHLIGHTS (Only verified existing data) =====
  const highlights: SEOHighlight[] = [];
  if (brand && brand !== 'GearShop') highlights.push({ label: 'Marque', value: brand, icon: 'fa-solid fa-copyright' });
  if (focalLength) highlights.push({ label: 'Focale', value: focalLength, icon: 'fa-solid fa-bullseye' });
  if (aperture) highlights.push({ label: 'Ouverture Max', value: aperture, icon: 'fa-solid fa-circle-dot' });
  if (mount) highlights.push({ label: 'Monture', value: mount, icon: 'fa-solid fa-camera' });
  if (focusType) highlights.push({ label: 'Autofocus', value: focusType, icon: 'fa-solid fa-sliders' });
  if (power) highlights.push({ label: 'Puissance', value: power, icon: 'fa-solid fa-bolt' });
  highlights.push({ label: 'Garantie', value: '1 An (GearShop Maroc)', icon: 'fa-solid fa-shield-halved' });

  // ===== 5. TECHNICAL SPECIFICATIONS TABLE (Verified entries only) =====
  const specifications: SEOSpecification[] = [];
  specifications.push({ label: 'Marque constructeur', value: brand });
  if (mount) specifications.push({ label: 'Monture d\'objectif', value: mount });
  if (focalLength) specifications.push({ label: 'Plage focale', value: focalLength });
  if (aperture) specifications.push({ label: 'Ouverture maximale', value: aperture });
  if (focusType) specifications.push({ label: 'Mode de mise au point', value: focusType });
  if (power) specifications.push({ label: 'Puissance nominale', value: power });
  specifications.push({ label: 'Statut de disponibilité', value: isPreorder ? 'Précommande' : product.inStock ? 'En stock' : 'Rupture / Sur commande' });

  (product.specs || []).forEach(specStr => {
    if (specStr.includes(':') || specStr.includes('：')) {
      const parts = specStr.split(/[:：]/);
      if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
        const label = parts[0].trim();
        if (!specifications.some(s => s.label.toLowerCase() === label.toLowerCase())) {
          specifications.push({ label, value: parts.slice(1).join(':').trim() });
        }
      }
    }
  });

  // ===== 6. TARGET AUDIENCE & USE CASES (Category Aware) =====
  let targetAudience = '';
  const useCases: string[] = [];
  const cat = (product.category || '').toLowerCase();
  const nameLower = product.name.toLowerCase();

  if (cat.includes('cinéma') || cat.includes('cine') || nameLower.includes('t2.0') || nameLower.includes('t2.1') || nameLower.includes('t1.05')) {
    targetAudience = `Conçu pour les directeurs photo, vidéastes et studios de production réalisant des tournages cinéma, publicités et documentaires au Maroc.`;
    useCases.push('Cinéma & Court-métrage', 'Vidéo Professionnelle', 'Publicité Commerciale', 'Documentaire');
  } else if (focalLength && (focalLength.includes('35') || focalLength.includes('50') || focalLength.includes('85') || focalLength.includes('135'))) {
    targetAudience = `Idéal pour les photographes de portrait, de mariage, de mode et d'événementiel.`;
    useCases.push('Photographie de Portrait', 'Mariage & Événementiel', 'Photo de Mode', 'Reportage');
  } else if (cat.includes('éclairage') || cat.includes('light') || cat.includes('studio') || cat.includes('portable')) {
    targetAudience = `Adapté aux créateurs de contenu, vidéastes et photographes nécessitant un éclairage continu en studio ou en extérieur.`;
    useCases.push('Éclairage Studio', 'Interview & Tournage', 'Vidéo YouTube / Content', 'Shooting Produit');
  } else {
    targetAudience = `Adapté aux photographes et créateurs de contenu souhaitant élever la qualité de leurs réalisations.`;
    useCases.push('Photographie & Vidéo', 'Création de Contenu', 'Tournage Nomade');
  }

  // ===== 7. COMPATIBILITY & LINKS =====
  let compatibilityText = 'Compatible avec les équipements photo/vidéo standards.';
  let compatibilityLink: { label: string; url: string } | undefined = undefined;

  if (mount) {
    compatibilityText = `Compatible avec les appareils et caméras équipés d'une monture native ${mount}.`;
    if (mount.includes('Sony')) compatibilityLink = { label: 'Gamme Sony E', url: '/marque/sony' };
    else if (mount.includes('Canon')) compatibilityLink = { label: 'Gamme Canon RF', url: '/marque/canon' };
    else if (mount.includes('Nikon')) compatibilityLink = { label: 'Gamme Nikon Z', url: '/marque/nikon' };
    else if (mount.includes('Fuji')) compatibilityLink = { label: 'Gamme Fujifilm X', url: '/marque/fujifilm' };
    else if (mount.includes('L-Mount') || mount.includes('M43')) compatibilityLink = { label: 'Gamme Panasonic Lumix', url: '/marque/lumix' };
  } else if (brand.includes('K&F')) {
    compatibilityText = 'Compatible avec les optiques et objectifs standards via diamètres ou bagues.';
    compatibilityLink = { label: 'Gamme K&F Concept', url: '/marque/kf-concept' };
  }

  // ===== 8. RELATED PRODUCTS =====
  const relatedProducts = allProducts.length > 0
    ? allProducts
        .filter(p => p.id !== product.id && (p.category === product.category || (mount && p.mount === mount)))
        .slice(0, 4)
    : [];

  // ===== 9. FAQ SECTION (Safely grounded in verified data) =====
  const faqs: SEOFAQItem[] = [];

  if (product.custom_faq && product.custom_faq.length > 0) {
    faqs.push(...product.custom_faq);
  } else {
    if (mount) {
      faqs.push({
        question: `Le ${product.name} est-il compatible avec la monture ${mount} ?`,
        answer: `Oui, le ${product.name} est compatible avec la monture ${mount}.`
      });
    }

    if (focalLength) {
      faqs.push({
        question: `Quelle est la plage focale de cet objectif ?`,
        answer: `La plage focale de cet objectif est de ${focalLength}${aperture ? ` avec une ouverture maximale de ${aperture}` : ''}.`
      });
    }

    if (isPreorder) {
      faqs.push({
        question: `Ce produit est-il en précommande ?`,
        answer: `Oui, le ${product.name} est actuellement disponible en précommande chez GearShop Maroc au prix de ${product.price > 0 ? `${product.price.toLocaleString('fr-MA')} DH` : 'sur demande'}.`
      });
    } else {
      faqs.push({
        question: `Le ${product.name} est-il sous garantie au Maroc ?`,
        answer: `Oui, tous nos produits neufs sont accompagnés d'une garantie d'un an assurée par GearShop Maroc.`
      });
    }

    faqs.push({
      question: `Puis-je tester cet équipement avant de l'acheter ?`,
      answer: `Oui, vous pouvez passer dans notre magasin à Casablanca pour tester ce matériel avec votre propre boîtier.`
    });
  }

  // ===== 10. STRUCTURED DATA SCHEMAS (Accurate schema.org representation) =====
  let offerAvailability = 'https://schema.org/InStock';
  if (isPreorder) {
    offerAvailability = 'https://schema.org/PreOrder';
  } else if (!product.inStock) {
    offerAvailability = 'https://schema.org/OutOfStock';
  }

  const rawImages = Array.isArray(product.gallery) && product.gallery.length > 0
    ? product.gallery
    : (product.image ? [product.image] : []);

  // Format images as absolute URLs for Google Images Rich Results
  const productImages = rawImages.map(img => {
    if (!img) return 'https://www.gearshop.ma/images/logo.png';
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    if (img.startsWith('//')) return `https:${img}`;
    return `https://www.gearshop.ma${img.startsWith('/') ? '' : '/'}${img}`;
  });

  const hasRealPrice = product.price && Number(product.price) > 0;
  const specsStr = JSON.stringify(product.specs || '') + ' ' + (product.desc || '');
  const ean13Match = specsStr.match(/\b(\d{13})\b/);
  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    '@id': `${canonicalUrl}#product`,
    'name': displayBrandModel,
    'model': model,
    'image': productImages,
    'description': metaDescription,
    'sku': `GS-${product.id}`,
    'mpn': `MPN-${product.id}`,
    ...(ean13Match ? { 'gtin13': ean13Match[1] } : {}),
    ...(brand ? {
      'brand': {
        '@type': 'Brand',
        'name': brand
      }
    } : {}),
    'offers': {
      '@type': 'Offer',
      '@id': `${canonicalUrl}#offer`,
      'url': canonicalUrl,
      'priceCurrency': 'MAD',
      ...(hasRealPrice ? { 'price': product.price.toString() } : {}),
      'priceValidUntil': '2027-12-31',
      'availability': offerAvailability,
      'itemCondition': (product.product_group === 'used' || (product.category || '').toLowerCase().includes('occasion') || (product.name || '').toLowerCase().includes('comme neuf') || (product.name || '').toLowerCase().includes('occasion'))
        ? 'https://schema.org/UsedCondition'
        : 'https://schema.org/NewCondition',
      'areaServed': [
        { '@type': 'City', 'name': resolvedCity.name },
        { '@type': 'Country', 'name': 'Maroc' }
      ],
      'seller': {
        '@type': 'Organization',
        'name': 'GearShop Maroc',
        'url': 'https://www.gearshop.ma'
      },
      'shippingDetails': {
        '@type': 'OfferShippingDetails',
        'shippingRate': {
          '@type': 'MonetaryAmount',
          'value': (product.price || 0) > 2000 ? '0' : '45',
          'currency': 'MAD'
        },
        'shippingDestination': {
          '@type': 'DefinedRegion',
          'addressCountry': 'MA'
        },
        'deliveryTime': {
          '@type': 'ShippingDeliveryTime',
          'transitTime': {
            '@type': 'QuantitativeValue',
            'minValue': 1,
            'maxValue': 2,
            'unitCode': 'DAY'
          }
        }
      },
      'hasMerchantReturnPolicy': {
        '@type': 'MerchantReturnPolicy',
        'applicableCountry': 'MA',
        'returnPolicyCategory': 'https://schema.org/MerchantReturnFiniteReturnWindow',
        'merchantReturnDays': 7,
        'returnMethod': 'https://schema.org/ReturnInStore',
        'returnFees': 'https://schema.org/FreeReturn'
      }
    }
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Accueil',
        'item': 'https://www.gearshop.ma/'
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': product.category || 'Matériel',
        'item': `https://www.gearshop.ma/categorie/${slugify(product.category || 'objectifs')}`
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': product.name,
        'item': canonicalUrl
      }
    ]
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqs.map(f => ({
      '@type': 'Question',
      'name': f.question,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': f.answer
      }
    }))
  };

  // ===== 11. CATEGORY-AWARE SEO QUALITY SCORE =====
  const passedChecks: string[] = [];
  const missingFields: string[] = [];
  let score = 0;

  // Title check (20 pts)
  if (product.name && product.name.length >= 5) {
    score += 20;
    passedChecks.push('Titre valide');
  } else {
    missingFields.push('Titre trop court');
  }

  // Price check (20 pts)
  if (product.price && product.price > 0) {
    score += 20;
    passedChecks.push('Prix renseigné');
  } else {
    missingFields.push('Prix absent');
  }

  // Description check (20 pts)
  if (product.desc && product.desc.length > 30) {
    score += 20;
    passedChecks.push('Description valide');
  } else {
    missingFields.push('Description trop courte');
  }

  // Brand check (15 pts)
  if (brand && brand !== 'GearShop') {
    score += 15;
    passedChecks.push(`Marque (${brand})`);
  } else {
    missingFields.push('Marque indéfinie');
  }

  // Images check (15 pts)
  if (product.image) {
    score += 15;
    passedChecks.push('Image principale disponible');
  } else {
    missingFields.push('Image principale manquante');
  }

  // Category specific checks (10 pts)
  const categoryLower = (product.category || '').toLowerCase();
  if (categoryLower.includes('objectif') || categoryLower.includes('lens')) {
    if (mount) {
      score += 10;
      passedChecks.push(`Monture spécifiée (${mount})`);
    } else {
      missingFields.push('Monture d\'objectif recommandée');
    }
  } else {
    // Non-lens categories automatically pass the category specificity check
    score += 10;
    passedChecks.push('Catégorie spécifique');
  }

  const seoQuality: SEOQualityReport = {
    score: Math.min(100, score),
    passedChecks,
    missingFields
  };

  const searchAliases = product.search_aliases || generateProductSearchAliases(product);

  return {
    seoTitle,
    metaDescription,
    canonicalUrl,
    seoCity: resolvedCity.name,
    seoCitySlug: resolvedCity.slug,
    brand,
    model,
    introduction,
    highlights,
    specifications,
    targetAudience,
    useCases,
    compatibilityText,
    compatibilityLink,
    relatedProducts,
    faqs,
    productSchema,
    breadcrumbSchema,
    faqSchema,
    seoQuality,
    searchAliases
  };
}
