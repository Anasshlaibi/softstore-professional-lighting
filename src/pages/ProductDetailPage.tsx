import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useSearchParams, useNavigate, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Product } from '../../App';
import { useCart } from '../context/CartContext';
import { extractProductAttributes } from '../utils/productMetadata';
import { findCompatibleAccessories, findCompatibleLensesForCamera, getProductPriorityScore, slugify } from '../utils/catalogEngine';
import { generateProductSEOPackage, generateProductLocalSeoTitle, resolveSeoCity } from '../utils/seoGenerator';
import { moroccanCities } from '../data/moroccanCities';
import { getProductGiftPromo } from '../data/yearEndPromos';
import { WhatsAppCaptureModal, WhatsAppCapturePayload } from '../components/WhatsAppCaptureModal';
import ProductCard from '../../components/ProductCard';
import { trackWhatsAppLead, trackViewItem } from '../services/googleAnalytics';
import { trackViewContent } from '../services/metaCapiService';
import { recordProductView } from '../services/attributionTracker';
import { supabase } from '../lib/supabase';
import { findSimilarInStockProducts } from '../search/searchEngine';
import { resolveProductImageOverride } from '../utils/fetchSupabaseProducts';
import { SEVEN_ARTISANS_OVERRIDES } from '../data/sevenArtisansCatalog';
import { GODOX_CATALOG_UPGRADES } from '../data/godoxCatalogUpgrades';
import {
  COLOR_LABELS_FR,
  deduplicateProductsByFamily,
  getUniqueColors,
  getUniqueMounts,
  getVariantSiblings,
  parseLensVariantMeta,
} from '../utils/productVariants';

// Supplier copy is content only. It must never be able to ship a stylesheet or
// script that can change the GearShop header, navigation, or other page areas.
const sanitizeSupplierHtml = (html: string) => html
  .replace(/<(?:style|script|iframe|object|embed)\b[^>]*>[\s\S]*?<\/(?:style|script|iframe|object|embed)>/gi, '');

