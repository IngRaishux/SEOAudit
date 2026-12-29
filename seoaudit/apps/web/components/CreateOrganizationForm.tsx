'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input } from '@seo-optimizer/ui';
import { useI18n, useCurrentLanguage } from '@/lib/i18n/useI18n';
import { toastError, toastSuccess } from '@/lib/toast';
import { RiAddLine, RiSave2Line } from '@remixicon/react';
import { FormField } from '@/components/auth/FormField';
import { peekPendingSite } from '@/lib/free/pendingSite';

interface CreateOrganizationFormProps {
  /** onboarding: primera organización tras el registro; list: alta desde la lista de organizaciones */
  variant?: 'onboarding' | 'list';
}

export function CreateOrganizationForm({ variant = 'list' }: CreateOrganizationFormProps) {
  const router = useRouter();
  const lang = useCurrentLanguage();
  const { t } = useI18n(lang);

  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // En onboarding el error de nombre vacío va junto al campo, solo tras el primer intento
  const [submitted, setSubmitted] = useState(false);
  const isOnboarding = variant === 'onboarding';
  const nameError = isOnboarding && submitted && !name.trim() ? t('validation.required') : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitted(true);
    if (!name.trim()) {
      if (isOnboarding) document.getElementById('organizationName')?.focus();
      else toastError(t('validation.required'), t('common.error'));
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        toastError(data.error || t('errors.serverError'), t('common.error'));
        return;
      }

      const data = await res.json();
      toastSuccess(t('organizationSettings.createSuccess'), t('common.success'));
      const orgId = data.organization._id;
      // El rastreador consume el sitio recordado del analizador gratuito; aquí solo se consulta
      router.push(
        isOnboarding && peekPendingSite() ? `/crawler?org=${orgId}` : `/dashboard?org=${orgId}`
      );
    } catch (err) {
      toastError(err instanceof Error ? err.message : t('errors.serverError'), t('common.error'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isOnboarding) {
    return (
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormField
          id="organizationName"
          type="text"
          autoComplete="organization"
          label={t('onboarding.organization.label')}
          placeholder={t('onboarding.organization.placeholder')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={nameError}
          disabled={isLoading}
          autoFocus
        />
        <Button
          type="submit"
          isLoading={isLoading}
          loadingText={t('common.loading')}
          className="w-full"
          icon={<RiAddLine className="size-4" aria-hidden="true" />}
        >
          {t('onboarding.organization.submit')}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('common.organization')}
          disabled={isLoading}
          className="flex-1"
        />
        <Button
          type="submit"
          disabled={isLoading || !name.trim()}
          className="bg-blue-600 text-white hover:bg-blue-700"
          icon={<RiSave2Line className="size-4" />}
        >
          {isLoading ? t('common.loading') : t('common.save')}
        </Button>
      </div>
    </form>
  );
}
