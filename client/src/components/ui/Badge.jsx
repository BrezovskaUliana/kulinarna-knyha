import { RECIPE_STATUS_LABELS, ROLE_LABELS } from '@cookbook/shared';

// Текст на кольорових позначках завжди чорний; лимонний — лише на чорному тлі
const TONES = {
  white: 'bg-white text-ink',
  lemon: 'bg-lemon text-ink',
  pink: 'bg-pink text-ink',
  lime: 'bg-lime text-ink',
  sky: 'bg-sky text-ink',
  tangerine: 'bg-tangerine text-ink',
  lilac: 'bg-lilac text-ink',
  mint: 'bg-mint text-ink',
  apricot: 'bg-apricot text-ink',
  coral: 'bg-coral text-ink',
  ink: 'bg-ink text-lemon',
};

const ROLE_TONES = { ADMIN: 'lime', USER: 'sky' };
const STATUS_TONES = { PENDING: 'apricot', PUBLISHED: 'lime', REJECTED: 'coral' };

// Невелика позначка-«пігулка»: категорія, статус, роль. Чорний контур 2.5px і тінь 2px
export default function Badge({ tone = 'white', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-[0.35em] rounded-full border-[2.5px] border-ink px-[0.7em] py-[0.32em] font-sans text-[0.78rem] leading-[1.1] font-bold whitespace-nowrap shadow-xs ${TONES[tone] ?? TONES.white} ${className}`}
    >
      {children}
    </span>
  );
}

// Роль користувача: адміністратор — лаймовий, користувач — блакитний
export function RoleBadge({ role, className = '' }) {
  return (
    <Badge tone={ROLE_TONES[role]} className={className}>
      {ROLE_LABELS[role] ?? role}
    </Badge>
  );
}

// Статус рецепта: на модерації — абрикосовий, опубліковано — лаймовий, відхилено — кораловий
export function StatusBadge({ status, className = '' }) {
  return (
    <Badge tone={STATUS_TONES[status]} className={className}>
      {RECIPE_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}
