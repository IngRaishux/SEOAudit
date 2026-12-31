import { describe, expect, it } from 'vitest';
import { validateLogin, validateRegistration } from './validation';

const validRegistration = {
  email: 'ana@example.com',
  password: 'secreto1',
};

describe('validateLogin', () => {
  it('exige correo y contraseña', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'validation.required',
      password: 'validation.required',
    });
  });

  it('rechaza un correo con formato inválido', () => {
    expect(validateLogin({ email: 'ana@', password: 'x' })).toEqual({ email: 'validation.invalidEmail' });
  });

  it('no valida la longitud en el inicio de sesión', () => {
    expect(validateLogin({ email: 'ana@example.com', password: 'x' })).toEqual({});
  });

  it('acepta una contraseña de 6 caracteres de una cuenta antigua', () => {
    expect(validateLogin({ email: 'ana@example.com', password: '123456' })).toEqual({});
  });
});

describe('validateRegistration', () => {
  it('un formulario válido no tiene errores', () => {
    expect(validateRegistration(validRegistration)).toEqual({});
  });

  it('exige correo y contraseña', () => {
    expect(validateRegistration({ email: '', password: '' })).toEqual({
      email: 'validation.required',
      password: 'validation.required',
    });
  });

  it.each(['ana@', 'ana', 'ana@example', 'ana @example.com'])('rechaza el correo "%s"', (email) => {
    expect(validateRegistration({ ...validRegistration, email })).toEqual({ email: 'validation.invalidEmail' });
  });

  it('con 7 caracteres de contraseña falla', () => {
    expect(validateRegistration({ ...validRegistration, password: '1234567' })).toEqual({
      password: 'auth.passwordMinLength',
    });
  });

  it('con 8 caracteres de contraseña pasa', () => {
    expect(validateRegistration({ ...validRegistration, password: '12345678' })).toEqual({});
  });
});
