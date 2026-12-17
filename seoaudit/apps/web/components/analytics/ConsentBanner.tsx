'use client';

import Link from 'next/link';
import { Button } from '@seo-optimizer/ui';
import { setConsent } from '@/lib/analytics/consent';
import type { Language } from '@/lib/i18n/ui';
import { useCurrentLanguage, useI18n } from '@/lib/i18n/useI18n';

export type PrivacyPaths = Record<Language, string | undefined>;

export function ConsentBanner({ privacyPaths }: { privacyPaths: PrivacyPaths }) {
  const lang = useCurrentLanguage();
  const { t } = useI18n(lang);
  const privacy = privacyPaths[lang];

  return (
    <section
      aria-label={t('consent.title')}
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-box border border-base-300 bg-base-100 p-4 shadow-lg sm:flex sm:items-center sm:gap-6"
    >
      <p className="text-sm">
        {t('consent.message')}{' '}
        {privacy && (
          <Link href={privacy} className="link">
            {t('consent.privacy')}
          </Link>
        )}
      </p>
      {/* Mismo peso visual: rechazar es tan fácil como aceptar */}
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <Button variant="secondary" onClick={() => setConsent('denied')}>
          {t('consent.reject')}
        </Button>
        <Button variant="secondary" onClick={() => setConsent('granted')}>
          {t('consent.accept')}
        </Button>
      </div>
    </section>
  );
}
