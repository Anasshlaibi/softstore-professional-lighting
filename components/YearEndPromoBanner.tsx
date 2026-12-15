import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { YEAR_END_PROMO_DEADLINE_ISO } from '../src/data/yearEndPromos';

interface YearEndPromoBannerProps {
  onOpenProduct?: (id: number) => void;
  onScrollToCatalog?: () => void;
}

const YearEndPromoBanner: React.FC<YearEndPromoBannerProps> = ({
  onOpenProduct,
  onScrollToCatalog,
}) => {
  const [daysLeft, setDaysLeft] = useState<number>(() => {
    const diff = new Date(YEAR_END_PROMO_DEADLINE_ISO).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      const diff = new Date(YEAR_END_PROMO_DEADLINE_ISO).getTime() - Date.now();
      setDaysLeft(Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24))));
    }, 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Offres Fin d'Année et Cadeaux Offerts GearShop Maroc"
      className="relative overflow-hidden bg-[#0a0a0a] text-white py-10 md:py-14 border-y border-white/10"
    >
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* Luxury Visual Hero Showcase with Crisp HTML/CSS Text Overlay on Dark Left 45% */}
        <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl mb-8 min-h-[280px] md:min-h-[340px] flex items-center">
          <img
            src="/images/promos/hero-fin-annee-2026.webp"
            alt="Offres Fin d'Année 2026 GearShop Maroc — Canon EOS C50, Sony Alpha 7, Valise et Trépied Vanguard"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-transparent md:via-black/60" />

          <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl">
            <div className="inline-flex flex-wrap items-center gap-2 mb-3">
              <span className="bg-red-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-red-600/40">
                🎁 Offres Fin d&apos;Année 2026
              </span>
              <span className="bg-amber-400/15 text-amber-300 border border-amber-400/35 text-[11px] font-bold px-3 py-1 rounded-full backdrop-blur-sm">
                {daysLeft > 0
                  ? `⏰ Plus que ${daysLeft} jour${daysLeft > 1 ? 's' : ''} — Jusqu'au 31 Décembre`
                  : '⏰ Derniers jours — Stock Limité'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight text-white">
              Cadeaux Officiels Offerts &amp; Derniers Stocks 2026
            </h2>
            <p className="text-sm sm:text-base text-zinc-200 mt-2.5 leading-relaxed">
              Baisses de prix direct importateur jusqu&apos;à <strong className="text-white">-17 000 DH</strong>,{' '}
              <strong className="text-amber-300">accessoires officiels offerts</strong> (Canon, Sony, Nikon), et{' '}
              <strong className="text-emerald-400">Atomos Ninja V Occasion à 4 800 DH</strong>.
            </p>
            <div className="flex flex-wrap gap-2.5 mt-5">
              <button
                type="button"
                onClick={onScrollToCatalog}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-extrabold transition shadow-lg shadow-red-600/30 cursor-pointer"
              >
                Voir les Promos &amp; Cadeaux →
              </button>
              <Link
                to="/comparatif-maroc"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 backdrop-blur-sm transition"
              >
                Comparer les Kits Studio
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Unified GearShop-Branded Visual Spotlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Canon Cinema & Hybrides + Cadeaux */}
          <div className="group rounded-2xl bg-zinc-950 border border-white/10 hover:border-red-500/60 overflow-hidden flex flex-col justify-between transition shadow-lg">
            <div>
              <div className="relative aspect-square overflow-hidden bg-black">
                <img
                  src="/images/promos/promo-canon-gifts.webp"
                  alt="Canon EOS C50 et R5 Mark II avec Valise Vanguard, Trépied et Lexar 256Go offerts Maroc"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider bg-red-600 text-white px-2.5 py-1 rounded-full shadow">
                  🎁 Cadeaux Canon Offerts
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-base font-extrabold text-white mb-1 leading-snug">
                  Canon C50, R5 II, R5 C &amp; R6 III
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  <strong>Valise Vanguard + Trépied National</strong> (+ Lexar 256Go sur C50) offerts jusqu&apos;au 31/12.
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => (onOpenProduct ? onOpenProduct(6002) : onScrollToCatalog?.())}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wide transition cursor-pointer"
              >
                Voir Offres Canon →
              </button>
            </div>
          </div>

          {/* Card 2: Sony Créateurs & Hybrides */}
          <div className="group rounded-2xl bg-zinc-950 border border-white/10 hover:border-red-500/60 overflow-hidden flex flex-col justify-between transition shadow-lg">
            <div>
              <div className="relative aspect-square overflow-hidden bg-black">
                <img
                  src="/images/promos/promo-sony-creators.webp"
                  alt="Sony Alpha 7 V et ZV-E10 Mark II avec Poignée GP-VPT3, Carte Tough et Sac offerts Maroc"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider bg-red-600 text-white px-2.5 py-1 rounded-full shadow">
                  🎁 Cadeaux Sony Offerts
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-base font-extrabold text-white mb-1 leading-snug">
                  Sony Alpha 7 V &amp; ZV-E10 II
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  <strong>Poignée GP-VPT3</strong> offerte sur ZV-E10 II et <strong>Carte Tough 128Go + Sac</strong> sur A7 V.
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => (onOpenProduct ? onOpenProduct(5111) : onScrollToCatalog?.())}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-extrabold text-xs uppercase tracking-wide transition cursor-pointer"
              >
                Voir Offres Sony →
              </button>
            </div>
          </div>

          {/* Card 3: ATOMOS NINJA V (Occasion — Moniteur + Câble + Chargeur + Batterie) — 4,800 DH */}
          <div className="group rounded-2xl bg-zinc-950 border border-red-500/40 hover:border-red-400 overflow-hidden flex flex-col justify-between transition shadow-xl">
            <div>
              <div className="relative aspect-square overflow-hidden bg-black">
                <img
                  src="/images/promos/promo-atomos-ninja-v-4900.webp"
                  alt="Atomos Ninja V 5 pouces 4K HDR Occasion Certifiée 4800 DH Maroc"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow">
                  🔥 Occasion • -44%
                </span>
                <span className="absolute bottom-3 right-3 text-xs font-black bg-black/85 text-emerald-400 border border-emerald-500/40 px-2.5 py-1 rounded-lg backdrop-blur-sm">
                  4 800 DH
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-base font-extrabold text-white mb-1 leading-snug">
                  Atomos Ninja V 5&quot; 4K HDR
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  <strong>Occasion certifiée</strong> avec <strong>moniteur, câble HDMI, chargeur &amp; batterie</strong>. Testé à Casablanca.
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <Link
                to="/product/15-atomos-ninja-v-5-4k-hdr-moniteur-cable-chargeur-batterie-occasion"
                className="block w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs uppercase tracking-wide text-center transition"
              >
                Réserver à 4 800 DH →
              </Link>
            </div>
          </div>

          {/* Card 4: Instax Mini 12 (949 DH) & Nikon Z50 II */}
          <div className="group rounded-2xl bg-zinc-950 border border-white/10 hover:border-red-500/60 overflow-hidden flex flex-col justify-between transition shadow-lg">
            <div>
              <div className="relative aspect-square overflow-hidden bg-black">
                <img
                  src="/images/promos/promo-instax-gifts.webp"
                  alt="Fujifilm Instax Mini 12 Promo Fin d'Année 949 DH Maroc 4 couleurs"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider bg-red-600 text-white px-2.5 py-1 rounded-full shadow">
                  🎄 Idée Cadeau • 949 DH
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-base font-extrabold text-white mb-1 leading-snug">
                  Instax Mini 12 (4 Couleurs)
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Promo fin d&apos;année à <strong className="text-white">949 DH</strong> au lieu de 1 099 DH. Blanc, Bleu, Vert &amp; Violet en stock.
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => (onOpenProduct ? onOpenProduct(5018) : onScrollToCatalog?.())}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-extrabold text-xs uppercase tracking-wide transition cursor-pointer"
              >
                Choisir ma Couleur →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YearEndPromoBanner;
