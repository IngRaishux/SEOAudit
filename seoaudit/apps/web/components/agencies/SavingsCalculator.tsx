'use client';

import { useId, useRef, useState } from 'react';
import { fill } from '@/components/landing/fill';
import {
  SAVINGS_DEFAULTS,
  SAVINGS_FIELDS,
  SAVINGS_LIMITS,
  calculateSavings,
  formatSavingsAmount,
  formatSavingsNumber,
  isValidSavingsInput,
  type SavingsField,
} from '@/lib/agencies/savings';
import { trackEvent } from '@/lib/analytics/gtag';
import type { Language } from '@/lib/i18n/ui';
import type { AgencyTexts } from './types';

type RawValues = Record<SavingsField, string>;

function initialValues(lang: Language): RawValues {
  const { clients, manualHours, toolHours, hourlyRate } = SAVINGS_DEFAULTS[lang];
  return {
    clients: String(clients),
    manualHours: String(manualHours),
    toolHours: String(toolHours),
    hourlyRate: String(hourlyRate),
  };
}

/** Las cifras no salen del navegador: el evento de uso no las incluye. */
export function SavingsCalculator({ texts, lang }: { texts: AgencyTexts['calculator']; lang: Language }) {
  const id = useId();
  const [values, setValues] = useState<RawValues>(() => initialValues(lang));
  // Último resultado válido: se conserva mientras algún campo está vacío o fuera de rango
  const [savings, setSavings] = useState(() => calculateSavings(SAVINGS_DEFAULTS[lang]));
  const tracked = useRef(false);

  const handleChange = (field: SavingsField, raw: string) => {
    if (!tracked.current) {
      tracked.current = true;
      trackEvent('agency_calculator_use', {});
    }
    const next = { ...values, [field]: raw };
    setValues(next);
    if (SAVINGS_FIELDS.every((key) => isValidSavingsInput(key, next[key]))) {
      setSavings(
        calculateSavings({
          clients: Number(next.clients),
          manualHours: Number(next.manualHours),
          toolHours: Number(next.toolHours),
          hourlyRate: Number(next.hourlyRate),
        })
      );
    }
  };

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body grid grid-cols-1 lg:grid-cols-2 gap-8 p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
          {SAVINGS_FIELDS.map((field) => {
            const { min, max, step } = SAVINGS_LIMITS[field];
            const invalid = !isValidSavingsInput(field, values[field]);
            const inputId = `${id}-${field}`;
            const hintId = `${inputId}-hint`;
            const range = field === 'clients' ? texts.rangeInteger : texts.range;
            return (
              // justify-end: los campos de una fila quedan alineados aunque una etiqueta ocupe dos líneas.
              // grow-0 en los textos: `card-body` de daisyUI hace crecer cualquier <p>
              <div key={field} className="flex flex-col justify-end min-w-0">
                <label htmlFor={inputId} className="mb-2 font-medium text-base-content">
                  {texts.fields[field]}
                </label>
                <input
                  id={inputId}
                  type="number"
                  inputMode={field === 'clients' ? 'numeric' : 'decimal'}
                  min={min}
                  max={max}
                  step={step}
                  value={values[field]}
                  onChange={(event) => handleChange(field, event.target.value)}
                  aria-invalid={invalid}
                  aria-describedby={hintId}
                  className={`input input-bordered w-full ${invalid ? 'input-error' : ''}`}
                />
                <p id={hintId} className={`mt-1 grow-0 text-sm ${invalid ? 'text-error font-medium' : 'text-base-content/70'}`}>
                  {fill(range, { min: formatSavingsNumber(min, lang), max: formatSavingsNumber(max, lang) })}
                </p>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col justify-center gap-2 rounded-box bg-base-200 p-6 text-center min-w-0">
          <h3 className="font-semibold text-base-content">{texts.resultTitle}</h3>
          <div aria-live="polite" aria-atomic="true">
            <p className="text-3xl sm:text-4xl font-bold text-base-content break-words">{formatSavingsAmount(savings.amount, lang)}</p>
            <p className="mt-1 text-xl text-base-content">
              {fill(savings.hours === 1 ? texts.hoursOne : texts.hoursOther, { count: formatSavingsNumber(savings.hours, lang) })}
            </p>
          </div>
          <p className="mt-2 grow-0 text-sm text-base-content/70">{texts.note}</p>
          <p className="grow-0 text-sm text-base-content/70">{texts.privacy}</p>
        </div>
      </div>
    </div>
  );
}
