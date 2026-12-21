import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';

import Hero from './components/Hero';
import StructuredData from './components/StructuredData';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy loaded components for better FCP & TBT
const Cart = React.lazy(() => import('./components/Cart'));
const CheckoutModal = React.lazy(() => import('./components/CheckoutModal'));
const PromoOverlay = React.lazy(() => import('./components/PromoOverlay'));
const NewArrivals = React.lazy(() => import('./components/NewArrivals'));
const Products = React.lazy(() => import('./components/Products'));
const SEOContentSection = React.lazy(() => import('./components/SEOContentSection'));
const WhyUs = React.lazy(() => import('./components/WhyUs'));
const VideoShowcase = React.lazy(() => import('./components/VideoShowcase'));
const Testimonials = React.lazy(() => import('./components/Testimonials'));
const FAQ = React.lazy(() => import('./components/FAQ'));
const TrustBadges = React.lazy(() => import('./components/TrustBadges'));
const ShopCategories = React.lazy(() => import('./components/ShopCategories'));
const BrandLogos = React.lazy(() => import('./components/BrandLogos'));
const ProductDetailModal = React.lazy(() => import('./components/ProductDetailModal'));

import { defaultProducts } from './data/products';
import { defaultSiteConfig } from './data/config';
import { CartProvider, useCart } from './src/context/CartContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { fetchSupabaseProducts } from './src/utils/fetchSupabaseProducts';
import { generateProductSEOPackage } from './src/utils/seoGenerator';
import { useNavigate, useLocation, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const CinemaLensesMaroc = React.lazy(() => import('./src/pages/CinemaLensesMaroc'));
const LocalStoreCasablanca = React.lazy(() => import('./src/pages/LocalStoreCasablanca'));
const BrandCluster = React.lazy(() => import('./src/pages/BrandCluster'));
const CategoryPage = React.lazy(() => import('./src/pages/CategoryPage'));
const UseCaseGuide = React.lazy(() => import('./src/pages/UseCaseGuide'));
const AdminDashboard = React.lazy(() => import('./src/pages/AdminDashboard'));
const AboutAndPartners = React.lazy(() => import('./src/pages/AboutAndPartners'));
const OsmoPocket4Page = React.lazy(() => import('./src/pages/OsmoPocket4Page'));
const CameraMarocPage = React.lazy(() => import('./src/pages/CameraMarocPage'));
const CityHubMaroc = React.lazy(() => import('./src/pages/CityHubMaroc'));
const ProductDetailPage = React.lazy(() => import('./src/pages/ProductDetailPage'));
const ClientOrderTrackingPage = React.lazy(() => import('./src/pages/ClientOrderTrackingPage'));
const BlogPage = React.lazy(() => import('./src/pages/BlogPage'));
const CompatibilityFinderPage = React.lazy(() => import('./src/pages/CompatibilityFinderPage'));
const CompetitorComparisonPage = React.lazy(() => import('./src/pages/CompetitorComparisonPage'));
const SupportPage = React.lazy(() => import('./src/pages/SupportPage'));
const SearchResultsPage = React.lazy(() => import('./src/pages/SearchResultsPage'));

const Newsletter = React.lazy(() => import('./src/components/Newsletter'));
const GearShopPacks = React.lazy(() => import('./components/GearShopPacks'));
const CookieConsentBanner = React.lazy(() => import('./src/components/CookieConsentBanner'));
const LeadPopup = React.lazy(() => import('./src/components/LeadPopup'));
const ProductRequestModal = React.lazy(() => import('./src/components/ProductRequestModal'));
const QuoteRequestModal = React.lazy(() => import('./src/components/QuoteRequestModal'));
const ProductAlertModal = React.lazy(() => import('./src/components/ProductAlertModal'));
const SearchModal = React.lazy(() =>
  import('./src/components/Search/SearchModal').then((m) => ({ default: m.SearchModal }))
);

import { initAttributionTracker } from './src/services/attributionTracker';
import { trackSearch } from './src/services/metaCapiService';
import { initWhatsAppLeadTracking, trackPageView } from './src/services/googleAnalytics';

const NotFoundView: React.FC<{ onGoHome: () => void; onGoSupport: () => void }> = ({ onGoHome, onGoSupport }) => {
  React.useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Page introuvable (404) | GearShop Maroc';
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const prevRobots = robotsMeta?.getAttribute('content') || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, follow');
    return () => {
      document.title = prevTitle;
      if (robotsMeta) robotsMeta.setAttribute('content', prevRobots);
    };
  }, []);

  return (
    <section className="max-w-2xl mx-auto px-4 py-20 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-rose-600 mb-3">Erreur 404</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">Page introuvable</h1>
      <p className="text-slate-600 mb-8">
        Cette page n’existe plus ou l’adresse est incorrecte. Retournez au catalogue GearShop Maroc ou contactez notre support.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
        >
          Retour au catalogue
        </button>
        <button
          type="button"
          onClick={onGoSupport}
          className="px-6 py-3 rounded-xl border border-slate-300 text-slate-800 font-semibold hover:bg-slate-50 transition"
        >
          Contacter le support
        </button>
      </div>
    </section>
  );
};

