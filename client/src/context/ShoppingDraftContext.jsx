import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';

export const ShoppingDraftContext = createContext(null);

// Чернетка належить тому, хто зараз на сайті: гостю або конкретному користувачу. Кожен має власний
// запис у localStorage, тож після виходу чи входу в інший акаунт чужі рецепти не з'являються
const STORAGE_PREFIX = 'cookbook:shopping-draft';
const GUEST = 'guest';
const storageKey = (owner) => `${STORAGE_PREFIX}:${owner}`;
// Запис старої версії без власника: спільний для всіх, хто входив у цьому браузері, тому його
// не читаємо, а прибираємо
const LEGACY_KEY = STORAGE_PREFIX;
const NO_ITEMS = [];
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
function readDraft(owner) {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey(owner)));
    return Array.isArray(items) ? items.filter(isDraftItem).map(toDraftItem) : [];
  } catch {
    return [];
  }
}

// Сховище недоступне або заповнене: чернетка живе лише до перезавантаження
function writeStorage(write) {
  try {
    write();
  } catch {
    // нічого не робимо: стан у пам'яті лишається правильним
  }
}

// Рецепти з extra додаються до base. Рецепт, що є в обох, бере порції з extra, як і addRecipe
function mergeDrafts(base, extra) {
  const merged = [...base];
  for (const item of extra) {
    const index = merged.findIndex((existing) => existing.recipeId === item.recipeId);
    if (index === -1) merged.push(item);
    else merged[index] = { ...merged[index], servings: item.servings };
  }
  return merged;
}

export function ShoppingDraftProvider({ children }) {
  const { user, loading } = useAuth();
  // null — сесію ще перевіряють, тож власник чернетки поки невідомий
  const owner = loading ? null : user ? `user:${user.id}` : GUEST;
  // Рецепти разом із власником, для якого їх прочитано
  const [draft, setDraft] = useState({ owner: null, items: NO_ITEMS });
  // Власник, чию чернетку завантажено востаннє: з ним порівнюємо нового
  const ownerRef = useRef(null);

  useEffect(() => {
    writeStorage(() => localStorage.removeItem(LEGACY_KEY));
  }, []);

  // Власник змінився: перша перевірка сесії, вхід, реєстрація або вихід. Читаємо його чернетку
  useEffect(() => {
    if (owner === null || owner === ownerRef.current) return;
    const previous = ownerRef.current;
    ownerRef.current = owner;
    let items = readDraft(owner);
    // Гість увійшов або зареєструвався в цій вкладці: зібране до входу переходить в акаунт. Так
    // після кнопки «Увійти й сформувати» чернетка чекає на сторінці, а гостьова стає порожньою
    if (previous === GUEST) {
      items = mergeDrafts(items, readDraft(GUEST));
      writeStorage(() => localStorage.removeItem(storageKey(GUEST)));
    }
    // Рецепти, додані, поки сесію ще перевіряли, теж лишаються в чернетці
    setDraft((current) => ({
      owner,
      items: current.owner === null ? mergeDrafts(items, current.items) : items,
    }));
  }, [owner]);

  useEffect(() => {
    if (draft.owner === null) return;
    writeStorage(() => localStorage.setItem(storageKey(draft.owner), JSON.stringify(draft.items)));
  }, [draft]);

  // Зміни з іншої вкладки в чернетці того самого власника (key === null — сховище очищено повністю)
  useEffect(() => {
    const onStorage = (event) => {
      const current = ownerRef.current;
      if (current === null || (event.key !== storageKey(current) && event.key !== null)) return;
      setDraft((state) =>
        state.owner === current ? { owner: current, items: readDraft(current) } : state,
      );
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Поки чернетку нового власника не прочитано, попередню не показуємо ні на мить
  const items = draft.owner === owner ? draft.items : NO_ITEMS;

  // Рецепт без цілого recipeId або без текстових slug і title — помилка в коді сторінки. Кидаємо
  // виняток, щоб сторінка не показала «Додано», коли нічого не додалося
  const addRecipe = useCallback((recipe) => {
    if (!isDraftItem(recipe)) {
      throw new Error('addRecipe очікує рецепт із цілим recipeId і текстовими slug та title');
    }
    const next = toDraftItem(recipe);
    setDraft((current) => ({ ...current, items: mergeDrafts(current.items, [next]) }));
  }, []);

  const updateServings = useCallback((recipeId, servings) => {
    const count = clampServings(servings);
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.recipeId === recipeId ? { ...item, servings: count } : item,
      ),
    }));
  }, []);

  const removeRecipe = useCallback((recipeId) => {
    setDraft((current) => ({
      ...current,
      items: current.items.filter((item) => item.recipeId !== recipeId),
    }));
  }, []);

  const clear = useCallback(() => setDraft((current) => ({ ...current, items: NO_ITEMS })), []);

  const has = useCallback((recipeId) => items.some((item) => item.recipeId === recipeId), [items]);

  const value = useMemo(
    () => ({ items, addRecipe, updateServings, removeRecipe, clear, has }),
    [items, addRecipe, updateServings, removeRecipe, clear, has],
  );

  return <ShoppingDraftContext value={value}>{children}</ShoppingDraftContext>;
}
