import React from 'react';
import { Helmet } from 'react-helmet-async';
import HubSpotFormEmbed from '../components/HubSpotFormEmbed';

const LocalStoreCasablanca: React.FC = () => {
  return (
    <div className="pt-24 pb-16 bg-white dark:bg-gray-900 min-h-screen">
      <Helmet>
        <title>Boutique Photo &amp; Vidéo Casablanca — Livraison Express | GearShop</title>
        <meta
          name="description"
          content="GearShop Maroc, boutique en ligne spécialisée photo et vidéo basée à Casablanca. Livraison express 24h à Casablanca et 24h-48h partout au Maroc, garantie 1 an."
        />
        <meta
          name="keywords"
          content="boutique materiel photo casablanca, revendeur 7artisans maroc, achat objectif casablanca, gearshop maroc, livraison materiel video casablanca"
        />
        <link rel="canonical" href="https://www.gearshop.ma/magasin-casablanca" />
      </Helmet>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 bg-red-600/10 text-red-600 dark:text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            <i className="fa-solid fa-truck-fast"></i> Boutique en Ligne · Basée à Casablanca
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-5">
            GearShop Casablanca &amp; Livraison Partout au Maroc
          </h1>
          <p className="text-base md:text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Boutique en ligne 100% dédiée aux photographes, vidéastes et créateurs de contenu au Maroc. Commandez en ligne et recevez votre matériel à Casablanca sous 24h ou partout au Maroc sous 24h à 48h.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Verified Online Contact & Delivery */}
          <div className="lg:col-span-5 space-y-6 bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white border-b pb-3 dark:border-gray-700">
              Service Client &amp; Livraison
            </h2>

            <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
              <i className="fa-solid fa-truck-fast mt-1 w-5 text-red-600 dark:text-red-400"></i>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Zone d&apos;expédition :</p>
                <p className="text-sm">Boutique en ligne basée à Casablanca · Livraison Express 24h Casablanca et 24h-48h dans tout le Maroc.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
              <i className="fa-brands fa-whatsapp mt-1 w-5 text-emerald-600"></i>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">WhatsApp / Téléphone :</p>
                <a
                  href="https://wa.me/212724664656"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-emerald-600 hover:underline"
                >
                  +212 724 664 656
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
              <i className="fa-solid fa-envelope mt-1 w-5 text-red-600 dark:text-red-400"></i>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Email :</p>
                <a href="mailto:contact@gearshop.ma" className="text-sm hover:underline">
                  contact@gearshop.ma
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
              <i className="fa-solid fa-shield-halved mt-1 w-5 text-red-600 dark:text-red-400"></i>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Engagements GearShop :</p>
                <p className="text-sm">Paiement à la livraison (Cash on Delivery), garantie constructeur 1 an et facture avec ICE pour les entreprises.</p>
              </div>
            </div>

            <div className="pt-4 border-t dark:border-gray-700">
              <a
                href="https://wa.me/212724664656?text=Bonjour%20GearShop%2C%20j%27ai%20besoin%20d%27un%20conseil%20technique."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
              >
                <i className="fa-brands fa-whatsapp text-base"></i>
                Conseil &amp; Devis sur WhatsApp
              </a>
            </div>
          </div>

          {/* Right: HubSpot Welcome -10% & Early Access CTA */}
          <section className="lg:col-span-7 bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="bg-red-600 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wide">
                Offre Bienvenue -10%
              </span>
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Accès arrivages en avant-première
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Débloquez -10% sur votre première commande GearShop !
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
              Laissez vos coordonnées ci-dessous pour recevoir votre code promo immédiatement par e-mail et accéder en priorité à nos nouveaux arrivages photo &amp; vidéo.
            </p>
            <HubSpotFormEmbed minHeight={480} />
          </section>
        </div>
      </div>
    </div>
  );
};

export default LocalStoreCasablanca;
