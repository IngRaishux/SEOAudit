import { describe, expect, it } from 'vitest';
import { parseContactInput } from './input';

const VALID = { name: 'Ana', email: 'ana@ejemplo.com', message: 'Hola, tengo una duda.' };
const parse = (extra: Record<string, unknown> = {}) => parseContactInput({ ...VALID, ...extra });
const invalid = (...fields: string[]) => ({ status: 'invalid', fields });

describe('parseContactInput', () => {
  it('recorta espacios', () => {
    expect(parse({ name: '  Ana ', email: ' ana@ejemplo.com ', message: '\n Hola, tengo una duda. ' })).toEqual({
      status: 'valid',
      data: VALID,
    });
  });

  it('acepta nombres de 1 a 100 caracteres', () => {
    expect(parse({ name: 'A' }).status).toBe('valid');
    expect(parse({ name: 'a'.repeat(100) }).status).toBe('valid');
    expect(parse({ name: '   ' })).toEqual(invalid('name'));
    expect(parse({ name: 'a'.repeat(101) })).toEqual(invalid('name'));
  });

  it.each(['ana', 'ana@', 'ana@ejemplo', 'a@b.com, c@d.com'])('rechaza el correo "%s"', (email) =>
    expect(parse({ email })).toEqual(invalid('email')),
  );

  it.each([
    [9, 'invalid'],
    [10, 'valid'],
    [2000, 'valid'],
    [2001, 'invalid'],
  ])('mensaje de %i caracteres: %s', (length, status) =>
    expect(parse({ message: 'a'.repeat(length) }).status).toBe(status),
  );

  it('detecta el campo trampa antes de validar', () => {
    expect(parse({ website: 'https://spam.com' })).toEqual({ status: 'trap' });
    expect(parseContactInput({ website: 'x' })).toEqual({ status: 'trap' });
    expect(parse({ website: '' }).status).toBe('valid');
  });

  it.each([null, undefined, 'texto', { name: 1, email: {}, message: [] }])('un cuerpo con otra forma es inválido', (body) =>
    expect(parseContactInput(body)).toEqual(invalid('name', 'email', 'message')),
  );
});
