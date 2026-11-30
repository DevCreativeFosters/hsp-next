'use client';

import { GoogleTagManager } from '@next/third-parties/google';
import Script from 'next/script';

import useCookieConsent from '@hooks/useCookieConsent';

import { COOKIE_CONSENT_ACCEPTED } from '@lib/cookie-consent';

// Loads Google Tag Manager only once the visitor has clicked Accept on the
// cookie banner. The GTM container fires non-Google tags too (Meta, TikTok,
// LinkedIn, Bing, Clarity, ...) that ignore Google Consent Mode, so not
// loading the container at all is the only way Reject reliably means "no
// tracking". window.gtag is defined here too, so lib/gtag-user-data.js
// (enhanced conversions) is a no-op until Accept.
export default function ConsentGatedTags({ gtmId }) {
  const consent = useCookieConsent();

  if (consent !== COOKIE_CONSENT_ACCEPTED) return null;

  return (
    <>
      <GoogleTagManager gtmId={gtmId} />
      <Script id="gtag-user-data" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gtmId}', {'allow_enhanced_conversions': true});
        `}
      </Script>
    </>
  );
}
