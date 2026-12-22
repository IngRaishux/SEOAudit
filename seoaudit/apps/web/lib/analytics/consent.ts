import { useSyncExternalStore } from 'react';

export type Consent = 'granted' | 'denied';

const CONSENT_COOKIE = 'analytics_consent';
const CONSENT_EVENT = 'analytics-consent-change';
const SIX_MONTHS_SECONDS = 60 * 60 * 24 * 180;

function readConsent(): Consent | 'pending' {
  const value = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(`${CONSENT_COOKIE}=`))
    ?.split('=')[1];
  return value === 'granted' || value === 'denied' ? value : 'pending';
}

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

/** null en el servidor y durante la hidratación; 'pending' si el visitante aún no decide. */
export function useConsent(): Consent | 'pending' | null {
  return useSyncExternalStore<Consent | 'pending' | null>(subscribe, readConsent, () => null);
}

export function setConsent(consent: Consent) {
  document.cookie = `${CONSENT_COOKIE}=${consent}; path=/; max-age=${SIX_MONTHS_SECONDS}; samesite=lax`;
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

/** Olvida la decisión: el aviso vuelve a aparecer. */
export function resetConsent() {
  document.cookie = `${CONSENT_COOKIE}=; path=/; max-age=0; samesite=lax`;
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
