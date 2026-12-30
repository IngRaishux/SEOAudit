'use client';

import { useState } from 'react';
import { RiComputerLine, RiSmartphoneLine } from '@remixicon/react';
import { fill } from '@/components/content/format';
import { useFirstUse } from '@/lib/analytics/freeTools';
import { translations, type Language } from '@/lib/i18n/ui';
import { measureStatus, type LengthStatus, type MeasureText, type SerpField } from '@/lib/tools/serpCounter';

const STATUS_BADGE: Record<LengthStatus, string> = {
  empty: 'badge-ghost',
  short: 'badge-warning',
  ok: 'badge-success',
  long: 'badge-error',
};

let canvasContext: CanvasRenderingContext2D | null | undefined;

/** Medida con un canvas del navegador, creado la primera vez y reutilizado. */
const measureInBrowser: MeasureText = (text, font) => {
  if (canvasContext === undefined) {
    canvasContext = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  }
  // Sin canvas (servidor): aproximación con el ancho medio de Arial
  if (!canvasContext) return [...text].length * (font.startsWith('20px') ? 9.5 : 6.7);
  canvasContext.font = font;
  return canvasContext.measureText(text).width;
};

/** Contador de caracteres y píxeles de title y meta description. Todo ocurre en el navegador. */
export function CharacterCounter({ lang }: { lang: Language }) {
  const t = translations[lang].tools;
  const onUse = useFirstUse('character_counter');
  const [values, setValues] = useState<Record<SerpField, string>>({ title: '', description: '' });

  const fields: { field: SerpField; label: string; multiline: boolean }[] = [
    { field: 'title', label: t.counter.title, multiline: false },
    { field: 'description', label: t.counter.description, multiline: true },
  ];

  return (
    <div className="space-y-6">
      {fields.map(({ field, label, multiline }) => {
        const result = measureStatus(field, values[field], measureInBrowser);
        const id = `counter-${field}`;
        const update = (value: string) => {
          setValues((current) => ({ ...current, [field]: value }));
          onUse();
        };
        return (
          <div key={field} className="card bg-base-100 border border-base-300">
            <div className="card-body gap-3">
              <label htmlFor={id} className="font-semibold text-base-content">
                {label}
              </label>
              {multiline ? (
                <textarea
                  id={id}
                  rows={3}
                  className="textarea textarea-bordered w-full text-base"
                  value={values[field]}
                  onChange={(e) => update(e.target.value)}
                  aria-describedby={`${id}-result`}
                />
              ) : (
                <input
                  id={id}
                  type="text"
                  className="input input-bordered w-full"
                  value={values[field]}
                  onChange={(e) => update(e.target.value)}
                  aria-describedby={`${id}-result`}
                />
              )}
              <div id={`${id}-result`} aria-live="polite" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="font-medium text-base-content">{fill(t.chars, { count: result.chars })}</span>
                <span className="text-base-content/70">{fill(t.approx, { px: result.px })}</span>
                <span className="flex items-center gap-1">
                  <RiComputerLine className="size-4" aria-hidden="true" />
                  <span className="text-base-content/70">{t.desktop}</span>
                  <span className={`badge ${STATUS_BADGE[result.status.desktop]}`}>{t.counter.status[result.status.desktop]}</span>
                </span>
                <span className="flex items-center gap-1">
                  <RiSmartphoneLine className="size-4" aria-hidden="true" />
                  <span className="text-base-content/70">{t.mobile}</span>
                  <span className={`badge ${STATUS_BADGE[result.status.mobile]}`}>{t.counter.status[result.status.mobile]}</span>
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
