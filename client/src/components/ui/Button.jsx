import { Link } from 'react-router';

const BASE =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-150 select-none disabled:cursor-not-allowed disabled:opacity-55';

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active',
  secondary:
    'bg-surface text-ink ring-1 ring-line-strong ring-inset hover:bg-paper-deep active:bg-line',
  ghost: 'text-ink hover:bg-paper-deep active:bg-line',
  danger: 'bg-danger text-white hover:bg-danger-hover active:bg-danger-strong',
};

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[0.9375rem]',
  lg: 'h-13 px-7 text-base',
};

// Кнопка або посилання, що виглядає як кнопка: `to` — перехід у застосунку, `href` — звичайне посилання
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  loading = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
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
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}
