import { useState } from 'react';
import { Link } from 'react-router';
import Sticker from '../decor/Sticker.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Badge, { StatusBadge } from '../ui/Badge.jsx';
import Rating from '../ui/Rating.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { formatDifficulty, formatKcal, formatMinutes } from '../../utils/format.js';

// Кольори карток по черзі: перша лимонна, друга лаймова… дев’ята знову лимонна
const FILLS = [
  'bg-lemon',
  'bg-lime',
  'bg-sky',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];
// Нахил карток у тому ж ритмі, як у макеті (не більше 1° в кожен бік). Позначки й наліпка
// на фото нахилені ще на 1°, тож разом із карткою текст нахилено не більше ніж на 2°
const TILTS = ['-1deg', '0.8deg', '-0.6deg', '1deg', '0.7deg', '-0.9deg', '1deg', '-0.7deg'];

// Колір і нахил картки за її місцем у списку: те саме місце завжди виглядає однаково.
// Заглушка RecipeCardSkeleton бере їх звідси ж, тож картка з’являється без стрибка кольору
export function cardLook(index) {
  return { fill: FILLS[index % FILLS.length], tilt: TILTS[index % TILTS.length] };
}

// Складність — скільки з трьох стовпчиків зафарбовано; висоти стовпчиків 8, 11 і 14 px
const DIFFICULTY_LEVELS = { EASY: 1, MEDIUM: 2, HARD: 3 };
const BAR_HEIGHTS = ['h-2', 'h-[11px]', 'h-3.5'];

// Вісім промінчиків «вибуху» навколо сердечка, через кожні 45°
const RAYS = [
  'rotate-0',
  'rotate-45',
  'rotate-90',
  'rotate-135',
  'rotate-180',
  'rotate-225',
  'rotate-270',
  'rotate-315',
];

const META_CELL = 'flex items-center justify-center px-2 py-[0.78em]';

