import { useEffect, useRef, useState } from 'react';
import { useToast } from '../ui/Toast.jsx';
import { getShoppingList, updateShoppingListItem } from '../../services/shoppingLists.js';

// Прибирає з набору позначок вибір для одного пункту (новий Map — щоб React побачив зміну)
function withoutChoice(choices, itemId) {
  const next = new Map(choices);
  next.delete(itemId);
  return next;
}

// Ставить у список пункт таким, яким його зберіг сервер
function withSavedItem(result, itemId, saved) {
  return {
    ...result,
    list: {
      ...result.list,
      items: result.list.items.map((item) => (item.id === itemId ? saved : item)),
    },
  };
}

// Відкритий список покупок і позначки «куплено».
// result.list.items — пункти такими, якими їх востаннє підтвердив сервер. choices — позначки, які
// користувач уже поставив, а сервер ще не підтвердив (id пункту → checked). На екрані пункт бере
// позначку з choices, а коли там нічого немає — з підтвердженого сервером пункту.
// initialList — щойно створений список (відповідь POST): його показуємо одразу, без запиту
export function useShoppingList(listId, initialList) {
  const toast = useToast();
  // null — список вантажиться; інакше { list, error }
  const [result, setResult] = useState(() =>
    initialList ? { list: initialList, error: null } : null,
  );
  const [choices, setChoices] = useState(() => new Map());
  // Пункти, для яких запит позначки вже в дорозі: id пункту → позначка, яку користувач поставив
  // останньою
  const sending = useRef(new Map());

  const loading = result === null;

  // Інший список — інший екземпляр компонента (key), тож попередній запит скасовує прибирання ефекту
  useEffect(() => {
    if (!loading) return undefined;
    const controller = new AbortController();
    getShoppingList(listId, { signal: controller.signal }).then(
      (list) => setResult({ list, error: null }),
      (error) => {
        if (error.name !== 'AbortError') setResult({ list: null, error });
      },
    );
    return () => controller.abort();
  }, [listId, loading]);

  function retry() {
    setResult(null);
  }

  // Оптимістична позначка: пункт змінюється одразу, а запит іде слідом. Для одного пункту в дорозі
  // буває щонайбільше один запит, інакше сервер може застосувати швидкі натискання не в тому
  // порядку, в якому їх зроблено. Натискання, поки запит у дорозі, лише запам'ятовується: коли
  // сервер відповів, а остання позначка відрізняється від збереженої, її надсилає наступний запит
  async function toggleItem(itemId, checked) {
    const busy = sending.current.has(itemId);
    sending.current.set(itemId, checked);
    setChoices((current) => new Map(current).set(itemId, checked));
    if (busy) return;

    try {
      let wanted = checked;
      for (;;) {
        const saved = await updateShoppingListItem(listId, itemId, { checked: wanted });
        setResult((current) => withSavedItem(current, itemId, saved));
        wanted = sending.current.get(itemId);
        if (wanted === saved.checked) break;
      }
      setChoices((current) => withoutChoice(current, itemId));
    } catch (error) {
      // Сервер позначку не зберіг: повертаємо пункт до останнього підтвердженого стану
      setChoices((current) => withoutChoice(current, itemId));
      toast.error(error.message);
    } finally {
      sending.current.delete(itemId);
    }
  }

  const list = result?.list ?? null;
  const items = list
    ? list.items.map((item) =>
        choices.has(item.id) ? { ...item, checked: choices.get(item.id) } : item,
      )
    : [];

  return { list, items, loading, error: result?.error ?? null, retry, toggleItem };
}
