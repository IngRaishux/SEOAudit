import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectToDatabase } from '@/lib/db/mongo';
import { authConfig } from './auth';

vi.mock('next-auth', () => ({ default: vi.fn() }));
vi.mock('@/lib/db/mongo', () => ({ connectToDatabase: vi.fn() }));
vi.mock('@/lib/db/mongoose', () => ({ default: vi.fn() }));

const findOne = vi.fn();

/** Como next-auth: `session` es lo que el cliente envía en update(). */
const update = (session: unknown) => {
  const params = { token: { email: 'ana@ejemplo.com', name: 'ana' }, trigger: 'update' as const, session };
  return authConfig.callbacks.jwt(params);
};

beforeEach(() => {
  vi.mocked(connectToDatabase).mockResolvedValue({ db: { collection: () => ({ findOne }) } } as never);
});

afterEach(() => {
  vi.resetAllMocks();
});

describe('callback jwt con trigger update', () => {
  it('toma el nombre guardado en users, no el que envía el cliente', async () => {
    findOne.mockResolvedValue({ name: 'Ana López' });
    expect((await update({ name: 'x'.repeat(5000) })).name).toBe('Ana López');
    expect(findOne).toHaveBeenCalledWith({ email: 'ana@ejemplo.com' });
  });

  it('si falla la base de datos conserva el nombre del token', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    findOne.mockRejectedValue(new Error('ECONNREFUSED'));
    expect((await update({ name: 'Otro' })).name).toBe('ana');
    expect(log).toHaveBeenCalled();
  });
});
