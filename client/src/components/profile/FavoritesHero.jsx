import { useState } from 'react';
import { pluralize } from '../../utils/format.js';
import { Sparkle, SquiggleArrow } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Skeleton from '../ui/Skeleton.jsx';

const RECIPE_WORDS = ['рецепт', 'рецепти', 'рецептів'];

// Два поляроїди колажу: місце, ширина, нахил, пропорції фото й скотч. Другий накриває кут
// першого, тож підпис першого має правий відступ і переноситься раніше, ніж зайде під нього
const FRAMES = [
  {
    frame: 'top-8 left-[4%] z-2 w-[54%] -rotate-6',
    photo: 'aspect-square',
    caption: 'pr-[20%] pl-1',
    tape: { tone: 'pink', className: '-top-4 left-1/2 -translate-x-1/2 -rotate-4' },
  },
  {
    frame: 'right-[2%] bottom-2 z-3 w-[50%] rotate-5 [animation-delay:-2s]',
    photo: 'aspect-[4/3]',
    caption: 'px-1',
    tape: { tone: 'sky', className: '-top-3.5 -right-6 rotate-38' },
  },
];

// Біла рамка з товстим контуром і жорсткою тінню, як у колажі на головній
const FRAME =
  'absolute block animate-bob rounded-[12px] border-3 border-ink bg-white px-3 pt-3 shadow-[9px_9px_0_var(--color-ink)]';
const PHOTO = 'block w-full rounded-[6px] border-[2.5px] border-ink';
const CAPTION =
  'pt-2.5 pb-3 text-center font-hand text-[1.5rem] leading-none font-bold text-balance';

// Фото обраного рецепта; якщо фото немає або воно не завантажилося — малюнок категорії
function PolaroidPhoto({ recipe, aspect }) {
  const [failed, setFailed] = useState(false);

  if (recipe.imageUrl && !failed) {
    return (
      <img
        src={recipe.thumbUrl ?? recipe.imageUrl}
        alt=""
        decoding="async"
        onError={() => setFailed(true)}
        className={`${PHOTO} ${aspect} bg-paper object-cover`}
      />
    );
  }
  return (
    <div className={`${PHOTO} ${aspect} grid place-items-center bg-paper`}>
      <CategoryIcon slug={recipe.category?.slug} className="w-1/2" />
    </div>
  );
}

// Поляроїд колажу: фото рецепта з назвою, смугаста заглушка на час завантаження
// або порожня рамка «місце для смаколика», коли в обраному ще нічого немає
function Polaroid({ config, recipe, loading }) {
  let photo;
  let caption;
  if (loading) {
    photo = <Skeleton className={`${PHOTO} ${config.photo}`} />;
    caption = <Skeleton className="mx-auto h-[1em] w-3/5 rounded-full" />;
  } else if (recipe) {
    photo = <PolaroidPhoto recipe={recipe} aspect={config.photo} />;
    caption = recipe.title.toLocaleLowerCase('uk');
  } else {
    photo = (
      <div className={`${PHOTO} ${config.photo} grid place-items-center border-dashed bg-pink/15`}>
        <Icon name="heart" className="h-auto w-1/3 fill-white" />
      </div>
    );
    caption = 'місце для смаколика';
  }

  return (
    <div className={`${FRAME} ${config.frame}`}>
      <Tape tone={config.tape.tone} className={config.tape.className} />
      {photo}
      <div className={`${CAPTION} ${config.caption}`}>{caption}</div>
    </div>
  );
}

