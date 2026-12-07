import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Hook base de consumo de datos: ejecuta `fetcher` al montar (y cuando cambian
 * las dependencias) y expone { data, loading, error, reload }.
 * Ignora respuestas tardías de peticiones reemplazadas o de pantallas desmontadas.
 */
export function useAsyncData(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const alive = useRef(true);
  const lastRequest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    const id = ++lastRequest.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetcher();
      if (alive.current && id === lastRequest.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (alive.current && id === lastRequest.current) setState({ data: null, loading: false, error });
    }
  }, deps);

  useEffect(() => {
    alive.current = true;
    load(); // se envuelve en load(): useEffect no debe recibir directamente una función async
    return () => {
      alive.current = false;
    };
  }, [load]);

  return { ...state, reload: load };
}
