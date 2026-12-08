import { Link } from 'react-router';
import Icon from '../icons/Icon.jsx';

// Спільне для всіх кнопок: «пігулка» з товстим контуром, шрифт Unbounded, висота щонайменше 44px
const BASE =
  'group/button inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-[0.55em] rounded-full border-3 font-display leading-none font-bold tracking-[-0.01em] whitespace-nowrap select-none [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s] disabled:cursor-not-allowed disabled:opacity-50';

// Тло, текст, контур і тінь. Лимонний текст буває лише на чорному тлі
const VARIANTS = {
  default: 'border-ink bg-white text-ink shadow-sm',
  primary: 'border-ink bg-ink text-lemon shadow-sm',
  accent: 'border-ink bg-pink text-ink shadow-sm',
  success: 'border-ink bg-lime text-ink shadow-sm',
  danger: 'border-ink bg-coral text-ink shadow-sm',
  lemon: 'border-ink bg-lemon text-ink shadow-sm',
  ghost: 'border-ink bg-transparent text-ink',
  // Для чорного тла: світлі контур і текст, лимонна тінь
  'ghost-dark': 'border-paper bg-transparent text-paper shadow-sm shadow-lemon',
};

const SIZES = {
  sm: 'px-[1.1em] py-[0.72em] text-[0.86rem]',
  md: 'px-[1.35em] py-[0.9em] text-[0.98rem]',
  lg: 'px-[1.6em] py-[1.05em] text-[1.04rem]',
};

// «Натискання»: під курсором кнопка зсувається на 2px і тінь меншає, під час кліку — на 4px
// і тінь зникає. Прозора кнопка тіні не має, тому під курсором лише заливається лимонним
const PRESS =
  'hover:translate-[2px] hover:shadow-xs active:translate-[4px] active:shadow-none active:duration-50';
const GHOST_PRESS = 'hover:bg-lemon active:translate-[4px] active:duration-50';

const ICON = 'size-[1.25em] shrink-0';

// Індикатор завантаження: чорне кільце з лимонним сегментом, один оберт за секунду
const SPINNER =
  'size-[1.25em] animate-spin rounded-full border-3 border-ink border-t-lemon [animation-duration:1s]';

// Кнопка або посилання, що виглядає як кнопка: `to` — перехід у застосунку, `href` — звичайне
// посилання. `icon` стоїть перед підписом, `iconAfter` — після нього; під курсором іконки
// штовхаються вправо
export default function Button({
  variant = 'default',
  size = 'md',
  icon,
  iconAfter,
  to,
  href,
  loading = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  // Вимкнена кнопка (або та, що чекає відповіді) не «натискається» й не рухає іконку
  const inactive = !to && !href && Boolean(rest.disabled || loading);
  const press = variant === 'ghost' ? GHOST_PRESS : PRESS;
  const nudge = inactive ? '' : 'group-hover/button:animate-nudge';
  const classes = `${BASE} ${VARIANTS[variant] ?? VARIANTS.default} ${SIZES[size] ?? SIZES.md} ${inactive ? '' : press} ${className}`;

  const content = (
    <>
      {icon && <Icon name={icon} className={`${ICON} ${nudge}`} />}
      {children}
      {iconAfter && <Icon name={iconAfter} className={`${ICON} ${nudge}`} />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      {...rest}
      disabled={rest.disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        // Підпис і індикатор лежать в одній клітинці сітки: прозорий підпис тримає ширину кнопки
        // й лишається її назвою для програм зчитування, а індикатор крутиться поверх нього
        <span className="grid place-items-center">
          <span className="col-start-1 row-start-1 inline-flex items-center gap-[0.55em] opacity-0">
            {content}
          </span>
          <span aria-hidden="true" className={`col-start-1 row-start-1 ${SPINNER}`} />
        </span>
      ) : (
        content
      )}
    </button>
  );
}
