import { useCallback, useState } from 'react';
import { useLocation } from 'react-router';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Rating from '../ui/Rating.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useReveal } from '../../hooks/useReveal.js';
import { getRecipe } from '../../services/recipes.js';
import { getRecipeRatings } from '../../services/ratings.js';
import { formatDate } from '../../utils/format.js';
import { BLOCK_TITLE } from './recipeLayout.js';
import RatingForm from './RatingForm.jsx';

// Кружечки з першою літерою імені: колір за id автора відгуку
const AVATAR_FILLS = [
  'bg-lemon',
  'bg-pink',
  'bg-lime',
  'bg-sky',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];

// П’ять зірок оцінки з відгуку
function Stars({ value }) {
  return (
    <span role="img" aria-label={`Оцінка ${value} з 5`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          className={`size-[17px] text-ink ${star <= value ? 'fill-lemon' : 'fill-white'}`}
        />
      ))}
    </span>
  );
}

// Відгук: кружечок з ініціалом, ім’я, зірки, дата й коментар (якщо є). З’являється під час
// прокрутки, перші чотири — «драбинкою»
function RatingItem({ rating, index, own }) {
  const revealRef = useReveal();
  const initial = Array.from(rating.user.name.trim())[0]?.toLocaleUpperCase('uk') ?? '?';

  return (
    <li
      ref={revealRef}
      style={{ '--tilt': index % 2 ? '0.5deg' : '-0.5deg', '--d': Math.min(index, 3) }}
      className="tilt flex gap-4 rounded-tile border-3 border-ink bg-white p-4 shadow-sm max-sm:gap-3 max-sm:p-3.5"
    >
      <span
        aria-hidden="true"
        className={`grid size-12 shrink-0 place-items-center rounded-full border-3 border-ink font-display text-lg leading-none font-black max-sm:size-10 ${AVATAR_FILLS[rating.user.id % AVATAR_FILLS.length]}`}
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="font-bold break-words">{rating.user.name}</p>
          {own && <Badge tone="lemon">Ваш відгук</Badge>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Stars value={rating.value} />
          <time dateTime={rating.createdAt} className="text-sm text-ink-soft">
            {formatDate(rating.createdAt)}
          </time>
        </div>
        {rating.comment && (
          <p className="mt-2 leading-relaxed break-words whitespace-pre-line text-ink-soft">
            {rating.comment}
          </p>
        )}
      </div>
    </li>
  );
}

// Що бачить відвідувач замість форми оцінки
function RatingNote({ children }) {
  return <p className="-rotate-1 font-hand text-[1.5rem] leading-[1.15] font-bold">{children}</p>;
}

// «Відгуки»: середня оцінка, форма оцінки (або підказка, чому її немає) і список — перша сторінка й «Показати ще».
// Після збереження рейтинг береться з відповіді сервера, після видалення (204 без тіла) рецепт завантажується заново.
// Ліва колонка й кожен відгук з’являються окремо: цілий розділ на телефоні задовгий. На папері блока немає
export default function RecipeRatings({ recipe, onRecipeChange }) {
  const summaryRef = useReveal();
  const toast = useToast();
  const { user, loading: authLoading } = useAuth();
  const { pathname, search } = useLocation();
  const loadFirstPage = useCallback(
    (signal) => getRecipeRatings(recipe.id, 1, { signal }),
    [recipe.id],
  );
  const ratings = useAsync(loadFirstPage);
  const [loadingMore, setLoadingMore] = useState(false);

  const page = ratings.data;
  const isAuthor = user?.id === recipe.author.id;
  const published = recipe.status === 'PUBLISHED';

  // Наступна сторінка дописується до вже показаних. Якщо за цей час перша сторінка
  // перезавантажилась (користувач зберіг оцінку), стара відповідь уже нічого не змінює.
  // Відгук, що з’їхав на наступну сторінку через новий відгук, удруге не показуємо
  async function handleLoadMore() {
    setLoadingMore(true);
    try {
      const next = await getRecipeRatings(recipe.id, page.page + 1);
      ratings.setData((current) => {
        if (current !== page) return current;
        const shown = new Set(current.items.map((item) => item.user.id));
        const fresh = next.items.filter((item) => !shown.has(item.user.id));
        return { ...next, items: [...current.items, ...fresh] };
      });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoadingMore(false);
    }
  }

  function handleSaved(result) {
    onRecipeChange({ id: recipe.id, ...result });
    ratings.reload();
  }

  function handleDeleted() {
    onRecipeChange({ id: recipe.id, myRating: null });
    getRecipe(recipe.id).then(onRecipeChange, () => {});
    ratings.reload();
  }

  let rateArea;
  if (!published) {
    rateArea = <RatingNote>Оцінювати можна лише опубліковані рецепти</RatingNote>;
  } else if (authLoading) {
    rateArea = <Skeleton className="h-52 rounded-tile border-3 border-ink/15" />;
  } else if (!user) {
    rateArea = (
      <div className="flex flex-col items-start gap-4">
        <RatingNote>Готували за цим рецептом? Розкажіть, як вийшло</RatingNote>
        <Button
          variant="primary"
          icon="user"
          to={`/login?next=${encodeURIComponent(pathname + search)}`}
        >
          Увійдіть, щоб оцінити
        </Button>
      </div>
    );
  } else if (isAuthor) {
    rateArea = <RatingNote>Свій рецепт оцінити не можна, зате видно, що кажуть інші</RatingNote>;
  } else {
    rateArea = <RatingForm recipe={recipe} onSaved={handleSaved} onDeleted={handleDeleted} />;
  }

  let list;
  if (ratings.error && !page) {
    list = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити відгуки"
        onRetry={ratings.reload}
      />
    );
  } else if (!page) {
    list = (
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-28 rounded-tile border-3 border-ink" />
        ))}
      </div>
    );
  } else if (page.items.length === 0) {
    list = (
      <p className="rounded-tile border-3 border-dashed border-ink bg-white px-6 py-9 text-center font-hand text-[1.65rem] leading-[1.15] font-bold">
        Ще немає відгуків — будьте першими
      </p>
    );
  } else {
    list = (
      <>
        <ul className="flex flex-col gap-4">
          {page.items.map((rating, index) => (
            <RatingItem
              key={rating.user.id}
              rating={rating}
              index={index}
              own={rating.user.id === user?.id}
            />
          ))}
        </ul>
        {page.page < page.pages && (
          <Button variant="default" loading={loadingMore} onClick={handleLoadMore} className="mt-6">
            Показати ще
          </Button>
        )}
      </>
    );
  }

  return (
    <section
      aria-labelledby="ratings-title"
      className="screen-only relative mt-[clamp(56px,6vw,88px)] grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-x-14 gap-y-10 rounded-[32px] border-3 border-ink bg-paper p-[clamp(22px,3.6vw,52px)] shadow-xl max-lg:grid-cols-1 max-sm:rounded-card max-sm:px-4 max-sm:pt-[22px] max-sm:pb-6 max-sm:shadow-[8px_8px_0_var(--color-ink)]"
    >
      <Tape
        tone="lime"
        className="-top-4 left-[12%] h-9 w-[130px] -rotate-4 max-sm:h-[26px] max-sm:w-[96px]"
      />
      <Tape tone="pink" className="-top-[15px] right-[10%] rotate-5" />

      <div
        ref={summaryRef}
        className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start"
      >
        <h2 id="ratings-title" className={BLOCK_TITLE}>
          Відгуки
        </h2>
        {/* Середня оцінка одна — у підписі зірок; на вузькій плашці підпис цілим переходить
            під зірки */}
        <div
          style={{ '--tilt': '-1deg' }}
          className="tilt mt-6 rounded-tile border-3 border-ink bg-sky px-5 py-4 shadow-md"
        >
          <Rating
            value={recipe.ratingAvg}
            count={recipe.ratingCount}
            size="lg"
            className="flex-wrap whitespace-nowrap"
          />
        </div>
        <div className="mt-8">{rateArea}</div>
      </div>

      <div className="min-w-0">{list}</div>
    </section>
  );
}
