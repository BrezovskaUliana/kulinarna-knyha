import { useCallback, useState } from 'react';
import { PRODUCT_GROUP_CODES, PRODUCT_GROUP_LABELS, UNIT_KIND_LABELS } from '@cookbook/shared';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Pagination from '../ui/Pagination.jsx';
import SearchForm from '../ui/SearchForm.jsx';
import Select from '../ui/Select.jsx';
import { useToast } from '../ui/Toast.jsx';
import { deleteIngredient, getIngredients } from '../../services/ingredients.js';
import { formatNumber, pluralize } from '../../utils/format.js';
import AdminTable from './AdminTable.jsx';
import DeleteConfirmModal from './DeleteConfirmModal.jsx';
import IconAction from './IconAction.jsx';
import IngredientFormModal, { GROUP_OPTIONS } from './IngredientFormModal.jsx';
import { useRowFocus } from './useRowFocus.js';
import { useTableData } from './useTableData.js';

const PAGE_SIZE = 24;

const INGREDIENT_WORDS = ['інгредієнт', 'інгредієнти', 'інгредієнтів'];

// Колір позначки групи — за її місцем у довіднику, як і мітки груп у списку покупок
const GROUP_TONES = ['lemon', 'lime', 'sky', 'pink', 'tangerine', 'lilac', 'mint', 'apricot'];
function groupTone(code) {
  const index = PRODUCT_GROUP_CODES.indexOf(code);
  return index === -1 ? 'white' : GROUP_TONES[index % GROUP_TONES.length];
}

const IN_USE = {
  code: 'INGREDIENT_IN_USE',
  message:
    'Цей інгредієнт є в рецептах, тому його не можна видалити. Спершу приберіть його з рецептів, зокрема з тих, що на модерації чи відхилені.',
};

// Група стоїть під назвою, а не окремою колонкою: при ширині сторінки 1000–1100 px десять
// колонок не вміщаються в картку. Короткі заголовки чисел розшифровано в caption таблиці
// й у примітці над нею
const COLUMNS = [
  {
    key: 'name',
    header: 'Назва і група',
    primary: true,
    cell: (item) => (
      <span className="flex flex-col items-start gap-1.5">
        <span className="leading-tight [overflow-wrap:anywhere]">{item.name}</span>
        <Badge tone={groupTone(item.group)}>{PRODUCT_GROUP_LABELS[item.group] ?? item.group}</Badge>
      </span>
    ),
  },
  { key: 'unitKind', header: 'Вимір', cell: (item) => UNIT_KIND_LABELS[item.unitKind] },
  { key: 'kcal', header: 'Ккал', align: 'right', cell: (item) => formatNumber(item.kcal) },
  { key: 'protein', header: 'Б', align: 'right', cell: (item) => formatNumber(item.protein) },
  { key: 'fat', header: 'Ж', align: 'right', cell: (item) => formatNumber(item.fat) },
  { key: 'carbs', header: 'В', align: 'right', cell: (item) => formatNumber(item.carbs) },
  {
    key: 'density',
    header: 'г/мл',
    align: 'right',
    cell: (item) => formatNumber(item.densityGPerMl, 3),
  },
  {
    key: 'piece',
    header: 'г/шт',
    align: 'right',
    cell: (item) => formatNumber(item.gramsPerPiece),
  },
];

// Пояснення до порожнього результату пошуку: що саме шукали і в якій групі
function emptyText(query, group) {
  const groupLabel = PRODUCT_GROUP_LABELS[group];
  if (!query) return `У групі «${groupLabel}» ще немає продуктів.`;
  return `За запитом «${query}»${group ? ` у групі «${groupLabel}»` : ''} нічого немає.`;
}

const CAPTION =
  'Довідник інгредієнтів. Калорійність, білки (Б), жири (Ж) і вуглеводи (В) — на 100 г продукту; г/мл — густина, г/шт — маса однієї штуки';

