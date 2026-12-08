import { useCallback, useEffect, useRef, useState } from 'react';
import { getIngredientsByIds } from '../../services/ingredients.js';

// Назви для ids з відповіді сервера; id, якого у відповіді немає, отримує null
function withNames(names, ids, items) {
  const next = { ...names };
  for (const id of ids) next[id] = items.find((item) => item.id === id)?.name ?? null;
  return next;
}

// Назви інгредієнтів за id для «пігулок». Назву обраної підказки запам'ятовує remember,
// а id, що прийшли з адреси (посилання, кнопка «назад»), довантажуються одним запитом.
// names[id]: рядок — назва, null — інгредієнт не знайшовся, немає ключа — ще вантажиться
export function useIngredientNames(ids) {
  const [names, setNames] = useState({});
  // id, по які вже ходили на сервер: щоб не питати двічі, поки відповідь у дорозі
  const requested = useRef(new Set());

  const remember = useCallback((ingredient) => {
    setNames((prev) => ({ ...prev, [ingredient.id]: ingredient.name }));
  }, []);

  useEffect(() => {
    const missing = ids.filter((id) => names[id] === undefined && !requested.current.has(id));
    if (missing.length === 0) return;
    for (const id of missing) requested.current.add(id);
    getIngredientsByIds(missing).then(
      (items) => setNames((prev) => withNames(prev, missing, items)),
      () => setNames((prev) => withNames(prev, missing, [])),
    );
  }, [ids, names]);

  return [names, remember];
}
