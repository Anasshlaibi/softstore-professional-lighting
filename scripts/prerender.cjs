/**
 * prerender.cjs
 *
 * Pre-renders all product, brand, category, guide, and landing pages to static HTML
 * so search engines (Google, Bing) and AI crawlers can index real HTML with meta tags,
 * semantic H1/specs/breadcrumbs, and JSON-LD structured data.
 *
 * Usage: Called automatically via `npm run build`
 */

'use strict';

const fs = require('fs');
const path = require('path');

// Load env variables from .env.local
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    env[key] = value;
  }
  return env;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampSeoTitle(rawTitle, maxLen = 60) {
  const clean = String(rawTitle || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const basePart = clean.split('|')[0].trim();
  if (basePart.length > 0 && basePart.length + 11 <= maxLen) {
    return `${basePart} | GearShop`;
  }
  if (basePart.length > 0 && basePart.length <= maxLen) {
    return basePart;
  }
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 20 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function normalizeMetaDesc(rawDesc, minLen = 115, maxLen = 155) {
  let clean = String(rawDesc || '').replace(/\s+/g, ' ').trim();
  if (clean.length < minLen) {
    const suffix = ' Livraison 24h-48h au Maroc & garantie 1 an chez GearShop.';
    clean = `${clean.replace(/\.$/, '')}.${suffix}`;
  }
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

async function fetchProducts(supabaseUrl, supabaseKey) {
  const url = `${supabaseUrl}/rest/v1/products%20gearshop?select=*&order=id.asc`;
  const response = await fetch(url, {
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
    },
  });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Supabase fetch failed: ${response.status} ${response.statusText} — ${body}`);
  }
  return response.json();
}

function stripHomeOnlySchemas(html) {
  return html.replace(/<script\s+type="application\/ld\+json"\s+data-home-only="[^"]+">[\s\S]*?<\/script>\s*/gi, '');
}

function generateProductHTML(product, baseTemplate) {
  const fullJsonStr = JSON.stringify(product).toLowerCase();
  const isPreorder = product.isPreorder === true ||
    product.ispreorder === true ||
    product.status === 'Précommande' ||
    fullJsonStr.includes('précommande') ||
    fullJsonStr.includes('preorder');

  const inStock = product.inStock !== false && product.inStock !== 'FALSE' && product.inStock !== 'false';
  const hasRealPrice = product.price && Number(product.price) > 0;
  const priceFormatted = hasRealPrice ? `${Number(product.price).toLocaleString('fr-MA')} DH` : 'Sur demande';

  // Brand extraction without defaulting unknown to 7Artisans
  let brand = product.brand;
  const productId = Number(product.id);
  if (!brand) {
    if (productId >= 1000 && productId < 2000) brand = '7Artisans';
    else if (productId >= 2000 && productId < 3000) brand = 'K&F Concept';
    else {
      const nameRaw = (product.name || '').trim();
      const nameLower = nameRaw.toLowerCase();
      if (nameLower.includes('dji') || fullJsonStr.includes('dji') || productId === 3001) brand = 'DJI';
      else if (nameLower.includes('tamron') || fullJsonStr.includes('tamron') || productId === 6040 || productId === 6041) brand = 'Tamron';
      else if (nameLower.includes('k&f') || nameLower.includes('kf concept') || nameLower.includes('concept')) brand = 'K&F Concept';
      else if (nameLower.includes('7artisans')) brand = '7Artisans';
      else if (nameLower.includes('atomos')) brand = 'Atomos';
      else if (nameLower.includes('instax')) brand = 'Fujifilm';
      else if (nameLower.includes('smallrig')) brand = 'SmallRig';
      else if (nameLower.includes('vanguard')) brand = 'Vanguard';
      else if (nameLower.includes('hollyland')) brand = 'Hollyland';
      else if (nameLower.includes('insta360')) brand = 'Insta360';
      else if (nameLower.includes('pny')) brand = 'PNY';
      else if (nameLower.includes('godox')) brand = 'Godox';
      else if (nameLower.includes('rode') || nameLower.includes('røde')) brand = 'Røde';
      else if (/^sony\b/i.test(nameRaw) || (nameLower.includes('sony') && !nameLower.includes('mount'))) brand = 'Sony';
      else if (/^canon\b/i.test(nameRaw) || (nameLower.includes('canon') && !nameLower.includes('mount') && !nameLower.includes('eos-r'))) brand = 'Canon';
      else if (/^nikon\b/i.test(nameRaw) || (nameLower.includes('nikon') && !nameLower.includes('mount'))) brand = 'Nikon';
      else if (/^fuji/i.test(nameRaw) || (nameLower.includes('fujifilm') && !nameLower.includes('mount'))) brand = 'Fujifilm';
      else if (nameLower.includes('lumix') || nameLower.includes('panasonic')) brand = 'Panasonic';
    }
  }

  const isTamronA063 = Number(product.id) === 6040;
  const isNikonZrTamronPack = Number(product.id) === 6041;
  const rawTitle = product.seo_title || (isTamronA063
    ? 'Tamron 28-75mm f/2.8 G2 Nikon Z au Maroc | GearShop'
    : isNikonZrTamronPack
      ? 'Pack Nikon ZR + Tamron 28-75mm f/2.8 Maroc | GearShop'
      : `${product.name} | GearShop Maroc`);
  const title = clampSeoTitle(rawTitle);
  const rawDescription = product.meta_description || (isTamronA063
    ? 'Tamron 28-75mm f/2.8 G2 Nikon Z en stock chez GearShop : 11 500 DH. Zoom plein format, autofocus VXD et livraison au Maroc depuis Casablanca.'
    : isNikonZrTamronPack
      ? 'Pack Nikon ZR + Tamron 28-75mm f/2.8 Nikon Z à 31 500 DH chez GearShop. Économisez 499 DH, disponible à Casablanca avec livraison au Maroc.'
      : `Achetez ${product.name} chez GearShop Maroc. Prix: ${priceFormatted}. ${isPreorder ? 'Disponible en précommande' : inStock ? 'En stock à Casablanca' : 'Sur commande'}. Garantie 1 an.`);
  const description = normalizeMetaDesc(rawDescription);
  const canonicalUrl = `https://www.gearshop.ma/product/${product.id}-${slugify(product.name)}`;

  let availability = 'https://schema.org/InStock';
  if (isPreorder) {
    availability = 'https://schema.org/PreOrder';
  } else if (!inStock) {
    availability = 'https://schema.org/OutOfStock';
  }

  const isUsedCondition = /\b(occasion|comme neuf|used|seconde main|reconditionn[ée])\b/i.test(
    `${product.name || ''} ${product.category || ''} ${product.condition || ''}`
  );
  const itemCondition = isUsedCondition
    ? 'https://schema.org/UsedCondition'
    : 'https://schema.org/NewCondition';

  let html = stripHomeOnlySchemas(baseTemplate);

  // Replace <title> tag
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);

  // Replace meta description
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${description.replace(/"/g, '&quot;')}">`);

  // Replace canonical
  html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonicalUrl}" />`);
  html = html.replace(/<link rel="alternate" hreflang="fr-MA"[^>]*>/, `<link rel="alternate" hreflang="fr-MA" href="${canonicalUrl}" />`);
  html = html.replace(/<link rel="alternate" hreflang="x-default"[^>]*>/, `<link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`);

  // Replace og:title
  html = html.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title.replace(/"/g, '&quot;')}">`);

  // Replace og:description
  html = html.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description.replace(/"/g, '&quot;')}">`);

  // Replace og:url
  html = html.replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${canonicalUrl}">`);

  // Replace og:image -- always use absolute URL
  if (product.image) {
    const absOgImage = product.image.startsWith('http') ? product.image : 'https://www.gearshop.ma' + product.image;
    html = html.replace(/<meta property="og:image"[^>]*>/, '<meta property="og:image" content="' + absOgImage + '">');
    html = html.replace(/<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${escapeHtml(product.name)}">`);
  }

  // Parse gallery safely — force all to absolute URLs
  const toAbsolute = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `https://www.gearshop.ma${url}`;
  };
  let galleryImages = [product.image].filter(Boolean).map(toAbsolute);
  if (product.gallery) {
    let raw = product.gallery;
    if (!Array.isArray(raw)) {
      try { raw = JSON.parse(raw); } catch (e) { raw = []; }
    }
    if (Array.isArray(raw) && raw.length > 0) {
      galleryImages = [...new Set([product.image, ...raw].filter(Boolean).map(toAbsolute))];
    }
  }
  const primaryImageUrl = galleryImages[0] || '';

  // Keep social previews aligned with the canonical product page and primary image.
  html = html.replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${escapeHtml(title)}">`);
  html = html.replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${escapeHtml(description)}">`);
  html = html.replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${primaryImageUrl}">`);
  html = html.replace(/<meta name="twitter:image:alt"[^>]*>/, `<meta name="twitter:image:alt" content="${escapeHtml(product.name)}">`);
  if (/<meta name="twitter:url"[^>]*>/.test(html)) {
    html = html.replace(/<meta name="twitter:url"[^>]*>/, `<meta name="twitter:url" content="${canonicalUrl}">`);
  } else {
    html = html.replace('</head>', `  <meta name="twitter:url" content="${canonicalUrl}">\n</head>`);
  }

  // Inject JSON-LD into head without fabricated SKUs or 0 MAD price
  const specsStr = JSON.stringify(product.specs || '') + ' ' + (product.desc || '');
  const ean13Match = specsStr.match(/\b(\d{13})\b/);
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": galleryImages,
    "description": description,
    "sku": `GS-${product.id}`,
    ...(ean13Match ? { "gtin13": ean13Match[1] } : {}),
    ...(brand ? {
      "brand": {
        "@type": "Brand",
        "name": brand
      }
    } : {}),
    "offers": {
      "@type": "Offer",
      "url": canonicalUrl,
      "priceCurrency": "MAD",
      ...(hasRealPrice ? { "price": product.price.toString() } : {}),
      "availability": availability,
      "itemCondition": itemCondition,
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "MA" },
        "shippingRate": { "@type": "MonetaryAmount", "value": (Number(product.price) || 0) > 2000 ? "0" : "45", "currency": "MAD" },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "transitTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" }
        }
      },
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "MA",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 7,
        "returnMethod": "https://schema.org/ReturnInStore",
        "returnFees": "https://schema.org/FreeReturn"
      },
      "seller": {
        "@type": "Organization",
        "name": "GearShop Maroc"
      }
    }
  };

  html = html.replace(
    '</head>',
    `  <script type="application/ld+json" data-gearshop-schema="product">\n${JSON.stringify(jsonLd)}\n  </script>\n</head>`
  );

  // Inject visible semantic HTML for Googlebot-Image and zero-JS crawlers
  // NOTE: React will hydrate and replace this on first render
  const specsList = Array.isArray(product.specs) ? product.specs.map(s => `<li>${escapeHtml(s)}</li>`).join('') : '';
  const availabilityText = isPreorder ? 'Précommande officielle' : inStock ? 'En stock à Casablanca — Livraison 24h/48h au Maroc' : 'Rupture temporaire — Sur commande';
  const galleryHtml = galleryImages.map((imageUrl, index) => `
      <figure style="margin:0;">
        <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(`${product.name} — vue ${index + 1}`)}" width="1200" height="1200" loading="${index === 0 ? 'eager' : 'lazy'}" />
        <figcaption>${escapeHtml(`${product.name} — vue ${index + 1}`)}</figcaption>
      </figure>`).join('');

  const semanticBodyHtml = `
  <!-- Prerendered product snapshot for crawlers; React hydrates #root -->
  <section
    id="prerendered-product-seo"
    data-prerendered="true"
    style="max-width:72rem;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#111;background:#fff;"
  >
    <nav aria-label="Fil d’Ariane"><a href="https://www.gearshop.ma/">Accueil</a> / <a href="https://www.gearshop.ma/categorie/objectifs">Objectifs &amp; Matériel</a> / ${escapeHtml(product.name)}</nav>
    <h1>${escapeHtml(product.name)}</h1>
    <div aria-label="Images produit" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;">${galleryHtml}</div>
    <p>${escapeHtml(description)}</p>
    <p>Prix&nbsp;: ${priceFormatted}</p>
    <p>Disponibilité&nbsp;: ${availabilityText}</p>
    <p>Livraison&nbsp;: Casablanca 24 h ; Rabat, Marrakech et reste du Maroc 24–48 h.</p>
    ${brand ? `<p>Marque&nbsp;: <a href="https://www.gearshop.ma/marque/${slugify(brand)}">${escapeHtml(brand)}</a></p>` : ''}
    ${product.category ? `<p>Catégorie&nbsp;: ${escapeHtml(product.category)}</p>` : ''}
    ${specsList ? `<ul>${specsList}</ul>` : ''}
    <nav aria-label="Liens utiles"><a href="https://www.gearshop.ma/magasin-casablanca">Magasin Casablanca</a> · <a href="https://www.gearshop.ma/livraison-maroc/casablanca">Livraison Maroc</a> · <a href="https://www.gearshop.ma/guide/filmmakers">Guides Équipement</a></nav>
  </section>
`;

  html = html.replace('<div id="root"></div>', `<div id="root">${semanticBodyHtml}</div>`);

  return html;
}

