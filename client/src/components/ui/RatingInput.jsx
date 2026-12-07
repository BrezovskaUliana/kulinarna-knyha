import { useId, useState } from 'react';
import { Star } from 'lucide-react';
import { pluralize } from '../../utils/format.js';

const STARS = [1, 2, 3, 4, 5];
const HINTS = ['', 'Не сподобалось', 'Так собі', 'Непогано', 'Смачно', 'Неймовірно смачно'];

// Вибір оцінки: п’ять прихованих радіокнопок з одним name, кожна з видимою зіркою.
// Стрілки клавіатури браузер обробляє сам, бо це звичайна група радіокнопок
export default function RatingInput({
  value = 0,
  onChange,
  label = 'Ваша оцінка',
  name,
  disabled = false,
}) {
  const id = useId();
  const groupName = name ?? id;
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div role="radiogroup" aria-labelledby={`${id}-label`} aria-disabled={disabled || undefined}>
      <span id={`${id}-label`} className="block text-sm font-semibold text-ink">
        {label}
      </span>
      <div className="mt-1 flex flex-wrap items-center gap-x-3">
        <div className="-ml-1 flex" onMouseLeave={() => setHovered(0)}>
          {STARS.map((star) => (
            <label
              key={star}
              onMouseEnter={() => setHovered(disabled ? 0 : star)}
              className="cursor-pointer rounded-lg p-1 has-disabled:cursor-not-allowed has-disabled:opacity-55 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ink"
            >
              <input
                type="radio"
                name={groupName}
                value={star}
                checked={value === star}
                disabled={disabled}
                onChange={() => onChange(star)}
                className="sr-only"
              />
              <Star
                strokeWidth={1.5}
                className={`size-7 transition-colors ${star <= shown ? 'fill-saffron text-saffron' : 'text-line-strong'}`}
              />
              <span className="sr-only">
                {star} {pluralize(star, ['зірка', 'зірки', 'зірок'])}
              </span>
            </label>
          ))}
        </div>
        <span aria-hidden="true" className="text-sm font-medium text-muted">
          {HINTS[shown]}
        </span>
      </div>
    </div>
  );
}
