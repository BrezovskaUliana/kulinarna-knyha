import { useId } from 'react';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import { useDialog } from './useDialog.js';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

// Модальне вікно на нативному <dialog>: паперова картка з товстим контуром, жорсткою тінню
// і двома смужками скотчу зверху; падає згори з «пружиною». Кнопка закриття стоїть останньою
// в розмітці, тож при відкритті фокус отримує перше поле форми або перша кнопка дії.
// `error` — повідомлення про невдалу дію у вікні: тост під відкритим вікном не видно
export default function Modal({ open, onClose, title, children, footer, error, size = 'md' }) {
  const dialogProps = useDialog(open, onClose);
  const titleId = useId();

  return (
    <dialog
      {...dialogProps}
      aria-modal="true"
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2rem)] ${SIZES[size]} overflow-visible rounded-card border-3 border-ink bg-paper p-0 text-ink shadow-lg backdrop:bg-ink/60 open:animate-drop`}
    >
      {open && (
        <div className="relative flex max-h-[min(88dvh,48rem)] flex-col">
          <Tape tone="sky" className="-top-[17px] left-[9%] -rotate-5" />
          <Tape tone="pink" className="-top-[15px] right-[22%] rotate-6" />
          <h2
            id={titleId}
            className="rounded-t-[23px] border-b-3 border-ink bg-lemon py-5 pr-20 pl-6 text-[1.5rem] max-sm:pl-5 max-sm:text-[1.25rem]"
          >
            {title}
          </h2>
          <div className="overflow-y-auto px-6 py-5 max-sm:px-5">{children}</div>
          {/* Область існує, поки вікно відкрите, — тоді нове повідомлення в ній надійно оголошується */}
          <div role="alert">
            {error && (
              <p className="mx-6 mb-5 flex items-start gap-3 rounded-tile border-3 border-ink bg-coral/25 px-4 py-3 text-sm font-semibold max-sm:mx-5">
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-coral font-display text-xs font-black"
                >
                  !
                </span>
                {error}
              </p>
            )}
          </div>
          {footer && (
            <div className="flex flex-wrap justify-end gap-3 border-t-3 border-dashed border-ink px-6 py-4 max-sm:px-5">
              {footer}
            </div>
          )}
          {/* Кружечок 44 px лежить у прозорій кнопці 48 px: ціль натискання лишається більшою
              за 44 px і тоді, коли вікно ще з’являється зменшеним (scale 0.96) */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити вікно"
            className="group/close absolute top-2 right-2.5 grid size-12 place-items-center rounded-full focus-visible:outline-offset-1"
          >
            <span className="grid size-11 place-items-center rounded-full border-3 border-ink bg-white shadow-xs transition-[translate,box-shadow,background-color] duration-150 ease-spring group-hover/close:translate-0.5 group-hover/close:bg-pink group-hover/close:shadow-none">
              <Icon name="close" className="size-5" />
            </span>
          </button>
        </div>
      )}
    </dialog>
  );
}
