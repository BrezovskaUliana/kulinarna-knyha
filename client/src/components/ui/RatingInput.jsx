import { useId, useState } from 'react';
import Icon from '../icons/Icon.jsx';
import { pluralize } from '../../utils/format.js';

const STARS = [1, 2, 3, 4, 5];
const HINTS = ['', 'Не сподобалось', 'Так собі', 'Непогано', 'Смачно', 'Неймовірно смачно'];

// Вибір оцінки: п’ять прихованих радіокнопок з одним name, кожна з видимою зіркою.
// Стрілки клавіатури браузер обробляє сам, бо це звичайна група радіокнопок.
// Кожна зірка — коло 44×44px; під курсором вона підстрибує, а в фокусі має рамку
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
      <span id={`${id}-label`} className="block text-[0.95rem] leading-snug font-bold text-ink">
        {label}
      </span>
      <div className="mt-1 flex flex-wrap items-center gap-x-3">
        <div className="-ml-1.5 flex" onMouseLeave={() => setHovered(0)}>
          {STARS.map((star) => (
            <label
              key={star}
              onMouseEnter={() => setHovered(disabled ? 0 : star)}
              className="group/star grid size-11 cursor-pointer place-items-center rounded-full has-disabled:cursor-not-allowed has-disabled:opacity-50 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-ink"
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
              <Icon
                name="star"
                className={`size-8 text-ink transition-colors ${star <= shown ? 'fill-lemon' : 'fill-white'} ${disabled ? '' : 'group-hover/star:animate-hop'}`}
              />
              <span className="sr-only">
                {star} {pluralize(star, ['зірка', 'зірки', 'зірок'])}
              </span>
            </label>
          ))}
        </div>
        {/* Рукописна нотатка до вибраної (або наведеної) оцінки */}
        <span aria-hidden="true" className="font-hand text-2xl leading-none font-bold text-ink">
          {HINTS[shown]}
        </span>
      </div>
    </div>
  );
}
