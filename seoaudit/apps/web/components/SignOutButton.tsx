'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@seo-optimizer/ui';
import { landingPath } from '@/lib/i18n/language';
import { useI18n, useCurrentLanguage } from '@/lib/i18n/useI18n';

export function SignOutButton() {
  const lang = useCurrentLanguage();
  const { t } = useI18n(lang);

  // La landing fija el idioma por su URL: volver siempre a `/` pasaba a español a quien usa inglés
  const handleSignOut = async () => {
    await signOut({ callbackUrl: landingPath(lang) });
  };

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleSignOut}
    >
      {t('header.logout')}
    </Button>
  );
}
