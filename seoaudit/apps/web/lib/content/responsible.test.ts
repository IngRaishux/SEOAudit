import { describe, expect, it } from 'vitest';
import { responsibleParty } from './responsible';

const FALLBACK = { name: 'SEObab', email: 'contactus@seobab.com' };

describe('responsibleParty', () => {
  it('usa el nombre y el domicilio del entorno', () => {
    expect(responsibleParty({ LEGAL_RESPONSIBLE_NAME: ' Ana Prueba ', LEGAL_RESPONSIBLE_ADDRESS: 'Calle 1' })).toEqual({
      name: 'Ana Prueba',
      address: 'Calle 1',
      email: 'contactus@seobab.com',
    });
  });

  it.each([{}, { LEGAL_RESPONSIBLE_NAME: '', LEGAL_RESPONSIBLE_ADDRESS: '  ' }])(
    'sin variables (o vacías) deja solo la marca y el correo',
    (env) => expect(responsibleParty(env)).toEqual(FALLBACK),
  );

  it('sin domicilio no muestra ese campo', () => {
    expect(responsibleParty({ LEGAL_RESPONSIBLE_NAME: 'Ana' })).toEqual({ ...FALLBACK, name: 'Ana' });
  });
});
