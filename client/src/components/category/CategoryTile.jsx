import { Link } from 'react-router';
import { Sparkle } from '../decor/Doodles.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import { pluralize } from '../../utils/format.js';

// Колір плитки за slug категорії; нова категорія, якої тут немає, бере колір палітри за порядком
const FILLS = {
  snidanky: 'bg-lemon',
  'pershi-stravy': 'bg-tangerine',
  'osnovni-stravy': 'bg-sky',
  'stravy-z-ryby': 'bg-lilac',
  salaty: 'bg-lime',
  zakusky: 'bg-mint',
  vypichka: 'bg-apricot',
  deserty: 'bg-pink',
  napoi: 'bg-coral',
};
const PALETTE = Object.values(FILLS);

// Нахил плиток за порядком, як у дизайні
const TILTS = [-2, 1.5, -1, 2, -1.5, 1, -2, 1.5, -1];

const RECIPE_WORDS = ['рецепт', 'рецепти', 'рецептів'];

// Рамка плитки: у ряду всі плитки однакової висоти; на телефоні менші відступи й тінь
const FRAME =
  'tilt relative flex h-full min-h-[206px] flex-col items-start rounded-card border-3 border-ink px-[18px] pt-[18px] pb-4 shadow-md max-sm:min-h-[168px] max-sm:rounded-[20px] max-sm:px-3.5 max-sm:pt-3.5 max-sm:pb-[13px] max-sm:shadow-sm';

// Під курсором і у фокусі плитка випрямляється, підіймається й похитується; під час кліку «втискається»
const LIFT =
  'group/tile [transition:translate_.25s_var(--ease-spring),box-shadow_.2s_ease,rotate_.4s_var(--ease-spring)] hover:-translate-x-[3px] hover:-translate-y-1 hover:rotate-0 hover:animate-wobble hover:shadow-lg focus-visible:-translate-x-[3px] focus-visible:-translate-y-1 focus-visible:rotate-0 focus-visible:animate-wobble focus-visible:shadow-lg active:translate-[3px] active:animate-none active:shadow-none';

// Стрілка ↗ у кутку разом із плиткою повертається в →
const ARROW =
  'absolute -rotate-45 [transition:translate_.3s_var(--ease-spring),rotate_.3s_var(--ease-spring)] group-hover/tile:translate-x-[3px] group-hover/tile:-translate-y-[3px] group-hover/tile:rotate-0 group-focus-visible/tile:translate-x-[3px] group-focus-visible/tile:-translate-y-[3px] group-focus-visible/tile:rotate-0';

const NAME = 'font-display leading-[1.15] font-extrabold tracking-[-0.02em]';
const COUNT = 'mt-1 text-[0.92rem] leading-[1.3] font-semibold max-sm:text-[0.84rem]';

function tiltStyle(index) {
  return { '--tilt': `${TILTS[index % TILTS.length]}deg` };
}

// Плитка-наліпка категорії на головній: малюнок у білому кружечку, назва й кількість рецептів.
// Веде в каталог, відфільтрований за цією категорією
export default function CategoryTile({ category, index }) {
  const fill = FILLS[category.slug] ?? PALETTE[index % PALETTE.length];
  const count = category.recipeCount;

  return (
    <Link
      to={`/recipes?category=${category.slug}`}
      style={tiltStyle(index)}
      className={`${FRAME} ${LIFT} ${fill} text-ink`}
    >
      <span className="mb-auto grid size-[76px] place-items-center rounded-full border-3 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)] max-sm:size-[60px]">
        <CategoryIcon
          slug={category.slug}
          className="size-[52px] group-hover/tile:animate-hop group-focus-visible/tile:animate-hop max-sm:size-[42px]"
        />
      </span>
      <span className={`${NAME} mt-5 text-[1.12rem] max-sm:mt-3.5 max-sm:text-[0.95rem]`}>
        {category.name}
      </span>
      <span className={`${COUNT} text-ink-soft`}>
        {count > 0 ? `${count} ${pluralize(count, RECIPE_WORDS)}` : 'поки порожньо'}
      </span>
      <Icon
        name="arrow"
        className={`${ARROW} top-[18px] right-4 size-7 max-sm:top-3.5 max-sm:right-3 max-sm:size-[22px]`}
      />
    </Link>
  );
}

// Остання плитка — чорна «Весь каталог» із загальною кількістю рецептів і рожевою зірочкою
export function CatalogTile({ total }) {
  return (
    <Link
      to="/recipes"
      style={{ '--tilt': '2deg' }}
      className={`${FRAME} ${LIFT} justify-end bg-ink text-lemon max-lg:min-h-[150px]`}
    >
      {/* Зірочка обертається, як у дизайні (оберт за 9 с); «!» перебиває вбудоване мерехтіння */}
      <Sparkle
        tone="pink"
        className="absolute top-[18px] left-[18px] size-16 animate-[spin_9s_linear_infinite]! max-sm:top-3.5 max-sm:left-3.5 max-sm:size-12"
      />
      <span className={`${NAME} text-[1.4rem] max-sm:text-[1.1rem]`}>Весь каталог</span>
      {typeof total === 'number' && (
        <span className={`${COUNT} text-paper`}>
          {total} {pluralize(total, RECIPE_WORDS)}
        </span>
      )}
      <Icon name="arrow" className={`${ARROW} top-5 right-5 size-11 max-sm:size-8`} />
    </Link>
  );
}

// Заглушка плитки на час завантаження: та сама рамка й нахил, смугаста заливка
export function CategoryTileSkeleton({ index = 0 }) {
  return (
    <div aria-hidden="true" style={tiltStyle(index)} className={`${FRAME} skeleton`}>
      <span className="mb-auto size-[76px] rounded-full border-3 border-ink bg-white max-sm:size-[60px]" />
      <span className="mt-5 h-5 w-3/4 rounded-full bg-ink/10 max-sm:mt-3.5" />
      <span className="mt-2 h-4 w-1/2 rounded-full bg-ink/10" />
    </div>
  );
}
