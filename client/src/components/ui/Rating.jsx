import Icon from '../icons/Icon.jsx';
import { formatRating, pluralize } from '../../utils/format.js';

const VOTE_WORDS = ['оцінка', 'оцінки', 'оцінок'];

// sm — як на картці рецепта, lg — як під назвою на сторінці рецепта
const SIZES = {
  sm: { star: 'size-[18px]', text: 'text-[0.88rem]', number: 'text-[0.92rem]' },
  md: { star: 'size-5', text: 'text-[0.94rem]', number: 'text-base' },
  lg: { star: 'size-[22px]', text: 'text-[0.98rem]', number: 'text-[1.05rem]' },
};

// Рейтинг лише для перегляду: «4,6 · 12 оцінок». Повний вигляд — п’ять зірок з чорним контуром
// і лимонною заливкою, що заповнюються частково (4,6 → четверта повна, п’ята на 60 %).
// compact — одна чорна зірка, як на картці рецепта: вона помітна на тлі будь-якого кольору
export default function Rating({
  value = 0,
  count = 0,
  size = 'md',
  compact = false,
  className = '',
}) {
  const { star, text, number } = SIZES[size] ?? SIZES.md;
  const hasRatings = count > 0;
  const rating = formatRating(value);
  const votes = `${count} ${pluralize(count, VOTE_WORDS)}`;

  return (
    <div
      className={`flex items-center leading-none font-semibold ${compact ? 'gap-1.5 text-ink-soft' : 'gap-2.5 text-ink'} ${text} ${className}`}
    >
      {compact ? (
        <Icon
          name="star"
          className={`${star} shrink-0 stroke-1 text-ink ${hasRatings ? 'fill-ink' : 'fill-white'}`}
        />
      ) : (
        <span aria-hidden="true" className="flex shrink-0 gap-0.5">
          {[0, 1, 2, 3, 4].map((index) => {
            const fill = hasRatings ? Math.min(Math.max(value - index, 0), 1) : 0;
            return (
              <span key={index} className="relative">
                <Icon name="star" className={`${star} fill-white`} />
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Icon name="star" className={`${star} fill-lemon`} />
                </span>
              </span>
            );
          })}
        </span>
      )}
      {hasRatings ? (
        <>
          <span aria-hidden="true">
            <span
              className={`font-display text-ink ${compact ? 'font-extrabold' : 'font-black'} ${number}`}
            >
              {rating}
            </span>
            {` · ${votes}`}
          </span>
          <span className="sr-only">
            Рейтинг {rating} з 5, {votes}
          </span>
        </>
      ) : (
        <span>Ще немає оцінок</span>
      )}
    </div>
  );
}
