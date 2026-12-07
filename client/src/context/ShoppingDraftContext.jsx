import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const ShoppingDraftContext = createContext(null);

const STORAGE_KEY = 'cookbook:shopping-draft';
const MIN_SERVINGS = 1;
const MAX_SERVINGS = 50;

const clampServings = (value) =>
  Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, Math.round(Number(value)) || MIN_SERVINGS));

// Одна перевірка і для збереженої чернетки, і для нового рецепта; порції завжди обмежуємо окремо
const isDraftItem = (item) =>
  item !== null &&
  typeof item === 'object' &&
  Number.isInteger(item.recipeId) &&
  typeof item.slug === 'string' &&
  typeof item.title === 'string';

const toDraftItem = ({ recipeId, slug, title, servings }) => ({
  recipeId,
  slug,
  title,
  servings: clampServings(servings),
});

// Пошкоджений запис не знищує всю чернетку: відкидаємо лише його
function readDraft() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(items) ? items.filter(isDraftItem).map(toDraftItem) : [];
  } catch {
    return [];
  }
}

export function ShoppingDraftProvider({ children }) {
  const [items, setItems] = useState(readDraft);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Сховище недоступне або заповнене: чернетка живе лише до перезавантаження
    }
  }, [items]);

  // Зміни з іншої вкладки (key === null — сховище очищено повністю)
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) setItems(readDraft());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Рецепт без цілого recipeId або без текстових slug і title — помилка в коді сторінки. Кидаємо
  // виняток, щоб сторінка не показала «Додано», коли нічого не додалося
  const addRecipe = useCallback((recipe) => {
    if (!isDraftItem(recipe)) {
      throw new Error('addRecipe очікує рецепт із цілим recipeId і текстовими slug та title');
    }
    const next = toDraftItem(recipe);
    setItems((current) =>
      current.some((item) => item.recipeId === next.recipeId)
        ? current.map((item) =>
            item.recipeId === next.recipeId ? { ...item, servings: next.servings } : item,
          )
        : [...current, next],
    );
  }, []);

  const updateServings = useCallback((recipeId, servings) => {
    const count = clampServings(servings);
    setItems((current) =>
      current.map((item) => (item.recipeId === recipeId ? { ...item, servings: count } : item)),
    );
  }, []);

  const removeRecipe = useCallback((recipeId) => {
    setItems((current) => current.filter((item) => item.recipeId !== recipeId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const has = useCallback((recipeId) => items.some((item) => item.recipeId === recipeId), [items]);

  const value = useMemo(
    () => ({ items, addRecipe, updateServings, removeRecipe, clear, has }),
    [items, addRecipe, updateServings, removeRecipe, clear, has],
  );

  return <ShoppingDraftContext value={value}>{children}</ShoppingDraftContext>;
}
