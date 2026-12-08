import { useContext } from 'react';
import { Link } from 'react-router';
import AdminIcon from './AdminIcon.jsx';
import { TableBusyContext } from './AdminTable.jsx';

// Заливка кружечка; іконка завжди чорна
const TONES = {
  default: 'bg-white',
  success: 'bg-lime',
  danger: 'bg-coral',
};

// Зона натискання 44×44px. Рамка фокусу повторює коло
const ROOT =
  'group/action relative inline-flex size-11 shrink-0 rounded-full text-ink disabled:cursor-not-allowed aria-disabled:cursor-not-allowed';

// Кружечок з контуром і тінню 2px. «Натискання», як у Button: під курсором зсув на 1px і менша
// тінь, під час кліку — зсув на 2px без тіні
const CIRCLE =
  'grid size-full place-items-center rounded-full border-3 border-ink shadow-xs [transition:translate_.14s_var(--ease-spring),box-shadow_.14s]';
const PRESS =
  'cursor-pointer group-hover/action:translate-[1px] group-hover/action:shadow-[1px_1px_0_var(--color-ink)] group-active/action:translate-[2px] group-active/action:shadow-none group-active/action:duration-50';

// Підказка: чорна «пігулка» з лимонним текстом над кнопкою, з’являється під курсором і при фокусі
// з клавіатури. Вона вирівняна по правому краю кнопки й тягнеться ліворуч: кнопки дій стоять
// праворуч, тож підказка не виходить за картку таблиці. Зубчик унизу вказує на центр кнопки
const TOOLTIP =
  'pointer-events-none invisible absolute right-0 bottom-[calc(100%+10px)] z-20 rounded-full bg-ink px-3 py-1.5 font-display text-[0.72rem] leading-none font-bold whitespace-nowrap text-lemon group-hover/action:visible group-focus-visible/action:visible after:absolute after:top-full after:right-[17px] after:border-[5px] after:border-transparent after:border-t-ink';

// Скасовує перехід за посиланням
const stay = (event) => event.preventDefault();

// Кругла кнопка дії в таблиці адмін-панелі: іконка, назва в aria-label і підказка з тією самою
// назвою (для програм зчитування підказка прихована, щоб назва не звучала двічі).
// `to` — посилання в застосунку, інакше кнопка з onClick. icon — назва з AdminIcon або Icon.
// action — назва дії (data-action): за нею useRowFocus знаходить ту саму кнопку в рядку після
// перечитування таблиці. Вимкнена кнопка напівпрозора й не «натискається», підказку під
// курсором показує. Поки таблиця зайнята (TableBusyContext), дія так само виглядає вимкненою,
// але лишається у фокусі (aria-disabled замість disabled): клік, Enter і пробіл нічого не
// роблять, посилання не відкривається
export default function IconAction({
  icon,
  label,
  action,
  tone = 'default',
  onClick,
  to,
  disabled = false,
}) {
  const busy = useContext(TableBusyContext);
  const content = (
    <>
      <span
        className={`${CIRCLE} ${TONES[tone] ?? TONES.default} ${disabled || busy ? 'opacity-50' : PRESS}`}
      >
        <AdminIcon name={icon} className="size-[22px]" />
      </span>
      <span aria-hidden="true" className={TOOLTIP}>
        {label}
      </span>
    </>
  );

  if (to && !disabled) {
    return (
      <Link
        to={to}
        onClick={busy ? stay : undefined}
        aria-label={label}
        aria-disabled={busy || undefined}
        data-action={action}
        className={ROOT}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={busy ? undefined : onClick}
      disabled={disabled}
      aria-disabled={busy || undefined}
      aria-label={label}
      data-action={action}
      className={ROOT}
    >
      {content}
    </button>
  );
}
