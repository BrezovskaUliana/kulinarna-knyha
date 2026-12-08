import { Link } from 'react-router';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Rating from '../ui/Rating.jsx';
import { formatDifficulty, formatMinutes, pluralize } from '../../utils/format.js';
import FavoriteButton from './FavoriteButton.jsx';
import { ABOUT_AREA, HEART_ON_PHOTO, TITLE_AREA } from './recipeLayout.js';

// Посилання ланцюжка: щонайменше 44 px заввишки, підкреслення під курсором стає кораловим
const CRUMB_LINK =
  'inline-flex min-h-11 items-center underline decoration-2 underline-offset-[3px] transition-colors hover:decoration-coral';

// Ланка з косою рискою перед собою: риска переноситься разом із ланкою, тож рядок
// ніколи не закінчується рискою
const CRUMB = 'flex items-center gap-2';

// «Пігулка» з даними рецепта: колір задає той, хто її ставить
const PILL =
  'inline-flex items-center gap-[0.45em] rounded-full border-[2.5px] border-ink px-[0.95em] py-[0.5em] text-[0.92rem] leading-[1.1] font-bold shadow-[3px_3px_0_var(--color-ink)] max-sm:px-[0.8em] max-sm:py-[0.45em] max-sm:text-[0.84rem]';

// Довжина найдовшого слова назви в літерах; після дефіса рядок теж може перенестися
function longestWordLength(title) {
  return Math.max(...title.split(/[\s-]+/).map((word) => Array.from(word).length));
}

// Складність — скільки з трьох стовпчиків зафарбовано (як на картці рецепта)
const DIFFICULTY_LEVELS = { EASY: 1, MEDIUM: 2, HARD: 3 };
const BAR_HEIGHTS = ['h-2', 'h-[11px]', 'h-3.5'];

function DifficultyBars({ difficulty }) {
  const level = DIFFICULTY_LEVELS[difficulty] ?? 0;
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-0.5">
      {BAR_HEIGHTS.map((height, bar) => (
        <span
          key={height}
          className={`w-1.5 rounded-[2px] border-2 border-ink ${height} ${bar < level ? 'bg-ink' : ''}`}
        />
      ))}
    </span>
  );
}

// Шапка правої колонки з двох блоків сітки: навігаційний ланцюжок, назва (єдиний h1) із сердечком
// й рейтинг; далі опис і «пігулки» з часом, складністю, базовими порціями, категорією та автором.
// В одній колонці між ними стає фото. Обране — лише для опублікованих рецептів
export default function RecipeHeading({ recipe }) {
  const { category } = recipe;
  const categoryUrl = `/recipes?category=${encodeURIComponent(category.slug)}`;

  return (
    <>
      <div className={TITLE_AREA}>
        {/* Назва поточного рецепта займає решту рядка й за браком місця обрізається трикрапкою
            (повністю вона одразу нижче, у h1); коли на неї лишається менше 7em, вона
            переходить на новий рядок разом зі своєю рискою */}
        <nav aria-label="Навігаційний ланцюжок">
          <ol className="-my-[13px] flex flex-wrap items-center gap-x-2 text-[0.92rem] leading-[1.2] font-semibold text-ink-soft">
            <li className="flex">
              <Link to="/recipes" className={CRUMB_LINK}>
                Каталог
              </Link>
            </li>
            <li className={CRUMB}>
              <span aria-hidden="true">/</span>
              <Link to={categoryUrl} className={CRUMB_LINK}>
                {category.name}
              </Link>
            </li>
            <li className={`${CRUMB} min-h-11 min-w-0 flex-[1_1_7em]`}>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="truncate font-extrabold text-ink">
                {recipe.title}
              </span>
            </li>
          </ol>
        </nav>

        {/* Назва, рейтинг і сердечко. Кегль назви — як у макеті, але щоб найдовше слово вміщалося
            в колонку цілим (літера Unbounded ≈ 0,86 кегля). На телефоні назва й рейтинг на всю ширину:
            сердечко переїжджає на кут фото, а зірки менші, щоб «4,8 · 12 оцінок» стояло в рядку навіть на 320 px */}
        <div
          style={{ '--title-chars': longestWordLength(recipe.title) }}
          className="@container relative mt-3.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3.5"
        >
          <h1
            id="recipe-title"
            className="row-start-1 self-start font-display text-[length:min(clamp(2.6rem,5.4vw,4.8rem),max(1.6rem,calc((100cqi_-_78px)/(var(--title-chars)*0.86))))] leading-none font-black tracking-[-0.05em] break-words max-sm:col-span-2 max-sm:text-[length:min(2.6rem,max(1.6rem,calc(100cqi/(var(--title-chars)*0.86))))]"
          >
            {recipe.title}
          </h1>
          <Rating
            value={recipe.ratingAvg}
            count={recipe.ratingCount}
            size="lg"
            className="col-start-1 row-start-2 whitespace-nowrap max-sm:col-span-2 max-sm:gap-2 max-sm:[&_svg]:size-5"
          />
          {recipe.status === 'PUBLISHED' && (
            <FavoriteButton
              recipe={recipe}
              className={`col-start-2 row-start-1 self-start ${HEART_ON_PHOTO}`}
            />
          )}
        </div>
      </div>

      <div className={ABOUT_AREA}>
        {recipe.description && (
          <p className="mt-[18px] max-w-[36em] text-[1.08rem] leading-[1.6] text-ink-soft max-lg:mt-6 max-sm:text-base">
            {recipe.description}
          </p>
        )}

        <ul className="mt-5 flex flex-wrap gap-2.5">
          <li className={`${PILL} bg-lemon`}>
            <Icon name="clock" className="size-[18px]" />
            <span className="sr-only">Час приготування: </span>
            {formatMinutes(recipe.totalMinutes)}
          </li>
          <li className={`${PILL} bg-lime`}>
            <DifficultyBars difficulty={recipe.difficulty} />
            <span className="sr-only">Складність: </span>
            {formatDifficulty(recipe.difficulty)}
          </li>
          <li className={`${PILL} bg-sky`}>
            <Icon name="people" className="size-[18px]" />
            базово {recipe.servings} {pluralize(recipe.servings, ['порція', 'порції', 'порцій'])}
          </li>
          <li>
            {/* Невидиме продовження згори й знизу робить зону натискання щонайменше 44 px */}
            <Link
              to={categoryUrl}
              className={`${PILL} relative bg-white transition-colors after:absolute after:inset-x-0 after:-inset-y-1 hover:bg-pink`}
            >
              <CategoryIcon slug={category.slug} className="size-5" />
              <span className="sr-only">Категорія: </span>
              {category.name}
            </Link>
          </li>
          <li className={`${PILL} bg-lilac`}>
            <Icon name="user" className="size-[18px]" />
            Автор: {recipe.author.name}
          </li>
        </ul>
      </div>
    </>
  );
}
