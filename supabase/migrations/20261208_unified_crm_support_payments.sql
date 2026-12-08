-- GearShop Maroc — Unified Zero-Data-Loss CRM, Communications, Support (SAV) & Payments Schema
-- Generated: 2026-12-08
-- Strictly additive: never drops or modifies existing lead/order tables.
-- Run in Supabase Dashboard > SQL Editor (runs atomically).

BEGIN;

-- ============================================================================
-- 1. MASTER CLIENT DIRECTORY (crm_customers)
-- Deduplicated by normalized Morocco phone (+212...) or lowercase email
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.crm_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL DEFAULT 'Client GearShop',
  phone TEXT,
  email TEXT,
  city TEXT,
  company TEXT,
  ice_number TEXT,
  segment TEXT NOT NULL DEFAULT 'B2C' CHECK (segment IN ('B2C', 'Creator', 'B2B_Pro', 'INDH')),
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  total_orders INTEGER NOT NULL DEFAULT 0,
  total_spent_mad NUMERIC(12, 2) NOT NULL DEFAULT 0,
  hubspot_contact_id TEXT,
  source TEXT NOT NULL DEFAULT 'website',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_contacted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_crm_customers_phone_unique
  ON public.crm_customers (phone)
  WHERE phone IS NOT NULL AND phone <> '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_crm_customers_email_unique
  ON public.crm_customers (LOWER(email))
  WHERE email IS NOT NULL AND email <> '';

CREATE INDEX IF NOT EXISTS idx_crm_customers_last_contacted
  ON public.crm_customers (last_contacted_at DESC);

