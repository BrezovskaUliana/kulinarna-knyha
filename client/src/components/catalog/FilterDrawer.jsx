import { useEffect, useId, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import CountBadge from '../layout/CountBadge.jsx';
import Button from '../ui/Button.jsx';
import { useDialog } from '../ui/useDialog.js';
import { formatNumber, pluralize } from '../../utils/format.js';
import { ACTIVE_FORMS, RECIPE_FORMS } from './filters.js';
import { FiltersTitle } from './FilterPanel.jsx';

// Фільтри до 1000 px: лимонна кнопка відкриває шторку знизу на нативному <dialog>. total —
// скільки знайдено (undefined, поки шукаємо), failed — пошук не вдався. status дублюємо тут:
// поки шторка відкрита, оголошень з решти сторінки програма зчитування не прочитає
export default function FilterDrawer({
  count,
  canReset,
  onReset,
  total,
  failed,
  status,
  children,
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const dialogProps = useDialog(open, close);
  const dialogId = useId();
  const titleId = useId();
  const titleRef = useRef(null);

  // «Скинути» зникає разом із фільтрами, тож фокус лишаємо в шторці — на її заголовку
  function reset() {
    onReset();
    titleRef.current.focus();
  }

  // Екран став ширшим за 1000 px (повернули планшет) — кнопка ховається, а відкрита
  // шторка далі блокувала б сторінку з панеллю збоку. Тож закриваємо її
  useEffect(() => {
    if (!open) return undefined;
    const wideScreen = window.matchMedia('(min-width: 62.5rem)');
    const handleChange = (event) => {
      if (event.matches) setOpen(false);
    };
    wideScreen.addEventListener('change', handleChange);
    return () => wideScreen.removeEventListener('change', handleChange);
  }, [open]);

  // Головна кнопка — «Показати 11 рецептів». Коли поруч стоїть «Скинути», а рядок вужчий
  // за 400 px, видно лише «Показати 11»; без «Скинути» іменник ховається вже нижче 288 px.
  // Повне речення програма зчитування бере з aria-label. Якщо пошук не вдався — «Закрити»
  let showLabel = failed ? 'Закрити' : 'Шукаємо…';
  let showText = showLabel;
  if (total !== undefined) {
    const number = formatNumber(total, 0);
    const noun = pluralize(total, RECIPE_FORMS);
    const nounClass = canReset ? '@max-[25rem]:hidden' : '@max-[18rem]:hidden';
    showLabel = `Показати ${number} ${noun}`;
    showText = (
      <span>
        Показати {number}
        <span className={nounClass}> {noun}</span>
      </span>
    );
  }

  return (
    <>
      <Button
        variant="lemon"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        className="lg:hidden"
      >
        <SlidersHorizontal
          aria-hidden="true"
          strokeWidth={2.5}
          className="size-[1.25em] shrink-0"
        />
        Фільтри
        <CountBadge count={count} srText={`, ${count} ${pluralize(count, ACTIVE_FORMS)}`} />
      </Button>

      <dialog
        id={dialogId}
        {...dialogProps}
        aria-labelledby={titleId}
        className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto h-auto max-h-none w-full max-w-[680px] overflow-visible rounded-t-[30px] border-3 border-b-0 border-ink bg-paper p-0 text-ink transition-[translate] duration-500 ease-spring backdrop:bg-ink/60 after:absolute after:-inset-x-[3px] after:top-full after:h-24 after:border-x-3 after:border-ink after:bg-white starting:open:translate-y-full"
      >
        {open && (
          <div className="relative flex max-h-[min(88dvh,860px)] flex-col">
            <Tape tone="lemon" className="-top-[17px] left-[12%] -rotate-4" />
            <Tape tone="pink" className="-top-[15px] right-[16%] rotate-5" />

            {/* Кнопка закриття перша в розмітці — вона отримує фокус при відкритті;
                flex-row-reverse ставить її праворуч від заголовка */}
            <div className="flex shrink-0 flex-row-reverse items-center gap-3 border-b-3 border-dashed border-ink px-5 pt-6 pb-4">
              <button
                type="button"
                onClick={close}
                aria-label="Закрити фільтри"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-3 border-ink bg-white shadow-xs transition-[translate,box-shadow,background-color] duration-150 ease-spring hover:translate-0.5 hover:bg-pink hover:shadow-none"
              >
                <Icon name="close" className="size-5" />
              </button>
              <div className="min-w-0 flex-1">
                <FiltersTitle id={titleId} count={count} ref={titleRef} tabIndex={-1} />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              {children}
            </div>

            {/* Кнопки стоять у рядок, а якщо разом не вміщаються (екран 320 px) — одна під
                одною, кожна на всю ширину. «Скинути» менша й прозора, головна забирає решту */}
            <div className="@container shrink-0 border-t-3 border-ink bg-white px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
              <div className="flex flex-wrap gap-2.5">
                {canReset && (
                  <Button variant="ghost" size="sm" onClick={reset} className="grow">
                    Скинути
                  </Button>
                )}
                <Button variant="primary" onClick={close} aria-label={showLabel} className="grow-3">
                  {showText}
                </Button>
              </div>
            </div>
            <p role="status" className="sr-only">
              {failed ? 'Не вдалося завантажити рецепти' : status}
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
