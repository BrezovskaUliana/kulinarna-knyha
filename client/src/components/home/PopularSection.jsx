import { useCallback, useState } from 'react';
import RecipeGrid from '../recipe/RecipeGrid.jsx';
import Button from '../ui/Button.jsx';
import Chip from '../ui/Chip.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import SectionHeader from '../ui/SectionHeader.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { searchRecipes } from '../../services/recipes.js';

// Фільтри-«пігулки». У «Популярних» немає params: вони показують список, який уже завантажила
// головна сторінка; кожна інша пігулка додає свою умову до пошуку за рейтингом
const FILTERS = [
  { id: 'popular', label: 'Популярні' },
  { id: 'quick', label: 'До 45 хв', icon: 'clock', params: { maxTime: 45 } },
  { id: 'easy', label: 'Легко', params: { difficulty: 'EASY' } },
  { id: 'light', label: 'До 450 ккал', icon: 'flame', params: { kcalMax: 450 } },
];

const LIMIT = 8;

// Розділ «03 Популярні рецепти»: вісім рецептів з найвищим байєсівським рейтингом і фільтри.
// На телефоні пігулки гортаються вбік і доходять до країв екрана, а не виходять за них
export default function PopularSection({ recipes, loading = false, error, onRetry }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  // Зміна фільтра скасовує попередній запит (useAsync), тож чужа відповідь не з'явиться
  const loadFiltered = useCallback(
    (signal) =>
      filter.params
        ? searchRecipes({ sort: 'rating', limit: LIMIT, ...filter.params }, { signal })
        : Promise.resolve(null),
    [filter],
  );
  const filtered = useAsync(loadFiltered);

  const ownRequest = Boolean(filter.params);
  const list = (ownRequest ? filtered.data?.items : recipes) ?? [];
  const busy = ownRequest ? filtered.loading : loading;
  const failure = ownRequest ? filtered.error : error;

  let content;
  if (failure) {
    content = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити рецепти"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={ownRequest ? filtered.reload : onRetry}
      />
    );
  } else if (!busy && list.length === 0) {
    content = (
      <EmptyState
        headingLevel={3}
        title="Поки нічого не знайшлося"
        text="Спробуй інший фільтр або зазирни в каталог."
        action={
          <Button to="/recipes" variant="primary" iconAfter="arrow">
            До каталогу
          </Button>
        }
      />
    );
  } else {
    content = <RecipeGrid recipes={list} loading={busy} skeletonCount={LIMIT} rail />;
  }

  return (
    <section
      aria-labelledby="popular-title"
      className="page-container py-[clamp(64px,8.4vw,120px)]"
    >
      <SectionHeader
        number={3}
        numberTone="lime"
        highlight="Популярні"
        titleAfter="рецепти"
        squiggleTone="sky"
        note="те, що готують найчастіше"
        id="popular-title"
      >
        <div
          role="group"
          aria-label="Фільтр рецептів"
          className="flex flex-wrap gap-2.5 max-sm:mx-[calc(-1*var(--pad))] max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-(--pad) max-sm:pt-2 max-sm:pb-3 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map((item) => (
            <Chip
              key={item.id}
              pressed={item.id === filter.id}
              icon={item.icon}
              onClick={() => setFilter(item)}
            >
              {item.label}
            </Chip>
          ))}
        </div>
      </SectionHeader>
      {content}
    </section>
  );
}
