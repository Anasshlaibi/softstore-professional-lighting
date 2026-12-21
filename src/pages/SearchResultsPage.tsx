import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Product } from '../../App';
import ProductCard from '../../components/ProductCard';
import { deduplicateProductsByFamily } from '../utils/productVariants';
import { useCart } from '../context/CartContext';
import { smartSearch, SearchHit } from '../search/searchEngine';
import { logZeroResultSearch, saveRecentSearch } from '../search/searchAnalytics';

interface SearchResultsPageProps {
  products: Product[];
  onProductClick: (id: number, query?: string) => void;
  siteConfig: { currency: string; phone?: string };
}

const ROLE_TO_UI_CATEGORY: Record<string, string> = {
  camera: 'Appareils Photo',
  lens: 'Objectifs',
  light: 'Éclairage & Flash',
  filter: 'Filtres',
  tripod: 'Stabilisateurs & Trépieds',
  gimbal: 'Stabilisateurs & Trépieds',
  audio: 'Audio & Micros',
  bag: 'Sacs & Accessoires',
  accessory: 'Sacs & Accessoires',
};

const SearchResultsPage: React.FC<SearchResultsPageProps> = ({
  products,
  onProductClick,
  siteConfig,
}) => {
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(urlQuery);

  const selectedBrand = searchParams.get('brand') || 'all';
  const selectedMount = searchParams.get('mount') || 'all';
  const selectedCategory = searchParams.get('category') || 'all';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const inStockOnly = searchParams.get('stock') === 'true';
  const sortBy = searchParams.get('sort') || 'relevance';

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  // Run smart search across full catalog
  const searchResponse = useMemo(() => {
    if (!urlQuery.trim()) {
      return smartSearch(products, '');
    }
    return smartSearch(products, urlQuery);
  }, [products, urlQuery]);

  // Log zero-result searches (query + date only)
  useEffect(() => {
    if (urlQuery.trim().length >= 2 && searchResponse.totalCount === 0) {
      logZeroResultSearch(urlQuery.trim());
    }
  }, [urlQuery, searchResponse.totalCount]);

  // Base hit list: if query exists use ranked hits, otherwise show all products as hits
  const baseHits: SearchHit[] = useMemo(() => {
    if (urlQuery.trim()) {
      return searchResponse.results;
    }
    return products.map((p) => ({
      product: p,
      score: p.inStock ? 20 : 10,
      matchTier: 'exact_model' as const,
      brand: p.brand || 'GearShop',
      mount: p.mount || null,
      role: 'accessory' as const,
    }));
  }, [urlQuery, searchResponse.results, products]);

  // Extract dynamic filter facets from baseHits
  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const h of baseHits) {
      const b = h.brand && h.brand !== 'GearShop' ? h.brand : null;
      if (b) counts.set(b, (counts.get(b) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [baseHits]);

  const availableMounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const h of baseHits) {
      if (h.mount) counts.set(h.mount, (counts.get(h.mount) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [baseHits]);

  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const h of baseHits) {
      const cat = h.product.category || 'Accessoires';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [baseHits]);

  // Apply facet filters
  const filteredHits = useMemo(() => {
    const minP = minPriceParam ? Number(minPriceParam) : null;
    const maxP = maxPriceParam ? Number(maxPriceParam) : null;

    let list = baseHits.filter((h) => {
      if (selectedBrand !== 'all' && h.brand.toLowerCase() !== selectedBrand.toLowerCase()) {
        return false;
      }
      if (selectedMount !== 'all' && (h.mount || '').toLowerCase() !== selectedMount.toLowerCase()) {
        return false;
      }
      if (selectedCategory !== 'all') {
        const uiCat = ROLE_TO_UI_CATEGORY[h.role] || '';
        const rawCat = h.product.category || '';
        if (
          rawCat.toLowerCase() !== selectedCategory.toLowerCase() &&
          uiCat.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
      }
      if (inStockOnly && !h.product.inStock) {
        return false;
      }
      if (minP !== null && !Number.isNaN(minP) && h.product.price < minP) {
        return false;
      }
      if (maxP !== null && !Number.isNaN(maxP) && h.product.price > maxP) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.product.price || 0) - (b.product.price || 0));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => (b.product.price || 0) - (a.product.price || 0));
    }
    return list;
  }, [baseHits, selectedBrand, selectedMount, selectedCategory, minPriceParam, maxPriceParam, inStockOnly, sortBy]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    const next = new URLSearchParams();
    if (urlQuery) next.set('q', urlQuery);
    setSearchParams(next, { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (cleaned.length >= 2) saveRecentSearch(cleaned);
    const next = new URLSearchParams();
    if (cleaned) next.set('q', cleaned);
    setSearchParams(next);
  };

  const whatsappNumber = (siteConfig.phone || '212724664656').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Bonjour GearShop Maroc,\nJe recherche ce produit : "${urlQuery || 'Matériel photo/vidéo'}".\nPouvez-vous m'aider ?`
  )}`;

  const hasActiveFilters =
    selectedBrand !== 'all' ||
    selectedMount !== 'all' ||
    selectedCategory !== 'all' ||
    Boolean(minPriceParam) ||
    Boolean(maxPriceParam) ||
    inStockOnly;

  return (
    <section className="bg-gray-50 min-h-[75vh] py-6 sm:py-10">
      <Helmet>
        <title>{urlQuery ? `Recherche : ${urlQuery} | GearShop Maroc` : 'Recherche | GearShop Maroc'}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="container mx-auto px-4 md:px-6">
        {/* Top Search Bar + Breadcrumb */}
        <div className="mb-6 space-y-4">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Link to="/" className="hover:text-red-600 transition">Accueil</Link>
            <span>/</span>
            <span className="font-bold text-gray-800">Recherche</span>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 max-w-2xl">
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Rechercher caméra, objectif, filtre ND, trépied, flash..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 text-sm font-semibold text-gray-900 outline-none shadow-xs"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-red-600 text-white text-xs sm:text-sm font-extrabold transition shadow-sm cursor-pointer shrink-0"
            >
              Rechercher
            </button>
          </form>

          {/* Did you mean banner */}
          {searchResponse.didYouMean && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <i className="fa-solid fa-wand-magic-sparkles text-amber-600" />
              <span>
                Voulez-vous dire :{' '}
                <button
                  type="button"
                  onClick={() => updateParam('q', searchResponse.didYouMean!)}
                  className="font-extrabold text-red-600 underline hover:text-red-700 cursor-pointer"
                >
                  {searchResponse.didYouMean}
                </button>{' '}
                ?
              </span>
            </div>
          )}

          {/* Heading & Sort Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900">
                {urlQuery ? `Résultats pour « ${urlQuery} »` : 'Catalogue complet'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                {(() => {
                  const uniqueCount = deduplicateProductsByFamily(filteredHits.map((h) => h.product), products).length;
                  return `${uniqueCount} produit${uniqueCount > 1 ? 's' : ''} trouvé${uniqueCount > 1 ? 's' : ''}`;
                })()}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded-xl px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => updateParam('stock', e.target.checked ? 'true' : null)}
                  className="accent-red-600"
                />
                En stock uniquement
              </label>

              <select
                value={sortBy}
                onChange={(e) => updateParam('sort', e.target.value === 'relevance' ? null : e.target.value)}
                aria-label="Trier les résultats"
                className="text-xs font-bold text-gray-800 bg-white border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-red-500"
              >
                <option value="relevance">Trier : Pertinence</option>
                <option value="price-asc">Prix : Croissant</option>
                <option value="price-desc">Prix : Décroissant</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Bar: Brand, Mount, Category, Price */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-6 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            {/* Brand filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Marque
              </label>
              <select
                value={selectedBrand}
                onChange={(e) => updateParam('brand', e.target.value)}
                className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-red-500"
              >
                <option value="all">Toutes les marques</option>
                {availableBrands.map(([brand, count]) => (
                  <option key={brand} value={brand}>
                    {brand} ({count})
                  </option>
                ))}
              </select>
            </div>

            {/* Mount filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Monture
              </label>
              <select
                value={selectedMount}
                onChange={(e) => updateParam('mount', e.target.value)}
                className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-red-500"
              >
                <option value="all">Toutes les montures</option>
                {availableMounts.map(([mount, count]) => (
                  <option key={mount} value={mount}>
                    {mount} ({count})
                  </option>
                ))}
              </select>
            </div>

            {/* Category filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Catégorie
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => updateParam('category', e.target.value)}
                className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-red-500"
              >
                <option value="all">Toutes les catégories</option>
                {availableCategories.map(([cat, count]) => (
                  <option key={cat} value={cat}>
                    {cat} ({count})
                  </option>
                ))}
              </select>
            </div>

            {/* Price range (Min / Max DH) */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Prix min (DH)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={minPriceParam}
                  onChange={(e) => updateParam('minPrice', e.target.value || null)}
                  className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Prix max (DH)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="Max"
                  value={maxPriceParam}
                  onChange={(e) => updateParam('maxPrice', e.target.value || null)}
                  className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* Reset button */}
            <div className="flex items-center">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="w-full py-2.5 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition cursor-pointer"
                >
                  <i className="fa-solid fa-rotate-left mr-1.5" />
                  Réinitialiser filtres
                </button>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366] text-[#15803d] hover:text-white text-xs font-bold text-center transition"
                >
                  <i className="fa-brands fa-whatsapp mr-1.5" />
                  Besoin d&apos;aide ?
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Results Grid OR Never-Empty Fallback */}
        {filteredHits.length > 0 ? (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {deduplicateProductsByFamily(filteredHits.map((h) => h.product), products).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onProductClick={(id) => onProductClick(id, urlQuery)}
                  siteConfig={siteConfig}
                  addToCart={addToCart}
                />
              ))}
            </div>

            {searchResponse.similarInStockProducts.length > 0 && (
              <div className="rounded-3xl bg-amber-50/70 border border-amber-200 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-amber-950 flex items-center gap-2">
                      <i className="fa-solid fa-sparkles text-amber-600" />
                      <span>Produit sur commande ? Voici des alternatives similaires en stock</span>
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5">
                      Disponibles immédiatement à Casablanca — livraison 24h-48h partout au Maroc.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    En stock
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {searchResponse.similarInStockProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onProductClick={(id) => onProductClick(id, urlQuery)}
                      siteConfig={siteConfig}
                      addToCart={addToCart}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* WhatsApp Ask-Us Card */}
            <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 text-center max-w-2xl mx-auto shadow-xs space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-xl">
                <i className="fa-solid fa-magnifying-glass" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-gray-900">
                Aucun produit exact trouvé{urlQuery ? ` pour « ${urlQuery} »` : ''}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                {hasActiveFilters
                  ? 'Essayez d’élargir vos filtres (marque, monture ou prix) ou demandez-nous directement sur WhatsApp.'
                  : 'Nous pouvons commander ce matériel ou vous proposer la meilleure alternative disponible au Maroc.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-extrabold transition cursor-pointer"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold shadow-sm transition"
                >
                  <i className="fa-brands fa-whatsapp text-base" />
                  <span>Demander ce produit sur WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Popular Categories */}
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-gray-500 mb-3">
                Catégories populaires
              </h3>
              <div className="flex flex-wrap gap-2">
                {searchResponse.popularCategories.map((cat) => (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => {
                      const next = new URLSearchParams();
                      next.set('category', cat.category);
                      setSearchParams(next);
                    }}
                    className="px-4 py-2 rounded-full bg-white hover:bg-slate-900 hover:text-white border border-gray-200 text-xs font-bold text-gray-700 transition cursor-pointer shadow-2xs"
                  >
                    {cat.label} ({cat.count})
                  </button>
                ))}
              </div>
            </div>

            {/* Closest / Similar In-Stock Products */}
            {searchResponse.fallbackProducts.length > 0 && (
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-gray-600 mb-3 flex items-center gap-2">
                  <i className="fa-solid fa-circle-check text-emerald-600" />
                  <span>Produits similaires disponibles en stock</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {searchResponse.fallbackProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onProductClick={(id) => onProductClick(id, urlQuery)}
                      siteConfig={siteConfig}
                      addToCart={addToCart}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default SearchResultsPage;
