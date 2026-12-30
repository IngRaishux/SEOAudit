import { afterEach, beforeEach, expect, it, vi } from 'vitest';

// Sin DOM ni renderizador: basta con que los hooks de React guarden refs, y el test monta el contenedor a mano
const setToken = vi.hoisted(() => vi.fn());
vi.mock('react', () => ({
  useCallback: (fn: unknown) => fn,
  useEffect: (fn: () => void) => void fn(),
  useRef: (current: unknown) => ({ current }),
  useState: (initial: unknown) => [initial, setToken],
}));

import { useTurnstile } from './useTurnstile';

const api = { render: vi.fn(), reset: vi.fn(), remove: vi.fn() };
const container = () => ({}) as HTMLDivElement;
const settled = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
  vi.stubGlobal('window', { turnstile: api });
  api.render.mockReturnValueOnce('widget-1').mockReturnValueOnce('widget-2');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it('con el mismo contenedor, load no crea otro widget', async () => {
  const { containerRef, load } = useTurnstile('clave', 'es');
  containerRef(container());
  load();
  load();
  await settled();
  load();
  await settled();
  expect(api.render).toHaveBeenCalledTimes(1);
});

it('al desmontar el contenedor elimina el widget y olvida el token, y load crea otro en el nuevo', async () => {
  const onToken = vi.fn();
  const { containerRef, load, reset } = useTurnstile('clave', 'es', { onToken });
  containerRef(container());
  load();
  await settled();

  containerRef(null);
  expect(api.remove).toHaveBeenCalledExactlyOnceWith('widget-1');
  expect(setToken).toHaveBeenLastCalledWith(null);

  const second = container();
  containerRef(second);
  load();
  await settled();
  expect(api.render).toHaveBeenCalledTimes(2);
  expect(api.render.mock.calls[1][0]).toBe(second);
  api.render.mock.calls[1][1].callback('token-2');
  expect(onToken).toHaveBeenCalledWith('token-2');
  reset();
  expect(api.reset).toHaveBeenCalledExactlyOnceWith('widget-2');
});

it('si el contenedor se desmonta mientras carga el script, no crea el widget en él', async () => {
  const { containerRef, load } = useTurnstile('clave', 'es');
  containerRef(container());
  load();
  containerRef(null);
  await settled();
  expect(api.render).not.toHaveBeenCalled();
});
