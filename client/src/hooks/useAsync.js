import { useCallback, useEffect, useState } from 'react';

// asyncFn(signal) має бути стабільною: викликач обгортає її в useCallback,
// інакше запит повторюватиметься після кожного рендера.
export function useAsync(asyncFn) {
  const [reloadKey, setReloadKey] = useState(0);
  // Запам'ятовуємо, для якого запуску отримано результат: поки він інший — іде завантаження
  const [state, setState] = useState({ asyncFn: null, reloadKey: -1, data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    const finish = (patch) => {
      if (!controller.signal.aborted) {
        setState((prev) => ({ ...prev, asyncFn, reloadKey, ...patch }));
      }
    };

    asyncFn(controller.signal).then(
      (data) => finish({ data, error: null }),
      (error) => {
        if (error.name !== 'AbortError') finish({ error });
      },
    );

    return () => controller.abort();
  }, [asyncFn, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const setData = useCallback((data) => {
    setState((prev) => ({ ...prev, data: typeof data === 'function' ? data(prev.data) : data }));
  }, []);

  const loading = state.asyncFn !== asyncFn || state.reloadKey !== reloadKey;

  return { data: state.data, loading, error: loading ? null : state.error, reload, setData };
}
