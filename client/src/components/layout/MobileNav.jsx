import { useEffect, useId, useState } from 'react';
import { Link, NavLink } from 'react-router';
import Icon from '../icons/Icon.jsx';
import { RoleBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import { useDialog } from '../ui/useDialog.js';
import CountBadge from './CountBadge.jsx';
import Wordmark from './Wordmark.jsx';
import { HEADER_BAR, ICON_BUTTON, MAIN_NAV, useNavCounters } from './navItems.js';

// Великий пункт меню: Unbounded, товстий контур з’являється під курсором
const NAV_LINK =
  'group/item flex min-h-16 items-center gap-3 rounded-tile border-3 px-4 py-3 font-display text-[clamp(1.3rem,5.6vw,2.1rem)] leading-[1.05] font-extrabold tracking-[-0.03em] no-underline [transition:background-color_.2s,border-color_.2s,translate_.2s_var(--ease-spring),box-shadow_.2s]';
// Поточна сторінка — чорна «натиснута» плашка з лимонним текстом
const NAV_LINK_ACTIVE = 'border-ink bg-ink text-lemon shadow-sm';
const NAV_LINK_IDLE =
  'border-transparent text-ink hover:translate-[-2px] hover:border-ink hover:shadow-sm';
// Кожен пункт під курсором заливається своїм кольором, як у дизайні (лимонний на лимонному
// тлі не видно, тож перший пункт — білий)
const HOVER_FILLS = ['hover:bg-white', 'hover:bg-sky', 'hover:bg-pink', 'hover:bg-lime'];

const ACCOUNT_LINK =
  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-input px-3 text-left font-semibold text-ink transition-colors hover:bg-lemon';
const ACCOUNT_ICON = 'size-5 shrink-0';

// Мобільне меню (до 1240 px): лимонний екран на нативному <dialog>, що падає згори з пружиною.
// Фокус переходить у меню і не виходить з нього, Esc закриває, фокус повертається на кнопку меню.
// Шапка створює компонент заново при зміні адреси, тож після переходу меню закрите
export default function MobileNav({ user, loading, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const dialogProps = useDialog(open, close);
  const dialogId = useId();
  const counters = useNavCounters();

  // Якщо екран став ширшим за 1240 px (повернули планшет чи розширили вікно), кнопка меню
  // ховається, а відкрите модальне вікно далі блокувало б сторінку. Тож закриваємо його
  useEffect(() => {
    if (!open) return undefined;
    const wideScreen = window.matchMedia('(min-width: 77.5rem)');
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
        className={`${ICON_BUTTON} bg-lemon`}
      >
        <Icon name="menu" className="size-6 max-sm:size-[21px]" />
      </button>

      <dialog
        id={dialogId}
        {...dialogProps}
        aria-label="Меню"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 text-ink backdrop:bg-transparent"
      >
        {open && (
          // Обгортка займає все вікно, тож клік усередині ніколи не потрапляє на сам <dialog>
          // і не сприймається як клік по затемненню
          <div className="flex size-full animate-drop flex-col overflow-y-auto bg-grid-lemon px-(--pad) pt-3.5 pb-8 max-sm:pt-3">
            {/* Та сама біла «пігулка», що й у шапці, на тому самому місці: кнопка меню наче
                перетворюється на хрестик. Кнопка закриття перша в розмітці — саме вона
                отримує фокус при відкритті, а flex-row-reverse ставить її праворуч */}
            <div className={`${HEADER_BAR} shrink-0 flex-row-reverse justify-between`}>
              <button
                type="button"
                onClick={close}
                aria-label="Закрити меню"
                className={`${ICON_BUTTON} bg-lemon`}
              >
                <Icon name="close" className="size-6 max-sm:size-[21px]" />
              </button>
              <Wordmark onClick={close} />
            </div>

            <nav
              aria-label="Основна навігація"
              className="mx-auto mt-8 w-full max-w-xl max-sm:mt-6"
            >
              <ul className="grid gap-2">
                {MAIN_NAV.map(({ to, label, counter }, index) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={close}
                      className={({ isActive }) =>
                        `${NAV_LINK} ${isActive ? NAV_LINK_ACTIVE : `${NAV_LINK_IDLE} ${HOVER_FILLS[index]}`}`
                      }
                    >
                      <span className="min-w-0">{label}</span>
                      {counter && <CountBadge {...counters[counter]} />}
                      <Icon
                        name="arrow"
                        className="ml-auto size-7 shrink-0 group-hover/item:animate-nudge max-sm:size-6"
                      />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mx-auto mt-auto w-full max-w-xl pt-10">
              {loading && (
                <div
                  aria-hidden="true"
                  className="h-32 -rotate-1 rounded-card border-3 border-ink/30 bg-white/50"
                />
              )}

              {!loading && !user && (
                <div className="-rotate-1 rounded-card border-3 border-ink bg-white p-4 shadow-md">
                  <p className="px-1 font-hand text-[1.45rem] leading-tight font-bold">
                    Увійдіть, щоб зберігати обране й додавати свої рецепти
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Button variant="ghost" size="lg" icon="user" to="/login" onClick={close}>
                      Увійти
                    </Button>
                    <Button variant="accent" size="lg" to="/register" onClick={close}>
                      Реєстрація
                    </Button>
                  </div>
                </div>
              )}

              {!loading && user && (
                <div className="-rotate-1 rounded-card border-3 border-ink bg-white p-3 shadow-md">
                  <div className="flex items-center gap-3 px-2 pt-1 pb-3">
                    <span
                      aria-hidden="true"
                      className="grid size-14 shrink-0 place-items-center rounded-full border-3 border-ink bg-lemon font-display text-2xl leading-none font-black"
                    >
                      {user.name.trim().charAt(0).toUpperCase() || '?'}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display leading-tight font-extrabold">
                        {user.name}
                      </p>
                      <p className="truncate text-[0.85rem] text-ink-soft">{user.email}</p>
                      <RoleBadge role={user.role} className="mt-1.5" />
                    </div>
                  </div>
                  <ul className="border-t-[2.5px] border-dashed border-ink pt-2">
                    <li>
                      <Link to="/recipes/new" onClick={close} className={ACCOUNT_LINK}>
                        <Icon name="plus" className={ACCOUNT_ICON} />
                        Додати рецепт
                      </Link>
                    </li>
                    <li>
                      <Link to="/profile" onClick={close} className={ACCOUNT_LINK}>
                        <Icon name="user" className={ACCOUNT_ICON} />
                        Мій профіль
                      </Link>
                    </li>
                    {user.role === 'ADMIN' && (
                      <li>
                        <Link to="/admin" onClick={close} className={ACCOUNT_LINK}>
                          <Icon name="check" className={ACCOUNT_ICON} />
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
                        className={ACCOUNT_LINK}
                      >
                        <Icon name="arrow" className={ACCOUNT_ICON} />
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
