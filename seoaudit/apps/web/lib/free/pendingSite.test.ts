import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { peekPendingSite, rememberPendingSite, takePendingSite } from './pendingSite';

let store: Map<string, string>;

beforeEach(() => {
  store = new Map();
  vi.stubGlobal('window', {
    sessionStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('pendingSite', () => {
  it('devuelve la URL recordada una sola vez', () => {
    rememberPendingSite('https://ejemplo.com/');
    expect(takePendingSite()).toBe('https://ejemplo.com');
    expect(store.size).toBe(0);
    expect(takePendingSite()).toBeNull();
  });

  it('conserva la ruta', () => {
    rememberPendingSite('http://ejemplo.com/blog/');
    expect(takePendingSite()).toBe('http://ejemplo.com/blog/');
  });

  it('descarta y borra un valor que no es http(s)', () => {
    store.set('seobab:pending-site', 'javascript:alert(1)');
    expect(takePendingSite()).toBeNull();
    expect(store.size).toBe(0);
  });

  it('con el almacenamiento bloqueado no falla', () => {
    vi.stubGlobal('window', {
      get sessionStorage() {
        throw new Error('SecurityError');
      },
    });
    expect(() => rememberPendingSite('https://ejemplo.com')).not.toThrow();
    expect(takePendingSite()).toBeNull();
    expect(peekPendingSite()).toBeNull();
  });

  it('peek lee sin borrar y valida igual que take', () => {
    rememberPendingSite('https://ejemplo.com/');
    expect(peekPendingSite()).toBe('https://ejemplo.com');
    expect(peekPendingSite()).toBe('https://ejemplo.com');
    expect(takePendingSite()).toBe('https://ejemplo.com');
    expect(peekPendingSite()).toBeNull();
  });

  it('peek descarta un valor que no es http(s) sin borrarlo', () => {
    store.set('seobab:pending-site', 'javascript:alert(1)');
    expect(peekPendingSite()).toBeNull();
    expect(store.size).toBe(1);
  });
});
