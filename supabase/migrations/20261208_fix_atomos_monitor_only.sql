-- Fix Atomos Ninja V (ID 15): Monitor ONLY (no SSD, lunchbox, case, battery, or HDMI cables included)
-- Run in Supabase Dashboard > SQL Editor

BEGIN;

UPDATE public."products gearshop"
SET
  name = 'Atomos Ninja V 5" 4K HDR (Moniteur Seul) - Occasion Certifiée Comme Neuf',
  price = 4900,
  "oldPrice" = 8500,
  image = '/images/products/atomos-ninja-v-occasion-camera.jpg',
  gallery = '[
    "/images/products/atomos-ninja-v-occasion-camera.jpg",
    "/images/products/atomos-ninja-v-occasion-kit.jpg"
  ]'::jsonb,
  "desc" = '<h3>Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR (Moniteur Seul) — Occasion Certifiée (État 9.5/10 — Comme Neuf)</h3>
<p>Le <strong>Atomos Ninja V</strong> est la référence mondiale des moniteurs-enregistreurs 5 pouces pour cinéastes, vidéastes mariage, documentaristes et créateurs exigeants au Maroc. Cet exemplaire d''occasion certifiée a été entièrement inspecté et testé par les techniciens GearShop à Casablanca et est proposé à un prix exceptionnel de <strong>4 900 DH (au lieu de 8 500 DH)</strong>.</p>
<h4>Points Forts Techniques (B&amp;H Pro Spec)</h4>
<ul>
  <li><strong>Écran IPS 5" Ultra-Lumineux 1000 nits HDR</strong> : Lisibilité parfaite en plein soleil au Maroc, affichage 10-bit (8+2 FRC) avec calibration couleur AtomHDR.</li>
  <li><strong>Enregistrement 4K60p 10-bit 4:2:2 &amp; Apple ProRes RAW</strong> : Débloquez tout le potentiel de vos caméras Sony (FX3, FX30, A7 IV, A7S III), Canon (R5, R5 C, R6 II), Nikon (Z6 III, Z8, Z9) et Panasonic Lumix (S5II, GH6) via HDMI 2.0.</li>
  <li><strong>Outils de Monitoring Cinéma Complets</strong> : Waveform, RGB Parade, Vectorscope, False Color, Focus Peaking, Zebras, Anamorphic De-squeeze et LUTs 3D personnalisées.</li>
  <li><strong>Châssis Aluminium CNC Ultra-Robuste</strong> : Poids plume (360g) avec pas de vis 1/4"-20 anti-rotation haut et bas.</li>
</ul>
<h4>Ce qui est inclus</h4>
<ul>
  <li><strong>Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR (Moniteur seul — État comme neuf)</strong></li>
  <li><em>Note transparente : vendu en moniteur seul (disque SSD, batterie NP-F, câbles HDMI et valise non inclus).</em></li>
</ul>
<p><em>Pièce unique en stock à Casablanca — livraison express 24h-48h partout au Maroc avec paiement à la livraison (COD) et vérification avant paiement.</em></p>'
WHERE id = 15;

COMMIT;
