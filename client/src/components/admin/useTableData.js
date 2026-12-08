import { useCallback } from 'react';
import { useAsync } from '../../hooks/useAsync.js';

// Дані для таблиці вкладки: те саме, що useAsync, плюс current — дані прийшли саме для
// поточного запиту (asyncFn). Після зміни запиту (статус, сторінка, пошук, група) data ще
// тримає попередню відповідь: з неї беруть лічильник і число сторінок, тож перемикач сторінок
// не зникає разом із фокусом, а рядків з неї не показують — current стає false, і таблиця
// стоїть із заглушками. Перечитування того самого запиту (reload після дії над рядком)
// current не скидає: рядки лишаються на місці
export function useTableData(asyncFn) {
  const load = useCallback(
    (signal) => asyncFn(signal).then((data) => ({ data, asyncFn })),
    [asyncFn],
  );
  const { data: loaded, loading, error, reload } = useAsync(load);
  return {
    data: loaded?.data ?? null,
    current: loaded?.asyncFn === asyncFn,
    loading,
    error,
    reload,
  };
}