// Вкладка «Інгредієнти»: довідник продуктів з пошуком за назвою, фільтром за групою
// й сторінками по 24. Створення й редагування — у вікні з формою, видалення — з підтвердженням.
// Зміна пошуку чи групи повертає на першу сторінку. onChange — після кожної зміни довідника,
// щоб сторінка оновила статистику
export default function IngredientsTab({ onChange }) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [page, setPage] = useState(1);
  // Ключ форми пошуку: зміна створює форму заново й очищає поле («Скинути фільтри»)
  const [searchKey, setSearchKey] = useState(0);
  // Вікно форми: { ingredient: null } — новий інгредієнт, { ingredient } — редагування
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const loadIngredients = useCallback(
    (signal) => getIngredients({ q: query, group, page, limit: PAGE_SIZE }, { signal }),
    [query, group, page],
  );
  const { data, current, loading, error, reload } = useTableData(loadIngredients);
  const { tableRef, headingRef, focusAfterReload, focusHeadingAfterReload } = useRowFocus(loading);
  const filtered = query !== '' || group !== '';

  function retry() {
    focusHeadingAfterReload();
    reload();
  }

  function search(nextQuery) {
    setQuery(nextQuery);
    setPage(1);
  }

  function selectGroup(event) {
    setGroup(event.target.value);
    setPage(1);
  }

  function resetFilters() {
    focusHeadingAfterReload();
    search('');
    setGroup('');
    setSearchKey((key) => key + 1);
  }

  // Фокус повертається на кнопку, що відкрила вікно. Якщо її вже немає (порожній стан змінився
  // таблицею або рядок зник із пошуку), він перейде на «Редагувати» збереженого чи сусіднього рядка
  function handleSaved(saved) {
    toast.success(`Інгредієнт «${saved.name}» ${form.ingredient ? 'збережено' : 'додано'}`);
    setForm(null);
    focusAfterReload(saved.id, 'edit');
    reload();
    onChange();
  }

  // Якщо видалено останній рядок сторінки, переходимо на попередню (фокус — на «Видалити»
  // її останнього рядка), інакше перечитуємо ту саму
  function handleDeleted() {
    toast.success(`Інгредієнт «${deleting.name}» видалено`);
    setDeleting(null);
    const stepBack = data.items.length === 1 && page > 1;
    focusAfterReload(deleting.id, 'delete', { last: stepBack });
    if (stepBack) setPage(page - 1);
    else reload();
    onChange();
  }

  function renderActions(item) {
    return (
      <>
        <IconAction
          action="edit"
          icon="pencil"
          label={`Редагувати «${item.name}»`}
          onClick={() => setForm({ ingredient: item })}
        />
        <IconAction
          action="delete"
          icon="trash"
          tone="danger"
          label={`Видалити «${item.name}»`}
          onClick={() => setDeleting(item)}
        />
      </>
    );
  }

  const empty = filtered ? (
    <EmptyState
      icon="search"
      tone="sky"
      headingLevel={3}
      title="Нічого не знайшли"
      text={emptyText(query, group)}
      note="спробуйте іншу назву або групу"
      action={<Button onClick={resetFilters}>Скинути фільтри</Button>}
    />
  ) : (
    <EmptyState
      tone="lime"
      headingLevel={3}
      title="Довідник порожній"
      text="Додайте перший продукт, щоб його можна було обрати в рецепті."
      action={
        <Button variant="success" icon="plus" onClick={() => setForm({ ingredient: null })}>
          Новий інгредієнт
        </Button>
      }
    />
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-[clamp(1.45rem,2.4vw,1.9rem)] focus:outline-none"
          >
            Довідник інгредієнтів
          </h2>
          {data && (
            <p className="mt-1.5 font-display text-[1.02rem] font-extrabold">
              {filtered ? 'Знайдено' : 'У довіднику'} {formatNumber(data.total, 0)}{' '}
              {pluralize(data.total, INGREDIENT_WORDS)}
            </p>
          )}
        </div>
        <Button variant="success" icon="plus" onClick={() => setForm({ ingredient: null })}>
          Новий інгредієнт
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap items-end gap-x-4 gap-y-3">
        <SearchForm
          key={searchKey}
          size="md"
          label="Пошук інгредієнта"
          placeholder="Назва продукту…"
          buttonLabel="Знайти"
          onSearch={search}
          className="w-full max-w-[440px]"
        />
        <Select
          label="Група продуктів"
          placeholder="Усі групи"
          options={GROUP_OPTIONS}
          value={group}
          onChange={selectGroup}
          className="w-full sm:w-64"
        />
        <p className="-rotate-1 font-hand text-[1.4rem] leading-none font-bold lg:ml-auto">
          ккал і Б/Ж/В — на 100 г продукту
        </p>
      </div>

      {error ? (
        <ErrorState
          headingLevel={3}
          title="Не вдалося завантажити довідник"
          message="Перевірте з’єднання та спробуйте ще раз."
          onRetry={retry}
        />
      ) : (
        <AdminTable
          ref={tableRef}
          caption={CAPTION}
          columns={COLUMNS}
          rows={current ? data.items : []}
          loading={loading}
          actions={renderActions}
          empty={empty}
        />
      )}

      {/* Поки вантажиться наступна сторінка, перемикач лишається на місці разом із фокусом */}
      {!error && data?.pages > 1 && (
        <div className="mt-8">
          <Pagination page={page} pages={data.pages} onPageChange={setPage} />
        </div>
      )}

      {form && (
        <IngredientFormModal
          ingredient={form.ingredient}
          onClose={() => setForm(null)}
          onSaved={handleSaved}
        />
      )}

      {deleting && (
        <DeleteConfirmModal
          name={deleting.name}
          remove={() => deleteIngredient(deleting.id)}
          inUse={IN_USE}
          onClose={() => setDeleting(null)}
          onDeleted={handleDeleted}
        >
          Продукт зникне з довідника, і його більше не можна буде додати в рецепт. У вже складених
          списках покупок назва залишиться.
        </DeleteConfirmModal>
      )}
    </>
  );
}
