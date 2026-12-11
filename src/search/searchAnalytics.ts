/**
 * Zero-result search analytics & recent searches helper.
 *
 * Privacy-first: logs ONLY { query, searched_date } — zero personal data
 * (no IP, no user ID, no email, no session fingerprint).
 */

import { supabase } from '../lib/supabase';

const RECENT_SEARCHES_KEY = 'gearshop_recent_searches_v1';
const LOCAL_ZERO_RESULTS_KEY = 'gearshop_zero_result_searches_v1';
const MAX_RECENT_SEARCHES = 6;

const loggedInSession = new Set<string>();

/**
 * Log a search query that returned 0 results so the store owner can add
 * missing synonyms or products. Stores only query and ISO date (YYYY-MM-DD).
 */
export async function logZeroResultSearch(rawQuery: string): Promise<void> {
  const cleaned = (rawQuery || '').trim().slice(0, 120);
  if (cleaned.length < 2) return;

  const dedupeKey = cleaned.toLowerCase();
  if (loggedInSession.has(dedupeKey)) return;
  loggedInSession.add(dedupeKey);

  const searchedDate = new Date().toISOString().slice(0, 10);

  // Also keep a tiny local buffer (query + date only) for debugging/offline resilience
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const existing = JSON.parse(window.localStorage.getItem(LOCAL_ZERO_RESULTS_KEY) || '[]');
      const next = Array.isArray(existing) ? existing : [];
      next.unshift({ query: cleaned, searched_date: searchedDate });
      window.localStorage.setItem(LOCAL_ZERO_RESULTS_KEY, JSON.stringify(next.slice(0, 50)));
    }
  } catch {
    // Ignore storage quota errors
  }

  // Persist to Supabase table `search_zero_results` (protected by RLS)
  try {
    const { error } = await supabase.from('search_zero_results').insert([
      {
        query: cleaned,
        searched_date: searchedDate,
      },
    ]);
    if (error && import.meta.env.DEV) {
      console.debug('[searchAnalytics] Supabase insert skipped:', error.message);
    }
  } catch {
    // Silent fail: analytics must never break search UX
  }
}

export function getRecentSearches(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const parsed = JSON.parse(window.localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((q): q is string => typeof q === 'string' && q.trim().length > 0).slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function saveRecentSearch(rawQuery: string): string[] {
  const cleaned = (rawQuery || '').trim().slice(0, 80);
  if (cleaned.length < 2) return getRecentSearches();
  const current = getRecentSearches().filter((q) => q.toLowerCase() !== cleaned.toLowerCase());
  const updated = [cleaned, ...current].slice(0, MAX_RECENT_SEARCHES);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    }
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function removeRecentSearch(term: string): string[] {
  const updated = getRecentSearches().filter((q) => q.toLowerCase() !== term.toLowerCase());
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    }
  } catch {
    // Ignore
  }
  return updated;
}

export function clearRecentSearches(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    }
  } catch {
    // Ignore
  }
}
