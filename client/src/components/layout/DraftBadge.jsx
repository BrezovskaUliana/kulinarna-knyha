import { pluralize } from '../../utils/format.js';

// Лічильник рецептів у чернетці списку покупок; зчитувач чує число словами
export default function DraftBadge({ count, className = '' }) {
  if (count <= 0) return null;

  return (
    <>
      <span
        aria-hidden="true"
        className={`inline-grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[0.6875rem] leading-none font-bold text-white ${className}`}
      >
        {count}
      </span>
      <span className="sr-only">
        , у чернетці {count} {pluralize(count, ['рецепт', 'рецепти', 'рецептів'])}
      </span>
    </>
  );
}
