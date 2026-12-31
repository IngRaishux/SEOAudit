import { ObjectId } from 'mongodb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NAME_MAX_LENGTH } from '@/lib/auth/defaultName';
import { getSessionUserId } from '@/lib/auth/sessionUser';
import { connectToDatabase } from '@/lib/db/mongo';
import { PATCH } from './route';

vi.mock('@/lib/auth/sessionUser', () => ({ getSessionUserId: vi.fn() }));
vi.mock('@/lib/db/mongo', () => ({ connectToDatabase: vi.fn() }));

const USER_ID = '65f000000000000000000001';
const updateOne = vi.fn();
const collection = vi.fn(() => ({ updateOne }));

const patch = (body: string) => PATCH(new Request('http://localhost/api/user/profile', { method: 'PATCH', body }));

beforeEach(() => {
  vi.mocked(getSessionUserId).mockResolvedValue(USER_ID);
  vi.mocked(connectToDatabase).mockResolvedValue({ db: { collection } } as never);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('PATCH /api/user/profile', () => {
  it('sin sesión responde 401 y no cambia nada', async () => {
    vi.mocked(getSessionUserId).mockResolvedValue(null);
    const res = await patch(JSON.stringify({ name: 'Ana' }));
    expect(res.status).toBe(401);
    expect(updateOne).not.toHaveBeenCalled();
  });

  it.each([
    ['vacío', JSON.stringify({ name: '' })],
    ['solo espacios', JSON.stringify({ name: '   ' })],
    ['demasiado largo', JSON.stringify({ name: 'a'.repeat(NAME_MAX_LENGTH + 1) })],
    ['ausente', JSON.stringify({})],
    ['en un cuerpo que no es JSON', 'no-json'],
  ])('con el nombre %s responde 400 y no cambia nada', async (_case, body) => {
    const res = await patch(body);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(updateOne).not.toHaveBeenCalled();
  });

  it.each([
    ['sin espacios en los extremos', '  María López  ', 'María López'],
    ['de la longitud máxima', 'a'.repeat(NAME_MAX_LENGTH), 'a'.repeat(NAME_MAX_LENGTH)],
  ])('guarda el nombre %s solo en la propia cuenta y responde 200', async (_case, sent, saved) => {
    const res = await patch(JSON.stringify({ name: sent }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ name: saved });
    expect(collection).toHaveBeenCalledWith('users');
    expect(updateOne).toHaveBeenCalledExactlyOnceWith(
      { _id: new ObjectId(USER_ID) },
      { $set: { name: saved, updatedAt: expect.any(Date) } },
    );
  });
});
