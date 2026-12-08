import { RECIPE_STATUS } from '@cookbook/shared';
import { Pencil } from 'lucide-react';
import RecipeGrid from '../recipe/RecipeGrid.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import SectionHeader from '../ui/SectionHeader.jsx';

// Рукописна підказка біля кнопки редагування для рецептів, яких ще немає в каталозі.
// Сам статус для них картка вже показує позначкою на фото
const STATUS_HINTS = {
  [RECIPE_STATUS.PENDING]: 'чекає на модератора',
  [RECIPE_STATUS.REJECTED]: 'виправ і надішли знову',
};

// Нижня частина картки власного рецепта: причина відхилення (кораловою приміткою),
// статус «Опубліковано» або підказка і посилання на редагування. Лежить над розтягнутим
// посиланням картки, тож кнопка натискається окремо від переходу на рецепт
function OwnRecipeExtra({ recipe }) {
  const published = recipe.status === RECIPE_STATUS.PUBLISHED;
  const rejected = recipe.status === RECIPE_STATUS.REJECTED;

  return (
    <div className="flex flex-col gap-3">
      {rejected && recipe.rejectReason && (
        <p className="rounded-tile border-[2.5px] border-ink bg-coral px-3.5 py-2.5 text-[0.9rem] leading-[1.4] font-semibold wrap-break-word shadow-xs">
          <b className="font-extrabold">Причина:</b> {recipe.rejectReason}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {published ? (
          <StatusBadge status={recipe.status} />
        ) : (
          <span className="font-hand text-[1.3rem] leading-none font-bold">
            {STATUS_HINTS[recipe.status]}
          </span>
        )}
        <Button
          to={`/recipes/${recipe.slug}/edit`}
          size="sm"
          aria-label={`Редагувати «${recipe.title}»`}
        >
          <Pencil strokeWidth={2.6} className="size-[1.15em] shrink-0" />
          Редагувати
        </Button>
      </div>
    </div>
  );
}

const renderExtra = (recipe) => <OwnRecipeExtra recipe={recipe} />;

// Розділ «01 Мої рецепти»: усі рецепти користувача в будь-якому статусі, нові першими.
// Порожній список — заклик додати перший рецепт
export default function MyRecipesSection({ recipes, loading, error, onRetry }) {
  let content;
  if (error) {
    content = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити ваші рецепти"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={onRetry}
      />
    );
  } else if (!loading && recipes.length === 0) {
    content = (
      <EmptyState
        headingLevel={3}
        tone="lime"
        title="Ви ще не додали жодного рецепта"
        text="Поділіться фірмовою стравою: інгредієнти з грамами, кроки й фото, а калорії на порцію сайт порахує сам."
        note="перед публікацією рецепт перегляне модератор"
        action={
          <Button to="/recipes/new" variant="primary" icon="plus">
            Додати рецепт
          </Button>
        }
      />
    );
  } else {
    content = (
      <RecipeGrid
        recipes={recipes}
        loading={loading}
        skeletonCount={3}
        maxColumns={3}
        renderExtra={renderExtra}
      />
    );
  }

  return (
    <section
      aria-labelledby="my-recipes-title"
      className="page-container py-[clamp(64px,8.4vw,120px)]"
    >
      <SectionHeader
        number={1}
        title="Мої"
        highlight="рецепти"
        note="і ті, що ще чекають модератора"
        id="my-recipes-title"
      />
      {content}
    </section>
  );
}
