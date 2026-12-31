import { describe, expect, it } from 'vitest';
import { defaultNameFromEmail, NAME_MAX_LENGTH } from './defaultName';

describe('defaultNameFromEmail', () => {
  it('usa la parte anterior a la @', () => {
    expect(defaultNameFromEmail('maria.lopez@ejemplo.com')).toBe('maria.lopez');
  });

  it('quita los espacios de los extremos', () => {
    expect(defaultNameFromEmail('  ana@ejemplo.com ')).toBe('ana');
  });

  it(`se corta a ${NAME_MAX_LENGTH} caracteres`, () => {
    expect(defaultNameFromEmail(`${'a'.repeat(150)}@ejemplo.com`)).toBe('a'.repeat(NAME_MAX_LENGTH));
  });

  it.each(['@ejemplo.com', ' @ejemplo.com', 'sin-arroba'])('nunca devuelve una cadena vacía con "%s"', (email) => {
    expect(defaultNameFromEmail(email)).not.toBe('');
  });
});
