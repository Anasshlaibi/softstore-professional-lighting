-- Update Sony Cinema Line FX5 (6114) and Sony DVF-EL1 Viewfinder (6115)
-- to use their official Sony studio product photos instead of the FX3 fallback.
UPDATE public."products gearshop"
SET
  image = '/images/products/sony-cinema-line-fx5.jpg',
  gallery = '["/images/products/sony-cinema-line-fx5.jpg"]'::jsonb
WHERE id = 6114;

UPDATE public."products gearshop"
SET
  image = '/images/products/sony-dvf-el1.jpg',
  gallery = '["/images/products/sony-dvf-el1.jpg"]'::jsonb
WHERE id = 6115;
