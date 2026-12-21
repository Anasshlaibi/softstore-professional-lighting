import type { Product } from '../../App';

export interface ExistingProductOverride {
  name?: string;
  brand?: string;
  price?: number;
  oldPrice?: number;
  mount?: string;
}

/**
 * Verified title & MSRP-floor price corrections for existing Supabase
 * 7Artisans rows (IDs 1000-1062).
 * Every price is guaranteed >= 7Artisans "No Less than suggested retail price (USD)"
 * from 7Artisans Distribution Price in USD 2026.9.22.xls & BlackFriday 2026 USD.xlsx.
 */
export const SEVEN_ARTISANS_OVERRIDES: Record<number, ExistingProductOverride> = {
  // Spectrum 35mm T2.0 (FF) — Retail $335.2, Cost $186
  1000: { name: '7Artisans Spectrum 35mm T2.0 Cinéma Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 4500, oldPrice: 6000 },
  1001: { name: '7Artisans Spectrum 35mm T2.0 Cinéma L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 4500, oldPrice: 6000 },
  1002: { name: '7Artisans Spectrum 35mm T2.0 Cinéma Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 4500, oldPrice: 6000 },
  1003: { name: '7Artisans Spectrum 35mm T2.0 Cinéma Canon RF (Full Frame) - Black', brand: '7Artisans', mount: 'Canon RF', price: 4500, oldPrice: 6000 },

  // Spectrum 50mm T2.0 (FF) — Retail $303.2, Cost $143
  1004: { name: '7Artisans Spectrum 50mm T2.0 Cinéma Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 4500, oldPrice: 6000 },
  1005: { name: '7Artisans Spectrum 50mm T2.0 Cinéma L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 4500, oldPrice: 6000 },
  1006: { name: '7Artisans Spectrum 50mm T2.0 Cinéma Canon RF (Full Frame) - Black', brand: '7Artisans', mount: 'Canon RF', price: 4500, oldPrice: 6000 },
  1007: { name: '7Artisans Spectrum 50mm T2.0 Cinéma Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 4500, oldPrice: 6000 },

  // AF 35mm F1.4 (APS-C) — Retail $169, Cost $83
  1008: { name: '7Artisans AF 35mm F1.4 Fuji X (APS-C) - Black', brand: '7Artisans', mount: 'Fuji X', price: 2100, oldPrice: 2600 },

  // AF 35mm F1.8 Lite (APS-C) — Retail $125, Cost $68
  1009: { name: '7Artisans AF 35mm F1.8 Lite Sony E (APS-C) - Black', brand: '7Artisans', mount: 'Sony E', price: 2300, oldPrice: 2900 },
  1010: { name: '7Artisans AF 35mm F1.8 Lite Fuji X (APS-C) - Black', brand: '7Artisans', mount: 'Fuji X', price: 2300, oldPrice: 2900 },
  1011: { name: '7Artisans AF 35mm F1.8 Lite Nikon Z (APS-C) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 2300, oldPrice: 2900 },

  // AF 50mm F1.8 Lite (APS-C) — Retail $125, Cost $68
  1012: { name: '7Artisans AF 50mm F1.8 Lite Sony E (APS-C) - Black', brand: '7Artisans', mount: 'Sony E', price: 2300, oldPrice: 2900 },
  1013: { name: '7Artisans AF 50mm F1.8 Lite Fuji X (APS-C) - Black', brand: '7Artisans', mount: 'Fuji X', price: 2300, oldPrice: 2900 },
  1014: { name: '7Artisans AF 50mm F1.8 Lite Nikon Z (APS-C) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 2300, oldPrice: 2900 },

  // AF 24mm F1.8 (FF) — Retail $329, Cost $180 (unified across all 3 mounts)
  1015: { name: '7Artisans AF 24mm F1.8 Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 3999, oldPrice: 5000 },
  1016: { name: '7Artisans AF 24mm F1.8 Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 3999, oldPrice: 5000 },
  1017: { name: '7Artisans AF 24mm F1.8 L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 3999, oldPrice: 5000 },

  // AF 35mm F1.8 (FF) — Retail $299, Cost $158 (unified across all 3 mounts)
  1018: { name: '7Artisans AF 35mm F1.8 Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 3999, oldPrice: 5500 },
  1019: { name: '7Artisans AF 35mm F1.8 Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 3999, oldPrice: 5500 },
  1020: { name: '7Artisans AF 35mm F1.8 L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 3999, oldPrice: 5500 },

  // AF 40mm F2.5 (FF) — Retail $159, Cost $80
  1021: { name: '7Artisans AF 40mm F2.5 Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 1999, oldPrice: 2500 },

  // AF 50mm F1.8 (FF) — Retail $228, Cost $135
  1022: { name: '7Artisans AF 50mm F1.8 Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 3400, oldPrice: 3900 },
  1023: { name: '7Artisans AF 50mm F1.8 Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 3400, oldPrice: 3900 },
  1024: { name: '7Artisans AF 50mm F1.8 L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 3400, oldPrice: 3900 },

  // AF 135mm F1.8 (FF) — Retail $689, Cost $370
  1025: { name: '7Artisans AF 135mm F1.8 Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 7500, oldPrice: 8500 },
  1026: { name: '7Artisans AF 135mm F1.8 L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 7500, oldPrice: 8500 },
  1027: { name: '7Artisans AF 135mm F1.8 Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 7500, oldPrice: 8500 },

  // 35mm F1.4 Mark III (FF) — Retail $189-199
  1028: { name: '7Artisans 35mm F1.4 Mark III Sony E (Full Frame) - Black', brand: '7Artisans', mount: 'Sony E', price: 2300, oldPrice: 2900 },
  1029: { name: '7Artisans 35mm F1.4 Mark III L Mount (Full Frame) - Black', brand: '7Artisans', mount: 'L Mount', price: 2300, oldPrice: 2900 },
  1030: { name: '7Artisans 35mm F1.4 Mark III Canon RF (Full Frame) - Black', brand: '7Artisans', mount: 'Canon RF', price: 2300, oldPrice: 2900 },
  1031: { name: '7Artisans 35mm F1.4 Mark III Nikon Z (Full Frame) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 2300, oldPrice: 2900 },

  // 50mm F1.2 (APS-C) — Retail $99, Cost $50
  1032: { name: '7Artisans 50mm F1.2 Sony E (APS-C) - Black', brand: '7Artisans', mount: 'Sony E', price: 1300, oldPrice: 1600 },
  1033: { name: '7Artisans 50mm F1.2 Fuji X (APS-C) - Black', brand: '7Artisans', mount: 'Fuji X', price: 1300, oldPrice: 1600 },
  1034: { name: '7Artisans 50mm F1.2 Micro 4/3 (APS-C) - Black', brand: '7Artisans', mount: 'Micro 4/3', price: 1300, oldPrice: 1600 },
  1035: { name: '7Artisans 50mm F1.2 Nikon Z (APS-C) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 1300, oldPrice: 1600 },

  // 50mm F1.8 (APS-C) — Retail ~$89
  1036: { name: '7Artisans 50mm F1.8 Sony E (APS-C) - Black', brand: '7Artisans', mount: 'Sony E', price: 1050, oldPrice: 1250 },
  1037: { name: '7Artisans 50mm F1.8 Fuji X (APS-C) - Black', brand: '7Artisans', mount: 'Fuji X', price: 1050, oldPrice: 1250 },

  // 35mm F1.4 (APS-C)
  1038: { name: '7Artisans 35mm F1.4 Sony E (APS-C) - Black', brand: '7Artisans', mount: 'Sony E', price: 1200, oldPrice: 1500 },
  1039: { name: '7Artisans 35mm F1.4 Fuji X (APS-C) - Black', brand: '7Artisans', mount: 'Fuji X', price: 1200, oldPrice: 1500 },
  1040: { name: '7Artisans 35mm F1.4 Micro 4/3 - Black', brand: '7Artisans', mount: 'Micro 4/3', price: 1200, oldPrice: 1500 },
  1041: { name: '7Artisans 35mm F1.4 Nikon Z (APS-C) - Black', brand: '7Artisans', mount: 'Nikon Z', price: 1200, oldPrice: 1500 },
  1042: { name: '7Artisans 35mm F1.4 Canon RF (APS-C) - Black', brand: '7Artisans', mount: 'Canon RF', price: 1200, oldPrice: 1500 },

  // Hope 10mm T2.1 (S35) — Fixed from "Vision" -> "Hope"! Retail $391.2, Cost $211 (+$180 profit)
  1044: { name: '7Artisans Hope 10mm T2.1 Cinéma Sony E (Black)', brand: '7Artisans', mount: 'Sony E', price: 4800, oldPrice: 5800 },
  1045: { name: '7Artisans Hope 10mm T2.1 Cinéma Fuji X (Black)', brand: '7Artisans', mount: 'Fuji X', price: 4800, oldPrice: 5800 },
  1046: { name: '7Artisans Hope 10mm T2.1 Cinéma Micro 4/3 (Black)', brand: '7Artisans', mount: 'Micro 4/3', price: 4800, oldPrice: 5800 },
  1047: { name: '7Artisans Hope 10mm T2.1 Cinéma Canon RF (Black)', brand: '7Artisans', mount: 'Canon RF', price: 4800, oldPrice: 5800 },
  1048: { name: '7Artisans Hope 10mm T2.1 Cinéma Sony E (Titanium Gray)', brand: '7Artisans', mount: 'Sony E', price: 4800, oldPrice: 5800 },
  1049: { name: '7Artisans Hope 10mm T2.1 Cinéma Fuji X (Titanium Gray)', brand: '7Artisans', mount: 'Fuji X', price: 4800, oldPrice: 5800 },
  1050: { name: '7Artisans Hope 10mm T2.1 Cinéma Micro 4/3 (Titanium Gray)', brand: '7Artisans', mount: 'Micro 4/3', price: 4800, oldPrice: 5800 },
  1051: { name: '7Artisans Hope 10mm T2.1 Cinéma Canon RF (Titanium Gray)', brand: '7Artisans', mount: 'Canon RF', price: 4800, oldPrice: 5800 },

  // Hope 16mm T2.1 (S35) — Fixed from "Vision" -> "Hope"! Retail $319.2, Cost $173 (+$146 profit)
  1052: { name: '7Artisans Hope 16mm T2.1 Cinéma Sony E (Black)', brand: '7Artisans', mount: 'Sony E', price: 3900, oldPrice: 4900 },
  1053: { name: '7Artisans Hope 16mm T2.1 Cinéma Fuji X (Black)', brand: '7Artisans', mount: 'Fuji X', price: 3900, oldPrice: 4900 },
  1054: { name: '7Artisans Hope 16mm T2.1 Cinéma Micro 4/3 (Black)', brand: '7Artisans', mount: 'Micro 4/3', price: 3900, oldPrice: 4900 },
  1055: { name: '7Artisans Hope 16mm T2.1 Cinéma Canon RF (Black)', brand: '7Artisans', mount: 'Canon RF', price: 3900, oldPrice: 4900 },
  1056: { name: '7Artisans Hope 16mm T2.1 Cinéma Sony E (Titanium Gray)', brand: '7Artisans', mount: 'Sony E', price: 3900, oldPrice: 4900 },
  1057: { name: '7Artisans Hope 16mm T2.1 Cinéma Fuji X (Titanium Gray)', brand: '7Artisans', mount: 'Fuji X', price: 3900, oldPrice: 4900 },
  1058: { name: '7Artisans Hope 16mm T2.1 Cinéma Micro 4/3 (Titanium Gray)', brand: '7Artisans', mount: 'Micro 4/3', price: 3900, oldPrice: 4900 },
  1059: { name: '7Artisans Hope 16mm T2.1 Cinéma Canon RF (Titanium Gray)', brand: '7Artisans', mount: 'Canon RF', price: 3900, oldPrice: 4900 },

  // PL 4-in-1 Adapter — Retail $179, Cost $77 (+$102 profit, 132% ROI!)
  1060: { name: '7Artisans Adaptateur PL 4-en-1 Universel (Sony E / L / RF / Nikon Z)', brand: '7Artisans', price: 3000, oldPrice: 3500 },
};

/**
 * High-profit NEW 7Artisans lenses (from 2026.9.22 & BlackFriday 2026 USD sheets).
 * All prices are >= official suggested retail price USD (12x MAD/USD approx, rounded cleanly).
 * Grouped automatically into 1 unified product page per lens via productVariants.ts.
 */
function makeLensVariants(
  baseId: number,
  familyName: string,
  mounts: Array<{ mount: string; img?: string }>,
  price: number,
  oldPrice: number,
  image: string,
  desc: string,
  specs: string[],
  colors: string[] = ['Black'],
  imageByMountAndColor?: (mount: string, color: string) => string,
  extraGallery: string[] = []
): Product[] {
  const out: Product[] = [];
  let offset = 0;
  for (const color of colors) {
    const colorSuffix = color === 'Black' ? 'Black' : color;
    for (const m of mounts) {
      const img = imageByMountAndColor
        ? imageByMountAndColor(m.mount, color)
        : (m.img || image);
      out.push({
        id: baseId + offset++,
        name: `${familyName} ${m.mount} (${colorSuffix})`,
        price,
        oldPrice,
        category: 'lenses',
        brand: '7Artisans',
        mount: m.mount,
        product_group: 'new',
        product_type: 'lens',
        image: img,
        gallery: [img, ...extraGallery.filter((g) => g !== img)],
        desc,
        stars: 5,
        specs: [...specs, `Monture : ${m.mount}`, `Finition : ${color === 'Titanium Gray' ? 'Gris Titane' : color === 'White' ? 'Blanc' : color === 'Purple' ? 'Violet' : 'Noir'}`],
        inStock: true,
        isPreorder: true,
        promoEligible: true,
      });
    }
  }
  return out;
}

export const NEW_SEVEN_ARTISANS_PRODUCTS: Product[] = [
  // 1) 7Artisans AF 10mm F2.5 Fisheye (Full Frame) — Retail $449, Cost $240, Profit $209/unit!
  ...makeLensVariants(
    1100,
    '7Artisans AF 10mm F2.5 Fisheye (Full Frame)',
    [
      { mount: 'Sony E', img: '/images/products/af10mm-f2-5-sony-e-mount-black.jpg' },
      { mount: 'Nikon Z', img: '/images/products/af10mm-f2-5-nikon-z-mount-black.jpg' },
      { mount: 'L Mount', img: '/images/products/af10mm-f2-5-l-mount-black.jpg' },
    ],
    5400,
    6200,
    '/images/products/af10mm-f2-5-sony-e-mount-black.jpg',
    'Objectif fisheye ultra grand-angle 185° autofocus plein format 7Artisans AF 10mm F2.5 (disponible en montures Sony E, Nikon Z et L Mount). Mise au point rapprochée à 0.15m, moteur AF rapide et silencieux, bouton Fn personnalisable et construction métallique compacte.',
    [
      'Focale : 10mm Fisheye Ultra Grand-Angle (185°)',
      'Ouverture : F2.5 – F16',
      'Mise au point minimale : 0.15m',
      'Autofocus rapide et silencieux (STM)',
      'Capteur : Full Frame (Plein Format)',
      'Disponibilité : Sur commande (import officiel 7Artisans)',
    ],
    ['Black'],
    undefined,
    [
      '/images/products/af10mm-f2-5-gallery-2.jpg',
      '/images/products/af10mm-f2-5-gallery-3.jpg',
      '/images/products/af10mm-f2-5-gallery-4.jpg',
      '/images/products/af10mm-f2-5-gallery-5.jpg',
      '/images/products/af10mm-f2-5-gallery-6.jpg',
    ]
  ),

  // 2) 7Artisans AF 10mm F2.8 (APS-C) — Retail $199, Cost $110, Profit $89/unit
  ...makeLensVariants(
    1105,
    '7Artisans AF 10mm F2.8 (APS-C)',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Nikon Z' }],
    2400,
    2900,
    '/images/products/af10mm-f2-8-apsc-black.jpg',
    'Objectif ultra grand-angle autofocus APS-C 7Artisans AF 10mm F2.8. Format compact et lumineux pour vlog, voyage, immobilier et création de contenu vidéo.',
    ['Focale : 10mm Ultra Grand-Angle', 'Ouverture : F2.8', 'Autofocus silencieux STM', 'Capteur : APS-C', 'Ultra compact et léger']
  ),

  // Note: AF 10mm F4 (IDs 1110-1111) hidden until 7Artisans publishes its official studio photo

  // 4) 7Artisans AF 85mm F1.8 (Full Frame) — Retail $299, Cost $175, Profit $124/unit
  ...makeLensVariants(
    1115,
    '7Artisans AF 85mm F1.8 (Full Frame)',
    [
      { mount: 'Sony E', img: '/images/products/af85mm-f1-8-sony-e-mount-black.jpg' },
      { mount: 'Nikon Z', img: '/images/products/af85mm-f1-8-nikon-z-mount-black.jpg' },
      { mount: 'L Mount', img: '/images/products/af85mm-f1-8-l-mount-black.jpg' },
    ],
    3600,
    4300,
    '/images/products/af85mm-f1-8-sony-e-mount-black.jpg',
    'Objectif portrait autofocus plein format 7Artisans AF 85mm F1.8. Bokeh crémeux, piqué élevé et suivi Eye-AF fiable pour portrait, mariage et mode.',
    ['Focale : 85mm Portrait', 'Ouverture : F1.8', 'Autofocus STM compatible Eye-AF', 'Capteur : Full Frame (Plein Format)', 'Construction tout métal']
  ),

  // 5) 7Artisans Hope 25mm T2.1 Cinéma (S35) — Retail $295.2, Cost $166, Profit $129.2/unit
  ...makeLensVariants(
    1120,
    '7Artisans Hope 25mm T2.1 Cinéma',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Canon RF' }, { mount: 'Micro 4/3' }],
    3600,
    4400,
    '/images/products/hope-series-t2-1.jpg',
    'Objectif cinéma 7Artisans Hope 25mm T2.1 (S35 / APS-C). Bagues crantées 0.8 MOD, diaphragme de-clicked T2.1 et colorimétrie harmonisée avec la série Hope (10mm / 16mm / 25mm / 35mm / 50mm).',
    ['Focale : 25mm Cinéma', 'Ouverture : T2.1 (de-clicked)', 'Capteur : Super 35 / APS-C', 'Engrenages cinéma 0.8 MOD', 'Colorimétrie harmonisée Hope Series'],
    ['Black', 'Titanium Gray']
  ),

  // 6) 7Artisans Hope 35mm T2.1 Cinéma (S35) — Retail $295.2, Cost $166, Profit $129.2/unit
  ...makeLensVariants(
    1130,
    '7Artisans Hope 35mm T2.1 Cinéma',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Canon RF' }, { mount: 'Micro 4/3' }],
    3600,
    4400,
    '/images/products/hope-series-t2-1.jpg',
    'Objectif cinéma 7Artisans Hope 35mm T2.1 (S35 / APS-C). Rendu cinématographique doux, respirations minimales et construction robuste en métal.',
    ['Focale : 35mm Cinéma', 'Ouverture : T2.1 (de-clicked)', 'Capteur : Super 35 / APS-C', 'Engrenages cinéma 0.8 MOD', 'Colorimétrie harmonisée Hope Series'],
    ['Black', 'Titanium Gray']
  ),

  // 7) 7Artisans Hope 50mm T2.1 Cinéma (S35) — Retail $295.2, Cost $166, Profit $129.2/unit
  ...makeLensVariants(
    1140,
    '7Artisans Hope 50mm T2.1 Cinéma',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Canon RF' }, { mount: 'Micro 4/3' }],
    3600,
    4400,
    '/images/products/hope-series-t2-1.jpg',
    'Objectif cinéma 7Artisans Hope 50mm T2.1 (S35 / APS-C). Idéal pour interviews, plans rapprochés et fiction avec ouverture lumineuse T2.1.',
    ['Focale : 50mm Cinéma', 'Ouverture : T2.1 (de-clicked)', 'Capteur : Super 35 / APS-C', 'Engrenages cinéma 0.8 MOD', 'Colorimétrie harmonisée Hope Series'],
    ['Black', 'Titanium Gray']
  ),

  // 8) 7Artisans Spectrum 85mm T2.0 Cinéma (FF) — Retail $367.2, Cost $221, Profit $146.2/unit
  ...makeLensVariants(
    1150,
    '7Artisans Spectrum 85mm T2.0 Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    4500,
    5500,
    '/images/products/85mm-t2-0-spectrum-black.png',
    'Objectif cinéma plein format 7Artisans Spectrum 85mm T2.0. Complète parfaitement les 35mm et 50mm T2.0 Spectrum pour vos tournages pro.',
    ['Focale : 85mm Cinéma', 'Ouverture : T2.0 (de-clicked)', 'Capteur : Full Frame (Plein Format)', 'Engrenages cinéma 0.8 MOD', 'Course de mise au point fluide']
  ),

  // 9) 7Artisans 120mm T2.9 Macro 2x Cinéma (FF) — Retail $329.4, Cost $180, Profit $149.4/unit
  ...makeLensVariants(
    1155,
    '7Artisans 120mm T2.9 Macro 2x Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    4000,
    4900,
    '/images/products/120mm-t2-9-macro-2x-black.jpg',
    'Objectif cinéma macro 2:1 plein format 7Artisans 120mm T2.9. Indispensable pour le packshot produit, la publicité culinaire, la bijouterie et les inserts cinéma.',
    ['Focale : 120mm Macro 2x', 'Ouverture : T2.9', 'Rapport de grossissement : 2:1', 'Capteur : Full Frame (Plein Format)', 'Bagues crantées 0.8 MOD']
  ),

  // 10) 7Artisans Spectrum 14mm T2.9 Cinéma (FF) — Retail $321.3, Cost $192, Profit $129.3/unit
  ...makeLensVariants(
    1160,
    '7Artisans Spectrum 14mm T2.9 Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    3900,
    4800,
    '/images/products/14mm-t2-9-spectrum-black.jpg',
    'Objectif cinéma ultra grand-angle plein format 7Artisans Spectrum 14mm T2.9. Architecture, intérieurs, plans larges cinéma et tournages sur stabilisateur.',
    ['Focale : 14mm Ultra Grand-Angle', 'Ouverture : T2.9', 'Capteur : Full Frame (Plein Format)', 'Engrenages cinéma 0.8 MOD', 'Construction métallique']
  ),

  // 11) 7Artisans 35mm T1.5 Dream Cinéma (FF) — Retail $299, Cost $160, Profit $139/unit
  ...makeLensVariants(
    1165,
    '7Artisans 35mm T1.5 Dream Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    3600,
    4300,
    '/images/products/35mm-t1-5-dream-black.jpg',
    'Objectif cinéma ultra-lumineux 7Artisans 35mm T1.5 Dream plein format. Rendu organique et faible profondeur de champ exceptionnelle en basse lumière.',
    ['Focale : 35mm Cinéma', 'Ouverture ultra-lumineuse : T1.5', 'Capteur : Full Frame (Plein Format)', 'Engrenages cinéma 0.8 MOD', 'Rendu cinéma Dream']
  ),

  // 12) 7Artisans Kit 3 Objectifs Cinéma PL (23 + 37 + 57mm T2.9) — Brand New! Retail $1,139, Cost $549, Profit $590/unit!
  {
    id: 1170,
    name: '7Artisans Kit 3 Objectifs Cinéma PL (23 + 37 + 57mm T2.9)',
    price: 13500,
    oldPrice: 15900,
    category: 'lenses',
    brand: '7Artisans',
    mount: 'PL',
    product_group: 'new',
    product_type: 'lens',
    image: '/images/products/pl-kit-23-37-57mm-t2-9.jpg',
    gallery: ['/images/products/pl-kit-23-37-57mm-t2-9.jpg'],
    desc: 'Kit cinéma professionnel 3 objectifs 7Artisans en monture PL (23mm, 37mm et 57mm T2.9). Solution complète prête pour le tournage commercial, clip et fiction. Nouveauté 2026.',
    stars: 5,
    specs: ['Kit 3 focales : 23mm + 37mm + 57mm', 'Ouverture constante : T2.9', 'Monture cinéma : PL', 'Capteur : Full Frame', 'Nouveauté 2026 - Édition Purple'],
    inStock: true,
    isPreorder: true,
    promoEligible: false,
  },

  // ── 7Artisans INFINTE Full Frame Cinema Series (Ultra-High Profit: $347–$444/unit!) ──
  // 16mm T2.5 INFINTE — Cost $445, Retail $889, Profit $444/unit
  ...makeLensVariants(
    1180,
    '7Artisans INFINTE 16mm T2.5 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    10600,
    12500,
    '/images/products/infinte-16mm-t2-5-ef-black.png',
    'Objectif cinéma plein format haut de gamme 7Artisans INFINTE 16mm T2.5. Montures interchangeables EF / PL, mécanique de précision 0.8 MOD et couverture Full Frame / VistaVision.',
    ['Focale : 16mm Cinéma', 'Ouverture : T2.5', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-16mm-t2-5-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.${m === 'PL' ? 'jpg' : 'png'}`
  ),
  // 24mm T2.1 INFINTE — Cost $409, Retail $799, Profit $390/unit
  ...makeLensVariants(
    1184,
    '7Artisans INFINTE 24mm T2.1 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    9600,
    11400,
    '/images/products/infinte-24mm-t2-1-ef-black.png',
    'Objectif cinéma plein format haut de gamme 7Artisans INFINTE 24mm T2.1. Montures EF / PL, piqué cinéma et respiration minimale.',
    ['Focale : 24mm Cinéma', 'Ouverture : T2.1', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-24mm-t2-1-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.${m === 'PL' ? 'jpg' : 'png'}`
  ),
  // 35mm T2.1 INFINTE — Cost $392, Retail $759, Profit $367/unit
  ...makeLensVariants(
    1188,
    '7Artisans INFINTE 35mm T2.1 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    9100,
    10800,
    '/images/products/infinte-35mm-t2-1-ef-black.jpg',
    'Objectif cinéma plein format haut de gamme 7Artisans INFINTE 35mm T2.1. La focale narrative de référence en fiction, pub et documentaire.',
    ['Focale : 35mm Cinéma', 'Ouverture : T2.1', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-35mm-t2-1-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.jpg`
  ),
  // 50mm T2.1 INFINTE — Cost $372, Retail $719, Profit $347/unit
  ...makeLensVariants(
    1192,
    '7Artisans INFINTE 50mm T2.1 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    8600,
    10200,
    '/images/products/infinte-50mm-t2-1-ef-black.jpg',
    'Objectif cinéma plein format haut de gamme 7Artisans INFINTE 50mm T2.1. Perspective naturelle et bokeh doux en Full Frame.',
    ['Focale : 50mm Cinéma', 'Ouverture : T2.1', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-50mm-t2-1-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.jpg`
  ),
  // 85mm T2.1 INFINTE — Cost $392, Retail $759, Profit $367/unit
  ...makeLensVariants(
    1196,
    '7Artisans INFINTE 85mm T2.1 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    9100,
    10800,
    '/images/products/infinte-85mm-t2-1-ef-black.jpg',
    'Objectif cinéma portrait plein format 7Artisans INFINTE 85mm T2.1. Séparation des plans cinématographique et montures pro EF / PL.',
    ['Focale : 85mm Cinéma', 'Ouverture : T2.1', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-85mm-t2-1-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.jpg`
  ),
  // 105mm T2.1 INFINTE — Cost $406, Retail $799, Profit $393/unit
  ...makeLensVariants(
    1200,
    '7Artisans INFINTE 105mm T2.1 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    9600,
    11400,
    '/images/products/infinte-105mm-t2-1-ef-black.jpg',
    'Téléobjectif cinéma plein format 7Artisans INFINTE 105mm T2.1. Compression optique superbe pour les gros plans et portraits cinéma.',
    ['Focale : 105mm Cinéma', 'Ouverture : T2.1', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-105mm-t2-1-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.jpg`
  ),
  // 135mm T2.4 INFINTE — Cost $409, Retail $799, Profit $390/unit
  ...makeLensVariants(
    1204,
    '7Artisans INFINTE 135mm T2.4 Cinéma (Full Frame)',
    [{ mount: 'Canon EF' }, { mount: 'PL' }],
    9600,
    11400,
    '/images/products/infinte-135mm-t2-4-ef-black.jpg',
    'Téléobjectif cinéma plein format 7Artisans INFINTE 135mm T2.4. Idéal pour la publicité, le clip et les tournages à longue distance.',
    ['Focale : 135mm Cinéma', 'Ouverture : T2.4', 'Série : INFINTE Full Frame', 'Montures : Canon EF / PL', 'Engrenages cinéma 0.8 MOD'],
    ['Black', 'White'],
    (m, c) => `/images/products/infinte-135mm-t2-4-${m === 'PL' ? 'pl' : 'ef'}-${c.toLowerCase()}.jpg`
  ),

  // ── Winning High-Demand Lenses & Accessories (All "Sur Commande", Official 7Artisans Galleries) ──

  // 7Artisans 9mm F5.6 (Full Frame) — Cost $200, Retail $335.3, Profit $135/unit
  ...makeLensVariants(
    1210,
    '7Artisans 9mm F5.6 Ultra Grand-Angle (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    4000,
    4800,
    '/images/products/9mm-f5-6-ff.jpg',
    'Objectif rectilinéaire ultra grand-angle plein format 7Artisans 9mm F5.6 (angle de champ 132°). Référence absolue pour l’immobilier de luxe, l’architecture, les intérieurs et les paysages spectaculaires.',
    ['Focale : 9mm Ultra Grand-Angle Rectilinéaire (132°)', 'Ouverture : F5.6', 'Capteur : Full Frame (Plein Format)', 'Porte-filtre ND arrière intégré', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/9mm-f5-6-ff-2.jpg', '/images/products/9mm-f5-6-ff-3.jpg', '/images/products/9mm-f5-6-ff-4.png']
  ),

  // 7Artisans 60mm F2.8 Macro 2x (Full Frame) — Cost $162, Retail $284.8, Profit $123/unit
  ...makeLensVariants(
    1215,
    '7Artisans 60mm F2.8 Macro 2x (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }],
    3400,
    4100,
    '/images/products/60mm-f2-8-macro-2x-ff.jpg',
    'Objectif ultra-macro 2:1 plein format 7Artisans 60mm F2.8. Idéal pour la photographie de bijoux, cosmétiques, parfums, culinaire et packshot e-commerce haute précision.',
    ['Focale : 60mm Ultra-Macro', 'Rapport de grossissement : 2:1 (2x)', 'Ouverture : F2.8', 'Capteur : Full Frame (Plein Format)', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/60mm-f2-8-macro-2x-ff-2.jpg', '/images/products/60mm-f2-8-macro-2x-ff-3.jpg', '/images/products/60mm-f2-8-macro-2x-ff-4.jpg']
  ),

  // 7Artisans 10mm F2.8 Mark II Fisheye (Full Frame) — Cost $167, Retail $278, Profit $111/unit
  ...makeLensVariants(
    1220,
    '7Artisans 10mm F2.8 Mark II Fisheye (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    3300,
    3950,
    '/images/products/10mm-f2-8-mk2-fisheye-ff.jpg',
    'Objectif fisheye plein format 7Artisans 10mm F2.8 Mark II (angle 185°). Optique améliorée pour clips musicaux, sport extrême, astrophotographie et plans créatifs.',
    ['Focale : 10mm Fisheye 185° (Mark II)', 'Ouverture : F2.8', 'Capteur : Full Frame (Plein Format)', 'Mise au point manuelle précise', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/10mm-f2-8-mk2-fisheye-ff-2.jpg', '/images/products/10mm-f2-8-mk2-fisheye-ff-3.jpg', '/images/products/10mm-f2-8-mk2-fisheye-ff-4.jpg']
  ),

  // 7Artisans 6mm F2.0 Fisheye (APS-C) — Cost $109, Retail $199, Profit $90/unit
  ...makeLensVariants(
    1225,
    '7Artisans 6mm F2.0 Fisheye (APS-C)',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'Micro 4/3' }],
    2400,
    2900,
    '/images/products/6mm-f2-0-apsc.jpg',
    'Objectif fisheye ultra-lumineux 7Artisans 6mm F2.0 pour hybrides APS-C. Effet immersif spectaculaire pour clips, automobile, skate et création sociale.',
    ['Focale : 6mm Fisheye Extrême', 'Ouverture : F2.0', 'Capteur : APS-C / M4/3', 'Construction tout métal', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/6mm-f2-0-apsc-2.jpg', '/images/products/6mm-f2-0-apsc-3.jpg', '/images/products/6mm-f2-0-apsc-4.jpg']
  ),

  // 7Artisans AF 18mm F2 (APS-C) — Cost $85, Retail $169, Profit $84/unit (99% ROI)
  ...makeLensVariants(
    1232,
    '7Artisans AF 18mm F2 (APS-C)',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }],
    2050,
    2450,
    '/images/products/af18mm-f2-apsc.jpg',
    'Objectif grand-angle autofocus compact 7Artisans AF 18mm F2 (équivalent 27mm). Parfait pour le vlog, la photo de rue, le voyage et les gimbals légers.',
    ['Focale : 18mm Grand-Angle (éq. 27mm)', 'Ouverture : F2.0', 'Autofocus rapide et silencieux', 'Capteur : APS-C', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/af18mm-f2-apsc-2.jpg', '/images/products/af18mm-f2-apsc-3.jpg', '/images/products/af18mm-f2-apsc-4.jpg']
  ),

  // 7Artisans 25mm F0.95 (APS-C) — Cost $70, Retail $143.4, Profit $73/unit (105% ROI)
  ...makeLensVariants(
    1235,
    '7Artisans 25mm F0.95 (APS-C)',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Nikon Z' }, { mount: 'Canon RF' }, { mount: 'Micro 4/3' }],
    1750,
    2100,
    '/images/products/25mm-f0-95-apsc.jpg',
    'Objectif ultra-lumineux 7Artisans 25mm F0.95 pour APS-C. Ouverture extrême F0.95 pour un bokeh onctueux et des prises de vue exceptionnelles en basse lumière.',
    ['Focale : 25mm Standard', 'Ouverture extrême : F0.95', 'Capteur : APS-C / M4/3', 'Bague de diaphragme fluide (de-clicked)', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/25mm-f0-95-apsc-2.png', '/images/products/25mm-f0-95-apsc-3.png', '/images/products/25mm-f0-95-apsc-4.png']
  ),

  // 7Artisans 10mm F3.5 (APS-C) — Cost $50, Retail $99, Profit $49/unit (98% ROI)
  ...makeLensVariants(
    1242,
    '7Artisans 10mm F3.5 Ultra Grand-Angle (APS-C)',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Nikon Z' }, { mount: 'Micro 4/3' }],
    1200,
    1490,
    '/images/products/10mm-f3-5-apsc.jpg',
    'Objectif ultra grand-angle ultra-compact 7Artisans 10mm F3.5 pour hybrides APS-C. Excellent rapport qualité-prix pour paysage, architecture et voyage.',
    ['Focale : 10mm Ultra Grand-Angle', 'Ouverture : F3.5', 'Capteur : APS-C / M4/3', 'Format pancake léger', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/10mm-f3-5-apsc-2.jpg', '/images/products/10mm-f3-5-apsc-3.jpg', '/images/products/10mm-f3-5-apsc-4.jpg']
  ),

  // 7Artisans 65mm T2.9 Macro Cinéma (Full Frame) — Cost $174, Retail $349.3, Profit $175/unit (101% ROI)
  ...makeLensVariants(
    1248,
    '7Artisans 65mm T2.9 Macro Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }],
    4200,
    4950,
    '/images/products/65mm-t2-9-cine-ff.jpg',
    'Objectif cinéma macro plein format 7Artisans 65mm T2.9. Engrenages 0.8 MOD et optique macro de précision pour la publicité produit, la mode et la fiction.',
    ['Focale : 65mm Macro Cinéma', 'Ouverture : T2.9 (de-clicked)', 'Capteur : Full Frame (Plein Format)', 'Engrenages cinéma 0.8 MOD', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/65mm-t2-9-cine-ff-2.jpg', '/images/products/65mm-t2-9-cine-ff-3.jpg', '/images/products/65mm-t2-9-cine-ff-4.jpg']
  ),

  // 7Artisans Hope 85mm T2.1 Cinéma (S35) — Cost $166, Retail $295.2, Profit $129/unit
  ...makeLensVariants(
    1252,
    '7Artisans Hope 85mm T2.1 Cinéma',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Canon RF' }, { mount: 'Micro 4/3' }],
    3600,
    4400,
    '/images/products/hope-series-t2-1.jpg',
    'Objectif cinéma portrait 7Artisans Hope 85mm T2.1 (S35 / APS-C). Complète la gamme Hope (10 / 16 / 25 / 35 / 50 / 85mm) avec colorimétrie et mécanique harmonisées.',
    ['Focale : 85mm Cinéma Portrait', 'Ouverture : T2.1 (de-clicked)', 'Capteur : Super 35 / APS-C', 'Engrenages cinéma 0.8 MOD', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black', 'Titanium Gray']
  ),

  // 7Artisans 50mm T1.5 Dream Cinéma (Full Frame) — Cost $160, Retail $279, Profit $119/unit
  ...makeLensVariants(
    1262,
    '7Artisans 50mm T1.5 Dream Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    3400,
    4100,
    '/images/products/50mm-t1-5-dream-ff.jpg',
    'Objectif cinéma plein format ultra-lumineux 7Artisans 50mm T1.5 Dream. Rendu cinématographique chaleureux et faible profondeur de champ en basse lumière.',
    ['Focale : 50mm Cinéma', 'Ouverture ultra-lumineuse : T1.5', 'Capteur : Full Frame (Plein Format)', 'Engrenages cinéma 0.8 MOD', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/50mm-t1-5-dream-ff-2.jpg', '/images/products/50mm-t1-5-dream-ff-3.jpg', '/images/products/50mm-t1-5-dream-ff-4.jpg']
  ),

  // 7Artisans 75mm T1.5 Dream Cinéma (Full Frame) — Cost $160, Retail $289, Profit $129/unit
  ...makeLensVariants(
    1267,
    '7Artisans 75mm T1.5 Dream Cinéma (Full Frame)',
    [{ mount: 'Sony E' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }],
    3500,
    4200,
    '/images/products/50mm-t1-5-dream-ff.jpg',
    'Objectif cinéma portrait ultra-lumineux 7Artisans 75mm T1.5 Dream plein format. Complète la série Dream (35 / 50 / 75mm T1.5) pour interviews et gros plans cinéma.',
    ['Focale : 75mm Cinéma Portrait', 'Ouverture ultra-lumineuse : T1.5', 'Capteur : Full Frame (Plein Format)', 'Engrenages cinéma 0.8 MOD', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/50mm-t1-5-dream-ff-2.jpg', '/images/products/50mm-t1-5-dream-ff-3.jpg', '/images/products/50mm-t1-5-dream-ff-4.jpg']
  ),

  // 7Artisans 12mm T2.9 Cinéma (APS-C) — Cost $130, Retail $223.3, Profit $93/unit
  ...makeLensVariants(
    1272,
    '7Artisans 12mm T2.9 Cinéma (APS-C)',
    [{ mount: 'Sony E' }, { mount: 'Fuji X' }, { mount: 'Canon RF' }, { mount: 'Nikon Z' }, { mount: 'L Mount' }, { mount: 'Micro 4/3' }],
    2700,
    3300,
    '/images/products/12mm-t2-9-cine-apsc.png',
    'Objectif cinéma ultra grand-angle 7Artisans 12mm T2.9 pour hybrides APS-C et M4/3. Idéal sur stabilisateur, architecture vidéo et plans larges.',
    ['Focale : 12mm Ultra Grand-Angle Cinéma', 'Ouverture : T2.9 (de-clicked)', 'Capteur : APS-C / M4/3', 'Engrenages cinéma 0.8 MOD', 'Disponibilité : Sur commande (import officiel 7Artisans)'],
    ['Black'],
    undefined,
    ['/images/products/12mm-t2-9-cine-apsc-2.png', '/images/products/12mm-t2-9-cine-apsc-3.png', '/images/products/12mm-t2-9-cine-apsc-4.png']
  ),

  // 7Artisans Bague d'Adaptation Autofocus EF-SE (Canon EF -> Sony E) — Cost $54, Retail $99, Profit $45/unit (83% ROI)
  {
    id: 1279,
    name: "Bague d'Adaptation Autofocus 7Artisans EF-SE (Canon EF vers Sony E)",
    price: 1200,
    oldPrice: 1490,
    category: 'Accessories',
    brand: '7Artisans',
    mount: 'Sony E',
    product_group: 'new',
    product_type: 'adapter',
    image: '/images/products/ef-se-af-adapter.jpg',
    gallery: [
      '/images/products/ef-se-af-adapter.jpg',
      '/images/products/ef-se-af-adapter-2.jpg',
      '/images/products/ef-se-af-adapter-3.jpg',
      '/images/products/ef-se-af-adapter-4.jpg',
    ],
    desc: "Adaptateur autofocus électronique 7Artisans EF-SE permettant de monter vos objectifs Canon EF / EF-S sur boîtiers Sony E (Alpha / FX) avec conservation de l’autofocus, du contrôle d’ouverture, de la stabilisation IS et des données EXIF.",
    stars: 5,
    specs: [
      'Compatibilité : Objectifs Canon EF / EF-S → Boîtiers Sony E',
      'Autofocus rapide + suivi Eye-AF',
      'Transmission EXIF & contrôle électronique du diaphragme',
      'Port USB-C pour mise à jour firmware',
      'Disponibilité : Sur commande (import officiel 7Artisans)',
    ],
    inStock: true,
    isPreorder: true,
    promoEligible: true,
  },

  // Missing Nikon Z & L Mount variants for existing AF 40mm F2.5 (1021) so it has the unified 3-mount selector
  ...makeLensVariants(
    1280,
    '7Artisans AF 40mm F2.5 (Full Frame)',
    [{ mount: 'Nikon Z' }, { mount: 'L Mount' }],
    1999,
    2500,
    '/images/products/af40mm-f2-5-sony-e-mount-black.webp',
    'Objectif pancake autofocus plein format ultra-compact 7Artisans AF 40mm F2.5. Parfait pour la photo de rue, le voyage et le quotidien.',
    ['Focale : 40mm Pancake', 'Ouverture : F2.5', 'Autofocus rapide STM', 'Capteur : Full Frame (Plein Format)', 'Disponibilité : Sur commande (import officiel 7Artisans)']
  ),
];

/**
 * Applies verified title, brand, mount, and MSRP-floor price fixes to
 * existing Supabase 7Artisans rows, and appends the new high-profit lenses.
 */
export function applySevenArtisansCatalogUpgrades(products: Product[]): Product[] {
  const existingIds = new Set<number>();

  const updated = products.map((p) => {
    existingIds.add(p.id);
    const ov = SEVEN_ARTISANS_OVERRIDES[p.id];
    if (!ov) return p;
    return {
      ...p,
      name: ov.name ?? p.name,
      brand: ov.brand ?? p.brand,
      mount: ov.mount ?? p.mount,
      price: ov.price ?? p.price,
      oldPrice: ov.oldPrice ?? p.oldPrice,
    };
  });

  for (const newProd of NEW_SEVEN_ARTISANS_PRODUCTS) {
    if (!existingIds.has(newProd.id)) {
      updated.push(newProd);
      existingIds.add(newProd.id);
    }
  }

  return updated;
}
