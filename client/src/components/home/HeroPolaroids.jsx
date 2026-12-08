import { Link } from 'react-router';
import { formatKcal, formatMinutes, formatRating } from '../../utils/format.js';
import { Steam } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Skeleton from '../ui/Skeleton.jsx';

// Три поляроїди колажу: місце, ширина, нахил, пропорції фото, скотч і наліпка кожного — з макета.
// Затримка гойдання зсуває фази, щоб фото не підстрибували разом.
// Третій поляроїд на вузькому екрані сховано, як у макеті. caption — бічні відступи підпису:
// праву частину першого поляроїда накриває другий, тож підпис переноситься раніше, ніж зайде
// під нього. До 1000 px третій поляроїд менший і нижчий, щоб не закривати підпис другого
const FRAMES = [
  {
    frame: 'top-[30px] left-0 z-2 w-[55%] -rotate-6 max-sm:w-[56%]',
    photo: 'aspect-square',
    caption: 'pr-[19%] pl-1 max-sm:pr-[23%] max-sm:pl-0.5',
    tape: { tone: 'lemon', className: '-top-4 left-1/2 -translate-x-1/2 -rotate-4' },
    sticker: {
      kind: 'kcal',
      tone: 'lime',
      rotate: -10,
      className: 'bottom-24 -left-[26px] max-sm:bottom-14 max-sm:-left-1',
    },
  },
  {
    frame:
      'top-[118px] right-0 z-3 w-[51%] rotate-5 [animation-delay:-2s] max-sm:top-28 max-sm:w-[52%]',
    photo: 'aspect-[4/3]',
    caption: 'px-1 max-sm:px-0.5',
    tape: { tone: 'lime', className: '-top-3.5 -right-[26px] rotate-38' },
    sticker: {
      kind: 'rating',
      tone: 'lemon',
      rotate: -9,
      className: 'top-9 -left-5 max-sm:top-[22px] max-sm:-left-3',
    },
    steam: true,
  },
  {
    frame:
      'right-[9%] -bottom-1.5 z-4 w-[38%] -rotate-4 [animation-delay:-4s] max-lg:-bottom-10 max-lg:w-[32%] max-sm:hidden',
    photo: 'aspect-[4/3]',
    caption: 'px-1',
    tape: { tone: 'sky', className: '-top-[15px] left-1/2 -translate-x-1/2 rotate-4' },
    sticker: { kind: 'time', tone: 'pink', rotate: 8, className: 'bottom-16 -right-7' },
  },
];

// Біла рамка з товстим контуром і жорсткою тінню; під курсором на колажі всі поляроїди
// зупиняються (група art — блок колажу в HomeHero)
const FRAME =
  'absolute block animate-bob rounded-[12px] border-3 border-ink bg-white px-3 pt-3 shadow-[9px_9px_0_var(--color-ink)] group-hover/art:[animation-play-state:paused] max-sm:rounded-[10px] max-sm:px-2 max-sm:pt-2 max-sm:shadow-[6px_6px_0_var(--color-ink)]';
const PHOTO = 'block w-full rounded-[6px] border-[2.5px] border-ink';
// Довга назва переноситься на два рівні рядки, і рамка стає вищою: підпис ніколи не обрізано
const CAPTION =
  'pt-2.5 pb-3 text-center font-hand text-[1.55rem] leading-none font-bold text-balance max-sm:pt-[7px] max-sm:pb-[9px] max-sm:text-[1.2rem]';

// Текст наліпки: калорійність, рейтинг або час. Якщо калорійність невідома (у рецепті є
// продукт без ваги однієї штуки) чи рецепт ще ніхто не оцінив, наліпка показує час
// приготування — він є в кожного рецепта
function stickerContent(kind, recipe) {
  if (kind === 'kcal' && Number.isFinite(recipe.kcalPerServing)) {
    return formatKcal(recipe.kcalPerServing);
  }
  if (kind === 'rating' && recipe.ratingCount > 0) {
    return (
      <>
        <Icon name="star" className="size-[18px] fill-ink" />
        {formatRating(recipe.ratingAvg)}
      </>
    );
  }
  return (
    <>
      <Icon name="clock" className="size-[18px]" />
      {formatMinutes(recipe.totalMinutes)}
    </>
  );
}

// Фото рецепта, смугаста заглушка під час завантаження або ковпак, якщо фото немає
// (помилка запиту, рецептів менше трьох чи рецепт без фото). Пропорції задано наперед,
// тож поява фото не зсуває сторінку. Поляроїд показує зменшену копію фото, якщо вона є:
// перше фото – найбільший елемент першого екрана, і з меншим файлом він з’являється швидше
function Photo({ recipe, loading, aspect, eager }) {
  if (loading) return <Skeleton className={`${PHOTO} ${aspect}`} />;
  if (recipe?.imageUrl) {
    return (
      <img
        src={recipe.thumbUrl ?? recipe.imageUrl}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={`${PHOTO} ${aspect} bg-paper object-cover`}
      />
    );
  }
  return (
    <div className={`${PHOTO} ${aspect} grid place-items-center bg-paper`}>
      <Icon name="chef" className="h-auto w-2/5 text-ink" />
    </div>
  );
}

// Колаж із трьох найкращих рецептів. Це декоративний дубль перших карток розділу «Популярні»:
// блок колажу прихований від програм зчитування, а посилання не отримують фокус із клавіатури,
// лише клік мишею веде на сторінку рецепта
export default function HeroPolaroids({ recipes, loading }) {
  return FRAMES.map((config, index) => {
    const recipe = loading ? null : recipes[index];
    const Frame = recipe ? Link : 'div';
    const linkProps = recipe ? { to: `/recipes/${recipe.slug}`, tabIndex: -1 } : {};

    // Підпис — назва страви малими літерами. Нерозривний пробіл тримає висоту порожнього підпису
    let caption = '\u00a0';
    if (loading) caption = <Skeleton className="mx-auto h-[1em] w-3/5 rounded-full" />;
    else if (recipe) caption = recipe.title.toLocaleLowerCase('uk');

    return (
      <Frame key={index} {...linkProps} className={`${FRAME} ${config.frame}`}>
        <Tape tone={config.tape.tone} className={config.tape.className} />
        {config.steam && (
          <Steam className="absolute -top-[88px] left-[36%] z-1 h-[90px] w-[120px] -translate-x-1/2 text-ink max-sm:-top-[62px] max-sm:h-16 max-sm:w-[84px]" />
        )}
        <Photo recipe={recipe} loading={loading} aspect={config.photo} eager={index === 0} />
        <div className={`${CAPTION} ${config.caption}`}>{caption}</div>
        {recipe && (
          <Sticker
            tone={config.sticker.tone}
            rotate={config.sticker.rotate}
            className={`absolute z-7 max-sm:text-[0.8rem] ${config.sticker.className}`}
          >
            {stickerContent(config.sticker.kind, recipe)}
          </Sticker>
        )}
      </Frame>
    );
  });
}
