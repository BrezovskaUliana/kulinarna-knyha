import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChevronDown, LogOut, Plus, ShieldCheck, UserRound } from 'lucide-react';
import Badge from '../ui/Badge.jsx';

const ITEM =
  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-soft transition-colors hover:bg-paper hover:text-ink';

// Меню користувача в шапці: кнопка розкриває список дій.
// Закривається клавішею Esc (фокус повертається на кнопку), кліком поза меню або коли фокус іде далі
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
        aria-label={`Меню користувача: ${user.name}`}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-full py-1 pr-2.5 pl-1 text-sm font-semibold text-ink transition-colors hover:bg-paper-deep aria-expanded:bg-paper-deep"
      >
        <span className="grid size-8 place-items-center rounded-full bg-primary-soft font-display text-base text-primary-strong">
          {initial}
        </span>
        <span className="hidden max-w-28 truncate lg:block xl:max-w-40">{user.name}</span>
        <ChevronDown
          className={`size-4 text-ink-soft transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl bg-surface p-2 shadow-pop ring-1 ring-line motion-safe:animate-pop-in"
      >
        <div className="border-b border-line px-3 pt-2 pb-3">
          <p className="truncate font-semibold text-ink">{user.name}</p>
          <p className="truncate text-[0.8125rem] text-muted">{user.email}</p>
          {user.role === 'ADMIN' && (
            <Badge tone="primary" className="mt-2">
              Адміністратор
            </Badge>
          )}
        </div>
        <ul className="pt-2">
          <li>
            <Link to="/recipes/new" onClick={close} className={ITEM}>
              <Plus className="size-4" />
              Додати рецепт
            </Link>
          </li>
          <li>
            <Link to="/profile" onClick={close} className={ITEM}>
              <UserRound className="size-4" />
              Профіль
            </Link>
          </li>
          {user.role === 'ADMIN' && (
            <li>
              <Link to="/admin" onClick={close} className={ITEM}>
                <ShieldCheck className="size-4" />
                Адмін-панель
              </Link>
            </li>
          )}
          <li className="mt-1 border-t border-line pt-1">
            <button
              type="button"
              onClick={() => {
                close();
                onLogout();
              }}
              className={ITEM}
            >
              <LogOut className="size-4" />
              Вийти
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
