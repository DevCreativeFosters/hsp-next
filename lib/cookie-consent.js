// Visitor's cookie choice from the cookie banner, kept in a first-party
// cookie for 12 months. Until it is 'accepted', Google Tag Manager (and with
// it GA4, Google Ads, Meta, TikTok, LinkedIn, Bing, Clarity, ...) is never
// loaded — see components/consent-gated-tags.

export const COOKIE_CONSENT_NAME = 'hsp_cookie_consent';
export const COOKIE_CONSENT_EVENT = 'hsp:cookie-consent';
export const COOKIE_CONSENT_ACCEPTED = 'accepted';
export const COOKIE_CONSENT_REJECTED = 'rejected';

const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
const VALID_VALUES = [COOKIE_CONSENT_ACCEPTED, COOKIE_CONSENT_REJECTED];

// 'accepted' | 'rejected' | null (no choice yet)
export function getCookieConsent() {
  if (typeof document === 'undefined') return null;

  const value = document.cookie
    .split('; ')
    .find(cookie => cookie.startsWith(`${COOKIE_CONSENT_NAME}=`))
    ?.split('=')[1];

  return VALID_VALUES.includes(value) ? value : null;
}

export function setCookieConsent(value) {
  if (typeof document === 'undefined' || !VALID_VALUES.includes(value)) return;

  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_CONSENT_NAME}=${value}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;

  window.dispatchEvent(
    new CustomEvent(COOKIE_CONSENT_EVENT, { detail: value }),
  );
}
