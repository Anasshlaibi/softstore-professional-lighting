-- GearShop Maroc — B&H-Style Description & Multi-Image Gallery Enrichment
-- Run in Supabase Dashboard > SQL Editor (atomic transaction)

BEGIN;

-- 1. ATOMOS NINJA V (ID 15) — Full B&H-Style French Pro Description + 4 Real Photos
UPDATE public."products gearshop"
SET
  gallery = '[
    "/images/products/atomos-ninja-v-occasion-kit.jpg",
    "/images/products/atomos-ninja-v-occasion-camera.jpg",
    "/images/products/atomos-ninja-v-occasion-lunchbox.jpg",
    "/images/products/atomos-ninja-v-occasion-ssd.jpg"
  ]'::jsonb,
  "desc" = '<h3>Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR — Occasion Certifiée (État 9.5/10 — Comme Neuf)</h3>
<p>Le <strong>Atomos Ninja V</strong> est la référence mondiale des moniteurs-enregistreurs 5 pouces pour cinéastes, vidéastes mariage, documentaristes et créateurs exigeants au Maroc. Cet exemplaire d''occasion certifiée a été entièrement inspecté et testé par les techniciens GearShop à Casablanca et est livré en <strong>pack complet prêt à tourner à 4 900 DH (au lieu de 8 500 DH)</strong>.</p>
<h4>Points Forts Techniques (B&amp;H Pro Spec)</h4>
<ul>
  <li><strong>Écran IPS 5" Ultra-Lumineux 1000 nits HDR</strong> : Lisibilité parfaite en plein soleil au Maroc, affichage 10-bit (8+2 FRC) avec calibration couleur AtomHDR.</li>
  <li><strong>Enregistrement Interne 4K60p 10-bit 4:2:2 &amp; Apple ProRes RAW</strong> : Débloquez le vrai potentiel de vos caméras Sony (FX3, FX30, A7 IV, A7S III), Canon (R5, R5 C, R6 II), Nikon (Z6 III, Z8, Z9) et Panasonic Lumix (S5II, GH6) via HDMI 2.0 sans limite de durée.</li>
  <li><strong>Outils de Monitoring Cinéma Complets</strong> : Waveform, RGB Parade, Vectorscope, False Color, Focus Peaking, Zebras, Anamorphic De-squeeze et chargement de LUTs 3D personnalisées.</li>
  <li><strong>Châssis Aluminium CNC Ultra-Robuste</strong> : Poids plume (360g) avec pas de vis 1/4"-20 anti-rotation haut et bas pour montage direct sur cage SmallRig ou stabilisateur.</li>
</ul>
<h4>Contenu du Pack Complet Inclus (Pièce Unique)</h4>
<ul>
  <li>Moniteur-Enregistreur Atomos Ninja V 5" 4K HDR (État comme neuf)</li>
  <li><strong>Disque SSD 500 Go + Boîtier Lunchbox</strong> (prêt pour enregistrer en ProRes 4K)</li>
  <li><strong>Valise rigide de transport</strong> avec mousse de protection</li>
  <li><strong>Batterie NP-F + 2x Câbles HDMI haute vitesse</strong></li>
</ul>
<p><em>Livraison express 24h-48h partout au Maroc (Casablanca, Rabat, Marrakech, Tanger, Agadir) avec paiement à la livraison (COD) et vérification avant paiement.</em></p>'
WHERE id = 15;

-- 2. MULTI-IMAGE GALLERIES FOR PRODUCTS WITH EXTRA PHOTOS ON DISK
UPDATE public."products gearshop"
SET gallery = '[
  "/images/products/canon-eos-r5-mark-ii-objectif-rf-24-105mm-l-is-usm.webp",
  "/images/products/canon-eos-r5-mark-ii-2.webp",
  "/images/products/canon-eos-r5-mark-ii-3.webp",
  "/images/products/canon-eos-r5-mark-ii-4.webp"
]'::jsonb
WHERE id = 6005;

UPDATE public."products gearshop"
SET gallery = '[
  "/images/products/dji-osmo-pocket-4-pro.webp",
  "/images/products/dji-osmo-pocket-4-pro-1.jpg",
  "/images/products/dji-osmo-pocket-4-pro-2.png",
  "/images/products/dji-osmo-pocket-4-pro-3.png",
  "/images/products/dji-osmo-pocket-4-pro-4.png",
  "/images/products/dji-osmo-pocket-4-pro-5.png",
  "/images/products/dji-osmo-pocket-4-pro-6.png",
  "/images/products/dji-osmo-pocket-4-pro-combo.png"
]'::jsonb
WHERE id = 3001;

