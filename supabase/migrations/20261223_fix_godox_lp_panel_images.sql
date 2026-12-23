-- 2026-12-23: Replace wrong "Studio Flash Light Kit 600W" image on Godox LP-series LED panels
UPDATE "products gearshop"
SET image = '/images/products/godox-lp600bi-1.jpg',
    gallery = ARRAY['/images/products/godox-lp600bi-1.jpg']
WHERE id = 6158;

UPDATE "products gearshop"
SET image = '/images/products/godox-lp600r-1.jpg',
    gallery = ARRAY[
      '/images/products/godox-lp600r-1.jpg',
      '/images/products/godox-lp600r-2.jpg',
      '/images/products/godox-lp600r-3.jpg',
      '/images/products/godox-lp600r-4.jpg'
    ]
WHERE id = 6159;

UPDATE "products gearshop"
SET image = '/images/products/godox-lp400r-1.jpg',
    gallery = ARRAY['/images/products/godox-lp400r-1.jpg']
WHERE id = 6160;
