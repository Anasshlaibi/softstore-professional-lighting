import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../../../App';
import { slugify } from '../../utils/catalogEngine';
import { smartSearch } from '../../search/searchEngine';
import {
  getRecentSearches,
  saveRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
  logZeroResultSearch,
} from '../../search/searchAnalytics';

interface SearchModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (id: number, query?: string) => void;
  siteConfig: { currency: string; phone?: string };
  initialQuery?: string;
  onSearchInCatalog?: (query: string) => void;
}

const POPULAR_TERMS = [
  'Sony A7 IV',
  'Nikon ZR',
  'Osmo Pocket 3',
  '7Artisans 35mm Sony',
  'Instax Mini 12',
  'Filtre ND 82mm',
  'Godox Flash',
  'Trépied Vanguard',
];

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  products,
  onClose,
  onSelectProduct,
  siteConfig,
  initialQuery = '',
  onSearchInCatalog,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => getRecentSearches());
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const whatsappNumber = (siteConfig.phone || '212724664656').replace(/[^0-9]/g, '');

  // 150ms debounce for instant suggestions
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  // Reset active highlight when query changes
  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery]);

  useEffect(() => {
    if (isOpen) {
      setRecentSearches(getRecentSearches());
      if (initialQuery && !query) {
        setQuery(initialQuery);
        setDebouncedQuery(initialQuery);
      }
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, initialQuery]);

  // Run smart search once user has typed at least 2 characters
  const isSearchActive = debouncedQuery.trim().length >= 2;
  const searchResponse = useMemo(() => {
    if (!isSearchActive) return null;
    return smartSearch(products, debouncedQuery);
  }, [products, debouncedQuery, isSearchActive]);

  // Up to 6 instant product suggestions
  const topSuggestions = useMemo(() => {
    if (!searchResponse) return [];
    return searchResponse.results.slice(0, 6);
  }, [searchResponse]);

  // Log zero-result searches (query + date only, no personal data)
  useEffect(() => {
    if (isSearchActive && searchResponse && searchResponse.totalCount === 0) {
      logZeroResultSearch(debouncedQuery.trim());
    }
  }, [isSearchActive, searchResponse, debouncedQuery]);

  const openFullResults = (q?: string, extraParams?: Record<string, string>) => {
    const targetQuery = (q ?? query).trim();
    if (!targetQuery && !extraParams) {
      onClose();
      return;
    }
    if (targetQuery.length >= 2) {
      setRecentSearches(saveRecentSearch(targetQuery));
    }
    const params = new URLSearchParams();
    if (targetQuery) params.set('q', targetQuery);
    if (extraParams) {
      Object.entries(extraParams).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
    }
    onClose();
    if (onSearchInCatalog && !extraParams && false) {
      onSearchInCatalog(targetQuery);
      return;
    }
    navigate(`/recherche?${params.toString()}`);
  };

  // Global keyboard handler for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const itemCount = topSuggestions.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (itemCount > 0) {
        setActiveIndex((prev) => (prev + 1) % itemCount);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (itemCount > 0) {
        setActiveIndex((prev) => (prev <= 0 ? itemCount - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < itemCount) {
        const chosen = topSuggestions[activeIndex].product;
        if (query.trim().length >= 2) {
          setRecentSearches(saveRecentSearch(query.trim()));
        }
        onSelectProduct(chosen.id, query.trim());
        onClose();
      } else if (query.trim()) {
        openFullResults(query.trim());
      }
    }
  };

  const handleCopyLink = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const productSlug = slugify(product.name);
    const url = `${window.location.origin}/product/${product.id}-${productSlug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(product.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleProductClick = (product: Product) => {
    if (query.trim().length >= 2) {
      setRecentSearches(saveRecentSearch(query.trim()));
    }
    onSelectProduct(product.id, query.trim());
    onClose();
  };

  const buildWhatsAppRequestUrl = (q: string) => {
    const msg = `Bonjour GearShop Maroc,\nJe recherche ce produit : "${q}".\nEst-il disponible ou pouvez-vous me proposer une alternative ?`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center p-3 sm:p-6 lg:p-16 overflow-y-auto animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Recherche intelligente GearShop"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 z-[100] mt-4 sm:mt-10 md:mt-14">
        {/* Search Header Bar */}
        <div className="p-3.5 sm:p-5 border-b border-gray-100 flex items-center gap-2.5 sm:gap-3 bg-gray-50/80">
          <i className="fa-solid fa-magnifying-glass text-gray-400 text-base sm:text-lg shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={isSearchActive}
            aria-autocomplete="list"
            placeholder="Rechercher : Sony A7 IV, Nikon ZR, 35mm, trépied, كاميرا..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            className="w-full bg-transparent text-black placeholder-gray-400 text-sm font-semibold outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDebouncedQuery('');
                inputRef.current?.focus();
              }}
              className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-xs text-gray-600 transition shrink-0"
              title="Effacer la recherche"
              aria-label="Effacer la recherche"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg bg-gray-200/60 text-[11px] font-bold text-gray-600 hover:bg-gray-200 shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Results Container */}
        <div ref={listRef} className="p-3.5 sm:p-4 max-h-[74vh] overflow-y-auto space-y-3">
          {isSearchActive && searchResponse ? (
            <>
              {/* "Did you mean?" banner when a typo was corrected */}
              {searchResponse.didYouMean && (
                <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-xs">
                  <span className="text-amber-900">
                    <i className="fa-solid fa-wand-magic-sparkles text-amber-600 mr-1.5" />
                    Voulez-vous dire :{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(searchResponse.didYouMean!);
                        setDebouncedQuery(searchResponse.didYouMean!);
                      }}
                      className="font-extrabold text-red-600 underline hover:text-red-700 cursor-pointer"
                    >
                      {searchResponse.didYouMean}
                    </button>{' '}
                    ?
                  </span>
                </div>
              )}

              {searchResponse.totalCount > 0 ? (
                <>
                  {/* Matching Brands & Categories Pills */}
                  {(searchResponse.matchingBrands.length > 0 ||
                    searchResponse.matchingCategories.length > 0) && (
                    <div className="flex flex-wrap items-center gap-1.5 px-1">
                      {searchResponse.matchingBrands.map((b) => (
                        <button
                          key={`brand-${b.value}`}
                          type="button"
                          onClick={() => openFullResults(debouncedQuery, { brand: b.value })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 hover:bg-red-600 text-white text-[11px] font-bold transition cursor-pointer"
                        >
                          <i className="fa-solid fa-tag text-[9px] opacity-80" />
                          <span>{b.label}</span>
                          <span className="text-[10px] opacity-75">({b.count})</span>
                        </button>
                      ))}
                      {searchResponse.matchingCategories.map((c) => (
                        <button
                          key={`cat-${c.value}`}
                          type="button"
                          onClick={() => openFullResults(debouncedQuery, { category: c.value })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 hover:bg-black hover:text-white text-gray-700 text-[11px] font-bold transition cursor-pointer"
                        >
                          <i className="fa-solid fa-layer-group text-[9px] text-red-500" />
                          <span>{c.label}</span>
                          <span className="text-[10px] opacity-70">({c.count})</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Open Full Results Page CTA */}
                  <button
                    type="button"
                    onClick={() => openFullResults(debouncedQuery)}
                    className="w-full py-2.5 sm:py-3 px-4 bg-zinc-900 hover:bg-black active:scale-[0.99] text-white text-xs font-bold rounded-2xl flex items-center justify-between transition shadow-md group cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <i className="fa-solid fa-sliders text-red-500 text-sm" />
                      <span>
                        Voir tous les {searchResponse.totalCount} résultats avec filtres (Marque, Monture, Prix)
                      </span>
                    </span>
                    <span className="hidden sm:flex text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono group-hover:bg-white/30 items-center gap-1 shrink-0">
                      Entrée <i className="fa-solid fa-arrow-turn-down text-[9px] -rotate-90" />
                    </span>
                  </button>

                  <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-1 flex justify-between">
                    <span>
                      Top {topSuggestions.length} sur {searchResponse.totalCount} produit(s)
                    </span>
                    <span className="text-red-600">↑ ↓ Naviguer • Entrée</span>
                  </div>

                  {/* Up to 6 instant product suggestions */}
                  <div className="space-y-2" role="listbox">
                    {topSuggestions.map((hit, idx) => {
                      const product = hit.product;
                      const productSlug = slugify(product.name);
                      const productUrl = `/product/${product.id}-${productSlug}`;
                      const hasDiscount = product.oldPrice && product.oldPrice > product.price;
                      const discountDh = hasDiscount ? product.oldPrice! - product.price : 0;
                      const isActive = idx === activeIndex;

                      return (
                        <Link
                          key={product.id}
                          to={productUrl}
                          role="option"
                          aria-selected={isActive}
                          state={{ fromSearch: true, searchQuery: query }}
                          onClick={() => handleProductClick(product)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`p-2.5 sm:p-3 rounded-2xl border cursor-pointer transition flex items-center gap-3 sm:gap-4 group relative block ${
                            isActive
                              ? 'bg-red-50/60 border-red-400 shadow-sm'
                              : 'bg-white hover:bg-gray-50 border-gray-100 hover:border-gray-300'
                          }`}
                        >
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-100 p-1 flex items-center justify-center relative">
                            <img
                              src={product.image || '/images/placeholder-unavailable.svg'}
                              alt={product.name}
                              loading="lazy"
                              className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
                              onError={(e) => {
                                const img = e.target as HTMLImageElement;
                                img.onerror = null;
                                img.src = '/images/placeholder-unavailable.svg';
                              }}
                            />
                            {hasDiscount && (
                              <span className="absolute top-0.5 left-0.5 bg-red-600 text-white text-[8px] font-black px-1 rounded-sm shadow-xs">
                                -{discountDh} DH
                              </span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 uppercase tracking-wider">
                                {product.category}
                              </span>
                              {hit.mount && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                                  {hit.mount}
                                </span>
                              )}
                              {product.isPreorder ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 ml-auto">
                                  Précommande
                                </span>
                              ) : product.inStock ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700 ml-auto">
                                  En Stock
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 ml-auto">
                                  Sur Commande
                                </span>
                              )}
                            </div>

                            <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate group-hover:text-red-600 transition">
                              {product.name}
                            </h4>

                            <div className="hidden sm:flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-gray-400 font-mono truncate max-w-[240px] flex items-center gap-1">
                                <i className="fa-solid fa-link text-[9px] text-gray-300" />
                                {productUrl}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleCopyLink(e, product)}
                                className="text-[10px] font-bold text-gray-500 hover:text-red-600 px-1.5 py-0.5 rounded bg-gray-100 hover:bg-red-50 flex items-center gap-1 transition shrink-0"
                                title="Copier le lien direct du produit"
                              >
                                {copiedId === product.id ? (
                                  <>
                                    <i className="fa-solid fa-check text-green-600 text-[9px]" />
                                    <span className="text-green-600 font-bold">Copié</span>
                                  </>
                                ) : (
                                  <>
                                    <i className="fa-regular fa-copy text-[9px]" />
                                    <span>Copier</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            {hasDiscount && (
                              <span className="text-[10px] text-gray-400 line-through block">
                                {product.oldPrice!.toLocaleString('fr-MA')} {siteConfig.currency}
                              </span>
                            )}
                            <span className="text-xs sm:text-sm font-black text-black block">
                              {product.price > 0
                                ? `${product.price.toLocaleString('fr-MA')} ${siteConfig.currency}`
                                : 'Sur demande'}
                            </span>
                            <span className="text-[10px] font-bold text-red-600 flex items-center justify-end gap-1 group-hover:translate-x-1 transition">
                              Voir <i className="fa-solid fa-arrow-right" />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {/* When top matched product is out of stock, proactively suggest similar IN-STOCK alternatives */}
                  {searchResponse.similarInStockProducts.length > 0 && (
                    <div className="mt-3 rounded-2xl bg-amber-50/70 border border-amber-200 p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 px-1">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <i className="fa-solid fa-sparkles text-amber-600" />
                          <span>Alternatives similaires disponibles en stock</span>
                        </p>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          En stock
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResponse.similarInStockProducts.slice(0, 4).map((alt) => (
                          <Link
                            key={alt.id}
                            to={`/product/${alt.id}-${slugify(alt.name)}`}
                            onClick={() => handleProductClick(alt)}
                            className="p-2 rounded-xl bg-white hover:bg-gray-50 border border-amber-100 hover:border-amber-300 flex items-center gap-2.5 transition"
                          >
                            <div className="w-11 h-11 rounded-lg bg-gray-100 p-1 flex items-center justify-center shrink-0">
                              <img
                                src={alt.image || '/images/placeholder-unavailable.svg'}
                                alt={alt.name}
                                className="w-full h-full object-contain mix-blend-multiply"
                                onError={(e) => {
                                  const img = e.target as HTMLImageElement;
                                  img.onerror = null;
                                  img.src = '/images/placeholder-unavailable.svg';
                                }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-gray-900 truncate">{alt.name}</p>
                              <p className="text-xs font-black text-red-600 mt-0.5">
                                {alt.price > 0
                                  ? `${alt.price.toLocaleString('fr-MA')} ${siteConfig.currency}`
                                  : 'Sur demande'}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* NEVER EMPTY: Closest products + Popular Categories + WhatsApp CTA */
                <div className="space-y-4 py-2">
                  <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4 text-center space-y-3">
                    <p className="text-sm font-bold text-gray-800">
                      Aucun résultat exact pour « <span className="text-red-600">{debouncedQuery}</span> »
                    </p>
                    <p className="text-xs text-gray-500">
                      Notre équipe Casablanca peut sourcer ou vous conseiller une alternative en stock immédiatement.
                    </p>
                    <a
                      href={buildWhatsAppRequestUrl(debouncedQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold shadow-sm transition"
                    >
                      <i className="fa-brands fa-whatsapp text-sm" />
                      <span>Demander ce produit sur WhatsApp</span>
                    </a>
                  </div>

                  {/* Popular Categories */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 px-1">
                      Catégories populaires
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {searchResponse.popularCategories.map((cat) => (
                        <button
                          key={cat.category}
                          type="button"
                          onClick={() => openFullResults('', { category: cat.category })}
                          className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-black hover:text-white text-xs font-bold text-gray-700 transition cursor-pointer"
                        >
                          {cat.label} ({cat.count})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Closest / Similar In-Stock Products */}
                  {searchResponse.fallbackProducts.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2 px-1 flex items-center gap-1.5">
                        <i className="fa-solid fa-circle-check text-emerald-600" />
                        <span>Produits similaires disponibles en stock</span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResponse.fallbackProducts.slice(0, 4).map((product) => (
                          <Link
                            key={product.id}
                            to={`/product/${product.id}-${slugify(product.name)}`}
                            onClick={() => handleProductClick(product)}
                            className="p-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-100 hover:border-gray-300 flex items-center gap-3 transition"
                          >
                            <div className="w-12 h-12 rounded-lg bg-gray-100 p-1 flex items-center justify-center shrink-0">
                              <img
                                src={product.image || '/images/placeholder-unavailable.svg'}
                                alt={product.name}
                                className="w-full h-full object-contain mix-blend-multiply"
                                onError={(e) => {
                                  const img = e.target as HTMLImageElement;
                                  img.onerror = null;
                                  img.src = '/images/placeholder-unavailable.svg';
                                }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-gray-900 truncate">{product.name}</p>
                              <p className="text-xs font-black text-red-600 mt-0.5">
                                {product.price > 0
                                  ? `${product.price.toLocaleString('fr-MA')} ${siteConfig.currency}`
                                  : 'Sur demande'}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            /* Empty / < 2 chars state: Recent Searches + Popular Searches */
            <div className="py-4 px-2 space-y-5">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <i className="fa-solid fa-clock-rotate-left text-gray-400" />
                      Recherches récentes
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentSearches();
                        setRecentSearches([]);
                      }}
                      className="text-[11px] font-semibold text-gray-400 hover:text-red-600 transition cursor-pointer"
                    >
                      Tout effacer
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        className="inline-flex items-center rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            setDebouncedQuery(term);
                          }}
                          className="pl-3 pr-1.5 py-1.5 cursor-pointer"
                        >
                          {term}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecentSearches(removeRecentSearch(term))}
                          className="pr-2.5 pl-1 py-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                          aria-label={`Supprimer ${term}`}
                        >
                          <i className="fa-solid fa-xmark text-[10px]" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Recherches fréquentes
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setDebouncedQuery(term);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-black hover:text-white text-xs font-bold text-gray-700 transition cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
