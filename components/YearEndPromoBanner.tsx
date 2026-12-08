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
      className="relative overflow-hidden bg-gradient-to-br from-zinc-950 via-neutral-900 to-red-950/80 text-white py-10 md:py-14 border-y border-white/10"
    >
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* Luxury Visual Hero Showcase with Crisp HTML/CSS Text Overlay on Dark Left 45% */}
        <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl mb-8 min-h-[280px] md:min-h-[340px] flex items-center">
          <img
            src="/images/promos/hero-fin-annee-2026.jpg"
            alt="Offres Fin d'Année 2026 GearShop Maroc — Canon EOS C50, Sony Alpha 7, Valise et Trépied Vanguard"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-transparent md:via-black/65" />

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
              <strong className="text-emerald-400">Atomos Ninja V Occasion à 4 900 DH</strong>.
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

        {/* 3 High-Converting Visual Spotlight Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: Canon / Sony / Nikon Free Gift Bundles */}
          <div className="group relative rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/40 p-5 flex flex-col justify-between transition overflow-hidden">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 bg-amber-400/15 px-2.5 py-1 rounded-md">
                  🎁 Cadeaux Officiels Offerts
                </span>
                <span className="text-xs text-zinc-400 font-medium">Jusqu&apos;au 31/12</span>
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1.5">
                Valise Vanguard, Trépied, Lexar 256Go &amp; Sacs Offerts
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                Sur Canon EOS C50, R5 II, R5 C, R6 III, R50, Sony A7 V (+ SF-M128T &amp; Sac), ZV-E10 II (+ Poignée GP-VPT3) et Nikon Z50 II (+ Sac Gaston Luga).
              </p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="bg-white rounded-xl p-2 flex items-center justify-center h-20">
                  <img
                    src="/images/products/canon-cinema-eos-c50.webp"
                    alt="Canon EOS C50 avec Pack Cadeau Lexar et Vanguard offert au Maroc"
                    loading="lazy"
                    className="max-h-16 object-contain group-hover:scale-105 transition"
                  />
                </div>
                <div className="bg-white rounded-xl p-2 flex items-center justify-center h-20">
                  <img
                    src="/images/products/vanguard-sac-a-dos-photo-trolley-veo-select-55bt-noir.webp"
                    alt="Valise et Sac Vanguard offert fin d'année GearShop Maroc"
                    loading="lazy"
                    className="max-h-16 object-contain group-hover:scale-105 transition"
                  />
                </div>
                <div className="bg-white rounded-xl p-2 flex items-center justify-center h-20">
                  <img
                    src="/images/products/vanguard-trepied-alta-pro-263ab-g2.webp"
                    alt="Trépied National offert avec boîtiers Canon Pro au Maroc"
                    loading="lazy"
                    className="max-h-16 object-contain group-hover:scale-105 transition"
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => (onOpenProduct ? onOpenProduct(6002) : onScrollToCatalog?.())}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs uppercase tracking-wide transition cursor-pointer"
            >
              Découvrir le Pack Canon C50 &amp; Cadeaux
            </button>
          </div>

          {/* Card 2: ATOMOS NINJA V USED DEAL — 4,900 DH */}
          <div className="group relative rounded-2xl bg-gradient-to-b from-emerald-950/70 to-zinc-900/90 border border-emerald-400/40 hover:border-emerald-300 p-5 flex flex-col justify-between transition shadow-xl shadow-emerald-950/40">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-500/20 px-2.5 py-1 rounded-md">
                  🔥 Pièce Unique • Occasion Certifiée
                </span>
                <span className="text-xs font-black text-white bg-red-600 px-2 py-0.5 rounded-md">
                  -42%
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1">
                Atomos Ninja V 5&quot; 4K HDR (Moniteur Seul)
              </h3>
              <p className="text-xs text-emerald-100/80 leading-relaxed mb-3">
                Occasion certifiée état comme neuf, testé à Casablanca. <strong>Moniteur-enregistreur 5&quot; 1000 nits HDR seul</strong> (sans SSD ni accessoires) à prix imbattable.
              </p>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-white rounded-xl overflow-hidden h-24">
                  <img
                    src="/images/products/atomos-ninja-v-occasion-camera.jpg"
                    alt="Atomos Ninja V 5 pouces 4K HDR occasion certifiée Maroc moniteur seul"
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <div className="bg-white rounded-xl overflow-hidden h-24">
                  <img
                    src="/images/products/atomos-ninja-v-occasion-kit.jpg"
                    alt="Atomos Ninja V 5 pouces 4K HDR occasion Casablanca GearShop"
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
              </div>
              <div className="flex items-baseline gap-2.5 mb-3">
                <span className="text-2xl font-black text-emerald-400">4 900 DH</span>
                <span className="text-sm text-zinc-400 line-through">8 500 DH</span>
                <span className="text-[11px] text-emerald-300 font-semibold">• Livraison 24h Maroc</span>
              </div>
            </div>
            <Link
              to="/product/15-atomos-ninja-v-5-4k-hdr-moniteur-seul-occasion-certifiee-comme-neuf"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs uppercase tracking-wide text-center transition"
            >
              Voir l&apos;Atomos Ninja V à 4 900 DH →
            </Link>
          </div>

          {/* Card 3: Year-End Gift & Creator Price Drops */}
          <div className="group relative rounded-2xl bg-white/5 border border-white/10 hover:border-red-400/40 p-5 flex flex-col justify-between transition overflow-hidden">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-red-300 bg-red-500/20 px-2.5 py-1 rounded-md">
                  ⚡ Baisses de Prix Fin d&apos;Année
                </span>
                <span className="text-xs text-zinc-400 font-medium">Paiement à la livraison</span>
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1.5">
                Idées Cadeaux &amp; Packs Créateurs en Stock
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                Instax Mini 12 en promo à <strong className="text-white">949 DH</strong>, Sony ZV-E10 II à <strong className="text-white">12 999 DH (+ GP-VPT3)</strong>, Canon R5 C à <strong className="text-white">31 499 DH</strong>. Facture ICE disponible pour clôture budget 2026.
              </p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="bg-white rounded-xl p-2 flex items-center justify-center h-20">
                  <img
                    src="/images/products/fujifilm-instax-mini-12-bleu.webp"
                    alt="Fujifilm Instax Mini 12 Promo Fin d'Année 949 DH Maroc"
                    loading="lazy"
                    className="max-h-16 object-contain group-hover:scale-105 transition"
                  />
                </div>
                <div className="bg-white rounded-xl p-2 flex items-center justify-center h-20">
                  <img
                    src="/images/products/sony-zv-e10-mark-ii-kit-objectif-16-50mm.webp"
                    alt="Sony ZV-E10 Mark II avec Poignée GP-VPT3 offerte Maroc"
                    loading="lazy"
                    className="max-h-16 object-contain group-hover:scale-105 transition"
                  />
                </div>
                <div className="bg-white rounded-xl p-2 flex items-center justify-center h-20">
                  <img
                    src="/images/products/sony-alpha-7-v-ilce-7m5.webp"
                    alt="Sony Alpha 7 V ILCE-7M5 avec Carte Tough 128Go et Sac offerts Maroc"
                    loading="lazy"
                    className="max-h-16 object-contain group-hover:scale-105 transition"
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => (onOpenProduct ? onOpenProduct(5111) : onScrollToCatalog?.())}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-extrabold text-xs uppercase tracking-wide transition cursor-pointer"
            >
              Profiter des Offres Créateurs
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YearEndPromoBanner;
