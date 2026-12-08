import { RECIPE_STATUS } from '@cookbook/shared';
import { formatNumber } from '../../utils/format.js';
import Icon from '../icons/Icon.jsx';
import Skeleton from '../ui/Skeleton.jsx';

const countStatus = (status) => (recipes) =>
  recipes.filter((recipe) => recipe.status === status).length;

// Плитки статистики: колір, нахил, іконка, з якого списку (мої рецепти чи мої оцінки) і як
// рахувати. Нахил не більший за 1,5°, а текст усередині вже не нахилений
const TILES = [
  {
    label: 'Моїх рецептів',
    source: 'recipes',
    count: (recipes) => recipes.length,
    icon: <Icon name="chef" className="size-9 max-sm:size-8" />,
    fill: 'bg-lemon',
    tilt: '-1.5deg',
  },
  {
    label: 'Опубліковано',
    source: 'recipes',
    count: countStatus(RECIPE_STATUS.PUBLISHED),
    icon: <Icon name="check" className="size-7" />,
    fill: 'bg-lime',
    tilt: '1deg',
  },
  {
    label: 'На модерації',
    source: 'recipes',
    count: countStatus(RECIPE_STATUS.PENDING),
    icon: <Icon name="clock" className="size-7" />,
    fill: 'bg-apricot',
    tilt: '-1deg',
  },
  {
    label: 'Оцінок поставлено',
    source: 'ratings',
    count: (ratings) => ratings.length,
    icon: <Icon name="star" className="size-7 fill-lemon" />,
    fill: 'bg-sky',
    tilt: '1.5deg',
  },
];

// Число плитки: заглушка, поки список вантажиться, і риска, якщо він не завантажився
function TileValue({ state, count }) {
  if (state.loading) {
    return (
      <>
        <Skeleton className="h-[0.9em] w-[1.6em] rounded-tag border-3 border-ink" />
        <span className="sr-only">завантаження</span>
      </>
    );
  }
  if (state.error || !state.data) {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="sr-only">немає даних</span>
      </>
    );
  }
  return formatNumber(count(state.data), 0);
}

// Чотири кольорові плитки «моя кухня в цифрах». recipes і ratings — стани запитів useAsync
// ({ data, loading, error }), кожна плитка бере число зі свого. Число стоїть перед підписом
// і на екрані, і для програми зчитування: «20 — Оцінок поставлено»
export default function ProfileStats({ recipes, ratings, labelledBy, className = '' }) {
  const states = { recipes, ratings };

  return (
    <ul
      aria-labelledby={labelledBy}
      className={`grid grid-cols-2 gap-[clamp(14px,2vw,24px)] ${className}`}
    >
      {TILES.map((tile) => (
        <li
          key={tile.label}
          style={{ '--tilt': tile.tilt }}
          className={`tilt flex min-h-[188px] flex-col rounded-card border-3 border-ink p-[clamp(14px,1.8vw,22px)] shadow-md max-sm:min-h-[150px] max-sm:rounded-[20px] max-sm:shadow-sm ${tile.fill}`}
        >
          <span
            aria-hidden="true"
            className="grid size-[60px] place-items-center rounded-full border-3 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)] max-sm:size-12"
          >
            {tile.icon}
          </span>
          {/* div, а не p: заглушка Skeleton — це блок div */}
          <div className="mt-auto flex min-h-[1em] items-end pt-4 font-display text-[clamp(2.3rem,4vw,3.4rem)] leading-none font-black tracking-[-0.04em] max-sm:pt-3 max-sm:text-[2.1rem]">
            <TileValue state={states[tile.source]} count={tile.count} />
          </div>
          <p className="mt-1.5 text-[0.98rem] leading-[1.2] font-bold max-sm:text-[0.86rem]">
            {tile.label}
          </p>
        </li>
      ))}
    </ul>
  );
}
