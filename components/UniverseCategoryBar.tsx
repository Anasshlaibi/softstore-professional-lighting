import React from 'react';
import { Link } from 'react-router-dom';

interface UniverseCategoryBarProps {
  onSelectCategory?: (category: string) => void;
  onScrollToPacks?: () => void;
  onOpenNewArrivals?: () => void;
}

interface UniverseItem {
  label: string;
  sublabel?: string;
  image: string;
  badge?: string;
  badgeColor?: string;
  to?: string;
  action?: 'packs' | 'occasion' | 'new';
}

const UNIVERSES: UniverseItem[] = [
  {
    label: 'GearShop Packs',
    sublabel: 'Kits prêts à tourner',
    image: '/images/products/canon-cinema-eos-c50.webp',
    badge: 'TOP',
    badgeColor: 'bg-red-600 text-white',
    action: 'packs',
  },
  {
    label: 'Occasion Certifiée',
    sublabel: 'Testé à Casablanca',
    image: '/images/products/atomos-ninja-v-occasion-kit.jpg',
    badge: '-42%',
    badgeColor: 'bg-emerald-600 text-white',
    action: 'occasion',
  },
  {
    label: 'Nouveautés',
    sublabel: 'Arrivages 2026',
    image: '/images/products/sony-alpha-7-v-ilce-7m5.webp',
    badge: 'NEW',
    badgeColor: 'bg-amber-500 text-zinc-950',
    action: 'new',
  },
  {
    label: 'Caméras & Hybrides',
    sublabel: 'Sony • Canon • Nikon',
    image: '/images/products/canon-eos-r5-mark-ii.webp',
    to: '/camera-maroc',
  },
  {
    label: 'Objectifs Photo',
    sublabel: '7Artisans • Tamron',
    image: '/images/products/canon-rf-50mm-f1-8-stm.webp',
    to: '/categorie/objectifs',
  },
  {
    label: 'Lentilles Cinéma',
    sublabel: 'T2.0 • T2.1 Pro',
    image: '/images/products/canon-cinema-eos-r5-c.webp',
    to: '/cinema-lenses-maroc',
  },
  {
    label: 'Éclairage Studio',
    sublabel: 'COB LED • Softbox',
    image: '/images/products/vanguard-trepied-alta-pro-263ab-g2.webp',
    to: '/categorie/eclairage-studio',
  },
  {
    label: 'Filtres Optiques',
    sublabel: 'K&F Concept ND/Mist',
    image: '/images/products/fujifilm-instax-mini-12-bleu.webp',
    to: '/categorie/filtres-optiques',
  },
  {
    label: 'DJI & Vlog',
    sublabel: 'Osmo • Insta360',
    image: '/images/products/dji-osmo-pocket-4-pro.webp',
    to: '/dji-osmo-pocket-4-pro',
  },
];

const UniverseCategoryBar: React.FC<UniverseCategoryBarProps> = ({
  onSelectCategory,
  onScrollToPacks,
  onOpenNewArrivals,
}) => {
  const handleAction = (action?: UniverseItem['action']) => {
    if (action === 'packs') {
      onScrollToPacks?.();
    } else if (action === 'occasion') {
      onSelectCategory?.('occasion');
    } else if (action === 'new') {
      onOpenNewArrivals?.();
    }
  };

  return (
    <nav
      aria-label="Univers Photo, Vidéo et Packs GearShop Maroc"
      className="bg-white border-b border-gray-200 py-4 md:py-5"
    >
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        <div className="flex items-center gap-3 md:gap-4 overflow-x-auto pb-1 scrollbar-hide">
          {UNIVERSES.map((item) => {
            const cardInner = (
              <div className="group flex flex-col items-center text-center min-w-[96px] sm:min-w-[112px] flex-1 cursor-pointer">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gray-50 border border-gray-200 group-hover:border-red-500 group-hover:shadow-md transition-all flex items-center justify-center p-2 mb-2">
                  {item.badge && (
                    <span
                      className={`absolute -top-2 -right-1 text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-sm ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                  <img
                    src={item.image}
                    alt={item.label}
                    loading="lazy"
                    width={64}
                    height={64}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/placeholder-unavailable.svg';
                    }}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs font-extrabold text-gray-900 group-hover:text-red-600 transition leading-tight">
                  {item.label}
                </span>
                {item.sublabel && (
                  <span className="text-[10px] text-gray-500 mt-0.5 leading-tight hidden sm:block">
                    {item.sublabel}
                  </span>
                )}
              </div>
            );

            if (item.to) {
              return (
                <Link key={item.label} to={item.to} className="shrink-0 sm:flex-1">
                  {cardInner}
                </Link>
              );
            }

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleAction(item.action)}
                className="shrink-0 sm:flex-1 bg-transparent border-0 p-0 text-left"
              >
                {cardInner}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default UniverseCategoryBar;
