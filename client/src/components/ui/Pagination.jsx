import { ChevronLeft, ChevronRight } from 'lucide-react';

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

const ITEM =
  'inline-grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-semibold transition-colors';

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Сторінки результатів" className="flex justify-center">
      <ul className="flex items-center gap-1">
        <li>
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className={`${ITEM} gap-1.5 text-ink hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-40 sm:flex sm:pr-4 sm:pl-2.5`}
          >
            <ChevronLeft className="size-4" />
            <span className="sr-only sm:not-sr-only">Попередня</span>
          </button>
        </li>

        {getPageItems(page, pages).map((item) =>
          typeof item === 'string' ? (
            <li
              key={item}
              aria-hidden="true"
              className="hidden w-8 text-center text-muted sm:block"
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
                className={`${ITEM} ${item === page ? 'bg-primary text-white' : 'text-ink hover:bg-paper-deep'}`}
              >
                {item}
              </button>
            </li>
          ),
        )}

        {/* На вузькому екрані замість номерів — «3 з 10» */}
        <li className="px-3 text-sm font-semibold text-ink-soft sm:hidden">
          {page} з {pages}
        </li>

        <li>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pages}
            className={`${ITEM} gap-1.5 text-ink hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-40 sm:flex sm:pr-2.5 sm:pl-4`}
          >
            <span className="sr-only sm:not-sr-only">Наступна</span>
            <ChevronRight className="size-4" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
