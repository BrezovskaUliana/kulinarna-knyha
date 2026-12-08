import { useState } from 'react';
import { Link } from 'react-router';
import { SquiggleArrow } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { formatMinutes } from '../../utils/format.js';
import { MIN_OPTIONS } from './cookParams.js';
import { HaveCount, MatchBar, MissingProducts, ReadyBadge, ReadyStamp } from './MatchDetails.jsx';

// Найнижчий поріг: «Показати від 30 %» пропонуємо, лише коли поріг вищий
const LOWEST_MIN = MIN_OPTIONS[0];

// Рядок збігу, як на головній: фото 136px (на телефоні 92px) і опис поруч. isolate тримає
// шар розтягнутого посилання (z-1) в межах рядка
const ROW =
  'relative isolate grid grid-cols-[136px_minmax(0,1fr)] items-center gap-5 rounded-[24px] border-3 border-ink bg-white py-3.5 pr-5 pl-3.5 shadow-md max-sm:grid-cols-[92px_minmax(0,1fr)] max-sm:gap-3.5 max-sm:pt-3 max-sm:pr-3.5 max-sm:pb-3.5 max-sm:pl-3';
const PHOTO =
  'size-[136px] rounded-[16px] border-3 border-ink max-sm:size-[92px] max-sm:rounded-[14px]';

// Картки станів займають усю ширину колонки, як і картка керування над ними, а порожні ще
// й нижчі за звичайні. Знак ! перебиває вбудовану ширину й відступи цих карток
const WIDE = 'max-w-none!';
const COMPACT = 'max-w-none! pt-10! pb-8!';

function BestMatchRow({ match }) {
  const { recipe, missing } = match;
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <div
      className={`${ROW} animate-match [transition:translate_.25s_var(--ease-spring),box-shadow_.2s] hover:-translate-[3px] hover:shadow-[9px_9px_0_var(--color-ink)] has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-ink`}
    >
      {/* Рядок з'являється після запиту й може бути нижче першого екрана, тож фото вантажимо ліниво;
          для мініатюри досить зменшеної копії, якщо вона є */}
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

      {missing.length === 0 && (
        <ReadyStamp className="absolute -top-5 -right-4 z-2 size-[70px] text-[0.78rem] max-sm:-top-[18px] max-sm:-right-2.5 max-sm:size-14 max-sm:text-[0.64rem]" />
      )}

      <div className="min-w-0">
        {/* Наліпка сидить на верхньому краї рядка; горизонтально вона лишається там, де
            стояла б у потоці (left не задано), тобто над назвою страви */}
        <Sticker
          as="h3"
          tone="lemon"
          size="sm"
          rotate={-2}
          className="absolute -top-4 whitespace-nowrap"
        >
          <Icon name="sparkle" className="size-3.5 fill-white" />
          Найкращий збіг
        </Sticker>
        <p className="font-display text-[1.18rem] leading-[1.15] font-extrabold tracking-[-0.02em] max-sm:text-base">
          {/* Посилання розтягнуте на весь рядок, тож клікабельний увесь рядок; рамка фокусу
              малюється навколо рядка */}
          <Link
            to={`/recipes/${recipe.slug}`}
            className="after:absolute after:inset-0 after:z-1 after:rounded-[24px] focus-visible:outline-hidden"
          >
            {recipe.title}
          </Link>
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.92rem] leading-[1.3] font-semibold text-ink-soft">
          <span>
            <HaveCount match={match} />
          </span>
          <span className="inline-flex items-center">
            <Icon name="clock" className="mr-[3px] size-4" />
            <span className="sr-only">Час приготування: </span>
            {formatMinutes(recipe.totalMinutes)}
          </span>
        </p>
        <MatchBar match={match} className="mt-2.5" />
        {missing.length > 0 ? (
          <MissingProducts missing={missing} chipTone="bg-lemon/25" className="mt-2.5" />
        ) : (
          <ReadyBadge className="mt-2.5" />
        )}
      </div>
    </div>
  );
}

// Заглушка рядка, поки триває підбір. На широкому екрані висоту рядка задає фото, тож заглушка
// така сама; на телефоні час стає окремим рядком, тому там і смужок на одну більше
function BestMatchSkeleton() {
  return (
    <div aria-hidden="true" className={ROW}>
      <Skeleton className={PHOTO} />
      <div className="grid gap-2.5">
        <Skeleton className="h-6 w-3/5 rounded-full max-sm:h-5" />
        <Skeleton className="h-4 w-1/2 rounded-full" />
        <Skeleton className="hidden h-4 w-1/4 rounded-full max-sm:block" />
        <Skeleton className="h-[22px] rounded-full border-3 border-ink" />
        <Skeleton className="h-6 w-2/5 rounded-full" />
      </div>
    </div>
  );
}

// Місце під карткою керування: найкращий збіг або стан підбору. status — empty (нічого
// не обрано), loading, error, none (нічого не підійшло) чи found; match — перший, найкращий
// збіг із відповіді. Усі страви показує розділ нижче, а порожній набір, «нічого не знайшлося»
// й помилку — лише це місце
export default function CookSpotlight({ status, match, min, onRetry, onMinChange }) {
  let content;
  if (status === 'empty') {
    content = (
      <>
        <EmptyState
          headingLevel={3}
          tone="sky"
          title="Холодильник поки порожній"
          text="Тицяй на магніти або знайди продукт у пошуку, і ми підберемо страви."
          className={COMPACT}
        />
        {/* Стрілка-каракуля з краю картки показує на холодильник ліворуч. Коли колонка одна,
            холодильник вище, тож стрілки немає */}
        <SquiggleArrow className="absolute top-4 -left-6 w-24 max-lg:hidden" />
      </>
    );
  } else if (status === 'loading') {
    content = <BestMatchSkeleton />;
  } else if (status === 'error') {
    content = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося підібрати страви"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={onRetry}
        className={WIDE}
      />
    );
  } else if (status === 'none') {
    content = (
      <EmptyState
        headingLevel={3}
        icon="search"
        tone="pink"
        title="Нічого не знайшлося"
        text="Додай ще продуктів або знизь поріг."
        action={
          min > LOWEST_MIN ? (
            <Button variant="primary" onClick={() => onMinChange(LOWEST_MIN)}>
              Показати від {LOWEST_MIN} %
            </Button>
          ) : undefined
        }
        className={COMPACT}
      />
    );
  } else {
    // Інша найкраща страва — новий рядок: заново в'їжджає й заново пробує завантажити фото
    content = <BestMatchRow key={match.recipe.id} match={match} />;
  }

  return <div className="relative mt-8">{content}</div>;
}
