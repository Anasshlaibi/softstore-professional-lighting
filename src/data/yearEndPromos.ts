export interface YearEndGiftPromo {
  productId: number;
  badgeShort: string;
  giftTitle: string;
  giftDetails: string;
  validUntil: string;
  giftImage?: string;
  giftGallery?: string[];
}

export const YEAR_END_PROMO_DEADLINE_ISO = '2026-12-31T23:59:59+01:00';

export const YEAR_END_GIFT_PROMOS: Record<number, YearEndGiftPromo> = {
  // Canon — Sac Canon offert
  6001: {
    productId: 6001,
    badgeShort: '🎁 Sac Canon offert',
    giftTitle: 'Sac Canon Officiel Offert',
    giftDetails: 'Inclus gratuitement pour toute commande avant le 31 décembre 2026 (stock limité).',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-sac-photo-veo-go-21m-noir.webp',
  },
  6044: {
    productId: 6044,
    badgeShort: '🎁 Sac Canon offert',
    giftTitle: 'Sac Canon Officiel Offert',
    giftDetails: 'Inclus gratuitement pour toute commande avant le 31 décembre 2026 (stock limité).',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-sac-photo-veo-go-21m-noir.webp',
  },
  6043: {
    productId: 6043,
    badgeShort: '🎁 Sac Canon offert',
    giftTitle: 'Sac Canon Officiel Offert',
    giftDetails: 'Inclus gratuitement pour toute commande avant le 31 décembre 2026 (stock limité).',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-sac-photo-veo-go-21m-noir.webp',
  },

  // Canon Cinema EOS C50 — Pack Cinéma Offert
  6002: {
    productId: 6002,
    badgeShort: '🎁 Pack Ciné + Lexar 256Go offert',
    giftTitle: 'Carte Lexar Gold 256GB + Vanguard Case + Trépied National Offerts',
    giftDetails: 'Pack accessoires cinéma complet offert jusqu’au 31 décembre 2026 avec garantie officielle Maroc.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
    giftGallery: [
      '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
      '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    ],
  },

  // Canon Pro Hybrid — Vanguard Case + Trépied National
  5013: {
    productId: 5013,
    badgeShort: '🎁 Vanguard Case + Trépied offerts',
    giftTitle: 'Vanguard Case + Trépied National Offerts',
    giftDetails: 'Valise Vanguard + Trépied National inclus gratuitement jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    giftGallery: [
      '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
      '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    ],
  },
  6042: {
    productId: 6042,
    badgeShort: '🎁 Vanguard Case + Trépied offerts',
    giftTitle: 'Vanguard Case + Trépied National Offerts',
    giftDetails: 'Valise Vanguard + Trépied National inclus gratuitement jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    giftGallery: [
      '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
      '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    ],
  },
  6004: {
    productId: 6004,
    badgeShort: '🎁 Vanguard Case + Trépied offerts',
    giftTitle: 'Vanguard Case + Trépied National Offerts',
    giftDetails: 'Valise Vanguard + Trépied National inclus gratuitement jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    giftGallery: [
      '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
      '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    ],
  },
  6005: {
    productId: 6005,
    badgeShort: '🎁 Vanguard Case + Trépied offerts',
    giftTitle: 'Vanguard Case + Trépied National Offerts',
    giftDetails: 'Valise Vanguard + Trépied National inclus gratuitement jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    giftGallery: [
      '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
      '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    ],
  },
  6003: {
    productId: 6003,
    badgeShort: '🎁 Vanguard Case + Trépied offerts',
    giftTitle: 'Vanguard Case + Trépied National Offerts',
    giftDetails: 'Valise Vanguard + Trépied National inclus gratuitement jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    giftGallery: [
      '/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp',
      '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    ],
  },

  // Nikon Z50 II — Sac Gaston Luga offert
  5095: {
    productId: 5095,
    badgeShort: '🎁 Sac Nikon Gaston Luga offert',
    giftTitle: 'Sac Nikon Gaston Luga Offert',
    giftDetails: 'Sac premium Nikon Gaston Luga inclus gratuitement jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/vanguard-sac-a-dos-photo-veo-lite-b25l-navy.webp',
  },

  // Sony ZV-E10 Mark II — Poignée GP-VPT3 offerte
  5111: {
    productId: 5111,
    badgeShort: '🎁 Poignée Sony GP-VPT3 offerte',
    giftTitle: 'Poignée Vlog Sony GP-VPT3 Offerte',
    giftDetails: 'Poignée trépied Bluetooth Sony GP-VPT3 offerte jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/sony-zv-e10-mark-ii-kit-objectif-16-50mm.webp',
  },

  // Sony Alpha 7 V — Carte SF-M128T + Sac LCS-U21
  5113: {
    productId: 5113,
    badgeShort: '🎁 Carte SF-M128T + Sac LCS-U21 offerts',
    giftTitle: 'Carte Sony SF-M128T Tough + Sac LCS-U21 Offerts',
    giftDetails: 'Carte SD Tough 128Go + Sac officiel Sony LCS-U21 offerts jusqu’au 31 décembre 2026.',
    validUntil: '31 Décembre 2026',
    giftImage: '/images/products/sony-alpha-7-v-ilce-7m5.webp',
  },

  // Atomos Ninja V (Occasion Certifiée — 4,800 DH, Moniteur + Câble + Chargeur + Batterie)
  15: {
    productId: 15,
    badgeShort: '🔥 Occasion Certifiée • 4 800 DH',
    giftTitle: 'Atomos Ninja V 5" 4K HDR — Moniteur + Câble + Chargeur + Batterie',
    giftDetails: 'Exemplaire d\'occasion testé & certifié par nos techniciens à Casablanca, livré avec câble HDMI, batterie NP-F et chargeur. 4 800 DH au lieu de 8 500 DH.',
    validUntil: 'Pièce Unique (Stock: 1)',
    giftImage: '/images/products/atomos-ninja-v-occasion-camera.jpg',
  },
};

export function getProductGiftPromo(productId: number): YearEndGiftPromo | null {
  const promo = YEAR_END_GIFT_PROMOS[productId];
  if (!promo) return null;
  if (productId === 15) return promo; // Always active while in stock
  const now = Date.now();
  const deadline = new Date(YEAR_END_PROMO_DEADLINE_ISO).getTime();
  if (now > deadline) return null;
  return promo;
}
