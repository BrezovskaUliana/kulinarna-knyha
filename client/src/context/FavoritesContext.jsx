import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { addFavorite, getFavorites, removeFavorite } from '../services/favorites.js';

export const FavoritesContext = createContext(null);

// Один порожній набір для гостя і на час завантаження: значення контексту не змінюється даремно
const NO_IDS = new Set();

// Оновлення стану, що додає рецепт в обране або прибирає з нього. Новий Set — щоб React побачив зміну
const withFavorite = (recipeId, favorite) => (list) => {
  const ids = new Set(list.ids);
  if (favorite) ids.add(recipeId);
  else ids.delete(recipeId);
  return { ...list, ids };
};

// Обране користувача, який увійшов: набір id рецептів, спільний для сердечок на картках і лічильника
// в шапці, і самі рецепти для сторінки «Обране» (вона бере їх звідси, а не робить свій запит).
// У гостя набір порожній, а натискання на серце веде на сторінку входу
export function FavoritesProvider({ children }) {
  const { user, loading: authLoading, refresh: refreshAuth } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  // Список зберігаємо разом з id власника, тож новий користувач не побачить чужого обраного:
  // { userId, ids, recipes — рецепти з останньої відповіді (null — ще не було), error }
  const [list, setList] = useState(null);
  // Сесія поточного користувача (див. ефект нижче); відповіді для старої сесії не пишуть у стан
  const sessionRef = useRef(null);

  const userId = user?.id ?? null;
  const ready = list !== null && list.userId === userId;
  const loading = authLoading || (userId !== null && !ready);
  const ids = ready ? list.ids : NO_IDS;
  const recipes = ready ? list.recipes : null;
  const error = ready ? list.error : null;
  const loginUrl = `/login?next=${encodeURIComponent(pathname + search)}`;

  // Завантажує список для сесії. Попередній запит цієї сесії скасовуємо, щоб старіша відповідь
  // не перезаписала новішу. Помилка лишає те, що вже відомо (на старті — порожній набір),
  // і запам'ятовується для сторінки «Обране»
  const loadList = useCallback((session) => {
    session.request?.abort();
    const controller = new AbortController();
    session.request = controller;
    // Натискання, що завершилися до цього запиту, сервер уже врахує у відповіді
    session.saved.clear();
    return getFavorites({ signal: controller.signal })
      .then((loaded) => ({ loaded, recipeIds: loaded.map((recipe) => recipe.id) }))
      .catch((loadError) => ({ loadError }))
      .then(({ loaded, recipeIds, loadError }) => {
        if (controller.signal.aborted) return;
        if (loadError) {
          setList((current) =>
            current?.userId === session.userId
              ? { ...current, error: loadError }
              : { userId: session.userId, ids: new Set(), recipes: null, error: loadError },
          );
          return;
        }
        // Сервер міг зібрати список раніше, ніж збереглися останні натискання на серце. Тому поверх
        // відповіді накладаємо ті, що завершилися вже після запиту (saved) або ще в дорозі (pending)
        const nextIds = new Set(recipeIds);
        for (const [recipeId, favorite] of [...session.saved, ...session.pending]) {
          if (favorite) nextIds.add(recipeId);
          else nextIds.delete(recipeId);
        }
        setList({ userId: session.userId, ids: nextIds, recipes: loaded, error: null });
      });
  }, []);

  // Для кожного користувача — своя сесія: запит списку й натискання, що ще чекають на сервер
  // (id рецепта → бажаний стан). Коли користувач вийшов або змінився, сесію закриваємо: запит
  // скасовано, а відповіді, що прийдуть пізніше, вже нічого не змінять
  useEffect(() => {
    if (userId === null) return;
    const session = { userId, request: null, pending: new Map(), saved: new Map() };
    sessionRef.current = session;
    loadList(session);
    return () => {
      session.request.abort();
      sessionRef.current = null;
      setList(null);
    };
  }, [userId, loadList]);

  const isFavorite = useCallback((recipeId) => ids.has(recipeId), [ids]);

  const toggle = useCallback(
    async ({ id, title }) => {
      // Поки не відомо, хто на сайті й що в нього в обраному, не можна вирішити, додавати чи прибирати
      if (loading) return;
      if (userId === null) {
        navigate(loginUrl);
        return;
      }
      const session = sessionRef.current;
      // Повторний клік, поки сервер не відповів на попередній, ігноруємо
      if (session.pending.has(id)) return;
      const wasFavorite = ids.has(id);
      const favorite = !wasFavorite;

      // Оптимістичне оновлення: серце й лічильник змінюються одразу, не чекаючи відповіді сервера
      session.pending.set(id, favorite);
      setList(withFavorite(id, favorite));
      try {
        await (favorite ? addFavorite(id) : removeFavorite(id));
        // Користувач тим часом вийшов або змінився: відповідь стосується вже закритої сесії
        if (sessionRef.current !== session) return;
        session.saved.set(id, favorite);
        if (favorite) toast.success(`«${title}» тепер в обраному`);
        else toast.info(`«${title}» прибрано з обраного`);
      } catch (error) {
        if (sessionRef.current !== session) return;
        // Сервер зміну не зберіг — повертаємо серце в попередній стан
        setList(withFavorite(id, wasFavorite));
        if (error.status === 401) {
          // Сесія на сервері закінчилася: спершу оновлюємо стан входу, щоб шапка й сторінка входу
          // бачили гостя, потім ведемо на вхід з адресою повернення
          await refreshAuth();
          navigate(loginUrl);
        } else {
          toast.error(error.message);
        }
      } finally {
        session.pending.delete(id);
      }
    },
    [loading, userId, ids, loginUrl, navigate, toast, refreshAuth],
  );

  // Повторно завантажує список поточного користувача (наприклад, коли на сторінці «Обране» є
  // сердечко рецепта, якого ще немає в списку). Попередню помилку прибираємо: поки йде повтор,
  // сторінка показує завантаження, а не помилку
  const refresh = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return Promise.resolve();
    setList((current) => (current?.error ? { ...current, error: null } : current));
    return loadList(session);
  }, [loadList]);

  const value = useMemo(
    () => ({ ids, count: ids.size, loading, isFavorite, toggle, refresh, recipes, error }),
    [ids, loading, isFavorite, toggle, refresh, recipes, error],
  );

  return <FavoritesContext value={value}>{children}</FavoritesContext>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites потрібно викликати всередині FavoritesProvider');
  return context;
}
