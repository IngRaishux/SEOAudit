import { describe, expect, it } from 'vitest';
import {
  SAVINGS_DEFAULTS,
  SAVINGS_FIELDS,
  SAVINGS_LIMITS,
  calculateSavings,
  formatSavingsAmount,
  isValidSavingsInput,
} from './savings';

describe('calculateSavings', () => {
  it('multiplica clientes, horas ahorradas y tarifa', () => {
    expect(calculateSavings({ clients: 12, manualHours: 5, toolHours: 1, hourlyRate: 400 })).toEqual({ hours: 48, amount: 19_200 });
  });

  it.each([5, 8])('no hay ahorro si con SEObab se tardan %s h frente a 5 h manuales', (toolHours) => {
    expect(calculateSavings({ clients: 12, manualHours: 5, toolHours, hourlyRate: 400 })).toEqual({ hours: 0, amount: 0 });
  });
});

describe('isValidSavingsInput', () => {
  it.each(SAVINGS_FIELDS)('%s acepta sus límites y rechaza vacío, negativo, texto y fuera de rango', (field) => {
    const { min, max } = SAVINGS_LIMITS[field];
    expect(isValidSavingsInput(field, String(min))).toBe(true);
    expect(isValidSavingsInput(field, String(max))).toBe(true);
    for (const raw of ['', ' ', '-1', 'abc', String(max + 1)]) {
      expect(isValidSavingsInput(field, raw), raw).toBe(false);
    }
  });

  it('acepta medias horas, pero no medios clientes', () => {
    expect(isValidSavingsInput('manualHours', '2.5')).toBe(true);
    expect(isValidSavingsInput('clients', '2.5')).toBe(false);
    expect(isValidSavingsInput('clients', '0')).toBe(false);
  });

  it.each(['es', 'en'] as const)('los valores iniciales en %s son válidos', (lang) => {
    for (const field of SAVINGS_FIELDS) {
      expect(isValidSavingsInput(field, String(SAVINGS_DEFAULTS[lang][field]))).toBe(true);
    }
  });
});

describe('formatSavingsAmount', () => {
  it('usa pesos en español y dólares en inglés, sin decimales', () => {
    expect(formatSavingsAmount(19_200, 'es')).toBe('$19,200 MXN');
    expect(formatSavingsAmount(1_200, 'en')).toBe('$1,200 USD');
  });
});
