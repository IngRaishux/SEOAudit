import type { Language } from '@/lib/i18n/ui';

export interface SavingsInput {
  clients: number;
  /** Horas de una auditoría hecha a mano. */
  manualHours: number;
  /** Horas de la misma auditoría con SEObab. */
  toolHours: number;
  hourlyRate: number;
}

export type SavingsField = keyof SavingsInput;

export const SAVINGS_FIELDS: readonly SavingsField[] = ['clients', 'manualHours', 'toolHours', 'hourlyRate'];

export const SAVINGS_LIMITS: Record<SavingsField, { min: number; max: number; step: number }> = {
  clients: { min: 1, max: 500, step: 1 },
  manualHours: { min: 0, max: 200, step: 0.5 },
  toolHours: { min: 0, max: 200, step: 0.5 },
  hourlyRate: { min: 0, max: 100_000, step: 1 },
};

export const SAVINGS_DEFAULTS: Record<Language, SavingsInput> = {
  es: { clients: 10, manualHours: 6, toolHours: 1, hourlyRate: 500 },
  en: { clients: 10, manualHours: 6, toolHours: 1, hourlyRate: 30 },
};

const FORMAT: Record<Language, { locale: string; currency: string }> = {
  es: { locale: 'es-MX', currency: 'MXN' },
  en: { locale: 'en-US', currency: 'USD' },
};

/** Valida el texto de un campo: vacío no es 0, y los clientes son un número entero. */
export function isValidSavingsInput(field: SavingsField, raw: string): boolean {
  if (raw.trim() === '') return false;
  const value = Number(raw);
  const { min, max } = SAVINGS_LIMITS[field];
  if (!Number.isFinite(value) || value < min || value > max) return false;
  return field !== 'clients' || Number.isInteger(value);
}

/** Ahorro mensual con una auditoría por cliente al mes. Nunca es negativo. */
export function calculateSavings({ clients, manualHours, toolHours, hourlyRate }: SavingsInput) {
  const hours = clients * Math.max(0, manualHours - toolHours);
  return { hours, amount: hours * hourlyRate };
}

export function formatSavingsNumber(value: number, lang: Language): string {
  return new Intl.NumberFormat(FORMAT[lang].locale, { maximumFractionDigits: 2 }).format(value);
}

/** Importe sin decimales seguido del código de moneda: "$19,200 MXN". */
export function formatSavingsAmount(amount: number, lang: Language): string {
  const { locale, currency } = FORMAT[lang];
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  return `${money} ${currency}`;
}
