import RecipeGrid from '../recipe/RecipeGrid.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Pagination from '../ui/Pagination.jsx';
import { useReveal } from '../../hooks/useReveal.js';
import { pluralize } from '../../utils/format.js';
import { RECIPE_FORMS } from './filters.js';

// Поруч із панеллю фільтрів між 1000 і 1240 px вміщаються лише дві колонки карток.
// RecipeGrid ставить три від lg, тому знак ! перебиває його значення в цьому проміжку
const GRID = 'lg:max-xl:grid-cols-2!';
const SKELETON_COUNT = 6;
const PAGE_FORMS = ['сторінка', 'сторінки', 'сторінок'];

// Порожня пательня для стану «нічого не знайшли»
function EmptyPan() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="doodle size-14 text-ink"
    >
      <path d="M43 29.5l14.5-6a3 3 0 0 1 2.3 5.5L45.5 35.5" className="fill-ink" />
      <circle cx="26" cy="35" r="18" className="fill-white" />
      <circle cx="26" cy="35" r="11.5" strokeDasharray="3 5.2" />
      <path d="M18 9c-1.6 2.4 1.6 3.6 0 6M26 6c-1.6 2.4 1.6 3.6 0 6M34 9c-1.6 2.4 1.6 3.6 0 6" />
    </svg>
  );
}

// Нумерація з’являється під час прокрутки
function PaginationBlock({ page, pages, onPageChange }) {
  const revealRef = useReveal();
  return (
    <div ref={revealRef} className="mt-[clamp(40px,5vw,64px)]">
      <Pagination page={page} pages={pages} onPageChange={onPageChange} />
    </div>
  );
}

// Вміст під панеллю інструментів: заглушки, сітка карток, порожній стан або помилка.
// Під час повторного пошуку попередні картки лишаються на місці, лише бліднуть, — сторінка
// не стрибає. Порожній стан і помилка мають заголовок h2: тоді лічильника над ними немає
export default function CatalogResults({ results, page, query, canReset, onReset, onPageChange }) {
  const { data, loading, error, reload } = results;
  const items = data?.items ?? [];

  if (error) {
    // 400 — сервер не прийняв фільтри: повтор не допоможе, лише скидання
    if (error.status === 400) {
      return (
        <ErrorState
          title="Ці фільтри не спрацювали"
          message="Сервер не зміг застосувати частину фільтрів. Скиньте їх, щоб побачити всі рецепти."
          action={
            <Button variant="primary" icon="close" onClick={onReset}>
              Скинути фільтри
            </Button>
          }
        />
      );
    }
    return (
      <ErrorState
        title="Не вдалося завантажити рецепти"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={reload}
      />
    );
  }

  if (!data || (loading && items.length === 0)) {
    return <RecipeGrid loading skeletonCount={SKELETON_COUNT} maxColumns={3} className={GRID} />;
  }

  if (items.length === 0) {
    // Рецепти є, але не на цій сторінці (номер сторінки в адресі завеликий)
    if (data.total > 0) {
      return (
        <EmptyState
          tone="lilac"
          icon="arrow"
          title="Тут уже порожньо"
          text={`Усього ${data.total} ${pluralize(data.total, RECIPE_FORMS)}, це ${data.pages} ${pluralize(data.pages, PAGE_FORMS)}. Повернімося на першу.`}
          action={
            <Button variant="primary" onClick={() => onPageChange(1)}>
              На першу сторінку
            </Button>
          }
        />
      );
    }
    return (
      <EmptyState
        tone="sky"
        doodle={<EmptyPan />}
        title="Нічого не знайшли"
        text={
          query
            ? `За запитом «${query}» з такими фільтрами рецептів немає.`
            : 'Жоден рецепт не підходить під ці фільтри.'
        }
        note={canReset ? 'спробуй прибрати пару фільтрів' : undefined}
        action={
          canReset && (
            <Button variant="primary" icon="close" onClick={onReset}>
              Скинути фільтри
            </Button>
          )
        }
      />
    );
  }

  return (
    <>
      <div
        aria-busy={loading}
        className={`transition-opacity duration-300 ${loading ? 'opacity-45' : ''}`}
      >
        <RecipeGrid recipes={items} headingLevel={3} maxColumns={3} className={GRID} />
      </div>
      {data.pages > 1 && (
        <PaginationBlock page={page} pages={data.pages} onPageChange={onPageChange} />
      )}
    </>
  );
}
