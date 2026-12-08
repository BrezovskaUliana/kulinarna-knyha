import { useState } from 'react';
import { Link } from 'react-router';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import CoverageBar from '../ui/CoverageBar.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useReveal } from '../../hooks/useReveal.js';
import { formatMinutes, pluralize } from '../../utils/format.js';

// На головній — три найкращі збіги; усі інші на сторінці «Що приготувати»
const SHOWN = 3;

// Рядок результату: фото 136px (на телефоні 92px) і опис поруч. isolate тримає шар
// розтягнутого посилання (z-1) в межах рядка
const ROW =
  'relative isolate grid grid-cols-[136px_minmax(0,1fr)] items-center gap-5 rounded-[24px] border-3 border-ink bg-white py-3.5 pr-5 pl-3.5 shadow-md max-sm:grid-cols-[92px_minmax(0,1fr)] max-sm:gap-3.5 max-sm:pt-3 max-sm:pr-3.5 max-sm:pb-3.5 max-sm:pl-3';
const PHOTO =
  'size-[136px] rounded-[16px] border-3 border-ink max-sm:size-[92px] max-sm:rounded-[14px]';
// Рукописна примітка в пунктирній рамці замість списку
const NOTE =
  'mt-3.5 rounded-[24px] border-3 border-dashed border-ink bg-white p-7 font-hand text-[1.6rem] leading-[1.2] font-bold';

function MatchRow({ match, index }) {
  const { recipe, coverage, matched, missing } = match;
  const [photoFailed, setPhotoFailed] = useState(false);
  const percent = Math.round(coverage * 100);
  const total = matched.length + missing.length;

  return (
    <li
      style={{ animationDelay: `${index * 90}ms` }}
      className={`${ROW} animate-match [transition:translate_.25s_var(--ease-spring),box-shadow_.2s] hover:-translate-[3px] hover:shadow-[9px_9px_0_var(--color-ink)] has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-ink`}
    >
      {recipe.imageUrl && !photoFailed ? (
        <img
          src={recipe.thumbUrl ?? recipe.imageUrl}
          alt=""
          width={272}
          height={272}
          loading="lazy"
          decoding="async"
          onError={() => setPhotoFailed(true)}
          className={`${PHOTO} object-cover`}
        />
      ) : (
        <span aria-hidden="true" className={`${PHOTO} grid place-items-center bg-paper`}>
          <CategoryIcon slug={recipe.category?.slug} className="size-16 max-sm:size-11" />
        </span>
      )}

      {percent === 100 && (
        // Печатка лише прикрашає: те саме каже напис «Все є, до плити!»
        <span
          aria-hidden="true"
          style={{ animationDelay: '0.4s' }}
          className="pointer-events-none absolute -top-5 -right-4 z-2 grid size-[70px] -rotate-12 animate-stamp place-items-center rounded-full border-3 border-ink bg-pink text-center font-display text-[0.78rem] leading-none font-black shadow-[3px_3px_0_var(--color-ink)] max-sm:-top-[18px] max-sm:-right-2.5 max-sm:size-14 max-sm:text-[0.64rem]"
        >
          ВСЕ
          <br />
          Є!
        </span>
      )}

      <div className="min-w-0">
        <h3 className="text-[1.18rem] leading-[1.15] font-extrabold tracking-[-0.02em] max-sm:text-base">
          {/* Посилання розтягнуте на весь рядок, тож клікабельний увесь рядок; шар z-1 лежить
              і над шкалою (вона позиціонована), рамка фокусу малюється навколо рядка */}
          <Link
            to={`/recipes/${recipe.slug}`}
            className="after:absolute after:inset-0 after:z-1 after:rounded-[24px] focus-visible:outline-hidden"
          >
            {recipe.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.92rem] leading-[1.3] font-semibold text-ink-soft">
          <span>
            є{' '}
            <b className="font-extrabold text-ink">
              {matched.length} з {total}
            </b>{' '}
            {pluralize(total, ['інгредієнта', 'інгредієнтів', 'інгредієнтів'])}
          </span>
          <span className="inline-flex items-center">
            <Icon name="clock" className="mr-[3px] size-4" />
            <span className="sr-only">Час приготування: </span>
            {formatMinutes(recipe.totalMinutes)}
          </span>
        </p>
        <CoverageBar value={percent} className="mt-2.5" />
        {missing.length > 0 ? (
          <p className="mt-2.5 text-[0.88rem] leading-[1.35] font-semibold text-ink-soft">
            Бракує:{' '}
            {missing.map((item) => (
              <span
                key={item.id}
                className="my-0.5 mr-1 inline-block rounded-full border-2 border-dashed border-ink bg-lemon/25 px-[0.55em] py-[0.14em] text-ink"
              >
                {item.name}
              </span>
            ))}
          </p>
        ) : (
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-lime px-[0.7em] py-[0.3em] font-display text-[0.82rem] leading-[1.2] font-extrabold">
            <Icon name="check" className="size-4" />
            Все є, до плити!
          </p>
        )}
      </div>
    </li>
  );
}

