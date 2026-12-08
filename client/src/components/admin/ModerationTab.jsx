import { useCallback, useState } from 'react';
import { RECIPE_STATUS } from '@cookbook/shared';
import Icon from '../icons/Icon.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import Chip from '../ui/Chip.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Pagination from '../ui/Pagination.jsx';
import { useToast } from '../ui/Toast.jsx';
import { getAdminRecipes, setRecipeStatus } from '../../services/admin.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import AdminTable from './AdminTable.jsx';
import IconAction from './IconAction.jsx';
import RejectRecipeModal from './RejectRecipeModal.jsx';
import { useRowFocus } from './useRowFocus.js';
import { useTableData } from './useTableData.js';

// Фільтр за статусом: підпис пігулки, назва таблиці й порожній стан для кожного статусу
const FILTERS = [
  {
    status: RECIPE_STATUS.PENDING,
    label: 'На модерації',
    caption: 'Рецепти на модерації',
    empty: {
      title: 'Черга порожня',
      text: 'Нові рецепти від користувачів з’являться тут, щойно їх надішлють.',
      note: 'усі рецепти перевірено',
      icon: 'check',
      tone: 'lime',
    },
  },
  {
    status: RECIPE_STATUS.REJECTED,
    label: 'Відхилені',
    caption: 'Відхилені рецепти',
    empty: {
      title: 'Відхилених немає',
      text: 'Тут будуть рецепти, які повернули авторам, разом із причиною.',
      note: 'жодного рецепта не повернуто',
      icon: 'close',
      tone: 'pink',
    },
  },
  {
    status: RECIPE_STATUS.PUBLISHED,
    label: 'Опубліковані',
    caption: 'Опубліковані рецепти',
    empty: {
      title: 'Ще нічого не опубліковано',
      text: 'Схвалені рецепти потрапляють у каталог і з’являються в цьому списку.',
      note: 'книга чекає на перші рецепти',
      icon: 'chef',
      tone: 'sky',
    },
  },
];

// Мініатюра 64×48 у рамці; без фото — кухарський ковпак на крапчастому тлі
function RecipeThumb({ imageUrl }) {
  return (
    <span className="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-tag border-[2.5px] border-ink bg-white bg-[radial-gradient(rgb(18_18_18/0.14)_1.5px,transparent_1.6px)] bg-size-[10px_10px]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <Icon name="chef" className="size-7" />
      )}
    </span>
  );
}

const COLUMNS = [
  {
    key: 'recipe',
    header: 'Рецепт',
    primary: true,
    cell: (recipe) => (
      <span className="flex items-center gap-3">
        <RecipeThumb imageUrl={recipe.thumbUrl ?? recipe.imageUrl} />
        <span className="min-w-0">
          <span className="block leading-tight">{recipe.title}</span>
          {recipe.category && (
            <span className="mt-1 block font-sans text-sm font-semibold text-ink-soft">
              {recipe.category.name}
            </span>
          )}
        </span>
      </span>
    ),
  },
  { key: 'author', header: 'Автор', cell: (recipe) => recipe.author?.name ?? '—' },
  {
    key: 'status',
    header: 'Статус',
    cell: (recipe) => (
      <>
        <StatusBadge status={recipe.status} />
        {recipe.status === RECIPE_STATUS.REJECTED && recipe.rejectReason && (
          <p className="mt-1.5 max-w-[32ch] text-sm leading-snug text-ink-soft">
            <span className="sr-only">Причина: </span>
            {recipe.rejectReason}
          </p>
        )}
      </>
    ),
  },
  {
    key: 'updated',
    header: 'Оновлено',
    className: 'whitespace-nowrap',
    cell: (recipe) => formatDate(recipe.updatedAt),
  },
];

