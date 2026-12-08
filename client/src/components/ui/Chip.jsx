import { Link } from 'react-router';
import Icon from '../icons/Icon.jsx';

// Спільне для всіх «пігулок»: висота щонайменше 44px, чорний контур
const BASE =
  'inline-flex min-h-11 items-center rounded-full border-ink font-sans whitespace-nowrap [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s,color_.2s]';

// Наліпка (швидкий пошук, активний фільтр): біла, контур 2.5px, тінь 3px
const CHIP =
  'gap-[0.35em] border-[2.5px] bg-white leading-[1.2] font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)]';
// Під курсором наліпка рожевіє й «натискається»; на вузькому екрані відступи менші
const CHIP_PRESS =
  'cursor-pointer px-[0.9em] hover:translate-[2px] hover:bg-pink hover:shadow-[1px_1px_0_var(--color-ink)] active:translate-[3px] active:shadow-none max-sm:px-[0.72em]';

// Кнопка-фільтр: контур 3px, тінь 4px. Увімкнений фільтр стоїть «втиснутим» —
// чорний з лимонним текстом
const PILL = 'cursor-pointer gap-[0.45em] border-3 px-[1.15em] leading-none font-bold';
const PILL_OFF = 'bg-white text-ink shadow-sm hover:translate-[2px] hover:shadow-xs';
const PILL_ON = 'translate-[3px] bg-ink text-lemon shadow-[1px_1px_0_var(--color-ink)]';

// Розмір шрифту; відступи задані в em, тож зменшуються разом із ним
const TEXT = {
  chip: { sm: 'text-[0.84rem]', md: 'text-[0.94rem] max-sm:text-[0.84rem]' },
  pill: { sm: 'text-[0.88rem]', md: 'text-[0.95rem] max-sm:text-[0.88rem]' },
};

// «Пігулка» в чотирьох ролях:
// `to` — посилання (швидкий пошук на головній);
// `pressed` (true/false) — кнопка-фільтр з aria-pressed;
// `onRemove` — активний фільтр з кнопкою ×, що його прибирає;
// інакше — звичайна кнопка. `icon` — назва іконки перед підписом
export default function Chip({
  pressed,
  onRemove,
  removeLabel,
  to,
  icon,
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const sizeKey = size === 'sm' ? 'sm' : 'md';
  const iconNode = icon && <Icon name={icon} className="size-[1.2em] shrink-0" />;

  if (to) {
    return (
      <Link
        to={to}
        className={`${BASE} ${CHIP} ${CHIP_PRESS} ${TEXT.chip[sizeKey]} ${className}`}
        {...rest}
      >
        {iconNode}
        {children}
      </Link>
    );
  }

  if (typeof pressed === 'boolean') {
    return (
      <button
        type="button"
        aria-pressed={pressed}
        className={`${BASE} ${PILL} ${pressed ? PILL_ON : PILL_OFF} ${TEXT.pill[sizeKey]} ${className}`}
        {...rest}
      >
        {iconNode}
        {children}
      </button>
    );
  }

  if (onRemove) {
    const label =
      typeof children === 'string' ? `Прибрати фільтр «${children}»` : 'Прибрати фільтр';
    return (
      <span
        className={`${BASE} ${CHIP} gap-[0.5em] pr-[0.3em] pl-[0.9em] max-sm:pl-[0.72em] ${TEXT.chip[sizeKey]} ${className}`}
        {...rest}
      >
        {iconNode}
        {children}
        {/* Видимий кружечок 30px, а ::before розширює зону натискання до 44×44px */}
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? label}
          className="relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-lemon transition-[background-color,color,scale] duration-200 ease-spring before:absolute before:inset-[-7px] hover:bg-coral hover:text-ink active:scale-90"
        >
          <Icon name="close" className="size-4" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`${BASE} ${CHIP} ${CHIP_PRESS} ${TEXT.chip[sizeKey]} ${className}`}
      {...rest}
    >
      {iconNode}
      {children}
    </button>
  );
}