// Картка-наліпка рецепта для головної, каталогу, обраного й профілю. Уся картка клікабельна
// завдяки розтягнутому посиланню в заголовку; сердечко й `extra` лежать над ним (z-2)
export default function RecipeCard({ recipe, index = 0, extra, headingLevel = 3 }) {
  const { isFavorite, toggle, loading: favoritesLoading } = useFavorites();
  const [imageFailed, setImageFailed] = useState(false);
  // true після натискання, яким рецепт додають в обране. Сердечко «вибухає», лише коли рецепт
  // справді став обраним: не під час першого показу картки й не для гостя, якого ведуть на вхід
  const [popped, setPopped] = useState(false);
  const Heading = `h${headingLevel}`;
  const { fill, tilt } = cardLook(index);
  const favorite = isFavorite(recipe.id);
  const celebrate = popped && favorite;
  const level = DIFFICULTY_LEVELS[recipe.difficulty] ?? 0;
  const hasKcal = recipe.kcalPerServing !== null && recipe.kcalPerServing !== undefined;
  // Сервер додає в обране лише опублікований рецепт; картку без статусу вважаємо опублікованою
  const canFavorite = !recipe.status || recipe.status === 'PUBLISHED';

  function handleFavorite() {
    setPopped(!favorite);
    toggle({ id: recipe.id, title: recipe.title });
  }

  return (
    // Нахил через утиліту tilt (при зменшеному русі — 0°). Наведення чи фокус з клавіатури
    // вирівнюють і піднімають картку; натискання на неї «втискає» картку в папір.
    // Картки з’являються драбинкою по 70 мс; з восьмої — разом, щоб довгий список не чекав
    <article
      style={{ '--tilt': tilt, animationDelay: `${Math.min(index, 7) * 70}ms` }}
      className={`group tilt relative flex h-full animate-card flex-col rounded-card border-3 border-ink shadow-md [transition:translate_.3s_var(--ease-spring),box-shadow_.2s_ease,rotate_.45s_var(--ease-spring)] hover:-translate-x-1 hover:-translate-y-[5px] hover:rotate-0 hover:shadow-lg has-focus-visible:-translate-x-1 has-focus-visible:-translate-y-[5px] has-focus-visible:rotate-0 has-focus-visible:shadow-lg has-[:is(h2,h3,h4)>a:active]:translate-[3px] has-[:is(h2,h3,h4)>a:active]:shadow-[1px_1px_0_var(--color-ink)] ${fill}`}
    >
      <div className="relative mx-2.5 mt-2.5 aspect-[4/3] overflow-hidden rounded-tile border-3 border-ink bg-white">
        {recipe.imageUrl && !imageFailed ? (
          // Назва страви вже є в заголовку картки, тож фото — декоративне. Картка бере зменшену
          // копію фото, якщо сервер її має (thumbUrl), а повне фото лишається для сторінки рецепта
          <img
            src={recipe.thumbUrl ?? recipe.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="size-full object-cover transition-transform duration-700 ease-spring group-hover:scale-[1.07] group-has-focus-visible:scale-[1.07]"
          />
        ) : (
          // Заглушка замість фото: «тарілка» з малюнком категорії на білому тлі в горошок
          <div
            role="img"
            aria-label="Фото страви відсутнє"
            className="grid size-full place-items-center bg-[radial-gradient(rgb(18_18_18/0.14)_1.5px,transparent_1.6px)] bg-size-[18px_18px]"
          >
            <span className="grid aspect-square w-2/5 place-items-center rounded-full border-3 border-ink bg-white shadow-sm">
              <CategoryIcon slug={recipe.category?.slug} className="w-3/5" />
            </span>
          </div>
        )}

        <div className="absolute top-2.5 right-16 left-2.5 flex flex-wrap items-start gap-1.5">
          {recipe.category && <Badge className="-rotate-1">{recipe.category.name}</Badge>}
          {recipe.status && recipe.status !== 'PUBLISHED' && (
            <StatusBadge status={recipe.status} className="rotate-1" />
          )}
        </div>

        {hasKcal && (
          <Sticker tone="lemon" size="sm" rotate={1} className="absolute bottom-2.5 left-2.5">
            <Icon name="flame" className="size-[15px]" />
            {formatKcal(recipe.kcalPerServing)}
          </Sticker>
        )}

        {/* Назва кнопки стала, а стан «в обраному» передає aria-pressed. Поки обране вантажиться,
            кнопка вимкнена: натискання в цей час обране однаково не врахувало б */}
        {canFavorite && (
          <button
            type="button"
            aria-pressed={favorite}
            aria-label={`В обране: «${recipe.title}»`}
            disabled={favoritesLoading}
            onClick={handleFavorite}
            className="group/fav absolute top-2.5 right-2.5 z-2 grid size-[46px] place-items-center rounded-full border-3 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)] [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s,opacity_.2s] enabled:hover:translate-[1px] enabled:hover:shadow-xs enabled:active:translate-[3px] enabled:active:shadow-none disabled:translate-[3px] disabled:cursor-wait disabled:opacity-60 disabled:shadow-none aria-pressed:bg-lemon"
          >
            <Icon
              name="heart"
              className={`size-6 transition-colors duration-200 ${favorite ? 'fill-coral' : 'fill-transparent group-enabled/fav:group-hover/fav:fill-coral/35'} ${celebrate ? 'animate-heart' : ''}`}
            />
            {celebrate && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0">
                {RAYS.map((rotate) => (
                  <span
                    key={rotate}
                    className={`absolute top-1/2 left-1/2 -mt-[5px] -ml-0.5 h-2.5 w-1 animate-burst rounded-[2px] bg-ink opacity-0 ${rotate}`}
                  />
                ))}
              </span>
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
        <Heading className="font-display text-[1.06rem] leading-[1.22] font-extrabold tracking-[-0.02em]">
          {/* Псевдоелемент after накриває всю картку; рамка фокусу малюється на ньому навколо картки */}
          <Link
            to={`/recipes/${recipe.slug}`}
            className="outline-hidden after:absolute after:-inset-[3px] after:z-1 after:rounded-card focus-visible:after:outline-3 focus-visible:after:outline-offset-5 focus-visible:after:outline-ink"
          >
            {recipe.title}
          </Link>
        </Heading>
        <Rating
          value={recipe.ratingAvg}
          count={recipe.ratingCount}
          size="sm"
          compact
          className="mb-3.5"
        />
        {extra && <div className="relative z-2 mb-3.5">{extra}</div>}

        <dl className="-mx-4 mt-auto -mb-4 grid grid-cols-2 rounded-b-[23px] border-t-3 border-ink bg-white text-[0.84rem] leading-[1.1] font-bold whitespace-nowrap">
          <div className={META_CELL}>
            <dt className="sr-only">Час приготування</dt>
            <dd className="flex items-center gap-[0.4em]">
              <Icon name="clock" className="size-[17px]" />
              {formatMinutes(recipe.totalMinutes)}
            </dd>
          </div>
          <div className={`${META_CELL} border-l-3 border-ink`}>
            <dt className="sr-only">Складність</dt>
            <dd className="flex items-center gap-[0.4em]">
              <span aria-hidden="true" className="inline-flex items-end gap-0.5">
                {BAR_HEIGHTS.map((height, bar) => (
                  <span
                    key={height}
                    className={`w-1.5 rounded-[2px] border-2 border-ink ${height} ${bar < level ? 'bg-ink' : ''}`}
                  />
                ))}
              </span>
              {formatDifficulty(recipe.difficulty)}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
