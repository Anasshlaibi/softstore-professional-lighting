import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Product } from '../../App';
import ProductCard from '../../components/ProductCard';
import { extractProductAttributes } from '../utils/productMetadata';

interface CameraPreset {
  id: string;
  brand: string;
  models: string;
  mount: string;
  sensorNote: string;
  recommendedFilterNote: string;
  badgeColor: string;
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'sony-e',
    brand: 'Sony Alpha & Cinema Line',
    models: 'FX3, FX30, A7 IV, A7S III, A7C II, A6700, ZV-E10 II',
    mount: 'Sony E',
    sensorNote: 'Monture Sony E / FE : les optiques Plein Format (FE) fonctionnent sur FX3/A7 et sur APS-C (FX30/A6700/ZV-E10) avec facteur 1.5x.',
    recommendedFilterNote: 'Diamètres fréquents : 67mm (Tamron / Sony f/1.8-f/2.8), 77mm & 82mm (GM / Cinéma).',
    badgeColor: 'bg-orange-600',
  },
  {
    id: 'nikon-z',
    brand: 'Nikon Z & Cinema ZR',
    models: 'Nikon ZR, Z8, Z9, Z6 III, Z6 II, Zf, Z50 II, Z30',
    mount: 'Nikon Z',
    sensorNote: 'Monture Nikon Z : tirage optique ultra-court (16mm) offrant une netteté maximale avec les NIKKOR Z, Tamron G2 Z et 7Artisans Z.',
    recommendedFilterNote: 'Diamètres fréquents : 67mm (Tamron 28-75mm G2 / Z 85mm f/1.8) et 77mm / 82mm.',
    badgeColor: 'bg-amber-500',
  },
  {
    id: 'canon-rf',
    brand: 'Canon EOS R & Cinema RF',
    models: 'EOS C50, R5 Mark II, R5 C, R6 Mark III, R7, R10, R50, R100',
    mount: 'Canon RF',
    sensorNote: 'Monture Canon RF / RF-S : compatible nativement avec les optiques RF, RF-S et les lentilles cinéma 7Artisans EOS-R.',
    recommendedFilterNote: 'Diamètres fréquents : 49mm (18-45mm / 50mm f/1.8), 67mm, 77mm et 82mm (Série L).',
    badgeColor: 'bg-red-600',
  },
  {
    id: 'l-mount',
    brand: 'Panasonic Lumix / Leica / Sigma (L-Mount)',
    models: 'Lumix S5 II, S5 IIX, S9, S1H, Leica SL, Blackmagic Pyxis L',
    mount: 'L Mount',
    sensorNote: 'Alliance L-Mount : compatibilité native entre boîtiers Panasonic Lumix S, Leica, Sigma et optiques 7Artisans L-Mount.',
    recommendedFilterNote: 'Diamètres fréquents : 67mm (Lumix S f/1.8 primes) et 77mm / 82mm (Cinéma T2.0).',
    badgeColor: 'bg-blue-600',
  },
  {
    id: 'fuji-fx',
    brand: 'Fujifilm X-Mount',
    models: 'X-T5, X-H2S, X-H2, X-S20, X-T30 II, X-M5',
    mount: 'Fuji FX',
    sensorNote: 'Monture Fujifilm X (APS-C) : idéale avec les focales fixes lumineuses f/1.2 - f/1.8 et optiques cinéma Super35.',
    recommendedFilterNote: 'Diamètres fréquents : 52mm, 58mm, 62mm et 67mm.',
    badgeColor: 'bg-emerald-600',
  },
  {
    id: 'm43',
    brand: 'Micro 4/3 (Lumix GH & Olympus)',
    models: 'Lumix GH7, GH6, GH5 II, G9 II, BMPCC 4K, OM System',
    mount: 'M43',
    sensorNote: 'Monture Micro Four Thirds (M43) : facteur de recadrage 2x léger et ultra-stable pour documentaire et vidéo.',
    recommendedFilterNote: 'Diamètres fréquents : 49mm, 58mm, 67mm et 77mm.',
    badgeColor: 'bg-purple-600',
  },
];

const FILTER_DIAMETERS = [49, 52, 55, 58, 62, 67, 72, 77, 82];

interface CompatibilityFinderPageProps {
  products: Product[];
  onProductClick?: (id: number) => void;
  onOpenQuote?: () => void;
  siteConfig?: { currency?: string; phone?: string };
}

