import RecipeCard from './RecipeCard.jsx';
import RecipeCardSkeleton from './RecipeCardSkeleton.jsx';

// CSS Grid з автоматичною кількістю колонок (картка не вужча за 16,5rem):
// однаково працює на всю ширину сторінки і поруч із бічною панеллю фільтрів
const GRID =
  'grid grid-cols-[repeat(auto-fill,minmax(min(100%,16.5rem),1fr))] gap-x-6 gap-y-8 lg:gap-x-8 lg:gap-y-10';

// Сітка карток рецептів. Порожній список не рендерить нічого — сторінка показує EmptyState
export default function RecipeGrid({
  recipes = [],
  loading = false,
  skeletonCount = 6,
  renderExtra,
  headingLevel,
}) {
  if (loading) {
    return (
      <>
        <p role="status" className="sr-only">
          Завантажуємо рецепти…
        </p>
        <ul aria-busy="true" className={GRID}>
          {Array.from({ length: skeletonCount }, (_, index) => (
            <li key={index}>
              <RecipeCardSkeleton />
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (recipes.length === 0) return null;

  return (
    <ul className={GRID}>
      {recipes.map((recipe, index) => (
        <li key={recipe.id}>
          <RecipeCard
            recipe={recipe}
            headingLevel={headingLevel}
            extra={renderExtra?.(recipe, index)}
          />
        </li>
      ))}
    </ul>
  );
}
