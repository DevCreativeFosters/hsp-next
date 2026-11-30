'use client';

import Link from 'next/link';

import useCookieConsent from '@hooks/useCookieConsent';

import {
  COOKIE_CONSENT_ACCEPTED,
  COOKIE_CONSENT_REJECTED,
  setCookieConsent,
} from '@lib/cookie-consent';
import routes from '@lib/routes';

import Button from '@components/button/button';

import styles from './cookie-banner.module.scss';

export default function CookieBanner() {
  const consent = useCookieConsent();

  // undefined = not read yet, 'accepted' / 'rejected' = already chosen.
  if (consent !== null) return null;

  return (
    <section aria-label="Cookie notice" className={styles.banner}>
      <p className={styles.text}>
        We use cookies to make our website work, understand how it&apos;s used
        and show you relevant ads. Click Accept to allow all cookies, or Reject
        to keep only the ones the site needs to work. Read more in our{' '}
        <Link className={styles.link} href={routes.privacyAndTerms}>
          Privacy Policy
        </Link>
        .
      </p>
      <div className={styles.actions}>
        <Button
          onClick={() => setCookieConsent(COOKIE_CONSENT_REJECTED)}
          size="large"
          variant="secondary"
        >
          Reject
        </Button>
        <Button
          onClick={() => setCookieConsent(COOKIE_CONSENT_ACCEPTED)}
          size="large"
          variant="primary"
        >
          Accept
        </Button>
      </div>
    </section>
  );
}
