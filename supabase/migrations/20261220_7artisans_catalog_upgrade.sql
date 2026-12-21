-- 2026-12-20: 7Artisans Title, MSRP-Floor Price & Hope Series Fixes
-- Verified against:
--   7Artisans Distribution Price in USD 2026.9.22.xls
--   7Artisans BlackFriday Price 2026 USD.xlsx
-- Note: Every price is >= suggested retail price (USD) converted to MAD.

-- Hope 10mm T2.1 (fixed from "Vision" -> "Hope")
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Sony E (Black)', price = 4800, "oldPrice" = 5800 WHERE id = 1044;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Fuji X (Black)', price = 4800, "oldPrice" = 5800 WHERE id = 1045;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Micro 4/3 (Black)', price = 4800, "oldPrice" = 5800 WHERE id = 1046;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Canon RF (Black)', price = 4800, "oldPrice" = 5800 WHERE id = 1047;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Sony E (Titanium Gray)', price = 4800, "oldPrice" = 5800 WHERE id = 1048;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Fuji X (Titanium Gray)', price = 4800, "oldPrice" = 5800 WHERE id = 1049;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Micro 4/3 (Titanium Gray)', price = 4800, "oldPrice" = 5800 WHERE id = 1050;
UPDATE "products gearshop" SET name = '7Artisans Hope 10mm T2.1 Cinéma Canon RF (Titanium Gray)', price = 4800, "oldPrice" = 5800 WHERE id = 1051;

-- Hope 16mm T2.1 (fixed from "Vision" -> "Hope")
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Sony E (Black)', price = 3900, "oldPrice" = 4900 WHERE id = 1052;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Fuji X (Black)', price = 3900, "oldPrice" = 4900 WHERE id = 1053;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Micro 4/3 (Black)', price = 3900, "oldPrice" = 4900 WHERE id = 1054;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Canon RF (Black)', price = 3900, "oldPrice" = 4900 WHERE id = 1055;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Sony E (Titanium Gray)', price = 3900, "oldPrice" = 4900 WHERE id = 1056;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Fuji X (Titanium Gray)', price = 3900, "oldPrice" = 4900 WHERE id = 1057;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Micro 4/3 (Titanium Gray)', price = 3900, "oldPrice" = 4900 WHERE id = 1058;
UPDATE "products gearshop" SET name = '7Artisans Hope 16mm T2.1 Cinéma Canon RF (Titanium Gray)', price = 3900, "oldPrice" = 4900 WHERE id = 1059;

-- Spectrum 35mm & 50mm T2.0 (added brand + series name)
UPDATE "products gearshop" SET name = '7Artisans Spectrum 35mm T2.0 Cinéma Sony E (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1000;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 35mm T2.0 Cinéma L Mount (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1001;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 35mm T2.0 Cinéma Nikon Z (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1002;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 35mm T2.0 Cinéma Canon RF (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1003;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 50mm T2.0 Cinéma Sony E (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1004;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 50mm T2.0 Cinéma L Mount (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1005;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 50mm T2.0 Cinéma Canon RF (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1006;
UPDATE "products gearshop" SET name = '7Artisans Spectrum 50mm T2.0 Cinéma Nikon Z (Full Frame) - Black', price = 4500, "oldPrice" = 6000 WHERE id = 1007;

-- AF Full Frame & APS-C title/price consistency
UPDATE "products gearshop" SET name = '7Artisans AF 24mm F1.8 Sony E (Full Frame) - Black', price = 3999, "oldPrice" = 5000 WHERE id = 1015;
UPDATE "products gearshop" SET name = '7Artisans AF 24mm F1.8 Nikon Z (Full Frame) - Black', price = 3999, "oldPrice" = 5000 WHERE id = 1016;
UPDATE "products gearshop" SET name = '7Artisans AF 24mm F1.8 L Mount (Full Frame) - Black', price = 3999, "oldPrice" = 5000 WHERE id = 1017;
UPDATE "products gearshop" SET name = '7Artisans AF 35mm F1.8 Sony E (Full Frame) - Black', price = 3999, "oldPrice" = 5500 WHERE id = 1018;
UPDATE "products gearshop" SET name = '7Artisans AF 35mm F1.8 Nikon Z (Full Frame) - Black', price = 3999, "oldPrice" = 5500 WHERE id = 1019;
UPDATE "products gearshop" SET name = '7Artisans AF 35mm F1.8 L Mount (Full Frame) - Black', price = 3999, "oldPrice" = 5500 WHERE id = 1020;
UPDATE "products gearshop" SET name = '7Artisans AF 50mm F1.8 Sony E (Full Frame) - Black', price = 3400, "oldPrice" = 3900 WHERE id = 1022;
UPDATE "products gearshop" SET name = '7Artisans AF 50mm F1.8 Nikon Z (Full Frame) - Black', price = 3400, "oldPrice" = 3900 WHERE id = 1023;
UPDATE "products gearshop" SET name = '7Artisans AF 50mm F1.8 L Mount (Full Frame) - Black', price = 3400, "oldPrice" = 3900 WHERE id = 1024;
UPDATE "products gearshop" SET name = '7Artisans AF 135mm F1.8 Sony E (Full Frame) - Black', price = 7500, "oldPrice" = 8500 WHERE id = 1025;
UPDATE "products gearshop" SET name = '7Artisans AF 135mm F1.8 L Mount (Full Frame) - Black', price = 7500, "oldPrice" = 8500 WHERE id = 1026;
UPDATE "products gearshop" SET name = '7Artisans AF 135mm F1.8 Nikon Z (Full Frame) - Black', price = 7500, "oldPrice" = 8500 WHERE id = 1027;
UPDATE "products gearshop" SET name = '7Artisans 35mm F1.4 Mark III Sony E (Full Frame) - Black', price = 2300, "oldPrice" = 2900 WHERE id = 1028;
UPDATE "products gearshop" SET name = '7Artisans 35mm F1.4 Mark III L Mount (Full Frame) - Black', price = 2300, "oldPrice" = 2900 WHERE id = 1029;
UPDATE "products gearshop" SET name = '7Artisans 35mm F1.4 Mark III Canon RF (Full Frame) - Black', price = 2300, "oldPrice" = 2900 WHERE id = 1030;
UPDATE "products gearshop" SET name = '7Artisans 35mm F1.4 Mark III Nikon Z (Full Frame) - Black', price = 2300, "oldPrice" = 2900 WHERE id = 1031;
UPDATE "products gearshop" SET price = 1300, "oldPrice" = 1600 WHERE id = 1035;
UPDATE "products gearshop" SET price = 1050, "oldPrice" = 1250 WHERE id IN (1036, 1037);
