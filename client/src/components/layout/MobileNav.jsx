import { useEffect, useId, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { LogOut, Menu, Plus, ShieldCheck, UserRound, X } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { useDialog } from '../ui/useDialog.js';
import DraftBadge from './DraftBadge.jsx';
import Wordmark from './Wordmark.jsx';
import { MAIN_NAV } from './navItems.js';

const ACCOUNT_LINK =
  'flex items-center gap-3 rounded-xl px-3 py-3 text-[0.9375rem] font-medium text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink';

// Мобільне меню (до 768 px): висувна панель на нативному <dialog>.
// Фокус переходить у панель і не виходить з неї, Esc закриває, фокус повертається на кнопку меню.
// Шапка створює компонент заново при зміні адреси, тож після переходу меню закрите
export default function MobileNav({ user, loading, draftCount, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const dialogProps = useDialog(open, close);
  const dialogId = useId();

  // Якщо екран став ширшим за 768 px (телефон повернули горизонтально), обгортка меню ховається,
  // а відкрите модальне вікно далі блокувало б сторінку. Тож закриваємо його
  useEffect(() => {
    if (!open) return undefined;
    const wideScreen = window.matchMedia('(min-width: 48rem)');
    const handleChange = (event) => {
      if (event.matches) setOpen(false);
    };
    wideScreen.addEventListener('change', handleChange);
    return () => wideScreen.removeEventListener('change', handleChange);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Відкрити меню"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep"
      >
        <Menu className="size-6" />
      </button>

      <dialog
        id={dialogId}
        {...dialogProps}
        aria-label="Меню"
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(22rem,calc(100vw-2.5rem))] max-w-none border-0 bg-paper p-0 text-ink shadow-pop backdrop:bg-ink/50 backdrop:backdrop-blur-[2px] starting:translate-x-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
      >
        {open && (
          <div className="flex h-full flex-col overflow-y-auto px-5 pt-4 pb-6">
            {/* Кнопка закриття перша в розмітці — саме вона отримує фокус при відкритті */}
            <div className="flex flex-row-reverse items-center justify-between gap-3">
              <button
                type="button"
                onClick={close}
                aria-label="Закрити меню"
                className="-mr-1.5 grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep"
              >
                <X className="size-6" />
              </button>
              <Wordmark onClick={close} />
            </div>

            <nav aria-label="Основна навігація" className="mt-8">
              <ul className="border-t border-line">
                {MAIN_NAV.map(({ to, label, icon: Icon, showDraftCount }) => (
                  <li key={to} className="border-b border-line">
                    <NavLink
                      to={to}
                      onClick={close}
                      className="group flex items-center gap-4 py-4 font-display text-2xl text-ink transition-colors hover:text-primary-strong aria-[current=page]:text-primary-strong"
                    >
                      <Icon
                        className="size-5 text-muted group-aria-[current=page]:text-primary-strong"
                        strokeWidth={1.75}
                      />
                      <span className="flex-1">{label}</span>
                      {showDraftCount && <DraftBadge count={draftCount} />}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-auto pt-10">
              {loading && <div aria-hidden="true" className="h-24 rounded-2xl bg-paper-deep" />}

              {!loading && !user && (
                <div className="grid gap-3">
                  <Button to="/register" onClick={close} size="lg">
                    Реєстрація
                  </Button>
                  <Button to="/login" onClick={close} variant="secondary" size="lg">
                    Увійти
                  </Button>
                </div>
              )}

              {!loading && user && (
                <div className="rounded-2xl bg-surface p-2 ring-1 ring-line">
                  <div className="flex items-center gap-3 px-3 pt-2 pb-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft font-display text-lg text-primary-strong">
                      {user.name.trim().charAt(0).toUpperCase() || '?'}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{user.name}</p>
                      <p className="truncate text-[0.8125rem] text-muted">{user.email}</p>
                    </div>
                  </div>
                  <ul className="border-t border-line pt-1">
                    <li>
                      <Link to="/recipes/new" onClick={close} className={ACCOUNT_LINK}>
                        <Plus className="size-5" />
                        Додати рецепт
                      </Link>
                    </li>
                    <li>
                      <Link to="/profile" onClick={close} className={ACCOUNT_LINK}>
                        <UserRound className="size-5" />
                        Профіль
                      </Link>
                    </li>
                    {user.role === 'ADMIN' && (
                      <li>
                        <Link to="/admin" onClick={close} className={ACCOUNT_LINK}>
                          <ShieldCheck className="size-5" />
                          Адмін-панель
                        </Link>
                      </li>
                    )}
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          onLogout();
                        }}
                        className={`${ACCOUNT_LINK} w-full text-left`}
                      >
                        <LogOut className="size-5" />
                        Вийти
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
