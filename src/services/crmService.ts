import { supabase } from '../lib/supabase';

export interface CrmCustomer {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  city: string | null;
  company: string | null;
  ice_number: string | null;
  segment: 'B2C' | 'Creator' | 'B2B_Pro' | 'INDH';
  tags: string[];
  total_orders: number;
  total_spent_mad: number;
  hubspot_contact_id: string | null;
  source: string;
  notes: string | null;
  created_at: string;
  last_contacted_at: string;
}

export interface CrmCommunication {
  id: string;
  customer_id: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  channel: 'whatsapp' | 'email' | 'phone' | 'promo_campaign' | 'support' | 'system';
  direction: 'inbound' | 'outbound';
  subject: string | null;
  body: string | null;
  product_id: number | null;
  product_name: string | null;
  deal_value_mad: number;
  campaign_tag: string | null;
  status: string;
  created_at: string;
}

export interface SupportTicket {
  id?: string;
  ticket_ref: string;
  customer_id?: string | null;
  customer_name: string;
  customer_phone?: string;
  customer_email?: string | null;
  order_ref?: string | null;
  category: string;
  priority: string;
  status: string;
  subject: string;
  description: string;
  internal_notes?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface SavedVisitorProfile {
  name: string;
  phone: string;
  city: string;
  email?: string;
}

const VISITOR_STORAGE_KEY = 'gearshop_visitor_profile_v1';

export function getSavedVisitorProfile(): SavedVisitorProfile | null {
  try {
    const raw = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedVisitorProfile;
    if (parsed && parsed.name && parsed.phone) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveVisitorProfile(profile: SavedVisitorProfile): void {
  try {
    localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

/**
 * Captures a WhatsApp / Web lead into unified crm_customers + crm_communications + HubSpot
 * Never throws so WhatsApp redirect is never blocked.
 */
export async function captureCrmLead(params: {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  company?: string;
  iceNumber?: string;
  channel?: CrmCommunication['channel'];
  source?: string;
  subject?: string;
  message?: string;
  productId?: number;
  productName?: string;
  dealValue?: number;
  campaignTag?: string;
  sendAutoEmail?: boolean;
}): Promise<{ ok: boolean }> {
  try {
    const res = await fetch('/api/crm-capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.ok) return { ok: true };
  } catch {
    // Fallback direct Supabase insert (anon insert policy)
  }

  try {
    await supabase.from('crm_communications').insert([
      {
        customer_phone: params.phone,
        customer_email: params.email || null,
        channel: params.channel || 'whatsapp',
        direction: 'inbound',
        subject: params.subject || `WhatsApp — ${params.productName || 'Contact'}`,
        body: params.message || '',
        product_id: params.productId || null,
        product_name: params.productName || null,
        deal_value_mad: Number(params.dealValue) || 0,
        status: 'logged',
      },
    ]);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

// ── Support Tickets (Public) ──
export async function createSupportTicket(params: {
  name: string;
  phone: string;
  email?: string;
  orderRef?: string;
  category: string;
  subject: string;
  description: string;
}): Promise<{ ok: boolean; ticketRef?: string; error?: string }> {
  try {
    const res = await fetch('/api/support-tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Erreur serveur' };
    return { ok: true, ticketRef: data.ticketRef };
  } catch {
    return { ok: false, error: 'Impossible de contacter le serveur. Contactez-nous sur WhatsApp.' };
  }
}

export async function lookupSupportTicket(
  ref: string,
  phone: string
): Promise<{ ok: boolean; ticket?: SupportTicket; error?: string }> {
  try {
    const res = await fetch(
      `/api/support-tickets?ref=${encodeURIComponent(ref.trim())}&phone=${encodeURIComponent(phone.trim())}`
    );
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Ticket introuvable' };
    return { ok: true, ticket: data.ticket };
  } catch {
    return { ok: false, error: 'Erreur réseau lors de la recherche.' };
  }
}

// ── Admin CRM 360° Queries ──
export async function fetchCrmCustomers(): Promise<CrmCustomer[]> {
  const { data, error } = await supabase
    .from('crm_customers')
    .select('*')
    .order('last_contacted_at', { ascending: false })
    .limit(500);
  if (error || !data) return [];
  return data as CrmCustomer[];
}

export async function fetchCrmCommunications(customerId?: string): Promise<CrmCommunication[]> {
  let query = supabase
    .from('crm_communications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (customerId) {
    query = query.eq('customer_id', customerId);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as CrmCommunication[];
}

export async function fetchAllSupportTickets(): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error || !data) return [];
  return data as SupportTicket[];
}

export async function updateSupportTicketStatus(
  id: string,
  status: string,
  internalNotes?: string
): Promise<boolean> {
  const { error } = await supabase
    .from('support_tickets')
    .update({
      status,
      ...(internalNotes !== undefined ? { internal_notes: internalNotes } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  return !error;
}

export async function logAdminOutboundComm(params: {
  customerId: string;
  phone?: string | null;
  email?: string | null;
  channel: 'whatsapp' | 'email' | 'promo_campaign';
  subject: string;
  body: string;
  campaignTag?: string;
}): Promise<boolean> {
  const { error } = await supabase.from('crm_communications').insert([
    {
      customer_id: params.customerId,
      customer_phone: params.phone || null,
      customer_email: params.email || null,
      channel: params.channel,
      direction: 'outbound',
      subject: params.subject,
      body: params.body,
      campaign_tag: params.campaignTag || null,
      status: 'sent',
    },
  ]);
  if (!error) {
    await supabase
      .from('crm_customers')
      .update({ last_contacted_at: new Date().toISOString() })
      .eq('id', params.customerId);
  }
  return !error;
}

export function exportCrmCustomersCsv(customers: CrmCustomer[]): void {
  const headers = ['Nom', 'Téléphone', 'Email', 'Ville', 'Société', 'ICE', 'Segment', 'Source', 'Commandes', 'Total MAD', 'Dernier Contact'];
  const rows = customers.map((c) => [
    c.full_name,
    c.phone || '',
    c.email || '',
    c.city || '',
    c.company || '',
    c.ice_number || '',
    c.segment,
    c.source,
    String(c.total_orders || 0),
    String(c.total_spent_mad || 0),
    c.last_contacted_at || c.created_at,
  ]);
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gearshop_crm_clients_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
