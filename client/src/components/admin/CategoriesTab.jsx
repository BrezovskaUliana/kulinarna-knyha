import { useState } from 'react';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { deleteCategory, getCategories } from '../../services/categories.js';
import { formatNumber, pluralize } from '../../utils/format.js';
import AdminTable from './AdminTable.jsx';
import CategoryFormModal from './CategoryFormModal.jsx';
import DeleteConfirmModal from './DeleteConfirmModal.jsx';
import IconAction from './IconAction.jsx';
import { useRowFocus } from './useRowFocus.js';

// Колір кружечка за slug — той самий, що в плиток категорій на головній; нова категорія,
// якої тут немає, бере колір палітри за своїм місцем у списку (як і плитка)
const FILLS = {
  snidanky: 'bg-lemon',
  'pershi-stravy': 'bg-tangerine',
  'osnovni-stravy': 'bg-sky',
  'stravy-z-ryby': 'bg-lilac',
  salaty: 'bg-lime',
  zakusky: 'bg-mint',
  vypichka: 'bg-apricot',
  deserty: 'bg-pink',
  napoi: 'bg-coral',
};
const PALETTE = Object.values(FILLS);

const CATEGORY_WORDS = ['категорія', 'категорії', 'категорій'];

const IN_USE = {
  code: 'CATEGORY_IN_USE',
  message:
    'У цій категорії є рецепти, зокрема на модерації чи відхилені, тому її не можна видалити. Спершу перенесіть їх в іншу категорію.',
};

const COLUMNS = [
  {
    key: 'name',
    header: 'Назва',
    primary: true,
    cell: (category) => (
      <span className="flex items-center gap-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-ink shadow-xs ${category.fill}`}
        >
          <CategoryIcon slug={category.slug} className="size-8" />
        </span>
        <span className="min-w-0 leading-tight">{category.name}</span>
      </span>
    ),
  },
  {
    key: 'slug',
    header: 'Slug',
    className: 'text-sm font-semibold [overflow-wrap:anywhere]',
    cell: (category) => category.slug,
  },
  {
    key: 'description',
    header: 'Опис',
    cell: (category) =>
      category.description ? (
        <span className="line-clamp-2 max-w-[42ch] text-sm leading-snug text-ink-soft">
          {category.description}
        </span>
      ) : (
        '—'
      ),
  },
  {
    key: 'sortOrder',
    header: 'Порядок',
    align: 'right',
    cell: (category) => formatNumber(category.sortOrder, 0),
  },
  {
    key: 'recipeCount',
    header: 'Рецептів',
    align: 'right',
    cell: (category) => (
      <span className="font-display text-[1.05rem] font-extrabold">
        {formatNumber(category.recipeCount, 0)}
      </span>
    ),
  },
];

const loadCategories = (signal) => getCategories({ signal });

// Вкладка «Категорії»: усі категорії в порядку показу з кількістю опублікованих рецептів.
// Створення й редагування — у вікні з формою, видалення — з підтвердженням (категорію з
// рецептами сервер не видаляє). onChange — після кожної зміни, щоб оновилася статистика
export default function CategoriesTab({ onChange }) {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(loadCategories);
  const { tableRef, headingRef, focusAfterReload, focusHeadingAfterReload } = useRowFocus(loading);
  // Вікно форми: { category: null } — нова категорія, { category } — редагування
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // Список приходить у тому ж порядку, що й плитки на головній, тож і запасний колір той самий
  const rows = (data ?? []).map((category, index) => ({
    ...category,
    fill: FILLS[category.slug] ?? PALETTE[index % PALETTE.length],
  }));

  function retry() {
    focusHeadingAfterReload();
    reload();
  }

  // Фокус повертається на кнопку, що відкрила вікно. Якщо її вже немає (порожній стан змінився
  // таблицею або рядок зник із пошуку), він перейде на «Редагувати» збереженого чи сусіднього рядка
  function handleSaved(saved) {
    toast.success(`Категорію «${saved.name}» ${form.category ? 'збережено' : 'додано'}`);
    setForm(null);
    focusAfterReload(saved.id, 'edit');
    reload();
    onChange();
  }

  function handleDeleted() {
    toast.success(`Категорію «${deleting.name}» видалено`);
    setDeleting(null);
    focusAfterReload(deleting.id, 'delete');
    reload();
    onChange();
  }

  function renderActions(category) {
    return (
      <>
        <IconAction
          action="edit"
          icon="pencil"
          label={`Редагувати «${category.name}»`}
          onClick={() => setForm({ category })}
        />
        <IconAction
          action="delete"
          icon="trash"
          tone="danger"
          label={`Видалити «${category.name}»`}
          onClick={() => setDeleting(category)}
        />
      </>
    );
  }

  const newButton = (
    <Button variant="success" icon="plus" onClick={() => setForm({ category: null })}>
      Нова категорія
    </Button>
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
            Категорії
          </h2>
          <p className="mt-1.5 -rotate-1 font-hand text-[1.4rem] leading-none font-bold">
            у стовпці «Рецептів» — лише опубліковані рецепти
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {data && (
            <p className="font-display text-[1.02rem] font-extrabold">
              {formatNumber(data.length, 0)} {pluralize(data.length, CATEGORY_WORDS)}
            </p>
          )}
          {newButton}
        </div>
      </div>

      {error ? (
        <ErrorState
          headingLevel={3}
          title="Не вдалося завантажити категорії"
          message="Перевірте з’єднання та спробуйте ще раз."
          onRetry={retry}
        />
      ) : (
        <AdminTable
          ref={tableRef}
          caption="Категорії. «Рецептів» — кількість опублікованих рецептів у категорії"
          columns={COLUMNS}
          rows={rows}
          loading={loading}
          skeletonRows={4}
          actions={renderActions}
          empty={
            <EmptyState
              tone="lilac"
              headingLevel={3}
              title="Категорій ще немає"
              text="Створіть першу, щоб автори могли розкласти рецепти по полицях каталогу."
              action={newButton}
            />
          }
        />
      )}

      {form && (
        <CategoryFormModal
          category={form.category}
          categories={data ?? []}
          onClose={() => setForm(null)}
          onSaved={handleSaved}
        />
      )}

      {deleting && (
        <DeleteConfirmModal
          name={deleting.name}
          remove={() => deleteCategory(deleting.id)}
          inUse={IN_USE}
          onClose={() => setDeleting(null)}
          onDeleted={handleDeleted}
        >
          Категорія зникне з каталогу й з головної сторінки. Видалити можна лише категорію, у якій
          немає жодного рецепта.
        </DeleteConfirmModal>
      )}
    </>
  );
}
