'use client';

import { resetConsent } from '@/lib/analytics/consent';

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={resetConsent} className="link link-hover">
      {label}
    </button>
  );
}
