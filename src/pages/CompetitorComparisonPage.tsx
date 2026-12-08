import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Product } from '../../App';
import { useCart } from '../context/CartContext';

interface CompetitorComparisonPageProps {
  products: Product[];
  onProductClick: (id: number) => void;
  onOpenQuote?: () => void;
  siteConfig?: { currency?: string; phone?: string };
}

type KitProfileId = 'studio-youtube' | 'cinema-clip' | 'wedding-portrait' | 'ecommerce-product' | 'mobile-vlog';

interface KitProfile {
  id: KitProfileId;
  label: string;
  subtitle: string;
  recommendedPower: string;
  keywords: string[];
  preferredCategories: string[];
}

const KIT_PROFILES: KitProfile[] = [
  {
    id: 'studio-youtube',
    label: 'Studio YouTube & Podcast',
    subtitle: 'Lumière principale COB bi-colore, diffusion douce et éclairage d’accent RGB.',
    recommendedPower: '150W – 350W COB + LED RGB',
    keywords: ['ym 350', '350', 'studio', 'softbox', 'rgb', 'yb-300r', 'led', 'cob'],
    preferredCategories: ['studio', 'portable', 'eclairage-studio', 'eclairage-portable'],
  },
  {
    id: 'cinema-clip',
    label: 'Cinéma & Clip Musical',
    subtitle: 'Optiques cinéma T2.0, filtres Black Mist / VND et projecteur puissant de plateau.',
    recommendedPower: '300W+ COB + Optiques T2.0 + Black Mist',
    keywords: ['t2.0', 't2.1', 'cine', 'black mist', 'vnd', 'ym 350', 'studio', 'fx3'],
    preferredCategories: ['cinelenses', 'lenses', 'filtres', 'studio'],
  },
  {
    id: 'wedding-portrait',
    label: 'Mariage & Portrait Pro',
    subtitle: 'Focale fixe lumineuse F1.4 / F1.8, torche LED nomade sur batterie et filtres optiques.',
    recommendedPower: 'LED Portable NP-F + Optique F1.4 / F1.8',
    keywords: ['50mm', '85mm', '35mm', 'portable', 'yb-300r', 'f1.8', 'f1.4', 'battery'],
    preferredCategories: ['lenses', 'portable', 'accessories'],
  },
  {
    id: 'ecommerce-product',
    label: 'Photo Produit & Packshot',
    subtitle: 'Éclairage continu CRI 95+ sans scintillement, modeleurs et trépieds stables.',
    recommendedPower: 'Bi-Color 5600K CRI 95+ + Trépied',
    keywords: ['studio', 'softbox', 'cri', 'ym', 'stand', 'pied', 'trépied', 'light'],
    preferredCategories: ['studio', 'accessories', 'portable'],
  },
  {
    id: 'mobile-vlog',
    label: 'Vlog & Création Nomade',
    subtitle: 'Éclairage compact de poche, stabilisation et filtres rapides pour tournages extérieurs.',
    recommendedPower: 'Torche LED Compacte 25W–60W + Filtre ND',
    keywords: ['portable', 'pocket', 'osmo', 'dji', 'mini', 'rgb', 'nd', 'vlog'],
    preferredCategories: ['portable', 'filtres', 'accessories'],
  },
];

const COMPARISON_ROWS = [
  {
    criterion: 'Tarifs & Origine Produits',
    gearshop: 'Importateur direct (prix transparents en MAD, 100% neuf et original)',
    resellers: 'Marges intermédiaires élevées, prix souvent sur demande',
    marketplaces: 'Origine incertaine, imports parallèles sans traçabilité',
  },
  {
    criterion: 'Garantie & SAV au Maroc',
    gearshop: 'Garantie officielle 1 an gérée localement à Casablanca',
    resellers: 'Garantie limitée ou renvoi fournisseur long',
    marketplaces: 'Aucune garantie ni recours après achat',
  },
  {
    criterion: 'Facture Officielle SARL & ICE (B2B / INDH)',
    gearshop: 'Devis cacheté + Facture conforme ICE/RC/IF immédiate',
    resellers: 'Délais de facturation longs ou supplément TVA imprévu',
    marketplaces: 'Pas de facture entreprise conforme',
  },
  {
    criterion: 'Paiement à la Livraison (COD)',
    gearshop: 'Paiement en espèces à réception avec vérification du colis',
    resellers: 'Acompte bancaire souvent exigé avant expédition',
    marketplaces: 'Risque élevé sans preuve d’achat ni suivi',
  },
  {
    criterion: 'Délais de Livraison au Maroc',
    gearshop: 'Jour même / 24h à Casablanca, 24h-48h dans tout le Maroc (gratuite > 2000 DH)',
    resellers: '3 à 7 jours ouvrés selon disponibilité',
    marketplaces: 'Aléatoire, sans suivi structuré',
  },
  {
    criterion: 'Conseil Technique & Compatibilité',
    gearshop: 'Assistant interactif Monture & Filtre + experts WhatsApp 7j/7',
    resellers: 'Fiches techniques incomplètes sans outil de compatibilité',
    marketplaces: 'Aucun accompagnement technique',
  },
];

