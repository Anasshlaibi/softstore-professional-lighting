import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { YEAR_END_PROMO_DEADLINE_ISO } from '../src/data/yearEndPromos';

interface HeroProps {
  siteConfig?: {
    heroImg?: string;
    hero1?: string;
    hero2?: string;
    heroDesc?: string;
    btnText?: string;
    phone?: string;
  };
  onSelectCategory?: (category: string) => void;
  onSelectBrand?: (brand: string) => void;
}

interface HeroSlide {
  id: string;
  tag: string;
  brandLogo: string;
  title: string;
  subtitle: string;
  desc: string;
  fullBleedBg?: string;
  cardImg?: string;
  priceBadge?: string;
  learnMoreLink: string;
  orderLink: string;
  ctaLabel: string;
  badgeColor: string;
}

const bhSlides: HeroSlide[] = [
  {
    id: 'fin-annee-2026',
    tag: '🎁 OFFRES FIN D’ANNÉE 2026',
    brandLogo: 'JUSQU’AU 31 DÉCEMBRE',
    title: 'Cadeaux Officiels Offerts & Baisses jusqu’à -17 000 DH',
    subtitle: 'Canon, Sony, Nikon & DJI en stock à Casablanca avec accessoires officiels offerts.',
    desc: 'Livraison express 24h-48h partout au Maroc, paiement à la livraison (COD) et facture ICE.',
    fullBleedBg: '/images/promos/hero-fin-annee-2026.webp',
    learnMoreLink: '/comparatif-maroc',
    orderLink: '#products',
    ctaLabel: 'Voir les Offres',
    badgeColor: 'bg-red-600',
  },
  {
    id: 'canon-gifts-2026',
    tag: '🎁 CADEAUX CANON OFFERTS',
    brandLogo: 'CANON PRO MAROC',
    title: 'Canon EOS C50, R5 Mark II, R5 C & R6 III',
    subtitle: 'Valise Vanguard + Trépied National (+ Carte Lexar 256Go sur C50) offerts jusqu’au 31/12.',
    desc: 'Baisses de prix direct importateur jusqu’à -17 221 DH avec garantie locale 1 an.',
    cardImg: '/images/promos/promo-canon-gifts.webp',
    priceBadge: 'Dès 20 199 DH',
    learnMoreLink: '/product/6002-canon-cinema-eos-c50',
    orderLink: '/product/6004-canon-eos-r5-mark-ii',
    ctaLabel: 'Découvrir Canon',
    badgeColor: 'bg-red-600',
  },
  {
    id: 'sony-creators-2026',
    tag: '🎁 CADEAUX SONY OFFERTS',
    brandLogo: 'SONY ALPHA MAROC',
    title: 'Sony Alpha 7 V & ZV-E10 Mark II',
    subtitle: 'Poignée GP-VPT3 offerte sur ZV-E10 II • Carte Tough 128Go + Sac LCS-U21 offerts sur A7 V.',
    desc: 'La référence hybride & vlog 4K 10-bit des créateurs et sociétés de production au Maroc.',
    cardImg: '/images/promos/promo-sony-creators.webp',
    priceBadge: 'Dès 12 999 DH',
    learnMoreLink: '/product/5111-sony-zv-e10-mark-ii-kit-objectif-16-50mm',
    orderLink: '/product/5113-sony-alpha-7-v-ilce-7m5',
    ctaLabel: 'Découvrir Sony',
    badgeColor: 'bg-red-600',
  },
  {
    id: 'atomos-ninja-v-used',
    tag: '🔥 OCCASION CERTIFIÉE • -44%',
    brandLogo: 'PIÈCE UNIQUE • CASABLANCA',
    title: 'Atomos Ninja V 5" 4K HDR (Occasion)',
    subtitle: '4 800 DH au lieu de 8 500 DH — Moniteur + Câble HDMI + Chargeur + Batterie inclus.',
    desc: 'Moniteur-enregistreur 1000 nits HDR ProRes RAW d’occasion testé à Casablanca, livré prêt à l’emploi avec câble, batterie et chargeur.',
    cardImg: '/images/promos/promo-atomos-ninja-v-4900.webp',
    priceBadge: '4 800 DH',
    learnMoreLink: '/product/15-atomos-ninja-v-5-4k-hdr-moniteur-cable-chargeur-batterie-occasion',
    orderLink: '/product/15-atomos-ninja-v-5-4k-hdr-moniteur-cable-chargeur-batterie-occasion',
    ctaLabel: 'Réserver à 4 800 DH',
    badgeColor: 'bg-emerald-600',
  },
  {
    id: 'instax-mini-12-promo',
    tag: '🎄 IDÉE CADEAU • PROMO 949 DH',
    brandLogo: 'FUJIFILM INSTAX',
    title: 'Fujifilm Instax Mini 12 — 4 Couleurs en Stock',
    subtitle: '949 DH au lieu de 1 099 DH (Blanc, Bleu, Vert & Violet) jusqu’au 31 Décembre.',
    desc: 'Le cadeau photo instantané N°1 au Maroc avec films Instax Mini disponibles en stock.',
    cardImg: '/images/promos/promo-instax-gifts.webp',
    priceBadge: '949 DH',
    learnMoreLink: '/product/5018-fujifilm-instax-mini-12-bleu',
    orderLink: '/product/5018-fujifilm-instax-mini-12-bleu',
    ctaLabel: 'Choisir ma Couleur',
    badgeColor: 'bg-red-600',
  },
  {
    id: 'nikon-z50ii-gift',
    tag: '🎁 SAC GASTON LUGA OFFERT',
    brandLogo: 'NIKON Z MAROC',
    title: 'Nikon Z50 II Kit 16-50mm VR',
    subtitle: 'Sac premium Nikon Gaston Luga offert pour toute commande avant le 31 Décembre.',
    desc: 'Autofocus EXPEED 7 ultra-rapide, vidéo 4K 10-bit et livraison express 24h-48h au Maroc.',
    cardImg: '/images/promos/promo-nikon-z50ii-gift.webp',
    priceBadge: '10 499 DH',
    learnMoreLink: '/product/5095-nikon-z50-ii-kit-objectif-nikkor-z-dx-16-50mm-vr',
    orderLink: '/product/5095-nikon-z50-ii-kit-objectif-nikkor-z-dx-16-50mm-vr',
    ctaLabel: 'Voir le Pack Nikon',
    badgeColor: 'bg-red-600',
  },
];