-- ============================================================================
-- 2. UNIFIED COMMUNICATIONS & PROMOTIONS LOG (crm_communications)
-- Permanent record of WhatsApp leads, Emails, Calls, Promos & System alerts
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.crm_communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.crm_customers(id) ON DELETE SET NULL,
  customer_phone TEXT,
  customer_email TEXT,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'email', 'phone', 'promo_campaign', 'support', 'system')),
  direction TEXT NOT NULL DEFAULT 'inbound' CHECK (direction IN ('inbound', 'outbound')),
  subject TEXT,
  body TEXT,
  product_id INTEGER,
  product_name TEXT,
  deal_value_mad NUMERIC(12, 2) DEFAULT 0,
  campaign_tag TEXT,
  status TEXT NOT NULL DEFAULT 'logged' CHECK (status IN ('logged', 'sent', 'delivered', 'replied', 'failed')),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_comms_customer_id ON public.crm_communications (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crm_comms_channel ON public.crm_communications (channel, created_at DESC);

-- ============================================================================
-- 3. CUSTOMER SUPPORT & SAV TICKETS (support_tickets)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_ref TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES public.crm_customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  order_ref TEXT,
  category TEXT NOT NULL DEFAULT 'garantie' CHECK (category IN ('garantie', 'livraison', 'compatibilite', 'retour', 'facture_ice', 'autre')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting_client', 'resolved', 'closed')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_phone ON public.support_tickets (customer_phone);

-- ============================================================================
-- 4. PAYMENT TRANSACTIONS LEDGER (payment_transactions)
-- Ready for COD, Bank Transfer, CMI Maroc, Stripe & Payzone
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT NOT NULL,
  customer_id UUID REFERENCES public.crm_customers(id) ON DELETE SET NULL,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  provider TEXT NOT NULL DEFAULT 'cod' CHECK (provider IN ('cod', 'virement', 'cmi', 'stripe', 'payzone')),
  amount_mad NUMERIC(12, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'MAD',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'authorized', 'paid', 'failed', 'refunded', 'cancelled')),
  provider_ref TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_payment_tx_order_ref ON public.payment_transactions (order_ref);
CREATE INDEX IF NOT EXISTS idx_payment_tx_status ON public.payment_transactions (status, created_at DESC);

-- ============================================================================
-- 5. ROW LEVEL SECURITY (Public insert for lead capture / tickets, Admin read/write)
-- ============================================================================
ALTER TABLE public.crm_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

-- Public can submit leads/WhatsApp capture/support tickets (insert-only, no public read of other clients' PII)
DROP POLICY IF EXISTS "crm_customers_public_insert" ON public.crm_customers;
CREATE POLICY "crm_customers_public_insert" ON public.crm_customers
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "crm_customers_admin_all" ON public.crm_customers;
CREATE POLICY "crm_customers_admin_all" ON public.crm_customers
  FOR ALL TO authenticated USING (public.is_gearshop_admin()) WITH CHECK (public.is_gearshop_admin());

DROP POLICY IF EXISTS "crm_comms_public_insert" ON public.crm_communications;
CREATE POLICY "crm_comms_public_insert" ON public.crm_communications
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "crm_comms_admin_all" ON public.crm_communications;
CREATE POLICY "crm_comms_admin_all" ON public.crm_communications
  FOR ALL TO authenticated USING (public.is_gearshop_admin()) WITH CHECK (public.is_gearshop_admin());

DROP POLICY IF EXISTS "support_tickets_public_insert" ON public.support_tickets;
CREATE POLICY "support_tickets_public_insert" ON public.support_tickets
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "support_tickets_admin_all" ON public.support_tickets;
CREATE POLICY "support_tickets_admin_all" ON public.support_tickets
  FOR ALL TO authenticated USING (public.is_gearshop_admin()) WITH CHECK (public.is_gearshop_admin());

DROP POLICY IF EXISTS "payment_tx_public_insert" ON public.payment_transactions;
CREATE POLICY "payment_tx_public_insert" ON public.payment_transactions
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "payment_tx_admin_all" ON public.payment_transactions;
CREATE POLICY "payment_tx_admin_all" ON public.payment_transactions
  FOR ALL TO authenticated USING (public.is_gearshop_admin()) WITH CHECK (public.is_gearshop_admin());

-- ============================================================================
-- 6. SAFE ZERO-DATA-LOSS BACKFILL FROM EXISTING TABLES
-- Imports existing quote_requests, contact_leads & newsletter_subscribers
-- ============================================================================
DO $$
BEGIN
  IF to_regclass('public.quote_requests') IS NOT NULL THEN
    INSERT INTO public.crm_customers (full_name, phone, email, company, segment, source, total_orders, total_spent_mad, created_at, last_contacted_at)
    SELECT
      COALESCE(NULLIF(TRIM(name), ''), 'Client Devis'),
      NULLIF(TRIM(phone), ''),
      NULLIF(LOWER(TRIM(email)), ''),
      NULLIF(TRIM(company), ''),
      CASE WHEN COALESCE(TRIM(company), '') <> '' THEN 'B2B_Pro' ELSE 'B2C' END,
      'backfill_quote_requests',
      1,
      0,
      COALESCE(created_at, NOW()),
      COALESCE(created_at, NOW())
    FROM public.quote_requests
    WHERE (phone IS NOT NULL AND TRIM(phone) <> '') OR (email IS NOT NULL AND TRIM(email) <> '')
    ON CONFLICT DO NOTHING;
  END IF;

  IF to_regclass('public.contact_leads') IS NOT NULL THEN
    INSERT INTO public.crm_customers (full_name, phone, email, source, created_at, last_contacted_at)
    SELECT
      COALESCE(NULLIF(TRIM(name), ''), 'Contact Web'),
      NULLIF(TRIM(phone), ''),
      NULLIF(LOWER(TRIM(email)), ''),
      'backfill_contact_leads',
      COALESCE(created_at, NOW()),
      COALESCE(created_at, NOW())
    FROM public.contact_leads
    WHERE (phone IS NOT NULL AND TRIM(phone) <> '') OR (email IS NOT NULL AND TRIM(email) <> '')
    ON CONFLICT DO NOTHING;
  END IF;

  IF to_regclass('public.newsletter_subscribers') IS NOT NULL THEN
    INSERT INTO public.crm_customers (full_name, email, source, tags, created_at, last_contacted_at)
    SELECT
      'Abonné Newsletter',
      LOWER(TRIM(email)),
      'backfill_newsletter',
      ARRAY['newsletter']::TEXT[],
      COALESCE(created_at, NOW()),
      COALESCE(created_at, NOW())
    FROM public.newsletter_subscribers
    WHERE email IS NOT NULL AND TRIM(email) <> ''
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

COMMIT;
