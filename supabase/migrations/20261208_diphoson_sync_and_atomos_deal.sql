-- GearShop Maroc — Diphoson Stock & Price Sync + Atomos Ninja V 4,900 DH Deal
-- Generated: 2026-12-08
-- Backup saved to: backups/db_full_backup_2026-12-08.json
-- Run this in Supabase Dashboard > SQL Editor (runs atomically in a transaction).

BEGIN;

-- 1. ATOMOS NINJA V (OCCASION CERTIFIEE) — Drop to 4,900 DH (oldPrice: 8,500 DH)
UPDATE public."products gearshop"
SET price = 4900, "oldPrice" = 8500, "inStock" = true, "promoEligible" = true
WHERE id = 15;

-- 2. URGENT: FIX 2 BELOW-COST SKUs (Prevent margin loss)
UPDATE public."products gearshop" SET price = 24999, "inStock" = true WHERE id = 6018; -- Canon RF 15-35mm F2.8 L IS USM
UPDATE public."products gearshop" SET price = 6499,  "inStock" = true WHERE id = 5125; -- Sony FE 35mm F/1.8

-- 3. RESTORE 4 RESTOCKED SKUs TO IN STOCK
UPDATE public."products gearshop" SET "inStock" = true, price = 2099, "oldPrice" = 2250 WHERE id = 6014; -- Canon RF 50mm F1.8 STM (Stock: 9)
UPDATE public."products gearshop" SET "inStock" = true, price = 8490                    WHERE id = 5093; -- Nikon Coolpix P950 (Stock: 1)
UPDATE public."products gearshop" SET "inStock" = true                                  WHERE id = 6027; -- PNY SD 64GB Elite-X (Stock: 139)
UPDATE public."products gearshop" SET "inStock" = true                                  WHERE id = 6028; -- PNY SD 128GB Elite-X (Stock: 380)

-- 4. MARK 4 ZERO-STOCK DIPHOSON SKUs OUT OF STOCK
UPDATE public."products gearshop"
SET "inStock" = false
WHERE id IN (
  6013, -- Canon Camescope XA75 (Stock: 0)
  5047, -- Insta360 X5 Lens Cap CINSBAHL (Stock: 0)
  5070, -- Insta360 Flow 2 Pro Creator Bundle Summit White (Stock: 0)
  6051  -- Nikon Z6 II Boitier (Stock: 0)
);

-- 5. MARK DIPHOSON-BRAND SKUs NOT IN THE SHEET FILE OUT OF STOCK
-- (Leaves 7Artisans, K&F Concept, Tamron, Godox, Vanguard, Studio Lighting untouched)
UPDATE public."products gearshop"
SET "inStock" = false
WHERE id IN (
  6007, -- Canon EOS R10 + RF-S 18-150mm
  6008, -- Canon Batterie BP-820
  6012, -- Canon Camescope XA70
  6022, -- Canon RF-S 18-150mm
  5112, -- Sony Alpha 7 III
  5114, -- Sony Cinema Line FX30
  5116, -- Sony Alpha 6600 + 18-135mm
  5118, -- Sony Alpha 7S III
  5121, -- Sony FE 100mm f/2.8 STF GM OSS
  5127, -- Sony E PZ 18-105mm F/4 G OSS
  5144, -- Sony FE 12-24mm F/2.8 GM (Diphoson has F/4G, not F/2.8 GM)
  6024, -- DJI Osmo Pocket 3 Creator Combo (Diphoson only has standard Pocket 3)
  5049, -- Insta360 Link 2C Arctic White
  5051, -- Insta360 Link 2 Standard
  5059, -- Insta360 114cm Invisible Selfie Stick
  5064, -- Insta360 Flow 2 Standard Stone Gray
  5069, -- Insta360 Flow 2 Pro Creator Stone Gray
  5072, -- Insta360 Motorcycle U-Bolt Mount
  6047, -- Insta360 X5 Essentials Kit
  6052  -- Nikon Chargeur MH-25a
);

-- 6. MAJOR END-OF-YEAR PRICE DROPS (Align to Diphoson Public TTC / Promo TTC with strikethrough oldPrice)
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 53499, "promoEligible" = true WHERE id = 6005; -- Canon EOS R5 II + RF 24-105L
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 31499, "promoEligible" = true WHERE id = 6003; -- Canon Cinema EOS R5 C
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 25499, "promoEligible" = true WHERE id = 5117; -- Sony A7 IV + 28-70mm
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 25999, "promoEligible" = true WHERE id = 5106; -- Nikon Z 24-70mm f/2.8 S II
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 33699, "promoEligible" = true WHERE id = 5107; -- Nikon Z 70-200mm f/2.8 VR S II
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 15799, "promoEligible" = true WHERE id = 5012; -- Canon EOS R8 + RF 24-50mm
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 30899, "promoEligible" = true WHERE id = 6042; -- Canon EOS R6 Mark III
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 17899, "promoEligible" = true WHERE id = 5140; -- Sony FE 70-200mm F4 G OSS II
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 21499, "promoEligible" = true WHERE id = 6011; -- Canon XA65
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 43499, "promoEligible" = true WHERE id = 6004; -- Canon EOS R5 Mark II Boitier
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 39899, "promoEligible" = true WHERE id = 5120; -- Sony FX3 / FX3A
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 33299, "promoEligible" = true WHERE id = 5119; -- Sony ILME-FX2
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 32299, "promoEligible" = true WHERE id = 5113; -- Sony A7 V (ILCE-7M5)
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 13799, "promoEligible" = true WHERE id = 5134; -- Sony E 16-55mm F/2.8 G
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 8399,  "promoEligible" = true WHERE id = 5132; -- Sony FE 90mm F2.8 Macro G
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 20199, "promoEligible" = true WHERE id = 5013; -- Canon EOS R6 Mark II
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 7999,  "promoEligible" = true WHERE id = 6001; -- Canon EOS R50 + 18-45mm
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 6199,  "promoEligible" = true WHERE id = 6044; -- Canon EOS R100 + 18-45mm
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 10399, "promoEligible" = true WHERE id = 6043; -- Canon EOS R10 + 18-45mm
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 48299, "promoEligible" = true WHERE id = 6002; -- Canon EOS C50
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 12999, "promoEligible" = true WHERE id = 5111; -- Sony ZV-E10 Mark II
UPDATE public."products gearshop" SET "oldPrice" = GREATEST(COALESCE("oldPrice", 0), price), price = 10499, "promoEligible" = true WHERE id = 5095; -- Nikon Z50 II Kit
UPDATE public."products gearshop" SET "oldPrice" = 1099, price = 949, "promoEligible" = true WHERE id IN (5015, 5016, 5017, 5018); -- Fujifilm Instax Mini 12 Promo

COMMIT;
