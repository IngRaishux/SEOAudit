import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sendMail } from '@/lib/mail/mailer';
import { verifyTurnstile } from '@/lib/free/turnstile';
import { releaseContact, reserveContact } from '@/lib/repositories/freeUsageRepository';
import { POST } from './route';

vi.mock('@/lib/mail/mailer', () => ({ sendMail: vi.fn() }));
vi.mock('@/lib/free/turnstile', () => ({ verifyTurnstile: vi.fn() }));
vi.mock('@/lib/repositories/freeUsageRepository', () => ({ reserveContact: vi.fn(), releaseContact: vi.fn() }));

const MESSAGE = 'Quiero saber más de <b>SEObab</b>.';
const VALID = { name: 'Ana', email: 'ana@ejemplo.com', message: MESSAGE, token: 'token', website: '', lang: 'en' };

const post = (body: unknown) =>
  POST(
    new NextRequest('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.7' },
      body: JSON.stringify(body),
    }),
  );

const logs = (['log', 'info', 'warn', 'error'] as const).map((level) => vi.spyOn(console, level).mockImplementation(() => undefined));

beforeEach(() => {
  vi.stubEnv('AUTH_SECRET', 'secreto');
  vi.stubEnv('SMTP_HOST', 'localhost');
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'clave');
  vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'sitio');
  vi.stubEnv('CONTACT_EMAIL', '');
  vi.mocked(verifyTurnstile).mockResolvedValue(true);
  vi.mocked(reserveContact).mockResolvedValue(true);
  vi.mocked(releaseContact).mockResolvedValue();
  vi.mocked(sendMail).mockResolvedValue({ sent: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('POST /api/contact', () => {
  it('con el campo trampa responde 200 sin enviar ni gastar cupo', async () => {
    const res = await post({ ...VALID, website: 'https://spam.com' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sendMail).not.toHaveBeenCalled();
    expect(reserveContact).not.toHaveBeenCalled();
  });

  it('con datos inválidos responde 400 con los campos', async () => {
    const res = await post({ ...VALID, email: 'ana@', message: 'corto' });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ code: 'INVALID', fields: ['email', 'message'] });
    expect(verifyTurnstile).not.toHaveBeenCalled();
  });

  it('con un token inválido responde 403', async () => {
    vi.mocked(verifyTurnstile).mockResolvedValue(false);
    const res = await post(VALID);
    expect(res.status).toBe(403);
    expect(reserveContact).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
  });

  it.each(['SMTP_HOST', 'TURNSTILE_SECRET_KEY'])('sin %s responde 503', async (name) => {
    vi.stubEnv(name, '');
    const res = await post(VALID);
    expect(res.status).toBe(503);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('al cuarto envío del día responde 429', async () => {
    let used = 0;
    vi.mocked(reserveContact).mockImplementation(async () => ++used <= 3);
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await post(VALID)).status);
    expect(statuses).toEqual([200, 200, 200, 429]);
    expect(sendMail).toHaveBeenCalledTimes(3);
  });

  it('si falla el correo responde 502 y libera el cupo', async () => {
    vi.mocked(sendMail).mockResolvedValue({ sent: false, error: 'ECONNREFUSED' });
    const res = await post(VALID);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ code: 'MAIL_FAILED' });
    expect(releaseContact).toHaveBeenCalledWith(...vi.mocked(reserveContact).mock.calls[0]);
  });

  it('un envío correcto manda replyTo, escapa el HTML y no registra el mensaje', async () => {
    const res = await post(VALID);
    expect(res.status).toBe(200);
    const mail = vi.mocked(sendMail).mock.calls[0][0];
    expect(mail).toMatchObject({ to: 'contactus@seobab.com', replyTo: 'ana@ejemplo.com', subject: '[SEObab] Contacto de Ana' });
    expect(mail.text).toContain(MESSAGE);
    expect(mail.html).toContain('&lt;b&gt;SEObab&lt;/b&gt;');
    expect(mail.html).not.toContain('<b>');
    expect(releaseContact).not.toHaveBeenCalled();
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });

  it('CONTACT_EMAIL cambia el buzón', async () => {
    vi.stubEnv('CONTACT_EMAIL', 'buzon@ejemplo.com');
    await post(VALID);
    expect(vi.mocked(sendMail).mock.calls[0][0].to).toBe('buzon@ejemplo.com');
  });
});