interface ProductDetailPageProps {
  products: Product[];
  siteConfig: {
    currency: string;
    phone: string;
    storeName?: string;
  };
  onProductClick?: (id: number) => void;
  isLoadingCatalog?: boolean;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  products,
  siteConfig,
  onProductClick,
  isLoadingCatalog = false,
}) => {
  const { slug, citySlug: routeCitySlug } = useParams<{ slug: string; citySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart, updateCartQty } = useCart();

  const urlCityParam = routeCitySlug || searchParams.get('ville') || '';
  const activeCity = useMemo(() => resolveSeoCity(urlCityParam), [urlCityParam]);

  const handleCityChange = (newCitySlug: string) => {
    const resolved = resolveSeoCity(newCitySlug);
    if (routeCitySlug && slug) {
      navigate(resolved.slug === 'casablanca' ? `/product/${slug}` : `/product/${slug}/${resolved.slug}`, { replace: true });
      return;
    }
    const nextParams = new URLSearchParams(searchParams);
    if (resolved.slug === 'casablanca') {
      nextParams.delete('ville');
    } else {
      nextParams.set('ville', resolved.slug);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const [directProduct, setDirectProduct] = useState<Product | null>(null);
  const [fetchingDirect, setFetchingDirect] = useState(false);

  // Find product by slug or ID in loaded catalog
  const catalogProduct = useMemo(() => {
    if (!slug || !Array.isArray(products) || products.length === 0) return null;

    // Check if slug starts with ID (e.g., "5099-nikon-zr")
    const idMatch = slug.match(/^(\d+)/);
    if (idMatch) {
      const id = parseInt(idMatch[1], 10);
      const foundById = products.find(p => p.id === id);
      if (foundById) return foundById;
    }

    // Otherwise match by slugified name
    return products.find(p => slugify(p.name) === slug || p.name.toLowerCase().includes(slug.toLowerCase())) || null;
  }, [slug, products]);

  // Fast 1-row Supabase lookup when landing directly on a product URL not yet in initial catalog
  useEffect(() => {
    if (catalogProduct || !slug) {
      setDirectProduct(null);
      return;
    }
    const idMatch = slug.match(/^(\d+)/);
    if (!idMatch) return;
    const id = parseInt(idMatch[1], 10);
    let cancelled = false;
    setFetchingDirect(true);

    supabase
      .from('products gearshop')
      .select('id,name,price,oldPrice,rentPrice,category,image,gallery,video,desc,stars,specs,inStock,promoEligible')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        if (data) {
          const row = data as Record<string, unknown>;
          const parseArr = (v: unknown): string[] =>
            Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? [v] : [];
          const rowId = Number(row.id);
          const ov = SEVEN_ARTISANS_OVERRIDES[rowId];
          const gx = GODOX_CATALOG_UPGRADES[rowId];
          const resolvedMedia = gx
            ? { image: gx.image, gallery: gx.gallery }
            : resolveProductImageOverride(
                rowId,
                String(row.image || '/images/placeholder-unavailable.svg'),
                parseArr(row.gallery)
              );
          setDirectProduct({
            id: rowId,
            name: ov?.name || String(row.name || ''),
            price: ov?.price ?? (Number(row.price) || 0),
            oldPrice: ov?.oldPrice ?? (row.oldPrice ? Number(row.oldPrice) : undefined),
            rentPrice: row.rentPrice ? Number(row.rentPrice) : undefined,
            category: String(row.category || 'accessories'),
            brand: ov?.brand,
            mount: ov?.mount,
            ...resolvedMedia,
            video: String(row.video || ''),
            desc: gx?.desc || String(row.desc || ''),
            stars: Number(row.stars) || 5,
            specs: gx?.specs || parseArr(row.specs),
            seo_title: gx?.seo_title,
            meta_description: gx?.meta_description,
            inStock: row.inStock !== false,
            promoEligible: row.promoEligible === true || row.promoEligible === 'true',
          });
        }
        setFetchingDirect(false);
      }, () => {
        if (!cancelled) setFetchingDirect(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, catalogProduct]);

  const product = catalogProduct || directProduct;

  // Unified multi-mount / multi-color variant grouping (1 product page per lens family)
  const variantMeta = useMemo(
    () => (product ? parseLensVariantMeta(product) : null),
    [product]
  );
  const variantSiblings = useMemo(
    () => (product ? getVariantSiblings(product, products) : []),
    [product, products]
  );
  const availableMounts = useMemo(
    () => getUniqueMounts(variantSiblings),
    [variantSiblings]
  );
  const availableColors = useMemo(
    () => getUniqueColors(variantSiblings),
    [variantSiblings]
  );
  const displayProductTitle = variantMeta && variantSiblings.length > 1
    ? variantMeta.familyTitle
    : (product?.name || '');

  const handleSelectMount = (targetMount: string) => {
    if (!variantSiblings.length) return;
    const currentColor = variantMeta?.color;
    const exactMatch =
      variantSiblings.find((v) => v.meta.mount === targetMount && v.meta.color === currentColor) ||
      variantSiblings.find((v) => v.meta.mount === targetMount && v.product.inStock) ||
      variantSiblings.find((v) => v.meta.mount === targetMount);
    if (exactMatch && exactMatch.product.id !== product?.id) {
      setActiveImageIdx(0);
      navigate(`/product/${exactMatch.product.id}-${slugify(exactMatch.product.name)}`, { replace: true });
    }
  };

  const handleSelectColor = (targetColor: string) => {
    if (!variantSiblings.length) return;
    const currentMount = variantMeta?.mount;
    const exactMatch =
      variantSiblings.find((v) => v.meta.color === targetColor && v.meta.mount === currentMount) ||
      variantSiblings.find((v) => v.meta.color === targetColor && v.product.inStock) ||
      variantSiblings.find((v) => v.meta.color === targetColor);
    if (exactMatch && exactMatch.product.id !== product?.id) {
      setActiveImageIdx(0);
      navigate(`/product/${exactMatch.product.id}-${slugify(exactMatch.product.name)}`, { replace: true });
    }
  };

  // Gallery State (includes multi-angle + certified used / free-gift bundle photos)
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const imgs: string[] = [];
    const addUnique = (url?: string) => {
      if (url && !imgs.includes(url)) imgs.push(url);
    };
    addUnique(product.image);
    if (Array.isArray(product.gallery)) {
      product.gallery.forEach(addUnique);
    }
    if (product.id === 15) {
      addUnique('/images/products/atomos-ninja-v-occasion-camera.jpg');
      addUnique('/images/products/atomos-ninja-v-occasion-kit.jpg');
    }
    if (product.id === 6005) {
      addUnique('/images/products/canon-eos-r5-mark-ii-2.webp');
      addUnique('/images/products/canon-eos-r5-mark-ii-3.webp');
      addUnique('/images/products/canon-eos-r5-mark-ii-4.webp');
    }
    const instaxMultiAngles: Record<number, string[]> = {
      5015: ['/images/products/fujifilm-instax-mini-12-blanc.webp', '/images/products/fujifilm-instax-mini-12-blanc-2.webp', '/images/products/fujifilm-instax-mini-12-blanc-3.webp'],
      5016: ['/images/products/fujifilm-instax-mini-12-vert.webp', '/images/products/fujifilm-instax-mini-12-vert-2.webp', '/images/products/fujifilm-instax-mini-12-vert-3.webp'],
      5017: ['/images/products/fujifilm-instax-mini-12-violet.webp', '/images/products/fujifilm-instax-mini-12-violet-2.webp', '/images/products/fujifilm-instax-mini-12-violet-3.webp'],
      5018: ['/images/products/fujifilm-instax-mini-12-bleu.webp', '/images/products/fujifilm-instax-mini-12-bleu-2.webp', '/images/products/fujifilm-instax-mini-12-bleu-3.webp'],
    };
    if (instaxMultiAngles[product.id]) {
      instaxMultiAngles[product.id].forEach(addUnique);
    }
    const giftPromo = getProductGiftPromo(product.id);
    if (giftPromo && product.inStock) {
      if (Array.isArray(giftPromo.giftGallery)) {
        giftPromo.giftGallery.forEach(addUnique);
      } else if (giftPromo.giftImage) {
        addUnique(giftPromo.giftImage);
      }
    }
    return imgs.length > 0 ? imgs : ['/images/products/nikon-zr.webp'];
  }, [product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'accessories'>('overview');
  const [addedToast, setAddedToast] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const [selectedLensId, setSelectedLensId] = useState<number | null>(null);
  const [waCapturePayload, setWaCapturePayload] = useState<WhatsAppCapturePayload | null>(null);
  const [richDesc, setRichDesc] = useState<string>(product?.desc || '');

  // Lazy load extended rich descriptions so the 940KB JSON isn't in the initial bundle
  useEffect(() => {
    if (!product) return;
    setRichDesc(product.desc || '');
    if (product.id === 3001) return;

    import('../data/richDescriptions.json')
      .then((mod) => {
        const custom = (mod.default as Record<string, string>)[product.id.toString()];
        if (custom) {
          setRichDesc(custom);
        }
      })
      .catch(() => {});
  }, [product?.id]);

  // Compatible real lenses from catalog for cameras (Nikon Z, Sony E, Canon RF...)
  const compatibleLenses = useMemo(() => {
    if (!product || !Array.isArray(products)) return [];
    return findCompatibleLensesForCamera(products, product).slice(0, 4);
  }, [products, product]);

  // Visual Color / Edition Variants (e.g., Instax Mini 12 Blanc/Bleu/Vert/Violet, Insta360 Flow 2 Gray/White, Vanguard Navy/Chocolate)
  const colorVariants = useMemo(() => {
    if (!product || !Array.isArray(products)) return [];
    const COLOR_WORDS = [
      'Summit White', 'Stone Gray', 'Arctic White', 'Graphite Black', 'Lilac Purple',
      'Cosmic Noir', 'Midnight Noir', 'Titanium Gray', 'Chocolate', 'Navy',
      'Blanc', 'Bleu', 'Vert', 'Violet', 'Rose', 'Rouge', 'Noir', 'Silver', 'Gris', 'Orange', 'Maron',
    ];
    const extractColorAndBase = (name: string) => {
      for (const color of COLOR_WORDS) {
        const regex = new RegExp(`(?:\\s*[/\\-–(]+\\s*|\\s+)${color}(?:\\s*\\))?`, 'i');
        if (regex.test(name)) {
          const base = name.replace(regex, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
          return { base, color };
        }
      }
      return null;
    };

    const currentParsed = extractColorAndBase(product.name || '');
    if (!currentParsed) return [];

    const matches = products
      .map((p) => {
        const parsed = extractColorAndBase(p.name || '');
        if (!parsed || parsed.base !== currentParsed.base) return null;
        return { product: p, colorLabel: parsed.color };
      })
      .filter((x): x is { product: Product; colorLabel: string } => Boolean(x));

    return matches.length >= 2 ? matches : [];
  }, [product, products]);

  const selectedLens = useMemo(() => {
    return compatibleLenses.find(l => l.id === selectedLensId) || null;
  }, [compatibleLenses, selectedLensId]);

  const similarInStockAlternatives = useMemo(() => {
    if (!product || product.inStock || products.length === 0) return [];
    return findSimilarInStockProducts(product, products, 4);
  }, [product, products]);

  // Reset state & fire view_item / ViewContent when product changes
  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setSelectedLensId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (product && product.id !== 3001) {
      recordProductView(product.name);
      trackViewItem({
        item_id: String(product.id),
        item_name: product.name,
        item_category: product.category || 'Photo & Vidéo',
        item_brand: product.brand || extractProductAttributes(product).brand,
        price: product.price || 0,
        quantity: 1,
      });
      trackViewContent(product.name, product.price || 0, product.category || 'Gear');
    }
  }, [product?.id]);

  // Metadata & specs
  const meta = useMemo(() => {
    if (!product) return { brand: 'GearShop', mount: '', lens_type: '', filter_size: '', is_flagship: false, category_clean: '', product_type: '' };
    return extractProductAttributes(product);
  }, [product]);

  // One source of truth for the visible product page and every crawler-facing
  // signal. This applies French/Morocco copy, canonical URLs, schema and FAQs
  // consistently to the entire catalog rather than hand-tuning one product.
  const seoPackage = useMemo(
    () => product ? generateProductSEOPackage(product, products, { city: activeCity.name }) : null,
    [product, products, activeCity.name]
  );

  // Dynamic price with real selected lens
  const calculatedPrice = useMemo(() => {
    if (!product) return 0;
    return product.price + (selectedLens ? selectedLens.price : 0);
  }, [product, selectedLens]);

  // Key feature bullet points
  const keyFeatures = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.specs) && product.specs.length > 0) {
      return product.specs;
    }
    const list: string[] = [];
    if (meta.brand) list.push(`Marque : ${meta.brand}`);
    if (meta.mount) list.push(`Monture : ${meta.mount}`);
    if (meta.lens_type) list.push(`Type : ${meta.lens_type.toUpperCase()}`);
    const filterSize = 'filter_size' in meta ? meta.filter_size : meta.filter_diameter ? `${meta.filter_diameter}mm` : '';
    if (filterSize) list.push(`Diamètre Filtre : ${filterSize}`);
    list.push('Consultez la fiche technique pour confirmer la compatibilité avec votre équipement.');
    return list;
  }, [product, meta]);

  // Compatible accessories for bundle builder
  const compatibleAccessories = useMemo(() => {
    if (!product || !Array.isArray(products) || products.length === 0) return [];
    return findCompatibleAccessories(products, product).slice(0, 3);
  }, [product, products]);

  // Frequently bought together bundle selection
  const [selectedBundleItems, setSelectedBundleItems] = useState<number[]>([]);
  useEffect(() => {
    if (compatibleAccessories.length > 0) {
      setSelectedBundleItems(compatibleAccessories.map(a => a.id));
    } else {
      setSelectedBundleItems([]);
    }
  }, [compatibleAccessories]);

  // Bundle Total Price
  const bundleTotalPrice = useMemo(() => {
    if (!product) return 0;
    let total = product.price;
    compatibleAccessories.forEach(acc => {
      if (selectedBundleItems.includes(acc.id)) {
        total += acc.price;
      }
    });
    return total;
  }, [product, compatibleAccessories, selectedBundleItems]);

  // Related products
  const relatedProducts = useMemo(() => {
    if (!product || !Array.isArray(products)) return [];
    return products
      .filter(p => p.id !== product.id && (p.category === product.category || p.brand === product.brand || p.name.includes(meta.brand)))
      .sort((a, b) => getProductPriorityScore(b) - getProductPriorityScore(a))
      .slice(0, 4);
  }, [product, products, meta.brand]);

  // Handle Add to Cart
  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addToCart(product.id);
    }
    if (selectedLens) {
      for (let i = 0; i < quantity; i++) {
        addToCart(selectedLens.id);
      }
    }
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  // Handle Add Full Bundle to Cart
  const handleAddBundleToCart = () => {
    if (!product) return;
    addToCart(product.id);
    compatibleAccessories.forEach(acc => {
      if (selectedBundleItems.includes(acc.id)) {
        addToCart(acc.id);
      }
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  // WhatsApp Order Handler
  const handleWhatsAppOrder = () => {
    if (!product) return;
    trackWhatsAppLead({
      source: 'product_detail_order',
      itemId: product.id,
      itemName: product.name,
      value: calculatedPrice * quantity,
    });
    const phone = siteConfig.phone.replace(/[^0-9]/g, '') || '212724664656';
    const productUrl = `https://www.gearshop.ma/product/${product.id}-${slugify(product.name)}`;
    const lensDetails = selectedLens
      ? `\n🔍 Objectif Compatible Ajouté : *${selectedLens.name}* (+${selectedLens.price.toLocaleString('fr-FR')} ${siteConfig.currency})`
      : '\nConfiguration : *Boîtier Nu*';
    const message = `Bonjour GearShop Maroc,\n\nJe souhaite commander :\n📸 Produit : *${product.name}*${lensDetails}\n💰 Total : *${calculatedPrice.toLocaleString('fr-FR')} ${siteConfig.currency}*\n🏷️ Réf : #${product.id}\n🔗 Lien produit : ${productUrl}\nQuantité : ${quantity}\n\nPouvez-vous me confirmer la disponibilité et la livraison express ? Merci !`;
    setWaCapturePayload({
      productId: product.id,
      productName: product.name,
      dealValue: calculatedPrice * quantity,
      whatsappUrl: `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      prefillMessage: message,
      source: 'product_detail_whatsapp',
    });
  };

  // Hover Zoom Handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  if (!product) {
    if (isLoadingCatalog || fetchingDirect) {
      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="aspect-square bg-gray-100 rounded-3xl" />
            <div className="space-y-4 pt-2">
              <div className="h-5 w-32 bg-gray-200 rounded-full" />
              <div className="h-9 w-3/4 bg-gray-200 rounded-xl" />
              <div className="h-10 w-44 bg-red-100 rounded-xl" />
              <div className="h-12 w-full bg-gray-200 rounded-2xl mt-4" />
              <div className="h-12 w-full bg-emerald-100 rounded-2xl" />
              <div className="space-y-2 pt-4">
                <div className="h-4 w-full bg-gray-100 rounded" />
                <div className="h-4 w-5/6 bg-gray-100 rounded" />
                <div className="h-4 w-4/6 bg-gray-100 rounded" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <i className="fa-solid fa-camera-rotate text-5xl text-gray-300 mb-4 animate-spin-slow"></i>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Produit introuvable</h1>
        <p className="text-gray-500 mb-6 max-w-md">Le matériel photo que vous recherchez n'est plus disponible ou a été déplacé.</p>
        <Link
          to="/"
          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition shadow-lg shadow-red-600/20"
        >
          Retourner au Catalogue
        </Link>
      </div>
    );
  }

  // The Pocket 4P has its own canonical page.  Never render the legacy
  // generic template (which contains an imported supplier description) for it.
  if (product.id === 3001) {
    return <Navigate to="/dji-osmo-pocket-4-pro" replace />;
  }

  const currentImage = galleryImages[activeImageIdx] || galleryImages[0];
  const discountPercent = product.oldPrice && product.oldPrice > product.price
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const rawRichDesc = sanitizeSupplierHtml(richDesc || product.desc || '');
  const canonicalUrl = seoPackage?.canonicalUrl || `https://www.gearshop.ma/product/${product.id}-${slugify(product.name)}`;
  const productSeoTitle = seoPackage?.seoTitle || generateProductLocalSeoTitle(product, activeCity.name);
  const productSeoDescription = seoPackage?.metaDescription || `Achetez ${product.name} à ${activeCity.name} chez GearShop Maroc.`;
  const hasServerProductSchema = typeof document !== 'undefined' && Boolean(document.querySelector('script[data-gearshop-schema="product"]'));

  return (
    <div className="bg-[#f8f9fb] min-h-screen pb-20 pt-3 md:pt-4 text-gray-900">
      <Helmet>
        <title>{productSeoTitle}</title>
        <meta name="description" content={productSeoDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <link rel="alternate" hrefLang="fr-MA" href={canonicalUrl} />
        <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />
        <meta property="og:title" content={productSeoTitle} />
        <meta property="og:description" content={productSeoDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={currentImage.startsWith('http') ? currentImage : `https://www.gearshop.ma${currentImage}`} />
        <meta property="og:type" content="product" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={productSeoTitle} />
        <meta name="twitter:description" content={productSeoDescription} />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:image" content={currentImage.startsWith('http') ? currentImage : `https://www.gearshop.ma${currentImage}`} />
        <meta name="twitter:image:alt" content={product.name} />
        {seoPackage && !hasServerProductSchema && (
          <script type="application/ld+json">{JSON.stringify(seoPackage.productSchema)}</script>
        )}
        {seoPackage && (
          <script type="application/ld+json">{JSON.stringify(seoPackage.breadcrumbSchema)}</script>
        )}
        {seoPackage && seoPackage.faqs.length > 0 && (
          <script type="application/ld+json">{JSON.stringify(seoPackage.faqSchema)}</script>
        )}
      </Helmet>

      {/* Toast Notification */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 animate-slideUp border border-gray-700">
          <i className="fa-solid fa-circle-check text-green-400 text-lg"></i>
          <div>
            <div className="text-xs font-bold text-gray-200">Ajouté au panier avec succès !</div>
            <div className="text-xs text-gray-400">{product.name} (x{quantity})</div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ── BREADCRUMB NAVIGATION ────────────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-3 overflow-x-auto whitespace-nowrap py-1">
          <Link to="/" className="hover:text-red-600 transition">Accueil</Link>
          <span className="text-gray-400">&gt;</span>
          <Link
            to={(() => {
              const cat = (product.category || '').toLowerCase();
              if (cat.includes('lens') || cat.includes('objectif')) return '/categorie/objectifs';
              if (cat.includes('filtr') || cat.includes('filter')) return '/categorie/filtres';
              if (cat.includes('portable')) return '/categorie/eclairage-portable';
              if (cat.includes('studio')) return '/categorie/eclairage-studio';
              if (cat.includes('occasion')) return '/categorie/occasion';
              if (cat.includes('accessoir') || cat.includes('accessor')) return '/categorie/accessoires';
              return `/recherche?q=${encodeURIComponent(product.category || 'Photo')}`;
            })()}
            className="capitalize text-gray-600 hover:text-red-600 transition"
          >
            {product.category || 'Photo & Vidéo'}
          </Link>
          <span className="text-gray-400">&gt;</span>
          <Link
            to={(() => {
              const bSlug = slugify(meta.brand || '');
              const knownBrands = new Set(['7artisans', 'kf-concept', 'tamron', 'lumix', 'panasonic', 'fujifilm', 'sony', 'nikon', 'canon', 'dji', 'godox']);
              return knownBrands.has(bSlug) ? `/marque/${bSlug}` : `/recherche?q=${encodeURIComponent(meta.brand || '')}`;
            })()}
            className="text-gray-600 hover:text-red-600 transition"
          >
            {meta.brand}
          </Link>
          <span className="text-gray-400">&gt;</span>
          <span className="font-semibold text-gray-900 truncate max-w-[240px] sm:max-w-md">{displayProductTitle}</span>
        </nav>

        {/* Product identity and real catalogue information */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 mb-4 border-b border-gray-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
              {displayProductTitle}
            </h1>
            {variantMeta && variantSiblings.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold">
                  <i className="fa-solid fa-layer-group text-[10px]" />
                  Monture sélectionnée : {variantMeta.mount}
                </span>
                {availableColors.length > 1 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold">
                    Finition : {COLOR_LABELS_FR[variantMeta.color] || variantMeta.color}
                  </span>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1.5">
              <span>Réf. GearShop : GEAR-{product.id}</span>
              <span>•</span>
              <span>{product.inStock ? 'Disponibilité : en stock' : 'Disponibilité : sur commande'}</span>
              <span>•</span>
              <button onClick={() => navigator.clipboard.writeText(window.location.href)} className="hover:text-red-600 flex items-center gap-1">
                <i className="fa-solid fa-share-nodes text-[10px]" /> Partager
              </button>
            </div>
          </div>

          {/* Authorized Dealer Badge */}
          <div className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-3.5 py-2 shadow-2xs self-start md:self-auto">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-black text-sm">
              {meta.brand.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-black uppercase text-gray-900 tracking-wider">{meta.brand}</span>
              <span className="text-[10px] text-gray-600 font-semibold flex items-center gap-1">
                <i className="fa-solid fa-tag text-[9px]" /> Marque du produit
              </span>
            </div>
          </div>
        </div>

        {/* ── MAIN 2-COLUMN PRODUCT SHOWCASE (B&H LAYOUT) ──────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm border border-gray-200">
          
          {/* ── LEFT COLUMN: Vertical Thumbnails + Main Photo + Key Features (6 Cols) */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            
            {/* Gallery Frame with Vertical Thumbnails */}
            <div className="flex flex-col-reverse sm:flex-row gap-4 items-start">
              
              {/* Vertical Thumbnails */}
              {galleryImages.length > 1 && (
                <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto max-h-[440px] scrollbar-thin shrink-0">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-16 h-16 rounded-xl bg-white border-2 p-1 transition overflow-hidden shrink-0 flex items-center justify-center ${
                        activeImageIdx === idx
                          ? 'border-red-600 shadow-md ring-2 ring-red-100'
                          : 'border-gray-200 hover:border-gray-400 opacity-80'
                      }`}
                    >
                      <img src={img} alt={`${product.name} view ${idx + 1}`} className="max-w-full max-h-full object-contain" />
                    </button>
                  ))}
                  {product.video && (
                    <div className="w-16 h-16 rounded-xl bg-gray-900 text-white border border-gray-800 flex flex-col items-center justify-center gap-0.5 shrink-0 text-[10px] font-bold">
                      <i className="fa-solid fa-play text-xs text-red-500" />
                      <span>Vidéo</span>
                    </div>
                  )}
                </div>
              )}

              {/* Main Image Frame with Hover Zoom */}
              <div
                className="relative flex-1 w-full aspect-square bg-white rounded-2xl border border-gray-100 flex items-center justify-center p-6 overflow-hidden group cursor-crosshair shadow-inner"
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                {/* 90-Second Intro Badge */}
                {product.video && (
                  <div className="absolute top-3 right-3 z-20 bg-black/80 text-white rounded-full px-2.5 py-1 text-[11px] font-bold flex items-center gap-1.5 shadow-md">
                    <i className="fa-solid fa-circle-play text-red-500 text-xs" />
                    <span>Aperçu Vidéo</span>
                  </div>
                )}

                {/* Main Product Image */}
                <img
                  src={currentImage}
                  alt={`${product.name} - Matériel Photo Maroc`}
                  title={`${product.name} - GearShop Maroc`}
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className={`max-w-full max-h-full object-contain transition-transform duration-200 ${
                    isZoomed ? 'scale-160' : 'scale-100'
                  }`}
                  style={
                    isZoomed
                      ? {
                          transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                        }
                      : undefined
                  }
                />

                {/* Zoom Hint */}
                <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur px-2 py-0.5 rounded text-[10px] text-gray-500 font-medium border border-gray-200 pointer-events-none">
                  <i className="fa-solid fa-magnifying-glass-plus mr-1" /> Survoler pour zoomer
                </div>
              </div>

            </div>

            {/* ── Key Features List (B&H Style) ────────────────────────────── */}
            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
                Caractéristiques Clés (Key Features) :
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
                {(showAllFeatures ? keyFeatures : keyFeatures.slice(0, 4)).map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-red-600 font-bold">•</span>
                    <span className="leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>
              {keyFeatures.length > 4 && (
                <button
                  onClick={() => setShowAllFeatures(!showAllFeatures)}
                  className="mt-2 text-xs font-bold text-red-600 hover:text-red-700 underline"
                >
                  {showAllFeatures ? 'Afficher moins' : 'Afficher plus de détails (Show More) >'}
                </button>
              )}
            </div>

            {/* B&H-Style "Dans la Boîte" (In the Box) */}
            {(() => {
              const giftPromo = getProductGiftPromo(product.id);
              const isAtomosUsed = product.id === 15;
              const isUsedItem =
                (product.category || '').toLowerCase().includes('occasion') ||
                (product.name || '').toLowerCase().includes('comme neuf') ||
                (product.name || '').toLowerCase().includes('occasion');
              const boxItems: { label: string; highlight?: boolean }[] = isAtomosUsed
                ? [
                    { label: 'Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR (Occasion Certifiée — Testé à Casablanca)', highlight: true },
                    { label: 'Câble HDMI inclus', highlight: true },
                    { label: 'Batterie NP-F incluse', highlight: true },
                    { label: 'Chargeur de batterie inclus', highlight: true },
                    { label: 'Certificat de test technique GearShop Casablanca & Facture officielle' },
                  ]
                : [
                    { label: `${product.name} (${isUsedItem ? 'Occasion Certifiée' : 'Neuf sous emballage officiel'})` },
                    ...(giftPromo && product.inStock
                      ? [{ label: `🎁 CADEAU OFFERT : ${giftPromo.giftTitle} (jusqu'au ${giftPromo.validUntil})`, highlight: true }]
                      : []),
                    { label: 'Accessoires d’origine constructeur inclus dans la boîte' },
                    { label: 'Garantie officielle 1 an SAV Casablanca + Facture conforme avec ICE' },
                  ];

              return (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h2 className="text-sm font-extrabold text-gray-900 mb-2.5 flex items-center gap-2">
                    <i className="fa-solid fa-box-open text-gray-700" />
                    <span>Dans la Boîte (In the Box)</span>
                  </h2>
                  <ul className="space-y-1.5 text-xs text-gray-700">
                    {boxItems.map((item, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-2 ${
                          item.highlight ? 'font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5' : ''
                        }`}
                      >
                        <i className={`fa-solid fa-check mt-0.5 shrink-0 ${item.highlight ? 'text-amber-600' : 'text-green-600'}`} />
                        <span className="leading-snug">{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}

          </div>

          {/* ── RIGHT COLUMN: B&H BUY BOX (6 Cols) ─────────────────────────── */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div className="flex flex-col gap-5">
              
              {/* Availability + B&H Used Department Certified Condition Grade */}
              <div className="flex flex-wrap items-center gap-2">
                <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border w-fit ${
                  product.isPreorder
                    ? 'text-blue-700 bg-blue-50 border-blue-200'
                    : product.inStock
                      ? 'text-green-700 bg-green-50 border-green-200'
                      : 'text-amber-800 bg-amber-50 border-amber-200'
                }`}>
                  <i className={`fa-solid ${
                    product.isPreorder
                      ? 'fa-box-open text-blue-600'
                      : product.inStock
                        ? 'fa-circle-check text-green-600'
                        : 'fa-clock text-amber-600'
                  }`} />
                  <span>
                    {product.isPreorder
                      ? 'Sur commande — Import officiel 7Artisans (délai confirmé)'
                      : product.inStock
                        ? 'En stock — Expédition 24h-48h Maroc'
                        : 'Sur commande — délai confirmé avant paiement'}
                  </span>
                </div>
                {((product.category || '').toLowerCase().includes('occasion') ||
                  (product.name || '').toLowerCase().includes('comme neuf') ||
                  (product.name || '').toLowerCase().includes('occasion')) && (
                  <div className="flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-700">
                    <i className="fa-solid fa-award text-emerald-400" />
                    <span>Occasion Certifiée • État 9.5/10 (Comme Neuf)</span>
                  </div>
                )}
              </div>

              {/* B&H-Style Price & Instant Savings Breakdown */}
              <div className="border-b border-gray-100 pb-4">
                {product.oldPrice && product.oldPrice > calculatedPrice && (
                  <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
                    <span className="text-gray-500">
                      Prix Public :{' '}
                      <span className="line-through font-semibold text-gray-400">
                        {product.oldPrice.toLocaleString('fr-FR')} {siteConfig.currency}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 bg-green-600 text-white font-black px-2 py-0.5 rounded-md">
                      Économie Immédiate : -{(product.oldPrice - calculatedPrice).toLocaleString('fr-FR')} {siteConfig.currency} (
                      -{Math.round(((product.oldPrice - calculatedPrice) / product.oldPrice) * 100)}%)
                    </span>
                  </div>
                )}
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
                    {calculatedPrice.toLocaleString('fr-FR')} {siteConfig.currency}
                  </span>
                  <span className="text-xs font-semibold text-gray-500">
                    {[11, 1025, 1026, 1027].includes(product.id)
                      ? 'HT • Facture ICE disponible'
                      : 'TTC • Facture ICE disponible'}
                  </span>
                </div>
                {product.inStock && !product.isPreorder && (
                  <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <i className="fa-solid fa-truck-fast text-red-600 shrink-0" />
                    <span>
                      <strong>Commandez avant 16h</strong> → Expédié aujourd&apos;hui depuis Casablanca •{' '}
                      <strong className="text-green-700">Paiement à la livraison (COD)</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Year-End Official Gift / Certified Used Deal Callout */}
              {(() => {
                const giftPromo = getProductGiftPromo(product.id);
                if (!giftPromo || !product.inStock) return null;
                return (
                  <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-4 shadow-2xs">
                    <div className="flex items-start gap-3">
                      {giftPromo.giftImage && (
                        <img
                          src={giftPromo.giftImage}
                          alt={giftPromo.giftTitle}
                          loading="lazy"
                          className="w-14 h-14 rounded-xl object-cover bg-white border border-amber-200 shrink-0 p-1"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white px-2 py-0.5 rounded-full">
                            {giftPromo.badgeShort}
                          </span>
                          <span className="text-[11px] font-bold text-amber-800">
                            ⏰ {giftPromo.validUntil}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-gray-900 leading-snug">
                          {giftPromo.giftTitle}
                        </p>
                        <p className="text-xs text-gray-700 mt-0.5 leading-relaxed">
                          {giftPromo.giftDetails}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Visual Color / Variant Swatch Picker (Instax Mini 12, Flow 2 Pro, Vanguard, etc.) */}
              {colorVariants.length >= 2 && (
                <div className="pt-1">
                  <div className="text-xs font-extrabold text-gray-800 mb-2 flex items-center gap-1.5">
                    <span>Couleur :</span>
                    <span className="text-red-600">
                      {colorVariants.find((v) => v.product.id === product.id)?.colorLabel || ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {colorVariants.map(({ product: variant, colorLabel }) => {
                      const isCurrent = variant.id === product.id;
                      return (
                        <Link
                          key={variant.id}
                          to={`/product/${variant.id}-${slugify(variant.name)}`}
                          className={`group flex flex-col items-center p-1.5 rounded-xl border-2 transition min-w-[66px] ${
                            isCurrent
                              ? 'border-red-600 bg-red-50/40 shadow-sm'
                              : 'border-gray-200 bg-white hover:border-gray-400'
                          } ${variant.inStock === false ? 'opacity-60' : ''}`}
                        >
                          <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center p-1 overflow-hidden">
                            <img
                              src={variant.image}
                              alt={`${variant.name} - ${colorLabel}`}
                              loading="lazy"
                              className="max-w-full max-h-full object-contain group-hover:scale-105 transition"
                            />
                          </div>
                          <span className={`text-[11px] mt-1 font-bold ${isCurrent ? 'text-red-700' : 'text-gray-700'}`}>
                            {colorLabel}
                          </span>
                          {variant.inStock === false && (
                            <span className="text-[9px] text-amber-700 font-semibold">Épuisé</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Real Compatible Lenses from Catalog */}
              {compatibleLenses.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-gray-800 mb-2.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <i className="fa-solid fa-circle-dot text-red-600" />
                      <span>Objectifs compatibles du catalogue ({compatibleLenses.length}) :</span>
                    </span>
                    {selectedLens && (
                      <button
                        type="button"
                        onClick={() => setSelectedLensId(null)}
                        className="text-[11px] text-red-600 hover:text-red-700 underline font-bold cursor-pointer"
                      >
                        Réinitialiser (Boîtier Nu)
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Option 1: Boîtier Nu */}
                    <button
                      type="button"
                      onClick={() => setSelectedLensId(null)}
                      className={`p-2.5 rounded-xl text-left border text-xs transition cursor-pointer flex items-center justify-between ${
                        selectedLensId === null
                          ? 'border-green-600 bg-green-50/50 ring-2 ring-green-200 text-gray-900 font-bold shadow-2xs'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-gray-900">Boîtier Nu</div>
                        <div className="text-[11px] text-gray-500 mt-0.5">{product.price.toLocaleString('fr-FR')} {siteConfig.currency}</div>
                      </div>
                      {selectedLensId === null && <i className="fa-solid fa-circle-check text-green-600 text-sm" />}
                    </button>

                    {/* Real matching lenses from store */}
                    {compatibleLenses.map((lens) => {
                      const isSelected = selectedLensId === lens.id;
                      return (
                        <button
                          key={lens.id}
                          type="button"
                          onClick={() => setSelectedLensId(isSelected ? null : lens.id)}
                          className={`p-2.5 rounded-xl text-left border text-xs transition cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'border-green-600 bg-green-50/50 ring-2 ring-green-200 text-gray-900 font-bold shadow-2xs'
                              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-400'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-bold truncate text-[11px] text-gray-900" title={lens.name}>
                              {lens.name}
                            </div>
                            <div className="text-[11px] text-green-700 font-black mt-0.5">
                              +{lens.price.toLocaleString('fr-FR')} {siteConfig.currency}
                            </div>
                          </div>
                          {isSelected ? (
                            <i className="fa-solid fa-circle-check text-green-600 text-sm shrink-0" />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 p-0.5 shrink-0 overflow-hidden">
                              <img src={lens.image} alt={lens.name} className="w-full h-full object-contain" width={32} height={32} loading="lazy" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Unified Mount & Color Selector (1 Product Page per Lens Family) */}
              {variantMeta && variantSiblings.length > 1 && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                        <i className="fa-solid fa-camera text-red-600" />
                        Choisir la monture
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {availableMounts.length} option{availableMounts.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableMounts.map((mountName) => {
                        const isSelected = variantMeta.mount === mountName;
                        const matchForMount =
                          variantSiblings.find((v) => v.meta.mount === mountName && v.meta.color === variantMeta.color) ||
                          variantSiblings.find((v) => v.meta.mount === mountName);
                        const mountInStock = matchForMount?.product.inStock !== false;
                        return (
                          <button
                            key={mountName}
                            type="button"
                            onClick={() => handleSelectMount(mountName)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-gray-900 text-white border-gray-900 shadow-sm ring-2 ring-red-500/30'
                                : 'bg-white text-gray-800 border-gray-300 hover:border-red-500 hover:text-red-600'
                            } ${!mountInStock && !isSelected ? 'opacity-65' : ''}`}
                          >
                            {isSelected && <i className="fa-solid fa-check text-[10px] text-green-400" />}
                            <span>{mountName}</span>
                            {!mountInStock && (
                              <span className={`text-[9px] px-1 py-0.2 rounded ${isSelected ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-800'}`}>
                                Cmd
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {availableColors.length > 1 && (
                    <div className="pt-2 border-t border-slate-200/80">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-2 block">
                        Finition / Couleur
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {availableColors.map((colorKey) => {
                          const isSelected = variantMeta.color === colorKey;
                          const label = COLOR_LABELS_FR[colorKey] || colorKey;
                          const swatchColor =
                            colorKey === 'Titanium Gray' ? 'bg-slate-500' :
                            colorKey === 'White' ? 'bg-white' :
                            colorKey === 'Silver' ? 'bg-gray-300' :
                            colorKey === 'Purple' ? 'bg-purple-600' : 'bg-gray-900';
                          return (
                            <button
                              key={colorKey}
                              type="button"
                              onClick={() => handleSelectColor(colorKey)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-2 ${
                                isSelected
                                  ? 'bg-white text-gray-900 border-gray-900 ring-2 ring-gray-900/15 shadow-xs'
                                  : 'bg-white text-gray-600 border-gray-300 hover:border-gray-500'
                              }`}
                            >
                              <span className={`w-3 h-3 rounded-full border border-black/20 ${swatchColor}`} />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Quantity + Add to Cart (B&H Green Theme) */}
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center gap-3">
                  {/* Quantity */}
                  <div className="flex items-center border border-gray-300 rounded-xl bg-white overflow-hidden h-12">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 h-full hover:bg-gray-100 text-gray-600 font-bold"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold text-sm text-gray-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3.5 h-full hover:bg-gray-100 text-gray-600 font-bold"
                    >
                      +
                    </button>
                  </div>

                  {product.inStock ? (
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 h-12 bg-[#28a745] hover:bg-[#218838] active:scale-[0.98] text-white font-black text-sm sm:text-base rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-green-700/20 transition cursor-pointer"
                    >
                      <i className="fa-solid fa-cart-shopping" />
                      <span>Ajouter au panier</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleWhatsAppOrder}
                      className="flex-1 h-12 bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white font-black text-sm sm:text-base rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-700/20 transition cursor-pointer"
                    >
                      <i className="fa-brands fa-whatsapp text-lg" />
                      <span>Confirmer la disponibilité</span>
                    </button>
                  )}

                  {/* Bookmark Button */}
                  <button
                    onClick={() => setAddedToast(true)}
                    className="w-12 h-12 rounded-xl border border-gray-300 hover:border-gray-400 bg-white text-gray-600 flex items-center justify-center transition"
                    title="Ajouter aux favoris"
                  >
                    <i className="fa-regular fa-bookmark text-base" />
                  </button>
                </div>

                {/* Instant WhatsApp Order */}
                <button
                  onClick={handleWhatsAppOrder}
                  className="w-full h-11 bg-[#128C7E] hover:bg-[#075E54] text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition"
                >
                  <i className="fa-brands fa-whatsapp text-lg" />
                  <span>Commander Express par WhatsApp (Paiement Réception)</span>
                </button>

                {/* Online Devis / Proforma PDF CTA */}
                <Link
                  to={`/mon-compte?tab=devis&addProduct=${product.id}&qty=${quantity}`}
                  className="w-full h-11 bg-slate-900 hover:bg-red-600 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <i className="fa-solid fa-file-invoice" />
                  <span>Demander un Devis en Ligne (PDF Proforma)</span>
                </Link>
              </div>

              {/* Shipping & Delivery Guarantee + Local City Selector */}
              <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200 text-xs text-gray-700 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    <i className="fa-solid fa-location-dot text-red-600" />
                    Ville de livraison :
                  </span>
                  <select
                    aria-label="Choisir la ville de livraison au Maroc"
                    value={activeCity.slug}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-900 focus:border-red-600 focus:outline-none cursor-pointer"
                  >
                    {moroccanCities.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}{c.isLocalShowroom ? ' (Showroom)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    <i className="fa-solid fa-truck-fast text-red-600" />
                    Livraison à {activeCity.name} :
                  </span>
                  {calculatedPrice > 2000 ? (
                    <span className="font-bold text-green-700">GRATUITE ({activeCity.deliveryTime})</span>
                  ) : (
                    <span className="font-bold text-gray-900">
                      {activeCity.slug === 'casablanca' ? '30 DH' : '45 DH'} • {activeCity.deliveryTime}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-gray-500">
                  {product.inStock
                    ? activeCity.isLocalShowroom
                      ? `Disponible au showroom de ${activeCity.name} ou livré express (${activeCity.deliveryTime}).`
                      : `Expédié depuis Casablanca vers ${activeCity.name} (${activeCity.deliveryTime}), paiement à la réception.`
                    : `Sur commande pour ${activeCity.name} — délai confirmé sur WhatsApp avant paiement.`}
                </div>
                <div className="pt-1.5 border-t border-gray-200 flex items-center justify-between gap-2 text-emerald-800 text-[11px] font-medium">
                  <span className="flex items-center gap-1.5">
                    <i className="fa-solid fa-box-open text-emerald-600 text-xs shrink-0" />
                    <span><strong>Paiement à la livraison</strong> &amp; vérification à réception.</span>
                  </span>
                  <Link
                    to={`/livraison-maroc/${activeCity.slug}`}
                    className="text-red-600 hover:text-red-700 font-bold underline shrink-0"
                  >
                    Guide {activeCity.name} →
                  </Link>
                </div>
              </div>

            </div>

            {/* Business Financing & Protection options */}
            <div className="border-t border-gray-100 pt-4 mt-4 text-xs text-gray-500 space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-gray-700 font-semibold">
                  <i className="fa-solid fa-shield-halved text-green-600" /> Garantie et SAV
                </span>
                <span className="text-gray-900 font-bold">Selon le produit</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-gray-700 font-semibold">
                  <i className="fa-solid fa-file-invoice-dollar text-blue-600" /> Facture Pro &amp; TVA Déductible
                </span>
                <span className="text-gray-900 font-bold">Disponible</span>
              </div>
            </div>

          </div>

        </div>

        {/* ── SIMILAR IN-STOCK ALTERNATIVES WHEN PRODUCT IS OUT OF STOCK ──── */}
        {!product.inStock && similarInStockAlternatives.length > 0 && (
          <div className="mt-8 bg-amber-50/70 rounded-2xl p-6 border border-amber-200 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-amber-950 flex items-center gap-2">
                  <i className="fa-solid fa-sparkles text-amber-600" />
                  <span>Indisponible actuellement — Produits similaires en stock</span>
                </h2>
                <p className="text-xs text-amber-800 mt-0.5">
                  Alternatives équivalentes disponibles immédiatement à Casablanca avec livraison 24h-48h au Maroc.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                En stock
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {similarInStockAlternatives.map((alt) => (
                <ProductCard
                  key={alt.id}
                  product={alt}
                  onProductClick={(id) => onProductClick?.(id)}
                  siteConfig={siteConfig}
                  addToCart={(p) => addToCart(p)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── FREQUENTLY BOUGHT TOGETHER / RECOMMENDED SETUP ────────────── */}
        {compatibleAccessories.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <i className="fa-solid fa-layer-group text-red-600" />
                  Complétez Votre Setup (Accessoires Compatibles)
                </h2>
                <p className="text-xs text-gray-500">
                  Sélectionnez les accessoires compatibles avec votre {product.name} pour les ajouter en un clic :
                </p>
              </div>
              {bundleTotalPrice > 2000 && (
                <span className="bg-green-100 text-green-800 text-xs font-black px-3 py-1 rounded-full border border-green-300">
                  <i className="fa-solid fa-truck-fast mr-1.5" />
                  Livraison GRATUITE incluse (&gt; 2 000 DH)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Visual Component Icons */}
              <div className="lg:col-span-8 flex flex-wrap items-center gap-3">
                {/* Main Camera */}
                <div className="w-20 h-20 bg-gray-50 rounded-xl border border-gray-200 p-2 flex items-center justify-center shrink-0">
                  <img src={currentImage} alt={product.name} className="max-w-full max-h-full object-contain" />
                </div>
                <span className="text-xl font-bold text-gray-400">+</span>

                {compatibleAccessories.map(acc => {
                  const isChecked = selectedBundleItems.includes(acc.id);
                  return (
                    <div
                      key={acc.id}
                      onClick={() => {
                        setSelectedBundleItems(prev =>
                          isChecked ? prev.filter(id => id !== acc.id) : [...prev, acc.id]
                        );
                      }}
                      className={`flex items-center gap-2 p-2 rounded-xl border cursor-pointer transition ${
                        isChecked ? 'border-green-600 bg-green-50/40' : 'border-gray-200 opacity-60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded text-green-600"
                      />
                      <div className="w-12 h-12 bg-white rounded-lg p-1 shrink-0 flex items-center justify-center">
                        <img src={acc.image} alt={acc.name} className="max-w-full max-h-full object-contain" />
                      </div>
                      <div className="text-xs">
                        <div className="font-bold text-gray-900 truncate max-w-[140px]">{acc.name}</div>
                        <div className="text-green-700 font-bold">{acc.price.toLocaleString('fr-FR')} DH</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Total Pack Price & Action */}
              <div className="lg:col-span-4 bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs text-gray-500">Prix Total du Pack ({selectedBundleItems.length + 1} articles) :</div>
                  <div className="text-2xl font-black text-gray-900">{bundleTotalPrice.toLocaleString('fr-FR')} DH</div>
                </div>
                <button
                  onClick={handleAddBundleToCart}
                  className="w-full py-2.5 bg-[#28a745] hover:bg-[#218838] text-white text-xs font-bold rounded-xl transition shadow-md"
                >
                  Ajouter le Pack Complet au Panier
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── 4-TAB DETAILED SECTION (PROSE HTML RENDERING) ───────────────── */}
        <div className="mt-8 bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm">
          
          {/* Tab Selector */}
          <div className="flex items-center gap-2 border-b border-gray-200 pb-3 mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'overview'
                  ? 'bg-black text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Aperçu Détaillé
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'specs'
                  ? 'bg-black text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Fiche Technique
            </button>
            <button
              onClick={() => setActiveTab('accessories')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'accessories'
                  ? 'bg-black text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Accessoires &amp; Rigging
            </button>
          </div>

          {/* TAB 1: OVERVIEW (CLEAN HTML RENDERING) */}
          {activeTab === 'overview' && (
            <div>
              {rawRichDesc ? (
                <div
                  className="prose prose-sm sm:prose max-w-none text-gray-700 leading-relaxed space-y-3 font-sans [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-gray-900 [&>h3]:mt-4 [&>h3]:mb-1 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:space-y-1 [&>p]:mb-2 [&>p>strong]:text-gray-900"
                  dangerouslySetInnerHTML={{ __html: rawRichDesc }}
                />
              ) : (
                <p className="text-gray-600 text-sm">{product.desc}</p>
              )}
            </div>
          )}

          {/* TAB 2: TECHNICAL SPECIFICATIONS */}
          {activeTab === 'specs' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <tbody>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="py-3 px-4 font-bold text-gray-900 w-1/3">Marque</th>
                    <td className="py-3 px-4 text-gray-700 font-semibold">{meta.brand}</td>
                  </tr>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 font-bold text-gray-900">Modèle</th>
                    <td className="py-3 px-4 text-gray-700">{product.name}</td>
                  </tr>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="py-3 px-4 font-bold text-gray-900">Catégorie</th>
                    <td className="py-3 px-4 text-gray-700 capitalize">{product.category}</td>
                  </tr>
                  {meta.mount && (
                    <tr className="border-b border-gray-200">
                      <th className="py-3 px-4 font-bold text-gray-900">Monture Optique</th>
                      <td className="py-3 px-4 text-gray-700">{meta.mount}</td>
                    </tr>
                  )}
                  {('filter_size' in meta ? meta.filter_size : meta.filter_diameter ? `${meta.filter_diameter}mm` : '') && (
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="py-3 px-4 font-bold text-gray-900">Diamètre Filtre</th>
                      <td className="py-3 px-4 text-gray-700">{'filter_size' in meta ? meta.filter_size : `${meta.filter_diameter}mm`}</td>
                    </tr>
                  )}
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 font-bold text-gray-900">Disponibilité</th>
                    <td className="py-3 px-4 text-green-700 font-bold">En Stock (Expédition 24h-48h Partout au Maroc)</td>
                  </tr>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="py-3 px-4 font-bold text-gray-900">Garantie</th>
                    <td className="py-3 px-4 text-gray-700">2 Ans Constructeur Officielle</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: ACCESSORIES GRID */}
          {activeTab === 'accessories' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {compatibleAccessories.map(acc => (
                <div key={acc.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between">
                  <div className="w-full aspect-square bg-white rounded-lg p-2 mb-3 flex items-center justify-center">
                    <img src={acc.image} alt={acc.name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900 mb-1 line-clamp-2">{acc.name}</div>
                    <div className="text-xs font-black text-green-700 mb-3">{acc.price.toLocaleString('fr-FR')} DH</div>
                  </div>
                  <button
                    onClick={() => {
                      addToCart(acc.id);
                      setAddedToast(true);
                      setTimeout(() => setAddedToast(false), 3000);
                    }}
                    className="w-full py-2 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-lg transition"
                  >
                    Ajouter au Panier
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* ── RELATED PRODUCTS ────────────────────────────────────────────── */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Produits Recommandés &amp; Similaires</h2>
              <Link to="/" className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1">
                <span>Voir Tout</span>
                <i className="fa-solid fa-arrow-right text-xs" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {deduplicateProductsByFamily(
                relatedProducts.filter((r) => {
                  if (!variantMeta) return true;
                  const rm = parseLensVariantMeta(r);
                  return !rm || rm.familyKey !== variantMeta.familyKey;
                }),
                products
              ).map(rel => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  currency={siteConfig.currency}
                  onSelect={(id) => {
                    navigate(`/product/${id}-${slugify(rel.name)}`);
                  }}
                  onAddToCart={(p) => addToCart(p.id)}
                  onDirectOrder={(p) => {
                    navigate(`/product/${p.id}-${slugify(p.name)}`);
                  }}
                />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Zero-Data-Loss WhatsApp Express Capture Modal */}
      <WhatsAppCaptureModal
        payload={waCapturePayload}
        onClose={() => setWaCapturePayload(null)}
      />
    </div>
  );
};

export default ProductDetailPage;
