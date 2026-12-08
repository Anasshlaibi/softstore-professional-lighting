import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  createSupportTicket,
  lookupSupportTicket,
  SupportTicket,
} from '../services/crmService';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  open: { label: 'Ouvert — Pris en charge', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  in_progress: { label: 'En cours d’analyse SAV', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  waiting_client: { label: 'En attente de votre retour', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  resolved: { label: 'Résolu', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  closed: { label: 'Clôturé', color: 'bg-gray-100 text-gray-700 border-gray-200' },
};

const SupportPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'new' | 'track'>('new');

  // New Ticket Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [category, setCategory] = useState('garantie');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdRef, setCreatedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Track Ticket Form
  const [trackRef, setTrackRef] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [tracking, setTracking] = useState(false);
  const [foundTicket, setFoundTicket] = useState<SupportTicket | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    const res = await createSupportTicket({
      name,
      phone,
      email,
      orderRef,
      category,
      subject,
      description,
    });
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error || 'Une erreur est survenue.');
      return;
    }
    setCreatedRef(res.ticketRef || 'SAV-2026');
  };

  const handleTrackTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setFoundTicket(null);
    setTracking(true);
    const res = await lookupSupportTicket(trackRef, trackPhone);
    setTracking(false);
    if (!res.ok || !res.ticket) {
      setTrackError(res.error || 'Ticket introuvable.');
      return;
    }
    setFoundTicket(res.ticket);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] py-10 md:py-14">
      <Helmet>
        <title>Support Client, SAV &amp; Garantie 1 An | GearShop Maroc</title>
        <meta
          name="description"
          content="Ouvrez un ticket SAV, demandez une facture ICE, vérifiez la garantie 1 an ou suivez votre demande support chez GearShop Maroc à Casablanca."
        />
        <link rel="canonical" href="https://www.gearshop.ma/support" />
      </Helmet>

      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        {/* Header */}
        <div className="bg-zinc-950 text-white rounded-3xl p-6 sm:p-8 mb-6 border border-zinc-800 shadow-xl">
          <div className="inline-flex items-center gap-2 bg-red-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
            <i className="fa-solid fa-headset" />
            Support Client &amp; SAV Casablanca
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            Centre d&apos;Aide, Garantie 1 An &amp; SAV GearShop Maroc
          </h1>
          <p className="text-sm text-zinc-300 max-w-2xl">
            Chaque demande est enregistrée dans votre dossier client GearShop pour un suivi rapide par nos techniciens basés à Casablanca (réponse sous 2h ouvrées).
          </p>
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'new' ? 'bg-red-600 text-white' : 'bg-white/10 text-zinc-200 hover:bg-white/20'
              }`}
            >
              + Ouvrir un Ticket Support
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('track')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'track' ? 'bg-red-600 text-white' : 'bg-white/10 text-zinc-200 hover:bg-white/20'
              }`}
            >
              🔍 Suivre un Ticket Existant
            </button>
            <Link
              to="/suivi"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 text-zinc-200 hover:bg-white/20 transition"
            >
              📦 Suivre une Commande
            </Link>
          </div>
        </div>

        {/* Tab 1: New Ticket */}
        {activeTab === 'new' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            {createdRef ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl">
                  <i className="fa-solid fa-circle-check" />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Ticket enregistré : {createdRef}</h2>
                <p className="text-sm text-gray-600 max-w-md mx-auto">
                  Conservez cette référence <strong>{createdRef}</strong>. Notre équipe SAV à Casablanca a bien reçu votre dossier et vous recontactera rapidement.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={`https://wa.me/212724664656?text=${encodeURIComponent(
                      `Bonjour SAV GearShop, je viens d'ouvrir le ticket ${createdRef} (${subject}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-2"
                  >
                    <i className="fa-brands fa-whatsapp text-base" />
                    Envoyer une photo/vidéo sur WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatedRef(null);
                      setSubject('');
                      setDescription('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                  >
                    Ouvrir un autre ticket
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <h2 className="text-lg font-black text-gray-900">Ouvrir une demande SAV / Support</h2>
                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Nom complet *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Karim Tazi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Téléphone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 XX XX XX XX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Email (confirmation auto)</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vous@exemple.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Type de demande *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-red-600 outline-none"
                    >
                      <option value="garantie">Garantie 1 an / SAV</option>
                      <option value="livraison">Suivi de Livraison</option>
                      <option value="compatibilite">Question Compatibilité Technique</option>
                      <option value="facture_ice">Facture ICE / Devis Entreprise</option>
                      <option value="retour">Échange / Retour</option>
                      <option value="autre">Autre demande</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">N° Commande / Facture</label>
                    <input
                      type="text"
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value)}
                      placeholder="Ex: DEV-2026-0142"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Sujet *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex: Demande facture ICE pour commande Canon R50"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Détails de votre demande *</label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez votre besoin ou problème technique..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm transition shadow-lg shadow-red-600/20 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Envoi en cours...' : 'Envoyer mon Ticket Support →'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Track Ticket */}
        {activeTab === 'track' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5">
            <form onSubmit={handleTrackTicket} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Référence Ticket *</label>
                <input
                  type="text"
                  required
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  placeholder="SAV-2026-1234"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm uppercase focus:border-red-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Votre Téléphone *</label>
                <input
                  type="tel"
                  required
                  value={trackPhone}
                  onChange={(e) => setTrackPhone(e.target.value)}
                  placeholder="06 XX XX XX XX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-red-600 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={tracking}
                className="py-2.5 px-5 rounded-xl bg-zinc-900 hover:bg-black text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {tracking ? 'Recherche...' : 'Vérifier le statut'}
              </button>
            </form>

            {trackError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {trackError}
              </div>
            )}

            {foundTicket && (
              <div className="rounded-2xl border border-gray-200 p-5 bg-gray-50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-gray-900">{foundTicket.ticket_ref}</span>
                  <span
                    className={`text-xs font-extrabold px-3 py-1 rounded-full border ${
                      STATUS_LABELS[foundTicket.status]?.color || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {STATUS_LABELS[foundTicket.status]?.label || foundTicket.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-900">{foundTicket.subject}</p>
                <p className="text-xs text-gray-600 leading-relaxed">{foundTicket.description}</p>
                <div className="text-[11px] text-gray-500 pt-2 border-t border-gray-200">
                  Créé le {new Date(foundTicket.created_at).toLocaleDateString('fr-MA')} • Catégorie : {foundTicket.category}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SupportPage;
