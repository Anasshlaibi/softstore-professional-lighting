import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../App';
import { useCart } from '../src/context/CartContext';
import { slugify } from '../src/utils/catalogEngine';

interface GearShopPacksProps {
  products: Product[];
  onOpenProduct?: (id: number) => void;
  onOpenQuote?: () => void;
  currency?: string;
}

interface PackDefinition {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  subtitle: string;
  productIds: number[];
  freeGiftLabel: string;
  highlightImage: string;
  secondaryImage: string;
}

const PACK_DEFINITIONS: PackDefinition[] = [
  {
    id: 'pack-cinema-c50',
    tag: '🎬 Pack Cinéma Pro',
    tagColor: 'bg-red-600 text-white',
    title: 'GearShop Pack Cinéma Canon EOS C50',
    subtitle: 'Boîtier Canon EOS C50 + Cage SmallRig Kit C50 — prêt pour tournages pub & documentaires.',
    productIds: [6002, 6032],
    freeGiftLabel: '🎁 OFFERT : Carte Lexar Gold 256GB + Vanguard Case + Trépied National',
    highlightImage: '/images/promos/promo-canon-gifts.webp',
    secondaryImage: '/images/products/smallrig-cage-protege-camera-canon-eos-c50-kit.webp',
  },
  {
    id: 'pack-vlog-zve10',
    tag: '🎥 Pack Vlog & YouTube',
    tagColor: 'bg-indigo-600 text-white',
    title: 'GearShop Pack Créateur Sony ZV-E10 II',
    subtitle: 'Sony ZV-E10 Mark II Kit 16-50mm + Carte SD PNY 128Go Elite-X U3 4K.',
    productIds: [5111, 6028],
    freeGiftLabel: '🎁 OFFERT : Poignée Bluetooth Sony GP-VPT3 (jusqu’au 31/12)',
    highlightImage: '/images/promos/promo-sony-creators.webp',
    secondaryImage: '/images/products/sony-zv-e10-mark-ii-kit-objectif-16-50mm.webp',
  },
  {
    id: 'pack-nikon-z50ii',
    tag: '🎒 Pack Hybride Nikon',
    tagColor: 'bg-amber-600 text-white',
    title: 'GearShop Pack Nikon Z50 II + Sac Gaston Luga',
    subtitle: 'Nikon Z50 II Kit 16-50mm VR + Carte SD PNY 128Go Elite-X U3 4K.',
    productIds: [5095, 6028],
    freeGiftLabel: '🎁 OFFERT : Sac Premium Nikon Gaston Luga (jusqu’au 31/12)',
    highlightImage: '/images/promos/promo-nikon-z50ii-gift.webp',
    secondaryImage: '/images/products/nikon-z50-ii-kit-objectif-nikkor-z-dx-16-50mm-vr-2.webp',
  },
  {
    id: 'pack-atomos-occasion',
    tag: '🔥 Occasion Certifiée',
    tagColor: 'bg-emerald-600 text-white',
    title: 'Atomos Ninja V 5" 4K HDR (Moniteur + Câble + Chargeur + Batterie)',
    subtitle: 'Moniteur-Enregistreur 5" 4K HDR 1000 nits d’occasion testé à Casablanca — livré avec câble HDMI, batterie et chargeur.',
    productIds: [15],
    freeGiftLabel: '✅ Testé à Casablanca • Économisez 3 700 DH (-44%)',
    highlightImage: '/images/promos/promo-atomos-ninja-v-4900.webp',
    secondaryImage: '/images/products/atomos-ninja-v-occasion-camera.jpg',
  },
];

