import React, { useEffect, useRef, useState } from 'react';

interface HubSpotFormEmbedProps {
  portalId?: string;
  formId?: string;
  region?: string;
  minHeight?: number;
}

const DEFAULT_PORTAL_ID = '149930929';
const DEFAULT_FORM_ID = '2fe18055-68cd-4717-ac0c-8ac7398cca78';
const SCRIPT_ID = 'hs-forms-embed-script';

/**
 * Official HubSpot form embed (EU1), loaded only when the visitor scrolls near it
 * so it never affects LCP / TBT of the rest of the page.
 */
const HubSpotFormEmbed: React.FC<HubSpotFormEmbedProps> = ({
  portalId = DEFAULT_PORTAL_ID,
  formId = DEFAULT_FORM_ID,
  region = 'eu1',
  minHeight = 420,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    // Re-append the script so HubSpot re-scans the DOM on every SPA navigation.
    document.getElementById(SCRIPT_ID)?.remove();
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = `https://js-${region}.hsforms.net/forms/embed/${portalId}.js`;
    script.defer = true;
    document.body.appendChild(script);
    return () => {
      document.getElementById(SCRIPT_ID)?.remove();
    };
  }, [visible, portalId, region]);

  return (
    <div ref={containerRef} style={{ minHeight }} aria-label="Formulaire de contact GearShop">
      {visible && (
        <div
          className="hs-form-frame"
          data-region={region}
          data-form-id={formId}
          data-portal-id={portalId}
        />
      )}
    </div>
  );
};

export default HubSpotFormEmbed;
