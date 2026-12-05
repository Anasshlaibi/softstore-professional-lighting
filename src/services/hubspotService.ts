export interface HubSpotLeadPayload {
  email: string;
  name?: string;
  phone?: string;
  company?: string;
  source:
    | 'Newsletter'
    | 'ProductRequest'
    | 'QuoteRequest'
    | 'StockAlert'
    | 'ContactForm'
    | 'CheckoutDevis';
  productName?: string;
  dealValue?: number;
}

function getCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

/**
 * Non-blocking HubSpot CRM lead & order sync (Portal 149930929 EU1).
 * Never throws so primary Supabase / Checkout flows are never interrupted.
 */
export function syncLeadToHubSpot(payload: HubSpotLeadPayload): void {
  try {
    const cleanEmail = (payload.email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) return;

    const hutk = getCookie('hubspotutk');
    const pageUri = typeof window !== 'undefined' ? window.location.href : 'https://www.gearshop.ma/';
    const pageName = typeof document !== 'undefined' ? document.title : 'GearShop Maroc';

    void fetch('/api/hubspot-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        email: cleanEmail,
        hutk: hutk || undefined,
        pageUri,
        pageName,
      }),
      keepalive: true,
    }).catch(() => {
      // Ignore network errors so user UX is never blocked
    });
  } catch {
    // Ignore unexpected runtime errors
  }
}