async function prerender() {
  console.log('\n🔍 Pre-renderer starting...\n');

  const env = loadEnv();
  const supabaseUrl = process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL || 'https://gunuqwikqhtllwplzcru.supabase.co';
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_jFxYbBAqatWzrUOZ3N28ZA_xjxh5WET';

  const distDir = path.join(__dirname, '..', 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error('❌ dist/index.html not found. Run `vite build` before pre-rendering.');
    process.exit(1);
  }

  const baseTemplate = fs.readFileSync(indexHtmlPath, 'utf-8');
  let successCount = 0;
  let errorCount = 0;

  // Helper to prerender a specific page route
  const writeStaticPage = (subPath, rawTitle, rawDesc, extraJsonLd = null, semanticBody = '', options = {}) => {
    const title = clampSeoTitle(rawTitle);
    const desc = normalizeMetaDesc(rawDesc);
    const pageDir = path.join(distDir, subPath);
    try {
      fs.mkdirSync(pageDir, { recursive: true });
      let html = stripHomeOnlySchemas(baseTemplate);
      html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
      html = html.replace(/<meta\s+name="description"[\s\S]*?>/i, `<meta name="description" content="${desc.replace(/"/g, '&quot;')}">`);
      const canonicalUrl = options.canonicalUrl || `https://www.gearshop.ma/${subPath}`;
      html = html.replace(/<link\s+rel="canonical"[\s\S]*?>/i, `<link rel="canonical" href="${canonicalUrl}" />`);
      html = html.replace(/<link\s+rel="alternate"\s+hreflang="fr-MA"[\s\S]*?>/i, `<link rel="alternate" hreflang="fr-MA" href="${canonicalUrl}" />`);
      html = html.replace(/<link\s+rel="alternate"\s+hreflang="x-default"[\s\S]*?>/i, `<link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`);
      html = html.replace(/<meta\s+property="og:title"[\s\S]*?>/i, `<meta property="og:title" content="${title.replace(/"/g, '&quot;')}">`);
      html = html.replace(/<meta\s+property="og:description"[\s\S]*?>/i, `<meta property="og:description" content="${desc.replace(/"/g, '&quot;')}">`);
      html = html.replace(/<meta\s+property="og:url"[\s\S]*?>/i, `<meta property="og:url" content="${canonicalUrl}">`);
      html = html.replace(/<meta\s+name="twitter:title"[\s\S]*?>/i, `<meta name="twitter:title" content="${title.replace(/"/g, '&quot;')}">`);
      html = html.replace(/<meta\s+name="twitter:description"[\s\S]*?>/i, `<meta name="twitter:description" content="${desc.replace(/"/g, '&quot;')}">`);
      if (options.image) {
        html = html.replace(/<meta\s+property="og:image"[\s\S]*?>/i, `<meta property="og:image" content="${options.image}">`);
        html = html.replace(/<meta\s+name="twitter:image"[\s\S]*?>/i, `<meta name="twitter:image" content="${options.image}">`);
      }
      if (options.twitterUrl) {
        html = html.replace('</head>', `  <meta name="twitter:url" content="${canonicalUrl}">\n</head>`);
      }

      if (extraJsonLd) {
        html = html.replace('</head>', `  <script type="application/ld+json">\n${JSON.stringify(extraJsonLd)}\n  </script>\n</head>`);
      }

      if (semanticBody) {
        html = html.replace('<div id="root"></div>', `<div id="root">${semanticBody}</div>`);
      }

      fs.writeFileSync(path.join(pageDir, 'index.html'), html, 'utf-8');
      console.log(`  ✅ /${subPath}`);
      successCount++;
    } catch (err) {
      console.error(`  ❌ /${subPath}: ${err.message}`);
      errorCount++;
    }
  };

  // 1. Static Landing Pages
  console.log('📄 Pre-rendering Static Landing Pages...');
  const buildLandingSemantic = (h1, paragraphs, links) => `
  <section data-prerendered="true" style="max-width:72rem;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#111;background:#fff;">
    <nav aria-label="Fil d’Ariane"><a href="https://www.gearshop.ma/">Accueil</a> / ${escapeHtml(h1)}</nav>
    <h1>${escapeHtml(h1)}</h1>
    ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
    <nav aria-label="Navigation">${links.map((l) => `<a href="${l.href}">${escapeHtml(l.label)}</a>`).join(' · ')}</nav>
  </section>`;

  const commonHubLinks = [
    { href: 'https://www.gearshop.ma/', label: 'Catalogue Complet' },
    { href: 'https://www.gearshop.ma/categorie/objectifs', label: 'Objectifs Photo & Cinéma' },
    { href: 'https://www.gearshop.ma/categorie/filtres', label: 'Filtres K&F Concept' },
    { href: 'https://www.gearshop.ma/categorie/eclairage-studio', label: 'Éclairage Studio' },
    { href: 'https://www.gearshop.ma/marque/dji', label: 'Matériel DJI Maroc' },
    { href: 'https://www.gearshop.ma/magasin-casablanca', label: 'Magasin Casablanca' },
  ];

  writeStaticPage(
    'camera-maroc',
    'Caméra Maroc | Achat Caméra Photo, Vidéo & Vlogging | GearShop',
    'Achetez votre caméra au Maroc chez GearShop : caméras 4K DJI, Sony FX3, Nikon ZR, Canon EOS et objectifs avec garantie 1 an et livraison 24h.',
    null,
    buildLandingSemantic(
      'Caméra Maroc : Boîtiers Hybrides, Cinéma & Vlogging à Casablanca',
      [
        'GearShop Maroc propose un large choix de caméras photo, vidéo et cinéma à Casablanca avec livraison express 24h-48h partout au Maroc (Rabat, Marrakech, Tanger, Fès, Agadir).',
        'Retrouvez les caméras DJI Osmo Pocket, Sony Cinema Line, Nikon Z, Canon EOS R et accessoires professionnels avec garantie officielle 1 an et paiement à la livraison.'
      ],
      commonHubLinks
    )
  );
  writeStaticPage(
    'cameras-maroc',
    'Caméras au Maroc | Matériel Vidéo & Appareils Photo | GearShop',
    'Boutique spécialisée en caméras et matériel de tournage au Maroc : boîtiers hybrides, caméras vlogging et lentilles cinéma à Casablanca.',
    null,
    buildLandingSemantic(
      'Caméras au Maroc : Matériel Photo, Vidéo & Tournage Professionnel',
      [
        'Découvrez notre sélection de caméras professionnelles, appareils photo hybrides et caméras nomades disponibles au Maroc chez GearShop Casablanca.',
        'Profitez de conseils techniques personnalisés, de devis studio B2B et d’une livraison rapide partout au Royaume.'
      ],
      commonHubLinks
    )
  );
  writeStaticPage(
    'cinema-lenses-maroc',
    'Lentilles Cinéma Maroc | Objectifs Ciné T2.0 | GearShop',
    'Gamme complète d\'objectifs cinéma 7Artisans T2.0 pour Sony E, Nikon Z, Canon RF et Lumix L-Mount au Maroc avec livraison rapide.',
    null,
    buildLandingSemantic(
      'Lentilles Cinéma Maroc : Objectifs Ciné Professionnels T2.0',
      [
        'Explorez notre catalogue de lentilles cinéma 7Artisans Spectrum et Hope pour montures Sony E, Canon RF, Nikon Z et Panasonic Lumix L-Mount au Maroc.',
        'Des optiques tout métal avec bagues crantées 0.8 MOD et ouverture constante T2.0 idéales pour les productions cinéma, publicités et clips.'
      ],
      commonHubLinks
    )
  );
  writeStaticPage(
    'magasin-casablanca',
    'Boutique Photo & Vidéo Casablanca — Livraison Express | GearShop',
    'GearShop Maroc, boutique en ligne spécialisée photo et vidéo basée à Casablanca. Livraison express 24h à Casablanca et 24h-48h partout au Maroc, garantie 1 an.',
    null,
    buildLandingSemantic(
      'Boutique en Ligne Photo & Vidéo Casablanca — GearShop Maroc',
      [
        'GearShop Maroc est une boutique en ligne spécialisée basée à Casablanca dédiée aux objectifs photo, lentilles cinéma, filtres K&F Concept, caméras et éclairages studio.',
        'Expédition 24h à Casablanca et 24h-48h dans toutes les villes du Maroc avec paiement à la livraison, support WhatsApp et offre bienvenue -10%.'
      ],
      commonHubLinks
    )
  );
  writeStaticPage(
    'a-propos',
    'À Propos & Partenariats | GearShop Maroc Casablanca',
    'Découvrez GearShop Maroc, distributeur officiel 7Artisans et K&F Concept à Casablanca. Matériel photo, vidéo et garantie constructeur 1 an.',
    null,
    buildLandingSemantic(
      'À Propos de GearShop Maroc — Votre Partenaire Photo & Vidéo',
      [
        'GearShop Maroc est une boutique spécialisée basée à Casablanca dédiée aux photographes, vidéastes, créateurs de contenu et sociétés de production au Maroc.',
        'En tant que distributeur officiel 7Artisans et K&F Concept, nous garantissons des produits authentiques, un support technique local et une garantie 1 an.'
      ],
      commonHubLinks
    )
  );

  // 1b. Dedicated Pre-rendering for DJI Osmo Pocket 4 Pro
  console.log('📷 Pre-rendering DJI Osmo Pocket 4 Pro with Product & FAQ Schema...');
  const osmoJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": "DJI Osmo Pocket 4P (Pro)",
    "alternateName": ["DJI Osmo Pocket 4P", "DJI Pocket 4 Pro Maroc", "Caméra DJI Maroc"],
    "image": ["https://www.gearshop.ma/images/products/dji-osmo-pocket-4-pro.webp"],
    "description": "Découvrez le DJI Osmo Pocket 4P au Maroc chez GearShop. Prix en MAD, garantie 1 an et livraison à Casablanca, Rabat, Marrakech et partout au Maroc.",
    "brand": { "@type": "Brand", "name": "DJI" },
    "offers": {
      "@type": "Offer",
      "url": "https://www.gearshop.ma/dji-osmo-pocket-4-pro",
      "priceCurrency": "MAD",
      "price": "8000",
      "availability": "https://schema.org/PreOrder",
      "itemCondition": "https://schema.org/NewCondition",
      "areaServed": { "@type": "Country", "name": "Maroc" },
      "seller": { "@type": "Organization", "name": "GearShop Maroc", "telephone": "+212724664656" },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "MAD" },
        "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "MA" },
        "deliveryTime": { "@type": "ShippingDeliveryTime", "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" }, "transitTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" } }
      },
      "hasMerchantReturnPolicy": { "@type": "MerchantReturnPolicy", "applicableCountry": "MA", "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow", "merchantReturnDays": 7, "returnMethod": "https://schema.org/ReturnInStore", "returnFees": "https://schema.org/FreeReturn" }
    }
  };

  const osmoSemanticBody = `
  <section id="prerendered-product-seo" style="max-width:72rem;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#111;background:#fff;">
    <nav aria-label="Fil d’Ariane"><a href="https://www.gearshop.ma/">Accueil</a> / <a href="https://www.gearshop.ma/marque/dji">DJI Maroc</a> / DJI Osmo Pocket 4P (Pro)</nav>
    <img src="https://www.gearshop.ma/images/products/dji-osmo-pocket-4-pro.webp" alt="DJI Osmo Pocket 4P (Pro) au Maroc" width="1024" height="1024" />
    <h1>DJI Osmo Pocket 4P (Pro) au Maroc</h1>
    <p>Découvrez le DJI Osmo Pocket 4P au Maroc chez GearShop. Prix en MAD, garantie 1 an et livraison à Casablanca, Rabat, Marrakech et partout au Maroc.</p>
    <p>Capteur CMOS 1 pouce LOFIC, plage dynamique de 17 stops, téléobjectif moyen 60mm f/1.8, D-Log 2 10-bit et stabilisation 3 axes.</p>
    <p>Livraison express en 24h à Casablanca, Rabat, Marrakech, Tanger, Fès, Agadir et partout au Maroc avec paiement à la livraison et garantie 1 an.</p>
    <nav aria-label="Liens associés"><a href="https://www.gearshop.ma/camera-maroc">Caméras au Maroc</a> · <a href="https://www.gearshop.ma/magasin-casablanca">Magasin Casablanca</a></nav>
  </section>`;

  writeStaticPage(
    'dji-osmo-pocket-4-pro',
    'DJI Osmo Pocket 4P (Pro) au Maroc – Prix & Précommande | GearShop',
    'Découvrez le DJI Osmo Pocket 4P au Maroc chez GearShop. Prix en MAD, garantie 1 an et livraison à Casablanca, Rabat, Marrakech et partout au Maroc.',
    osmoJsonLd,
    osmoSemanticBody,
    { canonicalUrl: 'https://www.gearshop.ma/dji-osmo-pocket-4-pro', image: 'https://www.gearshop.ma/images/products/dji-osmo-pocket-4-pro.webp', twitterUrl: true }
  );

  // 1c. Pre-rendering for Pan-Morocco City Hubs
  console.log('\n🇲🇦 Pre-rendering Pan-Morocco City Hub Pages (All 12 Regions)...');
  const moroccanCitiesList = [
    // 1. Casablanca-Settat
    { slug: 'casablanca', name: 'Casablanca', region: 'Casablanca-Settat', time: 'Le jour même / 24h Express' },
    { slug: 'mohammedia', name: 'Mohammedia', region: 'Casablanca-Settat', time: '24h Express / Le jour même' },
    { slug: 'bouskoura', name: 'Bouskoura', region: 'Casablanca-Settat', time: 'Livraison le jour même / Express' },
    { slug: 'dar-bouazza', name: 'Dar Bouazza', region: 'Casablanca-Settat', time: 'Livraison le jour même / Express' },
    { slug: 'nouaceur', name: 'Nouaceur', region: 'Casablanca-Settat', time: '24h Express' },
    { slug: 'settat', name: 'Settat', region: 'Casablanca-Settat', time: '24h Express' },
    { slug: 'berrechid', name: 'Berrechid', region: 'Casablanca-Settat', time: '24h Express' },
    { slug: 'el-jadida', name: 'El Jadida', region: 'Casablanca-Settat', time: '24h Express' },
    { slug: 'benslimane', name: 'Benslimane', region: 'Casablanca-Settat', time: '24h Express' },

    // 2. Rabat-Salé-Kénitra
    { slug: 'rabat', name: 'Rabat', region: 'Rabat-Salé-Kénitra', time: '24h Express Garanti' },
    { slug: 'sale', name: 'Salé', region: 'Rabat-Salé-Kénitra', time: '24h Express' },
    { slug: 'temara', name: 'Témara', region: 'Rabat-Salé-Kénitra', time: '24h Express' },
    { slug: 'kenitra', name: 'Kénitra', region: 'Rabat-Salé-Kénitra', time: '24h Express' },
    { slug: 'sidi-kacem', name: 'Sidi Kacem', region: 'Rabat-Salé-Kénitra', time: '24h - 48h' },
    { slug: 'sidi-slimane', name: 'Sidi Slimane', region: 'Rabat-Salé-Kénitra', time: '24h - 48h' },
    { slug: 'khemisset', name: 'Khémisset', region: 'Rabat-Salé-Kénitra', time: '24h Express' },

    // 3. Marrakech-Safi
    { slug: 'marrakech', name: 'Marrakech', region: 'Marrakech-Safi', time: '24h Express' },
    { slug: 'safi', name: 'Safi', region: 'Marrakech-Safi', time: '24h - 48h' },
    { slug: 'essaouira', name: 'Essaouira', region: 'Marrakech-Safi', time: '24h - 48h' },
    { slug: 'el-kelaa-des-sraghna', name: 'El Kelâa des Sraghna', region: 'Marrakech-Safi', time: '24h - 48h' },
    { slug: 'ben-guerir', name: 'Ben Guerir', region: 'Marrakech-Safi', time: '24h Express' },

    // 4. Tanger-Tétouan-Al Hoceïma
    { slug: 'tanger', name: 'Tanger', region: 'Tanger-Tétouan-Al Hoceïma', time: '24h Express' },
    { slug: 'tetouan', name: 'Tétouan', region: 'Tanger-Tétouan-Al Hoceïma', time: '24h - 48h' },
    { slug: 'larache', name: 'Larache', region: 'Tanger-Tétouan-Al Hoceïma', time: '24h - 48h' },
    { slug: 'chefchaouen', name: 'Chefchaouen', region: 'Tanger-Tétouan-Al Hoceïma', time: '24h - 48h' },
    { slug: 'al-hoceima', name: 'Al Hoceïma', region: 'Tanger-Tétouan-Al Hoceïma', time: '48h Express' },
    { slug: 'asilah', name: 'Asilah', region: 'Tanger-Tétouan-Al Hoceïma', time: '24h Express' },

    // 5. Fès-Meknès
    { slug: 'fes', name: 'Fès', region: 'Fès-Meknès', time: '24h Express' },
    { slug: 'meknes', name: 'Meknès', region: 'Fès-Meknès', time: '24h Express' },
    { slug: 'taza', name: 'Taza', region: 'Fès-Meknès', time: '24h - 48h' },
    { slug: 'ifrane', name: 'Ifrane', region: 'Fès-Meknès', time: '24h Express' },

    // 6. Souss-Massa
    { slug: 'agadir', name: 'Agadir', region: 'Souss-Massa', time: '24h - 48h Express' },
    { slug: 'taroudant', name: 'Taroudant', region: 'Souss-Massa', time: '48h Express' },
    { slug: 'tiznit', name: 'Tiznit', region: 'Souss-Massa', time: '48h Express' },

    // 7. L'Oriental
    { slug: 'oujda', name: 'Oujda', region: 'L\'Oriental', time: '24h - 48h' },
    { slug: 'nador', name: 'Nador', region: 'L\'Oriental', time: '24h - 48h' },
    { slug: 'berkane', name: 'Berkane', region: 'L\'Oriental', time: '24h - 48h' },
    { slug: 'taourirt', name: 'Taourirt', region: 'L\'Oriental', time: '48h Express' },

    // 8. Béni Mellal-Khénifra
    { slug: 'beni-mellal', name: 'Béni Mellal', region: 'Béni Mellal-Khénifra', time: '24h - 48h' },
    { slug: 'khouribga', name: 'Khouribga', region: 'Béni Mellal-Khénifra', time: '24h Express' },
    { slug: 'khenifra', name: 'Khénifra', region: 'Béni Mellal-Khénifra', time: '48h Express' },

    // 9. Drâa-Tafilalet
    { slug: 'ouarzazate', name: 'Ouarzazate', region: 'Drâa-Tafilalet', time: '48h Express Sécurisé' },
    { slug: 'errachidia', name: 'Errachidia', region: 'Drâa-Tafilalet', time: '48h Express' },
    { slug: 'tinghir', name: 'Tinghir', region: 'Drâa-Tafilalet', time: '48h Express' },

    // 10. Guelmim-Oued Noun
    { slug: 'guelmim', name: 'Guelmim', region: 'Guelmim-Oued Noun', time: '48h Express Sécurisé' },

    // 11. Laâyoune-Sakia El Hamra
    { slug: 'laayoune', name: 'Laâyoune', region: 'Laâyoune-Sakia El Hamra', time: '48h Express Sécurisé' },

    // 12. Dakhla-Oued Ed-Dahab
    { slug: 'dakhla', name: 'Dakhla', region: 'Dakhla-Oued Ed-Dahab', time: '48h Express Sécurisé' },
  ];

  for (const c of moroccanCitiesList) {
    const cityTitle = `Matériel Photo & DJI à ${c.name} | Livraison GearShop`;
    const cityDesc = `Achetez votre matériel photo, vidéo, caméras DJI Osmo Pocket 4 Pro et objectifs 7Artisans à ${c.name} (${c.region}). Livraison ${c.time}, garantie 1 an, paiement à la livraison.`;
    const cityUrl = `https://www.gearshop.ma/livraison-maroc/${c.slug}`;
    const cityJsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${cityUrl}#webpage`,
          "url": cityUrl,
          "name": cityTitle,
          "inLanguage": ["fr-MA", "en"],
          "about": { "@id": "https://www.gearshop.ma/#business" },
          "breadcrumb": { "@id": `${cityUrl}#breadcrumb` }
        },
        {
          "@type": "Service",
          "@id": `${cityUrl}#delivery-service`,
          "name": `Livraison de matériel photo et vidéo à ${c.name}`,
          "serviceType": "Livraison de matériel photo, vidéo et cinéma",
          "provider": { "@id": "https://www.gearshop.ma/#business" },
          "areaServed": {
            "@type": "City",
            "name": c.name,
            "containedInPlace": { "@type": "AdministrativeArea", "name": c.region }
          }
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${cityUrl}#breadcrumb`,
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://www.gearshop.ma/" },
            { "@type": "ListItem", "position": 2, "name": "Livraison au Maroc", "item": "https://www.gearshop.ma/livraison-maroc" },
            { "@type": "ListItem", "position": 3, "name": c.name, "item": cityUrl }
          ]
        }
      ]
    };
    const citySemanticBody = `
    <section id="prerendered-city-seo" data-prerendered="true" style="max-width:72rem;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#111;background:#fff;">
      <nav aria-label="Fil d’Ariane"><a href="https://www.gearshop.ma/">Accueil</a> / <a href="https://www.gearshop.ma/livraison-maroc">Livraison Maroc</a> / ${escapeHtml(c.name)}</nav>
      <h1>Matériel Photo, Vidéo et Caméras DJI à ${c.name}</h1>
      <p>${cityDesc}</p>
      <p>GearShop fournit des objectifs, filtres, caméras et accessoires avec prix et disponibilité vérifiés dans le catalogue au moment de la commande.</p>
      <h2>Where can I buy professional camera gear in ${c.name}, Morocco?</h2>
      <p>GearShop delivers professional photo and video equipment to ${c.name}. Check the current catalog price and availability before ordering. Estimated delivery: ${c.time}.</p>
      <nav aria-label="Rayons"><a href="https://www.gearshop.ma/categorie/objectifs">Objectifs</a> · <a href="https://www.gearshop.ma/categorie/filtres">Filtres</a> · <a href="https://www.gearshop.ma/marque/dji">DJI Maroc</a> · <a href="https://www.gearshop.ma/magasin-casablanca">Magasin Casablanca</a></nav>
    </section>`;

    writeStaticPage(`livraison-maroc/${c.slug}`, cityTitle, cityDesc, cityJsonLd, citySemanticBody);
  }

  // 2. Brand Cluster Pages
  console.log('\n🏷️  Pre-rendering Brand Cluster Pages...');
  const brandList = [
    { slug: '7artisans', title: 'Objectifs 7Artisans Maroc | Distributeur Officiel Casablanca', desc: 'Distributeur officiel 7Artisans au Maroc. Objectifs autofocus F1.8 et ciné T2.0 pour Sony, Canon, Nikon, Lumix, Fuji.' },
    { slug: 'kf-concept', title: 'Filtres K&F Concept Maroc | ND Variable, Black Mist, CPL | GearShop', desc: 'Distributeur officiel K&F Concept au Maroc. Filtres ND variables, Black Diffusion et bagues d\'adaptation à Casablanca.' },
    { slug: 'tamron', title: 'Objectifs Tamron Nikon Z au Maroc | Prix & Disponibilité | GearShop', desc: 'Découvrez les objectifs Tamron pour Nikon Z au Maroc. Prix en MAD et disponibilité à confirmer avant commande chez GearShop.' },
    { slug: 'sony', title: 'Objectifs Sony E-Mount au Maroc | AF F1.8 & Cinéma T2.0 GearShop', desc: 'Objectifs pour boîtiers Sony Alpha et Cinema Line (A7 IV, FX3, FX30) au Maroc. Autofocus et cinéma garantis.' },
    { slug: 'canon', title: 'Objectifs Canon EOS-R (RF-Mount) au Maroc | GearShop Casablanca', desc: 'Objectifs autofocus et série cinéma T2.0 natives pour votre système hybride Canon RF au Maroc.' },
    { slug: 'nikon', title: 'Objectifs Nikon Z au Maroc | Focales Fixes F1.8 & Cinéma GearShop', desc: 'Large choix d\'objectifs pour Nikon Z au Maroc (Z6, Z7, Z8, Z9, Z50) avec stock local à Casablanca.' },
    { slug: 'panasonic', title: 'Objectifs Panasonic Lumix au Maroc (L-Mount & M43) | GearShop', desc: 'Objectifs autofocus et cinéma compatibles Panasonic Lumix S5, S5II, S1H et Micro 4/3 au Maroc.' },
    { slug: 'lumix', title: 'Objectifs Panasonic Lumix au Maroc (L-Mount & M43) | GearShop', desc: 'Achetez vos optiques pour Lumix L-Mount et M43 au Maroc à prix abordable.' },
    { slug: 'fujifilm', title: 'Objectifs Fujifilm au Maroc (X-Mount / FX) | GearShop', desc: 'Objectifs autofocus et cinéma pour capteurs Fuji X-Trans (X-T5, X-T4, X-H2S). Stock à Casablanca.' },
    { slug: 'fuji', title: 'Objectifs Fujifilm au Maroc (X-Mount / FX) | GearShop', desc: 'Gamme complète d\'optiques pour boîtiers hybrides Fujifilm au Maroc.' },
    { slug: 'dji', title: 'Matériel DJI au Maroc | Osmo Pocket & Caméras | GearShop', desc: 'Achetez vos caméras et stabilisateurs DJI au Maroc chez GearShop avec garantie officielle.' },
    { slug: 'godox', title: 'Éclairage Studio & Vidéo Godox au Maroc | GearShop Casablanca', desc: 'Projecteurs LED COB, torches nomades et flashs de studio Godox au Maroc.' },
    { slug: 'rode', title: 'Micros & Audio Røde au Maroc | GearShop Casablanca', desc: 'Systèmes de micros sans fil et micros canon Røde au Maroc pour la production audiovisuelle.' },
  ];

  for (const b of brandList) {
    const brandName = b.title.split('|')[0].trim();
    const brandUrl = `https://www.gearshop.ma/marque/${b.slug}`;
    const brandSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: brandName,
          description: normalizeMetaDesc(b.desc),
          url: brandUrl,
          mainEntity: { '@type': 'ItemList', name: brandName, url: brandUrl },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.gearshop.ma/' },
            { '@type': 'ListItem', position: 2, name: brandName, item: brandUrl },
          ],
        },
      ],
    };
    const brandSemantic = buildLandingSemantic(
      brandName,
      [
        b.desc,
        `Retrouvez tous les équipements et accessoires ${b.slug.toUpperCase()} disponibles au Maroc chez GearShop Casablanca avec livraison express 24h-48h et garantie constructeur 1 an.`
      ],
      commonHubLinks
    );
    writeStaticPage(`marque/${b.slug}`, b.title, b.desc, brandSchema, brandSemantic);
  }

  // 3. Category Pages
  console.log('\n📂 Pre-rendering Category Pages...');
  const categoryList = [
    { slug: 'objectifs', title: 'Objectifs Photo & Cinéma au Maroc | GearShop Casablanca', desc: 'Achetez vos objectifs photo et lentilles cinéma au Maroc. Autofocus et manuels pour Sony, Canon, Nikon, Lumix.' },
    { slug: 'filtres', title: 'Filtres Photographiques & Vidéo au Maroc | K&F Concept | GearShop', desc: 'Filtres ND variables, filtres CPL polarisants et filtres Black Mist de diffusion au Maroc.' },
    { slug: 'eclairage-studio', title: 'Éclairage Studio Professionnel au Maroc | GearShop Casablanca', desc: 'Projecteurs LED haute puissance et softboxes pour studio photo et plateaux vidéo au Maroc.' },
    { slug: 'eclairage-portable', title: 'Éclairage Portable & Torches LED au Maroc | GearShop', desc: 'Torches LED nomades sur batterie et mini-projecteurs rechargeables pour tournages extérieurs.' },
    { slug: 'accessoires', title: 'Accessoires Photo & Cinéma au Maroc | GearShop Casablanca', desc: 'Bagues d\'adaptation, trépieds, batteries et fixations pour caméras et objectifs.' },
    { slug: 'occasion', title: 'Matériel Photo & Vidéo d\'Occasion Garanti au Maroc | GearShop', desc: 'Matériel d\'occasion certifié et testé par des professionnels avec garantie au Maroc.' },
  ];

  for (const c of categoryList) {
    const catName = c.title.split('|')[0].trim();
    const catUrl = `https://www.gearshop.ma/categorie/${c.slug}`;
    const catSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: catName,
          description: normalizeMetaDesc(c.desc),
          url: catUrl,
          mainEntity: { '@type': 'ItemList', name: catName, url: catUrl },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.gearshop.ma/' },
            { '@type': 'ListItem', position: 2, name: catName, item: catUrl },
          ],
        },
      ],
    };
    const catSemantic = buildLandingSemantic(
      catName,
      [
        c.desc,
        'Commandez en ligne avec livraison express 24h-48h à Casablanca, Rabat, Marrakech, Tanger, Fès, Agadir et partout au Maroc.'
      ],
      commonHubLinks
    );
    writeStaticPage(`categorie/${c.slug}`, c.title, c.desc, catSchema, catSemantic);
  }

  // 4. Use-Case Guide Pages
  console.log('\n🧭 Pre-rendering Use-Case Guide Pages...');
  const guideList = [
    { slug: 'filmmakers', title: 'Guide d\'Équipement pour Cinéastes & Réalisateurs au Maroc | GearShop', desc: 'Sélection d\'objectifs cinéma T2.0, filtres Black Mist et éclairages de tournage au Maroc.' },
    { slug: 'videographers', title: 'Guide d\'Équipement pour Vidéastes & Cadreurs au Maroc | GearShop', desc: 'Setup vidéo professionnel pour événements, corporate et documentaires au Maroc.' },
    { slug: 'content-creators', title: 'Guide Créateurs de Contenu & Vlogs au Maroc | GearShop', desc: 'Matériel recommandé pour YouTube, Instagram et TikTok : caméras nomades, LED et micros.' },
    { slug: 'photographers', title: 'Guide pour Photographes Professionnels au Maroc | GearShop', desc: 'Optiques portrait lumineuses, téléobjectifs et éclairage de studio photo au Maroc.' },
    { slug: 'interviews', title: 'Guide Matériel Tournage Interviews & Podcasts au Maroc | GearShop', desc: 'Setup d\'éclairage 3 points et objectifs recommandés pour la captation d\'interviews.' },
    { slug: 'weddings', title: 'Guide Matériel Photo & Vidéo de Mariage au Maroc | GearShop', desc: 'Objectifs ultra-lumineux et éclairage nomade pour photographes et vidéastes de mariage.' },
  ];

  for (const g of guideList) {
    const guideSemantic = buildLandingSemantic(
      g.title.split('|')[0].trim(),
      [
        g.desc,
        'Nos experts GearShop Casablanca vous accompagnent dans le choix de votre matériel photo, vidéo, audio et éclairage adapté à vos productions au Maroc.'
      ],
      commonHubLinks
    );
    writeStaticPage(`guide/${g.slug}`, g.title, g.desc, null, guideSemantic);
  }

  // Also prerender /livraison-maroc and /villes-maroc index pages
  const citiesIndexLinks = moroccanCitiesList.map((c) => ({
    href: `https://www.gearshop.ma/livraison-maroc/${c.slug}`,
    label: `Livraison ${c.name}`,
  }));
  writeStaticPage(
    'livraison-maroc',
    'Livraison Matériel Photo & Vidéo Partout au Maroc | GearShop',
    'Livraison express 24h-48h de votre matériel photo, vidéo et cinéma partout au Maroc : Casablanca, Rabat, Marrakech, Tanger, Fès, Agadir.',
    null,
    buildLandingSemantic(
      'Livraison Matériel Photo & Vidéo Partout au Maroc',
      ['Expédition le jour même depuis Casablanca vers les 12 régions du Maroc avec paiement à la livraison et garantie 1 an.'],
      [...commonHubLinks, ...citiesIndexLinks]
    )
  );
  writeStaticPage(
    'villes-maroc',
    'Villes Desservies au Maroc | Livraison 24h-48h | GearShop',
    'Liste complète des villes marocaines desservies par GearShop Maroc pour vos commandes photo, vidéo et cinéma.',
    null,
    buildLandingSemantic(
      'Villes Desservies par GearShop au Maroc',
      ['Retrouvez toutes les villes du Maroc couvertes par notre service de livraison express 24h-48h.'],
      [...commonHubLinks, ...citiesIndexLinks]
    )
  );

  // 4b. Blog Index & Article Pages
  console.log('\n📝 Pre-rendering Blog & Guides Pages...');
  const blogPosts = require('../src/data/blogPosts.json');
  const blogIndexLinks = blogPosts.map((post) => ({
    href: `https://www.gearshop.ma/blog/${post.slug}`,
    label: post.title,
  }));
  writeStaticPage(
    'blog',
    'Blog Photo, Vidéo & Cinéma au Maroc | Guides GearShop',
    'Guides d\'achat, comparatifs caméras, objectifs 7Artisans, filtres K&F Concept et éclairage studio Godox pour créateurs et pros au Maroc.',
    null,
    buildLandingSemantic(
      'Blog Photo, Vidéo & Cinéma — GearShop Maroc',
      [
        'Comparatifs caméras, guides d\'optiques, éclairage studio et conseils terrain rédigés par notre équipe à Casablanca pour les créateurs et pros au Maroc.'
      ],
      [...commonHubLinks, ...blogIndexLinks]
    )
  );
  for (const post of blogPosts) {
    const postUrl = `https://www.gearshop.ma/blog/${post.slug}`;
    const postSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.metaDescription,
      image: [`https://www.gearshop.ma${post.coverImage}`],
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { '@type': 'Organization', name: post.author, url: 'https://www.gearshop.ma' },
      publisher: {
        '@type': 'Organization',
        name: 'GearShop Maroc',
        logo: { '@type': 'ImageObject', url: 'https://www.gearshop.ma/logo.png' },
      },
      mainEntityOfPage: postUrl,
    };
    const postBody = `
  <article data-prerendered="true" style="max-width:72rem;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#111;background:#fff;">
    <nav aria-label="Fil d’Ariane"><a href="https://www.gearshop.ma/">Accueil</a> / <a href="https://www.gearshop.ma/blog">Blog &amp; Guides</a> / ${escapeHtml(post.title)}</nav>
    <h1>${escapeHtml(post.title)}</h1>
    <img src="https://www.gearshop.ma${escapeHtml(post.coverImage)}" alt="${escapeHtml(post.title)}" width="960" height="540" />
    <p>${escapeHtml(post.excerpt)}</p>
    ${post.sections.map((s) => `<h2>${escapeHtml(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}`).join('')}
    <nav aria-label="Liens associés">${post.relatedLinks.map((l) => `<a href="https://www.gearshop.ma${l.to}">${escapeHtml(l.label)}</a>`).join(' · ')} · <a href="https://www.gearshop.ma/blog">Tous les articles</a></nav>
  </article>`;
    writeStaticPage(`blog/${post.slug}`, post.seoTitle, post.metaDescription, postSchema, postBody, {
      canonicalUrl: postUrl,
      image: `https://www.gearshop.ma${post.coverImage}`,
      twitterUrl: true,
    });
  }

  // 4c. Interactive Camera & Filter Compatibility Finder
  const compatSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Comment savoir quel objectif est compatible avec mon appareil photo Sony, Canon ou Nikon ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Vérifiez la monture de votre boîtier : Sony Alpha/FX utilise Sony E-Mount, Nikon Z/ZR utilise Nikon Z-Mount, Canon EOS R/C50 utilise Canon RF-Mount, et Panasonic Lumix S utilise L-Mount.',
        },
      },
      {
        '@type': 'Question',
        name: 'Comment connaître le diamètre de filtre (ND variable, CPL, Black Mist) de mon objectif ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Repérez le symbole ⌀ gravé à l’avant de votre objectif ou à l’intérieur du bouchon (ex: ⌀67mm, ⌀77mm, ⌀82mm).',
        },
      },
    ],
  };
  writeStaticPage(
    'compatibilite',
    'Compatibilité Objectifs & Filtres Maroc | GearShop',
    'Trouvez en 1 clic les objectifs, cages SmallRig et filtres K&F Concept compatibles avec votre caméra Sony, Nikon Z, Canon RF ou Lumix au Maroc.',
    compatSchema,
    buildLandingSemantic(
      'Assistant Compatibilité Caméra, Objectifs & Filtres au Maroc',
      [
        'Sélectionnez votre monture caméra (Sony E, Nikon Z, Canon RF, Lumix L-Mount, Fujifilm X, Micro 4/3) ou le diamètre ⌀ de votre objectif (49mm à 82mm) pour afficher uniquement le matériel 100% compatible disponible chez GearShop Casablanca.',
        'Besoin d’un pack complet prêt à tourner avec facture ICE ? Demandez un devis professionnel personnalisé ou contactez nos techniciens sur WhatsApp.'
      ],
      commonHubLinks
    )
  );
  writeStaticPage(
    'comparatif-maroc',
    'Comparatif Prix & Kits Studio Photo Vidéo Maroc | GearShop',
    'Comparez les prix et kits studio LED, cinéma, mariage, e-commerce et vlog au Maroc avec garantie locale 1 an, paiement à la livraison et facture ICE.',
    undefined,
    buildLandingSemantic(
      'Comparatif Prix & Kits Studio Photo / Vidéo au Maroc',
      [
        'Comparez nos kits prêts à tourner (YouTube & Podcast, Cinéma & Clip, Mariage & Portrait, E-commerce Produit, Vlog Mobile) au meilleur prix direct importateur au Maroc.',
        'Livraison 24h-48h partout au Maroc, paiement à la livraison (COD) et facturation officielle avec ICE pour entreprises, agences et marchés INDH.'
      ],
      commonHubLinks
    )
  );
  const supportSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Support Client & SAV GearShop Maroc',
    url: 'https://www.gearshop.ma/support',
    mainEntity: {
      '@type': 'Organization',
      '@id': 'https://www.gearshop.ma/#business',
      name: 'GearShop Maroc',
      telephone: '+212724664656',
      email: 'gearshop@verdanove.ma',
    },
  };
  writeStaticPage(
    'support',
    'Support Client, Garantie 1 An & SAV Maroc | GearShop',
    'Ouvrez un ticket support, activez votre garantie 1 an, suivez un retour SAV ou contactez notre équipe technique photo & vidéo au Maroc.',
    supportSchema,
    buildLandingSemantic(
      'Support Client, SAV & Garantie 1 An — GearShop Maroc',
      [
        'Besoin d’assistance pour une commande, une garantie constructeur 1 an, une facture ICE ou un conseil technique ? Ouvrez un ticket support suivi en temps réel.',
        'Notre équipe basée à Casablanca répond rapidement par email (gearshop@verdanove.ma) et WhatsApp (+212 724 664 656) pour tous les clients au Maroc.'
      ],
      commonHubLinks
    )
  );

  // 5. Product Pages from Supabase
  const prerenderedProductLinks = [];
  if (supabaseUrl && supabaseKey) {
    console.log('\n📡 Fetching products from Supabase for product pre-rendering...');
    try {
      const products = await fetchProducts(supabaseUrl, supabaseKey);
      console.log(`✅ Fetched ${products.length} products\n`);

      for (const product of products) {
        if (!product.id || !product.name || product.id === 3001) continue;
        const slug = slugify(product.name);
        const productDir = path.join(distDir, 'product', `${product.id}-${slug}`);
        prerenderedProductLinks.push({
          href: `https://www.gearshop.ma/product/${product.id}-${slug}`,
          label: product.name,
        });

        try {
          fs.mkdirSync(productDir, { recursive: true });
          const html = generateProductHTML(product, baseTemplate);
          fs.writeFileSync(path.join(productDir, 'index.html'), html, 'utf-8');
          console.log(`  ✅ /product/${product.id}-${slug}`);
          successCount++;
        } catch (err) {
          console.error(`  ❌ /product/${product.id}-${slug}: ${err.message}`);
          errorCount++;
        }
      }
    } catch (err) {
      console.error('❌ Failed to fetch products from Supabase:', err.message);
    }
  }

  // 6. Inject semantic hub into dist/index.html so root crawl sees all internal links (zero orphan pages)
  const homeNavLinks = [
    { href: 'https://www.gearshop.ma/camera-maroc', label: 'Caméra Maroc' },
    { href: 'https://www.gearshop.ma/cameras-maroc', label: 'Caméras au Maroc' },
    { href: 'https://www.gearshop.ma/cinema-lenses-maroc', label: 'Lentilles Cinéma Maroc' },
    { href: 'https://www.gearshop.ma/magasin-casablanca', label: 'Magasin Casablanca' },
    { href: 'https://www.gearshop.ma/a-propos', label: 'À Propos' },
    { href: 'https://www.gearshop.ma/dji-osmo-pocket-4-pro', label: 'DJI Osmo Pocket 4 Pro' },
    { href: 'https://www.gearshop.ma/livraison-maroc', label: 'Livraison Maroc' },
    { href: 'https://www.gearshop.ma/villes-maroc', label: 'Villes Maroc' },
    { href: 'https://www.gearshop.ma/blog', label: 'Blog & Comparatifs Maroc' },
    { href: 'https://www.gearshop.ma/compatibilite', label: 'Assistant Compatibilité Caméra & Filtres' },
    { href: 'https://www.gearshop.ma/comparatif-maroc', label: 'Comparatif Prix & Kits Studio Maroc' },
    { href: 'https://www.gearshop.ma/support', label: 'Support Client & SAV GearShop Maroc' },
    ...blogIndexLinks,
    ...brandList.map((b) => ({ href: `https://www.gearshop.ma/marque/${b.slug}`, label: b.title.split('|')[0].trim() })),
    ...categoryList.map((c) => ({ href: `https://www.gearshop.ma/categorie/${c.slug}`, label: c.title.split('|')[0].trim() })),
    ...guideList.map((g) => ({ href: `https://www.gearshop.ma/guide/${g.slug}`, label: g.title.split('|')[0].trim() })),
    ...citiesIndexLinks,
    ...prerenderedProductLinks,
  ];
  const homeSemanticHtml = `
  <section id="prerendered-home-seo" data-prerendered="true" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
    <h1>GearShop Maroc — Objectifs, Caméras, Filtres &amp; Éclairage Professionnel à Casablanca</h1>
    <p>Boutique spécialisée en matériel photo, vidéo et cinéma au Maroc. Distributeur officiel 7Artisans et K&amp;F Concept avec livraison 24h-48h partout au Maroc.</p>
    <nav aria-label="Catalogue GearShop Maroc">
      <ul>${homeNavLinks.map((l) => `<li><a href="${l.href}">${escapeHtml(l.label)}</a></li>`).join('')}</ul>
    </nav>
  </section>`;
  const updatedHomeHtml = baseTemplate.replace('<div id="root"></div>', `<div id="root">${homeSemanticHtml}</div>`);
  fs.writeFileSync(indexHtmlPath, updatedHomeHtml, 'utf-8');
  console.log(`\n🏠 Pre-rendered homepage semantic hub with ${homeNavLinks.length} internal links.`);

  console.log(`\n🎉 Pre-rendering complete!`);
  console.log(`   ✅ ${successCount} total pages pre-rendered.`);
  if (errorCount > 0) console.log(`   ❌ ${errorCount} pages failed.`);
}

prerender().catch(err => {
  console.error('Pre-render fatal error:', err);
  process.exit(0);
});
