'use client';

import { useState } from 'react';
import { FormField } from '@/components/auth/FormField';
import { SERPPreview } from '@/components/SERPPreview';
import { useFirstUse } from '@/lib/analytics/freeTools';
import { translations, type Language } from '@/lib/i18n/ui';

/** URL de ejemplo mientras la escrita no es válida: la vista previa necesita un host. */
const FALLBACK_URL = 'https://www.example.com';

function previewUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return FALLBACK_URL;
  for (const candidate of [trimmed, `https://${trimmed}`]) {
    try {
      const url = new URL(candidate);
      if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')) return url.href;
    } catch {
      // Se prueba con el siguiente candidato
    }
  }
  return FALLBACK_URL;
}

/** Simulador SERP: todo ocurre en el navegador, lo escrito no sale de la página. */
export function SerpSimulator({ lang }: { lang: Language }) {
  const t = translations[lang].tools.serp;
  const onUse = useFirstUse('serp_simulator');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');

  const change = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    onUse();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-2">
        <FormField id="serp-title" label={t.title} value={title} onChange={(e) => change(setTitle)(e.target.value)} />
        <div className="form-control w-full">
          <div className="label pb-1">
            <label htmlFor="serp-description" className="label-text font-medium">
              {t.description}
            </label>
          </div>
          <textarea
            id="serp-description"
            rows={4}
            className="textarea textarea-bordered w-full text-base"
            value={description}
            onChange={(e) => change(setDescription)(e.target.value)}
          />
        </div>
        <FormField
          id="serp-url"
          label={t.url}
          type="url"
          inputMode="url"
          placeholder={t.urlPlaceholder}
          value={url}
          onChange={(e) => change(setUrl)(e.target.value)}
        />
      </div>
      <SERPPreview title={title} description={description} url={previewUrl(url)} lang={lang} />
    </div>
  );
}