function MatchRowSkeleton() {
  return (
    <li className={ROW}>
      <Skeleton className={PHOTO} />
      <div className="grid gap-3">
        <Skeleton className="h-6 w-3/5 rounded-full" />
        <Skeleton className="h-4 w-2/5 rounded-full" />
        <Skeleton className="h-[22px] w-full rounded-full border-3 border-ink" />
      </div>
    </li>
  );
}

// Підбір під продукти з холодильника: заголовок-наліпка з кількістю страв, три найкращі збіги
// й посилання на повний підбір. results — відповідь «що приготувати», уже впорядкована
export default function MatchList({ selectedIds, results, loading, error, onRetry }) {
  const revealRef = useReveal();
  const hasSelection = selectedIds.length > 0;
  const found = hasSelection && !error ? results.length : 0;

  let headline = 'Поки нічого не підібрали';
  if (loading) headline = 'Підбираємо страви…';
  else if (found > 0) {
    headline = `Підібрали ${found} ${pluralize(found, ['страву', 'страви', 'страв'])} під твій набір`;
  }

  let content;
  if (loading) {
    content = (
      <ol aria-hidden="true" className="mt-3.5 grid gap-[22px]">
        {Array.from({ length: SHOWN }, (_, index) => (
          <MatchRowSkeleton key={index} />
        ))}
      </ol>
    );
  } else if (!hasSelection) {
    content = <p className={NOTE}>Обери хоча б один продукт</p>;
  } else if (error) {
    content = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося підібрати страви"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={onRetry}
        className="mt-6"
      />
    );
  } else if (found === 0) {
    content = <p className={NOTE}>Нічого не знайшлося — додай ще продуктів</p>;
  } else {
    content = (
      <ol className="mt-3.5 grid gap-[22px]">
        {results.slice(0, SHOWN).map((match, index) => (
          <MatchRow key={match.recipe.id} match={match} index={index} />
        ))}
      </ol>
    );
  }

  const fullListUrl = hasSelection
    ? `/what-to-cook?have=${selectedIds.join(',')}`
    : '/what-to-cook';

  return (
    <div ref={revealRef} style={{ '--d': 1 }}>
      {/* Програма зчитування оголошує новий підсумок після кожної зміни набору */}
      <p
        aria-live="polite"
        style={{ '--tilt': '-1.5deg' }}
        className="tilt mb-2 inline-block rounded-tag bg-ink px-[1em] py-[0.55em] font-display text-[1.05rem] leading-[1.2] font-extrabold text-lemon max-sm:text-[0.92rem]"
      >
        {headline}
      </p>
      {content}
      <div className="mt-7">
        <Button to={fullListUrl} variant="primary" iconAfter="arrow">
          Відкрити повний підбір
        </Button>
      </div>
    </div>
  );
}
