import { useEffect, useRef, useState } from 'react';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import Chip from '../ui/Chip.jsx';
import CoverageBar from '../ui/CoverageBar.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Modal from '../ui/Modal.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { deleteShoppingList, shoppingListPdfUrl } from '../../services/shoppingLists.js';
import { formatDate } from '../../utils/format.js';
import ShoppingGroups from './ShoppingGroups.jsx';
import { useShoppingList } from './useShoppingList.js';

// Аркуш-«блокнот»: біла картка з товстим контуром і великою тінню. На папері лишається
// лише вміст — без рамки й відступів (тіні, фон і скотч прибирає print.css)
const SHEET =
  'relative rounded-card border-3 border-ink bg-white px-[clamp(20px,3.6vw,48px)] pt-[clamp(36px,4vw,52px)] pb-[clamp(24px,3.6vw,48px)] shadow-lg print:rounded-none print:border-0 print:p-0';
// Шапка аркуша: назва й дата, поруч дії, під ними — скільки вже куплено
const HEADER =
  'grid gap-x-8 gap-y-5 border-b-3 border-dashed border-ink pb-7 lg:grid-cols-[minmax(0,1fr)_auto]';

function SheetTapes() {
  return (
    <>
      <Tape tone="sky" className="-top-4 left-[10%] -rotate-4" />
      <Tape tone="pink" className="-top-4 right-[12%] rotate-5" />
    </>
  );
}

// Списку з таким id немає, він чужий або вже видалений
export function ListNotFound() {
  return (
    <ErrorState
      title="Список не знайдено"
      message="Можливо, його вже видалили або посилання застаріло."
      action={
        <Button to="/shopping-list" variant="primary" iconAfter="arrow">
          До всіх списків
        </Button>
      }
    />
  );
}

// Заглушка того самого розміру, що й аркуш: поки список вантажиться, сторінка не стрибає
export function ShoppingListSheetSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Відкриваємо список…
      </p>
      <div aria-hidden="true" className={SHEET}>
        <SheetTapes />
        <div className={HEADER}>
          <div>
            <Skeleton className="h-10 w-44 rounded-full border-3 border-ink" />
            <Skeleton className="mt-4 h-12 w-3/4 rounded-full" />
          </div>
          <div className="flex flex-wrap gap-3 self-start">
            <Skeleton className="h-[50px] w-28 rounded-full border-3 border-ink" />
            <Skeleton className="h-[50px] w-28 rounded-full border-3 border-ink" />
            <Skeleton className="h-[50px] w-32 rounded-full border-3 border-ink" />
          </div>
          <Skeleton className="h-[22px] rounded-full border-3 border-ink lg:col-span-2" />
        </div>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Skeleton className="h-11 w-48 rounded-full border-[2.5px] border-ink" />
          <Skeleton className="h-11 w-40 rounded-full border-[2.5px] border-ink" />
        </div>
        <div className="mt-9 gap-x-14 lg:columns-2">
          {[0, 1].map((group) => (
            <div key={group} className="mb-9 break-inside-avoid">
              <Skeleton className="mb-3 h-10 w-44 rounded-tag border-3 border-ink" />
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="my-2.5 h-7 w-full rounded-full" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Відкритий список покупок. listId не змінюється: інший список — інший екземпляр (key у сторінки).
// initialList — щойно створений список, onDeleted — список видалено, треба повернутися до всіх
export default function ShoppingListSheet({ listId, initialList, onDeleted }) {
  const { list, items, error, retry, toggleItem } = useShoppingList(listId, initialList);
  const headingRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const ready = list !== null;

  // Список відкрили з картки чи з чернетки: елемент, на якому стояв фокус, зник зі сторінки.
  // Переводимо фокус на назву списку, щоб клавіатура й програма зчитування почали з неї
  useEffect(() => {
    if (ready && document.activeElement === document.body) headingRef.current.focus();
  }, [ready]);

  if (error) {
    if (error.status === 404) return <ListNotFound />;
    return (
      <ErrorState title="Не вдалося відкрити список" message={error.message} onRetry={retry} />
    );
  }
  if (!ready) return <ShoppingListSheetSkeleton />;

  const checkedCount = items.filter((item) => item.checked).length;
  const percent = items.length > 0 ? (checkedCount / items.length) * 100 : 0;
  const allBought = items.length > 0 && checkedCount === items.length;

  function openConfirm() {
    setDeleteError(null);
    setConfirming(true);
  }

  // Після видалення сторінка повертається до всіх списків, і цей аркуш зникає разом із вікном
  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteShoppingList(list.id);
      onDeleted();
    } catch (failure) {
      setDeleteError(failure.message);
      setDeleting(false);
    }
  }

  return (
    <article aria-labelledby="list-title" className={SHEET}>
      <SheetTapes />

      <header className={`${HEADER} print:border-b-2 print:pb-4`}>
        <div className="min-w-0">
          <Sticker
            as="time"
            dateTime={list.createdAt}
            tone="lemon"
            rotate={-2}
            className="print:border-0 print:p-0 print:text-[0.95rem]"
          >
            {formatDate(list.createdAt)}
          </Sticker>
          <h2
            id="list-title"
            ref={headingRef}
            tabIndex={-1}
            className="mt-4 font-display text-[clamp(1.7rem,3.4vw,2.8rem)] leading-[1.06] font-black tracking-[-0.035em] [overflow-wrap:anywhere] focus:outline-none print:mt-2 print:text-[1.7rem]"
          >
            {list.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start print:hidden">
          <Button href={shoppingListPdfUrl(list.id)} icon="download">
            PDF
          </Button>
          <Button onClick={() => window.print()}>Друк</Button>
          <Button variant="danger" onClick={openConfirm}>
            Видалити
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:col-span-2 print:hidden">
          <CoverageBar value={percent} label="Куплено" className="min-w-[min(100%,16rem)] flex-1" />
          <p className="font-display text-[0.98rem] leading-tight font-extrabold">
            {checkedCount} з {items.length} куплено
          </p>
          {allBought && (
            // Наліпка лише святкує: те саме вже сказано текстом поруч
            <Sticker aria-hidden="true" tone="lime" rotate={2} className="animate-stamp">
              <Icon name="check" className="size-[1.1em]" />
              Усе куплено!
            </Sticker>
          )}
        </div>
      </header>

      {list.recipes.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2.5 print:mt-3 print:gap-x-4 print:gap-y-1">
          <span className="mr-1 font-hand text-[1.5rem] leading-none font-bold print:font-sans print:text-[0.95rem]">
            Для рецептів:
          </span>
          {list.recipes.map((recipe) => (
            <Chip
              key={recipe.recipeId}
              to={`/recipes/${recipe.slug}`}
              size="sm"
              className="max-w-full print:min-h-0 print:border-0 print:px-0"
            >
              <span className="min-w-0 truncate">{recipe.title}</span>
              <span className="shrink-0 text-ink-soft">· {recipe.servings} порц.</span>
            </Chip>
          ))}
        </div>
      )}

      <div className="mt-9 print:mt-6">
        <ShoppingGroups items={items} onToggle={toggleItem} />
      </div>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Видалити список?"
        error={deleteError}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Скасувати
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Видалити
            </Button>
          </>
        }
      >
        <p className="text-[1.05rem]">Список «{list.title}» зникне назавжди.</p>
      </Modal>
    </article>
  );
}
