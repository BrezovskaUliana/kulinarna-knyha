import RecipeCard from './RecipeCard.jsx';
import RecipeCardSkeleton from './RecipeCardSkeleton.jsx';

// Колонки: одна на телефоні, дві від sm, три від lg і чотири від xl.
// Поруч із бічною панеллю фільтрів (maxColumns = 3) четвертої колонки немає
const COLUMNS = {
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

// Стрічка на телефоні: картки на 80 % ширини гортаються вбік і зупиняються біля краю.
// Стрічка виходить на поля сторінки, а внутрішні відступи лишають місце для нахилу й тіні карток
const RAIL =
  'max-sm:-mx-(--pad) max-sm:grid-flow-col max-sm:auto-cols-[80%] max-sm:gap-[18px] max-sm:overflow-x-auto max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-(--pad) max-sm:px-(--pad) max-sm:pt-3 max-sm:pb-[26px] max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden';

// Сітка карток рецептів; кожна картка отримує свій номер, від якого залежать колір і нахил.
// Порожній список не рендерить нічого — сторінка показує EmptyState
export default function RecipeGrid({
  recipes = [],
  loading = false,
  skeletonCount = 8,
  renderExtra,
  headingLevel,
  rail = false,
  maxColumns = 4,
  className = '',
}) {
  const listClass = `grid gap-x-7 gap-y-[34px] ${rail ? RAIL : 'grid-cols-1'} ${COLUMNS[maxColumns] ?? COLUMNS[4]} ${className}`;
  const itemClass = rail ? 'max-sm:snap-start' : undefined;
  // Підказка видна лише тоді, коли картки стоять стрічкою (на телефоні)
  const railHint = rail && (
    <p
      aria-hidden="true"
      className="-mt-1 hidden text-right font-hand text-[1.35rem] leading-none font-bold max-sm:block"
    >
      гортай вбік →
    </p>
  );

  if (loading) {
    return (
      <>
        <p role="status" className="sr-only">
          Завантажуємо рецепти…
        </p>
        <ul aria-busy="true" className={listClass}>
          {Array.from({ length: skeletonCount }, (_, index) => (
            <li key={index} className={itemClass}>
              <RecipeCardSkeleton index={index} />
            </li>
          ))}
        </ul>
        {railHint}
      </>
    );
  }

  if (recipes.length === 0) return null;

  return (
    <>
      <ul className={listClass}>
        {recipes.map((recipe, index) => (
          <li key={recipe.id} className={itemClass}>
            <RecipeCard
              recipe={recipe}
              index={index}
              headingLevel={headingLevel}
              extra={renderExtra?.(recipe, index)}
            />
          </li>
        ))}
      </ul>
      {railHint}
    </>
  );
}
