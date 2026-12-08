import React, { useState, useEffect } from 'react';
import {
  captureCrmLead,
  getSavedVisitorProfile,
  saveVisitorProfile,
} from '../services/crmService';

export interface WhatsAppCapturePayload {
  productId?: number;
  productName?: string;
  dealValue?: number;
  whatsappUrl: string;
  prefillMessage: string;
  source?: string;
}

interface WhatsAppCaptureModalProps {
  payload: WhatsAppCapturePayload | null;
  onClose: () => void;
}

const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Fès',
  'Agadir',
  'Meknès',
  'Oujda',
  'Kénitra',
  'Tétouan',
  'Mohammédia',
  'El Jadida',
  'Autre ville (Maroc)',
];

export const WhatsAppCaptureModal: React.FC<WhatsAppCaptureModalProps> = ({
  payload,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Casablanca');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!payload) return;
    const saved = getSavedVisitorProfile();
    if (saved) {
      setName(saved.name || '');
      setPhone(saved.phone || '');
      setCity(saved.city || 'Casablanca');
      setEmail(saved.email || '');
    }
  }, [payload]);

  if (!payload) return null;

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);

    saveVisitorProfile({
      name: name.trim(),
      phone: phone.trim(),
      city,
      email: email.trim() || undefined,
    });

    await captureCrmLead({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city,
      channel: 'whatsapp',
      source: payload.source || 'whatsapp_express',
      subject: payload.productName ? `Commande WhatsApp — ${payload.productName}` : 'Contact WhatsApp GearShop',
      message: payload.prefillMessage,
      productId: payload.productId,
      productName: payload.productName,
      dealValue: payload.dealValue,
      sendAutoEmail: Boolean(email.trim()),
    });

    // Append customer details cleanly to the WhatsApp message
    const extraInfo = `\n👤 Client : ${name.trim()} (${phone.trim()}) — ${city}`;
    const urlObj = new URL(payload.whatsappUrl);
    const existingText = urlObj.searchParams.get('text') || payload.prefillMessage;
    urlObj.searchParams.set('text', `${existingText}${extraInfo}`);

    setSubmitting(false);
    window.open(urlObj.toString(), '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-zinc-950 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <i className="fa-brands fa-whatsapp text-xl" />
            </span>
            <div>
              <h3 className="text-sm font-black tracking-tight">Commande &amp; Conseil WhatsApp</h3>
              <p className="text-[11px] text-zinc-400">Réponse immédiate + suivi garanti dans votre dossier</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="text-zinc-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg cursor-pointer"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <form onSubmit={handleContinue} className="p-5 space-y-3.5">
          {payload.productName && (
            <div className="rounded-xl bg-gray-50 border border-gray-200 px-3.5 py-2.5 text-xs">
              <span className="text-gray-500 block text-[10px] font-bold uppercase">Produit sélectionné</span>
              <span className="font-extrabold text-gray-900 line-clamp-1">{payload.productName}</span>
              {payload.dealValue ? (
                <span className="text-red-600 font-black ml-1">
                  — {payload.dealValue.toLocaleString('fr-FR')} DH
                </span>
              ) : null}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Nom complet *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Youssef Benali"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Téléphone WhatsApp *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="06 XX XX XX XX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Ville *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-emerald-600 outline-none"
              >
                {MOROCCAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Email <span className="text-gray-400 font-normal">(optionnel — pour recevoir devis &amp; promos)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-emerald-600 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition cursor-pointer disabled:opacity-60"
          >
            <i className="fa-brands fa-whatsapp text-lg" />
            <span>{submitting ? 'Enregistrement...' : 'Continuer sur WhatsApp →'}</span>
          </button>

          <p className="text-[11px] text-center text-gray-500">
            🔒 Vos coordonnées sécurisent votre garantie 1 an et votre suivi livraison 24h-48h.
          </p>
        </form>
      </div>
    </div>
  );
};

export default WhatsAppCaptureModal;
