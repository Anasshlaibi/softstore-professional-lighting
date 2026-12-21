import React, { useState } from 'react';
import { trackWhatsAppLead, trackSelectItem } from '../src/services/googleAnalytics';
import { Link } from 'react-router-dom';
import { Product } from '../App';
import { slugify } from '../src/utils/catalogEngine';
import { getProductGiftPromo } from '../src/data/yearEndPromos';

interface ProductCardProps {
  product: Product;
  onProductClick?: (id: number) => void;
  siteConfig?: { currency?: string; phone?: string };
  openWhatsappReserve?: (productName: string, productId?: number) => void;
  generateStars?: (rating: number) => React.ReactNode[];
  addToCart?: (productId: number) => void;
  currency?: string;
  onSelect?: (id: number) => void;
  onAddToCart?: (p: Product) => void;
  onDirectOrder?: (p: Product) => void;
}

const defaultGenerateStars = (rating: number) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <i
        key={i}
        className={`fa-solid fa-star ${
          i <= rating ? 'text-amber-400' : 'text-gray-200'
        }`}
      />
    );
  }
  return stars;
};

const ProductCard: React.FC<ProductCardProps> = React.memo(
  ({
    product,
    onProductClick,
    siteConfig = { currency: 'DH', phone: '+212724664656' },
    openWhatsappReserve,
    generateStars = defaultGenerateStars,
    addToCart,
    currency,
    onSelect,
  }) => {
    const [isHovered, setIsHovered] = useState(false);
    const activeCurrency = currency || siteConfig?.currency || 'DH';
    const activePhone = siteConfig?.phone || '+212724664656';
    const secondaryImage = Array.isArray(product.gallery)
      ? product.gallery.find((img) => img && img !== product.image)
      : undefined;
    const handleClick = (id: number) => {
      trackSelectItem({
        item_id: String(product.id),
        item_name: product.name,
        item_category: product.category || 'Photo & Vidéo',
        item_brand: product.brand || 'GearShop',
        price: product.price || 0,
        quantity: 1,
      });
      if (onProductClick) onProductClick(id);
      else if (onSelect) onSelect(id);
    };
    const handleReserve = () => {
      trackWhatsAppLead({
        source: 'product_card_reserve',
        itemId: product.id,
        itemName: product.name,
        value: product.price,
      });
      if (openWhatsappReserve) {
        openWhatsappReserve(product.name, product.id);
      } else {
        const phoneClean = activePhone.replace('+212', '212').replace(/[^0-9]/g, '');
        const productUrl = `https://www.gearshop.ma/product/${product.id}-${slugify(product.name)}`;
        const msg = `Bonjour GearShop Maroc,\n\nJe souhaite réserver le produit suivant :\n📦 *${product.name}*\n🔗 *Lien produit :* ${productUrl}\n\nPouvez-vous me confirmer le prix et le délai de livraison ?`;
        window.open(`https://wa.me/${phoneClean}?text=${encodeURIComponent(msg)}`, '_blank');
      }
    };
    const handleAddToCart = (e: React.MouseEvent, id: number) => {
      e.stopPropagation();
      if (addToCart) addToCart(id);
    };

    const discount =
      product.oldPrice && product.oldPrice > product.price
        ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
        : 0;

    return (
      <div
        className="rounded-2xl overflow-hidden group relative flex flex-col h-full bg-white cursor-pointer border border-gray-200/80 hover:border-red-500/50 hover:shadow-xl transition-all duration-300"
        onClick={() => handleClick(product.id)}
        onMouseEnter={() => { if (secondaryImage) setIsHovered(true); }}
      >
        {/* Badges Top Bar */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-20 pointer-events-none">
          <div className="flex flex-col gap-1 items-start">
            {discount > 0 && (
              <span className="bg-red-600 text-white text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-sm">
                -{discount}%
              </span>
            )}
            {!product.inStock && (
              <span className="bg-amber-500 text-white text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-sm">
                Sur Commande
              </span>
            )}
            {product.inStock && product.isPreorder && (
              <span className="bg-blue-600 text-white text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-sm">
                Sur Commande
              </span>
            )}
            {product.rentPrice && product.rentPrice > 0 && (
              <span className="bg-gray-800 text-white text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-1">
                <i className="fa-solid fa-calendar-check text-[8px]" /> Location
              </span>
            )}
          </div>

          {/* Video Icon or Wishlist Icon */}
          {product.video ? (
            <span className="bg-black/60 backdrop-blur text-white w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] shadow-sm">
              <i className="fa-solid fa-play" />
            </span>
          ) : (
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/80 backdrop-blur text-gray-400 hover:text-red-600 flex items-center justify-center text-[10px] shadow-sm transition">
              <i className="fa-regular fa-heart" />
            </span>
          )}
        </div>

        {/* Product Image Area */}
        <div className="w-full aspect-square bg-gray-50/60 flex items-center justify-center p-3 sm:p-5 relative overflow-hidden group-hover:bg-red-50/20 transition-colors duration-500">
          <img
            src={product.image}
            alt={`${product.name} - GearShop Maroc`}
            title={`${product.name} - GearShop Maroc`}
            className={`max-w-full max-h-full object-contain relative z-10 transition-all duration-500 group-hover:scale-105 drop-shadow-sm ${
              secondaryImage ? 'group-hover:opacity-0' : ''
            } ${!product.inStock ? 'grayscale opacity-75' : ''}`}
            loading="lazy"
            decoding="async"
            width={300}
            height={300}
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              // Prevent infinite loop if placeholder itself fails
              img.onerror = null;
              img.src = '/images/placeholder-unavailable.svg';
              img.alt = 'Image non disponible';
            }}
          />
          {secondaryImage && isHovered && (
            <img
              src={secondaryImage}
              alt={`${product.name} - Vue 2 - GearShop Maroc`}
              className={`max-w-full max-h-full object-contain absolute inset-0 m-auto p-3 sm:p-5 z-10 opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 drop-shadow-sm ${
                !product.inStock ? 'grayscale opacity-75' : ''
              }`}
              loading="lazy"
              decoding="async"
              width={300}
              height={300}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          )}
        </div>

        {/* Product Info & Action Section */}
        <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between bg-white">
          <div>
            {/* Category / Brand & Stars */}
            <div className="flex items-center justify-between mb-1 text-[10px]">
              <span className="font-black text-red-600 uppercase tracking-wider truncate max-w-[60%]">
                {product.category}
              </span>
              <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                <i className="fa-solid fa-star text-[9px]" />
                <span>{product.stars || 5}</span>
              </div>
            </div>

            {/* Title as direct semantic Link */}
            <Link
              to={`/product/${product.id}-${slugify(product.name)}`}
              onClick={(e) => {
                e.stopPropagation();
                handleClick(product.id);
              }}
              className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 leading-snug mb-1.5 hover:text-red-600 transition-colors block"
            >
              {product.name}
            </Link>
            {product.variantCount && product.variantCount > 1 && (
              <div className="mb-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold leading-tight max-w-full">
                <i className="fa-solid fa-layer-group text-[9px] text-red-600 shrink-0" />
                <span className="truncate">
                  {product.variantCount} montures{product.availableMounts?.length ? ` · ${product.availableMounts.slice(0, 3).join(', ')}${product.availableMounts.length > 3 ? '…' : ''}` : ''}
                </span>
              </div>
            )}
            {(() => {
              const giftPromo = getProductGiftPromo(product.id);
              if (!giftPromo || !product.inStock) return null;
              return (
                <div className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-extrabold leading-tight">
                  <span className="truncate">{giftPromo.badgeShort}</span>
                </div>
              );
            })()}
          </div>

          {/* Pricing & CTA Button */}
          <div className="pt-2 border-t border-gray-100 flex items-end justify-between gap-1 mt-auto">
            <div className="flex flex-col min-w-0">
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="text-xs sm:text-base font-black text-gray-900 tracking-tight">
                  {product.price > 0 ? (
                    <>
                      {product.price.toLocaleString('fr-MA')}{' '}
                      <span className="text-[9px] sm:text-xs font-bold text-gray-500">{activeCurrency}</span>
                    </>
                  ) : (
                    <span className="text-gray-400 text-xs font-medium">Sur devis</span>
                  )}
                </span>
              </div>

              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-[10px] sm:text-xs text-gray-600 line-through font-medium leading-none">
                  {product.oldPrice.toLocaleString('fr-MA')} {activeCurrency}
                </span>
              )}
            </div>

            {/* Circular CTA Button */}
            <button
              type="button"
              className="w-11 h-11 rounded-xl bg-red-600 hover:bg-red-700 active:scale-90 text-white flex items-center justify-center shadow-md shadow-red-600/25 transition cursor-pointer shrink-0 min-h-[44px] min-w-[44px]"
              onClick={(e) => {
                e.stopPropagation();
                if (!product.inStock) {
                  handleReserve();
                } else {
                  handleAddToCart(e, product.id);
                }
              }}
              aria-label={`Ajouter ${product.name} au panier`}
            >
              {!product.inStock ? (
                <i className="fa-brands fa-whatsapp text-xs" />
              ) : (
                <i className="fa-solid fa-plus text-xs" />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }
);

export default ProductCard;