// Перший екран «Обраного»: лимонне тло в клітинку заходить під липку шапку; ліворуч заголовок
// і наліпка з кількістю, праворуч (від 1000 px) — колаж із двох перших обраних страв.
// count — кількість рецептів, null — якщо список не завантажився
export default function FavoritesHero({ recipes, loading, count }) {
  const empty = count === 0;
  // Поки вантажиться — дві заглушки, порожнє обране — одна порожня рамка,
  // а якщо список не завантажився — лише наліпка без поляроїдів
  let shown = FRAMES.length;
  if (!loading) shown = count === null ? 0 : Math.max(recipes.length, 1);
  const frames = FRAMES.slice(0, shown);

  return (
    <section
      aria-labelledby="favorites-title"
      className="relative isolate -mt-(--header-h) overflow-x-clip bg-grid-lemon pt-(--header-h)"
    >
      <div className="page-container relative grid items-center gap-10 pt-[clamp(22px,3vw,40px)] pb-[clamp(44px,5vw,64px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div>
          <p className="eyebrow">
            <Icon name="heart" className="size-[18px] shrink-0 fill-coral" />
            Збережені рецепти
          </p>

          {/* Плашка нахилена на 2° — текст, який читають, сильніше не нахиляємо */}
          <h1 id="favorites-title" className="page-title mt-6 mb-6 max-sm:mt-5">
            <span className="relative inline-block -rotate-2 rounded-[0.22em] border-4 border-ink bg-pink px-[0.24em] pt-[0.04em] pb-[0.12em] shadow-[7px_7px_0_var(--color-ink)] max-sm:border-3 max-sm:shadow-[5px_5px_0_var(--color-ink)]">
              Обране
              <Icon
                name="heart"
                className="doodle absolute -top-[0.42em] -right-[0.5em] size-[0.62em] rotate-12 animate-bob fill-coral"
              />
            </span>
          </h1>

          <p className="max-w-[31em] text-[clamp(1.02rem,1.25vw,1.18rem)] leading-[1.55] text-ink-soft max-sm:text-base">
            Тут чекають рецепти, які ви позначили сердечком. Відкривайте, перераховуйте порції під
            свою компанію й складайте список покупок в один клік.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            {loading && <Skeleton className="h-[50px] w-44 rounded-full border-3 border-ink" />}
            {!loading && count !== null && (
              <Sticker tone="pink" size="lg" rotate={-2}>
                <Icon name="heart" className="size-5 fill-white" />
                {count > 0 ? `${count} ${pluralize(count, RECIPE_WORDS)}` : 'поки порожньо'}
              </Sticker>
            )}
            {/* Стрілка повернута так, щоб вістря дивилося вниз — на картки під смугою */}
            <p className="flex items-center -rotate-2 font-hand text-[clamp(1.35rem,1.9vw,1.6rem)] leading-[1.05] font-bold">
              <SquiggleArrow className="mr-1 h-[46px] w-[84px] shrink-0 -rotate-[25deg] max-sm:h-10 max-sm:w-[72px]" />
              {empty ? 'тут поки порожньо — це ненадовго' : 'прибери сердечко — і рецепт зникне'}
            </p>
          </div>
        </div>

        {/* Колаж лише прикрашає: ті самі рецепти є в сітці нижче */}
        <div aria-hidden="true" className="relative h-[440px] max-lg:hidden">
          {frames.map((config, index) => (
            <Polaroid
              key={loading ? index : (recipes[index]?.id ?? 'empty')}
              config={config}
              recipe={loading ? null : recipes[index]}
              loading={loading}
            />
          ))}

          {/* Кругла рожева наліпка з сердечком у «тарілці» */}
          <div className="absolute top-0 right-[6%] z-5 grid size-[136px] rotate-12 place-items-center rounded-full border-3 border-ink bg-pink shadow-md max-xl:size-[112px]">
            <span className="grid size-[60%] place-items-center rounded-full border-3 border-ink bg-paper">
              <Icon name="heart" className="h-auto w-[58%] animate-bob fill-coral" />
            </span>
          </div>
          <Sticker tone="lime" rotate={-8} className="absolute top-[132px] right-0 z-6">
            смакота!
          </Sticker>

          <Sparkle tone="white" className="absolute top-0 left-[46%] z-6 size-9" />
          <Sparkle
            tone="pink"
            className="absolute bottom-24 left-0 z-6 size-7 [animation-delay:-0.8s]"
          />
          <Sparkle
            tone="sky"
            className="absolute right-[44%] bottom-0 z-6 size-10 [animation-delay:-1.6s]"
          />
        </div>

        {/* На вузьких екранах колажу немає — кілька сердечок біля заголовка замість нього */}
        <div aria-hidden="true" className="pointer-events-none absolute top-6 right-0 lg:hidden">
          <Icon name="heart" className="doodle size-10 rotate-12 fill-pink max-sm:size-8" />
          <Sparkle tone="white" className="absolute top-10 -left-8 size-7 [animation-delay:-1s]" />
        </div>
      </div>

      <div aria-hidden="true" className="tablecloth" />
    </section>
  );
}
