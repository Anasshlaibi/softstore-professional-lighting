import React, { useEffect, useMemo, useState } from 'react';
import {
  CrmCommunication,
  CrmCustomer,
  SupportTicket,
  exportCrmCustomersCsv,
  fetchAllSupportTickets,
  fetchCrmCommunications,
  fetchCrmCustomers,
  logAdminOutboundComm,
  updateSupportTicketStatus,
} from '../../services/crmService';

export const CrmUnifiedPanel: React.FC = () => {
  const [subTab, setSubTab] = useState<'customers' | 'comms' | 'tickets'>('customers');
  const [customers, setCustomers] = useState<CrmCustomer[]>([]);
  const [comms, setComms] = useState<CrmCommunication[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CrmCustomer | null>(null);
  const [promoMsg, setPromoMsg] = useState('');

  const loadAll = async () => {
    setLoading(true);
    const [c, m, t] = await Promise.all([
      fetchCrmCustomers(),
      fetchCrmCommunications(),
      fetchAllSupportTickets(),
    ]);
    setCustomers(c);
    setComms(m);
    setTickets(t);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.full_name || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.company || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const customerComms = useMemo(() => {
    if (!selectedCustomer) return [];
    return comms.filter(
      (m) =>
        m.customer_id === selectedCustomer.id ||
        (selectedCustomer.phone && m.customer_phone === selectedCustomer.phone) ||
        (selectedCustomer.email && m.customer_email === selectedCustomer.email)
    );
  }, [comms, selectedCustomer]);

  const handleQuickWhatsAppFollowUp = async (customer: CrmCustomer) => {
    if (!customer.phone) return;
    const text =
      promoMsg.trim() ||
      `Bonjour ${customer.full_name}, ici GearShop Maroc ! Profitez de nos offres Fin d'Année jusqu'au 31 Décembre (cadeaux officiels offerts + baisses jusqu'à -17 000 DH). Besoin d'un conseil ou devis ?`;
    await logAdminOutboundComm({
      customerId: customer.id,
      phone: customer.phone,
      email: customer.email,
      channel: 'whatsapp',
      subject: 'Relance / Promo WhatsApp CRM',
      body: text,
      campaignTag: 'eoy_2026_followup',
    });
    const digits = customer.phone.replace(/\D/g, '');
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setPromoMsg('');
    loadAll();
  };

  const handleTicketStatusChange = async (ticketId: string | undefined, newStatus: string) => {
    if (!ticketId) return;
    await updateSupportTicketStatus(ticketId, newStatus);
    loadAll();
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <div className="text-xs text-zinc-400 font-bold uppercase">Clients CRM Unifiés</div>
          <div className="text-2xl font-black text-white mt-1">{customers.length}</div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <div className="text-xs text-zinc-400 font-bold uppercase">Messages &amp; Promos Loggés</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{comms.length}</div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <div className="text-xs text-zinc-400 font-bold uppercase">Tickets SAV Ouverts</div>
          <div className="text-2xl font-black text-amber-400 mt-1">
            {tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length}
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="text-xs text-zinc-400 font-bold uppercase">Sauvegarde / Export</div>
          <button
            type="button"
            onClick={() => exportCrmCustomersCsv(customers)}
            className="mt-2 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold cursor-pointer"
          >
            ⬇ Exporter Clients CSV
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('customers')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              subTab === 'customers' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            👥 Clients 360° ({customers.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('comms')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              subTab === 'comms' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            💬 Historique WhatsApp &amp; Emails ({comms.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('tickets')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              subTab === 'tickets' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            🛠️ Tickets SAV ({tickets.length})
          </button>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 text-xs font-bold hover:bg-zinc-800 cursor-pointer"
        >
          ↻ Actualiser
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-zinc-400 text-sm">Chargement de votre base CRM...</div>
      ) : (
        <>
          {/* TAB 1: CUSTOMERS 360 */}
          {subTab === 'customers' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher par nom, téléphone +212, email, ville..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs outline-none focus:border-red-500"
                />
                <div className="max-h-[480px] overflow-y-auto divide-y divide-zinc-800">
                  {filteredCustomers.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-8 text-center">
                      Aucun client trouvé. Assurez-vous d&apos;avoir exécuté la migration SQL CRM dans Supabase.
                    </p>
                  ) : (
                    filteredCustomers.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className={`w-full text-left py-3 px-2.5 rounded-xl flex items-center justify-between gap-2 transition cursor-pointer ${
                          selectedCustomer?.id === c.id ? 'bg-red-600/20 border border-red-500/40' : 'hover:bg-zinc-800/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">
                            {c.full_name}
                            {c.company && <span className="text-amber-400 font-semibold ml-1.5">({c.company})</span>}
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">
                            {c.phone || 'Sans tél'} {c.email ? `• ${c.email}` : ''} {c.city ? `• ${c.city}` : ''} {c.ice_number ? `• ICE: ${c.ice_number}` : ''}
                          </div>
                        </div>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 shrink-0">
                          {c.segment}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Client 360 Detail & 1-Click Follow-Up */}
              <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                {!selectedCustomer ? (
                  <div className="text-center py-16 text-zinc-500 text-xs">
                    Sélectionnez un client à gauche pour voir son historique WhatsApp, emails, promos &amp; relancer en 1 clic.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="border-b border-zinc-800 pb-3">
                      <h3 className="text-base font-black text-white">{selectedCustomer.full_name}</h3>
                      {selectedCustomer.company && (
                        <p className="text-xs font-bold text-amber-400 mt-0.5">
                          🏢 {selectedCustomer.company}
                          {selectedCustomer.ice_number ? ` • ICE : ${selectedCustomer.ice_number}` : ''}
                        </p>
                      )}
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {selectedCustomer.phone || '—'} • {selectedCustomer.email || '—'}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Ville : {selectedCustomer.city || 'Maroc'} • Source : {selectedCustomer.source}
                      </p>
                    </div>

                    {selectedCustomer.phone && (
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-zinc-300">
                          Message Relance / Promo WhatsApp (enregistré automatiquement)
                        </label>
                        <textarea
                          rows={2}
                          value={promoMsg}
                          onChange={(e) => setPromoMsg(e.target.value)}
                          placeholder="Laisser vide pour le message Offres Fin d'Année par défaut..."
                          className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-xs outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleQuickWhatsAppFollowUp(selectedCustomer)}
                          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                        >
                          💬 Envoyer &amp; Logger sur WhatsApp
                        </button>
                      </div>
                    )}

                    <div>
                      <h4 className="text-xs font-extrabold text-zinc-300 uppercase mb-2">
                        Timeline Communications ({customerComms.length})
                      </h4>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {customerComms.length === 0 ? (
                          <p className="text-xs text-zinc-500">Aucune interaction loggée pour ce client.</p>
                        ) : (
                          customerComms.map((m) => (
                            <div key={m.id} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs">
                              <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-1">
                                <span className="uppercase font-bold text-amber-400">
                                  {m.channel} • {m.direction}
                                </span>
                                <span>{new Date(m.created_at).toLocaleDateString('fr-MA')}</span>
                              </div>
                              <div className="font-bold text-white">{m.subject}</div>
                              {m.body && <p className="text-zinc-400 mt-0.5 line-clamp-2">{m.body}</p>}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ALL COMMUNICATIONS */}
          {subTab === 'comms' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-2 max-h-[540px] overflow-y-auto">
              {comms.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">Aucune communication loggée pour l&apos;instant.</p>
              ) : (
                comms.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="inline-block uppercase text-[10px] font-black px-2 py-0.5 rounded bg-zinc-800 text-emerald-400 mr-2">
                        {m.channel} ({m.direction})
                      </span>
                      <span className="font-bold text-white">{m.subject || 'Interaction'}</span>
                      <div className="text-zinc-400 mt-0.5">
                        {m.customer_phone || m.customer_email || 'Client'} {m.product_name ? `• ${m.product_name}` : ''}
                      </div>
                    </div>
                    <span className="text-[11px] text-zinc-500 shrink-0">
                      {new Date(m.created_at).toLocaleString('fr-MA')}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: SUPPORT TICKETS */}
          {subTab === 'tickets' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              {tickets.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">Aucun ticket SAV ouvert.</p>
              ) : (
                tickets.map((t) => (
                  <div key={t.id || t.ticket_ref} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-red-400">{t.ticket_ref}</span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                          {t.category}
                        </span>
                        <span className="text-xs text-zinc-400">{t.customer_name} ({t.customer_phone})</span>
                      </div>
                      <div className="text-sm font-bold text-white">{t.subject}</div>
                      <p className="text-xs text-zinc-400">{t.description}</p>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) => handleTicketStatusChange(t.id, e.target.value)}
                      className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs font-bold outline-none"
                    >
                      <option value="open">Ouvert</option>
                      <option value="in_progress">En cours</option>
                      <option value="waiting_client">Attente client</option>
                      <option value="resolved">Résolu</option>
                      <option value="closed">Clôturé</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CrmUnifiedPanel;
