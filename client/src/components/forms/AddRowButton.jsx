import { useId } from 'react';
import Icon from '../icons/Icon.jsx';

// Широка кнопка з пунктирним контуром під списком рядків, під курсором лимонна. Коли рядків
// уже найбільше можливе число, кнопка вимкнена, а під нею пояснення limitNote
export default function AddRowButton({ onClick, disabled, limitNote, children }) {
  const noteId = useId();

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-describedby={disabled ? noteId : undefined}
        className="flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-tile border-3 border-dashed border-ink bg-white px-4 py-2 font-display text-[0.98rem] leading-tight font-bold text-ink transition-colors enabled:hover:bg-lemon enabled:active:translate-[2px] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-lemon"
        >
          <Icon name="plus" className="size-4" />
        </span>
        {children}
      </button>
      {disabled && (
        <p id={noteId} className="mt-2 text-sm font-semibold text-ink-soft">
          {limitNote}
        </p>
      )}
    </div>
  );
}
