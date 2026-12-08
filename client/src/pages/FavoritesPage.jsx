import { useEffect, useLayoutEffect, useRef } from 'react';
import Icon from '../components/icons/Icon.jsx';
import FavoritesHero from '../components/profile/FavoritesHero.jsx';
import RecipeGrid from '../components/recipe/RecipeGrid.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getFavorites } from '../services/favorites.js';

// Функція запиту поза компонентом: вона стабільна, тож useAsync виконує запит один раз
const loadFavorites = (signal) => getFavorites({ signal });

// Сердечко картки в сітці — кнопка-перемикач з aria-pressed, інших таких у картці немає
const HEART = 'li button[aria-pressed]';

// Сторінка «Обране»: картки рецептів, які користувач позначив сердечком. Набір сердечок
// (FavoritesContext) — головне джерело: картка, з якої зняли сердечко, зникає одразу,
// а рецепт, доданий в обране деінде, підтягується новим запитом списку
export default function FavoritesPage() {
  useDocumentTitle('Обране');
  const { ids, loading: idsLoading, isFavorite, refresh } = useFavorites();
  const { data, loading, error, reload } = useAsync(loadFavorites);
  const contentRef = useRef(null);
  const catalogRef = useRef(null);
  // Картка, з якої щойно зняли сердечко, поки фокус був у ній: { id, index }
  const removedRef = useRef(null);

  // На вході звіряємо набір сердечок із сервером: обране могли змінити в іншій вкладці
  useEffect(() => {
    refresh();
  }, [refresh]);

  const loaded = data ?? [];
  const recipes = loaded.filter((recipe) => isFavorite(recipe.id));

  // id з набору сердечок, яких немає в завантаженому списку. Рядок-ключ змінюється лише тоді,
  // коли з’являється новий такий id, тож для того самого набору повторного запиту не буде
  const loadedIds = new Set(loaded.map((recipe) => recipe.id));
  const unknownIds = data
    ? [...ids]
        .filter((id) => !loadedIds.has(id))
        .sort((a, b) => a - b)
        .join(',')
    : '';
  useEffect(() => {
    if (unknownIds) reload();
  }, [unknownIds, reload]);

  // Сердечко натиснули мишею чи клавішею, поки фокус був у його картці. Картка зникне вже
  // в наступному рендері, тож запам’ятовуємо, яка вона й на якому місці стояла
  function rememberRemoved(event) {
    const heart = event.target.closest(HEART);
    if (!heart || !heart.closest('li').contains(document.activeElement)) return;
    const index = [...event.currentTarget.querySelectorAll(HEART)].indexOf(heart);
    removedRef.current = { id: recipes[index].id, index };
  }

  // Картка зникла разом із фокусом: ставимо його на сердечко картки, що стала на її місце
  // (або попередньої, якщо зникла остання), а коли список спорожнів — на «До каталогу»
  useLayoutEffect(() => {
    const removed = removedRef.current;
    removedRef.current = null;
    if (!removed || recipes.some((recipe) => recipe.id === removed.id)) return;
    const hearts = contentRef.current.querySelectorAll(HEART);
    const next = hearts[Math.min(removed.index, hearts.length - 1)] ?? catalogRef.current;
    next?.focus();
  });

  // Заглушки — лише під час першого завантаження: поки сердечка невідомі, фільтр сховав би все.
  // Повторний запит іде непомітно, картки лишаються на місці
  const busy = idsLoading || (loading && !data);

  let content;
  if (error) {
    content = (
      <ErrorState
        title="Не вдалося завантажити обране"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={reload}
      />
    );
  } else if (busy) {
    content = <RecipeGrid loading skeletonCount={4} />;
  } else if (recipes.length === 0) {
    content = (
      <EmptyState
        tone="pink"
        doodle={<Icon name="heart" className="size-12 fill-white" />}
        title="Тицяй на сердечка"
        text="Сердечко на картці рецепта зберігає страву сюди — щоб не шукати її знову, коли захочеться приготувати."
        note="тут буде твоя полиця смаколиків"
        action={
          <Button ref={catalogRef} to="/recipes" variant="primary" iconAfter="arrow">
            До каталогу
          </Button>
        }
      />
    );
  } else {
    content = <RecipeGrid recipes={recipes} headingLevel={2} />;
  }

  return (
    <>
      <FavoritesHero
        recipes={recipes.slice(0, 2)}
        loading={busy}
        count={busy || error ? null : recipes.length}
      />
      {/* Кліки по сердечках спливають сюди: так сторінка знає, з якої картки зняли сердечко */}
      <div
        ref={contentRef}
        onClick={rememberRemoved}
        className="page-container pt-[clamp(48px,6vw,88px)]"
      >
        {content}
      </div>
    </>
  );
}
