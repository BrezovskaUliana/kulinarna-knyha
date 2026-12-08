import CategoryTile, { CatalogTile, CategoryTileSkeleton } from '../category/CategoryTile.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import SectionHeader from '../ui/SectionHeader.jsx';
import { useReveal } from '../../hooks/useReveal.js';

// 5 колонок; до 1000px — 3, до 640px — 2
const GRID =
  'grid grid-cols-5 gap-6 max-xl:gap-[18px] max-lg:grid-cols-3 max-sm:grid-cols-2 max-sm:gap-3.5';

// Скільки плиток у заглушці: 9 категорій і «Весь каталог»
const SKELETON_COUNT = 10;

// Остання плитка розтягується на вільні колонки свого ряду, щоб ряд не лишався з дірою.
// Індекс у масиві — скільки плиток уже стоїть у цьому ряду перед нею
const LAST_SPAN_3 = ['max-lg:col-span-3', 'max-lg:col-span-2', ''];
const LAST_SPAN_2 = ['max-sm:col-span-2', 'max-sm:col-span-1'];

function lastTileSpan(tileCount) {
  return `${LAST_SPAN_3[(tileCount - 1) % 3]} ${LAST_SPAN_2[(tileCount - 1) % 2]}`;
}

// Клітинка сітки, що з'являється під час прокрутки; --d дає «драбинку» затримок
function RevealCell({ index, className = '', children }) {
  const revealRef = useReveal();
  return (
    <li ref={revealRef} style={{ '--d': index }} className={className}>
      {children}
    </li>
  );
}

// Розділ «01 Категорії» на головній: плитки категорій з кількістю рецептів і плитка всього каталогу
export default function CategoriesSection({ categories, total, loading = false, error, onRetry }) {
  let content;
  if (loading) {
    content = (
      <>
        <p role="status" className="sr-only">
          Завантажуємо категорії…
        </p>
        <ul aria-busy="true" className={GRID}>
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <li
              key={index}
              className={index === SKELETON_COUNT - 1 ? lastTileSpan(SKELETON_COUNT) : ''}
            >
              <CategoryTileSkeleton index={index} />
            </li>
          ))}
        </ul>
      </>
    );
  } else if (error) {
    content = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити категорії"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={onRetry}
      />
    );
  } else {
    const list = categories ?? [];
    content = (
      <ul className={GRID}>
        {list.map((category, index) => (
          <RevealCell key={category.id} index={index}>
            <CategoryTile category={category} index={index} />
          </RevealCell>
        ))}
        <RevealCell index={list.length} className={lastTileSpan(list.length + 1)}>
          <CatalogTile total={total} />
        </RevealCell>
      </ul>
    );
  }

  return (
    <section
      aria-labelledby="categories-title"
      className="page-container py-[clamp(64px,8.4vw,120px)]"
    >
      <SectionHeader
        number={1}
        highlight="Категорії"
        note="обирай під настрій"
        id="categories-title"
      />
      {content}
    </section>
  );
}
