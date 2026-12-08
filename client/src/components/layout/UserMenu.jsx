import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import Icon from '../icons/Icon.jsx';
import { RoleBadge } from '../ui/Badge.jsx';

// Рядок списку: щонайменше 44px заввишки, під курсором заливається лимонним
const ITEM =
  'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-input px-3 text-left text-[0.95rem] font-semibold text-ink transition-colors hover:bg-lemon';
const ITEM_ICON = 'size-5 shrink-0';

// Меню користувача в шапці: кнопка (аватар з першою літерою імені, ім’я, стрілка) розкриває
// картку-наліпку з діями. Закривається клавішею Esc (фокус повертається на кнопку),
// кліком поза меню або коли фокус іде далі. Назва кнопки починається з імені, яке на ній видно
// (WCAG 2.5.3): літеру в аватарі програми зчитування пропускають, а «меню користувача» чують
// після імені
export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();
  const initial = user.name.trim().charAt(0).toUpperCase() || '?';

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!rootRef.current.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleBlur(event) {
    // Фокус перейшов на елемент поза меню (клавіша Tab) — ховаємо список
    if (event.relatedTarget && !rootRef.current.contains(event.relatedTarget)) setOpen(false);
  }

  function close() {
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative" onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border-[2.5px] border-transparent py-0.5 pr-3 pl-0.5 text-ink [transition:background-color_.2s,border-color_.2s,translate_.2s_var(--ease-spring),box-shadow_.2s] hover:translate-[-2px] hover:border-ink hover:bg-lemon hover:shadow-[3px_3px_0_var(--color-ink)] aria-expanded:border-ink aria-expanded:bg-lemon"
      >
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full border-3 border-ink bg-lemon font-display text-[1.05rem] leading-none font-black"
        >
          {initial}
        </span>
        <span className="max-w-40 truncate font-semibold">{user.name}</span>
        <span className="sr-only">, меню користувача</span>
        {/* Стрілка «вниз», намальована тим самим пером, що й іконки; у відкритому меню дивиться вгору */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-4 shrink-0 transition-transform duration-300 ease-spring ${open ? 'rotate-180' : ''}`}
        >
          <path d="M5.6 9.2l6.4 6.2 6.4-6.4" />
        </svg>
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-50 mt-3 w-72 origin-top-right rotate-1 animate-drop rounded-tile border-3 border-ink bg-white p-2 shadow-md"
      >
        <div className="px-3 pt-2 pb-3">
          <p className="truncate font-display leading-tight font-extrabold">{user.name}</p>
          <p className="truncate text-[0.85rem] text-ink-soft">{user.email}</p>
          <RoleBadge role={user.role} className="mt-2" />
        </div>
        <ul className="border-t-[2.5px] border-dashed border-ink pt-2">
          <li>
            <Link to="/recipes/new" onClick={close} className={ITEM}>
              <Icon name="plus" className={ITEM_ICON} />
              Додати рецепт
            </Link>
          </li>
          <li>
            <Link to="/profile" onClick={close} className={ITEM}>
              <Icon name="user" className={ITEM_ICON} />
              Мій профіль
            </Link>
          </li>
          {user.role === 'ADMIN' && (
            <li>
              <Link to="/admin" onClick={close} className={ITEM}>
                <Icon name="check" className={ITEM_ICON} />
                Адміністрування
              </Link>
            </li>
          )}
          <li className="mt-1 border-t-[2.5px] border-dashed border-ink pt-1">
            <button
              type="button"
              onClick={() => {
                close();
                onLogout();
              }}
              className={ITEM}
            >
              <Icon name="arrow" className={ITEM_ICON} />
              Вийти
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
