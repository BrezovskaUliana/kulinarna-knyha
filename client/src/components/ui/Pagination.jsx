import Icon from '../icons/Icon.jsx';

// Номери сторінок: перша, остання і сусіди поточної; решта згортається в «…».
// Якщо пропущена лише одна сторінка, показуємо її номер замість трьох крапок
function getPageItems(page, pages) {
  const shown = [];
  for (let p = 1; p <= pages; p += 1) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) shown.push(p);
  }
  const items = [];
  shown.forEach((p, index) => {
    const previous = shown[index - 1];
    if (previous && p - previous === 2) items.push(previous + 1);
    if (previous && p - previous > 2) items.push(`gap-${p}`);
    items.push(p);
  });
  return items;
}

// Кругла «пігулка» з контуром і тінню, щонайменше 44×44px
const ITEM =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border-3 border-ink px-3 font-display text-sm leading-none font-bold [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s]';
// Звичайна кнопка: біла, під курсором і під час кліку «натискається»
const IDLE =
  'cursor-pointer bg-white text-ink shadow-sm hover:translate-[2px] hover:shadow-xs active:translate-[4px] active:shadow-none active:duration-50';
// Поточна сторінка стоїть «втиснутою»: чорна з лимонним номером
const CURRENT = 'translate-[3px] bg-ink text-lemon shadow-[1px_1px_0_var(--color-ink)]';
// Стрілка на першій чи останній сторінці: напівпрозора й нерухома
const DISABLED = 'cursor-not-allowed bg-white text-ink opacity-50 shadow-sm';

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const isFirst = page <= 1;
  const isLast = page >= pages;

  return (
    <nav aria-label="Сторінки результатів" className="flex justify-center">
      <ul className="flex items-center gap-2">
        <li>
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={isFirst}
            className={`${ITEM} ${isFirst ? DISABLED : IDLE} sm:pr-4 sm:pl-3`}
          >
            <Icon name="arrow" className="size-5 shrink-0 -scale-x-100" />
            <span className="sr-only sm:not-sr-only">Попередня</span>
          </button>
        </li>

        {getPageItems(page, pages).map((item) =>
          typeof item === 'string' ? (
            <li
              key={item}
              aria-hidden="true"
              className="hidden w-6 text-center font-display font-bold text-ink-soft sm:block"
            >
              …
            </li>
          ) : (
            <li key={item} className="hidden sm:block">
              <button
                type="button"
                onClick={() => onPageChange(item)}
                aria-label={`Сторінка ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={`${ITEM} ${item === page ? CURRENT : IDLE}`}
              >
                {item}
              </button>
            </li>
          ),
        )}

        {/* На вузькому екрані замість номерів — «3 з 10» */}
        <li className="px-2 font-display text-sm font-bold whitespace-nowrap text-ink sm:hidden">
          {page} з {pages}
        </li>

        <li>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={isLast}
            className={`${ITEM} ${isLast ? DISABLED : IDLE} sm:pr-3 sm:pl-4`}
          >
            <span className="sr-only sm:not-sr-only">Наступна</span>
            <Icon name="arrow" className="size-5 shrink-0" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
