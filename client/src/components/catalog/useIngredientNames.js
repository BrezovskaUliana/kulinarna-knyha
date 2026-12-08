import { useCallback, useEffect, useRef, useState } from 'react';
import { getIngredient } from '../../services/ingredients.js';

// Назви інгредієнтів за id для «пігулок». Назву обраної підказки запам'ятовує remember,
// а id, що прийшли з адреси (посилання, кнопка «назад»), довантажуються по одному.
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
    for (const id of missing) {
      requested.current.add(id);
      getIngredient(id).then(
        (ingredient) => setNames((prev) => ({ ...prev, [id]: ingredient.name })),
        () => setNames((prev) => ({ ...prev, [id]: null })),
      );
    }
  }, [ids, names]);

  return [names, remember];
}