/** Defers below-the-fold chunk fetching and hydration until near viewport to reduce initial TBT. */
const DeferredSection: React.FC<{ children: React.ReactNode; minHeight?: string }> = ({
  children,
  minHeight = '120px',
}) => {
  const [visible, setVisible] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} style={visible ? undefined : { minHeight }}>
      {visible ? <React.Suspense fallback={<div style={{ minHeight }} />}>{children}</React.Suspense> : null}
    </div>
  );
};

const FALLBACK_IMAGE_URL = '/images/placeholder-unavailable.svg';

/** Upgrades insecure http:// image URLs and replaces known dead/403 CDN URLs to prevent mixed-content & console errors. */
function sanitizeImageUrl(url?: string): string {
  if (!url || typeof url !== 'string') return FALLBACK_IMAGE_URL;
  const trimmed = url.trim();
  if (!trimmed) return FALLBACK_IMAGE_URL;
  if (
    trimmed.includes('cdn-for-hk.img-sys.com') ||
    trimmed.includes('1_d2830f36-9b65-4f36-96b4-245389656846.png')
  ) {
    return FALLBACK_IMAGE_URL;
  }
  if (trimmed.startsWith('http://')) {
    return trimmed.replace(/^http:\/\//i, 'https://');
  }
  return trimmed;
}

function sanitizeProductImages(items: Product[]): Product[] {
  return items.map((p) => ({
    ...p,
    image: sanitizeImageUrl(p.image),
    gallery: Array.isArray(p.gallery)
      ? p.gallery.map(sanitizeImageUrl).filter((u, i, arr) => arr.indexOf(u) === i)
      : [],
  }));
}

export interface Product {
  id: number;
  name: string;
  price: number;
  oldPrice?: number;
  rentPrice?: number;
  category: string;
  image: string;
  gallery: string[];
  video?: string;
  desc: string;
  stars: number;
  specs: string[];
  inStock: boolean;
  isPreorder?: boolean;
  promoEligible?: boolean;
  // Enriched fields from Supabase DB (populated from DB columns, not text-sniffing)
  brand?: string;
  mount?: string;
  product_group?: string; // 'new' | 'used' | 'rental'
  product_type?: string;
  // Admin SEO Overrides & Aliases
  seo_title?: string;
  meta_description?: string;
  seo_intro?: string;
  seo_description?: string;
  custom_faq?: Array<{ question: string; answer: string }>;
  search_aliases?: string[];
  // Unified multi-mount / multi-color variant display metadata
  variantCount?: number;
  availableMounts?: string[];
}

export interface CartItem extends Product {
  qty: number;
}

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => sanitizeProductImages(defaultProducts));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [siteConfig] = useState(defaultSiteConfig);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<number | null>(null);
  const [isPromoOverlayOpen, setIsPromoOverlayOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [isNewArrivalsOpen, setIsNewArrivalsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        console.log('Fetching products from Supabase...');
        const fetchedProducts = await fetchSupabaseProducts();
        if (fetchedProducts && fetchedProducts.length > 0) {
          setProducts(sanitizeProductImages(fetchedProducts));
        } else {
          console.log('No products found in Supabase (or missing credentials). Using hardcoded products.');
          setProducts(sanitizeProductImages(defaultProducts));
        }
      } catch (err) {
        console.error('Failed to load products from Supabase:', err);
        setError('Impossible de charger les produits depuis la base de données');
        setProducts(sanitizeProductImages(defaultProducts));
      } finally {
        setLoading(false);
      }
    };

    // Priority-First Loading:
    // If landing directly on a product page (e.g. from Meta/Instagram Ads), let ProductDetailPage
    // load THAT single product + its hero photo first with 100% bandwidth, then hydrate the
    // remaining 370+ products silently in the background.
    const isDirectProductLanding =
      typeof window !== 'undefined' &&
      (window.location.pathname.startsWith('/product/') ||
        window.location.pathname.startsWith('/produit/'));

    let bgTimer: ReturnType<typeof setTimeout> | null = null;
    if (isDirectProductLanding) {
      bgTimer = setTimeout(() => {
        loadProducts();
      }, 900);
    } else {
      loadProducts();
    }

    initAttributionTracker();
    const cleanupWa = initWhatsAppLeadTracking();
    return () => {
      if (bgTimer) clearTimeout(bgTimer);
      cleanupWa?.();
    };
  }, []);

  const slugify = (text: string) => {
    return text?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || '';
  };

  const openProductModal = (productId: number, fromSearchQuery?: string) => {
    if (productId === 3001) {
      navigate('/dji-osmo-pocket-4-pro');
      return;
    }
    const product = products.find((p) => p.id === productId);
    if (product) {
      if (fromSearchQuery !== undefined) {
        setSearchHistoryQuery(fromSearchQuery);
      }
      navigate(`/product/${product.id}-${slugify(product.name)}`, {
        state: { 
          fromSearch: Boolean(fromSearchQuery), 
          searchQuery: fromSearchQuery 
        }
      });
    }
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    const wasFromSearch = location.state?.fromSearch || Boolean(searchHistoryQuery);
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
    if (wasFromSearch) {
      setTimeout(() => {
        setIsSearchModalOpen(true);
      }, 120);
    }
  };

  const buyNow = (productId: number) => {
    closeProductModal();
    setTimeout(() => setIsCheckoutOpen(true), 300);
  };

  const applyPromo = (code: string) => {
    if (
      siteConfig.promo.active &&
      code.toUpperCase() === siteConfig.promo.code.toUpperCase()
    ) {
      setAppliedPromo(siteConfig.promo.discount);
      return true;
    }
    setAppliedPromo(null);
    return false;
  };

  return (
    <CartProvider products={products}>
      <AppContent
        products={products}
        loading={loading}
        error={error}
        siteConfig={siteConfig}
        isCartOpen={isCartOpen}
        setIsCartOpen={setIsCartOpen}
        isCheckoutOpen={isCheckoutOpen}
        setIsCheckoutOpen={setIsCheckoutOpen}
        buyNow={buyNow}
        appliedPromo={appliedPromo}
        applyPromo={applyPromo}
        isPromoOverlayOpen={isPromoOverlayOpen}
        setIsPromoOverlayOpen={setIsPromoOverlayOpen}
        globalSearchQuery={globalSearchQuery}
        setGlobalSearchQuery={setGlobalSearchQuery}
        openProductModal={openProductModal}
        closeProductModal={closeProductModal}
        selectedProduct={selectedProduct}
        isNewArrivalsOpen={isNewArrivalsOpen}
        setIsNewArrivalsOpen={setIsNewArrivalsOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedBrand={selectedBrand}
        setSelectedBrand={setSelectedBrand}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchHistoryQuery={searchHistoryQuery}
      />
    </CartProvider>
  );
};