const categoryIcons = [
  { id: 'packs', name: 'GearShop Packs', icon: 'fa-boxes-stacked', sub: 'Kits prêts à tourner', scrollTo: 'gearshop-packs', img: '/images/promos/promo-canon-gifts.webp' },
  { id: 'occasion', name: 'Occasion (-44%)', icon: 'fa-award', sub: 'Atomos 4 800 DH', img: '/images/promos/promo-atomos-ninja-v-4900.webp' },
  { id: 'Appareils Photo', name: 'Appareils Photo', icon: 'fa-camera', sub: 'Sony, Canon, Nikon', img: '/images/products/canon-eos-r5-mark-ii.webp' },
  { id: 'Objectifs Photo', name: 'Objectifs Photo', icon: 'fa-circle-dot', sub: '7Artisans, Tamron', img: '/images/products/nikon-nikkor-z-50mm-f-1-8-s.webp' },
  { id: 'cinema', name: 'Caméras Cinéma', icon: 'fa-film', sub: 'Sony FX, Canon C50', link: '/cinema-lenses-maroc', img: '/images/products/canon-cinema-eos-c50.webp' },
  { id: 'Éclairage', name: 'Éclairage Studio', icon: 'fa-lightbulb', sub: 'LED COB, Softbox', img: '/images/products/ym-350.webp' },
  { id: 'Filtres', name: 'Filtres & Audio', icon: 'fa-sliders', sub: 'K&F Concept, Røde', link: '/categorie/filtres-optiques', img: '/images/products/hollyland-microphone-sans-fil-lark-a1-combo-usb-c-rx-lightning-rx-charging-case.webp' },
  { id: 'Stabilisateurs', name: 'DJI & Instax', icon: 'fa-wand-magic-sparkles', sub: 'Osmo, Instax 949 DH', img: '/images/products/fujifilm-instax-mini-12-bleu.webp' },
];

