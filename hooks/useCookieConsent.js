'use client';

import { useEffect, useState } from 'react';

import { COOKIE_CONSENT_EVENT, getCookieConsent } from '@lib/cookie-consent';

// undefined while the cookie hasn't been read yet (server render and first
// client render), then 'accepted' | 'rejected' | null (no choice yet).
export default function useCookieConsent() {
  const [consent, setConsent] = useState(undefined);

  useEffect(() => {
    setConsent(getCookieConsent());

    const handleChange = event => setConsent(event.detail);
    window.addEventListener(COOKIE_CONSENT_EVENT, handleChange);

    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, handleChange);
  }, []);

  return consent;
}