-- 3. ENRICH SHORT DESCRIPTIONS ON 7ARTISANS FULL-FRAME AF LENSES (1015-1027)
UPDATE public."products gearshop"
SET "desc" = '<h3>' || name || ' — Objectif Plein Format Autofocus F1.8 Haute Précision</h3>
<p>Conçu pour les photographes et vidéastes professionnels au Maroc, le <strong>' || name || '</strong> combine une grande ouverture lumineuse <strong>F1.8</strong>, une motorisation <strong>Autofocus STM silencieuse</strong> (compatible Eye-AF / détection visage &amp; animaux) et un châssis métallique robuste à un prix imbattable.</p>
<h4>Points Clés &amp; Performances Optiques</h4>
<ul>
  <li><strong>Couverture Plein Format (Full Frame 24x36)</strong> : Piqué homogène du centre aux bords dès la pleine ouverture F1.8, idéal en basse lumière, mariage, reportage et tournage vidéo.</li>
  <li><strong>Autofocus STM Rapide &amp; Silencieux</strong> : Suivi fluide sans bruit mécanique, parfaitement adapté aux interviews, clips et vlogs sur stabilisateur.</li>
  <li><strong>Port USB-C intégré</strong> : Mise à jour facile du firmware pour une compatibilité durable avec les nouveaux boîtiers.</li>
  <li><strong>Garantie Officielle GearShop Maroc</strong> : 1 an SAV local à Casablanca, livraison express 24h-48h partout au Maroc avec paiement à la livraison (COD) et facture ICE disponible.</li>
</ul>'
WHERE id IN (1015, 1016, 1017, 1018, 1020, 1022, 1023, 1024, 1025, 1026, 1027);

-- 4. ENRICH SHORT DESCRIPTIONS ON 7ARTISANS 35MM F1.4 MARK III (1028-1031) & VISION 16MM T2.1 (1057)
UPDATE public."products gearshop"
SET "desc" = '<h3>' || name || ' — Focale Fixe Plein Format Ultra-Lumineuse F1.4</h3>
<p>Le <strong>' || name || '</strong> offre un rendu cinématographique organique et un bokeh crémeux grâce à son ouverture <strong>F1.4</strong>. Sa construction entièrement métallique compacte en fait le compagnon idéal pour la photo de rue, le portrait lifestyle et la vidéo créative au Maroc.</p>
<h4>Points Clés</h4>
<ul>
  <li><strong>Ouverture F1.4 ultra-lumineuse</strong> : Excellente séparation du sujet et performances remarquables en nocturne / intérieur.</li>
  <li><strong>Bague de mise au point fluide tout métal</strong> : Précision mécanique inspirée des optiques vintage et cinéma.</li>
  <li><strong>Format compact &amp; léger</strong> : Parfait en voyage, documentaire et reportage discret.</li>
  <li><strong>Distributeur Officiel 7Artisans Maroc</strong> : Garantie 1 an SAV Casablanca, paiement à la livraison 24h-48h.</li>
</ul>'
WHERE id IN (1028, 1029, 1030, 1031);

UPDATE public."products gearshop"
SET "desc" = '<h3>7Artisans Vision 16mm T2.1 Cinéma Fuji X (Titanium Gray) — Optique Ciné Grand-Angle</h3>
<p>La lentille cinéma <strong>7Artisans Vision 16mm T2.1</strong> en finition Titanium Gray est dédiée aux cinéastes Fujifilm X-Mount (X-H2S, X-H2, X-T5, X-S20). Son ouverture constante <strong>T2.1</strong> et ses bagues crantées standard cinéma 0.8 MOD offrent un contrôle manuel millimétré sur follow-focus.</p>
<h4>Points Clés Cinéma</h4>
<ul>
  <li><strong>Ouverture T2.1 calibrée cinéma</strong> avec diaphragme continu sans clic (de-clicked).</li>
  <li><strong>Course de mise au point longue (270°)</strong> et focus breathing minimal pour des bascules de point fluides.</li>
  <li><strong>Construction métallique tout-terrain</strong>, garantie officielle 1 an GearShop Maroc.</li>
</ul>'
WHERE id = 1057;

-- 5. ENRICH SHORT DESCRIPTIONS ON K&F CONCEPT 82MM FILTERS & ACCESSORIES (2002-2009)
UPDATE public."products gearshop"
SET "desc" = '<h3>' || name || ' — Qualité Optique Japonaise K&amp;F Concept</h3>
<p>Distribué officiellement par <strong>GearShop Maroc</strong>, le <strong>' || name || '</strong> est conçu pour répondre aux exigences des photographes et vidéastes professionnels au Maroc (tournages extérieurs, mariages, publicité et studio).</p>
<h4>Points Clés</h4>
<ul>
  <li><strong>Verre optique AGC haute définition</strong> avec traitement multicouche anti-reflets, hydrofuge et anti-rayures.</li>
  <li><strong>Monture aluminium aéronautique ultra-fine</strong> évitant tout vignettage sur les objectifs grand-angle.</li>
  <li><strong>Compatibilité universelle</strong> : Directement sur objectifs ⌀82mm ou sur tout objectif 37mm à 77mm via bague Step-Up.</li>
  <li><strong>Livraison express 24h-48h Maroc</strong> avec paiement à la livraison (COD) et garantie locale Casablanca.</li>
</ul>'
WHERE id IN (2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009);

COMMIT;
