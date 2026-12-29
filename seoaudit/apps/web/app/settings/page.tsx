'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { useI18n, useCurrentLanguage, setLanguage } from '@/lib/i18n/useI18n';
import { translations, type Language } from '@/lib/i18n/ui';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/Card';
import { Button } from '@seo-optimizer/ui';
import { toastError, toastSuccess } from '@/lib/toast';
import { FormField } from '@/components/auth/FormField';

/** Nombre de la cuenta: se guarda en `users` y se copia al token de sesión sin cerrar sesión. */
function ProfileCard({ initialName, t }: { initialName: string; t: (key: string) => string }) {
  const { update } = useSession();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('validation.required'));
      document.getElementById('profileName')?.focus();
      return;
    }

    setError(undefined);
    setIsSaving(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setName(data.name);
        await update({ name: data.name });
        toastSuccess(t('userSettings.profile.saved'), t('common.success'));
      } else if (data.code === 'VALIDATION_ERROR') {
        setError(t('validation.required'));
      } else {
        toastError(t('errors.serverError'), t('common.error'));
      }
    } catch (err) {
      console.error('Error saving profile:', err);
      toastError(t('errors.serverError'), t('common.error'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('userSettings.profile.title')}</CardTitle>
      </CardHeader>
      <form noValidate onSubmit={handleSubmit}>
        <CardContent>
          <FormField
            id="profileName"
            type="text"
            autoComplete="name"
            label={t('userSettings.profile.name')}
            value={name}
            maxLength={100}
            onChange={(e) => {
              setName(e.target.value);
              setError(undefined);
            }}
            error={error}
            disabled={isSaving}
          />
        </CardContent>
        <CardFooter>
          <Button type="submit" variant="primary" isLoading={isSaving} loadingText={t('common.loading')}>
            {t('userSettings.profile.save')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function UserSettingsPage() {
  const { data: session, status } = useSession();
  const currentLang = useCurrentLanguage();
  const { t } = useI18n(currentLang);

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [language, setLanguageState] = useState<Language>(currentLang);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);

  // Si el idioma cambia fuera de esta página, el selector lo refleja (patrón "estado del render anterior")
  const [syncedLang, setSyncedLang] = useState<Language>(currentLang);
  if (syncedLang !== currentLang) {
    setSyncedLang(currentLang);
    setLanguageState(currentLang);
  }

  // Mientras useSession carga, session es undefined: redirigir entonces sacaba a usuarios con sesión.
  // update() también pone 'loading', pero conserva la sesión: ahí la página no debe desmontarse
  if (status === 'loading' && !session) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg" aria-label={t('common.loading')} />
      </div>
    );
  }

  if (!session?.user) {
    redirect('/login');
  }

  const handleSave = async () => {
    // `t` es la del render anterior: los avisos usan el idioma recién elegido, como el resto de la página
    const { userSettings, errors } = translations[language];
    try {
      setLanguage(language);

      const res = await fetch('/api/user/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme,
          language,
          emailNotifications,
          weeklyReport,
        }),
      });

      if (res.ok) {
        toastSuccess(userSettings.saved);
        setTimeout(() => window.location.reload(), 800);
      } else {
        toastError(errors.serverError);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toastError(errors.serverError);
    }
  };

  return (
    <div className="min-h-screen bg-base-100">
      <div className="max-w-2xl mx-auto p-4 md:p-8">
        <h1 className="text-4xl font-bold mb-8">{t('userSettings.title')}</h1>

        <div className="space-y-6">
          <ProfileCard initialName={session.user.name ?? ''} t={t} />

          {/* User Information Card */}
          <Card>
            <CardHeader>
              <CardTitle>{t('common.email')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-base-content/70 mb-1">
                    {t('common.email')}
                  </p>
                  <p className="text-base-content font-medium break-words">
                    {session.user.email}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-base-content/70 mb-1">
                    {t('common.organizations')}
                  </p>
                  <p className="text-base-content font-medium">
                    {session.user.organizations?.length || 0}{' '}
                    {t('common.organization')}
                    {(session.user.organizations?.length || 0) !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preferences Card */}
          <Card>
            <CardHeader>
              <CardTitle>
                {t('userSettings.preferences')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Language */}
              <div>
                <label className="block text-sm font-medium text-base-content mb-2">
                  {t('userSettings.language')}
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguageState(e.target.value as Language)}
                  className="select select-bordered w-full"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>

              {/* Theme */}
              <div>
                <label className="block text-sm font-medium text-base-content mb-2">
                  {t('userSettings.theme')}
                </label>
                <select
                  value={theme}
                  onChange={(e) =>
                    setTheme(e.target.value as 'light' | 'dark' | 'system')
                  }
                  className="select select-bordered w-full"
                >
                  <option value="system">{t('userSettings.themes.system')}</option>
                  <option value="light">{t('userSettings.themes.light')}</option>
                  <option value="dark">{t('userSettings.themes.dark')}</option>
                </select>
              </div>

              {/* Email Notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-base-content mb-1">
                    {t('userSettings.emailNotifications')}
                  </label>
                  <p className="text-sm text-base-content/70">
                    {t('common.email')}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="checkbox checkbox-primary"
                />
              </div>

              {/* Weekly Report */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-base-content mb-1">
                    {t('userSettings.weeklyReport')}
                  </label>
                  <p className="text-sm text-base-content/70">
                    {t('common.email')}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={weeklyReport}
                  onChange={(e) => setWeeklyReport(e.target.checked)}
                  className="checkbox checkbox-primary"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Button variant="primary" onClick={handleSave}>
                {t('userSettings.saveSettings')}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
