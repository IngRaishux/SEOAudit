'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useConsent } from '@/lib/analytics/consent';
import { disableAnalytics, enableAnalytics, trackPageView, trackPendingSignup } from '@/lib/analytics/gtag';
import { ConsentBanner, type PrivacyPaths } from './ConsentBanner';

/** Google Analytics con consentimiento previo: sin aceptar no se carga nada de Google. */
export function Analytics({ measurementId, privacyPaths }: { measurementId: string; privacyPaths: PrivacyPaths }) {
  const consent = useConsent();
  const pathname = usePathname();

  useEffect(() => {
    if (consent === 'granted') {
      enableAnalytics(measurementId);
      trackPageView();
      trackPendingSignup();
    } else if (consent !== null) {
      disableAnalytics(measurementId);
    }
  }, [consent, measurementId, pathname]);

  return (
    <>
      {consent === 'granted' && <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} />}
      {consent === 'pending' && <ConsentBanner privacyPaths={privacyPaths} />}
    </>
  );
}