export const CompatibilityFinderPage: React.FC<CompatibilityFinderPageProps> = ({
  products,
  onProductClick,
  onOpenQuote,
  siteConfig,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'filtres' ? 'filters' : 'camera';
  const initialPreset = CAMERA_PRESETS.find((c) => c.id === searchParams.get('system'))?.id || 'sony-e';

  const [mode, setMode] = useState<'camera' | 'filters'>(initialMode);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(initialPreset);
  const [gearFilter, setGearFilter] = useState<'all' | 'af' | 'cinema' | 'rig'>('all');
  const [selectedDiameter, setSelectedDiameter] = useState<number>(67);

  const activePreset = useMemo(
    () => CAMERA_PRESETS.find((c) => c.id === selectedPresetId) || CAMERA_PRESETS[0],
    [selectedPresetId]
  );

  const enrichedProducts = useMemo(
    () => products.map((p) => ({ product: p, attrs: extractProductAttributes(p) })),
    [products]
  );

  const compatibleCameraProducts = useMemo(() => {
    const mountTarget = activePreset.mount;
    const brandKeyword = activePreset.id.split('-')[0]; // sony, nikon, canon, l, fuji, m43

    return enrichedProducts
      .filter(({ product, attrs }) => {
        const nameLower = product.name.toLowerCase();
        // Match exact camera mount lenses/cameras/cages
        const isDirectMount = attrs.mount === mountTarget;
        const isCageForBrand =
          attrs.brand === 'SmallRig' &&
          (nameLower.includes(brandKeyword) || nameLower.includes('universal') || nameLower.includes('matte box'));

        if (!isDirectMount && !isCageForBrand) return false;

        if (gearFilter === 'af') {
          return attrs.product_type === 'lens' && attrs.focus_type === 'autofocus';
        }
        if (gearFilter === 'cinema') {
          return attrs.product_type === 'lens' && (attrs.lens_type === 'cinema' || Boolean(attrs.t_stop));
        }
        if (gearFilter === 'rig') {
          return attrs.product_type !== 'lens';
        }
        return true;
      })
      .sort((a, b) => Number(b.product.inStock) - Number(a.product.inStock))
      .map((item) => item.product);
  }, [enrichedProducts, activePreset, gearFilter]);

  const compatibleFilterProducts = useMemo(() => {
    const diamToken = `${selectedDiameter}mm`;
    return enrichedProducts
      .filter(({ product, attrs }) => {
        if (attrs.product_type !== 'filter' && attrs.product_type !== 'adapter') return false;
        if (attrs.filter_diameter === selectedDiameter) return true;
        return product.name.toLowerCase().includes(diamToken);
      })
      .sort((a, b) => Number(b.product.inStock) - Number(a.product.inStock))
      .map((item) => item.product);
  }, [enrichedProducts, selectedDiameter]);

  const displayedProducts = mode === 'camera' ? compatibleCameraProducts : compatibleFilterProducts;

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    setSearchParams({ mode: 'camera', system: id }, { replace: true });
  };

  const faqSchema = {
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
          text: 'Repérez le symbole ⌀ gravé à l’avant de votre objectif ou à l’intérieur du bouchon (ex: ⌀67mm, ⌀77mm, ⌀82mm). Vous pouvez aussi prendre un filtre 82mm avec une bague Step-Up.',
        },
      },
    ],
  };

  return (
    <section className="bg-gray-50 min-h-screen py-8 sm:py-12">
      <Helmet>
        <title>Compatibilité Objectifs &amp; Filtres Maroc | GearShop</title>
        <meta
          name="description"
          content="Trouvez en 1 clic les objectifs, cages SmallRig et filtres K&F Concept compatibles avec votre caméra Sony, Nikon Z, Canon RF ou Lumix au Maroc."
        />
        <link rel="canonical" href="https://www.gearshop.ma/compatibilite" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <div className="container mx-auto px-4 max-w-7xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-gray-500 mb-5 flex items-center gap-2">
          <Link to="/" className="hover:text-red-600 transition">Accueil</Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold">Assistant Compatibilité</span>
        </nav>

        {/* Header */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 mb-8 shadow-xl border border-slate-800">
          <span className="inline-block bg-red-600 text-white text-[11px] font-black px-3 py-1 rounded uppercase tracking-wider mb-3">
            Outil Exclusif GearShop Maroc
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mb-2 leading-tight">
            Assistant Compatibilité Caméra, Objectifs &amp; Filtres
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl mb-6">
            Sélectionnez votre système caméra ou le diamètre ⌀ de votre objectif pour filtrer instantanément le matériel 100% compatible disponible au Maroc.
          </p>

          {/* Mode Switcher */}
          <div className="inline-flex rounded-xl bg-white/10 p-1 gap-1">
            <button
              type="button"
              onClick={() => setMode('camera')}
              className={`px-4 py-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                mode === 'camera' ? 'bg-white text-slate-900 shadow' : 'text-gray-200 hover:text-white'
              }`}
            >
              1. Par Boîtier / Monture Caméra
            </button>
            <button
              type="button"
              onClick={() => setMode('filters')}
              className={`px-4 py-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                mode === 'filters' ? 'bg-white text-slate-900 shadow' : 'text-gray-200 hover:text-white'
              }`}
            >
              2. Par Diamètre de Filtre (⌀ mm)
            </button>
          </div>
        </div>

        {mode === 'camera' ? (
          <>
            {/* Camera System Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-6">
              {CAMERA_PRESETS.map((preset) => {
                const active = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                      active
                        ? 'bg-white border-red-600 ring-2 ring-red-600/20 shadow-md'
                        : 'bg-white border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`${preset.badgeColor} text-white text-[10px] font-black px-2 py-0.5 rounded uppercase`}>
                        Monture {preset.mount}
                      </span>
                      {active && <span className="text-xs font-black text-red-600">✓ Sélectionné</span>}
                    </div>
                    <div className="text-sm font-black text-gray-900">{preset.brand}</div>
                    <div className="text-[11px] text-gray-500 mt-1 line-clamp-1">{preset.models}</div>
                  </button>
                );
              })}
            </div>

            {/* Technical Advice Banner */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-black text-gray-900 uppercase tracking-wide">
                  Note Technique — {activePreset.brand} ({activePreset.mount})
                </div>
                <p className="text-xs text-gray-600">{activePreset.sensorNote}</p>
                <p className="text-xs text-gray-500 font-medium">{activePreset.recommendedFilterNote}</p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {onOpenQuote && (
                  <button
                    type="button"
                    onClick={onOpenQuote}
                    className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Devis Pack Pro (ICE)
                  </button>
                )}
                <a
                  href={`https://wa.me/212724664656?text=${encodeURIComponent(
                    `Bonjour GearShop, je cherche des objectifs / accessoires compatibles avec mon boîtier (${activePreset.brand} - ${activePreset.mount}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                >
                  Vérifier sur WhatsApp
                </a>
              </div>
            </div>

            {/* Sub-filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {[
                { id: 'all', label: `Tout pour ${activePreset.mount}` },
                { id: 'af', label: 'Objectifs Autofocus' },
                { id: 'cinema', label: 'Lentilles Cinéma T2.0' },
                { id: 'rig', label: 'Boîtiers, Cages & Accessoires' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGearFilter(tab.id as typeof gearFilter)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    gearFilter === tab.id
                      ? 'bg-red-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <span className="ml-auto text-xs font-bold text-gray-500">
                {displayedProducts.length} référence{displayedProducts.length > 1 ? 's' : ''} compatible{displayedProducts.length > 1 ? 's' : ''}
              </span>
            </div>
          </>
        ) : (
          <>
            {/* Filter Diameter Selector */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
              <h2 className="text-sm font-black text-gray-900 mb-1">
                Choisissez le diamètre de filetage (symbole ⌀ sur l&apos;avant de votre objectif)
              </h2>
              <p className="text-xs text-gray-500 mb-4">
                Astuce : si vous avez plusieurs objectifs, prenez un filtre ND Variable ou Black Mist en <strong>82mm</strong> avec des bagues d&apos;adaptation Step-Up.
              </p>
              <div className="flex flex-wrap gap-2">
                {FILTER_DIAMETERS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDiameter(d)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-black transition cursor-pointer ${
                      selectedDiameter === d
                        ? 'bg-red-600 text-white shadow'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    ⌀ {d}mm
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Compatible Products Grid */}
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayedProducts.slice(0, 24).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onProductClick={onProductClick}
                siteConfig={siteConfig}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
            <p className="text-sm font-bold text-gray-800 mb-2">
              Aucune référence exacte affichée pour ce sous-filtre.
            </p>
            <p className="text-xs text-gray-500 mb-4">
              Contactez notre équipe basée à Casablanca sur WhatsApp pour vérifier les arrivages ou commander sur mesure.
            </p>
            <a
              href="https://wa.me/212724664656"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
            >
              Demander la disponibilité sur WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
};

export default CompatibilityFinderPage;