const AppContent: React.FC<{
  products: Product[];
  loading: boolean;
  error: string | null;
  siteConfig: any;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (isOpen: boolean) => void;
  buyNow: (id: number) => void;
  appliedPromo: number | null;
  applyPromo: (code: string) => boolean;
  isPromoOverlayOpen: boolean;
  setIsPromoOverlayOpen: (isOpen: boolean) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  openProductModal: (id: number) => void;
  closeProductModal: () => void;
  selectedProduct: Product | null;
  isNewArrivalsOpen: boolean;
  setIsNewArrivalsOpen: (isOpen: boolean) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (isOpen: boolean) => void;
  searchHistoryQuery: string;
}> = ({
  products,
  loading,
  error,
  siteConfig,
  isCartOpen,
  setIsCartOpen,
  isCheckoutOpen,
  setIsCheckoutOpen,
  buyNow,
  appliedPromo,
  applyPromo,
  isPromoOverlayOpen,
  setIsPromoOverlayOpen,
  globalSearchQuery,
  setGlobalSearchQuery,
  openProductModal,
  closeProductModal,
  selectedProduct,
  isNewArrivalsOpen,
  setIsNewArrivalsOpen,
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  isSearchModalOpen,
  setIsSearchModalOpen,
  searchHistoryQuery,
}) => {
    const { toastMessage, clearToast } = useCart();
    
    // Marketing Lead & Quote Modals state
    const [isProductRequestOpen, setIsProductRequestOpen] = useState(false);
    const [isQuoteRequestOpen, setIsQuoteRequestOpen] = useState(false);
    const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
    const [isProductAlertOpen, setIsProductAlertOpen] = useState(false);
    const [alertProduct, setAlertProduct] = useState<Product | null>(null);
    
    const location = useLocation();
    const navigate = useNavigate();
    const isAdminRoute = location.pathname === '/admin';
    const isHomeRoute = location.pathname === '/';

    // Track SPA route changes in GA4 and Meta Pixel
    useEffect(() => {
      trackPageView(location.pathname + location.search);
    }, [location.pathname, location.search]);
    
    const selectedSeo = selectedProduct ? generateProductSEOPackage(selectedProduct, products) : null;
    
    return (
      <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 antialiased font-sans transition-colors duration-300">
        {selectedProduct && selectedSeo ? (
          <Helmet>
            <title>{selectedSeo.seoTitle}</title>
            <meta name="description" content={selectedSeo.metaDescription} />
            <link rel="canonical" href={selectedSeo.canonicalUrl} />
            <meta property="og:title" content={selectedSeo.seoTitle} />
            <meta property="og:description" content={selectedSeo.metaDescription} />
            {selectedProduct.image && <meta property="og:image" content={selectedProduct.image} />}
            <meta property="og:url" content={selectedSeo.canonicalUrl} />
            <meta property="og:type" content="product" />
          </Helmet>
        ) : isHomeRoute ? (
          <Helmet>
            <title>GearShop.ma | Matériel Photo, Vidéo, Cinéma &amp; Éclairage Studio au Maroc</title>
            <meta name="description" content="GearShop.ma — Boutique spécialisée en caméras Sony, Nikon Z, Canon EOS, objectifs photo &amp; cinéma 7Artisans, Tamron, stabilisateurs DJI, éclairage studio Godox et accessoires K&amp;F Concept au Maroc. Garantie 1 an &amp; livraison 24h-48h." />
            <link rel="canonical" href="https://www.gearshop.ma/" />
          </Helmet>
        ) : null}

        {!isAdminRoute && (
          <Header
            onCartClick={() => setIsCartOpen(true)}
            siteConfig={siteConfig}
            globalSearchQuery={globalSearchQuery}
            setGlobalSearchQuery={setGlobalSearchQuery}
            onOpenProductRequest={() => setIsProductRequestOpen(true)}
            onOpenSearchModal={() => setIsSearchModalOpen(true)}
            onOpenNewArrivals={() => setIsNewArrivalsOpen(true)}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              const el = document.getElementById('products');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            onSelectBrand={(brand) => {
              setSelectedBrand(brand);
              const el = document.getElementById('products');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}
        
        <main className="pb-20 md:pb-0">
          <StructuredData product={selectedProduct} allProducts={products} />
          <Routes>
            <Route path="/admin" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <AdminDashboard />
              </React.Suspense>
            } />
            <Route path="/suivi-commande" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <ClientOrderTrackingPage products={products} />
              </React.Suspense>
            } />
            <Route path="/mon-compte" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <ClientOrderTrackingPage products={products} />
              </React.Suspense>
            } />
            <Route path="/cinema-lenses-maroc" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CinemaLensesMaroc products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/magasin-casablanca" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <LocalStoreCasablanca />
              </React.Suspense>
            } />
            <Route path="/marque/:brand" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <BrandCluster products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/categorie/:categorySlug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CategoryPage products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/guide/:useCaseSlug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <UseCaseGuide products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/blog" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <BlogPage onOpenQuote={() => setIsQuoteRequestOpen(true)} />
              </React.Suspense>
            } />
            <Route path="/blog/:slug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <BlogPage onOpenQuote={() => setIsQuoteRequestOpen(true)} />
              </React.Suspense>
            } />
            <Route path="/compatibilite" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CompatibilityFinderPage
                  products={products}
                  onProductClick={openProductModal}
                  onOpenQuote={() => setIsQuoteRequestOpen(true)}
                  siteConfig={siteConfig}
                />
              </React.Suspense>
            } />
            <Route path="/comparatif-maroc" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CompetitorComparisonPage
                  products={products}
                  onProductClick={openProductModal}
                  onOpenQuote={() => setIsQuoteRequestOpen(true)}
                  siteConfig={siteConfig}
                />
              </React.Suspense>
            } />
            <Route path="/support" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <SupportPage />
              </React.Suspense>
            } />
            <Route path="/recherche" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <SearchResultsPage products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/a-propos" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <AboutAndPartners />
              </React.Suspense>
            } />
            <Route path="/osmo-pocket-4p" element={<Navigate to="/dji-osmo-pocket-4-pro" replace />} />
            <Route path="/product/3001-dji-osmo-pocket-4-pro" element={<Navigate to="/dji-osmo-pocket-4-pro" replace />} />
            <Route path="/dji-osmo-pocket-4-pro" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <OsmoPocket4Page products={products} />
              </React.Suspense>
            } />
            <Route path="/livraison-maroc/:citySlug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CityHubMaroc products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/livraison-maroc" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CityHubMaroc products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/villes-maroc" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CityHubMaroc products={products} onProductClick={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/camera-maroc" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <CameraMarocPage products={products} openProductModal={openProductModal} siteConfig={siteConfig} />
              </React.Suspense>
            } />
            <Route path="/product/:slug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <ProductDetailPage products={products} siteConfig={siteConfig} onProductClick={openProductModal} isLoadingCatalog={loading} />
              </React.Suspense>
            } />
            <Route path="/product/:slug/:citySlug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <ProductDetailPage products={products} siteConfig={siteConfig} onProductClick={openProductModal} isLoadingCatalog={loading} />
              </React.Suspense>
            } />
            <Route path="/produit/:slug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <ProductDetailPage products={products} siteConfig={siteConfig} onProductClick={openProductModal} isLoadingCatalog={loading} />
              </React.Suspense>
            } />
            <Route path="/produit/:slug/:citySlug" element={
              <React.Suspense fallback={<LoadingSpinner />}>
                <ProductDetailPage products={products} siteConfig={siteConfig} onProductClick={openProductModal} isLoadingCatalog={loading} />
              </React.Suspense>
            } />
            <Route path="/" element={
              <>
                <Hero
                  siteConfig={siteConfig}
                  onSelectCategory={(cat) => {
                    setSelectedCategory(cat);
                    const el = document.getElementById('products');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onSelectBrand={(b) => {
                    setSelectedBrand(b);
                    const el = document.getElementById('products');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
                
                <React.Suspense fallback={<div className="bg-white py-12 min-h-[420px]" />}>
                  <Products
                    products={products}
                    onProductClick={openProductModal}
                    siteConfig={siteConfig}
                    globalSearchQuery={globalSearchQuery}
                    setGlobalSearchQuery={setGlobalSearchQuery}
                    initialCategory={selectedCategory}
                    onCategoryConsumed={() => setSelectedCategory('all')}
                    initialBrand={selectedBrand}
                    onBrandConsumed={() => setSelectedBrand('all')}
                  />
                  <GearShopPacks
                    products={products}
                    onOpenProduct={openProductModal}
                    onOpenQuote={() => setIsQuoteRequestOpen(true)}
                    currency={siteConfig.currency}
                  />
                  <TrustBadges />

                  {/* Exclusive Camera & Filter Compatibility Finder Strip */}
                  <div className="container mx-auto px-4 md:px-6 my-3">
                    <div className="rounded-xl bg-slate-900 text-white px-4 py-3 sm:px-6 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-800 shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase shrink-0">
                          Exclusif
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-gray-100">
                          Quel objectif ou filtre ⌀ va sur votre caméra ? Testez notre{' '}
                          <span className="text-white font-black">Assistant Compatibilité Sony / Nikon Z / Canon RF / Lumix</span>.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to="/compatibilite"
                          className="px-3.5 py-2 rounded-lg bg-white hover:bg-gray-100 text-slate-900 text-xs font-extrabold transition"
                        >
                          Trouver mes optiques →
                        </Link>
                        <Link
                          to="/compatibilite?mode=filtres"
                          className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition hidden md:inline-block"
                        >
                          Filtres ⌀ mm
                        </Link>
                      </div>
                    </div>
                  </div>

                  {error && !loading && (
                    <div className="container mx-auto px-6 py-4">
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
                        <i className="fa-solid fa-exclamation-triangle mr-2"></i>
                        {error}. Affichage des produits par défaut.
                      </div>
                    </div>
                  )}

                  {/* Brand logos strip — deferred until near viewport */}
                  <DeferredSection minHeight="180px">
                    <BrandLogos
                      onBrandSelect={(brand) => {
                        setSelectedBrand(brand);
                        setTimeout(() => {
                          const el = document.getElementById('products');
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 100);
                      }}
                    />
                  </DeferredSection>

                  <DeferredSection minHeight="320px">
                    <VideoShowcase siteConfig={siteConfig} />
                  </DeferredSection>
                  <DeferredSection minHeight="240px">
                    <Testimonials />
                  </DeferredSection>
                  <DeferredSection minHeight="280px">
                    <FAQ />
                  </DeferredSection>
                  <DeferredSection minHeight="240px">
                    <SEOContentSection />
                  </DeferredSection>
                  <DeferredSection minHeight="160px">
                    <Newsletter />
                  </DeferredSection>
                </React.Suspense>
              </>
            } />
            <Route path="*" element={
              <NotFoundView
                onGoHome={() => navigate('/')}
                onGoSupport={() => navigate('/support')}
              />
            } />
          </Routes>
        </main>

        {!isAdminRoute && !location.pathname.startsWith('/product/') && !location.pathname.startsWith('/produit/') && (
          <>
            <Footer siteConfig={siteConfig} />
            <FloatingWhatsApp siteConfig={siteConfig} />
            <BottomNav
              onHomeClick={() => {
                navigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onShopClick={() => {
                const el = document.getElementById('products');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              onCartClick={() => setIsCartOpen(true)}
              onSearchClick={() => setIsSearchModalOpen(true)}
              siteConfig={siteConfig}
            />
          </>
        )}
        {!isAdminRoute && (location.pathname.startsWith('/product/') || location.pathname.startsWith('/produit/')) && (
          <Footer siteConfig={siteConfig} />
        )}

        <React.Suspense fallback={null}>
          {isCartOpen && (
            <Cart
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              siteConfig={siteConfig}
              openCheckout={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              applyPromo={applyPromo}
              appliedPromo={appliedPromo}
            />
          )}

          {isCheckoutOpen && (
            <CheckoutModal
              onClose={() => setIsCheckoutOpen(false)}
              siteConfig={siteConfig}
              appliedPromo={appliedPromo}
              onSuccess={() => {
                setIsCheckoutOpen(false);
              }}
            />
          )}

          {isProductRequestOpen && (
            <ProductRequestModal
              isOpen={isProductRequestOpen}
              onClose={() => setIsProductRequestOpen(false)}
            />
          )}

          {isQuoteRequestOpen && (
            <QuoteRequestModal
              isOpen={isQuoteRequestOpen}
              product={quoteProduct}
              onClose={() => {
                setIsQuoteRequestOpen(false);
                setQuoteProduct(null);
              }}
            />
          )}

          {isProductAlertOpen && (
            <ProductAlertModal
              isOpen={isProductAlertOpen}
              product={alertProduct}
              onClose={() => {
                setIsProductAlertOpen(false);
                setAlertProduct(null);
              }}
            />
          )}

          {isSearchModalOpen && (
            <SearchModal
              isOpen={isSearchModalOpen}
              products={products}
              onClose={() => setIsSearchModalOpen(false)}
              onSelectProduct={(id, query) => openProductModal(id, query)}
              siteConfig={siteConfig}
              initialQuery={searchHistoryQuery}
              onSearchInCatalog={(searchQ) => {
                setIsSearchModalOpen(false);
                setGlobalSearchQuery(searchQ);
                setSelectedCategory('all');
                if (location.pathname !== '/') {
                  navigate('/');
                }
                setTimeout(() => {
                  const el = document.getElementById('products');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 120);
              }}
            />
          )}

          {/* New Arrivals Drawer */}
          {isNewArrivalsOpen && (
            <NewArrivals
              isOpen={isNewArrivalsOpen}
              onClose={() => setIsNewArrivalsOpen(false)}
              products={products}
              onProductClick={(id) => {
                setIsNewArrivalsOpen(false);
                openProductModal(id);
              }}
            />
          )}

          <CookieConsentBanner />
        </React.Suspense>
        {/* Automatic lead popups disabled per user request */}

        {toastMessage && (
          <Toast message={toastMessage} onClose={clearToast} />
        )}
      </div>
    );
  };

export const AppWithTheme = () => (
  <ThemeProvider>
    <App />
  </ThemeProvider>
);

export default AppWithTheme;
