'use client';

import { Toaster } from '@seo-optimizer/ui';
import { useCurrentLanguage, useI18n } from '@/lib/i18n/useI18n';

/** Toaster compartido con sus textos en el idioma actual. */
export function AppToaster() {
  const { t } = useI18n(useCurrentLanguage());
  return (
    <Toaster
      closeLabel={t('common.close')}
      notificationLabel={t('a11y.notification')}
      viewportLabel={t('a11y.notifications')}
    />
  );
}
