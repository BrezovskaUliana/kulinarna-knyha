import { useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { SORT_OPTIONS } from '@cookbook/shared';
import ActiveFilters from '../components/catalog/ActiveFilters.jsx';
import CatalogHero from '../components/catalog/CatalogHero.jsx';
import CatalogResults from '../components/catalog/CatalogResults.jsx';
import FilterDrawer from '../components/catalog/FilterDrawer.jsx';
import FilterPanel from '../components/catalog/FilterPanel.jsx';
import FilterSidebar from '../components/catalog/FilterSidebar.jsx';
import {
  PAGE_SIZE,
  RECIPE_FORMS,
  cleanFilters,
  cleanQuery,
  describeFilters,
  pickRanges,
} from '../components/catalog/filters.js';
import { useIngredientNames } from '../components/catalog/useIngredientNames.js';
import { useRangeDraft } from '../components/catalog/useRangeDraft.js';
import Sticker from '../components/decor/Sticker.jsx';
import Icon from '../components/icons/Icon.jsx';
import Select from '../components/ui/Select.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';
import { getCategories } from '../services/categories.js';
import { searchRecipes } from '../services/recipes.js';
import { formatNumber, pluralize } from '../utils/format.js';
import { filtersToSearchParams, searchParamsToFilters } from '../utils/query.js';

const loadCategories = (signal) => getCategories({ signal });

// Порожнє сортування в адресі — порядок сервера за замовчуванням (за релевантністю)
const SORT_SELECT_OPTIONS = SORT_OPTIONS.map(({ code, label }) => ({ value: code, label }));
const DEFAULT_SORT = 'relevance';

function recipesText(total) {
  return `${formatNumber(total, 0)} ${pluralize(total, RECIPE_FORMS)}`;
}

// Каталог рецептів із пошуком і фільтрами. Стан живе в адресі сторінки: посиланням можна
// поділитися, «назад» повертає попередні фільтри, а кожна зміна адреси — новий запит
export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => cleanFilters(searchParamsToFilters(searchParams)), [searchParams]);
  useDocumentTitle(filters.q ? `Пошук «${filters.q}»` : 'Каталог рецептів');
  const reducedMotion = usePrefersReducedMotion();
  const resultsRef = useRef(null);
  const headingRef = useRef(null);

  const loadRecipes = useCallback(
    (signal) => searchRecipes({ ...filters, limit: PAGE_SIZE }, { signal }),
    [filters],
  );
  const results = useAsync(loadRecipes);
  const categories = useAsync(loadCategories);

  // Повзунки пишуть в адресу із затримкою і заміною поточного запису історії:
  // перетягування повзунка не залишає в історії десятка проміжних адрес
  const urlRanges = useMemo(() => pickRanges(filters), [filters]);
  const commitRanges = useCallback(
    (next) =>
      setSearchParams(filtersToSearchParams({ ...filters, ...next, page: 1 }), { replace: true }),
    [filters, setSearchParams],
  );
  const [ranges, setRanges] = useRangeDraft(urlRanges, commitRanges);

  const ingredientIds = useMemo(() => [...filters.include, ...filters.exclude], [filters]);
  const [names, rememberName] = useIngredientNames(ingredientIds);

  const chips = describeFilters(filters, { categories: categories.data ?? [], names });
  // Скільки фільтрів увімкнено в панелі (пошуковий запит живе в полі пошуку вгорі)
  const panelCount = chips.filter((chip) => chip.key !== 'q').length;
  const canReset = chips.length > 0;

  // Пише фільтри в адресу; та сама адреса — нічого не робимо, щоб не дублювати запис історії.
  // React Router оновить сторінку трохи згодом (переходом), тож повзунки стають на нові значення
  // одразу: інакше таймер чернетки встиг би записати старе значення поверх цієї зміни
  function applyFilters(next) {
    const params = filtersToSearchParams(next);
    if (params.toString() === searchParams.toString()) return;
    setRanges(pickRanges(next));
    setSearchParams(params);
  }

  // Будь-яка зміна, крім сторінки, повертає на першу сторінку. Значення повзунків, які ще
  // не встигли потрапити в адресу, їдуть разом із цією зміною
  function update(change) {
    applyFilters({ ...filters, ...ranges, page: 1, ...change });
  }

  // Скидаємо пошук і всі фільтри; обране сортування лишається
  function reset() {
    applyFilters({ sort: filters.sort });
  }

  // Натиснута кнопка зникає разом із фільтром, тож фокус переносимо на лічильник результатів,
  // а коли його немає (нічого не знайшли, помилка) — на сам блок результатів
  function focusResults() {
    if (headingRef.current) headingRef.current.focus();
    else resultsRef.current.focus({ preventScroll: true });
  }

  function removeFilter(change) {
    update(change);
    focusResults();
  }

  function resetAll() {
    reset();
    focusResults();
  }

  // Нова сторінка: прокручуємо до початку результатів і ставимо фокус на лічильник,
  // щоб і з клавіатури продовжити з першої картки
  function goToPage(page) {
    applyFilters({ ...filters, ...ranges, page });
    headingRef.current.focus({ preventScroll: true });
    resultsRef.current.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  const data = results.error ? null : results.data;
  const total = data?.total ?? 0;
  const showCount = total > 0;
  // Сервер відповів «нічого»: сортувати нічого, тож список сортування ховаємо, доки
  // не прийдуть результати. Пігулки фільтрів лишаються — ними й прибирають зайве
  const nothingFound = data?.total === 0;
  const loaded = data && !results.loading;

  // Речення для програм зчитування після кожного завантаження
  let status = '';
  if (loaded) status = total > 0 ? `Знайдено ${recipesText(total)}` : 'Нічого не знайшли';

  // Одна й та сама панель — у липкій картці на комп’ютері й у шторці на телефоні
  const panel = (
    <FilterPanel
      filters={filters}
      ranges={ranges}
      categories={categories}
      names={names}
      onChange={update}
      onRangesChange={setRanges}
      onRemember={rememberName}
    />
  );

  return (
    <>
      <CatalogHero
        query={filters.q}
        categories={categories.data}
        onSearch={(q) => update({ q: cleanQuery(q) })}
      />

      <div className="page-container grid items-start gap-x-7 py-[clamp(40px,5vw,72px)] lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-x-10">
        <FilterSidebar count={panelCount} canReset={canReset} onReset={resetAll}>
          {panel}
        </FilterSidebar>

        <div ref={resultsRef} tabIndex={-1} className="min-w-0 focus:outline-none">
          {/* Коли нічого не знайшли, на комп’ютері цей ряд порожній (кнопка «Фільтри» лише на
              вужчих екранах), тож ховаємо його повністю: пігулки стають урівень із панеллю */}
          <div className="flex flex-col gap-5">
            <div
              className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-4 ${nothingFound ? 'lg:hidden' : ''}`}
            >
              {showCount && (
                <div className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2">
                  <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className="text-[clamp(1.35rem,2.3vw,1.95rem)] leading-[1.15] tracking-[-0.03em]"
                  >
                    Знайдено{' '}
                    <span
                      key={total}
                      className="mx-0.5 inline-block -rotate-2 animate-pop rounded-tag border-3 border-ink bg-lemon px-2.5 py-0.5 shadow-xs"
                    >
                      {formatNumber(total, 0)}
                    </span>{' '}
                    {pluralize(total, RECIPE_FORMS)}
                  </h2>
                  {results.loading && (
                    <Sticker tone="white" size="sm" rotate={2} aria-hidden="true">
                      <Icon
                        name="sparkle"
                        className="size-4 animate-spin fill-pink [animation-duration:1.2s]"
                      />
                      шукаємо…
                    </Sticker>
                  )}
                </div>
              )}
              {!data && results.loading && (
                <Skeleton className="h-12 w-72 max-w-full rounded-full border-3 border-ink/30" />
              )}

              {/* До 640 px «Фільтри» і сортування стоять одне під одним на всю ширину, ширше
                  список має 270 px: так видно найдовшу назву сортування. Шторка лишається
                  в розмітці й тоді, коли нічого не знайшли: вона може бути відкрита саме зараз */}
              <div className="flex items-end gap-3 max-sm:w-full max-sm:flex-col max-sm:items-stretch">
                <FilterDrawer
                  count={panelCount}
                  canReset={canReset}
                  onReset={reset}
                  total={loaded ? total : undefined}
                  failed={Boolean(results.error)}
                  status={status}
                >
                  {panel}
                </FilterDrawer>
                {!nothingFound && (
                  <Select
                    id="catalog-sort"
                    label="Сортування"
                    options={SORT_SELECT_OPTIONS}
                    value={filters.sort || DEFAULT_SORT}
                    onChange={(event) =>
                      update({
                        sort: event.target.value === DEFAULT_SORT ? '' : event.target.value,
                      })
                    }
                    className="w-[270px] max-sm:w-full"
                  />
                )}
              </div>
            </div>

            <ActiveFilters items={chips} onRemove={removeFilter} onReset={resetAll} />
          </div>
          <p role="status" className="sr-only">
            {status}
          </p>

          <div className="mt-8">
            <CatalogResults
              results={results}
              page={filters.page}
              query={filters.q}
              canReset={canReset}
              onReset={resetAll}
              onPageChange={goToPage}
            />
          </div>
        </div>
      </div>
    </>
  );
}
