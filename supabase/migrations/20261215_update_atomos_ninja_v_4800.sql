-- Update Atomos Ninja V (ID 15): New used unit at 4,800 DH (Monitor + HDMI Cable + Charger + Battery)
-- Previous 5,500 DH full pack was sold.
-- Run in Supabase Dashboard > SQL Editor

BEGIN;

UPDATE public."products gearshop"
SET
  name = 'Atomos Ninja V 5" 4K HDR (Moniteur + Câble + Chargeur + Batterie) - Occasion',
  price = 4800,
  "oldPrice" = 8500,
  "inStock" = true,
  "promoEligible" = true,
  image = '/images/products/atomos-ninja-v-occasion-camera.jpg',
  gallery = '[
    "/images/products/atomos-ninja-v-occasion-camera.jpg",
    "/images/products/atomos-ninja-v-occasion-kit.jpg"
  ]'::jsonb,
  specs = '[
    "État : Occasion Certifiée (Testé à Casablanca)",
    "Écran 5\" 1000 nits HDR 4K60p ProRes RAW",
    "Inclus : Moniteur Atomos Ninja V 5\"",
    "Inclus : Câble HDMI",
    "Inclus : Batterie NP-F",
    "Inclus : Chargeur de Batterie",
    "Garantie 3 Mois GearShop"
  ]'::jsonb,
  "desc" = '<h3>Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR — Occasion Certifiée (4 800 DH)</h3>
<p>Le <strong>Atomos Ninja V</strong> est la référence mondiale des moniteurs-enregistreurs 5 pouces pour cinéastes, vidéastes mariage, documentaristes et créateurs exigeants au Maroc. Cet exemplaire d''occasion a été entièrement inspecté et testé par nos techniciens à Casablanca et est proposé à <strong>4 800 DH (au lieu de 8 500 DH)</strong>.</p>
<h4>Points Forts Techniques</h4>
<ul>
  <li><strong>Écran IPS 5" Ultra-Lumineux 1000 nits HDR</strong> : Lisibilité parfaite en plein soleil au Maroc, affichage 10-bit avec calibration couleur AtomHDR.</li>
  <li><strong>Enregistrement 4K60p 10-bit 4:2:2 &amp; Apple ProRes RAW</strong> : Compatible Sony (FX3, FX30, A7 IV, A7S III), Canon (R5, R5 C, R6 II), Nikon (Z6 III, Z8, Z9, ZR) et Lumix via HDMI 2.0.</li>
  <li><strong>Outils de Monitoring Cinéma Complets</strong> : Waveform, RGB Parade, Vectorscope, False Color, Focus Peaking, Zebras et LUTs 3D personnalisées.</li>
  <li><strong>Châssis Aluminium CNC Ultra-Robuste</strong> : Compact (360g) avec pas de vis 1/4"-20 anti-rotation haut et bas.</li>
</ul>
<h4>Ce qui est inclus dans cette annonce</h4>
<ul>
  <li><strong>Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR (Occasion certifiée)</strong></li>
  <li><strong>Câble HDMI</strong></li>
  <li><strong>Batterie NP-F</strong></li>
  <li><strong>Chargeur de batterie</strong></li>
</ul>
<p><em>Pièce unique en stock à Casablanca — livraison express 24h-48h partout au Maroc avec paiement à la livraison (COD) et vérification avant paiement.</em></p>'
WHERE id = 15;

COMMIT;
