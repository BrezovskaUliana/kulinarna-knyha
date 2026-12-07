import { Star } from 'lucide-react';
import { formatRating, pluralize } from '../../utils/format.js';

const SIZES = {
  sm: { star: 'size-3.5', text: 'text-[0.8125rem]' },
  md: { star: 'size-4', text: 'text-sm' },
  lg: { star: 'size-5', text: 'text-base' },
};

// Рейтинг лише для перегляду: зірки заповнюються частково (4,6 → четверта повна, п’ята на 60 %)
export default function Rating({ value = 0, count = 0, size = 'md', className = '' }) {
  const { star, text } = SIZES[size];
  const hasRatings = count > 0;
  const rating = formatRating(value);

  return (
    <div className={`flex items-center gap-2 ${text} ${className}`}>
      <span aria-hidden="true" className="flex items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((index) => {
          const fill = hasRatings ? Math.min(Math.max(value - index, 0), 1) : 0;
          return (
            <span key={index} className="relative">
              <Star className={`${star} text-line-strong`} strokeWidth={1.75} />
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className={`${star} fill-saffron text-saffron`} strokeWidth={1.75} />
              </span>
            </span>
          );
        })}
      </span>
      {hasRatings ? (
        <>
          <span aria-hidden="true">
            <span className="font-semibold text-ink">{rating}</span>{' '}
            <span className="text-muted">({count})</span>
          </span>
          <span className="sr-only">
            Рейтинг {rating} з 5, {count} {pluralize(count, ['оцінка', 'оцінки', 'оцінок'])}
          </span>
        </>
      ) : (
        <span className="text-muted">Ще немає оцінок</span>
      )}
    </div>
  );
}
