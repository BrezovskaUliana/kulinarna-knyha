import { useState } from 'react';
import { Link } from 'react-router';
import { useReveal } from '../../hooks/useReveal.js';
import { formatDate } from '../../utils/format.js';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Skeleton from '../ui/Skeleton.jsx';

// Колір ярлика з оцінкою, як у шкали збігу: п’ять — лаймовий, далі лимонний,
// абрикосовий, мандариновий, а одиниця — коралова
const SCORE_FILLS = {
  5: 'bg-lime',
  4: 'bg-lemon',
  3: 'bg-apricot',
  2: 'bg-tangerine',
  1: 'bg-coral',
};

// Нахил карток у дві колонки: сусіди нахилені в різні боки, наступний ряд — навпаки
const TILTS = ['-0.8deg', '0.6deg', '0.7deg', '-0.6deg'];

// Рамка картки: білий стікер із кольоровим ярликом оцінки ліворуч
const CARD = 'relative isolate flex h-full rounded-card border-3 border-ink bg-white shadow-md';
// Мініатюра фото страви в рамці
const THUMB =
  'size-16 shrink-0 -rotate-3 rounded-[14px] border-3 border-ink shadow-xs max-sm:size-14';

function Thumb({ recipe }) {
  const [failed, setFailed] = useState(false);

  if (recipe.imageUrl && !failed) {
    return (
      <img
        src={recipe.thumbUrl ?? recipe.imageUrl}
        alt=""
        width={128}
        height={128}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${THUMB} bg-paper object-cover`}
      />
    );
  }
  return (
    <span aria-hidden="true" className={`${THUMB} grid place-items-center bg-paper`}>
      <CategoryIcon slug={recipe.category?.slug} className="size-10 max-sm:size-9" />
    </span>
  );
}

// П’ять зірок: зафарбовано стільки, скільки поставив користувач
function ScoreStars({ value }) {
  return (
    <p className="mt-2 flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          className={`size-[22px] ${star <= value ? 'fill-lemon' : 'fill-white'}`}
        />
      ))}
      <span className="sr-only">Ваша оцінка: {value} з 5</span>
    </p>
  );
}

// Картка однієї оцінки: ярлик із числом, мініатюра й назва рецепта (посилання розтягнуте
// на всю картку), зірки, коментар у «хмаринці» або рукописне «без коментаря» і дата.
// Картка з’являється під час прокрутки; сусіди в ряду — з невеликою затримкою
export default function RatingCard({ rating, index }) {
  const { value, comment, updatedAt, recipe } = rating;
  const revealRef = useReveal();

  return (
    <li ref={revealRef} style={{ '--d': index % 2 }}>
      <article
        style={{ '--tilt': TILTS[index % TILTS.length] }}
        className={`${CARD} tilt [transition:translate_.25s_var(--ease-spring),box-shadow_.2s,rotate_.4s_var(--ease-spring)] hover:-translate-[3px] hover:rotate-0 hover:shadow-[9px_9px_0_var(--color-ink)] has-[a:focus-visible]:rotate-0 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-ink`}
      >
        {/* Число дублює зірки нижче, тож програма зчитування його не чує */}
        <div
          aria-hidden="true"
          className={`flex w-[88px] shrink-0 flex-col items-center justify-center gap-1 rounded-l-[23px] border-r-3 border-ink max-sm:w-[66px] ${SCORE_FILLS[value] ?? 'bg-lemon'}`}
        >
          <span className="font-display text-[2.7rem] leading-none font-black max-sm:text-[2.1rem]">
            {value}
          </span>
          <span className="text-[0.82rem] leading-none font-bold">з 5</span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3.5 p-[18px] max-sm:p-3.5">
          <div className="flex items-start gap-3.5">
            <Thumb recipe={recipe} />
            <div className="min-w-0">
              <h3 className="text-[1.08rem] leading-[1.2] font-extrabold tracking-[-0.02em] wrap-break-word max-sm:text-base">
                <Link
                  to={`/recipes/${recipe.slug}`}
                  className="outline-hidden after:absolute after:inset-0 after:z-1 after:rounded-card"
                >
                  {recipe.title}
                </Link>
              </h3>
              <ScoreStars value={value} />
            </div>
          </div>

          {comment ? (
            // Хмаринка з «хвостиком» угорі, що вказує на назву рецепта
            <blockquote className="relative rounded-tile border-[2.5px] border-ink bg-paper px-4 py-3 text-[0.96rem] leading-[1.5] wrap-break-word before:absolute before:-top-[9px] before:left-6 before:size-4 before:rotate-45 before:border-t-[2.5px] before:border-l-[2.5px] before:border-ink before:bg-paper">
              {comment}
            </blockquote>
          ) : (
            <p className="font-hand text-[1.45rem] leading-none font-bold text-ink-soft">
              без коментаря
            </p>
          )}

          <p className="mt-auto flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink-soft">
            <Icon name="clock" className="size-4 shrink-0" />
            <span>
              Оцінено <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
            </span>
          </p>
        </div>
      </article>
    </li>
  );
}

// Заглушка картки на час завантаження: та сама рамка зі смугастими блоками
export function RatingCardSkeleton() {
  return (
    <li aria-hidden="true" className={CARD}>
      <div className="w-[88px] shrink-0 rounded-l-[23px] border-r-3 border-ink skeleton max-sm:w-[66px]" />
      <div className="flex flex-1 flex-col gap-3.5 p-[18px] max-sm:p-3.5">
        <div className="flex items-start gap-3.5">
          <Skeleton className="size-16 shrink-0 rounded-[14px] border-3 border-ink max-sm:size-14" />
          <div className="grid flex-1 gap-2.5">
            <Skeleton className="h-5 w-3/4 rounded-full" />
            <Skeleton className="h-[22px] w-32 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-16 rounded-tile border-[2.5px] border-ink" />
      </div>
    </li>
  );
}