const GearShopPacks: React.FC<GearShopPacksProps> = ({
  products,
  onOpenProduct,
  onOpenQuote,
  currency = 'DH',
}) => {
  const { addToCart } = useCart();
  const [addedPackId, setAddedPackId] = useState<string | null>(null);

  const resolvedPacks = useMemo(() => {
    const byId = new Map<number, Product>(products.map((p) => [p.id, p]));
    return PACK_DEFINITIONS.map((def) => {
      const items: Product[] = def.productIds
        .map((id) => byId.get(id))
        .filter((p): p is Product => Boolean(p && p.inStock !== false));
      const totalPrice = items.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
      const totalOldPrice = items.reduce(
        (sum, p) => sum + Math.max(Number(p.oldPrice) || 0, Number(p.price) || 0),
        0
      );
      return { def, items, totalPrice, totalOldPrice };
    }).filter((pack) => pack.items.length > 0);
  }, [products]);

  if (resolvedPacks.length === 0) return null;

  const handleAddPack = (packId: string, items: Product[]) => {
    items.forEach((p) => addToCart(p.id));
    setAddedPackId(packId);
    window.setTimeout(() => setAddedPackId(null), 2500);
  };

  return (
    <section
      id="gearshop-packs"
      aria-label="GearShop Packs Photo et Vidéo Maroc"
      className="py-12 md:py-16 bg-slate-50 border-b border-gray-200"
    >
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2">
              <i className="fa-solid fa-boxes-stacked" />
              GearShop Packs • Prêts à Tourner
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Nos Packs Photo &amp; Cinéma Sélectionnés au Maroc
            </h2>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Des configurations 100% compatibles testées par nos experts avec accessoires officiels offerts, livraison 24h-48h et facture ICE.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/comparatif-maroc"
              className="px-4 py-2 rounded-xl bg-white border border-gray-300 hover:border-gray-900 text-gray-900 text-xs font-bold transition"
            >
              Comparer tous les Kits →
            </Link>
            {onOpenQuote && (
              <button
                type="button"
                onClick={onOpenQuote}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition cursor-pointer"
              >
                Demander un Devis Pack (ICE)
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {resolvedPacks.map(({ def, items, totalPrice, totalOldPrice }) => {
            const primary = items[0];
            const savings = totalOldPrice > totalPrice ? totalOldPrice - totalPrice : 0;
            const isAdded = addedPackId === def.id;

            return (
              <article
                key={def.id}
                className="bg-white rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-lg transition flex flex-col justify-between overflow-hidden"
              >
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full whitespace-nowrap ${def.tagColor}`}>
                      {def.tag}
                    </span>
                    {savings > 0 && (
                      <span className="text-[11px] font-black text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                        -{savings.toLocaleString('fr-FR')} {currency}
                      </span>
                    )}
                  </div>

                  {/* Dual Visual Preview */}
                  <div
                    onClick={() => onOpenProduct?.(primary.id)}
                    className="grid grid-cols-2 gap-2 mb-3 cursor-pointer"
                  >
                    <div className="bg-gray-50 rounded-xl p-2 h-28 flex items-center justify-center border border-gray-100">
                      <img
                        src={def.highlightImage}
                        alt={def.title}
                        loading="lazy"
                        className="max-h-24 object-contain hover:scale-105 transition"
                      />
                    </div>
                    <div className="bg-gray-50 rounded-xl p-2 h-28 flex items-center justify-center border border-gray-100">
                      <img
                        src={def.secondaryImage}
                        alt={`${def.title} accessoire inclus`}
                        loading="lazy"
                        className="max-h-24 object-contain hover:scale-105 transition"
                      />
                    </div>
                  </div>

                  <Link
                    to={`/product/${primary.id}-${slugify(primary.name)}`}
                    className="text-sm font-extrabold text-gray-900 hover:text-red-600 transition leading-snug block mb-1.5"
                  >
                    {def.title}
                  </Link>
                  <p className="text-xs text-gray-600 leading-relaxed mb-3">
                    {def.subtitle}
                  </p>

                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-2 text-[11px] font-bold text-amber-950 leading-snug mb-3">
                    {def.freeGiftLabel}
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50/60">
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-xl font-black text-gray-900">
                      {totalPrice.toLocaleString('fr-FR')} {currency}
                    </span>
                    {savings > 0 && (
                      <span className="text-xs text-gray-400 line-through font-medium">
                        {totalOldPrice.toLocaleString('fr-FR')} {currency}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddPack(def.id, items)}
                    className={`w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wide transition cursor-pointer ${
                      isAdded
                        ? 'bg-green-600 text-white'
                        : 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
                    }`}
                  >
                    {isAdded
                      ? '✓ Ajouté au panier !'
                      : items.length > 1
                      ? 'Ajouter le Pack au Panier'
                      : 'Ajouter au Panier'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GearShopPacks;