const Hero: React.FC<HeroProps> = ({ siteConfig, onSelectCategory }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [daysLeft] = useState<number>(() => {
    const diff = new Date(YEAR_END_PROMO_DEADLINE_ISO).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  });
  const whatsappPhone = (siteConfig?.phone || '212724664656').replace(/[^0-9]/g, '');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % bhSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeSlide]);

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + bhSlides.length) % bhSlides.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % bhSlides.length);
  };

  const handleCategoryClick = (cat: (typeof categoryIcons)[0]) => {
    if (cat.scrollTo) {
      const el = document.getElementById(cat.scrollTo);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (cat.link) {
      window.location.href = cat.link;
    } else if (onSelectCategory) {
      onSelectCategory(cat.id);
      const el = document.getElementById('products');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSlideCta = (e: React.MouseEvent, target: string) => {
    if (target.startsWith('#')) {
      e.preventDefault();
      const el = document.getElementById(target.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white text-gray-900 pt-3 pb-5" aria-label="Boutique Photo & Vidéo Pro GearShop Maroc">
      <div className="container mx-auto px-4 md:px-6">

        {/* ── 1. Single Clean Announcement Bar (Desktop) ── */}
        <div className="hidden md:block mb-3.5">
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 flex items-center justify-between text-xs text-zinc-200 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
                Fin d&apos;Année • J-{daysLeft}
              </span>
              <span>
                <strong>Cadeaux Officiels Offerts jusqu&apos;au 31 Décembre</strong> • Livraison 24h-48h partout au Maroc • Paiement à la livraison (COD) &amp; Facture ICE.
              </span>
            </div>
            <a
              href={`https://wa.me/${whatsappPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 font-bold text-emerald-400 hover:text-emerald-300 shrink-0 ml-3"
            >
              <i className="fa-brands fa-whatsapp text-sm" />
              <span>07 24 66 46 56</span>
            </a>
          </div>
        </div>

        {/* ── 2. ONE Flagship Panoramic Hero Slider (Unified GearShop 2026 Visuals) ── */}
        <div className="rounded-2xl overflow-hidden shadow-xl border border-zinc-800 relative bg-[#0a0a0a] mb-5">
          {(() => {
            const slide = bhSlides[activeSlide];
            const idx = activeSlide;
            const isFullBleed = Boolean(slide.fullBleedBg);

            return (
              <div
                key={slide.id}
                role="region"
                aria-roledescription="carousel"
                aria-label="Offres phares GearShop Maroc"
                className="w-full min-h-[360px] sm:min-h-[410px] md:min-h-[450px] relative flex items-center overflow-hidden bg-[#0a0a0a]"
              >
                {/* Full-Bleed Hero Background for Slide 1 */}
                {isFullBleed && (
                  <>
                    <img
                      src={slide.fullBleedBg}
                      alt={slide.title}
                      width={1280}
                      height={480}
                      className="absolute inset-0 w-full h-full object-cover object-right opacity-95"
                      loading="eager"
                      fetchPriority="high"
                      decoding="sync"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-transparent md:via-black/55 z-0" />
                  </>
                )}

                {/* Subtle GearShop Crimson Glow for Card Slides */}
                {!isFullBleed && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#12090a] to-[#0a0a0a] z-0" />
                )}

                {/* Slide Content Grid */}
                <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-12 py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Left Column: Crisp Typography & CTAs */}
                  <div className={`${isFullBleed ? 'md:col-span-7' : 'md:col-span-7'} flex flex-col items-start text-white`}>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className={`${slide.badgeColor} text-white text-[11px] font-black px-2.5 py-1 rounded tracking-wider uppercase shadow-md`}>
                        {slide.tag}
                      </span>
                      <span className="text-zinc-300 font-bold tracking-widest text-[11px] uppercase border-l border-white/20 pl-2.5">
                        {slide.brandLogo}
                      </span>
                    </div>

                    {idx === 0 ? (
                      <h1 className="text-2xl sm:text-4xl md:text-[42px] font-black tracking-tight mb-2.5 text-white leading-[1.12]">
                        {slide.title}
                      </h1>
                    ) : (
                      <h2 className="text-2xl sm:text-4xl md:text-[42px] font-black tracking-tight mb-2.5 text-white leading-[1.12]">
                        {slide.title}
                      </h2>
                    )}

                    <p className="text-sm sm:text-base md:text-lg font-medium text-zinc-200 mb-2.5 max-w-xl leading-snug">
                      {slide.subtitle}
                    </p>

                    <p className="text-xs sm:text-sm text-zinc-400 mb-6 max-w-lg hidden sm:block">
                      {slide.desc}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={slide.orderLink.startsWith('#') ? '/' : slide.orderLink}
                        onClick={(e) => handleSlideCta(e, slide.orderLink)}
                        className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wide rounded-xl transition shadow-lg shadow-red-600/30 flex items-center gap-2 min-h-[44px]"
                      >
                        <span>{slide.ctaLabel}</span>
                        <i className="fa-solid fa-arrow-right text-xs" />
                      </Link>
                      <Link
                        to={slide.learnMoreLink}
                        className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 backdrop-blur-sm transition min-h-[44px] flex items-center"
                      >
                        En Savoir Plus
                      </Link>
                    </div>
                  </div>

                  {/* Right Column: Seamless Obsidian Studio Visual for Slides 2-6 */}
                  {!isFullBleed && slide.cardImg && (
                    <div className="md:col-span-5 flex items-center justify-center">
                      <div className="w-60 h-60 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-2xl overflow-hidden shadow-2xl border border-white/15 relative group bg-black">
                        <img
                          src={slide.cardImg}
                          alt={slide.title}
                          width={320}
                          height={320}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        {slide.priceBadge && (
                          <span className="absolute bottom-3 right-3 bg-black/85 text-white border border-red-500/50 text-xs font-black px-3 py-1 rounded-lg backdrop-blur-sm shadow-lg">
                            {slide.priceBadge}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Previous / Next Controls */}
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Slide précédent"
                  className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-black/85 text-white items-center justify-center border border-white/20 transition cursor-pointer"
                >
                  <i className="fa-solid fa-chevron-left text-sm" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Slide suivant"
                  className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-black/85 text-white items-center justify-center border border-white/20 transition cursor-pointer"
                >
                  <i className="fa-solid fa-chevron-right text-sm" />
                </button>

                {/* Pagination Dots */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1">
                  {bhSlides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(i)}
                      aria-label={`Aller au slide ${i + 1}`}
                      aria-current={i === activeSlide ? 'true' : undefined}
                      className="min-h-[40px] min-w-[26px] flex items-center justify-center cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all ${
                          i === activeSlide ? 'w-6 bg-red-500' : 'w-2 bg-white/40 hover:bg-white/75'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* ── 3. ONE Clean B&H-Style Category Strip ── */}
        <nav aria-label="Rayons Principaux" className="border-t border-b border-gray-200 py-3.5">
          <div className="flex overflow-x-auto lg:grid lg:grid-cols-8 gap-2.5 pb-1 scrollbar-none snap-x snap-mandatory">
            {categoryIcons.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white hover:bg-red-50/40 active:scale-[0.98] border border-gray-200/80 hover:border-red-500/50 transition duration-150 group text-center cursor-pointer shadow-2xs hover:shadow-xs min-w-[120px] sm:min-w-[135px] lg:min-w-0 flex-1 snap-start min-h-[108px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                aria-label={`Rayon ${cat.name}`}
              >
                <div className="w-14 h-14 rounded-lg bg-gray-50 p-1 mb-2 flex items-center justify-center border border-gray-100 group-hover:scale-105 transition duration-150 shrink-0 overflow-hidden">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    width={56}
                    height={56}
                    className="w-full h-full object-cover rounded-md"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/placeholder-unavailable.svg';
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-gray-900 group-hover:text-red-600 transition truncate w-full leading-tight">
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-500 group-hover:text-gray-700 transition truncate w-full leading-tight mt-0.5">
                  {cat.sub}
                </span>
              </button>
            ))}
          </div>
        </nav>

      </div>
    </section>
  );
};

export default Hero;
