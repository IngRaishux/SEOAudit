import { describe, expect, it } from 'vitest';
import { analyticsLocation, analyticsReferrer, isMeasuredPath } from './urls';

const ORIGIN = 'https://seobab.com';

describe('isMeasuredPath', () => {
  it.each(['/', '/en', '/auditoria-seo-gratis', '/blog/x', '/login', '/register', '/sites-web-mexico'])(
    'mide %s',
    (path) => expect(isMeasuredPath(path)).toBe(true)
  );

  it.each(['/dashboard', '/sites/123', '/invite/token', '/organization-settings/1', '/settings'])(
    'no mide %s',
    (path) => expect(isMeasuredPath(path)).toBe(false)
  );
});

describe('analyticsLocation', () => {
  it('conserva los parámetros de campaña', () => {
    expect(analyticsLocation(`${ORIGIN}/auditoria-seo-gratis?utm_source=linkedin&utm_campaign=post1#x`)).toBe(
      `${ORIGIN}/auditoria-seo-gratis?utm_source=linkedin&utm_campaign=post1`
    );
  });

  it('quita el token de invitación', () => {
    expect(analyticsLocation(`${ORIGIN}/register?invite=secreto&utm_source=a`)).toBe(`${ORIGIN}/register?utm_source=a`);
  });

  it('oculta las rutas de la app', () => {
    expect(analyticsLocation(`${ORIGIN}/sites/123?org=1`)).toBe(`${ORIGIN}/`);
  });
});

describe('analyticsReferrer', () => {
  it('limpia la referencia interna y respeta la externa', () => {
    expect(analyticsReferrer(`${ORIGIN}/invite/secreto`, ORIGIN)).toBe(`${ORIGIN}/`);
    expect(analyticsReferrer('https://www.linkedin.com/', ORIGIN)).toBe('https://www.linkedin.com/');
    expect(analyticsReferrer('', ORIGIN)).toBe('');
  });
});
