import { useId } from 'react';
import { CircleExclamationPoint, X } from 'lucide-react';
import { useDialog } from './useDialog.js';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

// Модальне вікно на нативному <dialog>. Кнопка закриття стоїть останньою в розмітці,
// тож при відкритті фокус отримує перше поле форми або перша кнопка дії.
// `error` — повідомлення про невдалу дію у вікні: тост під відкритим вікном не видно
export default function Modal({ open, onClose, title, children, footer, error, size = 'md' }) {
  const dialogProps = useDialog(open, onClose);
  const titleId = useId();

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2rem)] ${SIZES[size]} rounded-3xl border-0 bg-surface p-0 text-ink shadow-pop backdrop:bg-ink/55 backdrop:backdrop-blur-[2px] open:motion-safe:animate-pop-in`}
    >
      {open && (
        <div className="relative flex max-h-[min(90dvh,48rem)] flex-col">
          <h2 id={titleId} className="border-b border-line py-5 pr-16 pl-6 text-2xl">
            {title}
          </h2>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
          {/* Область існує, поки вікно відкрите, — тоді нове повідомлення в ній надійно оголошується */}
          <div role="alert">
            {error && (
              <p className="mx-6 mb-5 flex items-start gap-2.5 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger-strong">
                <CircleExclamationPoint className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}
          </div>
          {footer && (
            <div className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">
              {footer}
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити вікно"
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>
      )}
    </dialog>
  );
}
