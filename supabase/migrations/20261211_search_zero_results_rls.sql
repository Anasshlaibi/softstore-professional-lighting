-- GearShop.ma — Zero-Result Search Analytics (Privacy-First, RLS Protected)
-- Stores ONLY the search query and date (no IP, no user_id, no personal data).

CREATE TABLE IF NOT EXISTS public.search_zero_results (
  id BIGSERIAL PRIMARY KEY,
  query TEXT NOT NULL CHECK (char_length(btrim(query)) BETWEEN 2 AND 120),
  searched_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_search_zero_results_date
  ON public.search_zero_results (searched_date DESC);

CREATE INDEX IF NOT EXISTS idx_search_zero_results_query_lower
  ON public.search_zero_results (lower(query));

ALTER TABLE public.search_zero_results ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running migration
DROP POLICY IF EXISTS "Allow anonymous insert of zero-result searches" ON public.search_zero_results;
DROP POLICY IF EXISTS "Allow admin read of zero-result searches" ON public.search_zero_results;
DROP POLICY IF EXISTS "Allow admin delete of zero-result searches" ON public.search_zero_results;

-- Public storefront visitors can insert a zero-result query (strictly validated)
CREATE POLICY "Allow anonymous insert of zero-result searches"
  ON public.search_zero_results
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (char_length(btrim(query)) BETWEEN 2 AND 120);

-- Only GearShop admins can read logged zero-result searches
CREATE POLICY "Allow admin read of zero-result searches"
  ON public.search_zero_results
  FOR SELECT
  TO authenticated
  USING (
    lower(coalesce(auth.jwt() ->> 'email', '')) IN ('anasshlaibi@gmail.com', 'verdanove@gmail.com')
    OR coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );

-- Only GearShop admins can prune old entries
CREATE POLICY "Allow admin delete of zero-result searches"
  ON public.search_zero_results
  FOR DELETE
  TO authenticated
  USING (
    lower(coalesce(auth.jwt() ->> 'email', '')) IN ('anasshlaibi@gmail.com', 'verdanove@gmail.com')
    OR coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  );