const PAGE_FAQS = [
  {
    q: 'Pourquoi les prix GearShop Maroc sont-ils plus compétitifs que les boutiques classiques ?',
    a: 'En tant qu’importateur direct et distributeur officiel à Casablanca (éclairage studio LED, 7Artisans, K&F Concept, accessoires pro), GearShop supprime les intermédiaires tout en maintenant une garantie locale de 1 an.',
  },
  {
    q: 'Puis-je obtenir un devis officiel avec ICE pour une société, une agence ou un projet INDH ?',
    a: 'Oui. Chaque panier ou demande de devis génère un document officiel VERDANOVE SARL complet (ICE, RC, IF, TVA) prêt pour vos bons de commande, marchés publics ou dossiers de financement INDH.',
  },
  {
    q: 'Livrez-vous en dehors de Casablanca avec paiement à la livraison ?',
    a: 'Oui, nous expédions en 24h à 48h vers Rabat, Marrakech, Tanger, Fès, Agadir, Meknès, Oujda, Tétouan, Ouarzazate et toutes les villes du Maroc, avec paiement à la livraison ou virement bancaire.',
  },
];

export const CompetitorComparisonPage: React.FC<CompetitorComparisonPageProps> = ({
  products,
  onProductClick,
  onOpenQuote,
  siteConfig,
}) => {
  const { addToCart } = useCart();
  const [selectedProfile, setSelectedProfile] = useState<KitProfileId>('studio-youtube');
  const [addedKit, setAddedKit] = useState(false);

  const currency = siteConfig?.currency || 'DH';
  const baseUrl = 'https://www.gearshop.ma';
  const canonicalUrl = `${baseUrl}/comparatif-maroc`;

  const activeProfile = useMemo(
    () => KIT_PROFILES.find((k) => k.id === selectedProfile) || KIT_PROFILES[0],
    [selectedProfile]
  );

  const recommendedKit = useMemo(() => {
    const scored = products
      .filter((p) => p.inStock !== false)
      .map((p) => {
        const haystack = `${p.name} ${p.category} ${p.desc || ''}`.toLowerCase();
        let score = 0;
        for (const kw of activeProfile.keywords) {
          if (haystack.includes(kw)) score += 3;
        }
        if (activeProfile.preferredCategories.includes(String(p.category || '').toLowerCase())) {
          score += 2;
        }
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score);

    const top = scored.filter((s) => s.score > 0).slice(0, 3).map((s) => s.product);
    return top.length > 0 ? top : products.slice(0, 3);
  }, [products, activeProfile]);

  const kitTotal = useMemo(
    () => recommendedKit.reduce((sum, item) => sum + (Number(item.price) || 0), 0),
    [recommendedKit]
  );

  const handleAddEntireKit = () => {
    recommendedKit.forEach((item) => addToCart(item.id));
    setAddedKit(true);
    setTimeout(() => setAddedKit(false), 2600);
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Comparatif & Guide d’Achat Maroc', item: canonicalUrl },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PAGE_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Comment choisir son matériel photo et éclairage studio au Maroc au meilleur prix',
    description:
      'Méthode en 3 étapes pour comparer les garanties locales, vérifier la compatibilité optique et commander au meilleur prix en dirhams au Maroc.',
    step: [
      {
        '@type': 'HowToStep',
        name: 'Définir le besoin principal',
        text: 'Choisissez entre Studio YouTube/Podcast, Cinéma/Clip, Mariage, Packshot Produit ou Vlog Nomade.',
      },
      {
        '@type': 'HowToStep',
        name: 'Vérifier la compatibilité monture et diamètre filtre',
        text: 'Utilisez l’assistant de compatibilité GearShop pour confirmer la monture boîtier et le diamètre mm.',
      },
      {
        '@type': 'HowToStep',
        name: 'Exiger garantie 1 an locale et facture officielle',
        text: 'Commandez avec paiement à la livraison ou demandez un devis cacheté avec ICE pour les projets B2B et INDH.',
      },
    ],
  };

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen py-8 sm:py-12">
      <Helmet>
        <title>Meilleur Site Matériel Photo &amp; Éclairage Studio au Maroc | Comparatif GearShop</title>
        <meta
          name="description"
          content="Comparez prix, garantie locale Casablanca, livraison 24h et facturation ICE (B2B/INDH) pour l'achat d'éclairage studio LED, caméras et objectifs au Maroc."
        />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Comparatif Matériel Photo, Vidéo &amp; Éclairage Studio au Maroc | GearShop"
        />
        <meta
          property="og:description"
          content="Importateur direct Casablanca : comparez prix, garantie 1 an locale, devis officiels ICE et kits studio recommandés."
        />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={`${baseUrl}/banner_7artisans.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>
      </Helmet>

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="Fil d'Ariane" className="text-xs text-gray-500 flex items-center gap-2">
          <Link to="/" className="hover:text-red-600 transition">
            Accueil
          </Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-white font-semibold">
            Comparatif &amp; Guide d’Achat Maroc
          </span>
        </nav>

        {/* Hero Header */}
        <header className="bg-gradient-to-br from-gray-950 via-gray-900 to-red-950 text-white rounded-3xl p-7 sm:p-10 shadow-xl">
          <div className="max-w-3xl space-y-4">
            <span className="inline-block text-[11px] font-black uppercase tracking-[0.22em] text-red-400">
              COMPARATIF TRANSPARENT • CASABLANCA &amp; MAROC
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Où Acheter son Éclairage Studio, Objectifs &amp; Caméras au Maroc au Meilleur Rapport Qualité/Prix ?
            </h1>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Avant d’investir dans un projecteur LED COB, un objectif 7Artisans ou un boîtier pro au Maroc,
              comparez les garanties réelles, les délais de livraison, la facturation entreprise (ICE/INDH)
              et configurez votre kit clé en main en quelques secondes.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#kit-configurator"
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-xl transition"
              >
                Configurer mon Kit Studio
              </a>
              <Link
                to="/compatibilite"
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl transition"
              >
                Vérifier Compatibilité Caméra
              </Link>
              {onOpenQuote && (
                <button
                  type="button"
                  onClick={onOpenQuote}
                  className="px-5 py-2.5 bg-white text-gray-950 hover:bg-gray-100 font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer"
                >
                  Demander un Devis Officiel (ICE)
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Side-by-Side Comparison Matrix */}
        <section aria-labelledby="comparison-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-red-600">
                AVANTAGES VÉRIFIÉS
              </p>
              <h2 id="comparison-heading" className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
                GearShop Maroc vs Revendeurs Classiques vs Marketplaces
              </h2>
            </div>
            <span className="text-xs text-gray-500">
              Mis à jour pour le marché audiovisuel marocain (2026)
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-950 text-white">
                  <th className="p-4 font-bold">Critère d’Achat</th>
                  <th className="p-4 font-black bg-red-700 text-white">
                    GearShop Maroc (Importateur Direct)
                  </th>
                  <th className="p-4 font-bold text-gray-300">Revendeurs Classiques</th>
                  <th className="p-4 font-bold text-gray-300">Marketplaces / Annonces</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion} className="bg-white dark:bg-gray-900">
                    <td className="p-4 font-bold text-gray-900 dark:text-white">{row.criterion}</td>
                    <td className="p-4 bg-red-50/60 dark:bg-red-950/20 font-semibold text-gray-900 dark:text-gray-100">
                      <span className="text-emerald-600 mr-1.5 font-black">✓</span>
                      {row.gearshop}
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{row.resellers}</td>
                    <td className="p-4 text-gray-500 dark:text-gray-500">{row.marketplaces}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Interactive Studio & Creator Kit Recommender */}
        <section
          id="kit-configurator"
          aria-labelledby="kit-heading"
          className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-200 dark:border-gray-800 space-y-6"
        >
          <div className="space-y-2">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-red-600">
              CONFIGURATEUR RAPIDE • STOCK RÉEL MAROC
            </p>
            <h2 id="kit-heading" className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              Recommandation de Kit Éclairage &amp; Optiques selon Votre Projet
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Sélectionnez votre usage principal pour afficher une configuration prête à tourner avec prix en Dirhams.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {KIT_PROFILES.map((profile) => {
              const isActive = profile.id === selectedProfile;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setSelectedProfile(profile.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
                    isActive
                      ? 'bg-red-600 text-white border-red-600 shadow-sm'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-red-400'
                  }`}
                >
                  {profile.label}
                </button>
              );
            })}
          </div>

          <div className="bg-white dark:bg-gray-950 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-black text-red-600 uppercase tracking-wider">
                Spécification conseillée : {activeProfile.recommendedPower}
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">{activeProfile.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-right">
                <div className="text-[11px] text-gray-500 uppercase font-bold">Total Estimé du Kit</div>
                <div className="text-xl font-black text-gray-900 dark:text-white">
                  {kitTotal.toLocaleString('fr-MA')} {currency}
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddEntireKit}
                className="px-5 py-3 bg-gray-950 hover:bg-red-600 text-white text-xs font-black uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                {addedKit ? '✓ Kit ajouté au panier' : 'Ajouter le Kit au Panier'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedKit.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex flex-col justify-between gap-4 hover:border-red-400 transition"
              >
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => onProductClick(item.id)}
                    className="w-full aspect-[4/3] bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden flex items-center justify-center p-3 cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={`${item.name} — Prix Maroc GearShop`}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  </button>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2 mt-0.5">
                      {item.name}
                    </h3>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                  <span className="text-base font-black text-red-600">
                    {Number(item.price || 0).toLocaleString('fr-MA')} {currency}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onProductClick(item.id)}
                      className="px-3 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 rounded-lg cursor-pointer"
                    >
                      Détails
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(item.id)}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                    >
                      + Panier
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bilingual Arabic/French Moroccan SEO Summary */}
        <section
          dir="rtl"
          lang="ar-MA"
          className="bg-gray-950 text-white rounded-3xl p-6 sm:p-8 space-y-3 border border-gray-800"
        >
          <p className="text-xs font-bold text-red-400">
            معدات التصوير الاحترافي وإضاءة الاستوديو في المغرب — الدار البيضاء
          </p>
          <h2 className="text-xl sm:text-2xl font-black">
            لماذا يختار المصورون وصناع المحتوى متجر GearShop المغرب؟
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            يوفر متجر GearShop بالدار البيضاء أحدث معدات التصوير الفوتوغرافي والفيديو وإضاءة الاستوديو LED
            والعدسات الاحترافية (7Artisans, Sony, Canon, Nikon, K&amp;F Concept, DJI, Godox) بأثمنة مناسبة
            مباشرة من المستورد مع ضمان محلي لمدة سنة، فواتير رسمية للشركات ومشاريع المبادرة الوطنية (INDH)،
            وتوصيل سريع خلال 24 إلى 48 ساعة إلى جميع المدن المغربية مع الدفع عند الاستلام.
          </p>
        </section>

        {/* FAQ Section */}
        <section aria-labelledby="compare-faq-heading" className="space-y-4">
          <h2 id="compare-faq-heading" className="text-xl font-black text-gray-900 dark:text-white">
            Questions Fréquentes sur les Prix, Garanties &amp; Devis B2B au Maroc
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PAGE_FAQS.map((item) => (
              <div
                key={item.q}
                className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-2"
              >
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{item.q}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal SEO Hub Links */}
        <section className="border-t border-gray-200 dark:border-gray-800 pt-8 flex flex-wrap gap-2.5 text-xs font-bold">
          <Link to="/categorie/eclairage-studio" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Éclairage Studio LED Maroc
          </Link>
          <Link to="/categorie/objectifs" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Objectifs Photo &amp; Cinéma
          </Link>
          <Link to="/categorie/filtres" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Filtres K&amp;F Concept
          </Link>
          <Link to="/camera-maroc" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Caméras &amp; Boîtiers Maroc
          </Link>
          <Link to="/blog" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Blog &amp; Guides Techniques
          </Link>
          <Link to="/livraison-maroc/casablanca" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Boutique &amp; Livraison Casablanca
          </Link>
          <Link to="/livraison-maroc/rabat" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Livraison Rabat 24h
          </Link>
          <Link to="/livraison-maroc/marrakech" className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-red-600 hover:text-white rounded-xl transition">
            Livraison Marrakech 24h-48h
          </Link>
        </section>
      </div>
    </div>
  );
};

export default CompetitorComparisonPage;