// Вкладка «Модерація»: рецепти за статусом (спершу ті, що чекають), публікація одним кліком
// і відхилення з причиною у вікні. stats — лічильники для пігулок; onChange — після кожного
// рішення, щоб сторінка оновила статистику
export default function ModerationTab({ stats, onChange }) {
  const toast = useToast();
  const [status, setStatus] = useState(RECIPE_STATUS.PENDING);
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState(null);
  // Поки йде публікація, кнопки рядків не спрацьовують, а потім таблиця перечитується
  // (теж без них): рецепт не опублікують двічі й не відкриють за застарілими даними
  const [publishing, setPublishing] = useState(false);

  const loadRecipes = useCallback(
    (signal) => getAdminRecipes({ status, page }, { signal }),
    [status, page],
  );
  const { data, current, loading, error, reload } = useTableData(loadRecipes);
  const { tableRef, headingRef, focusAfterReload, focusHeadingAfterReload } = useRowFocus(loading);
  const filter = FILTERS.find((item) => item.status === status);

  function retry() {
    focusHeadingAfterReload();
    reload();
  }

  function selectStatus(next) {
    setStatus(next);
    setPage(1);
  }

  // Після рішення рецепт зникає з поточного списку. Якщо він був останнім на сторінці,
  // переходимо на попередню (фокус — на її останній рядок), інакше перечитуємо ту саму.
  // action — кнопка рішення з вікном (відхилення): фокус перейде на таку саму кнопку рядка,
  // що став на це місце. Публікація йде без підтвердження, тому фокус стає на сам рядок:
  // повторне Enter не опублікує наступний рецепт, якого адміністратор ще не бачив
  function afterDecision(recipe, action) {
    const stepBack = data.items.length === 1 && page > 1;
    focusAfterReload(recipe.id, action, { last: stepBack });
    if (stepBack) setPage(page - 1);
    else reload();
    onChange();
  }

  async function publish(recipe) {
    setPublishing(true);
    try {
      await setRecipeStatus(recipe.id, { status: RECIPE_STATUS.PUBLISHED });
      toast.success(`Рецепт «${recipe.title}» опубліковано`);
      afterDecision(recipe);
    } catch (publishError) {
      toast.error(publishError.message);
    } finally {
      setPublishing(false);
    }
  }

  function handleRejected(recipe) {
    setRejecting(null);
    toast.success(`Рецепт «${recipe.title}» відхилено`);
    afterDecision(recipe, 'reject');
  }

  // Відкрити можна будь-який рецепт; опублікувати — той, що ще не в каталозі;
  // відхилити — той, що ще не відхилений
  function renderActions(recipe) {
    return (
      <>
        <IconAction icon="eye" label="Відкрити рецепт" to={`/recipes/${recipe.slug}`} />
        {recipe.status !== RECIPE_STATUS.PUBLISHED && (
          <IconAction
            icon="check"
            tone="success"
            label="Опублікувати"
            onClick={() => publish(recipe)}
          />
        )}
        {recipe.status !== RECIPE_STATUS.REJECTED && (
          <IconAction
            action="reject"
            icon="close"
            tone="danger"
            label="Відхилити"
            onClick={() => setRejecting(recipe)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="mb-6">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-[clamp(1.45rem,2.4vw,1.9rem)] focus:outline-none"
        >
          Черга модерації
        </h2>
        <p className="mt-1.5 -rotate-1 font-hand text-[1.4rem] leading-none font-bold">
          спершу найсвіжіші зміни
        </p>
      </div>

      <div role="group" aria-label="Статус рецептів" className="mb-6 flex flex-wrap gap-2.5">
        {FILTERS.map((item) => {
          const count = stats?.recipes[item.status];
          return (
            <Chip
              key={item.status}
              pressed={item.status === status}
              onClick={() => selectStatus(item.status)}
            >
              {item.label}{' '}
              {count !== undefined && (
                <span className="rounded-full border-2 border-current px-1.5 py-0.5 text-[0.76rem] leading-none tabular-nums">
                  {formatNumber(count, 0)}
                </span>
              )}
            </Chip>
          );
        })}
      </div>

      {error ? (
        <ErrorState
          headingLevel={3}
          title="Не вдалося завантажити рецепти"
          message="Перевірте з’єднання та спробуйте ще раз."
          onRetry={retry}
        />
      ) : (
        <AdminTable
          ref={tableRef}
          caption={filter.caption}
          columns={COLUMNS}
          rows={current ? data.items : []}
          loading={loading}
          busy={loading || publishing}
          actions={renderActions}
          empty={<EmptyState {...filter.empty} headingLevel={3} />}
        />
      )}

      {/* Поки вантажиться наступна сторінка, перемикач лишається на місці разом із фокусом */}
      {!error && data?.pages > 1 && (
        <div className="mt-8">
          <Pagination page={page} pages={data.pages} onPageChange={setPage} />
        </div>
      )}

      {rejecting && (
        <RejectRecipeModal
          recipe={rejecting}
          onClose={() => setRejecting(null)}
          onRejected={handleRejected}
        />
      )}
    </>
  );
}
